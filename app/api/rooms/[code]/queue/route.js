import { NextResponse } from "next/server";
import { cookies } from "next/headers";
const { verifyToken } = require("../../../../../lib/auth");
const { getRoomByCode, getMovieById, addRoomQueueItem, listRoomQueue, removeRoomQueueItem } = require("../../../../../lib/db");
const { parseVideoUrl } = require("../../../../../lib/video-embed");
const { isPCloudRef } = require("../../../../../lib/pcloud");
const pusher = require("../../../../../lib/pusher");

function requireUser() {
  const token = cookies().get("wt_session")?.value;
  return token && verifyToken(token);
}

async function resolveVideo(videoUrl) {
  const parsed = parseVideoUrl(videoUrl);
  if (!parsed) return null;
  let title = null;
  if (parsed.source === "youtube") {
    try {
      const response = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${parsed.videoUrl}`)}&format=json`
      );
      if (response.ok) title = (await response.json()).title || null;
    } catch {}
  } else {
    title = `${parsed.provider} video`;
  }
  return { videoUrl: parsed.videoUrl, videoTitle: title, videoSource: parsed.source, movieId: null };
}

export async function GET(req, { params }) {
  const user = requireUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const code = params.code.toUpperCase();
  const room = await getRoomByCode(code);
  if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
  const queue = await listRoomQueue(code);
  const playableQueue = queue.map((item) => ({
    ...item,
    playable_video_url: isPCloudRef(item.video_url)
      ? `/api/storage/stream?room=${encodeURIComponent(code)}&v=${encodeURIComponent(item.video_url)}`
      : item.video_url,
  }));
  return NextResponse.json({ queue: playableQueue });
}

export async function POST(req, { params }) {
  const user = requireUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const code = params.code.toUpperCase();
  const room = await getRoomByCode(code);
  if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });

  const body = await req.json();
  let resolved;

  if (body.movieId) {
    const movie = await getMovieById(body.movieId, user.userId);
    if (!movie) return NextResponse.json({ error: "Movie not found in your library" }, { status: 404 });
    resolved = {
      videoUrl: movie.video_url,
      videoTitle: movie.title,
      videoSource: "library",
      movieId: movie.id,
    };
  } else {
    resolved = await resolveVideo(body.videoUrl);
    if (!resolved) {
      return NextResponse.json({ error: "Enter a valid YouTube, Vimeo, Dailymotion, Google Drive, or direct video URL" }, { status: 400 });
    }
  }

  const item = await addRoomQueueItem({ code, addedBy: user.userId, ...resolved });
  await pusher.trigger(`presence-room-${code}`, "room:queue-changed", {});
  return NextResponse.json({ item });
}

export async function DELETE(req, { params }) {
  const user = requireUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing queue item id" }, { status: 400 });
  const item = await removeRoomQueueItem(id, user.userId, params.code);
  if (!item) return NextResponse.json({ error: "Queue item not found" }, { status: 404 });
  await pusher.trigger(`presence-room-${params.code.toUpperCase()}`, "room:queue-changed", {});
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
const { verifyToken } = require("../../../../lib/auth");
const { getMovieById, getRoomByCode, isPCloudRefInRoom } = require("../../../../lib/db");
const { isPCloudRef, fileIdFromRef, getFileLink, invalidateFileLink } = require("../../../../lib/pcloud");

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getUser() {
  try {
    const token = cookies().get("wt_session")?.value;
    return token ? verifyToken(token) : null;
  } catch {
    return null;
  }
}

async function resolveStorageRef(requestUrl) {
  const parsed = new URL(requestUrl);
  const movieId = parsed.searchParams.get("movieId");
  const roomCode = parsed.searchParams.get("room");
  const user = getUser();

  if (!user) return { error: "Not signed in", status: 401 };

  if (movieId) {
    const movie = await getMovieById(movieId, user.userId);
    if (!movie || !isPCloudRef(movie.video_url)) {
      return { error: "Movie not found", status: 404 };
    }
    return { ref: movie.video_url };
  }

  if (roomCode) {
    const code = roomCode.toUpperCase();
    const room = await getRoomByCode(code);
    if (!room) return { error: "Room not found", status: 404 };

    const requestedRef = parsed.searchParams.get("v");
    let ref = room.current_video_url || room.video_url;
    if (requestedRef && isPCloudRef(requestedRef)) {
      const allowed = await isPCloudRefInRoom(code, requestedRef);
      if (!allowed) {
        return { error: "Video does not belong to this room", status: 403 };
      }
      ref = requestedRef;
    }

    if (!isPCloudRef(ref)) {
      return { error: "Room video is not a pCloud file", status: 400 };
    }
    return { ref };
  }

  return { error: "A movieId or room is required", status: 400 };
}

async function fetchUpstream(fileId, range, bypassCache = false) {
  const upstreamUrl = await getFileLink(fileId, { bypassCache });
  const headers = range ? { Range: range } : {};
  return fetch(upstreamUrl, {
    method: "GET",
    headers,
    cache: "no-store",
    redirect: "follow",
  });
}

export async function GET(request) {
  try {
    const resolved = await resolveStorageRef(request.url);
    if (resolved.error) {
      return NextResponse.json({ error: resolved.error }, { status: resolved.status });
    }

    const fileId = fileIdFromRef(resolved.ref);
    if (!fileId) {
      return NextResponse.json({ error: "Invalid pCloud storage reference" }, { status: 400 });
    }

    const range = request.headers.get("range");
    let upstream = await fetchUpstream(fileId, range, false);
    if (upstream.status === 403 || upstream.status === 410) {
      invalidateFileLink(fileId);
      upstream = await fetchUpstream(fileId, range, true);
    }

    if (!upstream.ok && upstream.status !== 206) {
      const error = new Error(`pCloud video stream failed (${upstream.status})`);
      error.code = upstream.status;
      throw error;
    }

    const headers = new Headers();
    for (const name of [
      "content-type",
      "content-length",
      "content-range",
      "accept-ranges",
      "etag",
      "last-modified",
    ]) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }

    if (!headers.has("accept-ranges")) headers.set("accept-ranges", "bytes");
    if (!headers.has("content-type")) headers.set("content-type", "video/mp4");
    headers.set("Cache-Control", "private, no-store, max-age=0");

    return new Response(upstream.body, {
      status: upstream.status,
      headers,
    });
  } catch (error) {
    console.error("[storage stream]", error);
    const status = Number(error?.code);
    return NextResponse.json(
      { error: error?.message || "Video stream unavailable" },
      { status: status >= 400 && status < 600 ? status : 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
const { verifyToken } = require("../../../lib/auth");
const { createMovie, listMoviesForUser, deleteMovie } = require("../../../lib/db");
const {
  isPCloudRef,
  resolvePlaybackSource,
  getMetadataFromRef,
  isPCloudFileMissingError,
} = require("../../../lib/pcloud");

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function requireUser() {
  try {
    const token = cookies().get("wt_session")?.value;
    if (!token) return null;
    const payload = verifyToken(token);
    return payload?.userId ? payload : null;
  } catch {
    return null;
  }
}

async function reconcileExternalPCloudDeletes(movies, ownerId) {
  const checks = await Promise.allSettled(
    movies.map(async (movie) => {
      if (!isPCloudRef(movie.video_url)) return movie;
      try {
        await getMetadataFromRef(movie.video_url);
        return movie;
      } catch (error) {
        if (isPCloudFileMissingError(error)) {
          await deleteMovie(movie.id, ownerId).catch((e) =>
            console.error("[movies GET] stale delete failed:", e)
          );
          return null;
        }
        return movie;
      }
    })
  );

  return checks
    .map((res, idx) => (res.status === "fulfilled" ? res.value : movies[idx]))
    .filter(Boolean);
}

async function withPlayableUrl(movie) {
  if (!movie) return movie;
  if (!isPCloudRef(movie.video_url)) {
    return { ...movie, storage_ref: movie.video_url, fallback_url: null, stream_mode: "external" };
  }
  const proxyUrl = `/api/storage/stream?movieId=${encodeURIComponent(movie.id)}`;
  const resolved = await resolvePlaybackSource(movie.video_url, proxyUrl);
  return {
    ...movie,
    storage_ref: movie.video_url,
    video_url: resolved.url,
    fallback_url: resolved.fallbackUrl,
    stream_mode: resolved.mode,
  };
}

export async function GET() {
  try {
    const payload = requireUser();
    if (!payload) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

    const movies = await listMoviesForUser(payload.userId);
    const currentMovies = await reconcileExternalPCloudDeletes(movies, payload.userId);
    const playableMovies = await Promise.all(currentMovies.map(withPlayableUrl));

    return NextResponse.json({ ok: true, movies: playableMovies });
  } catch (error) {
    console.error("[movies GET]", error);
    return NextResponse.json({ error: error?.message || "Failed to load movies" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const payload = requireUser();
    if (!payload) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

    const body = await request.json();
    const title = String(body?.title || "").trim();
    const videoUrl = String(body?.videoUrl || "").trim();

    if (!title) return NextResponse.json({ error: "Movie title is required" }, { status: 400 });
    if (!videoUrl) return NextResponse.json({ error: "Video URL is required" }, { status: 400 });

    if (isPCloudRef(videoUrl)) {
      const metadata = await getMetadataFromRef(videoUrl);
      if (!metadata?.fileid) {
        return NextResponse.json({ error: "Invalid pCloud video reference" }, { status: 400 });
      }
      if (metadata.ismine === false) {
        return NextResponse.json({ error: "This pCloud file does not belong to your account" }, { status: 403 });
      }
    } else {
      let parsedUrl;
      try {
        parsedUrl = new URL(videoUrl);
      } catch {
        return NextResponse.json({ error: "Invalid video URL" }, { status: 400 });
      }
      if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
        return NextResponse.json({ error: "Invalid video URL" }, { status: 400 });
      }
    }

    const movie = await createMovie({ title, videoUrl, ownerId: payload.userId });
    const result = await withPlayableUrl(movie);
    return NextResponse.json({ ok: true, movie: result }, { status: 200 });
  } catch (error) {
    console.error("[movies POST]", error);
    return NextResponse.json({ error: error?.message || "Failed to save movie" }, { status: 500 });
  }
}

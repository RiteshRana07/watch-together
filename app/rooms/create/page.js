"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Nav from "../../../components/Nav";
import { useCurrentUser } from "../../../lib/use-current-user";

const PRESETS = [2, 4, 6, 10, 25];

function CreateRoomContent() {
  const user = useCurrentUser();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [movies, setMovies] = useState(undefined);
  const [source, setSource] = useState("library");
  const [movieId, setMovieId] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [name, setName] = useState("");
  const [maxParticipants, setMaxParticipants] = useState("10");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    fetch("/api/movies")
      .then((r) => r.json())
      .then((d) => {
        const list = d.movies || [];
        setMovies(list);
        const requested = searchParams.get("movieId");
        if (requested && list.some((m) => m.id === requested)) {
          setMovieId(requested);
          setSource("library");
        }
      })
      .catch(() => setMovies([]));
  }, [user, searchParams]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const cap = Number(maxParticipants);

    if (!name.trim()) return setError("Give your watch party a name.");
    if (source === "library" && !movieId) return setError("Pick a movie from your library.");
    if (source === "url" && !videoUrl.trim()) return setError("Paste a video URL.");
    if (!Number.isInteger(cap) || cap < 1 || cap > 500) return setError("Room size must be between 1 and 500.");

    setBusy(true);
    try {
      const body =
        source === "library"
          ? { name, source: "library", movieId, maxParticipants: cap }
          : { name, source: "url", videoUrl, maxParticipants: cap };

      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create room");
      router.push(`/room/${data.room.code}`);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  if (!user) return null;

  return (
    <main className="min-h-screen">
      <Nav username={user.username} email={user.email} />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <Link href="/rooms" className="text-[11px] uppercase tracking-[0.18em] text-neutral-400 hover:text-white">
          ← BACK TO ROOMS
        </Link>

        <p className="micro-label mt-6 mb-2">PRIVATE WATCH PARTY</p>
        <h1 className="font-serif text-5xl font-normal text-[#f7f0ec] mb-2">Create a watch room</h1>
        <p className="text-sm text-neutral-400 mb-8 leading-relaxed">
          Pick a movie from your pCloud library or paste a YouTube, Vimeo, Dailymotion, Google Drive, or direct video link. Everyone watches together, perfectly in sync.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-xs font-semibold text-neutral-200 block mb-3">What do you want to watch?</label>
            <div className="grid sm:grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => setSource("library")}
                className={`text-left p-5 rounded-2xl border transition-all ${
                  source === "library"
                    ? "bg-accent-soft border-accent"
                    : "vynema-card-hover"
                }`}
              >
                <span className="w-8 h-8 rounded-lg btn-primary inline-flex items-center justify-center text-xs mb-3">
                  🎬
                </span>
                <p className="font-semibold text-sm text-white mb-1">Movie from your library</p>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Pick a film you&apos;ve uploaded to pCloud and watch it together in perfect sync.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setSource("url")}
                className={`text-left p-5 rounded-2xl border transition-all ${
                  source === "url"
                    ? "bg-accent-soft border-accent"
                    : "vynema-card-hover"
                }`}
              >
                <span className="w-8 h-8 rounded-lg bg-white/[0.08] inline-flex items-center justify-center text-xs mb-3">
                  ▶
                </span>
                <p className="font-semibold text-sm text-white mb-1">YouTube or video site</p>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Paste any YouTube, Vimeo, Dailymotion, Google Drive, or direct video link.
                </p>
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-neutral-200 block mb-1">Room name</label>
            <p className="text-[11px] text-neutral-500 mb-2">Give your watch party a name you&apos;ll recognize.</p>
            <input
              className="w-full bg-surface border border-line focus:border-accent focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-600"
              placeholder="Friday Movie Night"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-neutral-200 block mb-2">Room capacity (up to 500)</label>
            <div className="flex flex-wrap items-center gap-2">
              {PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setMaxParticipants(String(n))}
                  className={`px-3.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    Number(maxParticipants) === n
                      ? "border-accent text-white bg-accent-soft"
                      : "border-line bg-surface text-neutral-400 hover:text-white"
                  }`}
                >
                  {n}
                </button>
              ))}
              <input
                type="text"
                inputMode="numeric"
                value={PRESETS.includes(Number(maxParticipants)) ? "" : maxParticipants}
                onChange={(e) => setMaxParticipants(e.target.value.replace(/\D/g, "").slice(0, 3))}
                placeholder="Custom"
                className="w-24 bg-surface border border-line focus:border-accent focus:outline-none rounded-lg px-3 py-1.5 text-xs text-white"
              />
            </div>
          </div>

          {source === "library" ? (
            movies && movies.length === 0 ? (
              <div className="vynema-card rounded-xl p-4 text-xs text-neutral-400">
                No movies in your library yet —{" "}
                <Link href="/library" className="text-accent hover:underline font-medium">
                  upload one first
                </Link>
                .
              </div>
            ) : (
              <div>
                <label className="text-xs font-semibold text-neutral-200 block mb-2">Choose a movie</label>
                <select
                  className="w-full bg-surface border border-line focus:border-accent focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white"
                  value={movieId}
                  onChange={(e) => setMovieId(e.target.value)}
                >
                  <option value="">Select a movie...</option>
                  {(movies || []).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>
            )
          ) : (
            <div>
              <label className="text-xs font-semibold text-neutral-200 block mb-2">Video link</label>
              <input
                className="w-full bg-surface border border-line focus:border-accent focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-600"
                placeholder="https://youtube.com/watch?v=... or Vimeo / Drive / MP4"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
              />
            </div>
          )}

          {error && (
            <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-xs text-red-300">
              {error}
            </div>
          )}

          <button
            disabled={busy}
            className="btn-primary px-6 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
          >
            {busy ? "Opening room..." : "Create watch room"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default function CreateRoomPage() {
  return (
    <Suspense fallback={null}>
      <CreateRoomContent />
    </Suspense>
  );
}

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
<<<<<<< HEAD
  const [maxParticipants, setMaxParticipants] = useState("4");
=======
  const [maxParticipants, setMaxParticipants] = useState("10");
>>>>>>> 1bfbb14 (second commit)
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
<<<<<<< HEAD
    if (source === "library" && !movieId) return setError("Pick a movie from your pCloud library.");
=======
    if (source === "library" && !movieId) return setError("Pick a movie from your library.");
>>>>>>> 1bfbb14 (second commit)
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
<<<<<<< HEAD
      <Nav username={user.username} />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <Link href="/rooms" className="text-xs font-medium text-neutral-400 hover:text-white">
          ← Back to rooms
        </Link>

        <div className="mt-5 mb-7">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-1">
            New Watch Party
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Create a Watch Room</h1>
          <p className="text-sm text-neutral-400 mt-1">
            Pick a movie from pCloud or paste a link from YouTube, Vimeo, Dailymotion, Google Drive, or direct MP4.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
          {/* Source Selector */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400 block mb-3">
              Video Source
            </label>
            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSource("library")}
                className={`text-left p-4 rounded-2xl border transition-all ${
                  source === "library"
                    ? "border-violet-500 bg-violet-500/15"
                    : "border-white/[0.08] bg-black/30 hover:border-white/[0.18]"
                }`}
              >
                <p className="font-semibold text-sm text-white mb-1">🎬 pCloud Movie Library</p>
                <p className="text-xs text-neutral-400">Stream your uploaded videos directly from pCloud.</p>
=======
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
>>>>>>> 1bfbb14 (second commit)
              </button>

              <button
                type="button"
                onClick={() => setSource("url")}
<<<<<<< HEAD
                className={`text-left p-4 rounded-2xl border transition-all ${
                  source === "url"
                    ? "border-violet-500 bg-violet-500/15"
                    : "border-white/[0.08] bg-black/30 hover:border-white/[0.18]"
                }`}
              >
                <p className="font-semibold text-sm text-white mb-1">🌐 YouTube &amp; Video Sites</p>
                <p className="text-xs text-neutral-400">YouTube, Vimeo, Dailymotion, Google Drive, or MP4.</p>
=======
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
>>>>>>> 1bfbb14 (second commit)
              </button>
            </div>
          </div>

<<<<<<< HEAD
          {/* Room Name */}
          <div>
            <label className="text-xs font-medium text-neutral-300 block mb-1.5">Room Name</label>
            <input
              className="w-full bg-black/40 border border-white/[0.1] focus:border-violet-500 focus:outline-none rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-neutral-500"
=======
          <div>
            <label className="text-xs font-semibold text-neutral-200 block mb-1">Room name</label>
            <p className="text-[11px] text-neutral-500 mb-2">Give your watch party a name you&apos;ll recognize.</p>
            <input
              className="w-full bg-surface border border-line focus:border-accent focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-600"
>>>>>>> 1bfbb14 (second commit)
              placeholder="Friday Movie Night"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

<<<<<<< HEAD
          {/* Capacity */}
          <div>
            <label className="text-xs font-medium text-neutral-300 block mb-1.5">
              Room Capacity (1 – 500 viewers)
            </label>
=======
          <div>
            <label className="text-xs font-semibold text-neutral-200 block mb-2">Room capacity (up to 500)</label>
>>>>>>> 1bfbb14 (second commit)
            <div className="flex flex-wrap items-center gap-2">
              {PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setMaxParticipants(String(n))}
<<<<<<< HEAD
                  className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                    Number(maxParticipants) === n
                      ? "border-violet-500 text-violet-300 bg-violet-500/15"
                      : "border-white/[0.08] bg-black/30 text-neutral-400 hover:text-white"
=======
                  className={`px-3.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    Number(maxParticipants) === n
                      ? "border-accent text-white bg-accent-soft"
                      : "border-line bg-surface text-neutral-400 hover:text-white"
>>>>>>> 1bfbb14 (second commit)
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
<<<<<<< HEAD
                className="w-24 bg-black/40 border border-white/[0.1] focus:border-violet-500 focus:outline-none rounded-xl px-3 py-2 text-xs text-white"
=======
                className="w-24 bg-surface border border-line focus:border-accent focus:outline-none rounded-lg px-3 py-1.5 text-xs text-white"
>>>>>>> 1bfbb14 (second commit)
              />
            </div>
          </div>

<<<<<<< HEAD
          {/* Movie or URL */}
          {source === "library" ? (
            movies && movies.length === 0 ? (
              <div className="p-4 rounded-2xl bg-black/40 border border-white/[0.08] text-xs text-neutral-400">
                No movies in your pCloud library yet.{" "}
                <Link href="/library" className="text-violet-400 hover:underline font-medium">
                  Upload one first →
                </Link>
              </div>
            ) : (
              <div>
                <label className="text-xs font-medium text-neutral-300 block mb-1.5">Choose a Movie</label>
                <select
                  className="w-full bg-black/50 border border-white/[0.1] focus:border-violet-500 focus:outline-none rounded-xl px-4 py-2.5 text-sm text-white"
=======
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
>>>>>>> 1bfbb14 (second commit)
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
<<<<<<< HEAD
              <label className="text-xs font-medium text-neutral-300 block mb-1.5">Video URL</label>
              <input
                className="w-full bg-black/40 border border-white/[0.1] focus:border-violet-500 focus:outline-none rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-neutral-500"
=======
              <label className="text-xs font-semibold text-neutral-200 block mb-2">Video link</label>
              <input
                className="w-full bg-surface border border-line focus:border-accent focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-600"
>>>>>>> 1bfbb14 (second commit)
                placeholder="https://youtube.com/watch?v=... or Vimeo / Drive / MP4"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
              />
<<<<<<< HEAD
              <p className="text-[11px] text-neutral-500 mt-2">
                You can queue additional videos from any supported site once inside the room.
              </p>
=======
>>>>>>> 1bfbb14 (second commit)
            </div>
          )}

          {error && (
<<<<<<< HEAD
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-xs text-red-300">
=======
            <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-xs text-red-300">
>>>>>>> 1bfbb14 (second commit)
              {error}
            </div>
          )}

          <button
            disabled={busy}
<<<<<<< HEAD
            className="w-full sm:w-auto px-6 py-3 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 shadow-lg shadow-violet-600/20"
          >
            {busy ? "Creating room..." : "Launch Watch Room →"}
=======
            className="btn-primary px-6 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
          >
            {busy ? "Opening room..." : "Create watch room"}
>>>>>>> 1bfbb14 (second commit)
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

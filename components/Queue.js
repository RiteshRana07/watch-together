"use client";
import { useEffect, useState } from "react";
const { getProviderLabel } = require("../lib/video-embed");

export default function Queue({
  code,
  channel,
  isHost,
  currentVideoTitle,
  currentVideoRef,
  originalVideoTitle,
  originalVideoRef,
  onPlayOriginal,
  onVideoChange,
  onAddToQueue,
}) {
  const [queue, setQueue] = useState([]);
  const [busyId, setBusyId] = useState(null);
  const [quickUrl, setQuickUrl] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");
  const [movies, setMovies] = useState([]);
  const [showLibraryPicker, setShowLibraryPicker] = useState(false);

  async function loadQueue() {
    try {
      const res = await fetch(`/api/rooms/${code}/queue`, { cache: "no-store" });
      const data = await res.json();
      if (res.ok) setQueue(data.queue || []);
    } catch {}
  }

  useEffect(() => {
    loadQueue();
    if (!channel) return;
    const refresh = () => loadQueue();
    channel.bind("room:queue-changed", refresh);
    return () => channel.unbind("room:queue-changed", refresh);
  }, [code, channel]);

  async function openLibraryPicker() {
    setShowLibraryPicker((s) => !s);
    if (movies.length === 0) {
      try {
        const res = await fetch("/api/movies", { cache: "no-store" });
        const data = await res.json();
        if (res.ok) setMovies(data.movies || []);
      } catch {}
    }
  }

  async function handleQuickAdd(e) {
    e.preventDefault();
    const url = quickUrl.trim();
    if (!url) return;
    setAdding(true);
    setAddError("");
    try {
      const err = await onAddToQueue?.(url);
      if (err) setAddError(err);
      else setQuickUrl("");
    } finally {
      setAdding(false);
    }
  }

  async function addLibraryMovie(movieId) {
    setAdding(true);
    setAddError("");
    try {
      const res = await fetch(`/api/rooms/${code}/queue`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId }),
      });
      const data = await res.json();
      if (!res.ok) setAddError(data.error || "Couldn't queue movie");
      else {
        setShowLibraryPicker(false);
        await loadQueue();
      }
    } finally {
      setAdding(false);
    }
  }

  async function playItem(id) {
    if (!isHost) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/rooms/${code}/queue/play`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (!res.ok) alert(data.error || "Couldn't play this queued video");
      else {
        await loadQueue();
        if (data.playableVideoUrl || data.room) {
          onVideoChange?.({
            videoUrl: data.playableVideoUrl,
            fallbackUrl: data.fallbackUrl || null,
            videoRef: data.videoRef || data.item?.video_url || data.room?.current_video_url || data.room?.video_url,
            videoTitle: data.room?.current_video_title || data.room?.video_title,
            videoSource: data.room?.current_video_source || data.room?.video_source,
            autoplay: true,
          });
        }
      }
    } finally {
      setBusyId(null);
    }
  }

  async function removeItem(id) {
    const res = await fetch(`/api/rooms/${code}/queue?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) loadQueue();
  }

  const originalIsCurrent =
    Boolean(originalVideoRef && currentVideoRef && originalVideoRef === currentVideoRef) ||
    Boolean(originalVideoTitle && currentVideoTitle === originalVideoTitle && !currentVideoRef);

  return (
<<<<<<< HEAD
    <div className="glass-card rounded-2xl p-4 sm:p-5">
=======
    <div className="vynema-card rounded-2xl p-4 sm:p-5">
>>>>>>> 1bfbb14 (second commit)
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-white">Up Next Queue</h2>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/[0.06] text-neutral-400">
              {queue.length}
            </span>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
<<<<<<< HEAD
            Anyone can add YouTube, Vimeo, Dailymotion, Drive, or direct links. Only the host starts playback.
=======
            Queued videos stay separate from the original screening. Only the host starts playback.
>>>>>>> 1bfbb14 (second commit)
          </p>
        </div>

        <div className="flex items-center gap-2">
<<<<<<< HEAD
          <button
            type="button"
            onClick={openLibraryPicker}
            className="text-xs px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-neutral-200 font-medium border border-white/[0.08] transition-colors"
          >
            + From Library
          </button>
          {isHost && !originalIsCurrent && (
            <button
              type="button"
              onClick={onPlayOriginal}
              className="text-xs px-3 py-1.5 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 text-violet-200 border border-violet-500/30 font-medium transition-colors"
            >
=======
          <button type="button" onClick={openLibraryPicker} className="btn-secondary text-xs px-3 py-1.5 rounded-lg">
            + From Library
          </button>
          {isHost && !originalIsCurrent && (
            <button type="button" onClick={onPlayOriginal} className="btn-primary text-xs px-3 py-1.5 rounded-lg font-medium">
>>>>>>> 1bfbb14 (second commit)
              ▶ Play Original
            </button>
          )}
        </div>
      </div>

<<<<<<< HEAD
      {/* Inline Quick-Add URL Bar */}
=======
>>>>>>> 1bfbb14 (second commit)
      <form onSubmit={handleQuickAdd} className="flex flex-col sm:flex-row gap-2 mb-3">
        <input
          value={quickUrl}
          onChange={(e) => setQuickUrl(e.target.value)}
          placeholder="Paste YouTube, Vimeo, Dailymotion, Google Drive, or MP4 link..."
<<<<<<< HEAD
          className="flex-1 bg-black/40 border border-white/[0.08] focus:border-violet-500/60 focus:outline-none rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white placeholder:text-neutral-500"
=======
          className="flex-1 bg-canvas border border-line focus:border-accent focus:outline-none rounded-lg px-3.5 py-2 text-xs text-white placeholder:text-neutral-500"
>>>>>>> 1bfbb14 (second commit)
        />
        <button
          type="submit"
          disabled={adding || !quickUrl.trim()}
<<<<<<< HEAD
          className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors whitespace-nowrap"
=======
          className="btn-primary px-4 py-2 rounded-lg text-xs font-medium disabled:opacity-50 whitespace-nowrap"
>>>>>>> 1bfbb14 (second commit)
        >
          {adding ? "Adding..." : "+ Add to Queue"}
        </button>
      </form>

      {addError && <p className="text-xs text-red-400 mb-3">{addError}</p>}

      {showLibraryPicker && (
<<<<<<< HEAD
        <div className="mb-4 p-3 rounded-xl bg-black/50 border border-white/[0.08] space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-neutral-300">Add from your pCloud Library</p>
            <button
              type="button"
              onClick={() => setShowLibraryPicker(false)}
              className="text-xs text-neutral-500 hover:text-white"
            >
=======
        <div className="mb-4 p-3 rounded-xl bg-canvas border border-line space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-neutral-300">Add from your pCloud Library</p>
            <button type="button" onClick={() => setShowLibraryPicker(false)} className="text-xs text-neutral-500 hover:text-white">
>>>>>>> 1bfbb14 (second commit)
              Close
            </button>
          </div>
          {movies.length === 0 ? (
            <p className="text-xs text-neutral-500">No movies in your library yet.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto">
              {movies.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  disabled={adding}
                  onClick={() => addLibraryMovie(m.id)}
<<<<<<< HEAD
                  className="text-left px-3 py-2 rounded-lg bg-white/[0.04] hover:bg-violet-500/20 border border-white/[0.06] text-xs text-neutral-200 truncate transition-colors"
=======
                  className="text-left px-3 py-2 rounded-lg bg-surface hover:bg-accent-soft border border-line text-xs text-neutral-200 truncate transition-colors"
>>>>>>> 1bfbb14 (second commit)
                >
                  🎬 {m.title}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {queue.length === 0 ? (
<<<<<<< HEAD
        <div className="rounded-xl border border-dashed border-white/[0.08] py-6 text-center">
          <p className="text-xs text-neutral-500">Queue is empty. Paste a link above or pick from your library.</p>
=======
        <div className="rounded-xl border border-dashed border-line py-5 text-center">
          <p className="text-xs text-neutral-500">No videos queued yet.</p>
>>>>>>> 1bfbb14 (second commit)
        </div>
      ) : (
        <div className="space-y-2">
          {queue.map((item, index) => {
            const isNowPlaying = currentVideoRef && item.video_url === currentVideoRef;
            return (
              <div
                key={item.id}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 border transition-colors ${
<<<<<<< HEAD
                  isNowPlaying
                    ? "bg-violet-500/10 border-violet-500/35"
                    : "bg-black/35 border-white/[0.06] hover:border-white/[0.12]"
                }`}
              >
                <span className="text-xs font-mono text-neutral-500 w-5 text-center shrink-0">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-neutral-100 truncate">
                      {item.video_title || item.video_url}
                    </p>
                    {isNowPlaying && (
                      <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-violet-500/25 text-violet-300">
=======
                  isNowPlaying ? "bg-accent-soft border-accent/60" : "bg-canvas/60 border-line"
                }`}
              >
                <span className="text-xs font-mono text-neutral-500 w-4 text-center shrink-0">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-xs sm:text-sm font-medium text-white truncate">
                      {item.video_title || item.video_url}
                    </p>
                    {isNowPlaying && (
                      <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-accent text-white">
>>>>>>> 1bfbb14 (second commit)
                        Playing
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    {getProviderLabel(item.video_source, item.video_url)} · added by {item.added_by_username || "viewer"}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isHost && (
                    <button
                      type="button"
                      onClick={() => playItem(item.id)}
                      disabled={busyId === item.id}
<<<<<<< HEAD
                      className="text-xs px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-medium disabled:opacity-50 transition-colors"
=======
                      className="btn-primary text-xs px-3 py-1.5 rounded-lg font-medium disabled:opacity-50"
>>>>>>> 1bfbb14 (second commit)
                    >
                      {busyId === item.id ? "Loading..." : "▶ Play"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
<<<<<<< HEAD
                    className="text-xs px-2 py-1.5 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
=======
                    className="text-xs px-2 py-1.5 rounded-lg text-neutral-400 hover:text-red-400 transition-colors"
>>>>>>> 1bfbb14 (second commit)
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

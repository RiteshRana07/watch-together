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
    <div className="vynema-card rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-white">Up Next Queue</h2>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/[0.06] text-neutral-400">
              {queue.length}
            </span>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Queued videos stay separate from the original screening. Only the host starts playback.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={openLibraryPicker} className="btn-secondary text-xs px-3 py-1.5 rounded-lg">
            + From Library
          </button>
          {isHost && !originalIsCurrent && (
            <button type="button" onClick={onPlayOriginal} className="btn-primary text-xs px-3 py-1.5 rounded-lg font-medium">
              ▶ Play Original
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleQuickAdd} className="flex flex-col sm:flex-row gap-2 mb-3">
        <input
          value={quickUrl}
          onChange={(e) => setQuickUrl(e.target.value)}
          placeholder="Paste YouTube, Vimeo, Dailymotion, Google Drive, or MP4 link..."
          className="flex-1 bg-canvas border border-line focus:border-accent focus:outline-none rounded-lg px-3.5 py-2 text-xs text-white placeholder:text-neutral-500"
        />
        <button
          type="submit"
          disabled={adding || !quickUrl.trim()}
          className="btn-primary px-4 py-2 rounded-lg text-xs font-medium disabled:opacity-50 whitespace-nowrap"
        >
          {adding ? "Adding..." : "+ Add to Queue"}
        </button>
      </form>

      {addError && <p className="text-xs text-red-400 mb-3">{addError}</p>}

      {showLibraryPicker && (
        <div className="mb-4 p-3 rounded-xl bg-canvas border border-line space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-neutral-300">Add from your pCloud Library</p>
            <button type="button" onClick={() => setShowLibraryPicker(false)} className="text-xs text-neutral-500 hover:text-white">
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
                  className="text-left px-3 py-2 rounded-lg bg-surface hover:bg-accent-soft border border-line text-xs text-neutral-200 truncate transition-colors"
                >
                  🎬 {m.title}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {queue.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line py-5 text-center">
          <p className="text-xs text-neutral-500">No videos queued yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {queue.map((item, index) => {
            const isNowPlaying = currentVideoRef && item.video_url === currentVideoRef;
            return (
              <div
                key={item.id}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 border transition-colors ${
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
                      className="btn-primary text-xs px-3 py-1.5 rounded-lg font-medium disabled:opacity-50"
                    >
                      {busyId === item.id ? "Loading..." : "▶ Play"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="text-xs px-2 py-1.5 rounded-lg text-neutral-400 hover:text-red-400 transition-colors"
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

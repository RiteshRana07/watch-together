"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Nav from "../../components/Nav";
import { useCurrentUser } from "../../lib/use-current-user";

function formatMB(bytes) {
  const val = Number(bytes || 0) / (1024 * 1024);
  return val >= 10 ? val.toFixed(0) : val.toFixed(1);
}

async function uploadToPCloud(file, title, onProgress) {
  const prepareResponse = await fetch("/api/storage/upload", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title,
      filename: file.name,
      contentType: file.type,
      size: file.size,
    }),
  });

  const prepare = await prepareResponse.json().catch(() => ({}));
  if (!prepareResponse.ok || !prepare.ok) {
    throw new Error(prepare.error || `Could not prepare pCloud upload (HTTP ${prepareResponse.status}).`);
  }

  await new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append("file", file, prepare.filename || file.name);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", prepare.uploadUrl, true);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded);
    };
    xhr.onload = () => {
      let data = {};
      try {
        data = JSON.parse(xhr.responseText || "{}");
      } catch {
        return reject(new Error(`pCloud returned invalid JSON (HTTP ${xhr.status}).`));
      }
      if (xhr.status < 200 || xhr.status >= 300 || Number(data.result) !== 0) {
        return reject(new Error(data.error || `pCloud upload failed (result ${data.result ?? xhr.status}).`));
      }
      resolve(data);
    };
    xhr.onerror = () => reject(new Error("Network error while uploading directly to pCloud."));
    xhr.onabort = () => reject(new Error("Upload cancelled."));
    xhr.send(formData);
  });

  onProgress?.(file.size);

  const finalizeResponse = await fetch("/api/storage/upload/complete", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      objectName: prepare.objectName,
      filename: file.name,
      title,
    }),
  });
  const finalized = await finalizeResponse.json().catch(() => ({}));
  if (!finalizeResponse.ok || !finalized.ok) {
    throw new Error(finalized.error || `Could not finalize pCloud upload (HTTP ${finalizeResponse.status}).`);
  }
  return finalized;
}

export default function LibraryPage() {
  const user = useCurrentUser();
  const [movies, setMovies] = useState(undefined);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progressBytes, setProgressBytes] = useState(0);
  const [speedMBs, setSpeedMBs] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const uploadStartRef = useRef(0);

  const progressPercent = useMemo(() => {
    if (!file?.size) return 0;
    return Math.min(100, (progressBytes / file.size) * 100);
  }, [file, progressBytes]);

  const filteredMovies = useMemo(() => {
    if (!movies) return [];
    const q = search.trim().toLowerCase();
    if (!q) return movies;
    return movies.filter((m) => String(m.title || "").toLowerCase().includes(q));
  }, [movies, search]);

  async function loadMovies({ preservePlaybackUrls = true } = {}) {
    try {
      const response = await fetch("/api/movies", { cache: "no-store", credentials: "include" });
      const data = await response.json();
      if (!response.ok) return;
      const incoming = data.movies || [];
      setMovies((previous) => {
        if (!preservePlaybackUrls || !Array.isArray(previous)) return incoming;
        const previousById = new Map(previous.map((m) => [String(m.id), m]));
        return incoming.map((movie) => {
          const old = previousById.get(String(movie.id));
          if (old?.video_url && movie.storage_ref) {
            return { ...movie, video_url: old.video_url, fallback_url: old.fallback_url || movie.fallback_url };
          }
          return movie;
        });
      });
    } catch {}
  }

  async function saveMovie(titleValue, storageRefValue) {
    const response = await fetch("/api/movies", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: titleValue, videoUrl: storageRefValue }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Couldn't save the movie to your library.");
    return data.movie;
  }

  useEffect(() => {
    if (!user) return;
    loadMovies({ preservePlaybackUrls: false });

    const syncTimer = setInterval(() => {
      if (document.visibilityState === "visible") {
        loadMovies({ preservePlaybackUrls: true });
      }
    }, 60000);

    const onFocus = () => loadMovies({ preservePlaybackUrls: true });
    window.addEventListener("focus", onFocus);

    try {
      const pending = JSON.parse(localStorage.getItem("wt_pending_movie") || "null");
      if (pending?.title && pending?.storageRef) {
        saveMovie(pending.title, pending.storageRef)
          .then(() => {
            localStorage.removeItem("wt_pending_movie");
            return loadMovies({ preservePlaybackUrls: true });
          })
          .catch(() => {});
      }
    } catch {}

    return () => {
      clearInterval(syncTimer);
      window.removeEventListener("focus", onFocus);
    };
  }, [user]);

  async function refreshMoviePlayback(movieId, forceProxy = false) {
    try {
      const response = await fetch("/api/storage/download-url", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId, forceProxy }),
      });
      const data = await response.json();
      if (!response.ok || !data.url) return null;
      setMovies((prev) =>
        (prev || []).map((m) =>
          String(m.id) === String(movieId) ? { ...m, video_url: data.url, fallback_url: data.fallbackUrl } : m
        )
      );
      return data.url;
    } catch {
      return null;
    }
  }

  function handleSelectFile(selected) {
    if (!selected) return;
    setFile(selected);
    if (!title.trim()) {
      const autoTitle = selected.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
      setTitle(autoTitle.slice(0, 180));
    }
  }

  async function handleUpload(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!title.trim()) return setError("Give the movie a title.");
    if (!file) return setError("Choose a video file.");

    setBusy(true);
    setProgressBytes(0);
    setSpeedMBs(0);
    uploadStartRef.current = Date.now();

    try {
      const result = await uploadToPCloud(file, title.trim(), (uploaded) => {
        setProgressBytes(uploaded);
        const elapsedSec = Math.max(0.2, (Date.now() - uploadStartRef.current) / 1000);
        setSpeedMBs(uploaded / (1024 * 1024) / elapsedSec);
      });

      if (!result.storageRef) throw new Error("pCloud upload completed but no storage reference was returned.");

      localStorage.setItem("wt_pending_movie", JSON.stringify({ title: title.trim(), storageRef: result.storageRef }));
      await saveMovie(title.trim(), result.storageRef);
      localStorage.removeItem("wt_pending_movie");

      setProgressBytes(file.size);
      setSuccess(`"${title.trim()}" uploaded directly to pCloud /${result.folderName}.`);
      await loadMovies({ preservePlaybackUrls: false });
      setTitle("");
      setFile(null);
      setProgressBytes(0);
      setShowForm(false);
    } catch (err) {
      setError(err?.message || "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this movie from your library and from pCloud?")) return;
    const response = await fetch(`/api/movies/${id}`, { method: "DELETE", credentials: "include" });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      return alert(data.error || "Couldn't remove the movie.");
    }
    setMovies((prev) => (prev || []).filter((m) => m.id !== id));
  }

  if (!user) return null;

  return (
    <main className="min-h-screen">
      <Nav username={user.username} email={user.email} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        {/* Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="micro-label mb-2">THE VAULT / YOUR REELS</p>
            <h1 className="font-serif text-5xl sm:text-6xl font-normal text-[#f7f0ec] leading-[1.06]">
              Your collection.
              <span className="block text-serif-muted">
                {movies && movies.length === 0
                  ? "The shelves are bare."
                  : movies
                  ? `${movies.length} ${movies.length === 1 ? "reel" : "reels"} ready to screen.`
                  : "Loading shelves..."}
              </span>
            </h1>
            <p className="text-sm text-neutral-400 mt-4 max-w-xl leading-relaxed">
              Upload a movie you own and it lands directly in your pCloud/{user.username} folder, ready to stream privately or screen with friends.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => setShowForm((v) => !v)}
              disabled={busy}
              className="btn-primary px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
            >
              {showForm ? "Close uploader" : "Upload movie"}
            </button>
            <Link href="/rooms/create" className="btn-secondary px-5 py-2.5 rounded-lg text-sm font-medium">
              Create a room
            </Link>
          </div>
        </div>

        {success && (
          <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3.5 text-sm text-emerald-300">
            {success}
          </div>
        )}

        {/* Exact Vynema Upload Form */}
        {showForm && (
          <form onSubmit={handleUpload} className="mb-10 max-w-2xl mx-auto vynema-card rounded-2xl p-6 sm:p-8 space-y-6">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                handleSelectFile(e.dataTransfer.files?.[0]);
              }}
              className={`rounded-xl border border-dashed p-8 text-center transition-colors ${
                dragOver ? "border-accent bg-accent-soft" : "border-line bg-canvas/50"
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-white/[0.05] border border-line flex items-center justify-center mx-auto mb-3 text-neutral-300">
                ↑
              </div>
              <p className="text-sm font-semibold text-white mb-1">
                {file ? `${file.name} (${formatMB(file.size)} MB)` : "Select your movie file"}
              </p>
              <p className="text-xs text-neutral-500 mb-5">
                Choose an MP4, MOV, MKV, WebM, or OGG file up to 3 GB. Uploads directly to pCloud.
              </p>
              <label className="inline-block btn-primary px-5 py-2 rounded-lg text-xs font-medium cursor-pointer">
                Browse files
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/ogg,video/quicktime,video/x-matroska"
                  disabled={busy}
                  onChange={(e) => handleSelectFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-200 mb-1">Movie Title</label>
              <p className="text-[11px] text-neutral-500 mb-2">
                This name appears in your library, watch rooms, and as the filename in pCloud/{user.username}.
              </p>
              <input
                className="w-full bg-canvas border border-line focus:border-accent focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-600"
                placeholder="Interstellar"
                maxLength={180}
                value={title}
                disabled={busy}
                onChange={(e) => setTitle(e.target.value)}
              />
              <p className="text-[10px] text-neutral-500 text-right mt-1">{title.length}/180</p>
            </div>

            {error && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                {error}
              </div>
            )}

            {busy && file && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-neutral-300">
                  <span>Uploading directly to pCloud ({speedMBs.toFixed(1)} MB/s)</span>
                  <span>
                    {formatMB(progressBytes)} / {formatMB(file.size)} MB ({Math.round(progressPercent)}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full bg-accent transition-all duration-150"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={busy || !file || !title.trim()}
              className="w-full btn-primary py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
            >
              {busy ? "Uploading to pCloud..." : "Upload & add to library"}
            </button>
          </form>
        )}

        {/* Search bar when movies exist */}
        {movies && movies.length > 0 && (
          <div className="mb-6 flex items-center justify-between gap-4">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter your reels..."
              className="w-full sm:w-72 bg-surface border border-line focus:border-accent focus:outline-none rounded-lg px-3.5 py-2 text-xs sm:text-sm text-white placeholder:text-neutral-500"
            />
            <span className="text-xs text-neutral-500 hidden sm:inline">
              Auto-synced with pCloud/{user.username}
            </span>
          </div>
        )}

        {/* Empty State matching video */}
        {movies && movies.length === 0 && !showForm && (
          <div className="vynema-card rounded-2xl py-20 px-6 text-center border-dashed">
            <p className="font-serif text-3xl text-[#f7f0ec] mb-2">Nothing on the shelves yet</p>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-md mx-auto mb-6 leading-relaxed">
              Upload a movie you own and it lands right here in your pCloud vault — ready to preview or screen privately in a watch room.
            </p>
            <button onClick={() => setShowForm(true)} className="btn-primary px-5 py-2.5 rounded-lg text-sm font-medium">
              Upload your first movie
            </button>
          </div>
        )}

        {/* Movie Cards Grid */}
        {movies && movies.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredMovies.map((movie) => (
              <div key={movie.id} className="vynema-card rounded-2xl overflow-hidden flex flex-col">
                <div className="aspect-video bg-black relative">
                  {movie.video_url ? (
                    <video
                      className="w-full h-full object-contain bg-black"
                      controls
                      preload="metadata"
                      playsInline
                      referrerPolicy="no-referrer"
                      src={movie.video_url}
                      onError={async (event) => {
                        const el = event.currentTarget;
                        if (movie.fallback_url && el.dataset.usedFallback !== "1") {
                          el.dataset.usedFallback = "1";
                          el.src = movie.fallback_url;
                          return;
                        }
                        if (el.dataset.retry === "1") return;
                        el.dataset.retry = "1";
                        const freshUrl = await refreshMoviePlayback(movie.id, true);
                        if (freshUrl) el.src = freshUrl;
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-neutral-600 text-2xl">🎬</div>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-medium text-white truncate" title={movie.title}>
                      {movie.title}
                    </h3>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      {movie.stream_mode === "direct" ? "Direct pCloud stream" : "pCloud vault"}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-line">
                    <Link
                      href={`/rooms/create?movieId=${encodeURIComponent(movie.id)}`}
                      className="text-xs font-medium text-accent hover:underline"
                    >
                      Screen in room →
                    </Link>
                    <button
                      onClick={() => handleDelete(movie.id)}
                      className="text-xs text-neutral-500 hover:text-red-400 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Nav from "../../components/Nav";
import { useCurrentUser } from "../../lib/use-current-user";

export default function Dashboard() {
  const user = useCurrentUser();
  const [movies, setMovies] = useState(null);
  const [rooms, setRooms] = useState(null);

  useEffect(() => {
    if (!user) return;
    fetch("/api/movies").then((r) => r.json()).then((d) => setMovies(d.movies || [])).catch(() => setMovies([]));
    fetch("/api/rooms").then((r) => r.json()).then((d) => setRooms(d.rooms || [])).catch(() => setRooms([]));
  }, [user]);

  if (!user) return null;

  const movieCount = movies ? movies.length : 0;
  const roomCount = rooms ? rooms.length : 0;

  return (
    <main className="min-h-screen">
      <Nav username={user.username} email={user.email} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
        {/* Editorial Hero */}
        <section>
          <p className="micro-label mb-3">NOW SHOWING / YOUR CINEMA</p>
          <h1 className="font-serif text-5xl sm:text-6xl font-normal text-[#f7f0ec] leading-[1.06]">
            Welcome back, {user.username}.
            <span className="block text-serif-muted">
              {movieCount === 0 && roomCount === 0
                ? "The screen is still dark."
                : "Your projection booth is ready."}
            </span>
          </h1>
          <p className="mt-5 text-sm sm:text-base text-neutral-400 max-w-xl leading-relaxed">
            Upload a movie you own to fill the projection booth, or open a room around a YouTube, Vimeo, or video link and start watching together tonight.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/library"
              className="btn-primary px-5 py-2.5 rounded-lg text-sm font-medium inline-flex items-center gap-2"
            >
              <span>↑</span> Upload movie
            </Link>
            <Link
              href="/rooms/create"
              className="btn-secondary px-5 py-2.5 rounded-lg text-sm font-medium inline-flex items-center gap-2"
            >
              <span>+</span> Create a room
            </Link>
          </div>
          <p className="text-[11px] text-neutral-500 mt-3">
            Your uploads go directly to pCloud/{user.username} — nothing to install.
          </p>
        </section>

        {/* 4 Metric Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="vynema-card rounded-2xl p-5 sm:p-6">
            <p className="micro-label mb-3">IN LIBRARY</p>
            <p className="font-serif text-4xl text-white">{movies ? movieCount : "—"}</p>
            <p className="text-xs text-neutral-500 mt-2">Movies you own</p>
          </div>
          <div className="vynema-card rounded-2xl p-5 sm:p-6">
            <p className="micro-label mb-3">READY</p>
            <p className="font-serif text-4xl text-white">{movies ? movieCount : "—"}</p>
            <p className="text-xs text-neutral-500 mt-2">Cleared for screening</p>
          </div>
          <div className="vynema-card rounded-2xl p-5 sm:p-6">
            <p className="micro-label mb-3">LIVE ROOMS</p>
            <p className="font-serif text-4xl text-white">{rooms ? roomCount : "—"}</p>
            <p className="text-xs text-neutral-500 mt-2">Hosted by you</p>
          </div>
          <div className="vynema-card rounded-2xl p-5 sm:p-6">
            <p className="micro-label mb-3">STORAGE</p>
            <p className="font-serif text-4xl text-white">pCloud</p>
            <p className="text-xs text-neutral-500 mt-2">Direct bypass enabled</p>
          </div>
        </section>

        {/* Active Rooms or Opening Night Guide */}
        {rooms && rooms.length > 0 ? (
          <section>
            <div className="flex items-end justify-between mb-5">
              <div>
                <p className="micro-label mb-1">NOW PLAYING</p>
                <h2 className="font-serif text-3xl text-[#f7f0ec]">Your screening rooms</h2>
              </div>
              <Link href="/rooms" className="text-xs text-serif-muted hover:text-white transition-colors">
                All rooms →
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {rooms.slice(0, 6).map((r) => (
                <Link key={r.id} href={`/room/${r.code}`} className="vynema-card-hover rounded-2xl p-5 block">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                      ACTIVE
                    </span>
                    <span className="text-[11px] font-mono text-neutral-400">{r.code}</span>
                  </div>
                  <p className="font-medium text-white truncate">{r.name}</p>
                  <p className="text-xs text-neutral-400 truncate mt-1">
                    {r.original_video_title || r.video_title || "Ready to play"}
                  </p>
                  <p className="text-xs text-accent font-medium mt-4">Enter room →</p>
                </Link>
              ))}
            </div>
          </section>
        ) : (
          <section>
            <p className="micro-label mb-2">OPENING NIGHT</p>
            <h2 className="font-serif text-3xl text-[#f7f0ec] mb-6">Three steps to your first screening</h2>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { n: "01", title: "Upload to pCloud", desc: "Add an MP4, WebM, or MKV directly into your personal pCloud folder." },
                { n: "02", title: "Open a private room", desc: "Choose a library film or paste a YouTube, Vimeo, or Google Drive link." },
                { n: "03", title: "Share the invite code", desc: "Friends join from PC, phone, or tablet and watch frame-for-frame with you." },
              ].map((s) => (
                <div key={s.n} className="vynema-card rounded-2xl p-6">
                  <p className="font-serif text-2xl text-serif-muted mb-3">{s.n}</p>
                  <h3 className="text-sm font-semibold text-white mb-1.5">{s.title}</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

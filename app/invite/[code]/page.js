"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function InvitePage({ params }) {
  const code = params.code.toUpperCase();
  const router = useRouter();
  const [room, setRoom] = useState(undefined);
  const [user, setUser] = useState(undefined);
  const [viewerCount, setViewerCount] = useState(0);

  useEffect(() => {
    fetch(`/api/rooms/${code}`).then((r) => r.json()).then((d) => setRoom(d.room || null));
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setUser(d.user || null));
    fetch(`/api/rooms/${code}/presence`).then((r) => r.json()).then((d) => setViewerCount(d.count || 0));
  }, [code]);

  if (room === undefined || user === undefined) return null;

  if (room === null) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
<<<<<<< HEAD
        <div className="glass-card rounded-3xl p-8 max-w-md w-full text-center">
          <h1 className="text-xl font-bold text-white mb-2">Invitation not found</h1>
          <p className="text-sm text-neutral-400 mb-6">This room code doesn&apos;t exist or was deleted.</p>
          <Link href="/" className="text-sm text-violet-400 hover:underline">
            ← Back to WatchTogether
=======
        <div className="vynema-card rounded-2xl p-8 max-w-md w-full text-center">
          <h1 className="font-serif text-3xl text-white mb-2">Invitation not found</h1>
          <p className="text-sm text-neutral-400 mb-6">This room code doesn&apos;t exist or was closed.</p>
          <Link href="/" className="text-xs text-accent hover:underline">
            ← Back to Vynema
>>>>>>> 1bfbb14 (second commit)
          </Link>
        </div>
      </main>
    );
  }

  const redirectTarget = `/room/${code}`;
<<<<<<< HEAD
  const thumbnail =
    room.video_source === "youtube"
      ? `https://img.youtube.com/vi/${room.video_url}/hqdefault.jpg`
      : null;

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md glass-card rounded-3xl overflow-hidden shadow-2xl shadow-black/70">
        <div className="aspect-video bg-black relative flex items-center justify-center">
          {thumbnail ? (
            <img src={thumbnail} alt="" className="w-full h-full object-cover opacity-80" />
          ) : (
            <div className="text-5xl">🎬</div>
          )}
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 border border-white/10 text-[11px] font-mono text-violet-300">
            CODE: {room.code}
          </div>
        </div>

        <div className="p-6 sm:p-7 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-1.5">
            Private Screening Invite
          </p>
          <h1 className="text-2xl font-bold text-white mb-1">{room.name}</h1>
          {(room.original_video_title || room.video_title) && (
            <p className="text-sm text-neutral-400 mb-4 truncate">
              {room.original_video_title || room.video_title}
            </p>
          )}

          <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs text-neutral-300 mb-6">
            <span>
              👥 {viewerCount}
              {room.max_participants ? ` / ${room.max_participants}` : ""}
            </span>
            <span className="text-neutral-600">·</span>
            <span className="flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${viewerCount > 0 ? "bg-emerald-400" : "bg-neutral-500"}`} />
              {viewerCount > 0 ? "Live now" : "Waiting to start"}
            </span>
=======

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md vynema-card rounded-2xl p-7 sm:p-8 shadow-2xl shadow-black/70">
        <div className="text-center pb-6 border-b border-line">
          <div className="w-11 h-11 rounded-xl bg-white/[0.05] border border-line flex items-center justify-center mx-auto mb-4 text-lg">
            🎬
          </div>
          <p className="micro-label mb-1.5">VYNEMA INVITATION</p>
          <h1 className="font-serif text-4xl text-[#f7f0ec]">{room.name}</h1>
          {(room.original_video_title || room.video_title) && (
            <p className="text-xs text-neutral-400 mt-1.5 truncate">
              {room.original_video_title || room.video_title}
            </p>
          )}
        </div>

        <div className="flex items-center justify-center gap-4 py-4 text-xs text-neutral-400">
          <span>
            👥 {viewerCount}
            {room.max_participants ? `/${room.max_participants}` : ""}
          </span>
          <span className="flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${viewerCount > 0 ? "bg-emerald-400" : "bg-neutral-500"}`} />
            {viewerCount > 0 ? "Active" : "Waiting"}
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-xs font-medium text-neutral-300 mb-1">Private room code</p>
            <div className="bg-canvas border border-line rounded-lg px-3.5 py-2.5 text-sm font-mono tracking-widest text-neutral-200">
              {room.code}
            </div>
>>>>>>> 1bfbb14 (second commit)
          </div>

          {user ? (
            <button
              onClick={() => router.push(redirectTarget)}
<<<<<<< HEAD
              className="w-full bg-violet-600 hover:bg-violet-500 text-white rounded-xl py-3 text-sm font-semibold transition-colors shadow-lg shadow-violet-600/25"
            >
              Join Screening Room →
=======
              className="w-full btn-primary rounded-lg py-2.5 text-sm font-medium"
            >
              Join room
>>>>>>> 1bfbb14 (second commit)
            </button>
          ) : (
            <div className="space-y-2.5">
              <Link
                href={`/login?redirect=${encodeURIComponent(redirectTarget)}`}
<<<<<<< HEAD
                className="block w-full bg-violet-600 hover:bg-violet-500 text-white rounded-xl py-2.5 text-sm font-semibold transition-colors"
=======
                className="block w-full text-center btn-primary rounded-lg py-2.5 text-sm font-medium"
>>>>>>> 1bfbb14 (second commit)
              >
                Sign in to join
              </Link>
              <Link
                href={`/signup?redirect=${encodeURIComponent(redirectTarget)}`}
<<<<<<< HEAD
                className="block w-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-white rounded-xl py-2.5 text-sm font-semibold transition-colors"
              >
                Create free account
=======
                className="block w-full text-center btn-secondary rounded-lg py-2.5 text-sm font-medium"
              >
                Create an account
>>>>>>> 1bfbb14 (second commit)
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

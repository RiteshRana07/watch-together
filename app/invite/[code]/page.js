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
        <div className="vynema-card rounded-2xl p-8 max-w-md w-full text-center">
          <h1 className="font-serif text-3xl text-white mb-2">Invitation not found</h1>
          <p className="text-sm text-neutral-400 mb-6">This room code doesn&apos;t exist or was closed.</p>
          <Link href="/" className="text-xs text-accent hover:underline">
            ← Back to Vynema
          </Link>
        </div>
      </main>
    );
  }

  const redirectTarget = `/room/${code}`;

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
          </div>

          {user ? (
            <button
              onClick={() => router.push(redirectTarget)}
              className="w-full btn-primary rounded-lg py-2.5 text-sm font-medium"
            >
              Join room
            </button>
          ) : (
            <div className="space-y-2.5">
              <Link
                href={`/login?redirect=${encodeURIComponent(redirectTarget)}`}
                className="block w-full text-center btn-primary rounded-lg py-2.5 text-sm font-medium"
              >
                Sign in to join
              </Link>
              <Link
                href={`/signup?redirect=${encodeURIComponent(redirectTarget)}`}
                className="block w-full text-center btn-secondary rounded-lg py-2.5 text-sm font-medium"
              >
                Create an account
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

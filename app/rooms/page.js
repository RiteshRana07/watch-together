"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Nav from "../../components/Nav";
import { useCurrentUser } from "../../lib/use-current-user";

export default function RoomsPage() {
  const user = useCurrentUser();
  const router = useRouter();
  const [rooms, setRooms] = useState(undefined);
  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState("");
  const [copiedCode, setCopiedCode] = useState("");

  useEffect(() => {
    if (!user) return;
    fetch("/api/rooms")
      .then((r) => r.json())
      .then((d) => setRooms(d.rooms || []));
  }, [user]);

  async function handleJoin(e) {
    e.preventDefault();
    setJoinError("");
    const code = joinCode.trim().toUpperCase();
    if (!code) return setJoinError("Enter a room code");
    const res = await fetch(`/api/rooms/${code}`);
    if (!res.ok) return setJoinError("No room found with that code");
    router.push(`/room/${code}`);
  }

  async function handleDelete(code) {
    if (!confirm("Delete this room? This can't be undone.")) return;
    await fetch(`/api/rooms/${code}`, { method: "DELETE" });
    setRooms((prev) => prev.filter((r) => r.code !== code));
  }

  function copyInvite(code) {
    navigator.clipboard.writeText(`${window.location.origin}/invite/${code}`);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(""), 1500);
  }

  if (!user) return null;

  return (
    <main className="min-h-screen">
<<<<<<< HEAD
      <Nav username={user.username} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-1">
              Watch Parties
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Private Rooms</h1>
            <p className="text-sm text-neutral-400 mt-1">
              Create a room from your pCloud library or any video site, or join with a friend&apos;s code.
            </p>
          </div>
          <Link
            href="/rooms/create"
            className="px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-semibold whitespace-nowrap transition-colors shadow-lg shadow-violet-600/20 text-center"
          >
            + Create Room
          </Link>
        </div>

        <div className="grid lg:grid-cols-[1fr_340px] gap-8">
          <section>
            <h2 className="text-sm font-semibold text-neutral-300 mb-4">Rooms Hosted by You</h2>

            {rooms && rooms.length === 0 && (
              <div className="glass-card rounded-3xl py-16 px-6 text-center border-dashed">
                <p className="font-semibold text-white mb-1">No active rooms yet</p>
                <p className="text-sm text-neutral-400">
                  Spin up a watch room from your library or paste a YouTube/video link.
=======
      <Nav username={user.username} email={user.email} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="micro-label mb-2">WATCH TOGETHER</p>
            <h1 className="font-serif text-5xl sm:text-6xl font-normal text-[#f7f0ec] leading-[1.06]">
              Private rooms
            </h1>
            <p className="text-sm text-neutral-400 mt-3 max-w-lg">
              Create a room from your library, invite friends, and watch together in perfect sync.
            </p>
          </div>

          <Link
            href="/rooms/create"
            className="btn-primary px-5 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap text-center"
          >
            + Create room
          </Link>
        </div>

        <div className="grid lg:grid-cols-[1fr_340px] gap-8 items-start">
          <section>
            {rooms && rooms.length === 0 && (
              <div className="vynema-card rounded-2xl py-20 px-6 text-center border-dashed">
                <p className="font-serif text-2xl text-[#f7f0ec] mb-2">No active rooms</p>
                <p className="text-xs sm:text-sm text-neutral-400 max-w-sm mx-auto">
                  Create a watch room from one of your ready movies, or join using an invitation code.
>>>>>>> 1bfbb14 (second commit)
                </p>
              </div>
            )}

            {rooms && rooms.length > 0 && (
<<<<<<< HEAD
              <div className="space-y-3">
                {rooms.map((r) => (
                  <div
                    key={r.id}
                    className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-violet-500/35 transition-colors"
                  >
                    <Link href={`/room/${r.code}`} className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5 mb-1">
                        <p className="font-semibold text-white truncate">{r.name}</p>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-violet-500/15 text-violet-300 border border-violet-500/25 shrink-0">
                          {r.code}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 truncate">
                        {r.original_video_title || r.video_title || r.video_url} · Max {r.max_participants || "—"} viewers
                      </p>
                    </Link>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        href={`/room/${r.code}`}
                        className="px-3.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors"
                      >
                        Enter
                      </Link>
                      <button
                        onClick={() => copyInvite(r.code)}
                        className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-neutral-200 text-xs font-medium transition-colors"
                      >
                        {copiedCode === r.code ? "Copied!" : "Invite"}
                      </button>
                      <button
                        onClick={() => handleDelete(r.code)}
                        className="px-2.5 py-1.5 rounded-xl text-xs text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        title="Delete room"
                      >
                        Delete
                      </button>
=======
              <div className="grid sm:grid-cols-2 gap-4">
                {rooms.map((r) => (
                  <div key={r.id} className="vynema-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                          ACTIVE
                        </span>
                        <span className="text-[11px] font-mono text-neutral-400">{r.code}</span>
                      </div>
                      <Link href={`/room/${r.code}`}>
                        <h3 className="font-semibold text-base text-white hover:text-accent transition-colors truncate">
                          {r.name}
                        </h3>
                      </Link>
                      <p className="text-xs text-neutral-400 truncate mt-1">
                        {r.original_video_title || r.video_title || r.video_url}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-line text-xs">
                      <span className="text-neutral-500">Max {r.max_participants || "—"} seats</span>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => copyInvite(r.code)}
                          className="text-neutral-400 hover:text-white transition-colors"
                        >
                          {copiedCode === r.code ? "Copied" : "Copy invite"}
                        </button>
                        <button
                          onClick={() => handleDelete(r.code)}
                          className="text-neutral-500 hover:text-red-400 transition-colors"
                        >
                          Delete
                        </button>
                        <Link href={`/room/${r.code}`} className="text-accent font-medium hover:underline">
                          Enter room →
                        </Link>
                      </div>
>>>>>>> 1bfbb14 (second commit)
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

<<<<<<< HEAD
          <aside className="glass-card rounded-3xl p-6 h-fit">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-1">
              Invitation
            </p>
            <h3 className="text-lg font-semibold text-white mb-4">Join a private room</h3>
            <form onSubmit={handleJoin} className="space-y-3.5">
              <div>
                <label className="text-xs text-neutral-400 block mb-1.5">6-character room code</label>
                <input
                  className="w-full bg-black/40 border border-white/[0.1] focus:border-violet-500 focus:outline-none rounded-xl px-4 py-2.5 tracking-widest uppercase text-sm text-white placeholder:text-neutral-600"
=======
          <aside className="vynema-card rounded-2xl p-6">
            <p className="micro-label mb-1.5">HAVE AN INVITATION?</p>
            <h3 className="text-base font-semibold text-white mb-4">Join a private room</h3>
            <form onSubmit={handleJoin} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-neutral-300 block mb-1">Private room code</label>
                <p className="text-[11px] text-neutral-500 mb-2">
                  Enter the invitation code shared by the room host.
                </p>
                <input
                  className="w-full bg-canvas border border-line focus:border-accent focus:outline-none rounded-lg px-3.5 py-2.5 tracking-widest uppercase text-sm text-white placeholder:text-neutral-600"
>>>>>>> 1bfbb14 (second commit)
                  placeholder="AB12CD"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                />
              </div>
              {joinError && <p className="text-xs text-red-400">{joinError}</p>}
<<<<<<< HEAD
              <button className="w-full bg-white text-black hover:bg-neutral-200 rounded-xl py-2.5 text-sm font-semibold transition-colors">
                Join Room
=======
              <button className="w-full btn-primary rounded-lg py-2.5 text-sm font-medium">
                Join private room
>>>>>>> 1bfbb14 (second commit)
              </button>
            </form>
          </aside>
        </div>
      </div>
    </main>
  );
}

"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Nav from "../../../components/Nav";
import VideoPlayer from "../../../components/VideoPlayer";
import YouTubePlayer from "../../../components/YouTubePlayer";
import EmbedPlayer from "../../../components/EmbedPlayer";
import Chat from "../../../components/Chat";
import Queue from "../../../components/Queue";
<<<<<<< HEAD
=======
import CallPanel from "../../../components/CallPanel";
>>>>>>> 1bfbb14 (second commit)
import { getPusherClient } from "../../../lib/pusher-client";

const PRESETS = [2, 4, 6, 10, 25];

export default function RoomPage({ params }) {
  const code = params.code.toUpperCase();
  const router = useRouter();
  const [user, setUser] = useState(undefined);
  const [room, setRoom] = useState(undefined);
  const [channel, setChannel] = useState(null);
  const [socketId, setSocketId] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [copied, setCopied] = useState(false);
  const [joinError, setJoinError] = useState("");
  const [joinState, setJoinState] = useState("checking");
  const [connectReady, setConnectReady] = useState(false);
  const [capacityInput, setCapacityInput] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [theatreMode, setTheatreMode] = useState(false);
  const [mobileTab, setMobileTab] = useState("chat");
  const [autoplayCurrentVideo, setAutoplayCurrentVideo] = useState(false);
  const [playback, setPlayback] = useState({
    url: "",
    fallbackUrl: null,
    title: "",
    source: "",
    ref: "",
    version: 0,
  });

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d.user) {
          router.push(`/login?redirect=${encodeURIComponent(`/room/${code}`)}`);
          return;
        }
        setUser(d.user);
      })
      .catch(() => setJoinError("Couldn't verify your account."));
  }, [router, code]);

  const toPlayableRoomState = useCallback((r) => {
    if (!r) return { url: "", fallbackUrl: null, title: "", source: "", ref: "" };
    const ref = r.current_video_url || r.video_url || "";
    const url = r.playable_current_video_url || r.playable_video_url || ref;
    return {
      url,
      fallbackUrl: r.fallback_current_video_url || null,
      title: r.current_video_title || r.video_title || "",
      source: r.current_video_source || r.video_source || "",
      ref,
    };
  }, []);

  useEffect(() => {
    fetch(`/api/rooms/${code}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        const nextRoom = d.room || null;
        setRoom(nextRoom);
        if (nextRoom) {
          const p = toPlayableRoomState(nextRoom);
          setPlayback((prev) => ({ ...p, version: prev.version + 1 }));
        }
      })
      .catch(() => setRoom(null));
  }, [code, toPlayableRoomState]);

  const isHost = !!(user && room && user.id === room.host_id);

  useEffect(() => {
    if (room) setCapacityInput(String(room.max_participants || ""));
  }, [room?.max_participants]);

  useEffect(() => {
    if (!user || !room) return;
    let cancelled = false;
    setJoinState("checking");
    setConnectReady(false);
    fetch(`/api/rooms/${code}/can-join`, { cache: "no-store" })
      .then(async (res) => ({ res, data: await res.json() }))
      .then(({ res, data }) => {
        if (cancelled) return;
        if (!res.ok || !data.allowed) {
          setJoinError(data.error || "This room is full.");
          setJoinState("denied");
          setConnectReady(false);
        } else {
          setJoinError("");
          setJoinState("connecting");
          setConnectReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setJoinError("Couldn't check room capacity. Please refresh.");
          setJoinState("denied");
          setConnectReady(false);
        }
      });
    return () => { cancelled = true; };
  }, [user?.id, room?.id, code]);

  useEffect(() => {
    if (!user || !room || !connectReady) return;
    const pusher = getPusherClient();
    const onConnected = () => setSocketId(pusher.connection.socket_id);
    pusher.connection.bind("connected", onConnected);
    if (pusher.connection.state === "connected") onConnected();

    const channelName = `presence-room-${code}`;
    const ch = pusher.subscribe(channelName);

    ch.bind("pusher:subscription_succeeded", (members) => {
      const list = [];
      members.each((m) => list.push({ id: m.id, username: m.info.username, isHost: !!m.info.isHost }));
      setParticipants(list);
      setJoinState("joined");
      setJoinError("");
    });
    ch.bind("pusher:member_added", (member) => {
      setParticipants((p) =>
        p.some((x) => x.id === member.id)
          ? p
          : [...p, { id: member.id, username: member.info.username, isHost: !!member.info.isHost }]
      );
    });
    ch.bind("pusher:member_removed", (member) => {
      setParticipants((p) => p.filter((x) => x.id !== member.id));
    });
    ch.bind("pusher:subscription_error", (status) => {
      setJoinState("denied");
      setJoinError(
        status?.status === 403 || status === 403
          ? "This room is full."
          : "Couldn't connect to live sync. Try refreshing."
      );
    });

    ch.bind("room:video-changed", ({ videoUrl, fallbackUrl, videoTitle, videoSource, videoRef, autoplay }) => {
      setAutoplayCurrentVideo(!!autoplay);
      setPlayback((prev) => ({
        url: videoUrl || prev.url,
        fallbackUrl: fallbackUrl !== undefined ? fallbackUrl : prev.fallbackUrl,
        title: videoTitle || prev.title,
        source: videoSource || prev.source,
        ref: videoRef || prev.ref,
        version: prev.version + 1,
      }));
    });

    ch.bind("room:capacity-changed", ({ maxParticipants }) => {
      setRoom((prev) => (prev ? { ...prev, max_participants: maxParticipants } : prev));
    });

    setChannel(ch);
    return () => {
      fetch(`/api/rooms/${code}/presence`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "leave" }),
        keepalive: true,
      }).catch(() => {});
      pusher.unsubscribe(channelName);
      pusher.connection.unbind("connected", onConnected);
      setChannel(null);
    };
  }, [user?.id, room?.id, code, connectReady]);

  useEffect(() => {
    if (joinState !== "joined") return;
    const heartbeat = setInterval(() => {
      fetch(`/api/rooms/${code}/presence`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "heartbeat" }),
      }).catch(() => {});
    }, 12_000);
    return () => clearInterval(heartbeat);
  }, [joinState, code]);

  const broadcast = useCallback(
    (event, data) => {
      fetch(`/api/rooms/${code}/broadcast`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event, data, socketId }),
      }).catch(() => {});
    },
    [code, socketId]
  );

  const refreshRoomPlayback = useCallback(async () => {
    try {
      const res = await fetch(`/api/rooms/${code}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.room) return;
      setRoom(data.room);
      const p = toPlayableRoomState(data.room);
      setPlayback((prev) => {
        if (prev.ref === p.ref && prev.url === p.url) return prev;
        setAutoplayCurrentVideo(false);
        return { ...p, version: prev.version + 1 };
      });
    } catch {}
  }, [code, toPlayableRoomState]);

<<<<<<< HEAD
  // Visibility-aware 6s recovery poll (protects free DB compute limits)
=======
>>>>>>> 1bfbb14 (second commit)
  useEffect(() => {
    if (joinState !== "joined" || !room) return;
    let cancelled = false;
    const sync = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch(`/api/rooms/${code}`, { cache: "no-store" });
        const data = await res.json();
        if (cancelled || !res.ok || !data.room) return;
        const p = toPlayableRoomState(data.room);
        setRoom(data.room);
        setPlayback((prev) => {
          if (prev.ref === p.ref) return prev;
          setAutoplayCurrentVideo(false);
          return { ...p, version: prev.version + 1 };
        });
      } catch {}
    };
    const timer = setInterval(sync, 6000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [joinState, room?.id, code, toPlayableRoomState]);

  const applyRoomVideo = useCallback(
    ({ videoUrl, fallbackUrl = null, videoTitle, videoSource, videoRef, autoplay = false }) => {
      if (!videoUrl) return;
      setAutoplayCurrentVideo(!!autoplay);
      setPlayback((prev) => ({
        url: videoUrl,
        fallbackUrl,
        title: videoTitle || prev.title,
        source: videoSource || prev.source,
        ref: videoRef || prev.ref,
        version: prev.version + 1,
      }));
    },
    []
  );

  async function updateCapacity(value) {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1 || n > 500) {
      alert("Room size must be between 1 and 500.");
      return;
    }
    const res = await fetch(`/api/rooms/${code}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ maxParticipants: n }),
    });
    const data = await res.json();
    if (res.ok) setRoom((prev) => ({ ...prev, max_participants: data.room.max_participants }));
    else alert(data.error || "Couldn't update room size");
  }

  async function addToQueue(videoUrl) {
    const res = await fetch(`/api/rooms/${code}/queue`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ videoUrl }),
    });
    const data = await res.json();
    if (!res.ok) return data.error || "Couldn't add video to queue";
    return null;
  }

  function copyInviteLink() {
    navigator.clipboard.writeText(`${window.location.origin}/invite/${code}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  if (user === undefined || room === undefined) return null;
  if (room === null) {
    return (
      <main className="min-h-screen">
<<<<<<< HEAD
        <Nav username={user?.username} />
        <div className="max-w-md mx-auto px-6 py-24 text-center">
          <h1 className="text-xl font-bold text-white mb-2">Room not found</h1>
          <p className="text-neutral-400 text-sm mb-6">Double-check the room code and try again.</p>
          <Link href="/rooms" className="text-violet-400 text-sm hover:underline">
=======
        <Nav username={user?.username} email={user?.email} />
        <div className="max-w-md mx-auto px-6 py-24 text-center">
          <h1 className="font-serif text-3xl text-white mb-2">Room not found</h1>
          <p className="text-neutral-400 text-sm mb-6">Double-check the room code and try again.</p>
          <Link href="/rooms" className="text-accent text-sm hover:underline">
>>>>>>> 1bfbb14 (second commit)
            ← Back to rooms
          </Link>
        </div>
      </main>
    );
  }

  const myCanControl = isHost;
  const currentVideoUrl =
    playback.url || room.playable_current_video_url || room.playable_video_url || room.current_video_url || room.video_url;
  const currentFallbackUrl = playback.fallbackUrl ?? room.fallback_current_video_url ?? null;
  const currentVideoTitle = playback.title || room.current_video_title || room.video_title;
  const currentVideoSource = playback.source || room.current_video_source || room.video_source;
  const currentVideoRef = playback.ref || room.current_video_url || room.video_url;

  const playerNode =
    currentVideoSource === "youtube" ? (
      <YouTubePlayer
        key={`yt-${currentVideoUrl}`}
        videoId={currentVideoUrl}
        channel={channel}
        broadcast={broadcast}
        canControl={myCanControl}
      />
    ) : currentVideoSource === "embed" ? (
      <EmbedPlayer
        key={`emb-${currentVideoUrl}`}
        embedUrl={currentVideoUrl}
        channel={channel}
        canControl={myCanControl}
      />
    ) : (
      <VideoPlayer
        videoUrl={currentVideoUrl}
        fallbackUrl={currentFallbackUrl}
        channel={channel}
        broadcast={broadcast}
        canControl={myCanControl}
        autoplayOnSourceChange={autoplayCurrentVideo}
        onPlaybackError={refreshRoomPlayback}
      />
    );

  return (
<<<<<<< HEAD
    <main className="min-h-screen pb-10">
      <Nav username={user.username} />

      <div className={`${theatreMode ? "max-w-[1600px]" : "max-w-7xl"} mx-auto px-3 sm:px-6 pt-4 sm:pt-6`}>
        {/* Room Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-white truncate">{room.name}</h1>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-white/[0.06] text-neutral-300 border border-white/[0.08]">
                {room.code}
              </span>
              {isHost && (
                <span className="text-[10px] font-semibold uppercase tracking-wider bg-violet-500/20 text-violet-300 border border-violet-500/30 px-2 py-0.5 rounded-full">
                  Host
                </span>
              )}
              <span className="text-xs text-neutral-400">
                · {participants.length}/{room.max_participants} watching
              </span>
            </div>
            <p className="text-xs text-neutral-400 truncate mt-0.5">
              Now playing:{" "}
              <span className="text-neutral-200 font-medium">
                {currentVideoTitle || room.original_video_title || "Video"}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setTheatreMode((t) => !t)}
              className="hidden lg:inline-flex items-center px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-neutral-200 transition-colors"
            >
              {theatreMode ? "Default View" : "Theatre Mode"}
            </button>

            {isHost && (
              <button
                onClick={() => setShowSettings((s) => !s)}
                className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-neutral-200 transition-colors"
=======
    <main className="min-h-screen pb-12">
      <Nav username={user.username} email={user.email} />

      <div className={`${theatreMode ? "max-w-[1600px]" : "max-w-7xl"} mx-auto px-3 sm:px-6 pt-5`}>
        <Link href="/rooms" className="text-[11px] uppercase tracking-[0.18em] text-neutral-400 hover:text-white">
          ← BACK TO ROOMS
        </Link>

        {/* Exact Vynema Room Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mt-4 mb-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 mb-1">
              <span className="micro-label">PRIVATE WATCH ROOM</span>
              <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                ACTIVE
              </span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-normal text-[#f7f0ec] truncate">
              {room.name}
            </h1>
            <div className="flex flex-wrap items-center gap-2.5 mt-2 text-xs text-neutral-400">
              <span className="font-mono text-neutral-300 bg-surface border border-line px-2 py-0.5 rounded">
                {room.code}
              </span>
              <span>·</span>
              <span>Up to {room.max_participants} people</span>
              <span>·</span>
              <span>{isHost ? "You control playback" : "Host controls playback"}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button onClick={copyInviteLink} className="btn-secondary text-xs px-3.5 py-2 rounded-lg">
              {copied ? "✓ Invite copied" : "Copy invite"}
            </button>
            <button
              onClick={() => setTheatreMode((t) => !t)}
              className="hidden lg:inline-flex btn-secondary text-xs px-3.5 py-2 rounded-lg"
            >
              {theatreMode ? "Default view" : "Theatre mode"}
            </button>
            {isHost && (
              <button
                onClick={() => setShowSettings((s) => !s)}
                className="btn-secondary text-xs px-3.5 py-2 rounded-lg"
>>>>>>> 1bfbb14 (second commit)
              >
                Capacity
              </button>
            )}
<<<<<<< HEAD

            <button
              onClick={copyInviteLink}
              className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors shadow-lg shadow-violet-600/20"
            >
              {copied ? "✓ Link Copied" : "Share Invite"}
            </button>
          </div>
        </div>

        {/* Host Capacity Popover Bar */}
        {isHost && showSettings && (
          <div className="mb-4 glass-card rounded-2xl p-4 flex flex-wrap items-center gap-2 text-xs">
=======
            <Link href="/rooms" className="btn-secondary text-xs px-3.5 py-2 rounded-lg hover:text-red-300">
              Leave room
            </Link>
          </div>
        </div>

        {/* Host Capacity Popover */}
        {isHost && showSettings && (
          <div className="mb-4 vynema-card rounded-xl p-3.5 flex flex-wrap items-center gap-2 text-xs">
>>>>>>> 1bfbb14 (second commit)
            <span className="text-neutral-400 font-medium mr-1">Max viewers:</span>
            {PRESETS.map((n) => (
              <button
                key={n}
                onClick={() => {
                  setCapacityInput(String(n));
                  updateCapacity(n);
                }}
                className={`px-2.5 py-1 rounded-lg border transition-colors ${
                  Number(capacityInput) === n
<<<<<<< HEAD
                    ? "border-violet-500 text-violet-300 bg-violet-500/15"
                    : "border-white/[0.1] text-neutral-400 hover:text-white"
=======
                    ? "border-accent text-white bg-accent-soft"
                    : "border-line text-neutral-400 hover:text-white"
>>>>>>> 1bfbb14 (second commit)
                }`}
              >
                {n}
              </button>
            ))}
            <input
              value={capacityInput}
              onChange={(e) => setCapacityInput(e.target.value.replace(/\D/g, "").slice(0, 3))}
              onBlur={() => updateCapacity(capacityInput)}
              type="text"
              inputMode="numeric"
              placeholder="1-500"
<<<<<<< HEAD
              className="w-20 bg-black/50 border border-white/[0.1] rounded-lg px-2.5 py-1 text-white"
=======
              className="w-20 bg-canvas border border-line rounded-lg px-2.5 py-1 text-white"
>>>>>>> 1bfbb14 (second commit)
            />
          </div>
        )}

        {joinError && (
<<<<<<< HEAD
          <div className="mb-4 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-sm text-red-300">
=======
          <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-300">
>>>>>>> 1bfbb14 (second commit)
            {joinError}
          </div>
        )}

        {joinState !== "joined" ? (
<<<<<<< HEAD
          <div className="glass-card rounded-3xl p-12 text-center">
            {joinState === "checking" || joinState === "connecting" ? (
              <>
                <p className="font-semibold text-white mb-1">
                  {joinState === "checking" ? "Checking room availability..." : "Connecting to live sync..."}
                </p>
                <p className="text-sm text-neutral-400">Your seat is being reserved.</p>
              </>
            ) : (
              <>
                <p className="font-semibold text-white mb-1">Unable to enter room</p>
                <p className="text-sm text-neutral-400">Ask the host to increase the room capacity.</p>
=======
          <div className="vynema-card rounded-2xl p-12 text-center">
            {joinState === "checking" || joinState === "connecting" ? (
              <>
                <p className="font-serif text-2xl text-white mb-1">
                  {joinState === "checking" ? "Checking room availability..." : "Connecting to projection booth..."}
                </p>
                <p className="text-xs text-neutral-400">Your seat is being reserved.</p>
              </>
            ) : (
              <>
                <p className="font-serif text-2xl text-white mb-1">Unable to enter room</p>
                <p className="text-xs text-neutral-400">Ask the host to increase the room capacity.</p>
>>>>>>> 1bfbb14 (second commit)
              </>
            )}
          </div>
        ) : (
<<<<<<< HEAD
          <>
            {/* Main Stage + Chat */}
            <div className={`grid gap-4 sm:gap-5 ${theatreMode ? "grid-cols-1" : "lg:grid-cols-[1fr_340px]"}`}>
              <div className="space-y-4">
                <div className="sticky top-[104px] md:static z-20">{playerNode}</div>

                {/* Desktop Queue */}
                <div className="hidden lg:block">
                  <Queue
                    code={code}
                    channel={channel}
                    isHost={isHost}
                    currentVideoTitle={currentVideoTitle}
                    currentVideoRef={currentVideoRef}
                    originalVideoTitle={room.original_video_title || room.video_title}
                    originalVideoRef={room.original_video_url || room.video_url}
                    onPlayOriginal={async () => {
                      const res = await fetch(`/api/rooms/${code}/queue/original`, { method: "POST" });
                      const data = await res.json();
                      if (!res.ok) return alert(data.error || "Couldn't play the original video");
                      applyRoomVideo({
                        videoUrl: data.playableVideoUrl,
                        fallbackUrl: data.fallbackUrl || null,
                        videoTitle: data.room?.original_video_title || data.room?.video_title,
                        videoSource: data.room?.original_video_source || data.room?.video_source,
                        videoRef: data.room?.original_video_url || data.room?.video_url,
                        autoplay: true,
                      });
                    }}
                    onVideoChange={applyRoomVideo}
                    onAddToQueue={addToQueue}
                  />
                </div>
              </div>

              {/* Desktop Chat */}
              <div className={`hidden lg:block ${theatreMode ? "h-[420px]" : "h-[560px]"}`}>
                <Chat
                  channel={channel}
                  broadcast={broadcast}
                  username={user.username}
                  participants={participants}
                  onAddToQueue={addToQueue}
                />
              </div>

              {/* Mobile & Tablet Tabbed Panel (Chat | Queue) */}
              <div className="lg:hidden space-y-3">
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                  <button
                    onClick={() => setMobileTab("chat")}
                    className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                      mobileTab === "chat" ? "bg-violet-600 text-white" : "text-neutral-400"
                    }`}
                  >
                    Live Chat &amp; Viewers
                  </button>
                  <button
                    onClick={() => setMobileTab("queue")}
                    className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                      mobileTab === "queue" ? "bg-violet-600 text-white" : "text-neutral-400"
                    }`}
                  >
                    Up Next Queue
                  </button>
                </div>

                {mobileTab === "chat" ? (
                  <div className="h-[420px]">
                    <Chat
                      channel={channel}
                      broadcast={broadcast}
                      username={user.username}
                      participants={participants}
                      onAddToQueue={addToQueue}
                    />
                  </div>
                ) : (
                  <Queue
                    code={code}
                    channel={channel}
                    isHost={isHost}
                    currentVideoTitle={currentVideoTitle}
                    currentVideoRef={currentVideoRef}
                    originalVideoTitle={room.original_video_title || room.video_title}
                    originalVideoRef={room.original_video_url || room.video_url}
                    onPlayOriginal={async () => {
                      const res = await fetch(`/api/rooms/${code}/queue/original`, { method: "POST" });
                      const data = await res.json();
                      if (!res.ok) return alert(data.error || "Couldn't play the original video");
                      applyRoomVideo({
                        videoUrl: data.playableVideoUrl,
                        fallbackUrl: data.fallbackUrl || null,
                        videoTitle: data.room?.original_video_title || data.room?.video_title,
                        videoSource: data.room?.original_video_source || data.room?.video_source,
                        videoRef: data.room?.original_video_url || data.room?.video_url,
                        autoplay: true,
                      });
                    }}
                    onVideoChange={applyRoomVideo}
                    onAddToQueue={addToQueue}
                  />
                )}
              </div>
            </div>
          </>
=======
          <div className={`grid gap-5 ${theatreMode ? "grid-cols-1" : "lg:grid-cols-[1fr_350px]"}`}>
            <div className="space-y-4">
              <div className="sticky top-[104px] md:static z-20">{playerNode}</div>

              {/* Realtime status strip matching video */}
              <div className="flex items-center justify-between px-1 text-xs text-neutral-400">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Realtime connected · Private room playback
                </span>
                <span className="truncate max-w-[50%] text-neutral-500">
                  {currentVideoTitle || room.original_video_title || ""}
                </span>
              </div>

              {/* Live Voice & Video Call */}
              <CallPanel
                channel={channel}
                broadcast={broadcast}
                userId={user.id}
                username={user.username}
              />

              {/* Desktop Queue */}
              <div className="hidden lg:block">
                <Queue
                  code={code}
                  channel={channel}
                  isHost={isHost}
                  currentVideoTitle={currentVideoTitle}
                  currentVideoRef={currentVideoRef}
                  originalVideoTitle={room.original_video_title || room.video_title}
                  originalVideoRef={room.original_video_url || room.video_url}
                  onPlayOriginal={async () => {
                    const res = await fetch(`/api/rooms/${code}/queue/original`, { method: "POST" });
                    const data = await res.json();
                    if (!res.ok) return alert(data.error || "Couldn't play the original video");
                    applyRoomVideo({
                      videoUrl: data.playableVideoUrl,
                      fallbackUrl: data.fallbackUrl || null,
                      videoTitle: data.room?.original_video_title || data.room?.video_title,
                      videoSource: data.room?.original_video_source || data.room?.video_source,
                      videoRef: data.room?.original_video_url || data.room?.video_url,
                      autoplay: true,
                    });
                  }}
                  onVideoChange={applyRoomVideo}
                  onAddToQueue={addToQueue}
                />
              </div>
            </div>

            {/* Desktop Sidebar (Chat / People / Details) */}
            <div className={`hidden lg:block ${theatreMode ? "h-[430px]" : "h-[560px]"}`}>
              <Chat
                channel={channel}
                broadcast={broadcast}
                username={user.username}
                participants={participants}
                onAddToQueue={addToQueue}
                room={room}
                currentVideoTitle={currentVideoTitle}
                currentVideoSource={currentVideoSource}
                currentVideoUrl={currentVideoUrl}
              />
            </div>

            {/* Mobile & Tablet Tabbed Panel */}
            <div className="lg:hidden space-y-3">
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl vynema-card">
                <button
                  onClick={() => setMobileTab("chat")}
                  className={`py-2 rounded-lg text-xs font-medium transition-colors ${
                    mobileTab === "chat" ? "btn-primary" : "text-neutral-400"
                  }`}
                >
                  Chat, People &amp; Details
                </button>
                <button
                  onClick={() => setMobileTab("queue")}
                  className={`py-2 rounded-lg text-xs font-medium transition-colors ${
                    mobileTab === "queue" ? "btn-primary" : "text-neutral-400"
                  }`}
                >
                  Up Next Queue
                </button>
              </div>

              {mobileTab === "chat" ? (
                <div className="h-[440px]">
                  <Chat
                    channel={channel}
                    broadcast={broadcast}
                    username={user.username}
                    participants={participants}
                    onAddToQueue={addToQueue}
                    room={room}
                    currentVideoTitle={currentVideoTitle}
                    currentVideoSource={currentVideoSource}
                    currentVideoUrl={currentVideoUrl}
                  />
                </div>
              ) : (
                <Queue
                  code={code}
                  channel={channel}
                  isHost={isHost}
                  currentVideoTitle={currentVideoTitle}
                  currentVideoRef={currentVideoRef}
                  originalVideoTitle={room.original_video_title || room.video_title}
                  originalVideoRef={room.original_video_url || room.video_url}
                  onPlayOriginal={async () => {
                    const res = await fetch(`/api/rooms/${code}/queue/original`, { method: "POST" });
                    const data = await res.json();
                    if (!res.ok) return alert(data.error || "Couldn't play the original video");
                    applyRoomVideo({
                      videoUrl: data.playableVideoUrl,
                      fallbackUrl: data.fallbackUrl || null,
                      videoTitle: data.room?.original_video_title || data.room?.video_title,
                      videoSource: data.room?.original_video_source || data.room?.video_source,
                      videoRef: data.room?.original_video_url || data.room?.video_url,
                      autoplay: true,
                    });
                  }}
                  onVideoChange={applyRoomVideo}
                  onAddToQueue={addToQueue}
                />
              )}
            </div>
          </div>
>>>>>>> 1bfbb14 (second commit)
        )}
      </div>
    </main>
  );
}

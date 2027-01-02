"use client";
import { useEffect, useRef, useState } from "react";

const DRIFT_TOLERANCE = 0.8;
const REMOTE_GUARD_MS = 1200;

export default function VideoPlayer({
  videoUrl,
  fallbackUrl,
  channel,
  broadcast,
  canControl,
  onPlaybackError,
  autoplayOnSourceChange = false,
}) {
  const videoRef = useRef(null);
  const remoteGuardUntil = useRef(0);
  const buffering = useRef(false);
  const intendedPlaying = useRef(false);
  const sourceChanging = useRef(false);
  const usedFallbackRef = useRef(false);
  const [activeSrc, setActiveSrc] = useState(videoUrl);
  const [usingProxy, setUsingProxy] = useState(false);
  const [reactions, setReactions] = useState([]);

  useEffect(() => {
    usedFallbackRef.current = false;
    setUsingProxy(false);
    setActiveSrc(videoUrl);
  }, [videoUrl]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeSrc) return;

    let cancelled = false;
    sourceChanging.current = true;
    remoteGuardUntil.current = Date.now() + 1800;
    video.pause();
    video.src = activeSrc;
    video.load();

    if (!autoplayOnSourceChange) {
      sourceChanging.current = false;
      return () => { cancelled = true; };
    }

    const start = async () => {
      if (cancelled || !videoRef.current) return;
      try {
        await videoRef.current.play();
        if (!cancelled) intendedPlaying.current = true;
      } catch {
        // Browser autoplay policy may block unmuted autoplay until user gesture
      } finally {
        if (!cancelled) sourceChanging.current = false;
      }
    };

    if (video.readyState >= 2) {
      start();
    } else {
      video.addEventListener("canplay", start, { once: true });
    }

    return () => {
      cancelled = true;
      video.removeEventListener("canplay", start);
      sourceChanging.current = false;
    };
  }, [activeSrc, autoplayOnSourceChange]);

  function markRemote() {
    remoteGuardUntil.current = Date.now() + REMOTE_GUARD_MS;
  }

  function emit(action) {
    if (!canControl || !broadcast || Date.now() < remoteGuardUntil.current) return;
    const video = videoRef.current;
    if (!video) return;
    intendedPlaying.current = action === "play";
    broadcast("player:action", { action, time: video.currentTime });
  }

  useEffect(() => {
    if (!channel) return;
    const video = videoRef.current;
    if (!video) return;

    function applySync({ time, playing }) {
      if (!video || !Number.isFinite(time)) return;
      markRemote();
      if (Math.abs(video.currentTime - time) > DRIFT_TOLERANCE) video.currentTime = time;
      intendedPlaying.current = !!playing;
      if (playing && video.paused && !buffering.current) video.play().catch(() => {});
      if (!playing && !video.paused) video.pause();
    }

    function onAction({ action, time }) {
      if (!video) return;
      markRemote();
      if (Number.isFinite(time) && Math.abs(video.currentTime - time) > DRIFT_TOLERANCE) {
        video.currentTime = time;
      }
      if (action === "play") video.play().catch(() => {});
      if (action === "pause") video.pause();
    }

    function onRequestSync() {
      if (!canControl || !broadcast || !video) return;
      broadcast("player:heartbeat", { time: video.currentTime, playing: intendedPlaying.current });
    }

    function onHeartbeat(data) {
      applySync(data);
    }

    function onReaction({ emoji }) {
      const id = Math.random().toString(36).slice(2);
      setReactions((r) => [...r, { id, emoji, left: 10 + Math.random() * 80 }]);
      setTimeout(() => setReactions((r) => r.filter((x) => x.id !== id)), 2100);
    }

    channel.bind("player:action", onAction);
    channel.bind("player:heartbeat", onHeartbeat);
    channel.bind("player:request-sync", onRequestSync);
    channel.bind("reaction:show", onReaction);

    const requestInitialSync = () => broadcast?.("player:request-sync", {});
    if (video.readyState >= 1) {
      requestInitialSync();
    } else {
      video.addEventListener("loadedmetadata", requestInitialSync, { once: true });
    }

    return () => {
      channel.unbind("player:action", onAction);
      channel.unbind("player:heartbeat", onHeartbeat);
      channel.unbind("player:request-sync", onRequestSync);
      channel.unbind("reaction:show", onReaction);
      video.removeEventListener("loadedmetadata", requestInitialSync);
    };
  }, [channel, broadcast, canControl, activeSrc]);

  useEffect(() => {
    if (!broadcast || !canControl) return;
    const interval = setInterval(() => {
      const video = videoRef.current;
      if (!video || Date.now() < remoteGuardUntil.current) return;
      broadcast("player:heartbeat", { time: video.currentTime, playing: intendedPlaying.current });
    }, 2000);
    return () => clearInterval(interval);
  }, [broadcast, canControl]);

  function handleVideoError() {
    if (fallbackUrl && !usedFallbackRef.current && activeSrc !== fallbackUrl) {
      usedFallbackRef.current = true;
      setUsingProxy(true);
      setActiveSrc(fallbackUrl);
      return;
    }
    onPlaybackError?.();
  }

  return (
    <div className="relative rounded-2xl overflow-hidden bg-black border border-white/[0.08] shadow-2xl shadow-black/70">
      <video
        ref={videoRef}
        src={activeSrc}
        controls={canControl}
        playsInline
        referrerPolicy="no-referrer"
        preload="metadata"
        className="w-full aspect-video bg-black"
        onWaiting={() => { buffering.current = true; }}
        onError={handleVideoError}
        onPlaying={() => {
          buffering.current = false;
          if (sourceChanging.current || Date.now() < remoteGuardUntil.current) return;
          intendedPlaying.current = true;
          emit("play");
        }}
        onPause={() => {
          if (sourceChanging.current || buffering.current || Date.now() < remoteGuardUntil.current) return;
          intendedPlaying.current = false;
          emit("pause");
        }}
        onSeeked={() => {
          if (sourceChanging.current || Date.now() < remoteGuardUntil.current) return;
          emit("seek");
        }}
      />

      {usingProxy && (
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 border border-white/10 backdrop-blur-md text-[11px] text-neutral-300 pointer-events-none">
          Relay stream active
        </div>
      )}

      {!canControl && (
        <div className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-black/75 border border-white/10 backdrop-blur-md text-xs text-neutral-200 flex items-center gap-1.5 pointer-events-none">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
          Host controls playback
        </div>
      )}

      {reactions.map((r) => (
        <span
          key={r.id}
          className="absolute bottom-8 text-3xl animate-float-up pointer-events-none select-none drop-shadow-lg"
          style={{ left: `${r.left}%` }}
        >
          {r.emoji}
        </span>
      ))}
    </div>
  );
}

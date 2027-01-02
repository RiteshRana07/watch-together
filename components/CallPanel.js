"use client";
import { useEffect, useRef, useState, useCallback } from "react";

const ICE_SERVERS = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

function PeerTile({ stream, username, muted, camOff, isLocal = false }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !stream) return;
    el.srcObject = stream;
    el.play().catch(() => {});
  }, [stream]);

  const initial = (username || "U").slice(0, 1).toUpperCase();

  return (
    <div className="relative rounded-xl overflow-hidden bg-canvas border border-line aspect-video flex items-center justify-center">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={isLocal}
        className={`w-full h-full object-cover ${camOff ? "opacity-0" : "opacity-100"}`}
      />

      {camOff && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface">
          <div className="w-11 h-11 rounded-full btn-primary flex items-center justify-center text-sm font-semibold shadow-md">
            {initial}
          </div>
          <span className="text-[11px] text-neutral-400 mt-2">Audio only</span>
        </div>
      )}

      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-2 pointer-events-none">
        <span className="px-2 py-0.5 rounded-md bg-black/75 border border-white/10 text-[11px] text-white truncate max-w-[75%]">
          {username} {isLocal ? "(You)" : ""}
        </span>
        {muted && (
          <span className="px-1.5 py-0.5 rounded-md bg-red-500/80 text-[10px] font-medium text-white">
            Muted
          </span>
        )}
      </div>
    </div>
  );
}

export default function CallPanel({ channel, broadcast, userId, username }) {
  const [inCall, setInCall] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");
  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [localStream, setLocalStream] = useState(null);
  const [peers, setPeers] = useState({}); // { [peerId]: { stream, username, muted, camOff } }

  const localStreamRef = useRef(null);
  const pcMapRef = useRef(new Map()); // peerId -> RTCPeerConnection
  const inCallRef = useRef(false);

  useEffect(() => {
    inCallRef.current = inCall;
  }, [inCall]);

  const closePeer = useCallback((peerId) => {
    const pc = pcMapRef.current.get(peerId);
    if (pc) {
      try { pc.close(); } catch {}
      pcMapRef.current.delete(peerId);
    }
    setPeers((prev) => {
      if (!prev[peerId]) return prev;
      const next = { ...prev };
      delete next[peerId];
      return next;
    });
  }, []);

  const createPeerConnection = useCallback(
    (peerId, peerUsername) => {
      if (pcMapRef.current.has(peerId)) {
        return pcMapRef.current.get(peerId);
      }

      const pc = new RTCPeerConnection(ICE_SERVERS);
      pcMapRef.current.set(peerId, pc);

      const stream = localStreamRef.current;
      if (stream) {
        stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      }

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          broadcast?.("call:ice", {
            targetUserId: peerId,
            candidate: event.candidate.toJSON(),
          });
        }
      };

      pc.ontrack = (event) => {
        const [remoteStream] = event.streams;
        if (!remoteStream) return;
        setPeers((prev) => ({
          ...prev,
          [peerId]: {
            ...(prev[peerId] || {}),
            stream: remoteStream,
            username: peerUsername || prev[peerId]?.username || "Viewer",
            muted: prev[peerId]?.muted ?? false,
            camOff: prev[peerId]?.camOff ?? (remoteStream.getVideoTracks().length === 0),
          },
        }));
      };

      pc.onconnectionstatechange = () => {
        if (["disconnected", "failed", "closed"].includes(pc.connectionState)) {
          closePeer(peerId);
        }
      };

      return pc;
    },
    [broadcast, closePeer]
  );

  const leaveCall = useCallback(() => {
    if (inCallRef.current) {
      broadcast?.("call:leave", {});
    }
    pcMapRef.current.forEach((pc) => {
      try { pc.close(); } catch {}
    });
    pcMapRef.current.clear();

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }

    setLocalStream(null);
    setPeers({});
    setInCall(false);
    setMicMuted(false);
    setCamOff(false);
    setError("");
  }, [broadcast]);

  async function joinCall({ withVideo = true } = {}) {
    setError("");
    setJoining(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Calling requires HTTPS (or localhost) and a browser with microphone/camera access.");
      }

      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true },
          video: withVideo ? { width: { ideal: 640 }, height: { ideal: 360 } } : false,
        });
      } catch (mediaErr) {
        if (withVideo) {
          // Fall back to audio-only if camera is unavailable
          stream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true },
            video: false,
          });
          withVideo = false;
        } else {
          throw mediaErr;
        }
      }

      localStreamRef.current = stream;
      setLocalStream(stream);
      setMicMuted(false);
      setCamOff(!withVideo);
      setInCall(true);
      inCallRef.current = true;

      broadcast?.("call:join", { camOff: !withVideo, muted: false });
    } catch (err) {
      setError(err?.message || "Could not access microphone/camera.");
    } finally {
      setJoining(false);
    }
  }

  function toggleMic() {
    const stream = localStreamRef.current;
    if (!stream) return;
    const nextMuted = !micMuted;
    stream.getAudioTracks().forEach((t) => {
      t.enabled = !nextMuted;
    });
    setMicMuted(nextMuted);
    broadcast?.("call:media-state", { muted: nextMuted, camOff });
  }

  function toggleCam() {
    const stream = localStreamRef.current;
    if (!stream) return;
    const videoTracks = stream.getVideoTracks();
    if (videoTracks.length === 0) return;
    const nextCamOff = !camOff;
    videoTracks.forEach((t) => {
      t.enabled = !nextCamOff;
    });
    setCamOff(nextCamOff);
    broadcast?.("call:media-state", { muted: micMuted, camOff: nextCamOff });
  }

  useEffect(() => {
    if (!channel) return;

    async function onCallJoin({ fromUserId, fromUsername, muted, camOff: peerCamOff }) {
      if (!inCallRef.current || !fromUserId || fromUserId === userId) return;
      try {
        const pc = createPeerConnection(fromUserId, fromUsername);
        setPeers((prev) => ({
          ...prev,
          [fromUserId]: {
            ...(prev[fromUserId] || {}),
            username: fromUsername || "Viewer",
            muted: !!muted,
            camOff: !!peerCamOff,
          },
        }));
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        broadcast?.("call:offer", {
          targetUserId: fromUserId,
          sdp: pc.localDescription,
          muted: micMuted,
          camOff,
        });
      } catch (e) {
        console.error("[call] offer failed:", e);
      }
    }

    async function onCallOffer({ fromUserId, fromUsername, targetUserId, sdp, muted, camOff: peerCamOff }) {
      if (!inCallRef.current || targetUserId !== userId || !fromUserId || !sdp) return;
      try {
        const pc = createPeerConnection(fromUserId, fromUsername);
        setPeers((prev) => ({
          ...prev,
          [fromUserId]: {
            ...(prev[fromUserId] || {}),
            username: fromUsername || "Viewer",
            muted: !!muted,
            camOff: !!peerCamOff,
          },
        }));
        await pc.setRemoteDescription(new RTCSessionDescription(sdp));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        broadcast?.("call:answer", {
          targetUserId: fromUserId,
          sdp: pc.localDescription,
          muted: micMuted,
          camOff,
        });
      } catch (e) {
        console.error("[call] answer failed:", e);
      }
    }

    async function onCallAnswer({ fromUserId, targetUserId, sdp, muted, camOff: peerCamOff }) {
      if (!inCallRef.current || targetUserId !== userId || !fromUserId || !sdp) return;
      const pc = pcMapRef.current.get(fromUserId);
      if (!pc) return;
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(sdp));
        setPeers((prev) => ({
          ...prev,
          [fromUserId]: {
            ...(prev[fromUserId] || {}),
            muted: !!muted,
            camOff: !!peerCamOff,
          },
        }));
      } catch (e) {
        console.error("[call] setRemoteDescription failed:", e);
      }
    }

    async function onCallIce({ fromUserId, targetUserId, candidate }) {
      if (!inCallRef.current || targetUserId !== userId || !fromUserId || !candidate) return;
      const pc = pcMapRef.current.get(fromUserId);
      if (!pc) return;
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch {}
    }

    function onCallMediaState({ fromUserId, muted, camOff: peerCamOff }) {
      if (!fromUserId) return;
      setPeers((prev) => {
        if (!prev[fromUserId]) return prev;
        return {
          ...prev,
          [fromUserId]: {
            ...prev[fromUserId],
            muted: !!muted,
            camOff: !!peerCamOff,
          },
        };
      });
    }

    function onCallLeave({ fromUserId }) {
      if (fromUserId) closePeer(fromUserId);
    }

    function onMemberRemoved(member) {
      if (member?.id) closePeer(member.id);
    }

    channel.bind("call:join", onCallJoin);
    channel.bind("call:offer", onCallOffer);
    channel.bind("call:answer", onCallAnswer);
    channel.bind("call:ice", onCallIce);
    channel.bind("call:media-state", onCallMediaState);
    channel.bind("call:leave", onCallLeave);
    channel.bind("pusher:member_removed", onMemberRemoved);

    return () => {
      channel.unbind("call:join", onCallJoin);
      channel.unbind("call:offer", onCallOffer);
      channel.unbind("call:answer", onCallAnswer);
      channel.unbind("call:ice", onCallIce);
      channel.unbind("call:media-state", onCallMediaState);
      channel.unbind("call:leave", onCallLeave);
      channel.unbind("pusher:member_removed", onMemberRemoved);
    };
  }, [channel, broadcast, userId, createPeerConnection, closePeer, micMuted, camOff]);

  useEffect(() => {
    return () => {
      leaveCall();
    };
  }, [leaveCall]);

  const peerList = Object.entries(peers);
  const hasVideoTrack = Boolean(localStream?.getVideoTracks()?.length);

  return (
    <div className="vynema-card rounded-2xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className={`w-2 h-2 rounded-full ${inCall ? "bg-emerald-400 animate-pulse" : "bg-neutral-500"}`} />
          <div>
            <p className="text-xs font-semibold text-white">
              Live Voice &amp; Video Call {inCall ? `· ${peerList.length + 1} in call` : ""}
            </p>
            <p className="text-[11px] text-neutral-500">
              {inCall
                ? "Connected peer-to-peer with room members."
                : "Talk or video chat with friends while watching together."}
            </p>
          </div>
        </div>

        {!inCall ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={joining}
              onClick={() => joinCall({ withVideo: false })}
              className="btn-secondary text-xs px-3.5 py-2 rounded-lg font-medium disabled:opacity-50"
            >
              🎙️ Voice Call
            </button>
            <button
              type="button"
              disabled={joining}
              onClick={() => joinCall({ withVideo: true })}
              className="btn-primary text-xs px-3.5 py-2 rounded-lg font-medium disabled:opacity-50"
            >
              {joining ? "Connecting..." : "📹 Video Call"}
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleMic}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium border transition-colors ${
                micMuted
                  ? "bg-red-500/20 border-red-500/40 text-red-300"
                  : "btn-secondary"
              }`}
            >
              {micMuted ? "🔇 Unmute" : "🎙️ Mute"}
            </button>

            {hasVideoTrack && (
              <button
                type="button"
                onClick={toggleCam}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium border transition-colors ${
                  camOff
                    ? "bg-red-500/20 border-red-500/40 text-red-300"
                    : "btn-secondary"
                }`}
              >
                {camOff ? "📷 Camera Off" : "📹 Camera On"}
              </button>
            )}

            <button
              type="button"
              onClick={leaveCall}
              className="text-xs px-3 py-1.5 rounded-lg font-medium bg-red-600 hover:bg-red-500 text-white transition-colors"
            >
              End Call
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 rounded-lg bg-red-500/10 border border-red-500/30 px-3 py-2 text-xs text-red-300">
          {error}
        </div>
      )}

      {inCall && (
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          <PeerTile
            stream={localStream}
            username={username}
            muted={micMuted}
            camOff={camOff}
            isLocal
          />
          {peerList.map(([peerId, peer]) => (
            <PeerTile
              key={peerId}
              stream={peer.stream}
              username={peer.username}
              muted={peer.muted}
              camOff={peer.camOff}
            />
          ))}
        </div>
      )}
    </div>
  );
}

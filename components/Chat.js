"use client";
import { useEffect, useRef, useState } from "react";
<<<<<<< HEAD
const { parseVideoUrl } = require("../lib/video-embed");
=======
const { parseVideoUrl, getProviderLabel } = require("../lib/video-embed");
const { extractYouTubeId } = require("../lib/youtube");
>>>>>>> 1bfbb14 (second commit)

const EMOJIS = ["❤️", "😂", "😮", "👏", "🔥", "🍿"];
const URL_PATTERN = /(https?:\/\/[^\s]+)/i;

export default function Chat({
  channel,
  broadcast,
  username,
  participants,
  onAddToQueue,
<<<<<<< HEAD
=======
  room,
  currentVideoTitle,
  currentVideoSource,
  currentVideoUrl,
>>>>>>> 1bfbb14 (second commit)
}) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [tab, setTab] = useState("chat");
  const endRef = useRef(null);

  useEffect(() => {
    if (!channel) return;

    function onMessage(m) {
      setMessages((prev) => {
        if (m.clientId && prev.some((x) => x.clientId === m.clientId)) return prev;
        return [...prev, { type: "message", ...m, at: m.at || Date.now() }];
      });
    }
    function onMemberAdded(member) {
      setMessages((prev) => [
        ...prev,
        { type: "system", text: `${member.info.username} joined the room`, at: Date.now() },
      ]);
    }
    function onMemberRemoved(member) {
      setMessages((prev) => [
        ...prev,
        { type: "system", text: `${member.info.username} left the room`, at: Date.now() },
      ]);
    }

    channel.bind("chat:message", onMessage);
    channel.bind("pusher:member_added", onMemberAdded);
    channel.bind("pusher:member_removed", onMemberRemoved);

    return () => {
      channel.unbind("chat:message", onMessage);
      channel.unbind("pusher:member_added", onMemberAdded);
      channel.unbind("pusher:member_removed", onMemberRemoved);
    };
  }, [channel]);

  useEffect(() => {
    if (tab === "chat") {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, tab]);

  function sendMessage(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || !broadcast) return;

    const clientId = Math.random().toString(36).slice(2);
    const payload = { message: text, username, clientId, at: Date.now() };
    setMessages((prev) => [...prev, { type: "message", ...payload }]);
    broadcast("chat:message", payload);
    setInput("");
  }

  return (
<<<<<<< HEAD
    <div className="flex flex-col h-full glass-card rounded-2xl overflow-hidden">
      {/* Header Tabs */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-white/[0.08] bg-white/[0.02]">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setTab("chat")}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
              tab === "chat" ? "bg-white/[0.1] text-white" : "text-neutral-400 hover:text-white"
            }`}
          >
            Live Chat
          </button>
          <button
            onClick={() => setTab("people")}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
              tab === "people" ? "bg-white/[0.1] text-white" : "text-neutral-400 hover:text-white"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            {participants.length} Watching
          </button>
        </div>
      </div>

      {tab === "people" ? (
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {participants.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.05]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500/80 to-fuchsia-500/80 text-xs font-semibold text-white flex items-center justify-center shrink-0">
                  {(p.username || "U").slice(0, 1).toUpperCase()}
                </span>
                <span className="text-sm text-neutral-200 truncate">{p.username}</span>
              </div>
              {p.isHost ? (
                <span className="text-[10px] font-semibold uppercase tracking-wider bg-violet-500/20 text-violet-300 border border-violet-500/30 px-2 py-0.5 rounded-full">
                  Host
                </span>
              ) : (
                <span className="text-[10px] font-medium uppercase tracking-wider bg-white/[0.06] text-neutral-400 px-2 py-0.5 rounded-full">
                  Viewer
                </span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 text-sm">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <p className="text-xs text-neutral-400 font-medium">Room chat is live</p>
                <p className="text-[11px] text-neutral-600 mt-1">
                  Say hi, drop reactions, or paste any YouTube / video link to queue it.
=======
    <div className="flex flex-col h-full vynema-card rounded-2xl overflow-hidden">
      {/* Vynema 3-Tab Header: Chat | People | Details */}
      <div className="grid grid-cols-3 gap-1 p-2 border-b border-line bg-canvas/40">
        {[
          { id: "chat", label: "Chat" },
          { id: "people", label: `People (${participants.length})` },
          { id: "details", label: "Details" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`py-1.5 rounded-lg text-xs font-medium transition-colors ${
              tab === t.id ? "btn-primary" : "text-neutral-400 hover:text-white hover:bg-white/[0.04]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* PEOPLE TAB */}
      {tab === "people" && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div>
            <p className="text-xs font-semibold text-white">Participants</p>
            <p className="text-[11px] text-neutral-500 mt-0.5">
              {participants.length} online · live presence connected
            </p>
          </div>

          <div className="space-y-2">
            {participants.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-canvas/60 border border-line"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-full btn-primary text-xs font-semibold flex items-center justify-center shrink-0">
                    {(p.username || "U").slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">
                      {p.username} {p.username === username ? "(You)" : ""}
                    </p>
                    <p className="text-[10px] text-neutral-500">
                      {p.isHost ? "Host · Controls playback" : "Viewer · Watching"}
                    </p>
                  </div>
                </div>
                {p.isHost && (
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-accent-soft text-accent">
                    Host
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-canvas/50 border border-line p-3.5">
            <p className="micro-label mb-1">PLAYING IN SYNC</p>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Everyone sees the same moment. Play, pause, and seeks are controlled by the host.
            </p>
          </div>
        </div>
      )}

      {/* DETAILS TAB */}
      {tab === "details" && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <p className="text-xs font-semibold text-white mb-2">Video Information</p>

          <div className="rounded-xl bg-canvas/60 border border-line p-3.5">
            <p className="micro-label mb-1">NOW PLAYING</p>
            <p className="text-xs font-medium text-white break-words">
              {currentVideoTitle || room?.original_video_title || "Untitled video"}
            </p>
            <p className="text-[11px] text-neutral-500 mt-1">
              Source: {getProviderLabel(currentVideoSource, currentVideoUrl)}
            </p>
          </div>

          <div className="rounded-xl bg-canvas/60 border border-line p-3.5">
            <p className="micro-label mb-1">PRIVACY</p>
            <p className="text-xs font-medium text-white">Private to your room</p>
            <p className="text-[11px] text-neutral-500 mt-1">
              Only people with code <span className="font-mono text-neutral-300">{room?.code}</span> can join (max {room?.max_participants || "—"} seats).
            </p>
          </div>

          <div className="rounded-xl bg-canvas/60 border border-line p-3.5">
            <p className="micro-label mb-1">PLAYBACK CONTROL</p>
            <p className="text-xs text-neutral-300">Host-locked playback</p>
            <p className="text-[11px] text-neutral-500 mt-1">
              Guests can chat, react, and add videos to the queue without interrupting the stream.
            </p>
          </div>
        </div>
      )}

      {/* CHAT TAB */}
      {tab === "chat" && (
        <>
          <div className="px-4 py-2.5 border-b border-line flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-white">Room chat</p>
              <p className="text-[10px] text-neutral-500">Private to this room</p>
            </div>
            <span className="text-[11px] text-emerald-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Live
            </span>
          </div>

          <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 text-sm">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <p className="text-xs text-neutral-400 font-medium">No messages yet</p>
                <p className="text-[11px] text-neutral-500 mt-1">
                  Say hi or paste a YouTube / Vimeo link to share a preview card.
>>>>>>> 1bfbb14 (second commit)
                </p>
              </div>
            )}

            {messages.map((m, i) => {
              if (m.type === "system") {
                return (
                  <p key={i} className="text-[11px] text-neutral-500 text-center py-0.5">
                    {m.text}
                  </p>
                );
              }

              const urlMatch = m.message.match(URL_PATTERN);
              const parsedLink = urlMatch ? parseVideoUrl(urlMatch[1]) : null;
<<<<<<< HEAD
              const isMe = m.username === username;

              return (
                <div key={i} className="space-y-1">
                  <div className="flex items-baseline gap-2">
                    <span className={`text-xs font-semibold ${isMe ? "text-fuchsia-400" : "text-violet-400"}`}>
                      {m.username}
                    </span>
                    <span className="text-[10px] text-neutral-600">
                      {new Date(m.at || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="text-neutral-200 text-sm break-words leading-relaxed bg-white/[0.03] border border-white/[0.05] rounded-xl px-3 py-2">
                    {m.message}
                  </p>
                  {parsedLink && (
                    <button
                      onClick={() => onAddToQueue?.(urlMatch[1])}
                      className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 text-violet-300 border border-violet-500/25 transition-colors"
=======
              const ytId = urlMatch ? extractYouTubeId(urlMatch[1]) : null;
              const isMe = m.username === username;

              return (
                <div key={i} className={`flex flex-col ${isMe ? "items-end" : "items-start"} space-y-1`}>
                  <span className="text-[10px] text-neutral-500 px-1">
                    {m.username} {isMe ? "(You)" : ""} ·{" "}
                    {new Date(m.at || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>

                  <div
                    className={`max-w-[90%] rounded-xl px-3 py-2 text-xs leading-relaxed break-words ${
                      isMe
                        ? "btn-primary"
                        : "bg-canvas/70 border border-line text-neutral-200"
                    }`}
                  >
                    {ytId && (
                      <div className="mb-2 rounded-lg overflow-hidden bg-black/60 border border-white/10">
                        <img
                          src={`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`}
                          alt="YouTube preview"
                          className="w-full aspect-video object-cover"
                        />
                        <p className="px-2 py-1 text-[10px] uppercase tracking-wider text-neutral-300">
                          YOUTUBE
                        </p>
                      </div>
                    )}
                    <p>{m.message}</p>
                  </div>

                  {parsedLink && (
                    <button
                      onClick={() => onAddToQueue?.(urlMatch[1])}
                      className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-accent-soft text-accent hover:bg-accent hover:text-white transition-colors"
>>>>>>> 1bfbb14 (second commit)
                    >
                      + Add {parsedLink.provider} to queue
                    </button>
                  )}
                </div>
              );
            })}
            <div ref={endRef} />
          </div>

<<<<<<< HEAD
          <div className="px-3 py-2 flex items-center justify-between border-t border-white/[0.06] bg-white/[0.015]">
=======
          {/* Emoji Reaction Strip */}
          <div className="px-3 py-1.5 flex items-center justify-between border-t border-line bg-canvas/30">
>>>>>>> 1bfbb14 (second commit)
            {EMOJIS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => broadcast?.("reaction:show", { emoji: e })}
<<<<<<< HEAD
                className="w-8 h-8 rounded-lg hover:bg-white/[0.08] flex items-center justify-center text-base hover:scale-125 transition-transform"
=======
                className="w-8 h-8 rounded-lg hover:bg-white/[0.06] flex items-center justify-center text-base hover:scale-125 transition-transform"
>>>>>>> 1bfbb14 (second commit)
                title={`React ${e}`}
              >
                {e}
              </button>
            ))}
          </div>

<<<<<<< HEAD
          <form onSubmit={sendMessage} className="p-2.5 border-t border-white/[0.08] flex gap-2 bg-black/30">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Message or paste video link..."
              className="flex-1 bg-white/[0.04] border border-white/[0.08] focus:border-violet-500/60 focus:outline-none rounded-xl px-3 py-2 text-sm text-white placeholder:text-neutral-500"
            />
            <button
              type="submit"
              className="px-3.5 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-semibold transition-colors"
            >
=======
          <form onSubmit={sendMessage} className="p-2.5 border-t border-line flex gap-2 bg-canvas/50">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Write a message..."
              className="flex-1 bg-surface border border-line focus:border-accent focus:outline-none rounded-lg px-3 py-2 text-xs text-white placeholder:text-neutral-500"
            />
            <button type="submit" className="btn-primary px-3.5 py-2 rounded-lg text-xs font-medium">
>>>>>>> 1bfbb14 (second commit)
              Send
            </button>
          </form>
        </>
      )}
    </div>
  );
}

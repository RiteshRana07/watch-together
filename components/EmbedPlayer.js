"use client";
import { useEffect, useState } from "react";

export default function EmbedPlayer({ embedUrl, channel, canControl }) {
  const [reactions, setReactions] = useState([]);

  useEffect(() => {
    if (!channel) return;
    function onReaction({ emoji }) {
      const id = Math.random().toString(36).slice(2);
      setReactions((r) => [...r, { id, emoji, left: 10 + Math.random() * 80 }]);
      setTimeout(() => setReactions((r) => r.filter((x) => x.id !== id)), 2100);
    }
    channel.bind("reaction:show", onReaction);
    return () => channel.unbind("reaction:show", onReaction);
  }, [channel]);

  return (
    <div className="relative rounded-2xl overflow-hidden bg-black aspect-video border border-white/[0.08] shadow-2xl shadow-black/70">
      <iframe
        src={embedUrl}
        className="w-full h-full border-0"
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
        referrerPolicy="no-referrer"
        title="Embedded WatchTogether Player"
      />
      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 border border-white/10 backdrop-blur-md text-[11px] text-neutral-300 pointer-events-none">
        External site embed {!canControl ? "· Sync manually if needed" : ""}
      </div>
      {reactions.map((r) => (
        <span
          key={r.id}
          className="absolute bottom-8 z-20 text-3xl animate-float-up pointer-events-none select-none drop-shadow-lg"
          style={{ left: `${r.left}%` }}
        >
          {r.emoji}
        </span>
      ))}
    </div>
  );
}

"use client";
import { useEffect } from "react";

export const THEMES = [
  {
    id: "velvet-palace",
    name: "Velvet Palace",
    desc: "Oxblood curtains, brass rails, and warm room tone.",
    swatches: ["#1b1414", "#d95548", "#b96258"],
  },
  {
    id: "film-noir",
    name: "Film Noir",
    desc: "Silver screen, hard shadows, nobody trusts anybody.",
    swatches: ["#141416", "#e5e5e5", "#737373"],
  },
  {
    id: "drive-in",
    name: "Drive-In",
    desc: "Wet asphalt, buzzing neon, radio through the window.",
    swatches: ["#141624", "#e64980", "#4c6ef5"],
  },
  {
    id: "midnight-reel",
    name: "Midnight Reel",
    desc: "Last screening of the night, faux percale, cold projector blue.",
    swatches: ["#101826", "#4c8bf5", "#6e98d6"],
  },
];

export function applyTheme(themeId) {
  if (typeof document === "undefined") return;
  const valid = THEMES.some((t) => t.id === themeId) ? themeId : "velvet-palace";
  document.documentElement.setAttribute("data-theme", valid);
  try {
    localStorage.setItem("vynema_theme", valid);
  } catch {}
}

export default function ThemeInit() {
  useEffect(() => {
    try {
      const saved = localStorage.getItem("vynema_theme") || "velvet-palace";
      applyTheme(saved);
    } catch {}
  }, []);
  return null;
}

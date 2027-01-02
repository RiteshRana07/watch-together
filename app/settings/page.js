"use client";
import { useEffect, useState } from "react";
import Nav from "../../components/Nav";
import { useCurrentUser } from "../../lib/use-current-user";
import { THEMES, applyTheme } from "../../components/ThemeInit";

export default function SettingsPage() {
  const user = useCurrentUser();
  const [tab, setTab] = useState("appearance");
  const [activeTheme, setActiveTheme] = useState("velvet-palace");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("vynema_theme") || "velvet-palace";
      setActiveTheme(saved);
    } catch {}
  }, []);

  function selectTheme(id) {
    setActiveTheme(id);
    applyTheme(id);
  }

  if (!user) return null;

  return (
    <main className="min-h-screen">
      <Nav username={user.username} email={user.email} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <p className="micro-label mb-2">ACCOUNT</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#f7f0ec] mb-2">Settings</h1>
        <p className="text-sm text-neutral-400 mb-8 max-w-xl">
          Manage your Vynema identity, cinema appearance theme, and screening preferences.
        </p>

        {/* Tabs matching video */}
        <div className="flex items-center gap-2 border-b border-line pb-4 mb-8">
          <button
            onClick={() => setTab("profile")}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              tab === "profile" ? "bg-white/[0.1] text-white" : "text-neutral-400 hover:text-white"
            }`}
          >
            Profile
          </button>
          <button
            onClick={() => setTab("appearance")}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              tab === "appearance" ? "bg-white/[0.1] text-white" : "text-neutral-400 hover:text-white"
            }`}
          >
            Appearance
          </button>
        </div>

        {tab === "appearance" ? (
          <div className="grid md:grid-cols-[240px_1fr] gap-8">
            <div>
              <h2 className="text-sm font-semibold text-white mb-1.5">Theme</h2>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Choose how Vynema looks. The change applies everywhere, immediately. Saved in this browser so every room keeps its own house style.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {THEMES.map((t) => {
                const selected = activeTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => selectTheme(t.id)}
                    className={`text-left rounded-2xl p-5 border transition-all ${
                      selected
                        ? "bg-surface-2 border-accent ring-1 ring-accent/40"
                        : "vynema-card-hover"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex -space-x-1">
                          {t.swatches.map((hex) => (
                            <span
                              key={hex}
                              className="w-3.5 h-3.5 rounded-full border border-white/20"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                        <span className="text-sm font-semibold text-white">{t.name}</span>
                      </div>
                      {selected && (
                        <span className="text-xs text-accent font-bold">✓</span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-400 leading-relaxed">{t.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-[240px_1fr] gap-8">
            <div>
              <h2 className="text-sm font-semibold text-white mb-1.5">Profile details</h2>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Your name is displayed in watch rooms, chat, and your personal pCloud folder.
              </p>
            </div>

            <div className="vynema-card rounded-2xl p-6 space-y-5 max-w-lg">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">Username</label>
                <input
                  value={user.username || ""}
                  disabled
                  className="w-full bg-canvas border border-line rounded-lg px-3.5 py-2.5 text-sm text-neutral-300"
                />
                <p className="text-[11px] text-neutral-500 mt-1.5">
                  pCloud storage folder: /{user.username}
                </p>
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">Email address</label>
                <input
                  value={user.email || ""}
                  disabled
                  className="w-full bg-canvas border border-line rounded-lg px-3.5 py-2.5 text-sm text-neutral-400"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

"use client";
<<<<<<< HEAD
=======
import { useEffect, useRef, useState } from "react";
>>>>>>> 1bfbb14 (second commit)
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const LINKS = [
<<<<<<< HEAD
  { href: "/dashboard", label: "Dashboard" },
  { href: "/library", label: "Library" },
  { href: "/rooms", label: "Rooms" },
];

export default function Nav({ username }) {
  const pathname = usePathname();
  const router = useRouter();
  const initial = (username || "U").slice(0, 1).toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#07070c]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16 gap-3">
        <div className="flex items-center gap-6 sm:gap-8 min-w-0">
          <Link href="/dashboard" className="flex items-center gap-2.5 group shrink-0">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/25">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5.14v14l11-7-11-7z" />
              </svg>
            </span>
            <span className="font-semibold text-base tracking-tight text-white">
              Watch<span className="text-violet-400">Together</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 bg-white/[0.03] border border-white/[0.06] rounded-xl p-1">
            {LINKS.map((l) => {
              const active = pathname === l.href || (l.href !== "/dashboard" && pathname?.startsWith(l.href));
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`px-3.5 py-1.5 rounded-lg text-sm transition-all ${
                    active
                      ? "bg-white/[0.1] text-white font-medium shadow-sm"
                      : "text-neutral-400 hover:text-white hover:bg-white/[0.04]"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            href="/rooms/create"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium transition-colors shadow-lg shadow-violet-600/20"
          >
            <span>+</span> New Room
          </Link>

          {username && (
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08]">
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-[11px] font-bold text-white flex items-center justify-center">
                {initial}
              </span>
              <span className="text-xs font-medium text-neutral-200 max-w-[90px] truncate hidden sm:inline">
                {username}
              </span>
            </div>
          )}

          <button
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              router.push("/");
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-medium text-neutral-400 hover:text-white hover:bg-white/[0.06] transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <div className="md:hidden border-t border-white/[0.06] px-3 py-1.5 flex items-center justify-around bg-[#07070c]/95">
=======
  { href: "/dashboard", label: "Home" },
  { href: "/library", label: "My Library" },
  { href: "/rooms", label: "Watch Rooms" },
];

export default function Nav({ username, email }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const initial = (username || "U").slice(0, 1).toUpperCase();

  useEffect(() => {
    function onClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16 gap-4">
        {/* Brand */}
        <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0 group">
          <span className="w-7 h-7 rounded-full btn-primary flex items-center justify-center shadow-md">
            <svg className="w-3.5 h-3.5 translate-x-[0.5px]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5.14v14l11-7-11-7z" />
            </svg>
          </span>
          <span className="font-semibold text-[15px] tracking-tight text-white">Vynema</span>
        </Link>

        {/* Center Navigation */}
        <nav className="hidden md:flex items-center gap-8 h-full">
          {LINKS.map((l) => {
            const active = pathname === l.href || (l.href !== "/dashboard" && pathname?.startsWith(l.href));
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`relative h-full flex items-center text-sm transition-colors ${
                  active ? "text-white font-medium" : "text-neutral-400 hover:text-neutral-100"
                }`}
              >
                {l.label}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-accent" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Settings / Avatar Dropdown */}
        <div className="flex items-center gap-3 relative" ref={menuRef}>
          <Link
            href="/settings"
            className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/[0.06] transition-colors"
            title="Appearance & Settings"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          </Link>

          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="w-8 h-8 rounded-full btn-primary text-xs font-semibold flex items-center justify-center shadow-sm"
            aria-label="Account menu"
          >
            {initial}
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-12 w-60 vynema-card rounded-2xl shadow-2xl shadow-black/70 overflow-hidden py-1.5 z-50">
              <div className="px-4 py-3 border-b border-line">
                <p className="text-sm font-medium text-white truncate">{username || "Member"}</p>
                {email && <p className="text-xs text-neutral-400 truncate mt-0.5">{email}</p>}
              </div>
              <Link
                href="/settings"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-neutral-300 hover:text-white hover:bg-white/[0.05] transition-colors"
              >
                <span>Account settings &amp; themes</span>
              </Link>
              <Link
                href="/rooms/create"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-neutral-300 hover:text-white hover:bg-white/[0.05] transition-colors"
              >
                <span>Create a watch room</span>
              </Link>
              <button
                onClick={async () => {
                  await fetch("/api/auth/logout", { method: "POST" });
                  router.push("/");
                }}
                className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 text-xs text-neutral-400 hover:text-red-400 hover:bg-white/[0.05] border-t border-line mt-1 transition-colors"
              >
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <div className="md:hidden border-t border-line px-3 py-1.5 flex items-center justify-around bg-canvas/95">
>>>>>>> 1bfbb14 (second commit)
        {LINKS.map((l) => {
          const active = pathname === l.href || (l.href !== "/dashboard" && pathname?.startsWith(l.href));
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex-1 text-center py-1.5 rounded-lg text-xs font-medium transition-colors ${
<<<<<<< HEAD
                active ? "bg-violet-500/20 text-violet-300" : "text-neutral-400"
=======
                active ? "bg-accent-soft text-white" : "text-neutral-400"
>>>>>>> 1bfbb14 (second commit)
              }`}
            >
              {l.label}
            </Link>
          );
        })}
<<<<<<< HEAD
        <Link
          href="/rooms/create"
          className="ml-1 px-3 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-medium"
        >
          + Room
        </Link>
=======
>>>>>>> 1bfbb14 (second commit)
      </div>
    </header>
  );
}

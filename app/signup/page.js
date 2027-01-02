"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/dashboard";
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create account");
        return;
      }
      router.push(redirect);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
<<<<<<< HEAD
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md glass-card rounded-3xl p-7 sm:p-9 shadow-2xl shadow-black/60">
        <Link href="/" className="inline-flex items-center gap-2.5 mb-8">
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5.14v14l11-7-11-7z" />
            </svg>
          </span>
          <span className="font-semibold text-base text-white">
            Watch<span className="text-violet-400">Together</span>
          </span>
        </Link>

        <h1 className="text-2xl font-bold text-white mb-1">Create your account</h1>
        <p className="text-sm text-neutral-400 mb-6">Your username becomes your personal pCloud movie folder.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">Username</label>
            <input
              className="w-full bg-black/40 border border-white/[0.1] focus:border-violet-500 focus:outline-none rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-neutral-500"
              placeholder="e.g. ritesh"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">Email</label>
            <input
              type="email"
              className="w-full bg-black/40 border border-white/[0.1] focus:border-violet-500 focus:outline-none rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-neutral-500"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                className="w-full bg-black/40 border border-white/[0.1] focus:border-violet-500 focus:outline-none rounded-xl px-4 py-2.5 pr-12 text-sm text-white placeholder:text-neutral-500"
                placeholder="Min 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-400 hover:text-white"
                tabIndex={-1}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-xs text-red-300">
              {error}
            </div>
          )}

          <button
            disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-500 text-white rounded-xl py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 shadow-lg shadow-violet-600/20"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-neutral-400">
          Already have an account?{" "}
          <Link href={`/login?redirect=${encodeURIComponent(redirect)}`} className="text-violet-400 hover:text-violet-300 font-medium">
            Sign in
          </Link>
        </p>
=======
    <main className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12 border-r border-line relative overflow-hidden bg-gradient-to-br from-[#231212] via-canvas to-canvas">
        <Link href="/" className="flex items-center gap-2.5 w-fit">
          <span className="w-7 h-7 rounded-full btn-primary flex items-center justify-center">
            <svg className="w-3.5 h-3.5 translate-x-[0.5px]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5.14v14l11-7-11-7z" />
            </svg>
          </span>
          <span className="font-semibold text-[15px] text-white">Vynema</span>
        </Link>

        <div className="max-w-md">
          <h1 className="font-serif text-6xl font-normal text-[#f7f0ec] leading-[1.06]">
            Your cinema. Your people. One moment.
          </h1>
          <p className="mt-5 text-sm text-neutral-400 leading-relaxed">
            Your username automatically gets its own pCloud vault folder for private screenings.
          </p>
        </div>

        <div className="space-y-2">
          <p className="micro-label">ADMIT ONE</p>
          <p className="text-[11px] tracking-[0.2em] uppercase text-neutral-500">
            FREE PRIVATE ROOMS · DIRECT PCLOUD · MULTI-SITE QUEUE
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link href="/" className="lg:hidden inline-flex items-center gap-2.5 mb-8">
            <span className="w-7 h-7 rounded-full btn-primary flex items-center justify-center">
              <svg className="w-3.5 h-3.5 translate-x-[0.5px]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5.14v14l11-7-11-7z" />
              </svg>
            </span>
            <span className="font-semibold text-[15px] text-white">Vynema</span>
          </Link>

          <p className="micro-label mb-2">BOX OFFICE</p>
          <h2 className="font-serif text-4xl text-[#f7f0ec] mb-2">Reserve your seat.</h2>
          <p className="text-xs sm:text-sm text-neutral-400 mb-8 leading-relaxed">
            Create an account to upload movies to your pCloud folder or host private watch rooms.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">Username</label>
              <input
                className="w-full bg-surface border border-line focus:border-accent focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-600"
                placeholder="e.g. ritesh"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">Email address</label>
              <input
                type="email"
                className="w-full bg-surface border border-line focus:border-accent focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-600"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  className="w-full bg-surface border border-line focus:border-accent focus:outline-none rounded-lg px-3.5 py-2.5 pr-12 text-sm text-white placeholder:text-neutral-600"
                  placeholder="Min 6 characters"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-400 hover:text-white"
                  tabIndex={-1}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-xs text-red-300">
                {error}
              </div>
            )}

            <button
              disabled={loading}
              className="w-full btn-primary rounded-lg py-2.5 text-sm font-medium disabled:opacity-50 mt-2"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-line" />
            <span className="text-[11px] text-neutral-500">Already have a seat?</span>
            <div className="flex-1 h-px bg-line" />
          </div>

          <Link
            href={`/login?redirect=${encodeURIComponent(redirect)}`}
            className="block w-full text-center btn-secondary rounded-lg py-2.5 text-sm font-medium"
          >
            Sign in
          </Link>
        </div>
>>>>>>> 1bfbb14 (second commit)
      </div>
    </main>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupForm />
    </Suspense>
  );
}

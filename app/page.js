import Link from "next/link";

<<<<<<< HEAD
const FEATURES = [
  {
    badge: "Real-Time Sync",
    title: "Frame-accurate playback",
    body: "Host-locked play, pause, and seek broadcasts instantly over Pusher WebSockets with automatic drift correction across every screen.",
  },
  {
    badge: "Zero Server Load",
    title: "Direct pCloud bypass",
    body: "Multi-GB movies upload straight from your browser to pCloud and stream direct-first with automatic relay fallback on any device.",
  },
  {
    badge: "Multi-Site Ready",
    title: "YouTube, Vimeo & beyond",
    body: "Queue movies from your private pCloud library alongside YouTube, Vimeo, Dailymotion, Google Drive, Streamable, and direct MP4/WebM links.",
  },
  {
    badge: "Cross-Device",
    title: "PC, mobile & tablet UI",
    body: "Theatre mode on desktop, sticky video + tabbed chat & queue on phones and tablets — built for effortless movie nights anywhere.",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Upload or paste a link",
    body: "Drop your movie directly into your personal pCloud folder or paste any YouTube, Vimeo, Drive, or direct stream URL.",
  },
  {
    n: "02",
    title: "Spin up a private room",
    body: "Set your room capacity (1–500) and share the 6-character code or invite ticket link with friends.",
  },
  {
    n: "03",
    title: "Watch, chat & queue live",
    body: "Everyone watches in lockstep sync while dropping live emoji reactions, chatting, and building the Up Next queue together.",
=======
const STEPS = [
  {
    n: "01",
    title: "Bring a file, or bring a link",
    body: "Upload a movie directly to your pCloud folder, or paste a YouTube, Vimeo, Dailymotion, or Google Drive link. No server upload bottlenecks.",
  },
  {
    n: "02",
    title: "Open a room, invite your people",
    body: "A room takes seconds and comes with a private link and 6-character code. Control room capacity up to 500 viewers.",
  },
  {
    n: "03",
    title: "Press play, and stay together",
    body: "Host-controlled play, pause, and seek keeps every screen locked in sync while friends chat, react, and build the Up Next queue.",
>>>>>>> 1bfbb14 (second commit)
  },
];

const FAQ = [
  {
<<<<<<< HEAD
    q: "Does it work across laptops, Android, iPhone, and iPad?",
    a: "Yes. The interface adapts automatically between desktop Theatre Mode and mobile/tablet tabbed view, and the hybrid pCloud stream engine ensures smooth playback across browsers.",
  },
  {
    q: "Can guests accidentally pause or skip the movie?",
    a: "No. Playback controls are strictly host-locked on both the UI and backend API—even if the host temporarily leaves. Guests can still chat, react, and add videos to the queue.",
  },
  {
    q: "Where are my uploaded videos stored?",
    a: "Videos upload directly from your browser into your personal username folder inside pCloud. Deleting a file in WatchTogether deletes it from pCloud, and deleting it in pCloud automatically syncs your library.",
=======
    q: "Is it actually in sync, or "sync" in the marketing sense?",
    a: "Every play, pause, and seek broadcasts immediately over Pusher WebSockets, paired with a lightweight heartbeat that keeps drift under a second across laptops, phones, and tablets.",
  },
  {
    q: "Who can control playback in a room?",
    a: "Only the room host. Even if the host temporarily steps out, guests cannot pause, seek, or hijack the video—though they can still chat, send reactions, and queue up videos.",
  },
  {
    q: "How does pCloud storage work with free hosting?",
    a: "Videos upload directly from your browser into your personal pCloud folder, and stream direct-first with an automatic server relay fallback—so multi-GB files never choke your free deployment.",
  },
  {
    q: "Which video sites work besides my pCloud library?",
    a: "YouTube, Vimeo, Dailymotion, Google Drive previews, Streamable, embed URLs, and direct MP4/WebM links all work right out of the box.",
>>>>>>> 1bfbb14 (second commit)
  },
];

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
<<<<<<< HEAD
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#07070c]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/25">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5.14v14l11-7-11-7z" />
              </svg>
            </span>
            <span className="font-semibold text-base tracking-tight text-white">
              Watch<span className="text-violet-400">Together</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm text-neutral-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How it works</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="px-4 py-2 text-sm text-neutral-300 hover:text-white transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 text-sm bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-medium transition-colors shadow-lg shadow-violet-600/25"
            >
=======
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full btn-primary flex items-center justify-center">
              <svg className="w-3.5 h-3.5 translate-x-[0.5px]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5.14v14l11-7-11-7z" />
              </svg>
            </span>
            <span className="font-semibold text-[15px] tracking-tight text-white">Vynema</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-xs text-neutral-400">
            <a href="#how-it-works" className="hover:text-white transition-colors">How it works</a>
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#faq" className="hover:text-white transition-colors">Questions</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login" className="text-xs sm:text-sm text-neutral-300 hover:text-white transition-colors px-2 py-1.5">
              Sign In
            </Link>
            <Link href="/signup" className="btn-primary text-xs sm:text-sm font-medium px-4 py-2 rounded-lg">
>>>>>>> 1bfbb14 (second commit)
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
<<<<<<< HEAD
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 mb-6 rounded-full text-xs font-medium bg-violet-500/10 border border-violet-500/25 text-violet-300">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Private synced cinema · PC, Mobile &amp; Tablet
        </div>

        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white max-w-4xl mx-auto leading-[1.08]">
          Watch movies &amp; videos{" "}
          <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent">
            live in perfect sync.
          </span>
        </h1>

        <p className="mt-6 text-neutral-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
          Stream your own pCloud library or paste links from YouTube, Vimeo, Dailymotion, and Google Drive.
          Host-controlled playback, instant chat, and shared queues—all in one sleek private room.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3.5">
          <Link
            href="/signup"
            className="px-6 py-3 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-semibold text-sm transition-colors shadow-xl shadow-violet-600/25"
          >
            Create free room
          </Link>
          <Link
            href="/login"
            className="px-6 py-3 rounded-xl font-semibold text-sm bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] text-neutral-200 transition-colors"
          >
            Sign in to library
          </Link>
        </div>

        {/* Supported sources strip */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-2 text-xs text-neutral-400">
          <span className="text-neutral-500 mr-1">Works with:</span>
          {["pCloud Direct", "YouTube", "Vimeo", "Dailymotion", "Google Drive", "Streamable", "Direct MP4 / WebM"].map((item) => (
            <span
              key={item}
              className="px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.07] text-neutral-300"
            >
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* Features Bento */}
      <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 w-full">
        <div className="grid sm:grid-cols-2 gap-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="glass-card rounded-2xl p-6 hover:border-violet-500/30 transition-colors">
              <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-violet-400 bg-violet-500/10 border border-violet-500/20 px-2.5 py-0.5 rounded-full mb-3">
                {f.badge}
              </span>
              <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Steps */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 py-20 w-full">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-2">Workflow</p>
          <h2 className="text-3xl font-bold text-white">Ready in under a minute</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {STEPS.map((s) => (
            <div key={s.n} className="glass-card rounded-2xl p-6">
              <span className="text-xs font-mono font-semibold text-violet-400 bg-violet-500/10 px-2.5 py-1 rounded-lg">
                {s.n}
              </span>
              <h3 className="text-lg font-semibold text-white mt-4 mb-2">{s.title}</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">{s.body}</p>
            </div>
          ))}
=======
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-20 pb-16 text-center">
        <p className="micro-label mb-4">NOW SHOWING · PRIVATE WATCH PARTIES</p>
        <h1 className="font-serif text-5xl sm:text-7xl font-normal tracking-tight text-[#f7f0ec] leading-[1.03]">
          Your cinema. Your people.
          <span className="block text-serif-muted">One moment.</span>
        </h1>
        <p className="mt-6 text-sm sm:text-base text-neutral-400 max-w-xl mx-auto leading-relaxed">
          No setup call, no browser extension, no shared screen that turns everyone into a 240p smudge.
          Stream from your pCloud vault or paste any YouTube, Vimeo, or Drive link.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link href="/signup" className="btn-primary px-6 py-3 rounded-lg text-sm font-medium">
            Get started
          </Link>
          <Link href="/login" className="btn-secondary px-6 py-3 rounded-lg text-sm font-medium">
            Sign in to your seat
          </Link>
        </div>
      </section>

      {/* 01 / 02 / 03 Steps */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 py-10 w-full">
        <div className="grid md:grid-cols-3 gap-5">
          {STEPS.map((s) => (
            <div key={s.n} className="vynema-card rounded-2xl p-6 sm:p-7">
              <p className="font-serif text-2xl text-serif-muted mb-5">{s.n}</p>
              <h3 className="text-base font-semibold text-white mb-2.5">{s.title}</h3>
              <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Editorial Section */}
      <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-20 w-full">
        <p className="micro-label mb-3">FEATURES</p>
        <h2 className="font-serif text-4xl sm:text-6xl font-normal text-[#f7f0ec] leading-[1.06] max-w-2xl">
          Built for the friend who pauses every four minutes.
        </h2>
        <p className="mt-4 text-sm text-neutral-400 max-w-xl leading-relaxed">
          You know the one. Bathroom, snacks, a question about the actor&apos;s other film. Now they can&apos;t ruin the evening.
        </p>

        {/* 2 Primary Feature Cards */}
        <div className="grid md:grid-cols-2 gap-5 mt-10">
          <div className="vynema-card rounded-2xl p-7 sm:p-8">
            <h3 className="font-serif text-3xl text-[#f7f0ec] mb-3">Everyone on the same frame</h3>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Playback is shared, so a pause is a pause for all of you. Late joiners drop into the current moment, not the opening titles.
            </p>
          </div>
          <div className="vynema-card rounded-2xl p-7 sm:p-8">
            <h3 className="font-serif text-3xl text-[#f7f0ec] mb-3">Talk over it, properly</h3>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Live chat, floating reactions, and an Up Next queue right beside the screen. React to the twist as it lands, not eleven seconds later in a group chat.
            </p>
          </div>
        </div>

        {/* 3 Secondary Feature Cards */}
        <div className="grid md:grid-cols-3 gap-5 mt-5">
          <div className="vynema-card rounded-2xl p-6">
            <h4 className="text-sm font-semibold text-white mb-2">Private by default</h4>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Invite only, through a link you control and can delete anytime. Set room limits from 1 to 500 viewers.
            </p>
          </div>
          <div className="vynema-card rounded-2xl p-6">
            <h4 className="text-sm font-semibold text-white mb-2">Two ways to press play</h4>
            <p className="text-xs text-neutral-400 leading-relaxed">
              A movie from your own pCloud library, or a YouTube, Vimeo, Dailymotion, or Drive link you&apos;d rather start tonight.
            </p>
          </div>
          <div className="vynema-card rounded-2xl p-6">
            <h4 className="text-sm font-semibold text-white mb-2">Any screen in the house</h4>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Laptops, phones, and tablets—adaptive cinema layout with Theatre Mode on desktop and sticky video on mobile.
            </p>
          </div>
        </div>
      </section>

      {/* Ticket Banner (ADMIT ONE) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 w-full">
        <div className="vynema-card rounded-2xl p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 border-dashed">
          <div className="max-w-lg">
            <p className="micro-label mb-2">TICKETS</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#f7f0ec] mb-2">Early screenings are on the house.</h2>
            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
              Connect your own pCloud storage, invite your friends, and host unlimited private watch rooms—no browser plugins required.
            </p>
          </div>
          <div className="md:border-l md:border-dashed border-line md:pl-8 shrink-0 flex flex-col items-start md:items-center">
            <p className="micro-label mb-3">ADMIT ONE</p>
            <Link href="/signup" className="btn-primary px-7 py-2.5 rounded-lg text-sm font-medium">
              Get started
            </Link>
          </div>
>>>>>>> 1bfbb14 (second commit)
        </div>
      </section>

      {/* FAQ */}
<<<<<<< HEAD
      <section id="faq" className="max-w-3xl mx-auto px-4 sm:px-6 py-16 w-full">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-2">FAQ</p>
          <h2 className="text-3xl font-bold text-white">Common questions</h2>
        </div>
        <div className="space-y-3">
          {FAQ.map((f) => (
            <details key={f.q} className="glass-card rounded-2xl p-5 group">
              <summary className="cursor-pointer font-medium text-white list-none flex items-center justify-between gap-4">
                <span>{f.q}</span>
                <span className="text-violet-400 text-lg group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="text-sm text-neutral-400 mt-3 leading-relaxed">{f.a}</p>
=======
      <section id="faq" className="max-w-5xl mx-auto px-4 sm:px-6 py-20 w-full">
        <p className="micro-label mb-3">QUESTIONS</p>
        <h2 className="font-serif text-4xl sm:text-5xl text-[#f7f0ec] leading-[1.08] mb-2">
          Things people ask
          <span className="block">before movie night.</span>
        </h2>
        <p className="text-sm text-neutral-400 mb-10">The honest answers, including how your pCloud storage works.</p>

        <div className="divide-y divide-line border-t border-b border-line">
          {FAQ.map((f) => (
            <details key={f.q} className="py-5 group">
              <summary className="cursor-pointer text-sm sm:text-base font-medium text-[#f3ece9] list-none flex items-center justify-between gap-4">
                <span>{f.q}</span>
                <span className="text-serif-muted text-xl group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="text-sm text-neutral-400 mt-3 leading-relaxed max-w-3xl">{f.a}</p>
>>>>>>> 1bfbb14 (second commit)
            </details>
          ))}
        </div>
      </section>

<<<<<<< HEAD
      <footer className="mt-auto py-8 text-center text-xs text-neutral-500 border-t border-white/[0.06]">
        WatchTogether · Only upload or share video content you own or have permission to watch privately.
=======
      <footer className="mt-auto py-8 text-center text-xs text-neutral-500 border-t border-line">
        Vynema · Private cinema for your people. Only upload or share content you have the right to watch privately.
>>>>>>> 1bfbb14 (second commit)
      </footer>
    </main>
  );
}

# WatchTogether v15 — Production Edition

Synced private watch parties across PC, mobile, and tablet with direct pCloud bypass, multi-site video support (YouTube, Vimeo, Dailymotion, Google Drive, Streamable, direct MP4/WebM), host-locked playback controls, live chat, emoji reactions, and persistent room queues.

## What's Fixed & Upgraded in v15

- **Smart pCloud Bypass (`PCLOUD_STREAM_MODE=direct`)**: Browser uploads go straight to pCloud (`0` server load), and playback streams directly from pCloud with `referrerPolicy="no-referrer"` + automatic failover to `/api/storage/stream` if any browser blocks direct playback.
- **Security Fix**: `/api/storage/stream` now verifies that any requested `v=pcloud:<id>` actually belongs to the room or its queue.
- **10-Minute pCloud Link Cache**: Prevents API rate-limiting and makes seeking instant.
- **Database Integrity Fix**: Deleting a movie safely clears foreign-key references in `rooms` and `room_queue` inside a transaction (no more PostgreSQL `23503` crashes).
- **Multi-Site Video Support**: Paste links from YouTube, Vimeo, Dailymotion, Google Drive, Streamable, embed players, or direct video files.
- **Business-Ready Responsive UI**: Obsidian glass cinema design with Theatre Mode on desktop, sticky player + tabbed Chat/Queue/Viewers on mobile/tablet, drag-and-drop pCloud upload studio, and inline room queue builder.

## 100% Free Deployment (Vercel or Render + Neon Postgres)

1. Create a free permanent PostgreSQL database on [Neon.tech](https://neon.tech) and copy the pooled `DATABASE_URL`.
2. Push this folder (root containing `package.json`) to GitHub.
3. Deploy on **Vercel** (zero cold starts, best with `PCLOUD_STREAM_MODE=direct`) or **Render** (uses included `render.yaml`).
4. Add the environment variables from `.env.example`.

## Local Development

```bash
npm install
npm run dev
```

const { extractYouTubeId } = require("./youtube");

const DIRECT_VIDEO_EXT = /\.(mp4|webm|ogg|ogv|mov|m4v|m3u8)(\?.*)?$/i;

function parseVideoUrl(rawUrl) {
  const url = String(rawUrl || "").trim();
  if (!url) return null;

  const youtubeId = extractYouTubeId(url);
  if (youtubeId) {
    return {
      source: "youtube",
      provider: "YouTube",
      videoUrl: youtubeId,
      originalUrl: url,
    };
  }

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
  const path = parsed.pathname;

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const m = path.match(/\/(?:video\/)?(\d+)/);
    if (m) {
      return {
        source: "embed",
        provider: "Vimeo",
        videoUrl: `https://player.vimeo.com/video/${m[1]}`,
        originalUrl: url,
      };
    }
  }

  if (host === "dailymotion.com" || host === "dai.ly" || host === "geo.dailymotion.com") {
    const m =
      host === "dai.ly"
        ? path.match(/^\/([a-zA-Z0-9]+)/)
        : path.match(/\/(?:video|embed\/video)\/([a-zA-Z0-9]+)/);
    if (m) {
      return {
        source: "embed",
        provider: "Dailymotion",
        videoUrl: `https://www.dailymotion.com/embed/video/${m[1]}`,
        originalUrl: url,
      };
    }
  }

  if (host === "drive.google.com") {
    const m = path.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || [null, parsed.searchParams.get("id")];
    if (m && m[1]) {
      return {
        source: "embed",
        provider: "Google Drive",
        videoUrl: `https://drive.google.com/file/d/${m[1]}/preview`,
        originalUrl: url,
      };
    }
  }

  if (host === "streamable.com") {
    const m = path.match(/^\/(?:e\/)?([a-zA-Z0-9]+)/);
    if (m) {
      return {
        source: "embed",
        provider: "Streamable",
        videoUrl: `https://streamable.com/e/${m[1]}`,
        originalUrl: url,
      };
    }
  }

  if (DIRECT_VIDEO_EXT.test(path) || DIRECT_VIDEO_EXT.test(url)) {
    return {
      source: "url",
      provider: "Direct Video",
      videoUrl: url,
      originalUrl: url,
    };
  }

  if (/\/(embed|player|e)\//i.test(path) || host.startsWith("player.")) {
    return {
      source: "embed",
      provider: host,
      videoUrl: url,
      originalUrl: url,
    };
  }

  return {
    source: "url",
    provider: host,
    videoUrl: url,
    originalUrl: url,
  };
}

function getProviderLabel(source, url) {
  if (source === "youtube") return "YouTube";
  if (source === "library" || String(url || "").startsWith("pcloud:") || String(url || "").includes("/api/storage/stream")) {
    return "pCloud Library";
  }
  if (source === "embed") {
    try {
      const h = new URL(url).hostname.replace(/^www\./, "");
      if (h.includes("vimeo")) return "Vimeo";
      if (h.includes("dailymotion")) return "Dailymotion";
      if (h.includes("drive.google")) return "Google Drive";
      if (h.includes("streamable")) return "Streamable";
      return h;
    } catch {
      return "Web Embed";
    }
  }
  return "Direct Video";
}

module.exports = { parseVideoUrl, getProviderLabel };

const API_KEY = process.env.REACT_APP_YOUTUBE_API_KEY;
const BASE = "https://www.googleapis.com/youtube/v3";

async function ytFetch(endpoint, params) {
  const url = new URL(`${BASE}/${endpoint}`);
  url.searchParams.set("key", API_KEY);
  Object.entries(params).forEach(([k, v]) => v != null && url.searchParams.set(k, String(v)));
  const res = await fetch(url.toString());
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `YouTube API error ${res.status}`);
  }
  return res.json();
}

export function parseDuration(iso) {
  if (!iso) return "";
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return "";
  const h = parseInt(m[1] || "0");
  const mn = parseInt(m[2] || "0");
  const s = parseInt(m[3] || "0");
  if (h > 0) return `${h}:${String(mn).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
  return `${mn}:${String(s).padStart(2,"0")}`;
}

export function fmtCount(n) {
  if (!n) return "0";
  const num = parseInt(n);
  if (isNaN(num)) return "0";
  if (num >= 1_000_000_000) return `${(num/1_000_000_000).toFixed(1)}B`;
  if (num >= 1_000_000)     return `${(num/1_000_000).toFixed(1)}M`;
  if (num >= 1_000)         return `${(num/1_000).toFixed(1)}K`;
  return num.toString();
}

export function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff/60000);
  const h = Math.floor(m/60);
  const d = Math.floor(h/24);
  const w = Math.floor(d/7);
  const mo = Math.floor(d/30);
  const y = Math.floor(d/365);
  if (y>0)  return `${y} year${y>1?"s":""} ago`;
  if (mo>0) return `${mo} month${mo>1?"s":""} ago`;
  if (w>0)  return `${w} week${w>1?"s":""} ago`;
  if (d>0)  return `${d} day${d>1?"s":""} ago`;
  if (h>0)  return `${h} hour${h>1?"s":""} ago`;
  if (m>0)  return `${m} minute${m>1?"s":""} ago`;
  return "just now";
}

export function getThumbnail(thumbnails) {
  return thumbnails?.maxres?.url || thumbnails?.standard?.url || thumbnails?.high?.url || thumbnails?.medium?.url || thumbnails?.default?.url || "";
}

const COLORS = ["#e53935","#8e24aa","#1e88e5","#43a047","#fb8c00","#00897b","#6d4c41"];
export function channelColor(id) {
  if (!id) return COLORS[0];
  return COLORS[id.charCodeAt(0) % COLORS.length];
}

export async function fetchPopularVideos(pageToken) {
  return ytFetch("videos", {
    part: "snippet,statistics,contentDetails",
    chart: "mostPopular",
    regionCode: "RU",
    maxResults: 24,
    hl: "ru",
    ...(pageToken ? { pageToken } : {}),
  });
}

export async function searchVideos(query) {
  const searchData = await ytFetch("search", {
    part: "snippet", q: query, type: "video", maxResults: 24,
  });
  const ids = searchData.items.map(i => i.id.videoId).filter(Boolean).join(",");
  if (!ids) return [];
  const details = await ytFetch("videos", { part: "snippet,statistics,contentDetails", id: ids });
  return details.items || [];
}

export async function fetchVideoById(videoId) {
  const data = await ytFetch("videos", { part: "snippet,statistics,contentDetails", id: videoId });
  return data.items?.[0] || null;
}

// Похожие видео — по title видео (самый надёжный способ без relatedToVideoId)
export async function fetchRelatedVideos(videoId, title) {
  try {
    const q = (title || "").split(" ").slice(0, 5).join(" ");
    const searchData = await ytFetch("search", {
      part: "snippet", q, type: "video", maxResults: 20,
    });
    const ids = searchData.items
      .map(i => i.id.videoId)
      .filter(id => id && id !== videoId)
      .join(",");
    if (!ids) return [];
    const details = await ytFetch("videos", { part: "snippet,statistics,contentDetails", id: ids });
    return details.items || [];
  } catch {
    return [];
  }
}

export async function fetchChannel(channelId) {
  const data = await ytFetch("channels", { part: "snippet,statistics", id: channelId });
  return data.items?.[0] || null;
}

export async function fetchComments(videoId, pageToken) {
  return ytFetch("commentThreads", {
    part: "snippet",
    videoId,
    order: "relevance",
    maxResults: 20,
    ...(pageToken ? { pageToken } : {}),
  });
}

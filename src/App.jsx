import { useState, useEffect, useCallback } from "react";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import HomePage from "./pages/HomePage";
import WatchPage from "./pages/WatchPage";
import {
  fetchPopularVideos, searchVideos, fetchVideoById,
  fetchRelatedVideos, parseDuration, fmtCount,
  timeAgo, getThumbnail, channelColor,
} from "./api/youtube";

function toVideo(item) {
  if (!item) return null;
  const { id, snippet, statistics, contentDetails } = item;
  const videoId = typeof id === "string" ? id : id?.videoId;
  if (!videoId) return null;
  const thumb = getThumbnail(snippet?.thumbnails);
  const color = channelColor(snippet?.channelId);
  return {
    id: videoId,
    title: snippet?.title || "",
    channel: snippet?.channelTitle || "",
    channelId: snippet?.channelId || "",
    views: fmtCount(statistics?.viewCount),
    likes: fmtCount(statistics?.likeCount),
    comments: fmtCount(statistics?.commentCount),
    subs: "—",
    ago: timeAgo(snippet?.publishedAt),
    duration: parseDuration(contentDetails?.duration),
    desc: snippet?.description || "",
    thumbnail: thumb,
    bg: thumb ? `url(${thumb}) center/cover no-repeat` : `linear-gradient(135deg,${color}99,${color}33)`,
    label: "",
    lc: color,
  };
}

const NAV_QUERIES = {
  Gaming: "gaming 2024", Automobiles: "car review 2024", Sports: "sports highlights",
  Entertainment: "entertainment", Technology: "technology 2024",
  Music: "music", Blogs: "vlog", News: "world news today",
};

export default function App() {
  const [page,        setPage]        = useState("home");
  const [currentVideo,setCurrentVideo]= useState(null);
  const [videos,      setVideos]      = useState([]);
  const [related,     setRelated]     = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);
  const [search,      setSearch]      = useState("");
  const [activeNav,   setActiveNav]   = useState("Home");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [nextPage,    setNextPage]    = useState(undefined);
  const [loadingMore, setLoadingMore] = useState(false);

  const loadPopular = useCallback(async (pageToken) => {
    try {
      if (!pageToken) setLoading(true); else setLoadingMore(true);
      setError(null);
      const data = await fetchPopularVideos(pageToken);
      const items = (data.items || []).map(toVideo).filter(Boolean);
      if (!pageToken) setVideos(items); else setVideos(prev => [...prev, ...items]);
      setNextPage(data.nextPageToken);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); setLoadingMore(false); }
  }, []);

  useEffect(() => { loadPopular(); }, [loadPopular]);

  const doSearch = useCallback(async (q) => {
    if (!q.trim()) return;
    setLoading(true); setError(null);
    try {
      const items = await searchVideos(q);
      setVideos(items.map(toVideo).filter(Boolean));
      setNextPage(undefined);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  // Открытие видео — сначала показываем что есть, параллельно грузим полные данные + related
  const openVideo = useCallback(async (video) => {
    setCurrentVideo(video);
    setRelated([]);           // сбрасываем related сразу
    setPage("watch");
    window.scrollTo(0, 0);

    try {
      // Грузим полные данные видео и related параллельно
      const [fullRaw, relRaw] = await Promise.all([
        fetchVideoById(video.id),
        fetchRelatedVideos(video.id, video.title),
      ]);
      if (fullRaw) setCurrentVideo(toVideo(fullRaw));
      setRelated(relRaw.map(toVideo).filter(Boolean));
    } catch (e) {
      console.error("openVideo error", e);
    }
  }, []);

  const goHome = useCallback(() => {
    setPage("home"); setCurrentVideo(null);
    setSearch(""); setRelated([]);
  }, []);

  const sidebarWidth = sidebarOpen ? 210 : 72;

  return (
    <div style={{ fontFamily:"'Roboto','Segoe UI',Arial,sans-serif", background:"#fff", minHeight:"100vh", color:"#0f0f0f" }}>
      <Navbar
        onMenuClick={() => setSidebarOpen(o => !o)}
        onLogoClick={() => { goHome(); loadPopular(); }}
        search={search}
        onSearchChange={setSearch}
        onSearchSubmit={() => { setPage("home"); setCurrentVideo(null); doSearch(search); }}
      />
      <Sidebar
        isOpen={sidebarOpen}
        activeNav={activeNav}
        onNavClick={label => {
          setActiveNav(label); setSearch("");
          setPage("home"); setCurrentVideo(null);
          if (label === "Home") loadPopular();
          else doSearch(NAV_QUERIES[label] || label);
        }}
      />
      <main style={{ marginLeft: sidebarWidth, paddingTop: 56, transition: "margin-left .2s ease", minHeight: "calc(100vh - 56px)" }}>
        {page === "home" && (
          <HomePage
            videos={videos} search={search} loading={loading} error={error}
            onVideoClick={openVideo} hasMore={!!nextPage} loadingMore={loadingMore}
            onLoadMore={() => loadPopular(nextPage)}
            onRetry={() => search ? doSearch(search) : loadPopular()}
          />
        )}
        {page === "watch" && currentVideo && (
          <WatchPage video={currentVideo} relatedVideos={related} onVideoClick={openVideo} />
        )}
      </main>
    </div>
  );
}

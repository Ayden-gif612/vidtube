import VideoCard from "../components/VideoCard";

const Spinner = () => (
  <div style={{ display: "flex", justifyContent: "center", padding: "80px 0" }}>
    <div style={{
      width: 48, height: 48, border: "4px solid #f2f2f2",
      borderTop: "4px solid #ff0000", borderRadius: "50%",
      animation: "spin 0.8s linear infinite",
    }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
  </div>
);

const SkeletonCard = () => (
  <div>
    <div style={{ background: "#f2f2f2", borderRadius: 12, aspectRatio: "16/9", animation: "pulse 1.2s ease-in-out infinite alternate" }} />
    <div style={{ padding: "10px 2px 0", display: "flex", gap: 10 }}>
      <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#f2f2f2" }} />
      <div style={{ flex: 1 }}>
        <div style={{ height: 14, background: "#f2f2f2", borderRadius: 4, marginBottom: 8 }} />
        <div style={{ height: 12, background: "#f2f2f2", borderRadius: 4, width: "60%" }} />
      </div>
    </div>
    <style>{`@keyframes pulse { from { opacity:1 } to { opacity:.5 } }`}</style>
  </div>
);

export default function HomePage({ videos, search, loading, error, onVideoClick, hasMore, loadingMore, onLoadMore, onRetry }) {
  if (loading) {
    return (
      <div style={{ padding: "20px 20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px 14px" }}>
          {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: "center", padding: "80px 24px" }}>
        <span className="material-icons" style={{ fontSize: 64, color: "#ddd", display: "block", marginBottom: 16 }}>error_outline</span>
        <p style={{ color: "#606060", marginBottom: 8, fontSize: 16 }}>Ошибка загрузки</p>
        <p style={{ color: "#aaa", fontSize: 13, marginBottom: 24, maxWidth: 480, margin: "0 auto 24px" }}>{error}</p>
        {(error.includes("key") || error.includes("API") || error.includes("quota")) && (
          <div style={{ background: "#fff8f0", border: "1px solid #ffcc80", borderRadius: 12, padding: 20, maxWidth: 480, margin: "0 auto 24px", textAlign: "left", fontSize: 13, color: "#555" }}>
            <strong>🔑 Как получить API ключ:</strong>
            <ol style={{ marginTop: 8, paddingLeft: 18, lineHeight: 2 }}>
              <li>Откройте <strong>console.cloud.google.com</strong></li>
              <li>Включите <strong>YouTube Data API v3</strong></li>
              <li>Создайте API key в разделе Credentials</li>
              <li>В папке проекта создайте файл <code style={{background:"#f5f5f5",padding:"1px 4px",borderRadius:3}}>.env</code></li>
              <li>Вставьте: <code style={{background:"#f5f5f5",padding:"1px 4px",borderRadius:3}}>REACT_APP_YOUTUBE_API_KEY=ваш_ключ</code></li>
              <li>Перезапустите <code style={{background:"#f5f5f5",padding:"1px 4px",borderRadius:3}}>npm start</code></li>
            </ol>
          </div>
        )}
        <button
          onClick={onRetry}
          style={{ background: "#065fd4", color: "#fff", border: "none", borderRadius: 20, padding: "10px 24px", cursor: "pointer", fontSize: 14, fontWeight: 600 }}
        >
          Попробовать снова
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px 20px" }}>
      {search && (
        <p style={{ color: "#606060", marginBottom: 16, fontSize: 15 }}>
          Results for <strong style={{ color: "#030303" }}>"{search}"</strong> — {videos.length} videos
        </p>
      )}

      {videos.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", color: "#aaa", fontSize: 18 }}>
          <span className="material-icons" style={{ fontSize: 64, display: "block", marginBottom: 16, color: "#ddd" }}>search_off</span>
          No videos found
        </div>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px 14px" }}>
            {videos.map(v => <VideoCard key={v.id} video={v} onClick={onVideoClick} />)}
          </div>

          {hasMore && (
            <div style={{ textAlign: "center", marginTop: 40 }}>
              {loadingMore ? (
                <Spinner />
              ) : (
                <button
                  onClick={onLoadMore}
                  style={{ background: "none", border: "1px solid #ccc", borderRadius: 20, padding: "10px 32px", cursor: "pointer", fontSize: 14, fontWeight: 600, color: "#030303" }}
                >
                  Загрузить ещё
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

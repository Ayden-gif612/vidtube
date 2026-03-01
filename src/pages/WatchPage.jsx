import { useState, useEffect } from "react";
import { fetchComments, fetchChannel, fmtCount, timeAgo } from "../api/youtube";

const AVATAR_COLORS = ["#065fd4","#cc3300","#2d8a00","#9b27af","#cc5500","#c08000","#006064"];

function RelatedCard({ video, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onClick={() => onClick(video)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: "flex", gap: 8, cursor: "pointer", padding: "6px 8px",
        borderRadius: 8, background: hov ? "#f9f9f9" : "transparent",
        transition: "background .15s",
      }}
    >
      {/* Thumbnail */}
      <div style={{
        width: 168, minWidth: 168, height: 94, flexShrink: 0,
        background: video.bg, borderRadius: 8,
        overflow: "hidden", position: "relative",
      }}>
        {video.thumbnail && (
          <img src={video.thumbnail} alt={video.title}
            style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }} />
        )}
        {video.duration && (
          <div style={{ position:"absolute", bottom:3, right:4, background:"rgba(0,0,0,.88)", borderRadius:3, padding:"1px 5px", fontSize:11, fontWeight:700, color:"#fff" }}>
            {video.duration}
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ flex:1, minWidth:0, paddingTop:2 }}>
        <div style={{
          fontSize:13, fontWeight:600, color:"#0f0f0f", lineHeight:1.35,
          display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden",
          marginBottom:4,
        }}>
          {video.title}
        </div>
        <div style={{ fontSize:12, color:"#606060" }}>{video.channel}</div>
        <div style={{ fontSize:12, color:"#606060" }}>{video.views} views · {video.ago}</div>
      </div>
    </div>
  );
}

export default function WatchPage({ video, relatedVideos, onVideoClick }) {
  const [liked,       setLiked]       = useState(false);
  const [disliked,    setDisliked]    = useState(false);
  const [saved,       setSaved]       = useState(false);
  const [subscribed,  setSubscribed]  = useState(false);
  const [comment,     setComment]     = useState("");
  const [comments,    setComments]    = useState([]);
  const [commNext,    setCommNext]    = useState(undefined);
  const [commLoading, setCommLoading] = useState(true);
  const [subs,        setSubs]        = useState(video.subs);
  const [descOpen,    setDescOpen]    = useState(false);

  useEffect(() => {
    setComments([]); setCommLoading(true); setDescOpen(false);

    // Реальные комментарии
    fetchComments(video.id)
      .then(data => {
        const items = (data.items || []).map(item => {
          const s = item.snippet.topLevelComment.snippet;
          return {
            id: item.id,
            user: s.authorDisplayName,
            avatar: s.authorProfileImageUrl,
            text: s.textDisplay,
            ago: timeAgo(s.publishedAt),
            likes: s.likeCount || 0,
            replies: item.snippet.totalReplyCount || 0,
          };
        });
        setComments(items);
        setCommNext(data.nextPageToken);
      })
      .catch(() => {
        setComments([
          { id:"1", user:"Viewer1", text:"Great video! Loved every second.", ago:"2 hours ago", likes:45 },
          { id:"2", user:"Viewer2", text:"This is amazing content, keep it up!", ago:"5 hours ago", likes:23 },
          { id:"3", user:"Viewer3", text:"Been waiting for this one!", ago:"1 day ago", likes:12 },
        ]);
      })
      .finally(() => setCommLoading(false));

    // Реальные подписчики канала
    if (video.channelId) {
      fetchChannel(video.channelId)
        .then(ch => { if (ch) setSubs(fmtCount(ch.statistics?.subscriberCount)); })
        .catch(() => {});
    }
  }, [video.id, video.channelId]);

  const loadMoreComments = () => {
    if (!commNext) return;
    fetchComments(video.id, commNext).then(data => {
      const items = (data.items || []).map(item => {
        const s = item.snippet.topLevelComment.snippet;
        return { id:item.id, user:s.authorDisplayName, avatar:s.authorProfileImageUrl, text:s.textDisplay, ago:timeAgo(s.publishedAt), likes:s.likeCount||0, replies:item.snippet.totalReplyCount||0 };
      });
      setComments(prev => [...prev, ...items]);
      setCommNext(data.nextPageToken);
    });
  };

  const sendComment = () => {
    if (!comment.trim()) return;
    setComments(prev => [{ id:Date.now(), user:"You", text:comment, ago:"just now", likes:0 }, ...prev]);
    setComment("");
  };

  return (
    <div style={{ display:"flex", gap:24, padding:"20px 24px", maxWidth:1400 }}>

      {/* ── Левая колонка: плеер + инфо ── */}
      <div style={{ flex:1, minWidth:0 }}>

        {/* Плеер */}
        <div style={{ borderRadius:12, width:"100%", aspectRatio:"16/9", overflow:"hidden", background:"#000" }}>
          <iframe
            key={video.id}
            src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{ width:"100%", height:"100%", border:"none" }}
          />
        </div>

        {/* Название */}
        <h1 style={{ fontSize:20, fontWeight:700, margin:"14px 0 8px", lineHeight:1.3, color:"#0f0f0f" }}>
          {video.title}
        </h1>

        {/* Канал + кнопки */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:10, paddingBottom:12, borderBottom:"1px solid #e5e5e5" }}>
          {/* Канал */}
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:40, height:40, borderRadius:"50%", background:`linear-gradient(135deg,${video.lc}99,${video.lc}44)`, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:16, color:"#fff", flexShrink:0 }}>
              {video.channel[0]}
            </div>
            <div>
              <div style={{ fontWeight:700, fontSize:15 }}>{video.channel}</div>
              <div style={{ fontSize:13, color:"#606060" }}>{subs} subscribers</div>
            </div>
            <button
              onClick={() => setSubscribed(s => !s)}
              style={{ background: subscribed?"#e5e5e5":"#0f0f0f", border:"none", color: subscribed?"#0f0f0f":"#fff", padding:"8px 16px", borderRadius:20, fontWeight:700, fontSize:14, cursor:"pointer", marginLeft:8 }}
            >
              {subscribed ? "Subscribed ✓" : "Subscribe"}
            </button>
          </div>

          {/* Лайки / Share / Save */}
          <div style={{ display:"flex", gap:6 }}>
            <div style={{ display:"flex", background:"#f2f2f2", borderRadius:20, overflow:"hidden" }}>
              <button
                onClick={() => { setLiked(l=>!l); if(disliked) setDisliked(false); }}
                style={{ background: liked?"#0f0f0f":"transparent", color: liked?"#fff":"#0f0f0f", border:"none", padding:"8px 14px", cursor:"pointer", fontSize:13, fontWeight:600, display:"flex", alignItems:"center", gap:6 }}
              >
                <span className="material-icons" style={{ fontSize:18 }}>thumb_up</span>
                {video.likes}
              </button>
              <div style={{ width:1, background:"#ddd" }} />
              <button
                onClick={() => { setDisliked(d=>!d); if(liked) setLiked(false); }}
                style={{ background: disliked?"#0f0f0f":"transparent", color: disliked?"#fff":"#0f0f0f", border:"none", padding:"8px 14px", cursor:"pointer", display:"flex", alignItems:"center" }}
              >
                <span className="material-icons" style={{ fontSize:18 }}>thumb_down</span>
              </button>
            </div>
            <button style={{ background:"#f2f2f2", color:"#0f0f0f", border:"none", borderRadius:20, padding:"8px 14px", cursor:"pointer", fontSize:13, fontWeight:600, display:"flex", alignItems:"center", gap:6 }}>
              <span className="material-icons" style={{ fontSize:18 }}>share</span>Share
            </button>
            <button
              onClick={() => setSaved(s=>!s)}
              style={{ background: saved?"#0f0f0f":"#f2f2f2", color: saved?"#fff":"#0f0f0f", border:"none", borderRadius:20, padding:"8px 14px", cursor:"pointer", fontSize:13, fontWeight:600, display:"flex", alignItems:"center", gap:6 }}
            >
              <span className="material-icons" style={{ fontSize:18 }}>{saved?"bookmark":"bookmark_border"}</span>
              {saved?"Saved":"Save"}
            </button>
          </div>
        </div>

        {/* Description */}
        <div
          style={{ background:"#f2f2f2", borderRadius:12, padding:"12px 16px", margin:"12px 0", fontSize:14, lineHeight:1.6, cursor:"pointer" }}
          onClick={() => setDescOpen(o=>!o)}
        >
          <div style={{ fontWeight:700, marginBottom:4 }}>
            {video.views} views &nbsp;·&nbsp; {video.ago}
          </div>
          <p style={{
            margin:0, color:"#606060",
            display: descOpen ? "block" : "-webkit-box",
            WebkitLineClamp: descOpen ? "unset" : 2,
            WebkitBoxOrient: "vertical", overflow: descOpen ? "visible" : "hidden",
            whiteSpace: "pre-wrap",
          }}>
            {video.desc || "No description."}
          </p>
          <span style={{ fontSize:13, fontWeight:700, color:"#030303", marginTop:6, display:"inline-block" }}>
            {descOpen ? "Show less" : "...more"}
          </span>
        </div>

        {/* Comments */}
        <div style={{ marginTop:24 }}>
          <h3 style={{ fontSize:16, fontWeight:700, marginBottom:16 }}>
            {video.comments ? `${video.comments} Comments` : "Comments"}
          </h3>

          {/* Input */}
          <div style={{ display:"flex", gap:12, marginBottom:24 }}>
            <div style={{ width:36, height:36, borderRadius:"50%", background:"#065fd4", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:700, flexShrink:0 }}>V</div>
            <div style={{ flex:1 }}>
              <input
                value={comment}
                onChange={e => setComment(e.target.value)}
                onKeyDown={e => e.key==="Enter" && sendComment()}
                placeholder="Add a comment..."
                style={{ width:"100%", border:"none", borderBottom:"1px solid #ccc", fontSize:14, padding:"8px 0", outline:"none", background:"none", color:"#030303" }}
              />
              {comment && (
                <div style={{ display:"flex", justifyContent:"flex-end", gap:8, marginTop:8 }}>
                  <button onClick={() => setComment("")} style={{ background:"none", border:"none", color:"#606060", cursor:"pointer", padding:"6px 14px", borderRadius:20, fontWeight:600 }}>Cancel</button>
                  <button onClick={sendComment} style={{ background:"#065fd4", border:"none", color:"#fff", cursor:"pointer", padding:"6px 16px", borderRadius:20, fontWeight:700 }}>Comment</button>
                </div>
              )}
            </div>
          </div>

          {commLoading ? (
            <div style={{ color:"#aaa", fontSize:14, padding:"20px 0" }}>Loading comments...</div>
          ) : (
            comments.map((c, i) => (
              <div key={c.id||i} style={{ display:"flex", gap:12, marginBottom:20 }}>
                {c.avatar ? (
                  <img src={c.avatar} alt={c.user}
                    style={{ width:36, height:36, borderRadius:"50%", objectFit:"cover", flexShrink:0 }}
                    onError={e => { e.target.style.display="none"; }} />
                ) : (
                  <div style={{ width:36, height:36, borderRadius:"50%", background:AVATAR_COLORS[i%AVATAR_COLORS.length], display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:700, fontSize:13, flexShrink:0 }}>
                    {(c.user||"?")[0]}
                  </div>
                )}
                <div>
                  <div style={{ fontSize:13, fontWeight:700 }}>
                    {c.user} <span style={{ color:"#606060", fontWeight:400 }}>{c.ago}</span>
                  </div>
                  <div style={{ fontSize:14, marginTop:4, lineHeight:1.5, color:"#0f0f0f" }}
                    dangerouslySetInnerHTML={{ __html: c.text }} />
                  <div style={{ display:"flex", gap:8, marginTop:8, alignItems:"center" }}>
                    <button style={{ background:"none", border:"none", color:"#606060", cursor:"pointer", display:"flex", alignItems:"center", gap:4, fontSize:13 }}>
                      <span className="material-icons" style={{ fontSize:16 }}>thumb_up</span>
                      {c.likes > 0 ? c.likes : ""}
                    </button>
                    <button style={{ background:"none", border:"none", color:"#606060", cursor:"pointer", display:"flex", alignItems:"center" }}>
                      <span className="material-icons" style={{ fontSize:16 }}>thumb_down</span>
                    </button>
                    <button style={{ background:"none", border:"none", color:"#606060", cursor:"pointer", fontSize:13, fontWeight:600 }}>Reply</button>
                    {c.replies > 0 && (
                      <span style={{ fontSize:13, color:"#065fd4", fontWeight:600 }}>▼ {c.replies} replies</span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}

          {commNext && (
            <button
              onClick={loadMoreComments}
              style={{ background:"none", border:"1px solid #ccc", borderRadius:20, padding:"8px 24px", cursor:"pointer", fontSize:13, fontWeight:600, color:"#030303", marginTop:8 }}
            >
              Load more comments
            </button>
          )}
        </div>
      </div>

      {/* ── Правая колонка: рекомендации ── */}
      <aside style={{ width:402, flexShrink:0 }}>
        <div style={{ fontWeight:700, fontSize:15, marginBottom:12, color:"#0f0f0f" }}>Up next</div>

        {relatedVideos.length === 0 ? (
          /* Скелетон пока грузится */
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {Array.from({length:8}).map((_,i) => (
              <div key={i} style={{ display:"flex", gap:8, padding:"6px 8px" }}>
                <div style={{ width:168, height:94, borderRadius:8, background:"#f2f2f2", animation:"pulse 1.2s ease-in-out infinite alternate", flexShrink:0 }} />
                <div style={{ flex:1 }}>
                  <div style={{ height:13, background:"#f2f2f2", borderRadius:4, marginBottom:8, animation:"pulse 1.2s ease-in-out infinite alternate" }} />
                  <div style={{ height:12, background:"#f2f2f2", borderRadius:4, width:"70%", animation:"pulse 1.2s ease-in-out infinite alternate" }} />
                </div>
              </div>
            ))}
            <style>{`@keyframes pulse { from{opacity:1} to{opacity:.4} }`}</style>
          </div>
        ) : (
          <div style={{ display:"flex", flexDirection:"column", gap:2 }}>
            {relatedVideos.map(v => (
              <RelatedCard key={v.id} video={v} onClick={onVideoClick} />
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}

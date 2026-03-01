import { useState } from "react";

export default function VideoCard({ video, onClick }) {
  const [hov, setHov] = useState(false);

  return (
    <div
      onClick={() => onClick(video)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ cursor:"pointer", transition:"transform .2s", transform: hov?"translateY(-3px)":"none" }}
    >
      {/* Thumbnail */}
      <div style={{
        borderRadius:12, aspectRatio:"16/9", overflow:"hidden", position:"relative",
        background: video.thumbnail ? "#000" : video.bg,
        boxShadow: hov?"0 6px 20px rgba(0,0,0,.18)":"0 1px 4px rgba(0,0,0,.08)",
        transition:"box-shadow .2s",
      }}>
        {video.thumbnail ? (
          <img
            src={video.thumbnail}
            alt={video.title}
            style={{ width:"100%", height:"100%", objectFit:"cover", display:"block", transition:"opacity .2s", opacity: hov?0.9:1 }}
          />
        ) : (
          <div style={{ width:"100%", height:"100%", background:video.bg, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <span style={{ fontSize:17, fontWeight:900, color:video.lc, textAlign:"center", padding:"0 10px", textShadow:"0 2px 10px rgba(0,0,0,.85)" }}>
              {video.label}
            </span>
          </div>
        )}
        {video.duration && (
          <div style={{ position:"absolute", bottom:7, right:8, background:"rgba(0,0,0,.88)", borderRadius:4, padding:"2px 6px", fontSize:12, fontWeight:700, color:"#fff" }}>
            {video.duration}
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ padding:"10px 2px 0", display:"flex", gap:10 }}>
        <div style={{ width:36, height:36, borderRadius:"50%", background:`linear-gradient(135deg,${video.lc}99,${video.lc}44)`, border:`2px solid ${video.lc}55`, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:14, color:"#fff", flexShrink:0, textShadow:"0 1px 3px #0008" }}>
          {video.channel[0]}
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:14, fontWeight:600, color:"#0f0f0f", lineHeight:1.35, display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" }}>
            {video.title}
          </div>
          <div style={{ fontSize:13, color:"#606060", marginTop:3 }}>{video.channel}</div>
          <div style={{ fontSize:12, color:"#606060" }}>{video.views} views · {video.ago}</div>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";

export default function VideoCardCompact({ video, onClick }) {
  const [hov, setHov] = useState(false);

  return (
    <div
      onClick={() => onClick(video)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ display: "flex", gap: 8, cursor: "pointer", padding: "6px 8px", borderRadius: 8, background: hov ? "#f9f9f9" : "transparent", transition: "background .15s" }}
    >
      <div style={{ width: 128, flexShrink: 0, background: video.bg, borderRadius: 8, aspectRatio: "16/9", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
        {video.label && (
          <span style={{ fontSize: 11, fontWeight: 900, color: video.lc, textAlign: "center", padding: "0 6px", textShadow: "0 1px 4px #000", lineHeight: 1.2, letterSpacing: .5 }}>
            {video.label}
          </span>
        )}
        {video.duration && (
          <div style={{ position: "absolute", bottom: 3, right: 4, background: "rgba(0,0,0,.88)", borderRadius: 3, padding: "1px 5px", fontSize: 10, fontWeight: 700, color: "#fff" }}>
            {video.duration}
          </div>
        )}
      </div>

      <div style={{ flex: 1, minWidth: 0, paddingTop: 2 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#0f0f0f", lineHeight: 1.35, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {video.title}
        </div>
        <div style={{ fontSize: 12, color: "#606060", marginTop: 4 }}>{video.channel}</div>
        <div style={{ fontSize: 12, color: "#606060" }}>{video.views} Views · {video.ago}</div>
      </div>
    </div>
  );
}

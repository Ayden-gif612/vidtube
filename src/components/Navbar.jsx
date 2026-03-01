import { useState } from "react";

export default function Navbar({ onMenuClick, onLogoClick, search, onSearchChange, onSearchSubmit }) {
  const [focused, setFocused] = useState(false);

  return (
    <header style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 300,
      height: 56, background: "#fff", borderBottom: "1px solid #e5e5e5",
      display: "flex", alignItems: "center", padding: "0 16px", gap: 8,
    }}>

      
      <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
        <button
          onClick={onMenuClick}
          style={{ background: "none", border: "none", cursor: "pointer", width: 40, height: 40, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "#030303" }}
          onMouseEnter={e => e.currentTarget.style.background = "#f2f2f2"}
          onMouseLeave={e => e.currentTarget.style.background = "none"}
        >
          <span className="material-icons" style={{ fontSize: 24 }}>menu</span>
        </button>

        <button
          onClick={onLogoClick}
          style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, padding: "0 6px 0 2px" }}
        >
        
          <div style={{
            width: 34, height: 34, borderRadius: "50%",
            background: "#ff0000",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}>
            <svg width="14" height="16" viewBox="0 0 14 16" fill="none">
              <polygon points="2,1 13,8 2,15" fill="white" />
            </svg>
          </div>
          <span style={{ fontSize: 20, fontWeight: 700, color: "#030303", letterSpacing: "-.5px" }}>
            VidTube
          </span>
        </button>
      </div>

    
      <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <div style={{ display: "flex", maxWidth: 530, width: "100%" }}>
          <input
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={e => e.key === "Enter" && onSearchSubmit()}
            placeholder="Search"
            style={{
              flex: 1, height: 40, background: "#fff",
              border: `1px solid ${focused ? "#1c62b9" : "#ccc"}`,
              borderRight: "none", borderRadius: "20px 0 0 20px",
              padding: "0 16px", fontSize: 16, color: "#030303",
              outline: "none", transition: "border-color .2s",
            }}
          />
          <button
            onClick={onSearchSubmit}
            style={{
              height: 40, width: 64, background: "#f8f8f8",
              border: "1px solid #ccc", borderLeft: "none",
              borderRadius: "0 20px 20px 0", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", color: "#606060",
            }}
          >
            <span className="material-icons" style={{ fontSize: 22 }}>search</span>
          </button>
        </div>
      </div>

      
      <div style={{ display: "flex", alignItems: "center", gap: 2, flexShrink: 0 }}>
        {["videocam", "apps", "notifications"].map(icon => (
          <button
            key={icon}
            style={{ background: "none", border: "none", cursor: "pointer", width: 40, height: 40, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "#030303" }}
            onMouseEnter={e => e.currentTarget.style.background = "#f2f2f2"}
            onMouseLeave={e => e.currentTarget.style.background = "none"}
          >
            <span className="material-icons" style={{ fontSize: 24 }}>{icon}</span>
          </button>
        ))}
        <div style={{
          width: 32, height: 32, borderRadius: "50%", background: "#065fd4",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer", marginLeft: 4,
        }}>
          V
        </div>
      </div>
    </header>
  );
}

import { NAV_LINKS, SUBSCRIBED } from "../data/static";

export default function Sidebar({ isOpen, activeNav, onNavClick }) {
  const width = isOpen ? 210 : 72;

  return (
    <aside style={{
      position: "fixed", top: 56, left: 0, bottom: 0,
      width, background: "#fff",
      overflowY: "auto", overflowX: "hidden",
      transition: "width .2s ease", zIndex: 200,
      paddingTop: 8, borderRight: "1px solid #f2f2f2",
    }}>
      {NAV_LINKS.map(item => {
        const active = activeNav === item.label;
        return (
          <button
            key={item.label}
            onClick={() => onNavClick(item.label)}
            style={{
              display: "flex", alignItems: "center", gap: 16,
              width: "calc(100% - 12px)", margin: "1px 6px",
              background: active ? "#f2f2f2" : "none",
              border: "none", cursor: "pointer",
              padding: isOpen ? "10px 14px" : "14px 0",
              justifyContent: isOpen ? "flex-start" : "center",
              borderRadius: 10, transition: "background .15s",
            }}
            onMouseEnter={e => { if (!active) e.currentTarget.style.background = "#f9f9f9"; }}
            onMouseLeave={e => { e.currentTarget.style.background = active ? "#f2f2f2" : "none"; }}
          >
            <span className="material-icons" style={{ fontSize: 22, color: active ? "#ff0000" : "#606060", flexShrink: 0 }}>
              {item.icon}
            </span>
            {isOpen && (
              <span style={{ fontSize: 14, fontWeight: active ? 700 : 400, color: active ? "#ff0000" : "#0f0f0f", whiteSpace: "nowrap" }}>
                {item.label}
              </span>
            )}
          </button>
        );
      })}

      {isOpen && (
        <>
          <div style={{ height: 1, background: "#e5e5e5", margin: "12px 16px" }} />
          <div style={{ padding: "4px 20px 8px", fontSize: 11, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: "#909090" }}>
            Subscribed
          </div>
          {SUBSCRIBED.map((s, i) => (
            <button
              key={i}
              style={{ display: "flex", alignItems: "center", gap: 12, width: "calc(100% - 12px)", margin: "1px 6px", background: "none", border: "none", cursor: "pointer", padding: "8px 14px", borderRadius: 10, transition: "background .15s" }}
              onMouseEnter={e => e.currentTarget.style.background = "#f2f2f2"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
            >
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: s.color, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 12, flexShrink: 0 }}>
                {s.name[0]}
              </div>
              <span style={{ fontSize: 14, color: "#0f0f0f", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {s.name}
              </span>
            </button>
          ))}
        </>
      )}
    </aside>
  );
}

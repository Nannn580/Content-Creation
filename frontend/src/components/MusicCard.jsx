import { useEffect, useRef } from "react";

function MusicBars() {
  return (
    <div style={{ display:"flex", gap:2, alignItems:"flex-end", height:20 }}>
      {[8,14,6,12,5].map((h, i) => (
        <div key={i} style={{
          width: 3, height: h, borderRadius: 2,
          background: "white", opacity: 0.9,
          animation: `barAnim ${0.6 + i * 0.1}s ease-in-out infinite alternate`,
          animationDelay: `${i * 0.1}s`
        }}/>
      ))}
      <style>{`@keyframes barAnim{from{height:4px}to{height:16px}}`}</style>
    </div>
  );
}

export default function MusicCard({ music }) {
  if (!music) return null;
  return (
    <div style={{
      border: "1.5px solid #378ADD", borderRadius: 10,
      padding: "10px 14px", display: "flex", alignItems: "center",
      gap: 12, background: "#E6F1FB", marginTop: 12
    }}>
      <div style={{
        width: 44, height: 44, borderRadius: 8, background: "#185FA5",
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
      }}>
        <MusicBars />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 500, fontSize: 14, color: "#0C447C",
                      whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
          {music.title}
        </div>
        <div style={{ fontSize: 12, color: "#185FA5", marginTop: 2 }}>
          {music.artist} {music.release_date ? `· ${music.release_date.split("-")[0]}` : ""}
        </div>
      </div>
      <span style={{
        fontSize: 11, padding: "3px 10px", borderRadius: 10, flexShrink: 0,
        background: "#185FA5", color: "white", fontWeight: 500
      }}>
        Recognized
      </span>
    </div>
  );
}

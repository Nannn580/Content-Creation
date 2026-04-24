export default function TTSControls({ speaking, paused, onPlay, onPause, onResume, onStop }) {
  const btn = (onClick, title, children, accent = false) => (
    <button onClick={onClick} title={title} style={{
      width: 32, height: 32, borderRadius: 8, border: "0.5px solid #ddd",
      background: accent ? "#185FA5" : "white",
      color: accent ? "white" : "#555",
      cursor: "pointer", display: "flex", alignItems: "center",
      justifyContent: "center", flexShrink: 0, fontSize: 13
    }}>
      {children}
    </button>
  );

  if (!speaking && !paused) {
    return btn(onPlay, "Read aloud",
      <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
        <path d="M3 2L11 6.5L3 11V2Z" fill="#185FA5"/>
      </svg>
    );
  }

  return (
    <div style={{ display: "flex", gap: 6 }}>
      {speaking && !paused && btn(onPause, "Pause",
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <rect x="3" y="2" width="2.5" height="9" rx="1" fill="#185FA5"/>
          <rect x="7.5" y="2" width="2.5" height="9" rx="1" fill="#185FA5"/>
        </svg>
      )}
      {paused && btn(onResume, "Resume",
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <path d="M3 2L11 6.5L3 11V2Z" fill="#185FA5"/>
        </svg>
      )}
      {btn(onStop, "Stop",
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <rect x="2.5" y="2.5" width="8" height="8" rx="1.5" fill="#E24B4A"/>
        </svg>
      )}
    </div>
  );
}

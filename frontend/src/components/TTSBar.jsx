export default function TTSBar({ speaking, paused, onPlay, onPause, onResume, onStop }) {
  const btn = (label, onClick, color="#185FA5", bg="#E6F1FB", border="#b5d4f4") => (
    <button onClick={onClick} style={{
      padding:"6px 14px", borderRadius:8, fontSize:12, fontWeight:500,
      border:`0.5px solid ${border}`, background:bg, color, cursor:"pointer"
    }}>{label}</button>
  );

  if (!speaking) return (
    <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:10 }}>
      {btn("▶ Read aloud", onPlay)}
    </div>
  );

  return (
    <div style={{
      display:"flex", alignItems:"center", gap:8, marginTop:10,
      padding:"8px 12px", background:"#E6F1FB",
      border:"0.5px solid #b5d4f4", borderRadius:10
    }}>
      <span style={{ fontSize:12, color:"#185FA5", fontWeight:500 }}>
        {paused ? "Paused" : "Reading aloud..."}
      </span>
      <div style={{ display:"flex", gap:4, alignItems:"flex-end", marginRight:4 }}>
        {[5,10,7,13,6].map((h,i) => (
          <div key={i} style={{
            width:3, height:paused?4:h, borderRadius:2, background:"#378ADD",
            transition:"height 0.3s",
            animation: paused ? "none" : `barAnim ${0.5+i*0.1}s ease-in-out infinite alternate`,
          }}/>
        ))}
        <style>{`@keyframes barAnim{from{height:3px}to{height:14px}}`}</style>
      </div>
      {paused
        ? btn("▶ Resume", onResume)
        : btn("⏸ Pause",  onPause)
      }
      {btn("⏹ Stop", onStop, "#A32D2D", "#FCEBEB", "#F09595")}
    </div>
  );
}

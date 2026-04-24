export default function ExportButton({ content, query }) {
  if (!content) return null;

  const exportJSON = () => {
    const data = JSON.stringify({ query, ...content }, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `${query.slice(0, 30).replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportText = () => {
    const lines = [
      `Topic: ${query}`,
      `\nOVERVIEW\n${content.overview}`,
      `\nSTEPS`,
      ...(content.steps || []).map(s => `${s.step}. ${s.title}\n   ${s.description}`),
      `\nKEY CONCEPTS\n${(content.key_concepts || []).join(", ")}`,
      `\nSUMMARY\n${content.summary}`,
    ].join("\n");
    const blob = new Blob([lines], { type: "text/plain" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `${query.slice(0, 30).replace(/\s+/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyText = () => {
    const lines = [
      `📌 ${query}`,
      `\n${content.overview}`,
      `\nSteps:`,
      ...(content.steps || []).map(s => `${s.step}. ${s.title} — ${s.description}`),
      `\nKey Concepts: ${(content.key_concepts || []).join(", ")}`,
      `\n${content.summary}`,
    ].join("\n");
    navigator.clipboard.writeText(lines);
  };

  const btnStyle = {
    padding:"5px 12px", borderRadius:8, border:"0.5px solid #ddd",
    background:"white", fontSize:12, cursor:"pointer",
    color:"#555", display:"flex", alignItems:"center", gap:5
  };

  return (
    <div style={{ display:"flex", gap:8, marginBottom:14, flexWrap:"wrap" }}>
      <button style={btnStyle} onClick={exportJSON}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M6 8V2M3 5l3 3 3-3M2 10h8" stroke="#555" strokeWidth="1.2"
            strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Export JSON
      </button>
      <button style={btnStyle} onClick={exportText}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M6 8V2M3 5l3 3 3-3M2 10h8" stroke="#555" strokeWidth="1.2"
            strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Export TXT
      </button>
      <button style={btnStyle} onClick={copyText}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <rect x="4" y="1" width="7" height="8" rx="1.5" stroke="#555" strokeWidth="1.2"/>
          <rect x="1" y="3" width="7" height="8" rx="1.5" stroke="#555" strokeWidth="1.2"
            fill="white"/>
        </svg>
        Copy
      </button>
    </div>
  );
}

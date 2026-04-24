import { useState } from "react";
import useExports from "../hooks/useExports";

const FORMATS = [
  { key: "json", label: "JSON",  icon: "{}",  desc: "Raw data file",       bg: "#EEEDFE", color: "#534AB7" },
  { key: "txt",  label: "TXT",   icon: "T",   desc: "Plain text file",     bg: "#EAF3DE", color: "#3B6D11" },
  { key: "csv",  label: "CSV",   icon: "≡",   desc: "Steps as spreadsheet",bg: "#E1F5EE", color: "#0F6E56" },
  { key: "docx", label: "DOCX",  icon: "W",   desc: "Word document",       bg: "#E6F1FB", color: "#185FA5" },
];

export default function ExportMenu({ content, query }) {
  const [open,    setOpen]    = useState(false);
  const [loading, setLoading] = useState(null);
  const { exportJSON, exportTXT, exportCSV, exportDOCX } = useExports();

  if (!content) return null;

  const handle = async (key) => {
    setLoading(key); setOpen(false);
    try {
      if (key === "json") exportJSON(content, query);
      if (key === "txt")  exportTXT(content, query);
      if (key === "csv")  exportCSV(content, query);
      if (key === "docx") await exportDOCX(content, query);
    } catch (e) { alert("Export failed: " + e.message); }
    setLoading(null);
  };

  return (
    <div style={{ position: "relative" }}>
      <button onClick={() => setOpen(o => !o)} style={{
        display:"flex", alignItems:"center", gap:6, padding:"6px 12px",
        borderRadius:8, border:"0.5px solid #ddd", background:"white",
        fontSize:12, color:"#555", cursor:"pointer", fontWeight:500
      }}>
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <path d="M6.5 1v8M3.5 6.5L6.5 9l3-2.5" stroke="#555" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M1.5 10.5h10" stroke="#555" strokeWidth="1.3" strokeLinecap="round"/>
        </svg>
        {loading ? `Exporting ${loading.toUpperCase()}...` : "Export"}
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M2 3.5L5 6.5L8 3.5" stroke="#888" strokeWidth="1.2" strokeLinecap="round"/>
        </svg>
      </button>

      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position:"fixed", inset:0, zIndex:9 }}/>
          <div style={{
            position:"absolute", top:"110%", right:0, zIndex:10,
            background:"white", border:"0.5px solid #eee",
            borderRadius:10, padding:6, minWidth:190,
            boxShadow:"0 4px 16px rgba(0,0,0,0.08)"
          }}>
            {FORMATS.map(f => (
              <div key={f.key} onClick={() => handle(f.key)}
                style={{ display:"flex", alignItems:"center", gap:10,
                         padding:"8px 12px", borderRadius:7, cursor:"pointer" }}
                onMouseEnter={e => e.currentTarget.style.background = "#f5f5f5"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                <div style={{ width:28, height:28, borderRadius:6, flexShrink:0,
                              background:f.bg, color:f.color,
                              display:"flex", alignItems:"center",
                              justifyContent:"center", fontSize:11, fontWeight:700 }}>
                  {f.icon}
                </div>
                <div>
                  <div style={{ fontSize:13, fontWeight:500, color:"#333" }}>{f.label}</div>
                  <div style={{ fontSize:11, color:"#aaa" }}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

import { LANGUAGES } from "../hooks/useLanguage";

export default function LanguageSelector({ lang, onChange }) {
  return (
    <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
      <span style={{
        position: "absolute", left: 10, fontSize: 12,
        fontWeight: 600, color: "#185FA5", pointerEvents: "none", zIndex: 1
      }}>
        {lang.flag}
      </span>
      <select
        value={lang.code}
        onChange={e => onChange(e.target.value)}
        style={{
          paddingLeft: 34, paddingRight: 28, height: 34,
          border: "0.5px solid #b5d4f4", borderRadius: 8,
          background: "white", fontSize: 13, color: "#333",
          cursor: "pointer", appearance: "none", outline: "none",
          minWidth: 130
        }}
      >
        {LANGUAGES.map(l => (
          <option key={l.code} value={l.code}>{l.label}</option>
        ))}
      </select>
      <svg style={{ position:"absolute", right:8, pointerEvents:"none" }}
        width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path d="M2 4L6 8L10 4" stroke="#888" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
    </div>
  );
}

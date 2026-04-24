import { useState, useEffect } from "react";
import API from "./services/api";
import Login            from "./pages/Login";
import FlowChart        from "./components/FlowChart";
import MusicCard        from "./components/MusicCard";
import TTSControls      from "./components/TTSControls";
import LanguageSelector from "./components/LanguageSelector";
import useVoiceInput        from "./hooks/useVoiceInput";
import useMusicRecognition  from "./hooks/useMusicRecognition";
import useTextToSpeech      from "./hooks/useTextToSpeech";
import useLanguage          from "./hooks/useLanguage";
import usePDFExport         from "./hooks/usePDFExport";

const card = {
  background:"white", border:"0.5px solid #eee",
  borderRadius:10, marginBottom:12, overflow:"hidden"
};
const head = {
  padding:"8px 14px", background:"#fafafa",
  borderBottom:"0.5px solid #eee", fontSize:12,
  fontWeight:500, color:"#555",
  display:"flex", alignItems:"center", justifyContent:"space-between"
};
const body = { padding:"12px 14px", fontSize:13, lineHeight:1.7 };

function SectionHead({ label, icon, children }) {
  return (
    <div style={head}>
      <span style={{ display:"flex", alignItems:"center", gap:6 }}>
        {icon} {label}
      </span>
      {children}
    </div>
  );
}

export default function App() {
  const [authed,   setAuthed]   = useState(!!localStorage.getItem("access"));
  const [query,    setQuery]    = useState("");
  const [content,  setContent]  = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [history,  setHistory]  = useState([]);
  const [music,    setMusic]    = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [error,    setError]    = useState("");
  const [curQuery, setCurQuery] = useState("");

  const { lang, changeLang, LANGUAGES }       = useLanguage();
  const { speaking, paused, speak, pause,
          resume, stop, buildSpeakText }       = useTextToSpeech();
  const { exportPDF }                          = usePDFExport();
  const { listening, startListening }          = useVoiceInput(setQuery);
  const { recognizing, startRecognition }      = useMusicRecognition(setMusic);

  useEffect(() => { if (authed) loadHistory(); }, [authed, content]);

  const loadHistory = async () => {
    try { const r = await API.get("/api/history/"); setHistory(r.data); } catch {}
  };

  const loadPastContent = async (topic) => {
    setActiveId(topic.id); setQuery(topic.title);
    try {
      const r = await API.get(`/api/history/${topic.id}/`);
      setContent(r.data); setCurQuery(topic.title);
    } catch {}
  };

  const startNewChart = () => {
    setActiveId(null);
    setContent(null);
    setQuery("");
    setCurQuery("");
    setError("");
  };

  const handleGenerate = async () => {
    if (!query.trim()) return;
    setLoading(true); setError(""); setContent(null); stop();
    try {
      const r = await API.post("/api/generate/", { query, lang: lang.code });
      setContent(r.data); setCurQuery(query); setActiveId(null);
    } catch (err) {
      setError(err.response?.data?.error || "Generation failed. Is Ollama running?");
    }
    setLoading(false);
  };

  const handleLogout = () => {
    stop(); localStorage.clear();
    setAuthed(false); setContent(null); setHistory([]);
  };

  if (!authed) return <Login onLogin={() => setAuthed(true)} />;
  const username = localStorage.getItem("username") || "User";

  return (
    <div style={{ display:"flex", height:"100vh", fontFamily:"sans-serif",
                  background:"#f5f5f5", overflow:"hidden" }}>

      {/* ──────────────── Sidebar ──────────────── */}
      <aside style={{ width:240, background:"white", borderRight:"0.5px solid #eee",
                      display:"flex", flexDirection:"column", flexShrink:0 }}>
        <div style={{ padding:"16px 14px 10px", borderBottom:"0.5px solid #eee" }}>
          <div style={{ fontSize:13, fontWeight:500 }}>AI Content Generator</div>
          <div style={{ fontSize:11, color:"#aaa", marginTop:2 }}>Hi, {username}</div>
        </div>
        <div style={{ flex:1, overflowY:"auto", padding:"8px 0" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
                        padding:"4px 14px 6px" }}>
            <div style={{ fontSize:11, fontWeight:500, color:"#aaa",
                          textTransform:"uppercase", letterSpacing:0.5 }}>
              Recent charts
            </div>
            <button onClick={startNewChart} style={{
              fontSize:11, color:"#185FA5", border:"none", background:"transparent",
              cursor:"pointer", padding:4, borderRadius:6
            }}>
              + New chart
            </button>
          </div>
          {history.length === 0 && (
            <div style={{ fontSize:12, color:"#ccc", padding:"8px 14px" }}>No history yet</div>
          )}
          {history.map(h => (
            <div key={h.id} onClick={() => loadPastContent(h)} style={{
              padding:"8px 14px", cursor:"pointer", fontSize:13,
              background: activeId === h.id ? "#E6F1FB" : "transparent",
              color:      activeId === h.id ? "#185FA5" : "#555",
              borderLeft: activeId === h.id ? "2px solid #378ADD" : "2px solid transparent"
            }}>
              <div style={{ whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                {h.title}
              </div>
              <div style={{ fontSize:11, color:"#bbb", marginTop:2, display:"flex", gap:6 }}>
                <span>{new Date(h.created_at).toLocaleDateString()}</span>
                {h.lang && h.lang !== "en" && (
                  <span style={{ background:"#EEEDFE", color:"#534AB7",
                                 padding:"0 5px", borderRadius:4, fontSize:10 }}>
                    {h.lang.toUpperCase()}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
        <div style={{ padding:"10px 14px", borderTop:"0.5px solid #eee" }}>
          <button onClick={handleLogout} style={{
            width:"100%", padding:7, borderRadius:8, border:"0.5px solid #eee",
            background:"white", fontSize:12, color:"#888", cursor:"pointer"
          }}>Sign out</button>
        </div>
      </aside>

      {/* ──────────────── Main ──────────────── */}
      <main style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>

        {/* Topbar */}
        <div style={{ padding:"10px 20px", background:"white",
                      borderBottom:"0.5px solid #eee",
                      display:"flex", alignItems:"center", justifyContent:"space-between", gap:12 }}>
          <div style={{ fontSize:14, fontWeight:500 }}>Generate Content</div>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>

            {/* Language selector */}
            <LanguageSelector lang={lang} onChange={changeLang} />

            {/* PDF Export */}
            {content && (
              <button onClick={() => exportPDF(content, curQuery, lang.label)}
                title="Export as PDF" style={{
                  display:"flex", alignItems:"center", gap:6, padding:"6px 12px",
                  borderRadius:8, border:"0.5px solid #ddd", background:"white",
                  fontSize:12, color:"#555", cursor:"pointer", fontWeight:500
                }}>
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                  <rect x="2" y="1" width="9" height="11" rx="2" stroke="#E24B4A" strokeWidth="1.2"/>
                  <line x1="4" y1="4.5" x2="9" y2="4.5" stroke="#E24B4A" strokeWidth="1"/>
                  <line x1="4" y1="6.5" x2="9" y2="6.5" stroke="#E24B4A" strokeWidth="1"/>
                  <line x1="4" y1="8.5" x2="7" y2="8.5" stroke="#E24B4A" strokeWidth="1"/>
                </svg>
                Export PDF
              </button>
            )}

            <span style={{ fontSize:11, padding:"2px 10px", borderRadius:10,
                           background:"#EAF3DE", color:"#3B6D11" }}>
              Ollama · Mistral
            </span>
          </div>
        </div>

        {/* Content area */}
        <div style={{ flex:1, overflowY:"auto", padding:"20px 24px" }}>

          {!content && !loading && (
            <div style={{ textAlign:"center", marginTop:60, color:"#bbb" }}>
              <div style={{ fontSize:40, marginBottom:12 }}>✦</div>
              <div style={{ fontSize:15, fontWeight:500, color:"#aaa" }}>
                Ask anything to generate structured content
              </div>
              <div style={{ fontSize:13, marginTop:6 }}>
                Try: "Explain machine learning" or "What is React.js?"
              </div>
              <div style={{ fontSize:12, marginTop:8, color:"#ccc" }}>
                Select a language above to get content in your language
              </div>
            </div>
          )}

          {loading && (
            <div style={{ textAlign:"center", marginTop:80 }}>
              <div style={{ fontSize:13, color:"#888", marginBottom:8 }}>
                Generating content in {lang.label}...
              </div>
              <div style={{ display:"flex", justifyContent:"center", gap:6 }}>
                {[0,1,2].map(i => (
                  <div key={i} style={{
                    width:8, height:8, borderRadius:"50%", background:"#185FA5",
                    animation:`bounce 1s ease-in-out ${i*0.2}s infinite alternate`
                  }}/>
                ))}
              </div>
              <style>{`@keyframes bounce{from{opacity:.3;transform:translateY(0)}to{opacity:1;transform:translateY(-6px)}}`}</style>
            </div>
          )}

          {error && (
            <div style={{ background:"#FCEBEB", border:"0.5px solid #F09595",
                          borderRadius:10, padding:"10px 14px", fontSize:13, color:"#A32D2D" }}>
              {error}
            </div>
          )}

          {content && !loading && (
            <>
              {/* Overview */}
              <div style={card}>
                <SectionHead label="Overview" icon={
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <rect x="1" y="1" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="1"/>
                    <line x1="3" y1="4"   x2="9" y2="4"   stroke="currentColor" strokeWidth="1"/>
                    <line x1="3" y1="6.5" x2="9" y2="6.5" stroke="currentColor" strokeWidth="1"/>
                    <line x1="3" y1="9"   x2="7" y2="9"   stroke="currentColor" strokeWidth="1"/>
                  </svg>
                }>
                  {/* TTS controls on overview */}
                  <TTSControls
                    speaking={speaking} paused={paused}
                    onPlay={()  => speak(buildSpeakText(content), lang.speechCode)}
                    onPause={pause} onResume={resume} onStop={stop}
                  />
                </SectionHead>
                <div style={body}>{content.overview}</div>
              </div>

              {/* Learning Objectives */}
              {content.learning_objectives?.length > 0 && (
                <div style={card}>
                  <SectionHead label="Learning Objectives" icon={
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M6 1L2 3v4c0 3 4 4 4 4s4-1 4-4V3l-4-2z" stroke="currentColor" strokeWidth="1" fill="none"/>
                      <path d="M4 6.5l1 1 2-2" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  }/>
                  <div style={{ ...body, display:"flex", flexDirection:"column", gap:8 }}>
                    {content.learning_objectives.map((obj, i) => (
                      <div key={i} style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
                        <div style={{ width:20, height:20, borderRadius:"50%", background:"#E6F1FB",
                                      color:"#185FA5", fontSize:11, fontWeight:700, flexShrink:0,
                                      display:"flex", alignItems:"center", justifyContent:"center" }}>
                          ✓
                        </div>
                        <span style={{ fontSize:13, color:"#333", paddingTop:2 }}>{obj}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Steps */}
              <div style={card}>
                <SectionHead label="Step-by-step" icon={
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1"/>
                    <line x1="6" y1="3" x2="6" y2="6"  stroke="currentColor" strokeWidth="1.2"/>
                    <line x1="6" y1="6" x2="8" y2="8"  stroke="currentColor" strokeWidth="1.2"/>
                  </svg>
                }/>
                <div style={body}>
                  {(content.steps || []).map(s => (
                    <div key={s.step || Math.random()} style={{ display:"flex", gap:10, marginBottom:16, alignItems:"flex-start" }}>
                      <div style={{ width:26, height:26, borderRadius:"50%",
                                    background:"#E6F1FB", color:"#185FA5",
                                    fontSize:12, fontWeight:700, flexShrink:0,
                                    display:"flex", alignItems:"center", justifyContent:"center" }}>
                        {s.step || "–"}
                      </div>
                      <div style={{ flex:1 }}>
                        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:4 }}>
                          <strong style={{ fontSize:13 }}>{s.title || "Step"}</strong>
                          {s.subtitle && (
                            <span style={{ fontSize:11, color:"#888", background:"#f3f5ff",
                                           padding:"2px 8px", borderRadius:999 }}>
                              {s.subtitle}
                            </span>
                          )}
                        </div>
                        <p style={{ fontSize:13, color:"#555", margin:"0 0 8px", whiteSpace:"pre-line" }}>
                          {s.description || "No description provided."}
                        </p>
                        {s.details && (
                          <div style={{ fontSize:12, color:"#444", background:"#fafafa",
                                        border:"1px solid #eee", borderRadius:8, padding:"10px" }}>
                            {Array.isArray(s.details)
                              ? s.details.map((item, idx) => (
                                  <div key={idx} style={{ marginBottom: idx + 1 === s.details.length ? 0 : 6 }}>
                                    • {item}
                                  </div>
                                ))
                              : s.details}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Flowchart */}
              {content.flowchart?.nodes?.length > 0 && (
                <div style={card}>
                  <SectionHead label="Flowchart" icon={
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <rect x="1" y="4" width="3" height="4" rx="1" stroke="currentColor" strokeWidth="1"/>
                      <rect x="8" y="2" width="3" height="6" rx="1" stroke="currentColor" strokeWidth="1"/>
                      <rect x="4.5" y="5" width="3" height="3" rx="1" stroke="currentColor" strokeWidth="1"/>
                      <line x1="4"   y1="6" x2="4.5" y2="6" stroke="currentColor" strokeWidth="1"/>
                      <line x1="7.5" y1="5" x2="8"   y2="4" stroke="currentColor" strokeWidth="1"/>
                    </svg>
                  }/>
                  <div style={{ padding:"12px 14px" }}>
                    <FlowChart flowchart={content.flowchart} />
                  </div>
                </div>
              )}

              {/* Key concepts */}
              {content.key_concepts?.length > 0 && (
                <div style={card}>
                  <SectionHead label="Key concepts" icon={
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1"/>
                      <path d="M4.5 4.5C4.5 3.67 5.17 3 6 3s1.5.67 1.5 1.5c0 1-1.5 1.5-1.5 2.5"
                            stroke="currentColor" strokeWidth="1" strokeLinecap="round"/>
                      <circle cx="6" cy="9.5" r="0.5" fill="currentColor"/>
                    </svg>
                  }/>
                  <div style={{ ...body, display:"flex", flexWrap:"wrap", gap:8 }}>
                    {content.key_concepts.map((c, i) => (
                      <span key={i} style={{ padding:"4px 12px", borderRadius:20, fontSize:12,
                                             background:"#EEEDFE", color:"#3C3489",
                                             border:"0.5px solid #AFA9EC" }}>
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Summary */}
              <div style={card}>
                <SectionHead label="Summary" icon={
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 2h8v8H2z" stroke="currentColor" strokeWidth="1" fill="none" strokeLinejoin="round"/>
                    <line x1="4" y1="5" x2="8" y2="5" stroke="currentColor" strokeWidth="1"/>
                    <line x1="4" y1="7" x2="7" y2="7" stroke="currentColor" strokeWidth="1"/>
                  </svg>
                }/>
                <div style={body}>{content.summary}</div>
              </div>

              {/* Key Takeaways */}
              {content.key_takeaways?.length > 0 && (
                <div style={card}>
                  <SectionHead label="Key Takeaways" icon={
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2 5h8M7 2l3 3-3 3" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  }/>
                  <div style={{ ...body, display:"flex", flexDirection:"column", gap:10 }}>
                    {content.key_takeaways.map((takeaway, i) => (
                      <div key={i} style={{ paddingLeft:20, borderLeft:"2.5px solid #378ADD",
                                            paddingTop:6, paddingBottom:6, fontSize:13, color:"#333", lineHeight:1.6 }}>
                        <strong style={{ color:"#185FA5" }}>Takeaway {i + 1}:</strong> {takeaway}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Music card */}
              <MusicCard music={music} />

              {/* TTS status bar */}
              {speaking && (
                <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 12px",
                              background:"#E6F1FB", borderRadius:8, fontSize:12, color:"#185FA5",
                              marginTop:4, border:"0.5px solid #b5d4f4" }}>
                  <div style={{ display:"flex", gap:2, alignItems:"flex-end", height:14 }}>
                    {[6,10,4,8,5].map((h,i) => (
                      <div key={i} style={{ width:2.5, height:h, borderRadius:2,
                                            background:"#185FA5",
                                            animation:`barAnim ${0.5+i*0.1}s ease-in-out infinite alternate` }}/>
                    ))}
                    <style>{`@keyframes barAnim{from{height:3px}to{height:12px}}`}</style>
                  </div>
                  {paused ? "Paused" : `Reading aloud in ${lang.label}...`}
                  <button onClick={stop} style={{ marginLeft:"auto", background:"none",
                    border:"none", cursor:"pointer", fontSize:11, color:"#185FA5" }}>
                    Stop
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* ──────────────── Input bar ──────────────── */}
        <div style={{ padding:"12px 20px", background:"white", borderTop:"0.5px solid #eee" }}>
          <div style={{ display:"flex", gap:8, alignItems:"center",
                        background:"#fafafa", border:"0.5px solid #ddd",
                        borderRadius:12, padding:"8px 12px" }}>
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleGenerate()}
              placeholder={`Ask anything in ${lang.label}...`}
              style={{ flex:1, border:"none", background:"transparent",
                       fontSize:14, outline:"none", color:"#333" }}
            />

            {/* Voice button */}
            <button onClick={startListening} title="Voice input" style={{
              width:34, height:34, borderRadius:8,
              border:`0.5px solid ${listening ? "#E24B4A" : "#fcc"}`,
              background: listening ? "#fee" : "white",
              cursor:"pointer", display:"flex", alignItems:"center",
              justifyContent:"center", flexShrink:0
            }}>
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                <rect x="5" y="1" width="5" height="8" rx="2.5"
                  stroke={listening ? "#E24B4A" : "#E24B4A"} strokeWidth="1.2"/>
                <path d="M2 8C2 11 5 12.5 7.5 12.5S13 11 13 8"
                  stroke="#E24B4A" strokeWidth="1.2" strokeLinecap="round" fill="none"/>
                <line x1="7.5" y1="12.5" x2="7.5" y2="14.5"
                  stroke="#E24B4A" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
            </button>

            {/* Music recognition button */}
            <button onClick={startRecognition} title="Recognize music" style={{
              width:34, height:34, borderRadius:8,
              border:`0.5px solid ${recognizing ? "#378ADD" : "#b5d4f4"}`,
              background: recognizing ? "#E6F1FB" : "white",
              cursor:"pointer", display:"flex", alignItems:"center",
              justifyContent:"center", flexShrink:0
            }}>
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                <circle cx="7.5" cy="7.5" r="6"   stroke="#185FA5" strokeWidth="1.2"/>
                <circle cx="7.5" cy="7.5" r="2"   stroke="#185FA5" strokeWidth="1.2"/>
                <line x1="7.5" y1="1.5" x2="7.5" y2="3.5"  stroke="#185FA5" strokeWidth="1.2" strokeLinecap="round"/>
                <line x1="7.5" y1="11.5" x2="7.5" y2="13.5" stroke="#185FA5" strokeWidth="1.2" strokeLinecap="round"/>
                <line x1="1.5" y1="7.5"  x2="3.5"  y2="7.5" stroke="#185FA5" strokeWidth="1.2" strokeLinecap="round"/>
                <line x1="11.5" y1="7.5" x2="13.5" y2="7.5" stroke="#185FA5" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
            </button>

            {/* Send button */}
            <button onClick={handleGenerate} disabled={loading || !query.trim()} style={{
              width:34, height:34, borderRadius:8, border:"none",
              background: loading || !query.trim() ? "#ddd" : "#185FA5",
              cursor: loading || !query.trim() ? "not-allowed" : "pointer",
              display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0
            }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2 7H12M9 4L12 7L9 10" stroke="white"
                  strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>

          <div style={{ display:"flex", gap:16, marginTop:6, paddingLeft:4, flexWrap:"wrap" }}>
            <span style={{ fontSize:11, color: listening   ? "#E24B4A" : "#ccc" }}>
              {listening   ? "Listening..."         : "Mic: click mic icon"}
            </span>
            <span style={{ fontSize:11, color: recognizing ? "#185FA5" : "#ccc" }}>
              {recognizing ? "Recognizing music..."  : "Music: click music icon"}
            </span>
            <span style={{ fontSize:11, color: speaking    ? "#185FA5" : "#ccc" }}>
              {speaking    ? `Reading in ${lang.label}...` : "TTS: click play on overview"}
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}

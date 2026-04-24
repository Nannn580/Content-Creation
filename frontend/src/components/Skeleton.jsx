const pulse = `@keyframes skPulse{0%,100%{opacity:1}50%{opacity:.4}}`;

function Bar({ w = "100%", h = 14, mb = 8, r = 6 }) {
  return (
    <div style={{
      width: w, height: h, borderRadius: r,
      background: "#e8e8e8", marginBottom: mb,
      animation: "skPulse 1.4s ease-in-out infinite"
    }} />
  );
}

export default function Skeleton() {
  return (
    <div>
      <style>{pulse}</style>
      {/* Overview card */}
      <div style={{ background:"white", border:"0.5px solid #eee", borderRadius:10,
                    marginBottom:12, overflow:"hidden" }}>
        <div style={{ padding:"8px 14px", background:"#f8f8f8",
                      borderBottom:"0.5px solid #eee" }}>
          <Bar w={80} h={12} mb={0} />
        </div>
        <div style={{ padding:"12px 14px" }}>
          <Bar w="95%" /><Bar w="85%" /><Bar w="70%" mb={0} />
        </div>
      </div>
      {/* Steps card */}
      <div style={{ background:"white", border:"0.5px solid #eee", borderRadius:10,
                    marginBottom:12, overflow:"hidden" }}>
        <div style={{ padding:"8px 14px", background:"#f8f8f8",
                      borderBottom:"0.5px solid #eee" }}>
          <Bar w={90} h={12} mb={0} />
        </div>
        <div style={{ padding:"12px 14px" }}>
          {[1,2,3,4].map(i => (
            <div key={i} style={{ display:"flex", gap:10, marginBottom:12 }}>
              <div style={{ width:22, height:22, borderRadius:"50%",
                            background:"#e8e8e8", flexShrink:0,
                            animation:"skPulse 1.4s ease-in-out infinite" }}/>
              <div style={{ flex:1 }}>
                <Bar w="60%" h={13} mb={5} />
                <Bar w="90%" h={11} mb={0} />
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Flowchart card */}
      <div style={{ background:"white", border:"0.5px solid #eee", borderRadius:10,
                    marginBottom:12, overflow:"hidden" }}>
        <div style={{ padding:"8px 14px", background:"#f8f8f8",
                      borderBottom:"0.5px solid #eee" }}>
          <Bar w={70} h={12} mb={0} />
        </div>
        <div style={{ padding:"12px 14px", display:"flex", gap:8, alignItems:"center" }}>
          {[1,2,3,4].map(i => (
            <div key={i} style={{ display:"flex", alignItems:"center", gap:8 }}>
              <div style={{ width:100, height:36, borderRadius:8,
                            background:"#e8e8e8", animation:"skPulse 1.4s ease-in-out infinite" }}/>
              {i < 4 && <div style={{ width:20, height:2, background:"#e0e0e0", borderRadius:2 }}/>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";

export function useToast() {
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = "info") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  };

  return { toasts, success: m => addToast(m, "success"),
           error: m => addToast(m, "error"), info: m => addToast(m, "info") };
}

const COLORS = {
  success: { bg: "#EAF3DE", border: "#97C459", text: "#27500A" },
  error:   { bg: "#FCEBEB", border: "#F09595", text: "#791F1F" },
  info:    { bg: "#E6F1FB", border: "#85B7EB", text: "#0C447C" },
};

export default function ToastContainer({ toasts }) {
  return (
    <div style={{ position:"fixed", bottom:24, right:24, zIndex:1000,
                  display:"flex", flexDirection:"column", gap:8, pointerEvents:"none" }}>
      {toasts.map(t => {
        const c = COLORS[t.type] || COLORS.info;
        return (
          <div key={t.id} style={{
            background: c.bg, border: `0.5px solid ${c.border}`,
            color: c.text, borderRadius:10, padding:"10px 16px",
            fontSize:13, fontWeight:500, maxWidth:320,
            animation:"slideIn 0.2s ease"
          }}>
            {t.message}
          </div>
        );
      })}
      <style>{`@keyframes slideIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}`}</style>
    </div>
  );
}

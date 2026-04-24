import { useState, useRef } from "react";

const API_BASE = "http://localhost:8000";

export default function useStreaming() {
  const [streaming,  setStreaming]  = useState(false);
  const [rawTokens,  setRawTokens]  = useState("");
  const abortRef = useRef(null);

  const streamGenerate = async (query, onComplete) => {
    const token = localStorage.getItem("access");
    setStreaming(true);
    setRawTokens("");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch(`${API_BASE}/api/generate/`, {
        method:  "POST",
        headers: {
          "Content-Type":  "application/json",
          "Authorization": `Bearer ${token}`
        },
        body:   JSON.stringify({ query, stream: true }),
        signal: controller.signal
      });

      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer    = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop();

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.structured) {
              onComplete(data.structured);
              setStreaming(false);
              return;
            }
            if (data.error) {
              onComplete(null, data.error);
              setStreaming(false);
              return;
            }
            if (data.token) {
              setRawTokens(prev => prev + data.token);
            }
          } catch {}
        }
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        onComplete(null, "Stream failed. Check your connection.");
      }
    }
    setStreaming(false);
  };

  const stopStream = () => {
    abortRef.current?.abort();
    setStreaming(false);
  };

  return { streaming, rawTokens, streamGenerate, stopStream };
}

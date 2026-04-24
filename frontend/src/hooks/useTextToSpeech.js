import { useState, useRef, useCallback } from "react";

export default function useTextToSpeech() {
  const [speaking,  setSpeaking]  = useState(false);
  const [paused,    setPaused]    = useState(false);
  const uttRef = useRef(null);

  const speak = useCallback((text, lang = "en-US") => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    uttRef.current = new SpeechSynthesisUtterance(text);
    uttRef.current.lang  = lang;
    uttRef.current.rate  = 0.95;
    uttRef.current.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => v.lang.startsWith(lang.split("-")[0]) && v.localService);
    if (preferred) uttRef.current.voice = preferred;

    uttRef.current.onstart = () => { setSpeaking(true); setPaused(false); };
    uttRef.current.onend   = () => { setSpeaking(false); setPaused(false); };
    uttRef.current.onerror = () => { setSpeaking(false); setPaused(false); };

    window.speechSynthesis.speak(uttRef.current);
  }, []);

  const pause = useCallback(() => {
    window.speechSynthesis.pause();
    setPaused(true);
  }, []);

  const resume = useCallback(() => {
    window.speechSynthesis.resume();
    setPaused(false);
  }, []);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
  }, []);

  const buildSpeakText = (content) => {
    if (!content) return "";
    let text = `Overview. ${content.overview}. `;
    if (content.steps?.length) {
      text += "Steps. ";
      content.steps.forEach(s => {
        text += `Step ${s.step}. ${s.title}. ${s.description}. `;
      });
    }
    if (content.key_concepts?.length)
      text += `Key concepts: ${content.key_concepts.join(", ")}. `;
    text += `Summary. ${content.summary}`;
    return text;
  };

  return { speaking, paused, speak, pause, resume, stop, buildSpeakText };
}

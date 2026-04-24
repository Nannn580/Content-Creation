import { useState, useRef } from "react";

export default function useVoiceInput(onResult) {
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support voice input. Please use Chrome.");
      return;
    }
    recRef.current = new SpeechRecognition();
    recRef.current.lang = "en-US";
    recRef.current.interimResults = false;
    recRef.current.maxAlternatives = 1;

    recRef.current.onstart  = () => setListening(true);
    recRef.current.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      onResult(transcript);
      setListening(false);
    };
    recRef.current.onerror  = () => setListening(false);
    recRef.current.onend    = () => setListening(false);
    recRef.current.start();
  };

  const stopListening = () => {
    recRef.current?.stop();
    setListening(false);
  };

  return { listening, startListening, stopListening };
}

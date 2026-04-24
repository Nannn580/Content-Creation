import { useState, useRef } from "react";

const AUDD_API_KEY = process.env.REACT_APP_AUDD_API_KEY || "your_audd_api_key";

export default function useMusicRecognition(onResult) {
  const [recognizing, setRecognizing] = useState(false);
  const streamRef   = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef   = useRef([]);

  const startRecognition = async () => {
    try {
      setRecognizing(true);
      chunksRef.current = [];
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      recorderRef.current = new MediaRecorder(streamRef.current);

      recorderRef.current.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorderRef.current.onstop = async () => {
        const blob     = new Blob(chunksRef.current, { type: "audio/wav" });
        const formData = new FormData();
        formData.append("file",      blob, "audio.wav");
        formData.append("api_token", AUDD_API_KEY);
        formData.append("return",    "apple_music,spotify");

        try {
          const res  = await fetch("https://api.audd.io/", { method: "POST", body: formData });
          const data = await res.json();
          onResult(data.status === "success" && data.result ? data.result : null);
        } catch {
          onResult(null);
        }
        streamRef.current?.getTracks().forEach((t) => t.stop());
        setRecognizing(false);
      };

      recorderRef.current.start();
      setTimeout(() => {
        if (recorderRef.current?.state === "recording") recorderRef.current.stop();
      }, 5000);
    } catch {
      setRecognizing(false);
    }
  };

  return { recognizing, startRecognition };
}

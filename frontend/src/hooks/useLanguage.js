import { useState } from "react";

export const LANGUAGES = [
  { code: "en", label: "English",    speechCode: "en-US", flag: "EN" },
  { code: "hi", label: "Hindi",      speechCode: "hi-IN", flag: "HI" },
  { code: "ta", label: "Tamil",      speechCode: "ta-IN", flag: "TA" },
  { code: "te", label: "Telugu",     speechCode: "te-IN", flag: "TE" },
  { code: "fr", label: "French",     speechCode: "fr-FR", flag: "FR" },
  { code: "de", label: "German",     speechCode: "de-DE", flag: "DE" },
  { code: "es", label: "Spanish",    speechCode: "es-ES", flag: "ES" },
  { code: "zh", label: "Chinese",    speechCode: "zh-CN", flag: "ZH" },
  { code: "ar", label: "Arabic",     speechCode: "ar-SA", flag: "AR" },
  { code: "ja", label: "Japanese",   speechCode: "ja-JP", flag: "JA" },
];

export default function useLanguage() {
  const [lang, setLang] = useState(
    () => LANGUAGES.find(l => l.code === (localStorage.getItem("lang") || "en")) || LANGUAGES[0]
  );

  const changeLang = (code) => {
    const found = LANGUAGES.find(l => l.code === code);
    if (found) {
      setLang(found);
      localStorage.setItem("lang", code);
    }
  };

  return { lang, changeLang, LANGUAGES };
}

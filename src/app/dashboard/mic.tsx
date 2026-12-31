"use client";
import { useEffect, useState } from "react";

// the browser's own speech recognition (Chrome, Edge). No API key needed
type Recognition = {
  lang: string;
  onresult: (event: { results: { transcript: string }[][] }) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
  start: () => void;
};

function getRecognition() {
  const w = window as unknown as Record<string, (new () => Recognition) | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export default function Mic({ onText }: { onText: (text: string) => void }) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");

  // "window" exists only in the browser, so check after the page loads
  useEffect(() => {
    setSupported(!!getRecognition());
  }, []);

  function listen() {
    const Speech = getRecognition();
    if (!Speech) return;
    const recognition = new Speech();
    recognition.lang = "en-IN"; // Indian English
    // only fill the box, so the user can fix mistakes before pressing Run
    recognition.onresult = (event) => onText(event.results[0][0].transcript);
    recognition.onerror = (event) =>
      setError(event.error === "not-allowed" ? "Allow microphone access." : "Could not hear you. Try again.");
    recognition.onend = () => setListening(false);
    setError("");
    setListening(true);
    recognition.start();
  }

  if (!supported) return null;
  return (
    <>
      <button className="btn" aria-label="Voice input" onClick={listen} disabled={listening}>
        {listening ? "Listening..." : "🎤"}
      </button>
      {error && <span className="self-center text-sm text-[#f87171]">{error}</span>}
    </>
  );
}

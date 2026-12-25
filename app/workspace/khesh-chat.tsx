"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Message = { role: "assistant" | "user"; text: string };
type RecognitionResult = { 0: { transcript: string }; isFinal: boolean };
type RecognitionEvent = { resultIndex: number; results: ArrayLike<RecognitionResult> };
type RecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => RecognitionLike;
  webkitSpeechRecognition?: new () => RecognitionLike;
};

export default function KheshChat() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", text: "Welcome. I am KHESH, coordinating the InkweCham workspace. What business task should we work on?" },
  ]);
  const [input, setInput] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("ElevenLabs voice awaits server configuration.");
  const recognitionRef = useRef<RecognitionLike | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => () => {
    recognitionRef.current?.stop();
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
  }, []);

  const voice = useMemo(
    () => voices.find((item) => /en-ZA/i.test(item.lang)) ?? voices.find((item) => /en-GB/i.test(item.lang)) ?? voices[0],
    [voices],
  );

  async function speak(text: string) {
    setSpeaking(true);
    setVoiceStatus("Requesting KHESH signature voice…");
    window.speechSynthesis?.cancel();
    audioRef.current?.pause();
    try {
      const response = await fetch("/api/voice/speak", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({})) as { error?: string };
        if (payload.error === "VOICE_PROVIDER_NOT_CONFIGURED") {
          throw new Error("ElevenLabs is not configured yet. Add the server API key and KHESH voice ID.");
        }
        throw new Error(payload.error || "ElevenLabs voice is currently unavailable.");
      }
      const blob = await response.blob();
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      const url = URL.createObjectURL(blob);
      audioUrlRef.current = url;
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => setSpeaking(false);
      audio.onerror = () => {
        setSpeaking(false);
        setVoiceStatus("The returned audio could not be played on this device.");
      };
      await audio.play();
      setVoiceStatus("KHESH signature voice · ElevenLabs");
    } catch (error) {
      setSpeaking(false);
      setVoiceStatus(error instanceof Error ? error.message : "Voice playback failed.");
    }
  }

  function stopSpeaking() {
    audioRef.current?.pause();
    audioRef.current = null;
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }

  function startListening() {
    const speechWindow = window as SpeechWindow;
    const Recognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setVoiceStatus("Voice input is not supported in this browser. You can type your message instead.");
      return;
    }
    recognitionRef.current?.stop();
    const recognition = new Recognition();
    recognition.lang = "en-ZA";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const transcript = event.results[event.resultIndex]?.[0]?.transcript?.trim();
      if (transcript) setInput((current) => current ? current + " " + transcript : transcript);
    };
    recognition.onerror = () => {
      setListening(false);
      setVoiceStatus("The device could not recognise that recording. Please try again or type.");
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
      setVoiceStatus("Listening with your device's speech recognition. Review the transcript before sending.");
    } catch {
      setListening(false);
      setVoiceStatus("Microphone could not start. Check browser microphone permission.");
    }
  }

  function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text) return;
    const response = "This is a DEMO response. The live reasoning provider is not connected yet, so I have not performed an action or changed any business records. Your voice input is captured as text for review; the secure AI connection is a separate implementation step.";
    setMessages((current) => [...current, { role: "user", text }, { role: "assistant", text: response }]);
    setInput("");
  }

  return (
    <section className="panel" style={{ display: "flex", flexDirection: "column", minHeight: 430 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <div>
          <div className="eyebrow">KHESH · INKWE VOICE</div>
          <h2 style={{ marginBottom: 2 }}>Business assistant</h2>
          <p className="muted" style={{ marginTop: 0 }}>Voice input and ElevenLabs speech output · reasoning remains DEMO</p>
        </div>
        <span className="pill">DEMO MODE</span>
      </div>
      <div style={{ display: "grid", gap: 12, margin: "18px 0", maxHeight: 290, overflowY: "auto" }}>
        {messages.map((message, index) => (
          <div key={index} style={{ marginLeft: message.role === "user" ? 28 : 0, marginRight: message.role === "assistant" ? 28 : 0, padding: 14, borderRadius: 14, background: message.role === "user" ? "#eaf3f8" : "#f6f2e8", border: "1px solid var(--line)" }}>
            <div className="eyebrow" style={{ letterSpacing: ".12em" }}>{message.role === "user" ? "YOU" : "KHESH"}</div>
            <p style={{ lineHeight: 1.65, margin: "7px 0 0", fontSize: 14 }}>{message.text}</p>
            {message.role === "assistant" && (
              <button type="button" className="btn alt" style={{ marginTop: 10, padding: "7px 11px", fontSize: 12 }} onClick={() => speaking ? stopSpeaking() : void speak(message.text)}>
                {speaking ? "Stop voice" : "Speak with KHESH"}
              </button>
            )}
          </div>
        ))}
      </div>
      <form onSubmit={send} style={{ marginTop: "auto", display: "grid", gap: 10 }}>
        <textarea aria-label="Message KHESH" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Type a message or use the microphone…" rows={3} style={{ width: "100%", border: "1px solid var(--line)", borderRadius: 12, padding: 12, background: "white", color: "var(--ink)" }} />
        <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
          <button type="button" className="btn alt" onClick={listening ? () => recognitionRef.current?.stop() : startListening} style={{ flex: "1 1 130px", justifyContent: "center" }}>
            {listening ? "Stop listening" : "Use microphone"}
          </button>
          <button className="btn" type="submit" disabled={!input.trim()} style={{ flex: "1 1 130px", justifyContent: "center" }}>Send message</button>
        </div>
      </form>
      <p className="muted" aria-live="polite" style={{ marginBottom: 0 }}>{voiceStatus}</p>
      <p className="muted" style={{ marginBottom: 0 }}>Demo chat only: messages are not sent to a reasoning model, saved to a database, or sent to suppliers/customers. Microphone transcription uses browser/device speech recognition.</p>
    </section>
  );
}

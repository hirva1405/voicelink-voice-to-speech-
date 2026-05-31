"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Square, Copy, Download, RotateCcw, Check } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { transcribeAudio } from "@/lib/api";
import StarField from "@/components/StarField";
import Navbar from "@/components/Navbar";

type Status = "idle" | "recording" | "processing" | "done" | "error";

export default function RecorderPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(0);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push("/auth");
      else setUser(data.user);
    });
  }, [router]);

  const startRecording = useCallback(async () => {
    setError("");
    setTranscript("");
    setConfidence(null);
    chunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : "audio/webm",
      });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        await sendToBackend(blob);
      };

      mediaRecorder.start(250);
      setStatus("recording");
      setTimer(0);
      timerRef.current = setInterval(() => setTimer((t) => t + 1), 1000);
    } catch (err: any) {
      setError("Microphone access denied. Please allow microphone permissions.");
      setStatus("error");
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    mediaRecorderRef.current?.stop();
    setStatus("processing");
  }, []);

  const sendToBackend = async (blob: Blob) => {
    try {
      const result = await transcribeAudio(blob, `recording_${Date.now()}.webm`);
      setTranscript(result.transcript);
      setConfidence(result.confidence);
      setStatus("done");
    } catch (err: any) {
      const msg = err?.response?.data?.error || "Transcription failed. Please try again.";
      setError(msg);
      setStatus("error");
    }
  };

  const reset = () => {
    setStatus("idle");
    setTranscript("");
    setError("");
    setConfidence(null);
    setTimer(0);
  };

  const copyText = async () => {
    await navigator.clipboard.writeText(transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadTxt = () => {
    const blob = new Blob([transcript], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transcript_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  return (
    <main className="relative min-h-screen bg-black overflow-hidden">
      <StarField />
      <div className="nebula-bg" />
      <Navbar user={user} />

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 pt-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-xl"
        >
          {/* Title */}
          <div className="text-center mb-10">
            <h1
              style={{
                fontFamily: "'Instrument Serif', serif",
                fontStyle: "italic",
                fontSize: "clamp(2.5rem, 6vw, 4rem)",
                color: "white",
                letterSpacing: "-2px",
                lineHeight: 0.95,
              }}
            >
              {status === "idle" && "Ready to record"}
              {status === "recording" && "Listening…"}
              {status === "processing" && "Transcribing…"}
              {status === "done" && "Done"}
              {status === "error" && "Something went wrong"}
            </h1>
            {status === "recording" && (
              <p className="text-white/40 font-body text-sm mt-3">
                {formatTime(timer)} — speak clearly
              </p>
            )}
          </div>

          {/* Main recorder card */}
          <div className="liquid-glass-strong rounded-[2rem] p-8 flex flex-col items-center gap-8">

            {/* Mic button + wave visualization */}
            <div className="relative flex items-center justify-center">
              {/* Pulse rings when recording */}
              {status === "recording" && (
                <>
                  <div className="absolute w-32 h-32 rounded-full border border-white/10 pulse-ring" />
                  <div
                    className="absolute w-44 h-44 rounded-full border border-white/05 pulse-ring"
                    style={{ animationDelay: "0.3s" }}
                  />
                </>
              )}

              {/* Mic button */}
              <button
                onClick={status === "idle" || status === "done" || status === "error"
                  ? startRecording
                  : status === "recording"
                  ? stopRecording
                  : undefined
                }
                disabled={status === "processing"}
                className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ${
                  status === "recording"
                    ? "bg-red-500/20 border border-red-400/40 hover:bg-red-500/30"
                    : "liquid-glass hover:bg-white/10"
                } ${status === "processing" ? "cursor-wait opacity-50" : "cursor-pointer"}`}
              >
                {status === "processing" ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : status === "recording" ? (
                  <Square size={22} className="text-red-400 fill-red-400" />
                ) : (
                  <Mic size={24} className="text-white" />
                )}
              </button>
            </div>

            {/* Wave bars when recording */}
            {status === "recording" && (
              <div className="flex items-center gap-1" style={{ height: 36 }}>
                {Array.from({ length: 9 }).map((_, i) => (
                  <div
                    key={i}
                    className="wave-bar"
                    style={{
                      height: `${20 + Math.random() * 16}px`,
                      animationDelay: `${i * 0.1}s`,
                    }}
                  />
                ))}
              </div>
            )}

            {/* Status label */}
            <div className="liquid-glass rounded-full px-4 py-2 text-xs font-body text-white/60">
              {status === "idle" && "Tap the mic to start recording"}
              {status === "recording" && "Tap the stop button when done"}
              {status === "processing" && "Sending to Deepgram…"}
              {status === "done" && `Confidence: ${confidence}%`}
              {status === "error" && "Tap mic to try again"}
            </div>
          </div>

          {/* Error */}
          <AnimatePresence>
            {status === "error" && error && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-4 px-5 py-3 rounded-2xl bg-red-500/10 border border-red-500/20"
              >
                <p className="text-red-400 text-sm font-body">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Transcript output */}
          <AnimatePresence>
            {status === "done" && transcript && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="mt-6"
              >
                <div className="liquid-glass rounded-[1.5rem] p-6">
                  <p className="text-white/40 text-xs font-body mb-3 uppercase tracking-widest">
                    Transcript
                  </p>
                  <p className="text-white font-body font-light leading-relaxed text-base">
                    {transcript}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 mt-4">
                  <button
                    onClick={copyText}
                    className="liquid-glass flex-1 rounded-full py-2.5 text-sm font-body font-medium text-white/80 hover:text-white hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? "Copied!" : "Copy text"}
                  </button>
                  <button
                    onClick={downloadTxt}
                    className="liquid-glass flex-1 rounded-full py-2.5 text-sm font-body font-medium text-white/80 hover:text-white hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                  >
                    <Download size={14} />
                    Download .txt
                  </button>
                  <button
                    onClick={reset}
                    className="liquid-glass rounded-full p-2.5 text-white/60 hover:text-white hover:bg-white/10 transition-all"
                  >
                    <RotateCcw size={16} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </main>
  );
}

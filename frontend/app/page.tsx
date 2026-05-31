"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Mic } from "lucide-react";
import StarField from "@/components/StarField";
import Navbar from "@/components/Navbar";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.7, delay, ease: "easeOut" },
});

const WORDS = "Speak. We'll Handle the Rest.".split(" ");

export default function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-black">
      <StarField />
      <div className="nebula-bg" />

      <Navbar />

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-center pt-16">

        {/* Badge */}
        <motion.div {...fadeUp(0.3)} className="mb-8">
          <div className="liquid-glass inline-flex items-center gap-2 rounded-full px-1.5 py-1.5">
            <span className="bg-white text-black text-xs font-semibold font-body px-3 py-1 rounded-full">
              New
            </span>
            <span className="text-white/80 text-sm font-body pr-3">
              Powered by Deepgram Nova-2 AI
            </span>
          </div>
        </motion.div>

        {/* Headline — word by word */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            rowGap: "0.1em",
            marginBottom: "1.5rem",
          }}
        >
          {WORDS.map((word, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, filter: "blur(10px)", y: 40 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.5 + i * 0.1,
                ease: "easeOut",
              }}
              style={{
                display: "inline-block",
                marginRight: "0.28em",
                fontFamily: "'Instrument Serif', serif",
                fontStyle: "italic",
                fontSize: "clamp(3rem, 8vw, 6rem)",
                color: "white",
                lineHeight: 0.9,
                letterSpacing: "-3px",
              }}
            >
              {word}
            </motion.span>
          ))}
        </div>

        {/* Subheading */}
        <motion.p
          {...fadeUp(0.9)}
          className="text-white/60 text-base md:text-lg font-body font-light max-w-lg leading-relaxed mb-8"
        >
          VoiceInk converts your spoken words into precise, readable text in seconds.
          Record, transcribe, save — all in one place.
        </motion.p>

        {/* CTAs */}
        <motion.div {...fadeUp(1.1)} className="flex items-center gap-5 mb-16">
          <Link href="/auth">
            <button className="liquid-glass-strong rounded-full px-6 py-3 text-sm font-body font-medium text-white flex items-center gap-2 hover:bg-white/10 transition-colors">
              Start Transcribing
              <ArrowUpRight size={16} />
            </button>
          </Link>
          <Link href="/auth">
            <button className="text-white/60 text-sm font-body font-light hover:text-white transition-colors flex items-center gap-2">
              <Mic size={15} />
              Try for free
            </button>
          </Link>
        </motion.div>

        {/* Stats */}
        <motion.div
          {...fadeUp(1.3)}
          className="flex items-stretch gap-4"
        >
          {[
            { icon: "⚡", value: "< 2s", label: "Avg transcription time" },
            { icon: "🎯", value: "95%+", label: "Accuracy with Nova-2" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="liquid-glass rounded-[1.25rem] p-5 w-[180px] flex flex-col gap-3"
            >
              <span className="text-2xl">{stat.icon}</span>
              <div>
                <p
                  style={{
                    fontFamily: "'Instrument Serif', serif",
                    fontStyle: "italic",
                    fontSize: "2rem",
                    color: "white",
                    lineHeight: 1,
                    letterSpacing: "-1px",
                  }}
                >
                  {stat.value}
                </p>
                <p className="text-xs text-white/50 font-body font-light mt-1">
                  {stat.label}
                </p>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Partners row */}
        <motion.div {...fadeUp(1.5)} className="mt-16 flex flex-col items-center gap-4 pb-8">
          <div className="liquid-glass rounded-full px-4 py-1.5 text-xs font-body text-white/60">
            Trusted technology from
          </div>
          <div className="flex items-center gap-10">
            {["Deepgram", "Supabase", "Next.js", "Flask", "Vercel"].map((name) => (
              <span
                key={name}
                style={{
                  fontFamily: "'Instrument Serif', serif",
                  fontStyle: "italic",
                  fontSize: "1.4rem",
                  color: "rgba(255,255,255,0.35)",
                  letterSpacing: "-0.5px",
                }}
              >
                {name}
              </span>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Features section */}
      <section className="relative z-10 px-6 md:px-16 pb-24">
        <div className="text-center mb-16">
          <p className="text-white/40 text-sm font-body mb-4">// Capabilities</p>
          <h2
            style={{
              fontFamily: "'Instrument Serif', serif",
              fontStyle: "italic",
              fontSize: "clamp(2.5rem, 6vw, 5rem)",
              color: "white",
              lineHeight: 0.9,
              letterSpacing: "-2px",
            }}
          >
            Voice, evolved
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {[
            {
              title: "Real-time Capture",
              body: "Record directly from your browser microphone with instant visual feedback. No installs, no plugins.",
              tags: ["Browser API", "MediaRecorder", "Live preview", "Zero setup"],
            },
            {
              title: "AI Transcription",
              body: "Deepgram Nova-2 model delivers industry-leading accuracy with smart punctuation and formatting.",
              tags: ["Nova-2 Model", "Punctuation", "Smart Format", "95%+ accuracy"],
            },
            {
              title: "History & Export",
              body: "All your transcripts saved securely to your account. Copy, download as .txt, or delete anytime.",
              tags: ["Auto-save", "Copy text", "Download .txt", "Private storage"],
            },
          ].map((card) => (
            <div
              key={card.title}
              className="liquid-glass rounded-[1.25rem] p-6 min-h-[300px] flex flex-col"
            >
              <div className="flex items-start justify-between gap-4 mb-auto">
                <div className="liquid-glass w-11 h-11 rounded-xl flex items-center justify-center">
                  <Mic size={18} className="text-white" />
                </div>
                <div className="flex flex-wrap justify-end gap-1.5 max-w-[65%]">
                  {card.tags.map((tag) => (
                    <span
                      key={tag}
                      className="liquid-glass rounded-full px-3 py-1 text-[11px] text-white/70 font-body whitespace-nowrap"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-8">
                <h3
                  style={{
                    fontFamily: "'Instrument Serif', serif",
                    fontStyle: "italic",
                    fontSize: "2rem",
                    color: "white",
                    letterSpacing: "-0.5px",
                    lineHeight: 1,
                  }}
                >
                  {card.title}
                </h3>
                <p className="mt-3 text-sm text-white/60 font-body font-light leading-snug max-w-[32ch]">
                  {card.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

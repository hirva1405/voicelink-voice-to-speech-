"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";
import StarField from "@/components/StarField";
import Navbar from "@/components/Navbar";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setSuccess("Check your email to confirm your account.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/recorder");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen bg-black flex items-center justify-center overflow-hidden">
      <StarField />
      <div className="nebula-bg" />
      <Navbar />

      <motion.div
        initial={{ opacity: 0, y: 32, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative z-10 w-full max-w-sm px-4"
      >
        <div className="liquid-glass-strong rounded-[1.5rem] p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="liquid-glass w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4">
              <span
                style={{
                  fontFamily: "'Instrument Serif', serif",
                  fontStyle: "italic",
                  fontSize: "1.75rem",
                  color: "white",
                }}
              >
                v
              </span>
            </div>
            <h1
              style={{
                fontFamily: "'Instrument Serif', serif",
                fontStyle: "italic",
                fontSize: "2rem",
                color: "white",
                letterSpacing: "-1px",
              }}
            >
              {mode === "login" ? "Welcome back" : "Join VoiceInk"}
            </h1>
            <p className="text-white/40 text-sm font-body mt-1">
              {mode === "login" ? "Sign in to your account" : "Create your free account"}
            </p>
          </div>

          {/* Toggle */}
          <div className="liquid-glass rounded-full flex mb-6 p-1">
            {(["login", "signup"] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(""); setSuccess(""); }}
                className={`flex-1 py-2 rounded-full text-sm font-body font-medium transition-all ${
                  mode === m ? "bg-white/10 text-white" : "text-white/40 hover:text-white/70"
                }`}
              >
                {m === "login" ? "Sign In" : "Sign Up"}
              </button>
            ))}
          </div>

          {/* Fields */}
          <div className="space-y-3 mb-5">
            <div className="liquid-glass rounded-2xl px-4 py-3">
              <p className="text-white/40 text-xs font-body mb-1">Email</p>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                placeholder="you@example.com"
                className="w-full bg-transparent text-white text-sm font-body placeholder-white/20 focus:outline-none"
              />
            </div>
            <div className="liquid-glass rounded-2xl px-4 py-3">
              <p className="text-white/40 text-xs font-body mb-1">Password</p>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                placeholder="••••••••"
                className="w-full bg-transparent text-white text-sm font-body placeholder-white/20 focus:outline-none"
              />
            </div>
          </div>

          {/* Error / Success */}
          {error && (
            <div className="mb-4 px-4 py-2.5 rounded-2xl bg-red-500/10 border border-red-500/20">
              <p className="text-red-400 text-xs font-body">{error}</p>
            </div>
          )}
          {success && (
            <div className="mb-4 px-4 py-2.5 rounded-2xl bg-green-500/10 border border-green-500/20">
              <p className="text-green-400 text-xs font-body">{success}</p>
            </div>
          )}

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={loading || !email || !password}
            className="w-full liquid-glass-strong rounded-full py-3 text-sm font-body font-medium text-white hover:bg-white/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? "Please wait…" : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </div>
      </motion.div>
    </main>
  );
}

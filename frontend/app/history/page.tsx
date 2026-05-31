"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Copy, Download, Search, Clock, Check } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { getTranscripts, deleteTranscript } from "@/lib/api";
import StarField from "@/components/StarField";
import Navbar from "@/components/Navbar";

type Transcript = {
  id: string;
  text: string;
  confidence: number;
  duration_seconds: number;
  language: string;
  created_at: string;
};

export default function HistoryPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push("/auth");
      else {
        setUser(data.user);
        loadTranscripts();
      }
    });
  }, [router]);

  const loadTranscripts = async () => {
    try {
      const data = await getTranscripts();
      setTranscripts(data);
    } catch {
      // handled silently
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteTranscript(id);
      setTranscripts((prev) => prev.filter((t) => t.id !== id));
    } catch {
      // handle error
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownload = (text: string, createdAt: string) => {
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transcript_${createdAt.slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  };

  const filtered = transcripts.filter((t) =>
    t.text.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="relative min-h-screen bg-black overflow-hidden">
      <StarField />
      <div className="nebula-bg" />
      <Navbar user={user} />

      <div className="relative z-10 max-w-2xl mx-auto px-4 pt-28 pb-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <p className="text-white/40 text-sm font-body mb-2">// History</p>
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
            Your transcripts
          </h1>
          <p className="text-white/40 font-body text-sm mt-3">
            {transcripts.length} recording{transcripts.length !== 1 ? "s" : ""} saved
          </p>
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="liquid-glass rounded-full flex items-center gap-3 px-5 py-3 mb-6"
        >
          <Search size={15} className="text-white/30 flex-shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search transcripts…"
            className="bg-transparent text-white text-sm font-body placeholder-white/20 flex-1 focus:outline-none"
          />
        </motion.div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          </div>
        )}

        {/* Empty state */}
        {!loading && transcripts.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="liquid-glass w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5">
              <Clock size={22} className="text-white/40" />
            </div>
            <p
              style={{
                fontFamily: "'Instrument Serif', serif",
                fontStyle: "italic",
                fontSize: "1.5rem",
                color: "rgba(255,255,255,0.5)",
              }}
            >
              No transcripts yet
            </p>
            <p className="text-white/30 text-sm font-body mt-2">
              Record your first audio to get started
            </p>
          </motion.div>
        )}

        {/* Transcript list */}
        <AnimatePresence>
          {!loading && filtered.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="liquid-glass rounded-[1.25rem] p-5 mb-4 cursor-pointer"
              onClick={() => setExpanded(expanded === t.id ? null : t.id)}
            >
              {/* Top row */}
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-white/30 text-xs font-body">
                    {formatDate(t.created_at)}
                  </span>
                  {t.confidence > 0 && (
                    <span className="liquid-glass rounded-full px-2 py-0.5 text-[10px] text-white/50 font-body">
                      {t.confidence}% confidence
                    </span>
                  )}
                  {t.duration_seconds > 0 && (
                    <span className="liquid-glass rounded-full px-2 py-0.5 text-[10px] text-white/50 font-body">
                      {t.duration_seconds}s
                    </span>
                  )}
                </div>
                {/* Actions */}
                <div
                  className="flex items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => handleCopy(t.id, t.text)}
                    className="liquid-glass rounded-full p-2 text-white/40 hover:text-white transition-colors"
                  >
                    {copiedId === t.id ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                  <button
                    onClick={() => handleDownload(t.text, t.created_at)}
                    className="liquid-glass rounded-full p-2 text-white/40 hover:text-white transition-colors"
                  >
                    <Download size={13} />
                  </button>
                  <button
                    onClick={() => handleDelete(t.id)}
                    disabled={deletingId === t.id}
                    className="liquid-glass rounded-full p-2 text-white/40 hover:text-red-400 transition-colors disabled:opacity-30"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {/* Text preview */}
              <p
                className={`text-white font-body font-light text-sm leading-relaxed ${
                  expanded === t.id ? "" : "line-clamp-2"
                }`}
              >
                {t.text}
              </p>

              {t.text.length > 120 && (
                <p className="text-white/30 text-xs font-body mt-2">
                  {expanded === t.id ? "Click to collapse" : "Click to expand"}
                </p>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* No search results */}
        {!loading && transcripts.length > 0 && filtered.length === 0 && (
          <div className="text-center py-12">
            <p className="text-white/30 text-sm font-body">
              No results for "{search}"
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

"use client";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Mic, History, LogOut } from "lucide-react";

export default function Navbar({ user }: { user?: any }) {
  const router = useRouter();
  const pathname = usePathname();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  return (
    <nav className="fixed top-4 left-0 right-0 z-50 px-6 flex items-center justify-between">
      {/* Logo */}
      <Link href="/">
        <div className="liquid-glass w-11 h-11 rounded-full flex items-center justify-center cursor-pointer">
          <span className="font-heading italic text-white text-lg leading-none">v</span>
        </div>
      </Link>

      {/* Center nav links */}
      {user && (
        <div className="liquid-glass rounded-full px-1.5 py-1.5 flex items-center gap-1">
          <Link href="/recorder">
            <button
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-body font-medium transition-all ${
                pathname === "/recorder"
                  ? "bg-white/10 text-white"
                  : "text-white/70 hover:text-white"
              }`}
            >
              <Mic size={14} />
              Record
            </button>
          </Link>
          <Link href="/history">
            <button
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-body font-medium transition-all ${
                pathname === "/history"
                  ? "bg-white/10 text-white"
                  : "text-white/70 hover:text-white"
              }`}
            >
              <History size={14} />
              History
            </button>
          </Link>
        </div>
      )}

      {/* Right actions */}
      <div className="w-11 h-11 flex items-center justify-center">
        {user ? (
          <button
            onClick={handleSignOut}
            className="liquid-glass w-11 h-11 rounded-full flex items-center justify-center text-white/60 hover:text-white transition-colors"
            title="Sign out"
          >
            <LogOut size={16} />
          </button>
        ) : (
          <div className="w-11 h-11" />
        )}
      </div>
    </nav>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";
import ParticleField from "@/components/ParticleField";
import Navbar from "@/components/Navbar";

export default function AuthPage() {
  const { user, loading, loginWithGoogle } = useAuth();
  const router = useRouter();
  
  // Status states
  const [formLoading, setFormLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  const handleGoogleAuth = async () => {
    setErrorMsg("");
    setFormLoading(true);
    const res = await loginWithGoogle();
    if (res.success) {
      router.push("/dashboard");
    } else {
      setErrorMsg(res.error || "Google authentication failed.");
    }
    setFormLoading(false);
  };

  if (loading || user) {
    return (
      <div className="min-h-screen bg-[#050008] flex items-center justify-center relative overflow-hidden">
        <div className="w-12 h-12 border-t-2 border-r-2 border-[var(--accent-color)] rounded-full animate-spin neon-border-accent" />
      </div>
    );
  }

  return (
    <main className="relative min-h-screen bg-[#050008] flex items-center justify-center p-4 pt-24 overflow-hidden">
      {/* Background Particles & Glows */}
      <div className="absolute inset-0 z-0">
        <ParticleField />
      </div>
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-[var(--accent-color)] rounded-full blur-[250px] opacity-[0.03] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[var(--cta-color)] rounded-full blur-[250px] opacity-[0.03] pointer-events-none" />

      <Navbar />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md glass rounded-2xl p-8 relative z-10 border border-[rgba(var(--accent-color-rgb),0.25)] shadow-[0_15px_50px_rgba(0,0,0,0.8)] overflow-hidden"
      >
        {/* Glow accent corners */}
        <div className="absolute top-0 left-0 w-8 h-[2px] bg-[var(--accent-color)]" style={{ boxShadow: "0 0 10px var(--accent-color)" }} />
        <div className="absolute top-0 left-0 w-[2px] h-8 bg-[var(--accent-color)]" style={{ boxShadow: "0 0 10px var(--accent-color)" }} />
        <div className="absolute bottom-0 right-0 w-8 h-[2px] bg-[var(--cta-color)]" style={{ boxShadow: "0 0 10px var(--cta-color)" }} />
        <div className="absolute bottom-0 right-0 w-[2px] h-8 bg-[var(--cta-color)]" style={{ boxShadow: "0 0 10px var(--cta-color)" }} />

        {/* Brand Header */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="h-10 w-36 flex items-center justify-center mb-3" style={{ mixBlendMode: "screen" }}>
            <img src="/kore-banner.png" alt="KØRE" className="h-full object-contain" />
          </div>
          <p className="text-[10px] font-heading tracking-[0.4em] uppercase text-gray-500">
            Secure Entry Mainframe
          </p>
        </div>

        {/* Error message */}
        <AnimatePresence mode="wait">
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-6 flex items-center gap-2.5"
            >
              <span className="text-red-400 text-xs font-sans tracking-wide">{errorMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-6">
          <div className="text-center text-xs text-gray-400 font-sans leading-relaxed">
            De-encrypt your player identity and synchronize your tactical records by logging in using Google Authentication.
          </div>

          <button
            type="button"
            onClick={handleGoogleAuth}
            disabled={formLoading}
            className="w-full flex items-center justify-center gap-3 py-3.5 rounded-lg border border-[rgba(var(--accent-color-rgb),0.2)] bg-black/35 text-white text-xs font-heading tracking-widest hover:bg-[rgba(var(--accent-color-rgb),0.05)] hover:border-[rgba(var(--accent-color-rgb),0.5)] hover:shadow-[0_0_20px_rgba(var(--accent-color-rgb),0.15)] transition-all duration-300 cursor-pointer disabled:opacity-40 uppercase"
          >
            {formLoading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
                <span>DECRYPTING IDENTITY...</span>
              </div>
            ) : (
              <>
                <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                </svg>
                <span>Sync with Google</span>
              </>
            )}
          </button>
        </div>
      </motion.div>
    </main>
  );
}

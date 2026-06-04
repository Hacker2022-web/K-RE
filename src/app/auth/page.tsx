"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";
import ParticleField from "@/components/ParticleField";
import Navbar from "@/components/Navbar";

export default function AuthPage() {
  const { user, loading, sendOtp, verifyOtp } = useAuth();
  const router = useRouter();
  
  // Form states
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  
  // Status states
  const [formLoading, setFormLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [devCode, setDevCode] = useState("");

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setErrorMsg("Email address is required.");
      return;
    }
    
    setErrorMsg("");
    setSuccessMsg("");
    setFormLoading(true);

    const res = await sendOtp(email);
    if (res.success) {
      setOtpSent(true);
      setSuccessMsg(res.message || "Verification code sent.");
      if (res.devOtp) {
        setDevCode(res.devOtp);
      }
    } else {
      setErrorMsg(res.error || "Failed to send verification code.");
    }
    setFormLoading(false);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim()) {
      setErrorMsg("Verification code is required.");
      return;
    }

    setErrorMsg("");
    setFormLoading(true);

    const res = await verifyOtp(email, otp);
    if (res.success) {
      router.push("/dashboard");
    } else {
      setErrorMsg(res.error || "Invalid or expired verification code.");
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
            {otpSent ? "Verify Access Key" : "Portal De-encryption"}
          </p>
        </div>

        {/* Info or Status message */}
        <AnimatePresence mode="wait">
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-5 flex items-center gap-2.5"
            >
              <span className="text-red-400 text-xs font-sans tracking-wide">{errorMsg}</span>
            </motion.div>
          )}

          {successMsg && !errorMsg && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 mb-5 flex items-center gap-2.5"
            >
              <span className="text-green-400 text-xs font-sans tracking-wide">{successMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Auth Forms */}
        <AnimatePresence mode="wait">
          {!otpSent ? (
            <motion.form
              key="email-form"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleSendOtp}
              className="space-y-5"
            >
              <div>
                <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-sm rounded-lg p-3 outline-none transition-all duration-300 font-sans tracking-wide shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]"
                  placeholder="eg: pakoda@kore.net"
                  required
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={formLoading}
                  className="btn-primary w-full cursor-pointer py-3 text-xs tracking-[0.25em]"
                >
                  {formLoading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
                      <span>CONNECTING MAINFRAME...</span>
                    </div>
                  ) : (
                    <span>SEND ACCESS KEY</span>
                  )}
                </button>
              </div>
            </motion.form>
          ) : (
            <motion.form
              key="otp-form"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              onSubmit={handleVerifyOtp}
              className="space-y-5"
            >
              <div>
                <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                  Verification Code (6-Digit OTP)
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ""))}
                  className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-center text-lg tracking-[0.5em] font-mono rounded-lg p-3 outline-none transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]"
                  placeholder="••••••"
                  required
                />
              </div>

              {/* Developer OTP display sandbox indicator */}
              {devCode && (
                <div className="text-[10px] text-[var(--accent-color)] font-mono tracking-wider bg-[rgba(var(--accent-color-rgb),0.07)] border border-[rgba(var(--accent-color-rgb),0.2)] p-2.5 rounded-lg text-center my-3 text-glow-accent">
                  [SECURITY BYPASS] DEV OTP: {devCode}
                </div>
              )}

              <div className="pt-2 flex flex-col gap-3">
                <button
                  type="submit"
                  disabled={formLoading}
                  className="btn-primary w-full cursor-pointer py-3 text-xs tracking-[0.25em]"
                >
                  {formLoading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
                      <span>DECRYPTING IDENTITY...</span>
                    </div>
                  ) : (
                    <span>VERIFY & DE-ENCRYPT</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setSuccessMsg("");
                    setDevCode("");
                    setOtp("");
                  }}
                  className="text-[9px] font-heading tracking-widest text-center uppercase text-gray-500 hover:text-gray-300 transition-colors mt-2"
                >
                  Change Email Address
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </main>
  );
}

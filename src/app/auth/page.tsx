"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";
import ParticleField from "@/components/ParticleField";
import Navbar from "@/components/Navbar";

export default function AuthPage() {
  const { user, loading, login, signup, loginWithGoogle } = useAuth();
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  
  // Form states
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Status states
  const [formLoading, setFormLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setFormLoading(true);

    if (isSignUp) {
      // Validate Sign Up
      if (!email.trim() || !username.trim() || !password.trim() || !phoneNumber.trim()) {
        setErrorMsg("All fields are required.");
        setFormLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg("Passwords do not match.");
        setFormLoading(false);
        return;
      }
      if (password.length < 6) {
        setErrorMsg("Password must be at least 6 characters.");
        setFormLoading(false);
        return;
      }

      const res = await signup(email, username, password, phoneNumber);
      if (res.success) {
        router.push("/dashboard");
      } else {
        setErrorMsg(res.error || "An error occurred during sign up.");
      }
    } else {
      // Validate Sign In
      if (!email.trim() || !password.trim()) {
        setErrorMsg("All fields are required.");
        setFormLoading(false);
        return;
      }

      const res = await login(email, password);
      if (res.success) {
        router.push("/dashboard");
      } else {
        setErrorMsg(res.error || "Invalid credentials.");
      }
    }
    setFormLoading(false);
  };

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
            {isSignUp ? "Create Player Identity" : "De-encrypt Session"}
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-white/5 mb-6 relative">
          <button
            onClick={() => {
              setIsSignUp(false);
              setErrorMsg("");
            }}
            className={`flex-1 pb-3 text-xs font-heading tracking-widest text-center uppercase transition-all duration-300 cursor-pointer ${
              !isSignUp ? "text-[var(--accent-color)] text-glow-accent" : "text-gray-500 hover:text-gray-300"
            }`}
          >
            Access
          </button>
          <button
            onClick={() => {
              setIsSignUp(true);
              setErrorMsg("");
            }}
            className={`flex-1 pb-3 text-xs font-heading tracking-widest text-center uppercase transition-all duration-300 cursor-pointer ${
              isSignUp ? "text-[var(--accent-color)] text-glow-accent" : "text-gray-500 hover:text-gray-300"
            }`}
          >
            Register
          </button>

          {/* Underline slider */}
          <motion.div
            className="absolute bottom-0 h-[2px] bg-[var(--accent-color)]"
            animate={{ left: isSignUp ? "50%" : "0%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            style={{ width: "50%", boxShadow: "0 0 10px var(--accent-color)" }}
          />
        </div>

        {/* Error message */}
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
        </AnimatePresence>

        {/* Auth Forms */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
              {isSignUp ? "Email Address" : "Email or Username"}
            </label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-sm rounded-lg p-3 outline-none transition-all duration-300 font-sans tracking-wide shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]"
              placeholder={isSignUp ? "eg: pakoda@kore.net" : "eg: Username or Email"}
              required
            />
          </div>

          {isSignUp && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="space-y-4 overflow-hidden"
            >
              <div>
                <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-sm rounded-lg p-3 outline-none transition-all duration-300 font-sans tracking-wide shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]"
                  placeholder="eg: PAKODA_VALORANT"
                  required={isSignUp}
                />
              </div>

              <div>
                <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-sm rounded-lg p-3 outline-none transition-all duration-300 font-sans tracking-wide shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]"
                  placeholder="eg: +91 98765 43210"
                  required={isSignUp}
                />
              </div>
            </motion.div>
          )}

          <div>
            <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-sm rounded-lg p-3 outline-none transition-all duration-300 font-sans tracking-wide shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]"
              placeholder="••••••••"
              required
            />
          </div>

          {isSignUp && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="space-y-4 overflow-hidden"
            >
              <div>
                <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-sm rounded-lg p-3 outline-none transition-all duration-300 font-sans tracking-wide shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]"
                  placeholder="••••••••"
                  required={isSignUp}
                />
              </div>
            </motion.div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={formLoading}
              className="btn-primary w-full cursor-pointer py-3 text-xs tracking-[0.25em]"
            >
              {formLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
                  <span>DECRYPTING...</span>
                </div>
              ) : (
                <span>{isSignUp ? "INITIALIZE" : "DE-ENCRYPT SESSION"}</span>
              )}
            </button>
          </div>
        </form>

        <div className="relative flex items-center justify-center my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/5"></div>
          </div>
          <span className="relative z-10 px-3 bg-[#0c0515]/90 text-[9px] font-heading tracking-widest text-gray-500 uppercase">
            Or Sync With Matrix
          </span>
        </div>

        <button
          type="button"
          onClick={handleGoogleAuth}
          disabled={formLoading}
          className="w-full flex items-center justify-center gap-3 py-3 rounded-lg border border-[rgba(var(--accent-color-rgb),0.2)] bg-black/30 text-white text-xs font-heading tracking-wider hover:bg-[rgba(var(--accent-color-rgb),0.05)] hover:border-[rgba(var(--accent-color-rgb),0.4)] hover:shadow-[0_0_15px_rgba(var(--accent-color-rgb),0.1)] transition-all duration-300 cursor-pointer disabled:opacity-40"
        >
          <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
          </svg>
          <span>{isSignUp ? "INITIALIZE WITH GOOGLE" : "DE-ENCRYPT VIA GOOGLE"}</span>
        </button>
      </motion.div>
    </main>
  );
}

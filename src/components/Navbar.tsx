"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCyberTheme } from "@/lib/CyberThemeContext";
import { useAuth } from "@/lib/AuthContext";
import { useCyberAudio } from "@/lib/CyberAudioContext";
import Link from "next/link";

interface NavLink {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const navLinks: NavLink[] = [
  {
    label: "Tournaments",
    href: "#events",
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
      </svg>
    ),
  },
  {
    label: "Schedule",
    href: "#schedule",
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
  },
  {
    label: "Clips",
    href: "#clips",
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 002 2h2a2.5 2.5 0 002.5-2.5V10a2 2 0 00-2-2h-1.5a2 2 0 01-2-2V4.5A2.5 2.5 0 0010.5 2h-1.5a3 3 0 00-3 3v.15" />
      </svg>
    ),
  },
  {
    label: "Team",
    href: "#team-members",
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
      </svg>
    ),
  },
  {
    label: "Enquire",
    href: "#enquiry",
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    label: "Reviews",
    href: "#reviews",
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
  {
    label: "Merch",
    href: "/merch",
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
      </svg>
    ),
  },
];

export default function Navbar() {
  const { navStyle } = useCyberTheme();
  const { user, logout } = useAuth();
  const { isMuted, setIsMuted, playClick, playSelect } = useCyberAudio();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const scrollTo = (href: string) => {
    setMenuOpen(false);
    if (href.startsWith("/")) {
      window.location.href = href;
      return;
    }
    if (typeof window !== "undefined" && window.location.pathname !== "/") {
      window.location.href = "/" + href;
      return;
    }
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const isNavSolid = scrolled || navStyle === "solid";

  return (
    <nav
      ref={navRef}
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        isNavSolid
          ? "bg-[rgba(6,1,10,0.85)] backdrop-blur-xl border-b border-[rgba(var(--accent-color-rgb),0.15)] shadow-[0_4px_30px_rgba(0,0,0,0.5)]"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`flex items-center justify-between transition-all duration-300 ${
          scrolled ? "h-14" : "h-16 lg:h-20"
        }`}>
          {/* Logo */}
          <button
            onClick={() => {
              if (typeof window !== "undefined" && window.location.pathname !== "/") {
                window.location.href = "/";
              } else {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            className="flex items-center gap-2 group cursor-pointer relative"
          >
            <div 
              className="relative h-10 w-36 flex items-center transition-all duration-300"
              style={{ mixBlendMode: "screen" }}
            >
              {/* Full logo banner (scroll: hidden) */}
              <img
                src="/kore-banner.png"
                alt="KØRE"
                className={`h-full object-contain absolute left-0 transition-all duration-300 ${
                  scrolled 
                    ? "opacity-0 -translate-x-10 scale-75 pointer-events-none" 
                    : "opacity-100 translate-x-0 scale-100"
                }`}
              />
              {/* Logo icon (scroll: visible) */}
              <img
                src="/kore-logo.png"
                alt="KØRE Logo"
                className={`h-9 w-9 object-contain absolute left-0 transition-all duration-300 ${
                  scrolled 
                    ? "opacity-100 translate-x-0 scale-100" 
                    : "opacity-0 -translate-x-10 scale-75 pointer-events-none"
                }`}
              />
            </div>
          </button>

          {/* Links */}
          <div className="hidden lg:flex items-center gap-2">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onMouseEnter={playClick}
                onClick={() => {
                  playSelect();
                  scrollTo(link.href);
                }}
                className={`relative px-4 py-2 text-xs font-heading tracking-[0.2em] uppercase text-gray-400 hover:text-white transition-all duration-300 group cursor-pointer flex items-center justify-center ${
                  scrolled 
                    ? "w-10 h-10 rounded-full bg-[rgba(10,5,20,0.6)] border border-white/5 hover:border-[rgba(var(--accent-color-rgb),0.3)] shadow-[inset_0_0_10px_rgba(255,255,255,0.02)]" 
                    : ""
                }`}
                title={link.label}
              >
                {scrolled ? (
                  <span className="text-[var(--accent-color)] text-glow-accent scale-110 transition-transform duration-300">
                    {link.icon}
                  </span>
                ) : (
                  <span>{link.label}</span>
                )}
                
                {!scrolled && (
                  <span
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[2px] bg-[var(--accent-color)] group-hover:w-[60%] transition-all duration-300"
                    style={{
                      boxShadow: "0 0 10px var(--accent-color)",
                    }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* CTA & Mobile trigger */}
          <div className="flex items-center gap-4">
            {/* Audio Synth Equalizer Mute/Unmute Toggle */}
            <button
              onClick={() => {
                const targetMute = !isMuted;
                setIsMuted(targetMute);
                if (!targetMute) {
                  // Play dynamic sound upon unmute confirmation
                  setTimeout(() => playSelect(), 50);
                }
              }}
              onMouseEnter={playClick}
              className="w-10 h-10 rounded-full flex items-center justify-center border border-white/5 hover:border-[rgba(var(--accent-color-rgb),0.25)] bg-[rgba(10,5,20,0.65)] hover:bg-[rgba(var(--accent-color-rgb),0.05)] cursor-pointer transition-all duration-300 shadow-[inset_0_0_10px_rgba(255,255,255,0.02)]"
              title={isMuted ? "Unmute Tactical Ambience" : "Mute Ambience"}
            >
              {isMuted ? (
                <svg className="w-4.5 h-4.5 text-gray-500 hover:text-gray-300 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                </svg>
              ) : (
                <div className="flex items-end gap-[3px] h-3.5">
                  <span className="w-[2.5px] h-2.5 bg-[var(--accent-color)] rounded-full animate-[bounce_0.9s_infinite]" style={{ animationDelay: '0.1s' }} />
                  <span className="w-[2.5px] h-3.5 bg-[var(--accent-color)] rounded-full animate-[bounce_0.7s_infinite]" style={{ animationDelay: '0.3s' }} />
                  <span className="w-[2.5px] h-1.5 bg-[var(--accent-color)] rounded-full animate-[bounce_0.8s_infinite]" style={{ animationDelay: '0s' }} />
                  <span className="w-[2.5px] h-3 bg-[var(--accent-color)] rounded-full animate-[bounce_0.6s_infinite]" style={{ animationDelay: '0.2s' }} />
                </div>
              )}
            </button>

            {user ? (
              <div className="relative flex items-center gap-4" ref={dropdownRef}>
                <Link
                  href="/dashboard"
                  className={`hidden sm:inline-flex btn-primary text-[10px] tracking-[0.2em] py-2.5 px-6 cursor-pointer transition-all duration-300 ${
                    scrolled ? "scale-90" : ""
                  }`}
                >
                  <span>DASHBOARD</span>
                </Link>

                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="w-10 h-10 rounded-full flex items-center justify-center font-heading text-sm font-semibold tracking-wider bg-gradient-to-r from-[var(--accent-color)] to-[var(--cta-color)] border border-[rgba(var(--accent-color-rgb),0.3)] shadow-[0_0_15px_rgba(var(--accent-color-rgb),0.2)] hover:shadow-[0_0_25px_rgba(var(--accent-color-rgb),0.4)] transition-all duration-300 cursor-pointer"
                >
                  {user.username.charAt(0).toUpperCase()}
                </button>
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 top-full mt-3 w-48 glass rounded-xl overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.8)] border border-[rgba(var(--accent-color-rgb),0.25)] z-50 py-2"
                    >
                      <div className="px-4 py-2 border-b border-white/5">
                        <p className="text-[10px] text-gray-500 font-heading tracking-widest uppercase">Logged in as</p>
                        <p className="text-xs text-[var(--accent-color)] font-heading tracking-wider truncate font-semibold">{user.username}</p>
                      </div>
                      <Link
                        href="/dashboard"
                        onClick={() => setUserMenuOpen(false)}
                        className="block w-full text-left px-4 py-2.5 text-xs font-heading tracking-widest text-gray-300 hover:text-white hover:bg-[rgba(var(--accent-color-rgb),0.08)] transition-all duration-300"
                      >
                        PORTAL
                      </Link>
                      <button
                        onClick={async () => {
                          setUserMenuOpen(false);
                          await logout();
                          window.location.href = "/";
                        }}
                        className="block w-full text-left px-4 py-2.5 text-xs font-heading tracking-widest text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all duration-300 cursor-pointer border-none"
                      >
                        DEAUTH
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/auth"
                  className="px-4 py-2 text-xs font-heading tracking-[0.2em] uppercase text-gray-400 hover:text-white transition-all duration-300 cursor-pointer"
                >
                  SIGN IN
                </Link>
                <button
                  onClick={() => scrollTo("#events")}
                  className={`hidden sm:inline-flex btn-primary text-[10px] tracking-[0.2em] py-2.5 px-6 cursor-pointer transition-all duration-300 ${
                    scrolled ? "scale-90" : ""
                  }`}
                >
                  <span>PLAY NOW</span>
                </button>
              </div>
            )}

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden relative w-8 h-8 flex items-center justify-center cursor-pointer"
            >
              <div className="flex flex-col gap-1.5">
                <motion.span
                  animate={menuOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
                  className="block w-6 h-[2px] bg-white rounded"
                />
                <motion.span
                  animate={menuOpen ? { opacity: 0 } : { opacity: 1 }}
                  className="block w-6 h-[2px] bg-white rounded"
                />
                <motion.span
                  animate={menuOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
                  className="block w-6 h-[2px] bg-white rounded"
                />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden glass border-t border-[rgba(var(--accent-color-rgb),0.15)] overflow-hidden bg-[rgba(6,1,10,0.95)]"
          >
            <div className="px-4 py-5 space-y-2">
              {navLinks.map((link) => (
                <button
                  key={link.label}
                  onClick={() => scrollTo(link.href)}
                  className="block w-full text-left px-4 py-3 text-xs font-heading tracking-[0.25em] uppercase text-gray-400 hover:text-white hover:bg-[rgba(var(--accent-color-rgb),0.07)] rounded-lg transition-all duration-300 cursor-pointer flex items-center gap-3"
                >
                  <span className="text-[var(--accent-color)]">{link.icon}</span>
                  <span>{link.label}</span>
                </button>
              ))}
              
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="block w-full text-left px-4 py-3 text-xs font-heading tracking-[0.25em] uppercase text-[var(--accent-color)] hover:bg-[rgba(var(--accent-color-rgb),0.07)] rounded-lg transition-all duration-300 border-t border-white/5 pt-4 mt-4"
                  >
                    PORTAL
                  </Link>
                  <button
                    onClick={async () => {
                      setMenuOpen(false);
                      await logout();
                      window.location.href = "/";
                    }}
                    className="block w-full text-left px-4 py-3 text-xs font-heading tracking-[0.25em] uppercase text-red-400 hover:bg-red-500/10 rounded-lg transition-all duration-300 cursor-pointer border-none"
                  >
                    LOG OUT
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/auth"
                    onClick={() => setMenuOpen(false)}
                    className="block w-full text-left px-4 py-3 text-xs font-heading tracking-[0.25em] uppercase text-gray-400 hover:text-white hover:bg-[rgba(var(--accent-color-rgb),0.07)] rounded-lg transition-all duration-300 border-t border-white/5 pt-4 mt-4"
                  >
                    SIGN IN
                  </Link>
                  <button
                    onClick={() => scrollTo("#events")}
                    className="w-full mt-3 btn-primary text-xs py-3 cursor-pointer"
                  >
                    <span>PLAY NOW</span>
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

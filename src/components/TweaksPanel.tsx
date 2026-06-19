"use client";

import React, { useState } from "react";
import { useCyberTheme, AccentColor, CtaColor, HeroStyle, NavStyle, GraphicsMode } from "@/lib/CyberThemeContext";
import { useCyberAudio } from "@/lib/CyberAudioContext";

export default function TweaksPanel() {
  const {
    accentColor,
    setAccentColor,
    ctaColor,
    setCtaColor,
    heroStyle,
    setHeroStyle,
    navStyle,
    setNavStyle,
    graphicsMode,
    setGraphicsMode,
  } = useCyberTheme();

  const { isMuted, setIsMuted, playSelect } = useCyberAudio();

  const [isOpen, setIsOpen] = useState(true);

  const accentOptions: { value: AccentColor; label: string; bg: string }[] = [
    { value: "rgb", label: "RGB Cycle", bg: "bg-gradient-to-r from-red-500 via-green-500 to-blue-500 animate-[spin_3s_linear_infinite]" },
    { value: "red", label: "Red", bg: "bg-[#ff3333]" },
    { value: "cyan", label: "Cyan", bg: "bg-[#00f3ff]" },
    { value: "magenta", label: "Pink", bg: "bg-[#ff00d4]" },
    { value: "purple", label: "Purple", bg: "bg-[#a855f7]" },
    { value: "amber", label: "Gold", bg: "bg-[#ffaa00]" },
    { value: "green", label: "Green", bg: "bg-[#39ff14]" },
  ];

  const ctaOptions: { value: CtaColor; label: string; bg: string }[] = [
    { value: "pink", label: "Crimson", bg: "bg-[#ff0055]" },
    { value: "cyan", label: "Cyan", bg: "bg-[#00f3ff]" },
    { value: "purple", label: "Purple", bg: "bg-[#a855f7]" },
  ];

  const heroOptions: { value: HeroStyle; label: string }[] = [
    { value: "NO LAWS.\nNO LIMITS.", label: "No Laws. No Limits." },
    { value: "UNLEASH\nTHE BLADE.", label: "Unleash the Blade." },
    { value: "NEON CITY.\nDARK SOUL.", label: "Neon City. Dark Soul." },
  ];

  const handleMuteToggle = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (!nextMuted) {
      setTimeout(() => {
        playSelect();
      }, 50);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-[99] flex items-center justify-center gap-2 px-4 py-3 bg-[rgba(10,5,20,0.85)] border border-[rgba(0,243,255,0.4)] rounded-lg text-xs font-heading tracking-widest text-[#00f3ff] hover:bg-[rgba(0,243,255,0.1)] transition-all duration-300 shadow-[0_0_20px_rgba(0,243,255,0.2)] cursor-pointer"
      >
        <span>✦</span> OPEN TWEAKS
      </button>
    );
  }

  return (
    <div
      className="fixed bottom-6 right-6 z-[99] w-[320px] max-w-[calc(100vw-2rem)] bg-[rgba(8,3,15,0.85)] backdrop-blur-xl border border-[rgba(139,47,201,0.25)] p-5 rounded-lg transition-all duration-500 hover:border-[rgba(var(--accent-color-rgb),0.4)] shadow-[0_4px_30px_rgba(0,0,0,0.4),0_0_30px_rgba(var(--accent-color-rgb),0.05)]"
      style={{
        boxShadow: `0 8px 32px 0 rgba(0, 0, 0, 0.4), 0 0 20px 0 rgba(var(--accent-color-rgb), 0.1)`,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[rgba(139,47,201,0.15)] pb-3 mb-4">
        <h3 className="text-xs font-heading font-bold tracking-[0.25em] text-white flex items-center gap-2">
          <span className="text-[var(--accent-color)] font-normal animate-pulse">✦</span> TWEAKS
        </h3>
        <button
          onClick={() => setIsOpen(false)}
          className="text-gray-400 hover:text-white text-xs transition-colors duration-200 cursor-pointer"
        >
          ✕
        </button>
      </div>

      <div className="space-y-4">
        {/* Accent Color Section */}
        <div>
          <label className="block text-[10px] font-heading tracking-widest text-gray-500 uppercase mb-2">
            Accent Colour
          </label>
          <div className="flex flex-wrap gap-2">
            {accentOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setAccentColor(opt.value)}
                className={`w-7 h-7 rounded-full flex items-center justify-center border transition-all duration-300 cursor-pointer ${opt.bg} ${
                  accentColor === opt.value
                    ? "border-white scale-110 shadow-[0_0_12px_rgba(255,255,255,0.4)]"
                    : "border-transparent opacity-60 hover:opacity-100 hover:scale-105"
                }`}
                title={opt.label}
              >
                {accentColor === opt.value && (
                  <div className="w-1.5 h-1.5 bg-black rounded-full" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* CTA Color Section */}
        <div>
          <label className="block text-[10px] font-heading tracking-widest text-gray-500 uppercase mb-2">
            CTA Colour
          </label>
          <div className="flex flex-wrap gap-2">
            {ctaOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setCtaColor(opt.value)}
                className={`w-7 h-7 rounded-full flex items-center justify-center border transition-all duration-300 cursor-pointer ${opt.bg} ${
                  ctaColor === opt.value
                    ? "border-white scale-110 shadow-[0_0_12px_rgba(255,255,255,0.4)]"
                    : "border-transparent opacity-60 hover:opacity-100 hover:scale-105"
                }`}
                title={opt.label}
              >
                {ctaColor === opt.value && (
                  <div className="w-1.5 h-1.5 bg-black rounded-full" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Hero H1 Style Dropdown */}
        <div>
          <label className="block text-[10px] font-heading tracking-widest text-gray-500 uppercase mb-2">
            Hero H1 Style
          </label>
          <select
            value={heroStyle}
            onChange={(e) => setHeroStyle(e.target.value as HeroStyle)}
            className="w-full text-xs bg-[rgba(10,5,20,0.85)] border border-[rgba(139,47,201,0.25)] text-gray-200 rounded px-2.5 py-2 outline-none focus:border-[var(--accent-color)] transition-colors duration-300 font-sans cursor-pointer"
          >
            {heroOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Nav Style Dropdown */}
        <div>
          <label className="block text-[10px] font-heading tracking-widest text-gray-500 uppercase mb-2">
            Nav Style
          </label>
          <select
            value={navStyle}
            onChange={(e) => setNavStyle(e.target.value as NavStyle)}
            className="w-full text-xs bg-[rgba(10,5,20,0.85)] border border-[rgba(139,47,201,0.25)] text-gray-200 rounded px-2.5 py-2 outline-none focus:border-[var(--accent-color)] transition-colors duration-300 font-sans cursor-pointer"
          >
            <option value="transparent">Transparent on scroll</option>
            <option value="solid">Solid dark blur</option>
          </select>
        </div>

        {/* Graphics Settings */}
        <div>
          <label className="block text-[10px] font-heading tracking-widest text-gray-500 uppercase mb-1">
            Graphics Quality
          </label>
          <select
            value={graphicsMode}
            onChange={(e) => setGraphicsMode(e.target.value as GraphicsMode)}
            className="w-full text-xs bg-[rgba(10,5,20,0.85)] border border-[rgba(139,47,201,0.25)] text-gray-200 rounded px-2.5 py-2 outline-none focus:border-[var(--accent-color)] transition-colors duration-300 font-sans cursor-pointer"
          >
            <option value="high">High Quality (WebGL Ninja + Rain)</option>
            <option value="performance">Performance (WebGL Ninja, No Rain/Sparks)</option>
            <option value="eco">Eco Mode (No WebGL, 0% GPU Fallback)</option>
          </select>
          <p className="text-[8px] text-gray-500 mt-1 font-sans leading-normal">
            Eco Mode unmounts WebGL completely. Best for battery saver & low-end laptops.
          </p>
        </div>

        {/* Audio Telemetry Settings */}
        <div className="border-t border-[rgba(139,47,201,0.12)] pt-4 mt-2">
          <div className="flex items-center justify-between mb-3">
            <label className="block text-[10px] font-heading tracking-widest text-gray-500 uppercase">
              Audio Telemetry
            </label>
            <span className={`text-[10px] font-mono font-bold tracking-wider transition-colors duration-500 ${isMuted ? "text-red-500" : "text-emerald-400"}`}>
              {isMuted ? "OFFLINE ✖" : "ACTIVE 🔊"}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <button
              onClick={handleMuteToggle}
              className={`w-full py-2.5 text-[10px] font-heading tracking-widest uppercase rounded transition-all duration-300 cursor-pointer border ${
                isMuted
                  ? "bg-[rgba(16,185,129,0.08)] border-emerald-500/40 text-emerald-400 hover:bg-[rgba(16,185,129,0.15)] hover:border-emerald-500/60 hover:shadow-[0_0_12px_rgba(16,185,129,0.2)]"
                  : "bg-[rgba(239,68,68,0.08)] border-red-500/40 text-red-400 hover:bg-[rgba(239,68,68,0.15)] hover:border-red-500/60 hover:shadow-[0_0_12px_rgba(239,68,68,0.2)]"
              }`}
            >
              {isMuted ? "✦ ENABLE INTERACTIVE SOUND" : "✖ MUTE SOUND EFFECTS"}
            </button>
            <p className="text-[8px] text-gray-500 mt-1 font-sans leading-normal">
              Controls ambient cyber synthesizer drones & hover UI sound effects.
            </p>
          </div>
        </div>
      </div>
      <div className="text-[8px] font-mono text-gray-600 mt-4 text-center uppercase tracking-wider">
        Hover elements for interactive audio telemetry
      </div>
    </div>
  );
}

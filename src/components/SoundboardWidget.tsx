"use client";

import React, { useState } from "react";
import { usePookie } from "@/lib/PookieContext";

export default function SoundboardWidget() {
  const { settings } = usePookie();
  const [isOpen, setIsOpen] = useState(false);

  if (!settings?.soundboard) return null;

  const playChime = (ctx: AudioContext) => {
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.08);

      gain.gain.setValueAtTime(0, now + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.04, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.45);
    });
  };

  const playGlitch = (ctx: AudioContext) => {
    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.15; // 150ms noise
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1800, now);
    filter.Q.setValueAtTime(4.0, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + 0.15);
  };

  const playBass = (ctx: AudioContext) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(65.41, now); // C2 sub-bass
    osc.frequency.exponentialRampToValueAtTime(32.70, now + 0.8); // sweep down

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.95);
  };

  const playLaser = (ctx: AudioContext) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(1800, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.35);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1000, now);

    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.45);
  };

  const playWarning = (ctx: AudioContext) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.setValueAtTime(220, now + 0.12);

    gain.gain.setValueAtTime(0.05, now);
    gain.gain.setValueAtTime(0.001, now + 0.1);
    gain.gain.setValueAtTime(0.05, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  };

  const playArpeggio = (ctx: AudioContext) => {
    const now = ctx.currentTime;
    const chord = [220.00, 261.63, 329.63, 440.00]; // A3, C4, E4, A4
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.12);

      gain.gain.setValueAtTime(0, now + i * 0.12);
      gain.gain.linearRampToValueAtTime(0.05, now + i * 0.12 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.5);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.55);
    });
  };

  const handleTrigger = (type: string) => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      if (type === "chime") playChime(ctx);
      else if (type === "glitch") playGlitch(ctx);
      else if (type === "bass") playBass(ctx);
      else if (type === "laser") playLaser(ctx);
      else if (type === "warning") playWarning(ctx);
      else if (type === "arp") playArpeggio(ctx);
    } catch (e) {
      console.error("Web Audio trigger failure:", e);
    }
  };

  return (
    <div className="fixed bottom-6 left-6 z-[9980] flex flex-col items-start gap-3">
      {isOpen ? (
        <div className="w-72 glass border border-[#ff00d4]/30 rounded-2xl p-4 shadow-[0_0_30px_rgba(255,0,212,0.15)] flex flex-col gap-3 relative animate-fadeIn">
          {/* Corner highlights */}
          <div className="absolute top-0 left-0 w-4 h-[1px] bg-[#ff00d4]" />
          <div className="absolute top-0 left-0 w-[1px] h-4 bg-[#ff00d4]" />
          <div className="absolute bottom-0 right-0 w-4 h-[1px] bg-[#00f3ff]" />
          <div className="absolute bottom-0 right-0 w-[1px] h-4 bg-[#00f3ff]" />

          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div>
              <h5 className="font-heading text-[10px] font-black text-white tracking-widest uppercase flex items-center gap-1.5">
                <span className="text-[#ff00d4] animate-pulse">🌸</span> Telemetry Soundboard
              </h5>
              <p className="text-[7px] text-gray-500 font-mono tracking-wider uppercase">Princess Synth Module</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-[9px] font-heading text-gray-400 hover:text-white px-2 py-0.5 border border-white/10 hover:border-white/20 rounded bg-white/5 cursor-pointer uppercase tracking-wider transition-all"
            >
              HIDE
            </button>
          </div>

          {/* Soundboard grid */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: "chime", label: "Pookie Chime", icon: "🎀", desc: "Pentatonic scale drop", color: "border-pink-500/20 text-pink-400 hover:bg-pink-500/5 hover:border-pink-500/40" },
              { id: "glitch", label: "Glitch telemetry", icon: "💥", desc: "Raw telemetry burst", color: "border-purple-500/20 text-purple-400 hover:bg-purple-500/5 hover:border-purple-500/40" },
              { id: "bass", label: "Sub bass drop", icon: "🔊", desc: "Low sub frequency drop", color: "border-red-500/20 text-red-400 hover:bg-red-500/5 hover:border-red-500/40" },
              { id: "laser", label: "Esports laser", icon: "⚡", desc: "Tactical sound slide", color: "border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/5 hover:border-cyan-500/40" },
              { id: "warning", label: "Syndicate alarm", icon: "📣", desc: "Oscillator alert sweep", color: "border-amber-500/20 text-amber-400 hover:bg-amber-500/5 hover:border-amber-500/40" },
              { id: "arp", label: "Cyber chord", icon: "🎵", desc: "Minor synth arpeggiator", color: "border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/5 hover:border-emerald-500/40" },
            ].map((pad) => (
              <button
                key={pad.id}
                onClick={() => handleTrigger(pad.id)}
                className={`flex flex-col items-center justify-center p-3 border rounded-xl cursor-pointer text-center transition-all duration-300 ${pad.color}`}
              >
                <span className="text-base mb-1">{pad.icon}</span>
                <span className="font-heading text-[9px] font-bold tracking-wide uppercase leading-none">{pad.label}</span>
                <span className="text-[6px] text-gray-500 font-mono mt-1 font-semibold leading-none">{pad.desc}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="w-12 h-12 rounded-full bg-gradient-to-br from-[#ff00d4] to-[#a855f7] border border-[#ff00d4]/40 flex items-center justify-center text-white cursor-pointer shadow-[0_0_20px_rgba(255,0,212,0.4)] hover:shadow-[0_0_30px_rgba(255,0,212,0.6)] hover:scale-105 transition-all duration-300 animate-bounce"
          style={{ animationDuration: "3s" }}
          title="Open Telemetry Soundboard"
        >
          <span className="text-lg">🎵</span>
        </button>
      )}
    </div>
  );
}

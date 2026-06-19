"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { usePookie } from "./PookieContext";

interface CyberAudio {
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  playClick: () => void;
  playSelect: () => void;
  playWarning: () => void;
  playGlitch: () => void;
}

const CyberAudioContext = createContext<CyberAudio | undefined>(undefined);

export function CyberAudioProvider({ children }: { children: React.ReactNode }) {
  const [isMuted, setIsMutedState] = useState<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  
  // Drone node references
  const droneGainRef = useRef<GainNode | null>(null);
  const osc1Ref = useRef<OscillatorNode | null>(null);
  const osc2Ref = useRef<OscillatorNode | null>(null);
  const osc3Ref = useRef<OscillatorNode | null>(null);
  const lfoRef = useRef<OscillatorNode | null>(null);
  const musicIntervalRef = useRef<any | null>(null);

  // Sync state with localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedMute = localStorage.getItem("cyber-audio-muted");
      if (savedMute !== null) {
        setIsMutedState(savedMute === "true");
      }
    }
  }, []);

  const setIsMuted = (muted: boolean) => {
    setIsMutedState(muted);
    if (typeof window !== "undefined") {
      localStorage.setItem("cyber-audio-muted", String(muted));
    }
    
    // Smoothly fade drone volume
    if (audioCtxRef.current) {
      if (audioCtxRef.current.state === "suspended" && !muted) {
        audioCtxRef.current.resume();
      }
      
      const targetVolume = muted ? 0 : 0.012;
      const droneGain = droneGainRef.current;
      if (droneGain) {
        const now = audioCtxRef.current.currentTime;
        droneGain.gain.setValueAtTime(droneGain.gain.value, now);
        droneGain.gain.linearRampToValueAtTime(targetVolume, now + 0.5); // 0.5s fade
      }
    }
  };

  const playArpeggioNote = (baseFreq: number, ctx: AudioContext) => {
    if (isMuted) return;
    const now = ctx.currentTime;
    
    // Play a sequence of 3 rapid, soft cyber-chimes in pentatonic ratios
    const scale = [1, 1.2, 1.25, 1.5, 1.667, 1.875];
    
    for (let i = 0; i < 3; i++) {
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        
        osc.type = "sine";
        const noteFreq = baseFreq * scale[Math.floor(Math.random() * scale.length)];
        osc.frequency.setValueAtTime(noteFreq, now + i * 0.3);
        
        filter.type = "peaking";
        filter.frequency.setValueAtTime(noteFreq, now + i * 0.3);
        filter.Q.setValueAtTime(10.0, now + i * 0.3);
        
        gain.gain.setValueAtTime(0, now + i * 0.3);
        gain.gain.linearRampToValueAtTime(0.004, now + i * 0.3 + 0.05); // Attack
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.3 + 0.3); // Decay
        
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now + i * 0.3);
        osc.stop(now + i * 0.3 + 0.35);
      } catch (e) {
        // Safe catch
      }
    }
  };

  // Initialize Audio Context on user interaction
  const initAudio = () => {
    if (audioCtxRef.current) return;
    
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    audioCtxRef.current = ctx;

    // Create Background Drone Synthesizer
    // We synthesize a deep space drone at A1 (55Hz) and E2 (82.4Hz) with lowpass LFO filter modulation
    const droneGain = ctx.createGain();
    // Fade in initially if not muted
    droneGain.gain.setValueAtTime(0, ctx.currentTime);
    droneGainRef.current = droneGain;
    droneGain.connect(ctx.destination);

    if (!isMuted) {
      droneGain.gain.linearRampToValueAtTime(0.012, ctx.currentTime + 1.0);
    }

    // Lowpass filter for warm subby analog feel
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(140, ctx.currentTime);
    filter.Q.setValueAtTime(4.0, ctx.currentTime);
    filter.connect(droneGain);

    // Oscillator 1 (Root: 55Hz - Triangle)
    const osc1 = ctx.createOscillator();
    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(55.0, ctx.currentTime);
    osc1.connect(filter);
    osc1Ref.current = osc1;

    // Oscillator 2 (Fifth: 82.41Hz - Sawtooth, heavily filtered)
    const osc2 = ctx.createOscillator();
    osc2.type = "sawtooth";
    osc2.frequency.setValueAtTime(82.41, ctx.currentTime);
    osc2.connect(filter);
    osc2Ref.current = osc2;

    // Oscillator 3 (Octave: 110.0Hz - Sine, very soft sub-pad)
    const osc3 = ctx.createOscillator();
    osc3.type = "sine";
    osc3.frequency.setValueAtTime(110.0, ctx.currentTime);
    osc3.connect(filter);
    osc3Ref.current = osc3;

    // LFO to modulate filter frequency for dynamic motion
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(0.08, ctx.currentTime); // very slow: ~12.5 seconds per cycle
    
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(45.0, ctx.currentTime); // modulate filter by +/- 45Hz
    
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfoRef.current = lfo;

    // Start all drone generators
    osc1.start(0);
    osc2.start(0);
    osc3.start(0);
    lfo.start(0);

    // Dynamic music sequencer (chord progression Am -> F -> C -> D)
    let chordIndex = 0;
    const chords = [
      [55.00, 82.41, 130.81],
      [43.65, 65.41, 110.00],
      [32.70, 49.00, 82.41],
      [36.71, 55.00, 92.50]
    ];

    if (musicIntervalRef.current) clearInterval(musicIntervalRef.current);
    musicIntervalRef.current = setInterval(() => {
      if (ctx.state === "suspended" || isMuted) return;
      const now = ctx.currentTime;
      chordIndex = (chordIndex + 1) % chords.length;
      const [freq1, freq2, freq3] = chords[chordIndex];
      
      try {
        if (osc1Ref.current) {
          osc1Ref.current.frequency.setValueAtTime(osc1Ref.current.frequency.value, now);
          osc1Ref.current.frequency.exponentialRampToValueAtTime(freq1, now + 1.5);
        }
        if (osc2Ref.current) {
          osc2Ref.current.frequency.setValueAtTime(osc2Ref.current.frequency.value, now);
          osc2Ref.current.frequency.exponentialRampToValueAtTime(freq2, now + 1.5);
        }
        if (osc3Ref.current) {
          osc3Ref.current.frequency.setValueAtTime(osc3Ref.current.frequency.value, now);
          osc3Ref.current.frequency.exponentialRampToValueAtTime(freq3, now + 1.5);
        }
      } catch (err) {
        // Safe check
      }
      playArpeggioNote(freq3 * 2, ctx);
    }, 4000);
  };

  // Set up listeners to initialize audio on first user click/interaction
  useEffect(() => {
    const handleInteraction = () => {
      initAudio();
      // Resume context if browser suspended it
      if (audioCtxRef.current && audioCtxRef.current.state === "suspended" && !isMuted) {
        audioCtxRef.current.resume();
      }
    };

    window.addEventListener("click", handleInteraction, { once: true });
    window.addEventListener("keydown", handleInteraction, { once: true });
    window.addEventListener("touchstart", handleInteraction, { once: true });

    return () => {
      window.removeEventListener("click", handleInteraction);
      window.removeEventListener("keydown", handleInteraction);
      window.removeEventListener("touchstart", handleInteraction);
      
      // Clean up sound nodes on unmount
      try {
        if (musicIntervalRef.current) clearInterval(musicIntervalRef.current);
        if (osc1Ref.current) osc1Ref.current.stop();
        if (osc2Ref.current) osc2Ref.current.stop();
        if (osc3Ref.current) osc3Ref.current.stop();
        if (lfoRef.current) lfoRef.current.stop();
        if (audioCtxRef.current) audioCtxRef.current.close();
      } catch (e) {
        // Safe check
      }
    };
  }, [isMuted]);

  // Sound effects players (synthesizes frequencies in real-time)

  let pookieSettings;
  try {
    const pookie = usePookie();
    pookieSettings = pookie.settings;
  } catch (e) {
    // In case PookieProvider is not mounted yet
  }
  const isPookieAudio = pookieSettings?.pookieAudio;

  const playClick = () => {
    if (isMuted || !audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    
    if (isPookieAudio) {
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
        osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.12); // slide to E6
        
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.16);
      } catch (err) {}
      return;
    }
    
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "sine";
      // Snap click frequency
      osc.frequency.setValueAtTime(1200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.04);
      
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch (err) {
      // Audio execution safe catch
    }
  };

  const playSelect = () => {
    if (isMuted || !audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    
    if (isPookieAudio) {
      const now = ctx.currentTime;
      const notes = [1046.50, 1318.51, 1567.98]; // C6, E6, G6 chime arpeggio
      notes.forEach((freq, i) => {
        try {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + i * 0.05);
          
          gain.gain.setValueAtTime(0, now + i * 0.05);
          gain.gain.linearRampToValueAtTime(0.03, now + i * 0.05 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.15);
          
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.05);
          osc.stop(now + i * 0.05 + 0.17);
        } catch (err) {}
      });
      return;
    }
    
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "sine";
      const now = ctx.currentTime;
      
      // Cyber confirm sound: double rapid tone (600Hz -> 900Hz)
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.setValueAtTime(900, now + 0.06);
      
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.setValueAtTime(0.08, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(now + 0.13);
    } catch (err) {
      // Safe catch
    }
  };

  const playWarning = () => {
    if (isMuted || !audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      // Cyber alarm beep: double square wave pulse
      osc.type = "square";
      const now = ctx.currentTime;
      
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.setValueAtTime(100, now + 0.12);
      
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.setValueAtTime(0.001, now + 0.1);
      gain.gain.setValueAtTime(0.12, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(now + 0.24);
    } catch (err) {
      // Safe catch
    }
  };

  const playGlitch = () => {
    if (isMuted || !audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    
    try {
      // Create white noise buffer dynamically
      const bufferSize = ctx.sampleRate * 0.07; // 70ms of noise
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = buffer;
      
      // Filter the noise to sound like telemetry transmission statics
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2500, ctx.currentTime);
      filter.Q.setValueAtTime(3.0, ctx.currentTime);
      
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
      
      noiseNode.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      
      noiseNode.start();
      noiseNode.stop(ctx.currentTime + 0.07);
    } catch (err) {
      // Safe catch
    }
  };

  return (
    <CyberAudioContext.Provider
      value={{
        isMuted,
        setIsMuted,
        playClick,
        playSelect,
        playWarning,
        playGlitch,
      }}
    >
      {children}
    </CyberAudioContext.Provider>
  );
}

export function useCyberAudio() {
  const context = useContext(CyberAudioContext);
  if (context === undefined) {
    throw new Error("useCyberAudio must be used within a CyberAudioProvider");
  }
  return context;
}

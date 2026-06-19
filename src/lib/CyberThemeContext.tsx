"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { usePookie } from "./PookieContext";

export type AccentColor = "cyan" | "magenta" | "purple" | "amber" | "green" | "red" | "rgb";
export type CtaColor = "pink" | "cyan" | "purple";
export type HeroStyle = "NO LAWS.\nNO LIMITS." | "UNLEASH\nTHE BLADE." | "NEON CITY.\nDARK SOUL.";
export type NavStyle = "transparent" | "solid";
export type GraphicsMode = "high" | "performance" | "eco";

export interface CyberTheme {
  accentColor: AccentColor;
  ctaColor: CtaColor;
  heroStyle: HeroStyle;
  navStyle: NavStyle;
  graphicsMode: GraphicsMode;
  isDrawing: boolean;
  setAccentColor: (color: AccentColor) => void;
  setCtaColor: (color: CtaColor) => void;
  setHeroStyle: (style: HeroStyle) => void;
  setNavStyle: (style: NavStyle) => void;
  setGraphicsMode: (mode: GraphicsMode) => void;
  setIsDrawing: (isDrawing: boolean) => void;
  drawProgressRef: React.MutableRefObject<number>;
  accentHex: string;
  accentRgb: string;
  ctaHex: string;
  ctaRgb: string;
}

function hslToRgb(h: number, s: number, l: number): { hex: string; rgb: string } {
  h /= 360;
  s /= 100;
  l /= 100;
  let r = l, g = l, b = l;
  if (s !== 0) {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const hue2rgb = (t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    r = hue2rgb(h + 1/3);
    g = hue2rgb(h);
    b = hue2rgb(h - 1/3);
  }
  const rn = Math.round(r * 255);
  const gn = Math.round(g * 255);
  const bn = Math.round(b * 255);
  const hex = "#" + [rn, gn, bn].map(x => {
    const hexStr = x.toString(16);
    return hexStr.length === 1 ? "0" + hexStr : hexStr;
  }).join("");
  return { hex, rgb: `${rn}, ${gn}, ${bn}` };
}

const accentDetails: Record<Exclude<AccentColor, "rgb">, { hex: string; rgb: string }> = {
  cyan: { hex: "#00f3ff", rgb: "0, 243, 255" },
  magenta: { hex: "#ff00d4", rgb: "255, 0, 212" },
  purple: { hex: "#a855f7", rgb: "168, 85, 247" },
  amber: { hex: "#ffaa00", rgb: "255, 170, 0" },
  green: { hex: "#39ff14", rgb: "57, 255, 20" },
  red: { hex: "#ff3333", rgb: "255, 51, 51" }, // Neon Red
};

const ctaDetails: Record<CtaColor, { hex: string; rgb: string }> = {
  pink: { hex: "#ff0055", rgb: "255, 0, 85" },
  cyan: { hex: "#00f3ff", rgb: "0, 243, 255" },
  purple: { hex: "#a855f7", rgb: "168, 85, 247" },
};

const CyberThemeContext = createContext<CyberTheme | undefined>(undefined);

export function CyberThemeProvider({ children }: { children: React.ReactNode }) {
  const [accentColor, setAccentColorState] = useState<AccentColor>("red");
  const [ctaColor, setCtaColorState] = useState<CtaColor>("pink");
  const [heroStyle, setHeroStyleState] = useState<HeroStyle>("NO LAWS.\nNO LIMITS.");
  const [navStyle, setNavStyleState] = useState<NavStyle>("transparent");
  const [graphicsMode, setGraphicsModeState] = useState<GraphicsMode>("high");
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  
  // High-frequency animation values are stored in a Ref to bypass React renders completely
  const drawProgressRef = useRef<number>(0);

  // Sync state from localStorage on mount (hydration safe)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedAccent = localStorage.getItem("cyber-accent-color") as AccentColor;
      if (savedAccent && ["cyan", "magenta", "purple", "amber", "green", "red"].includes(savedAccent)) {
        setAccentColorState(savedAccent);
      }
      
      const savedCta = localStorage.getItem("cyber-cta-color") as CtaColor;
      if (savedCta && ["pink", "cyan", "purple"].includes(savedCta)) {
        setCtaColorState(savedCta);
      }

      const savedHero = localStorage.getItem("cyber-hero-style") as HeroStyle;
      if (savedHero) {
        setHeroStyleState(savedHero);
      }

      const savedNav = localStorage.getItem("cyber-nav-style") as NavStyle;
      if (savedNav && ["transparent", "solid"].includes(savedNav)) {
        setNavStyleState(savedNav);
      }

      const savedMode = localStorage.getItem("cyber-graphics-mode") as GraphicsMode;
      if (savedMode && ["high", "performance", "eco"].includes(savedMode)) {
        setGraphicsModeState(savedMode);
      } else {
        // Auto-detect 2GB RAM or mobile devices
        const isLowRAM = (navigator as any).deviceMemory !== undefined && (navigator as any).deviceMemory <= 2;
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        
        if (isLowRAM || isMobile) {
          setGraphicsModeState("eco");
          localStorage.setItem("cyber-graphics-mode", "eco");
        } else {
          setGraphicsModeState("high");
        }
      }
    }
  }, []);

  const setAccentColor = (color: AccentColor) => {
    setAccentColorState(color);
    if (typeof window !== "undefined") {
      localStorage.setItem("cyber-accent-color", color);
      localStorage.setItem("cyber-theme-customized", "true");
    }
  };

  const setCtaColor = (color: CtaColor) => {
    setCtaColorState(color);
    if (typeof window !== "undefined") {
      localStorage.setItem("cyber-cta-color", color);
    }
  };

  const setHeroStyle = (style: HeroStyle) => {
    setHeroStyleState(style);
    if (typeof window !== "undefined") {
      localStorage.setItem("cyber-hero-style", style);
    }
  };

  const setNavStyle = (style: NavStyle) => {
    setNavStyleState(style);
    if (typeof window !== "undefined") {
      localStorage.setItem("cyber-nav-style", style);
    }
  };

  const setGraphicsMode = (mode: GraphicsMode) => {
    setGraphicsModeState(mode);
    if (typeof window !== "undefined") {
      localStorage.setItem("cyber-graphics-mode", mode);
    }
  };

  let pookieSettings;
  try {
    const pookie = usePookie();
    pookieSettings = pookie.settings;
  } catch (e) {
    // In case PookieProvider is not mounted yet
  }
  const isPinkLocked = pookieSettings?.pinkThemeLock;

  const accentHex = isPinkLocked ? "#ff00d4" : (accentColor === "rgb" ? "#ff3333" : accentDetails[accentColor].hex);
  const accentRgb = isPinkLocked ? "255, 0, 212" : (accentColor === "rgb" ? "255, 51, 51" : accentDetails[accentColor].rgb);
  const ctaHex = ctaDetails[ctaColor].hex;
  const ctaRgb = ctaDetails[ctaColor].rgb;

  // Set Accent CSS variables whenever accent changes (if not in RGB dynamic mode, or if pink theme lock overrides)
  useEffect(() => {
    if (accentColor === "rgb" && !isPinkLocked) return;
    const root = document.documentElement;
    root.style.setProperty("--accent-color", accentHex);
    root.style.setProperty("--accent-color-rgb", accentRgb);
  }, [accentColor, accentHex, accentRgb, isPinkLocked]);

  // Set CTA CSS variables whenever CTA changes
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--cta-color", ctaHex);
    root.style.setProperty("--cta-color-rgb", ctaRgb);
  }, [ctaHex, ctaRgb]);

  // RGB Breathing/Cycling animation loop
  useEffect(() => {
    if (accentColor !== "rgb" || isPinkLocked) return;

    let animFrameId: number;
    const speed = 0.035; // smooth cycling speed

    const updateRgbTheme = (time: number) => {
      const hue = (time * speed) % 360;
      const { hex, rgb } = hslToRgb(hue, 100, 50);
      
      const root = document.documentElement;
      root.style.setProperty("--accent-color", hex);
      root.style.setProperty("--accent-color-rgb", rgb);

      animFrameId = requestAnimationFrame(updateRgbTheme);
    };

    animFrameId = requestAnimationFrame(updateRgbTheme);

    return () => {
      cancelAnimationFrame(animFrameId);
    };
  }, [accentColor, isPinkLocked]);

  return (
    <CyberThemeContext.Provider
      value={{
        accentColor,
        ctaColor,
        heroStyle,
        navStyle,
        graphicsMode,
        isDrawing,
        setAccentColor,
        setCtaColor,
        setHeroStyle,
        setNavStyle,
        setGraphicsMode,
        setIsDrawing,
        drawProgressRef,
        accentHex,
        accentRgb,
        ctaHex,
        ctaRgb,
      }}
    >
      {children}
    </CyberThemeContext.Provider>
  );
}

export function useCyberTheme() {
  const context = useContext(CyberThemeContext);
  if (context === undefined) {
    throw new Error("useCyberTheme must be used within a CyberThemeProvider");
  }
  return context;
}

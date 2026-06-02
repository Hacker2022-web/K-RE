"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";

export type AccentColor = "cyan" | "magenta" | "purple" | "amber" | "green";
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

const accentDetails: Record<AccentColor, { hex: string; rgb: string }> = {
  cyan: { hex: "#00f3ff", rgb: "0, 243, 255" },
  magenta: { hex: "#ff0055", rgb: "255, 0, 85" },
  purple: { hex: "#a855f7", rgb: "168, 85, 247" },
  amber: { hex: "#ffaa00", rgb: "255, 170, 0" },
  green: { hex: "#39ff14", rgb: "57, 255, 20" },
};

const ctaDetails: Record<CtaColor, { hex: string; rgb: string }> = {
  pink: { hex: "#ff0055", rgb: "255, 0, 85" },
  cyan: { hex: "#00f3ff", rgb: "0, 243, 255" },
  purple: { hex: "#a855f7", rgb: "168, 85, 247" },
};

const CyberThemeContext = createContext<CyberTheme | undefined>(undefined);

export function CyberThemeProvider({ children }: { children: React.ReactNode }) {
  const [accentColor, setAccentColor] = useState<AccentColor>("cyan");
  const [ctaColor, setCtaColor] = useState<CtaColor>("pink");
  const [heroStyle, setHeroStyle] = useState<HeroStyle>("NO LAWS.\nNO LIMITS.");
  const [navStyle, setNavStyle] = useState<NavStyle>("transparent");
  const [graphicsMode, setGraphicsModeState] = useState<GraphicsMode>("high");
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  
  // High-frequency animation values are stored in a Ref to bypass React renders completely
  const drawProgressRef = useRef<number>(0);

  // Sync state from localStorage on mount (hydration safe)
  useEffect(() => {
    if (typeof window !== "undefined") {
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

  const setGraphicsMode = (mode: GraphicsMode) => {
    setGraphicsModeState(mode);
    if (typeof window !== "undefined") {
      localStorage.setItem("cyber-graphics-mode", mode);
    }
  };

  const accentHex = accentDetails[accentColor].hex;
  const accentRgb = accentDetails[accentColor].rgb;
  const ctaHex = ctaDetails[ctaColor].hex;
  const ctaRgb = ctaDetails[ctaColor].rgb;

  // Set CSS variables whenever the colors change
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--accent-color", accentHex);
    root.style.setProperty("--accent-color-rgb", accentRgb);
    root.style.setProperty("--cta-color", ctaHex);
    root.style.setProperty("--cta-color-rgb", ctaRgb);
  }, [accentHex, accentRgb, ctaHex, ctaRgb]);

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

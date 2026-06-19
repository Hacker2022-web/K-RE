"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { PookieSettings, Broadcast, InstagramPost } from "@/lib/db";

interface PookieContextType {
  settings: PookieSettings;
  broadcasts: Broadcast[];
  instagramPosts: InstagramPost[];
  loading: boolean;
  refresh: () => Promise<void>;
}

const PookieContext = createContext<PookieContextType | undefined>(undefined);

export function PookieProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<PookieSettings>({
    heartsRain: false,
    pinkThemeLock: false,
    pookieAudio: false,
    sakuraRain: false,
    scanlines: false,
    glitchMode: false,
    soundboard: false,
    cursorTrail: false,
  });
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);
  const [instagramPosts, setInstagramPosts] = useState<InstagramPost[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/pookie");
      const data = await res.json();
      if (data.success) {
        setSettings(data.pookieSettings || {
          heartsRain: false,
          pinkThemeLock: false,
          pookieAudio: false,
          sakuraRain: false,
          scanlines: false,
          glitchMode: false,
          soundboard: false,
          cursorTrail: false,
        });
        setBroadcasts(data.broadcasts || []);
        setInstagramPosts(data.instagramPosts || []);
      }
    } catch (err) {
      console.error("Failed to fetch pookie settings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
    // Poll settings every 10 seconds for instant response across the site
    const interval = setInterval(fetchSettings, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const body = document.body;
      if (settings?.glitchMode) {
        body.classList.add("glitch-mode-active");
      } else {
        body.classList.remove("glitch-mode-active");
      }
    }
  }, [settings?.glitchMode]);

  return (
    <PookieContext.Provider value={{ settings, broadcasts, instagramPosts, loading, refresh: fetchSettings }}>
      {children}
    </PookieContext.Provider>
  );
}

export function usePookie() {
  const context = useContext(PookieContext);
  if (context === undefined) {
    throw new Error("usePookie must be used within a PookieProvider");
  }
  return context;
}

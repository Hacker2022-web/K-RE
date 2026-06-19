"use client";

import React from "react";
import { usePookie } from "@/lib/PookieContext";

export default function ScanlineOverlay() {
  const { settings } = usePookie();

  if (!settings?.scanlines) return null;

  return (
    <>
      <style>{`
        .crt-scanlines {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: linear-gradient(
            rgba(18, 16, 16, 0) 50%,
            rgba(0, 0, 0, 0.25) 50%
          ), linear-gradient(
            90deg,
            rgba(255, 0, 0, 0.04),
            rgba(0, 255, 0, 0.01),
            rgba(0, 0, 255, 0.04)
          );
          background-size: 100% 4px, 6px 100%;
          pointer-events: none;
          z-index: 9990;
          opacity: 0.85;
          animation: crtFlicker 0.15s infinite;
        }
        @keyframes crtFlicker {
          0% { opacity: 0.83; }
          50% { opacity: 0.87; }
          100% { opacity: 0.83; }
        }
      `}</style>
      <div className="crt-scanlines" />
    </>
  );
}

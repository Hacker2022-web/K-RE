"use client";

import React from "react";
import { usePookie } from "@/lib/PookieContext";

export default function BroadcastBanner() {
  const { broadcasts } = usePookie();

  const activeBroadcasts = broadcasts.filter(b => b.active);
  if (activeBroadcasts.length === 0) return null;

  return (
    <>
      <style>{`
        @keyframes pookieMarquee {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .animate-pookie-marquee {
          display: inline-flex;
          animation: pookieMarquee 35s linear infinite;
        }
        .animate-pookie-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>
      <div className="w-full bg-[#180026] text-white py-2 px-4 overflow-hidden relative border-b border-[#ff00d4]/30 z-[100] shadow-[0_0_15px_rgba(255,0,212,0.2)]">
        {/* Glow bars */}
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#ff00d4] to-transparent" />
        
        <div className="flex overflow-hidden whitespace-nowrap">
          <div className="animate-pookie-marquee flex items-center text-xs font-semibold tracking-wider font-orbitron uppercase text-pink-500">
            {activeBroadcasts.map((b) => (
              <span key={b.id} className="mx-12 flex items-center shrink-0">
                <span className="text-[#ff00d4] mr-2 text-[10px] animate-pulse">🌸</span>
                <span className="text-white drop-shadow-[0_0_8px_rgba(255,0,212,0.6)]">{b.text}</span>
                <span className="text-[#ff00d4] ml-2 text-[10px] animate-pulse">🌸</span>
              </span>
            ))}
            {/* Repeated for seamless scroll */}
            {activeBroadcasts.map((b) => (
              <span key={`${b.id}-dup`} className="mx-12 flex items-center shrink-0">
                <span className="text-[#ff00d4] mr-2 text-[10px] animate-pulse">🌸</span>
                <span className="text-white drop-shadow-[0_0_8px_rgba(255,0,212,0.6)]">{b.text}</span>
                <span className="text-[#ff00d4] ml-2 text-[10px] animate-pulse">🌸</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

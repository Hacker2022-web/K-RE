"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const clips = [
  { 
    title: "Reflex Shot Masterclass", 
    player: "KØRE | Stryker", 
    views: "520K", 
    duration: "0:15",
    videoUrl: "https://youtube.com/shorts/84z0UwMP26c",
    thumbnailUrl: "https://img.youtube.com/vi/84z0UwMP26c/hqdefault.jpg"
  },
  { 
    title: "Sheriff 4K Entry", 
    player: "KØRE | Pakoda", 
    views: "480K", 
    duration: "0:15",
    videoUrl: "https://youtube.com/shorts/DID3NEMkV1E",
    thumbnailUrl: "https://img.youtube.com/vi/DID3NEMkV1E/hqdefault.jpg"
  },
  { 
    title: "Ace Clutch Round", 
    player: "KØRE | Stryker", 
    views: "245K", 
    duration: "0:32",
    videoUrl: "https://www.youtube.com/watch?v=MXtfqJG295o",
    thumbnailUrl: "https://img.youtube.com/vi/MXtfqJG295o/hqdefault.jpg"
  },
  { 
    title: "Ninja Defuse", 
    player: "KØRE | Vex", 
    views: "189K", 
    duration: "0:28",
    videoUrl: "https://www.youtube.com/watch?v=MXtfqJG295o",
    thumbnailUrl: "https://img.youtube.com/vi/MXtfqJG295o/hqdefault.jpg"
  },
  { 
    title: "4K Retake", 
    player: "KØRE | Phoenix", 
    views: "312K", 
    duration: "0:45",
    videoUrl: "https://www.youtube.com/watch?v=MXtfqJG295o",
    thumbnailUrl: "https://img.youtube.com/vi/MXtfqJG295o/hqdefault.jpg"
  },
  { 
    title: "Operator God", 
    player: "KØRE | Shadow", 
    views: "178K", 
    duration: "0:38",
    videoUrl: "https://www.youtube.com/watch?v=MXtfqJG295o",
    thumbnailUrl: "https://img.youtube.com/vi/MXtfqJG295o/hqdefault.jpg"
  },
  { 
    title: "Team Ace", 
    player: "KØRE | Squad", 
    views: "423K", 
    duration: "0:55",
    videoUrl: "https://www.youtube.com/watch?v=MXtfqJG295o",
    thumbnailUrl: "https://img.youtube.com/vi/MXtfqJG295o/hqdefault.jpg"
  },
  { 
    title: "Clutch 1v3", 
    player: "KØRE | Stryker", 
    views: "156K", 
    duration: "0:25",
    videoUrl: "https://www.youtube.com/watch?v=MXtfqJG295o",
    thumbnailUrl: "https://img.youtube.com/vi/MXtfqJG295o/hqdefault.jpg"
  },
  { 
    title: "Wallbang Triple", 
    player: "KØRE | Vex", 
    views: "98K", 
    duration: "0:20",
    videoUrl: "https://www.youtube.com/watch?v=MXtfqJG295o",
    thumbnailUrl: "https://img.youtube.com/vi/MXtfqJG295o/hqdefault.jpg"
  },
  { 
    title: "Post-Plant God", 
    player: "KØRE | Phoenix", 
    views: "267K", 
    duration: "0:42",
    videoUrl: "https://www.youtube.com/watch?v=MXtfqJG295o",
    thumbnailUrl: "https://img.youtube.com/vi/MXtfqJG295o/hqdefault.jpg"
  },
];

export default function ClipsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const track = trackRef.current;
      const section = sectionRef.current;
      if (!track || !section) return;

      const totalWidth = track.scrollWidth;
      const viewWidth = window.innerWidth;
      const distance = totalWidth - viewWidth;

      if (distance > 0) {
        gsap.to(track, {
          x: -distance,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            pin: true,
            scrub: 1.5,
            start: "top top",
            end: () => `+=${totalWidth}`,
            invalidateOnRefresh: true,
          },
        });
      }
    });

    return () => ctx.revert();
  }, []);

  const formatViews = (v: string) => {
    const n = parseInt(v.replace("K", ""));
    return `${n}K views`;
  };

  const handleCardClick = (url: string) => {
    if (typeof window !== "undefined") {
      window.open(url, "_blank");
    }
  };

  return (
    <section
      id="clips"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#050008]"
      style={{ height: "100vh" }}
    >
      {/* Background gradients */}
      <div className="absolute inset-0 bg-gradient-to-r from-[rgba(var(--accent-color-rgb),0.03)] via-transparent to-[rgba(var(--cta-color-rgb),0.03)] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[var(--accent-color)] rounded-full blur-[300px] opacity-[0.04] transition-colors duration-500 pointer-events-none" />

      {/* Left side title block (Stays fully on top of blur overlay) */}
      <div className="absolute top-0 left-0 w-full h-full flex items-center z-30 pointer-events-none">
        <div className="absolute left-8 lg:left-16 z-30 pointer-events-auto">
          <div className="mb-6">
            <h2 className="text-xs font-heading tracking-[0.3em] text-[var(--accent-color)] uppercase mb-4 text-glow-accent transition-colors duration-500">
              Highlights
            </h2>
            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold">
              Featured <span className="gradient-text">Clips</span>
            </h3>
          </div>
        </div>
      </div>

      {/* Left Margin Blur Overlay (z-index 20: Blurs cards passing under it, leaves title z-30 untouched) */}
      <div 
        className="absolute left-0 top-0 bottom-0 w-[310px] bg-gradient-to-r from-[#050008] via-[#050008]/85 to-transparent backdrop-blur-md pointer-events-none z-20"
        style={{
          maskImage: "linear-gradient(to right, black 70%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to right, black 70%, transparent 100%)"
        }}
      />

      {/* Clips Track Container */}
      <div className="h-full flex items-center" style={{ paddingTop: "100px" }}>
        <div 
          ref={trackRef} 
          className="flex gap-6 px-4 will-change-transform z-10" 
          style={{ paddingLeft: "330px" }}
        >
          {clips.map((clip, i) => (
            <div
              key={i}
              onClick={() => handleCardClick(clip.videoUrl)}
              className="clip-card flex-shrink-0 w-[260px] sm:w-[290px] glass-card rounded-xl overflow-hidden group cursor-pointer border border-white/5 hover:border-[rgba(var(--accent-color-rgb),0.3)] transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_0_25px_rgba(var(--accent-color-rgb),0.1)]"
            >
              {/* Card visual wrapper */}
              <div className="relative aspect-[9/16] bg-gradient-to-br from-purple-900/10 to-black flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent z-10" />
                
                {clip.thumbnailUrl ? (
                  <img
                    src={clip.thumbnailUrl}
                    alt={clip.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-85 group-hover:scale-105 transition-all duration-500"
                  />
                ) : (
                  <div
                    className="absolute inset-0 opacity-20 group-hover:opacity-40 transition-opacity duration-500"
                    style={{
                      background: `linear-gradient(135deg, rgba(var(--accent-color-rgb), 0.15), rgba(var(--cta-color-rgb), 0.15))`,
                    }}
                  />
                )}

                {/* Overlapping Play HUD indicator */}
                <div className="absolute inset-0 flex items-center justify-center z-20">
                  <div className="w-14 h-14 rounded-full glass flex items-center justify-center group-hover:scale-110 transition-transform duration-300 border border-white/10 group-hover:border-[var(--accent-color)] group-hover:shadow-[0_0_15px_rgba(var(--accent-color-rgb),0.4)]">
                    <svg className="w-5 h-5 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </div>

                {/* Duration */}
                <div className="absolute top-3 right-3 text-[9px] font-heading bg-black/70 px-2 py-0.5 rounded text-gray-300 border border-white/5 z-20">
                  {clip.duration}
                </div>

                {/* Texts */}
                <div className="absolute bottom-0 left-0 right-0 p-4 z-20">
                  <p className="text-sm font-heading text-white mb-1 tracking-wide line-clamp-1">{clip.title}</p>
                  <p className="text-xs text-gray-400 font-mono tracking-wider">/ {clip.player} /</p>
                </div>
              </div>

              {/* Card Footer details */}
              <div className="p-3 bg-black/25 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-gray-500">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span className="text-[10px] font-mono">{formatViews(clip.views)}</span>
                </div>
                
                <span className="text-[9px] font-mono text-[var(--accent-color)] opacity-60 group-hover:opacity-100 group-hover:text-glow-accent transition-all duration-300">
                  WATCH ↗
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

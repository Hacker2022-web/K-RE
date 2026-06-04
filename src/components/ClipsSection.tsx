"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const clips = [
  { 
    title: "Pakoda Reflex Shot", 
    player: "KØRE | Pakoda", 
    views: "520K", 
    duration: "0:15",
    videoUrl: "https://www.youtube.com/embed/MXtfqJG295o?si=yY4gd7RKhBnb8-r8",
    thumbnailUrl: "https://img.youtube.com/vi/MXtfqJG295o/hqdefault.jpg"
  },
  { 
    title: "Pakoda Ace Entry", 
    player: "KØRE | Pakoda", 
    views: "480K", 
    duration: "0:15",
    videoUrl: "https://www.youtube.com/embed/MXtfqJG295o?si=HrSGVwDWMAt2QAjw",
    thumbnailUrl: "https://img.youtube.com/vi/MXtfqJG295o/hqdefault.jpg"
  },
  { 
    title: "Ace Clutch Round", 
    player: "KØRE | Stryker", 
    views: "245K", 
    duration: "0:32",
    videoUrl: "https://www.youtube.com/embed/MXtfqJG295o"
  },
  { 
    title: "Ninja Defuse", 
    player: "KØRE | Vex", 
    views: "189K", 
    duration: "0:28",
    videoUrl: "https://www.youtube.com/embed/MXtfqJG295o"
  },
  { 
    title: "4K Retake", 
    player: "KØRE | Phoenix", 
    views: "312K", 
    duration: "0:45",
    videoUrl: "https://www.youtube.com/embed/MXtfqJG295o"
  },
  { 
    title: "Operator God", 
    player: "KØRE | Shadow", 
    views: "178K", 
    duration: "0:38",
    videoUrl: "https://www.youtube.com/embed/MXtfqJG295o"
  },
  { 
    title: "Team Ace", 
    player: "KØRE | Squad", 
    views: "423K", 
    duration: "0:55",
    videoUrl: "https://www.youtube.com/embed/MXtfqJG295o"
  },
  { 
    title: "Clutch 1v3", 
    player: "KØRE | Stryker", 
    views: "156K", 
    duration: "0:25",
    videoUrl: "https://www.youtube.com/embed/MXtfqJG295o"
  },
  { 
    title: "Wallbang Triple", 
    player: "KØRE | Vex", 
    views: "98K", 
    duration: "0:20",
    videoUrl: "https://www.youtube.com/embed/MXtfqJG295o"
  },
  { 
    title: "Post-Plant God", 
    player: "KØRE | Phoenix", 
    views: "267K", 
    duration: "0:42",
    videoUrl: "https://www.youtube.com/embed/MXtfqJG295o"
  },
];

export default function ClipsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeVideo, setActiveVideo] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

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

  return (
    <section
      id="clips"
      ref={sectionRef}
      className="relative overflow-hidden"
      style={{ height: "100vh" }}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-[rgba(var(--accent-color-rgb),0.03)] via-transparent to-[rgba(var(--cta-color-rgb),0.03)]" />

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[var(--accent-color)] rounded-full blur-[300px] opacity-[0.04] transition-colors duration-500" />

      <div className="absolute top-0 left-0 w-full h-full flex items-center z-10">
        <div className="absolute left-8 lg:left-16 z-20">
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

      <div className="h-full flex items-center" style={{ paddingTop: "100px" }}>
        <div ref={trackRef} className="flex gap-6 px-4 will-change-transform" style={{ paddingLeft: "280px" }}>
          {clips.map((clip, i) => (
            <div
              key={i}
              onClick={() => clip.videoUrl && setActiveVideo(clip.videoUrl)}
              className="clip-card flex-shrink-0 w-[280px] sm:w-[320px] glass-card rounded-xl overflow-hidden group cursor-pointer"
            >
              <div className="relative aspect-[9/16] bg-gradient-to-br from-purple-900/10 to-black flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
                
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
                      background: `linear-gradient(135deg, rgba(var(--accent-color-rgb), 0.2), rgba(var(--cta-color-rgb), 0.2))`,
                    }}
                  />
                )}

                <div className="absolute inset-0 flex items-center justify-center z-20">
                  <div className="w-16 h-16 rounded-full glass flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-6 h-6 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </div>
                <div className="absolute top-3 right-3 text-[10px] font-heading bg-black/60 px-2 py-1 rounded text-gray-300 z-20">
                  {clip.duration}
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4 z-20">
                  <p className="text-sm font-heading text-white mb-1">{clip.title}</p>
                  <p className="text-xs text-gray-400">{clip.player}</p>
                </div>
              </div>
              <div className="p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <svg className="w-3.5 h-3.5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span className="text-xs text-gray-500">{formatViews(clip.views)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Video Modal Rendered at Body Level via Portal to avoid GSAP Pin/Transform issues */}
      {mounted && createPortal(
        <AnimatePresence>
          {activeVideo && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveVideo(null)}
              className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-sm aspect-[9/16] max-h-[85vh] glass rounded-2xl border border-white/10 overflow-hidden shadow-[0_0_50px_rgba(var(--accent-color-rgb),0.3)]"
              >
                <button
                  onClick={() => setActiveVideo(null)}
                  className="absolute top-4 right-4 z-50 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors border border-white/10"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <iframe
                  src={`${activeVideo}${activeVideo.includes('?') ? '&' : '?'}autoplay=1&mute=1&rel=0`}
                  title="YouTube Short Player"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  );
}

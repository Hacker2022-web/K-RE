"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCyberTheme } from "@/lib/CyberThemeContext";
import dynamic from "next/dynamic";
import TweaksPanel from "./TweaksPanel";

const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 bg-[#050008] flex items-center justify-center z-0">
      <div className="w-8 h-8 rounded-full border border-t-[var(--accent-color)] border-r-transparent border-b-transparent border-l-transparent animate-spin" />
    </div>
  ),
});

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const { heroStyle, setIsDrawing, graphicsMode } = useCyberTheme();

  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      const words = titleRef.current ? Array.from(titleRef.current.querySelectorAll(".word")) : [];
      const btns = buttonsRef.current ? Array.from(buttonsRef.current.querySelectorAll(".btn-el")) : [];

      tl.fromTo(
        words,
        { y: 120, opacity: 0, rotateX: -30 },
        { y: 0, opacity: 1, rotateX: 0, duration: 1, stagger: 0.08 },
        0.3
      )
        .fromTo(
          subtitleRef.current,
          { y: 40, opacity: 0, filter: "blur(10px)" },
          { y: 0, opacity: 1, filter: "blur(0px)", duration: 1 },
          0.6
        )
        .fromTo(
          btns,
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, stagger: 0.15 },
          0.9
        )
        .fromTo(
          overlayRef.current,
          { opacity: 1 },
          { opacity: 0, duration: 1.5 },
          0
        );
    });

    return () => ctx.revert();
  }, [heroStyle]); // Re-run animation if text changes

  const scrollTo = (href: string) => {
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleMouseDown = () => setIsDrawing(true);
  const handleMouseUp = () => setIsDrawing(false);

  const heroLines = heroStyle.split("\n");

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-screen overflow-hidden select-none"
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleMouseDown}
      onTouchEnd={handleMouseUp}
    >
      {/* Loading Overlay */}
      <div
        ref={overlayRef}
        className="absolute inset-0 z-[5] bg-[#050008] pointer-events-none"
      />

      {/* 3D Spline Backdrop */}
      {graphicsMode !== "eco" ? (
        <div className="absolute inset-0 z-0 w-full h-full flex items-center justify-center opacity-85 pointer-events-auto">
          <Spline
            scene="https://prod.spline.design/93IFXe035BP7CKWU/scene.splinecode"
            className="w-full h-full"
            onLoad={(spline: any) => {
              if (spline && spline.scene) {
                const targetTokens = ["home", "ai", "web3", "motion", "ui", "3d", "library", "cases", "resources"];
                const phrases = [
                  "building experiences",
                  "lets talk",
                  "get started",
                  "gets started",
                  "crafting awsome",
                  "crafting awesome",
                  "awsome stories",
                  "awesome stories",
                  "contact us",
                  "library",
                  "resources",
                  "cases"
                ];

                spline.scene.traverse((child: any) => {
                  if (child.name) {
                    const lower = child.name.toLowerCase();
                    const hasPhrase = phrases.some((p: string) => lower.includes(p));
                    
                    const tokens = lower.split(/[\s_\-\/\\()]/);
                    const hasToken = tokens.some((t: string) => targetTokens.includes(t));

                    if (hasPhrase || hasToken) {
                      child.visible = false;
                      console.log("Hidden Spline object:", child.name);
                    }
                  }
                });
              }
            }}
          />
        </div>
      ) : (
        <div className="absolute inset-0 bg-[#0c0108] flex items-center justify-center overflow-hidden" style={{ zIndex: 0 }}>
          {/* Cyber grid lines */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(18,10,36,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(18,10,36,0.15)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
          
          {/* Radial background glow */}
          <div className="absolute w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(255,0,85,0.08)_0%,transparent_70%)] rounded-full filter blur-3xl translate-x-[-100px] translate-y-[50px] pointer-events-none" />
          
          {/* Glowing sun ring (static) */}
          <div className="absolute w-[320px] h-[320px] rounded-full border border-[rgba(255,0,68,0.2)] flex items-center justify-center pointer-events-none">
            <div className="w-[280px] h-[280px] rounded-full border border-dotted border-[rgba(0,243,255,0.15)] animate-[spin_120s_linear_infinite]" />
          </div>

          {/* Perspective grid layout */}
          <div className="absolute bottom-0 w-full h-[35%] bg-gradient-to-t from-[#050008] to-transparent border-t border-[rgba(0,243,255,0.08)] opacity-40 pointer-events-none" 
               style={{
                 transform: "perspective(300px) rotateX(60deg)",
                 transformOrigin: "bottom center",
                 backgroundImage: "linear-gradient(rgba(0,243,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,243,255,0.06) 1px, transparent 1px)",
                 backgroundSize: "20px 20px"
               }}
          />
          
          {/* Eco Mode indicator */}
          <div className="relative text-center select-none pointer-events-none z-10 opacity-60">
            <div className="text-[var(--accent-color)] font-heading text-xs tracking-[0.5em] mb-2 uppercase text-glow-accent">
              ECO GRAPHICS ACTIVE
            </div>
            <div className="text-[10px] text-gray-500 font-sans tracking-wide max-w-[200px] mx-auto leading-normal">
              GPU rendering paused to maximize performance.
            </div>
          </div>
        </div>
      )}

      {/* Subtle Overlay Vignette to enhance UI readability */}
      <div className="absolute inset-0 z-[1] bg-gradient-to-t from-[#050008] via-transparent to-[rgba(5,0,8,0.4)] pointer-events-none" />
      <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[rgba(5,0,8,0.75)] via-transparent to-transparent pointer-events-none max-w-4xl" />

      {/* UI Content Layer */}
      <div className="absolute inset-0 z-10 flex flex-col justify-center px-6 sm:px-12 md:px-24 pointer-events-none">
        <div ref={contentRef} className="max-w-3xl text-left pointer-events-auto">
          {/* Subheading */}
          <div className="mb-4 inline-block">
            <span className="text-[10px] font-heading tracking-[0.3em] text-[var(--accent-color)] uppercase bg-[rgba(var(--accent-color-rgb),0.07)] border border-[rgba(var(--accent-color-rgb),0.2)] px-4 py-2 rounded-full text-glow-accent">
              KØRE ESPORTS SQUAD · 2026
            </span>
          </div>

          {/* Dynamic Hero Title */}
          <h1
            ref={titleRef}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-[90px] font-heading font-black leading-[0.95] mb-6 select-text"
          >
            {heroLines.map((line, idx) => (
              <span key={idx} className="block overflow-hidden">
                <span className={`word inline-block ${idx === 1 ? "gradient-text" : "text-white"}`}>
                  {line}
                </span>
              </span>
            ))}
          </h1>

          {/* Subtitle */}
          <p
            ref={subtitleRef}
            className="text-sm sm:text-base md:text-lg text-gray-400 max-w-lg mb-10 font-light tracking-wide leading-relaxed select-text"
          >
            Elite KØRE gaming community. We slash limits, shape futures, and dominate the grid. Grab your blade and join the competitive run.
          </p>

          {/* Buttons */}
          <div ref={buttonsRef} className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => scrollTo("#enquiry")}
              className="btn-el btn-primary text-xs px-8 py-4 cursor-pointer"
            >
              <span>ENQUIRE NOW</span>
              <svg className="w-4 h-4 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.6} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
            <button
              onClick={() => scrollTo("#clips")}
              className="btn-el btn-secondary text-xs px-8 py-4 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Watch Trailer</span>
            </button>
          </div>
        </div>
      </div>

      {/* Floating Interactive Tweaks Editor */}
      <TweaksPanel />

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 pointer-events-none">
        <span className="text-[10px] font-heading tracking-[0.3em] text-gray-500 uppercase">
          Scroll
        </span>
        <div className="w-[1px] h-12 bg-gradient-to-b from-[var(--accent-color)] to-transparent animate-pulse" />
      </div>
    </section>
  );
}

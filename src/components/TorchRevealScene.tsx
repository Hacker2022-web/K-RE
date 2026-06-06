"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function TorchRevealScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [prevMousePos, setPrevMousePos] = useState({ x: 0, y: 0 });
  const [isFlashlightOn, setIsFlashlightOn] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 1200, height: 800 });
  const [torchAngle, setTorchAngle] = useState(0);

  // Initialize position to the center of the viewport
  useEffect(() => {
    if (typeof window !== "undefined") {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
      setMousePos({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
      
      const handleResize = () => {
        setWindowSize({ width: window.innerWidth, height: window.innerHeight });
      };
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  // Calculate motion delta to dynamically tilt the flashlight handle
  useEffect(() => {
    const dx = mousePos.x - prevMousePos.x;
    const dy = mousePos.y - prevMousePos.y;
    
    // Calculate angle in degrees
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
      const targetAngle = Math.atan2(dy, dx) * (180 / Math.PI) + 90; // offset by 90 to match pointer head orientation
      
      // Limit tilt scaling based on speed
      const speed = Math.sqrt(dx * dx + dy * dy);
      const maxTilt = Math.min(speed * 0.8, 15); // max 15 degrees tilt
      
      setTorchAngle(dx > 0 ? maxTilt : -maxTilt);
    } else {
      // Return to straight when stationary
      setTorchAngle(0);
    }
    
    setPrevMousePos(mousePos);
  }, [mousePos]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    if (!isHovered) setIsHovered(true);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 0) return;
    const touch = e.touches[0];
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMousePos({
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top,
    });
    if (!isHovered) setIsHovered(true);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 0) return;
    const touch = e.touches[0];
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMousePos({
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top,
    });
    if (!isHovered) setIsHovered(true);
  };

  const toggleFlashlight = (e: React.MouseEvent) => {
    // Avoid toggling if clicking on buttons or links in the Hero content
    const target = e.target as HTMLElement;
    if (target.closest("button") || target.closest("a") || target.closest("input")) {
      return;
    }
    setIsFlashlightOn(!isFlashlightOn);
  };

  const spotlightRadius = isFlashlightOn ? 140 : 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
      onTouchStart={handleTouchStart}
      onClick={toggleFlashlight}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        // Reset to center when mouse leaves
        if (typeof window !== "undefined") {
          setMousePos({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
        }
      }}
      className="absolute inset-0 w-full h-full bg-[#050008] z-0 overflow-hidden cursor-crosshair"
    >
      {/* 1. DARK BASE STANDBY LAYER */}
      <div className="absolute inset-0 bg-[#050008] transition-colors duration-1000">
        {/* Very faint background grids to signify standby state */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.005)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.005)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none" />
      </div>

      {/* 2. REVEAL LAYER (This is clipped dynamically based on flashlight radius and mouse coordinate) */}
      <div 
        className="absolute inset-0 w-full h-full bg-[#07020d] select-none transition-all duration-300"
        style={{
          clipPath: `circle(${spotlightRadius}px at ${mousePos.x}px ${mousePos.y}px)`,
          WebkitClipPath: `circle(${spotlightRadius}px at ${mousePos.x}px ${mousePos.y}px)`,
        }}
      >
        {/* Glowing cyber grid pattern inside spotlight */}
        <div 
          className="absolute inset-0 bg-[linear-gradient(rgba(0,240,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(0,240,255,0.08)_1px,transparent_1px)] bg-[size:30px_30px]"
          style={{
            maskImage: "radial-gradient(circle, black 40%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(circle, black 40%, transparent 100%)"
          }}
        />

        {/* Concentric high-tech radar rings inside revealed area */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
          <div className="w-[600px] h-[600px] rounded-full border border-dashed border-cyan-500/20" />
          <div className="w-[400px] h-[400px] rounded-full border border-cyan-500/15 absolute" />
          <div className="w-[200px] h-[200px] rounded-full border border-dotted border-cyan-500/30 absolute" />
        </div>

        {/* REVEALED LOGO - Centered massive glowing insignia */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 select-none">
          <div className="relative text-center">
            {/* Holographic scanner details */}
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 text-[9px] font-mono text-cyan-400 opacity-60 tracking-[0.3em] uppercase">
              // SYNDICATE_VERIFIED_SIGNAL //
            </div>

            {/* Glowing Text Logo */}
            <h2 
              className="text-8xl sm:text-9xl font-heading font-black tracking-[0.25em] text-white"
              style={{
                filter: "drop-shadow(0 0 15px rgba(0, 240, 255, 0.6)) drop-shadow(0 0 35px rgba(240, 0, 255, 0.4))",
              }}
            >
              KØ<span className="text-[var(--accent-color)]">RE</span>
            </h2>

            {/* Subtext */}
            <p className="text-[10px] font-mono tracking-[0.5em] text-[var(--accent-color)] mt-4 uppercase">
              tactical esports network
            </p>
          </div>
        </div>
      </div>

      {/* 3. VOLUMETRIC LIGHT BEAM GLOW (Overlayed on top of the clipped mask for smooth lighting boundaries) */}
      <AnimatePresence>
        {isFlashlightOn && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 w-full h-full pointer-events-none z-10 mix-blend-screen"
            style={{
              background: `radial-gradient(circle 170px at ${mousePos.x}px ${mousePos.y}px, rgba(0, 240, 255, 0.15) 0%, rgba(240, 0, 255, 0.05) 50%, transparent 100%)`,
            }}
          />
        )}
      </AnimatePresence>

      {/* 4. TACTICAL FLASHLIGHT HANDLE (Visually follows the coordinate, tilts dynamically) */}
      <div
        className="absolute pointer-events-none z-30 transition-transform duration-150 ease-out"
        style={{
          left: mousePos.x,
          top: mousePos.y,
          transform: `translate(-50%, -50%) rotate(${torchAngle}deg)`,
        }}
      >
        {/* Flashlight SVG Model */}
        <svg 
          width="80" 
          height="140" 
          viewBox="0 0 80 140" 
          fill="none" 
          className="drop-shadow-[0_8px_16px_rgba(0,0,0,0.6)]"
        >
          {/* Torch Light Flare Overlay (Only active when flashlight is ON) */}
          {isFlashlightOn && (
            <g>
              {/* Radial Lens flare */}
              <circle cx="40" cy="20" r="18" fill="white" className="opacity-80" />
              <circle cx="40" cy="20" r="28" fill="#00f0ff" className="opacity-30 blur-sm" />
              <circle cx="40" cy="20" r="45" fill="#f000ff" className="opacity-10 blur-md" />
            </g>
          )}

          {/* Flashlight Head */}
          <path d="M 28 35 L 52 35 L 58 20 L 22 20 Z" fill="#1a1228" stroke="#33244c" strokeWidth="1.5" />
          <rect x="25" y="35" width="30" height="8" rx="1.5" fill="#0f091a" stroke="#25163a" strokeWidth="1" />
          
          {/* Torch Body Handle */}
          <rect x="31" y="43" width="18" height="65" rx="3" fill="#140a24" stroke="#2b1a47" strokeWidth="1.5" />
          
          {/* Grip grooves */}
          <line x1="33" y1="55" x2="47" y2="55" stroke="#2b1a47" strokeWidth="1.5" />
          <line x1="33" y1="62" x2="47" y2="62" stroke="#2b1a47" strokeWidth="1.5" />
          <line x1="33" y1="69" x2="47" y2="69" stroke="#2b1a47" strokeWidth="1.5" />
          <line x1="33" y1="76" x2="47" y2="76" stroke="#2b1a47" strokeWidth="1.5" />

          {/* Power Switch Panel */}
          <rect x="35" y="85" width="10" height="18" rx="2" fill="#0c051a" />
          {/* Indicator LED (Cyan when ON, Red when OFF) */}
          <circle 
            cx="40" 
            cy="90" 
            r="2.5" 
            fill={isFlashlightOn ? "#00ffcc" : "#ff3333"} 
            className="transition-colors duration-300"
            style={isFlashlightOn ? { filter: "drop-shadow(0 0 3px #00ffcc)" } : {}}
          />
          {/* Slider switch button */}
          <rect 
            x="37" 
            y={isFlashlightOn ? "93" : "97"} 
            width="6" 
            height="4" 
            rx="1" 
            fill="#44306d" 
            className="transition-all duration-300" 
          />

          {/* Bottom Cap & Lanyard Ring */}
          <rect x="33" y="108" width="14" height="8" rx="2" fill="#1a1228" stroke="#33244c" strokeWidth="1.2" />
          <path d="M 37 116 A 3 3 0 0 0 43 116" stroke="#33244c" strokeWidth="1.5" fill="none" />
        </svg>
      </div>

      {/* 5. TACTICAL HUD CONTROL PANEL PROMPT (Prompts the user on how to interact) */}
      <div className="absolute bottom-28 left-6 sm:left-12 md:left-24 z-20 pointer-events-none font-mono text-[8px] sm:text-[9px] text-gray-500 uppercase tracking-[0.25em] space-y-1.5 select-none opacity-60">
        <div className="flex items-center gap-2">
          <span 
            className="w-1.5 h-1.5 rounded-full" 
            style={{ 
              backgroundColor: isFlashlightOn ? "#00ffcc" : "#ff3333",
              boxShadow: isFlashlightOn ? "0 0 5px #00ffcc" : "none"
            }} 
          />
          <span>SIGNAL_DECRYPT: {isFlashlightOn ? "ACTIVE" : "STANDBY"}</span>
        </div>
        <p className="text-gray-600">
          [ CLICK OR TAP ANYWHERE TO TOGGLE BEAM ]
        </p>
      </div>
    </div>
  );
}

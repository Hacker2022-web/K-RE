"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface Member {
  id: string;
  name: string;
  role: string;
  code: string;
  status: "ACTIVE" | "STANDBY" | "VACANT";
  accentColor: string;
  hudStyle: "grid" | "radar" | "scanning" | "cyber" | "glitch";
}

const members: Member[] = [
  {
    id: "aamir",
    name: "Aamir Sayyed",
    role: "Founder & Lead Architect",
    code: "OP-1309",
    status: "ACTIVE",
    accentColor: "var(--accent-color)", // Purple
    hudStyle: "grid",
  },
  {
    id: "sahil",
    name: "Sahil Dehadray",
    role: "Operations Director",
    code: "OP-0157",
    status: "ACTIVE",
    accentColor: "var(--cta-color)", // Magenta/Pink
    hudStyle: "radar",
  },
  {
    id: "arya",
    name: "Arya Kumar",
    role: "Lead Tactician",
    code: "OP-0707",
    status: "ACTIVE",
    accentColor: "#00f0ff", // Cyan
    hudStyle: "scanning",
  },
  {
    id: "spicyeme",
    name: "SpicyEme",
    role: "Creative Director",
    code: "OP-0088",
    status: "STANDBY",
    accentColor: "#ffaa00", // Gold/Amber
    hudStyle: "cyber",
  },
  {
    id: "vacancy",
    name: "Join The Run",
    role: "Operative Slots Open",
    code: "OP-XXXX",
    status: "VACANT",
    accentColor: "#39ff14", // Neon Green
    hudStyle: "glitch",
  },
];

export default function MembersSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleBlockRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animate title block
      if (titleBlockRef.current) {
        gsap.from(titleBlockRef.current, {
          y: 40,
          opacity: 0,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
          },
        });
      }

      // Animate cards staggered
      if (cardsRef.current) {
        const cards = cardsRef.current.querySelectorAll(".member-card-wrapper");
        gsap.from(cards, {
          y: 60,
          opacity: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 70%",
          },
        });
      }
    });

    return () => ctx.revert();
  }, []);

  const getHudPlaceholder = (member: Member) => {
    switch (member.hudStyle) {
      case "grid":
        return (
          <div className="absolute inset-0 flex items-center justify-center opacity-60 group-hover:opacity-90 transition-opacity duration-500">
            {/* Grid Pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:16px_16px]" />
            <div 
              className="absolute w-24 h-24 border border-dashed rounded-full animate-[spin_20s_linear_infinite]"
              style={{ borderColor: `${member.accentColor}40` }}
            />
            <div 
              className="absolute w-16 h-16 border rounded-full"
              style={{ borderColor: `${member.accentColor}20`, borderWidth: '2px' }}
            />
            {/* Crosshairs */}
            <div className="absolute top-4 left-4 text-[8px] font-mono opacity-40" style={{ color: member.accentColor }}>[SYS.LOC.1309]</div>
            <div className="absolute bottom-4 right-4 text-[8px] font-mono opacity-40" style={{ color: member.accentColor }}>GRID_SYS_OK</div>
          </div>
        );
      case "radar":
        return (
          <div className="absolute inset-0 flex items-center justify-center opacity-60 group-hover:opacity-90 transition-opacity duration-500">
            {/* Radar Sweeper */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.02)_0%,transparent_70%)]" />
            <div 
              className="absolute w-28 h-28 border rounded-full flex items-center justify-center"
              style={{ borderColor: `${member.accentColor}25` }}
            >
              <div 
                className="w-full h-[1px] absolute animate-[spin_4s_linear_infinite] origin-center"
                style={{
                  background: `linear-gradient(90deg, transparent 50%, ${member.accentColor} 50%)`
                }}
              />
            </div>
            {/* Tactical Circles */}
            <div className="absolute w-10 h-10 border border-dotted rounded-full" style={{ borderColor: `${member.accentColor}30` }} />
            <div className="absolute top-4 right-4 text-[8px] font-mono opacity-40" style={{ color: member.accentColor }}>SCAN_SWEEP_0157</div>
            <div className="absolute bottom-4 left-4 text-[8px] font-mono opacity-40" style={{ color: member.accentColor }}>[RADAR_ACTIVE]</div>
          </div>
        );
      case "scanning":
        return (
          <div className="absolute inset-0 flex items-center justify-center opacity-60 group-hover:opacity-90 transition-opacity duration-500">
            {/* Scanlines */}
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,0.45)_50%,rgba(255,255,255,0.03)_50%)] bg-[size:100%_4px]" />
            <div 
              className="absolute w-full h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent top-0 animate-[bounce_3s_infinite]"
              style={{ 
                background: `linear-gradient(90deg, transparent 10%, ${member.accentColor} 50%, transparent 90%)`,
                boxShadow: `0 0 10px ${member.accentColor}`
              }}
            />
            {/* Scope Crosshair */}
            <div className="w-6 h-6 absolute flex items-center justify-center">
              <div className="w-full h-[1px] absolute" style={{ backgroundColor: `${member.accentColor}50` }} />
              <div className="h-full w-[1px] absolute" style={{ backgroundColor: `${member.accentColor}50` }} />
            </div>
            <div className="absolute top-4 left-4 text-[8px] font-mono opacity-40" style={{ color: member.accentColor }}>OPERATIVE_ACQUIRED</div>
            <div className="absolute bottom-4 right-4 text-[8px] font-mono opacity-40" style={{ color: member.accentColor }}>LOCK_STABLE_0707</div>
          </div>
        );
      case "cyber":
        return (
          <div className="absolute inset-0 flex items-center justify-center opacity-60 group-hover:opacity-90 transition-opacity duration-500">
            {/* Cyber HUD elements */}
            <div className="absolute w-[85%] h-[85%] border border-dashed rounded-lg" style={{ borderColor: `${member.accentColor}20` }} />
            <div className="absolute top-8 left-8 w-4 h-4 border-t border-l" style={{ borderColor: member.accentColor }} />
            <div className="absolute top-8 right-8 w-4 h-4 border-t border-r" style={{ borderColor: member.accentColor }} />
            <div className="absolute bottom-8 left-8 w-4 h-4 border-b border-l" style={{ borderColor: member.accentColor }} />
            <div className="absolute bottom-8 right-8 w-4 h-4 border-b border-r" style={{ borderColor: member.accentColor }} />
            
            <div className="text-center font-heading tracking-widest text-[9px] scale-90 opacity-60" style={{ color: member.accentColor }}>
              <p className="font-bold">CREATIVE_CORE</p>
              <p className="text-[7px] opacity-75 mt-1 font-mono">STATUS: STDBY_OP88</p>
            </div>
          </div>
        );
      case "glitch":
      default:
        return (
          <div className="absolute inset-0 flex flex-col items-center justify-center opacity-50 group-hover:opacity-85 transition-opacity duration-500 bg-black/10">
            {/* Glitch crosshairs / invite info */}
            <div className="w-12 h-12 rounded-full border border-dashed flex items-center justify-center animate-[pulse_2s_infinite]" style={{ borderColor: `${member.accentColor}30` }}>
              <span className="text-lg font-heading font-black" style={{ color: member.accentColor }}>+</span>
            </div>
            <p className="text-[8px] font-mono tracking-widest uppercase mt-4 text-center" style={{ color: member.accentColor }}>
              OPERATIVE_REQUIRED
            </p>
            <p className="text-[7px] font-sans text-gray-500 mt-1 uppercase">
              JOIN THE CORE RUN
            </p>
          </div>
        );
    }
  };

  return (
    <section
      id="team-members"
      ref={sectionRef}
      className="section-padding relative overflow-hidden bg-[#050008]"
    >
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[rgba(var(--accent-color-rgb),0.02)] to-transparent" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-[var(--accent-color)] rounded-full blur-[350px] opacity-[0.03] pointer-events-none" />

      {/* SVG ClipPath Definition */}
      <svg width="0" height="0" className="absolute pointer-events-none">
        <defs>
          <clipPath id="member-card-clip" clipPathUnits="objectBoundingBox">
            <path d="M 0.05,0 
                     L 0.95,0 
                     A 0.05,0.05 0 0,1 1,0.05 
                     L 1,0.95 
                     A 0.05,0.05 0 0,1 0.95,1 
                     L 0.38,1 
                     A 0.15,0.15 0 0,0 0.08,1 
                     L 0.05,1 
                     A 0.05,0.05 0 0,1 0,0.95 
                     L 0,0.05 
                     A 0.05,0.05 0 0,1 0.05,0 
                     Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="section-container">
        {/* Responsive Grid System: Staggered Column Setup */}
        <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
          
          {/* COLUMN 1: Heading/Stats block (top) and Card 3 (bottom) */}
          <div className="flex flex-col justify-between gap-10">
            {/* Title Block */}
            <div ref={titleBlockRef} className="space-y-6 lg:max-w-xs self-start pt-6">
              <div>
                <p className="text-[10px] font-heading tracking-[0.3em] text-[var(--accent-color)] uppercase mb-2 text-glow-accent">
                  / Syndicate /
                </p>
                <h3 className="text-3xl sm:text-4xl font-heading font-black leading-[1.15] text-white">
                  The Core Squad: uniting elite talent for <span className="gradient-text">tactical dominance</span>
                </h3>
              </div>
              <p className="text-sm text-gray-500 leading-relaxed font-sans font-normal">
                An elite core of architects, operations officers, and competitive guides leading the run. 
              </p>
              <div className="pt-2 flex flex-col sm:flex-row lg:flex-col gap-6">
                <div>
                  <h4 className="text-4xl font-heading font-extrabold text-white leading-none tracking-tight">250+</h4>
                  <p className="text-xs text-gray-500 font-mono uppercase tracking-wider mt-1">Tactical Operatives</p>
                </div>
                <div>
                  <button 
                    onClick={() => {
                      const el = document.querySelector("#enquiry");
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="group inline-flex items-center gap-3 px-5 py-2.5 rounded-full border border-white/10 bg-white/[0.02] hover:bg-[rgba(var(--accent-color-rgb),0.1)] hover:border-[var(--accent-color)] transition-all duration-300 text-xs font-heading tracking-widest text-gray-400 hover:text-white uppercase cursor-pointer"
                  >
                    <span>More about us</span>
                    <span className="w-5 h-5 rounded-full bg-white/5 group-hover:bg-[var(--accent-color)] group-hover:text-black flex items-center justify-center text-[8px] transition-all duration-300">
                      →
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Card 3: Arya Kumar (Staggered Column 1 Bottom) */}
            <div className="member-card-wrapper">
              <MemberCard member={members[2]} getHudPlaceholder={getHudPlaceholder} />
            </div>
          </div>

          {/* COLUMN 2: Card 1 (top) and Card 4 (bottom) */}
          <div className="flex flex-col gap-8 lg:gap-10">
            {/* Card 1: Aamir Sayyed */}
            <div className="member-card-wrapper">
              <MemberCard member={members[0]} getHudPlaceholder={getHudPlaceholder} />
            </div>

            {/* Card 4: SpicyEme */}
            <div className="member-card-wrapper lg:mt-6">
              <MemberCard member={members[3]} getHudPlaceholder={getHudPlaceholder} />
            </div>
          </div>

          {/* COLUMN 3: Card 2 (top) and Card 5 (bottom) */}
          <div className="flex flex-col gap-8 lg:gap-10 lg:pt-14">
            {/* Card 2: Sahil Dehadray */}
            <div className="member-card-wrapper">
              <MemberCard member={members[1]} getHudPlaceholder={getHudPlaceholder} />
            </div>

            {/* Card 5: Vacancy Spot */}
            <div className="member-card-wrapper lg:mt-6">
              <MemberCard member={members[4]} getHudPlaceholder={getHudPlaceholder} />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

interface MemberCardProps {
  member: Member;
  getHudPlaceholder: (member: Member) => React.ReactNode;
}

function MemberCard({ member, getHudPlaceholder }: MemberCardProps) {
  const isVacant = member.status === "VACANT";

  return (
    <div 
      className={`glass-card rounded-2xl p-5 border flex flex-col justify-between group transition-all duration-500 overflow-visible relative ${
        isVacant 
          ? "border-dashed border-gray-800 bg-black/10 hover:border-[rgba(57,255,20,0.3)] hover:shadow-[0_0_20px_rgba(57,255,20,0.05)]" 
          : "border-white/5 bg-[rgba(20,10,40,0.35)] hover:border-[rgba(var(--accent-color-rgb),0.25)] hover:shadow-[0_0_35px_rgba(0,0,0,0.5)]"
      }`}
    >
      {/* Top indicator lines */}
      {!isVacant && (
        <div 
          className="absolute top-0 left-12 right-12 h-[2px] bg-gradient-to-r from-transparent via-[var(--accent-color)] to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500" 
          style={{ filter: 'drop-shadow(0 0 4px var(--accent-color))' }}
        />
      )}

      {/* Dossier Image Container (Notch clipped) */}
      <div 
        className="aspect-[4/5] bg-gradient-to-b from-[#0a0215] to-[#120524] relative overflow-hidden z-10 transition-colors duration-500"
        style={{
          clipPath: "url(#member-card-clip)",
          WebkitClipPath: "url(#member-card-clip)",
        }}
      >
        {/* Holographic scanner effect */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-purple-500/5 to-cyan-500/5 mix-blend-overlay" />
        
        {/* Holographic lines */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(var(--accent-color-rgb),0.08)_0%,transparent_80%)]" />

        {/* Tactical serial HUD overlay */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 font-mono text-[7px] text-gray-500 tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full animate-ping" style={{ backgroundColor: member.accentColor }} />
          <span>{member.code}</span>
        </div>

        {/* Status Indicator */}
        <div className="absolute top-3 left-3 font-mono text-[7px] font-bold tracking-widest" style={{ color: member.accentColor }}>
          STATUS_{member.status}
        </div>

        {/* HUD Graphics */}
        {getHudPlaceholder(member)}

        {/* Hover backdrop overlay */}
        <div className="absolute inset-0 bg-[rgba(var(--accent-color-rgb),0.02)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </div>

      {/* Diagonal overlap arrow button (nestled in bottom-left notch) */}
      <button 
        onClick={() => {
          if (isVacant) {
            const el = document.querySelector("#enquiry");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }
        }}
        className={`absolute left-[23%] bottom-16 -translate-x-1/2 translate-y-1/2 z-20 w-11 h-11 rounded-full flex items-center justify-center transition-all duration-500 cursor-pointer ${
          isVacant 
            ? "bg-black/80 border border-dashed border-gray-700 text-gray-400 group-hover:border-[rgba(57,255,20,0.5)] group-hover:text-[#39ff14] group-hover:shadow-[0_0_15px_rgba(57,255,20,0.3)]" 
            : "bg-[#0b0410] border border-[rgba(var(--accent-color-rgb),0.25)] text-gray-400 group-hover:text-white group-hover:border-[rgba(var(--accent-color-rgb),0.6)] group-hover:shadow-[0_0_20px_rgba(var(--accent-color-rgb),0.45)]"
        }`}
        style={{
          boxShadow: `inset 0 0 10px rgba(255,255,255,0.01)`
        }}
      >
        <svg 
          className="w-4 h-4 transition-transform duration-500 group-hover:rotate-45" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </button>

      {/* Info Body */}
      <div className="pt-6 px-1 flex flex-col justify-end">
        <h4 className="font-heading text-base font-bold text-white tracking-wide transition-colors duration-300 group-hover:text-[rgba(255,255,255,0.95)]">
          {member.name}
        </h4>
        <p 
          className="text-[10px] font-mono tracking-widest mt-1.5 uppercase transition-colors duration-300"
          style={{ color: `${member.accentColor}b0` }}
        >
          / {member.role} /
        </p>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCyberAudio } from "@/lib/CyberAudioContext";

gsap.registerPlugin(ScrollTrigger);

interface Member {
  id: string;
  name: string;
  role: string;
  code: string;
  status: "ACTIVE" | "STANDBY" | "VACANT";
  accentColor: string;
  hudStyle: "grid" | "radar" | "scanning" | "cyber" | "glitch";
  clearance: string;
  sector: string;
}

const members: Member[] = [
  {
    id: "aamir",
    name: "Aamir Sayyed",
    role: "Founder & Owner",
    code: "OP-0001",
    status: "ACTIVE",
    accentColor: "var(--accent-color)", // Purple
    hudStyle: "cyber",
    clearance: "LEVEL 5 (OVERLORD)",
    sector: "HQ COMMAND",
  },
  {
    id: "shinigami",
    name: "shinigami09",
    role: "Commentary & OBS Production",
    code: "OP-0909",
    status: "ACTIVE",
    accentColor: "var(--cta-color)", // Magenta
    hudStyle: "radar",
    clearance: "LEVEL 4 (SENIOR)",
    sector: "BROADCAST",
  },
  {
    id: "veronica",
    name: "Veronica",
    role: "Commentary & Instagram Team",
    code: "OP-2020",
    status: "ACTIVE",
    accentColor: "#00f0ff", // Cyan
    hudStyle: "scanning",
    clearance: "LEVEL 4 (SENIOR)",
    sector: "MEDIA / CAST",
  },
  {
    id: "notgonnadie",
    name: "Notgonnadie",
    role: "Website Management",
    code: "OP-1111",
    status: "ACTIVE",
    accentColor: "#ffaa00", // Gold
    hudStyle: "grid",
    clearance: "LEVEL 4 (SENIOR)",
    sector: "SYS OPS",
  },
  {
    id: "tfxmonster",
    name: "TFX Monster",
    role: "Discord Management",
    code: "OP-3333",
    status: "ACTIVE",
    accentColor: "#39ff14", // Neon Green
    hudStyle: "cyber",
    clearance: "LEVEL 3 (FIELD)",
    sector: "COMMUNITY",
  },
  {
    id: "chikki",
    name: "chikki",
    role: "Instagram Team",
    code: "OP-4444",
    status: "ACTIVE",
    accentColor: "#ff0055", // Rose
    hudStyle: "radar",
    clearance: "LEVEL 3 (FIELD)",
    sector: "PUBLIC RELS",
  },
  {
    id: "ary",
    name: "Ary._.",
    role: "YouTube Management",
    code: "OP-0707",
    status: "ACTIVE",
    accentColor: "#00ffcc", // Mint
    hudStyle: "scanning",
    clearance: "LEVEL 3 (FIELD)",
    sector: "CONTENT PROD",
  },
  {
    id: "yegnis",
    name: "YEGNIS",
    role: "Management Team",
    code: "OP-5555",
    status: "ACTIVE",
    accentColor: "#b829ff", // Electric Purple
    hudStyle: "grid",
    clearance: "LEVEL 4 (SENIOR)",
    sector: "MANAGEMENT",
  },
  {
    id: "ben",
    name: "B£N",
    role: "Management Team",
    code: "OP-8888",
    status: "ACTIVE",
    accentColor: "#0088ff", // Sky Blue
    hudStyle: "cyber",
    clearance: "LEVEL 4 (SENIOR)",
    sector: "MANAGEMENT",
  },
  {
    id: "gamingin",
    name: "gaming.in.",
    role: "Team Manager",
    code: "OP-1212",
    status: "ACTIVE",
    accentColor: "#ff7700", // Orange
    hudStyle: "radar",
    clearance: "LEVEL 3 (FIELD)",
    sector: "TEAM OPS",
  },
  {
    id: "adi",
    name: "Adi-",
    role: "Team Manager",
    code: "OP-2323",
    status: "ACTIVE",
    accentColor: "#00ff55", // Lime Green
    hudStyle: "scanning",
    clearance: "LEVEL 3 (FIELD)",
    sector: "TEAM OPS",
  },
  {
    id: "yash",
    name: "𝒀𝒂𝒔𝒉",
    role: "Team Manager",
    code: "OP-7878",
    status: "ACTIVE",
    accentColor: "#ff00bb", // Hot Pink
    hudStyle: "grid",
    clearance: "LEVEL 3 (FIELD)",
    sector: "TEAM OPS",
  },
  {
    id: "mahhen",
    name: "Mahhen",
    role: "Team Manager",
    code: "OP-9090",
    status: "ACTIVE",
    accentColor: "#a8ff29", // Lime/Yellow
    hudStyle: "cyber",
    clearance: "LEVEL 3 (FIELD)",
    sector: "TEAM OPS",
  },
  {
    id: "raiden",
    name: "Raiden",
    role: "Complaint Staff",
    code: "OP-9999",
    status: "ACTIVE",
    accentColor: "#ff3333", // Red
    hudStyle: "radar",
    clearance: "LEVEL 3 (FIELD)",
    sector: "MODERATION",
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
          y: 50,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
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
          <div className="absolute inset-0 flex items-center justify-center opacity-50 group-hover:opacity-85 transition-opacity duration-500">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:12px_12px]" />
            <div 
              className="absolute w-16 h-16 border border-dashed rounded-full animate-[spin_25s_linear_infinite]"
              style={{ borderColor: `${member.accentColor}30` }}
            />
            <div 
              className="absolute w-10 h-10 border rounded-full"
              style={{ borderColor: `${member.accentColor}15`, borderWidth: '1.5px' }}
            />
            <div className="absolute top-2.5 left-2.5 text-[6px] font-mono opacity-25" style={{ color: member.accentColor }}>[SYS.LOC.{member.code.replace('OP-', '')}]</div>
            <div className="absolute bottom-2.5 right-2.5 text-[6px] font-mono opacity-25" style={{ color: member.accentColor }}>GRID_OK</div>
          </div>
        );
      case "radar":
        return (
          <div className="absolute inset-0 flex items-center justify-center opacity-50 group-hover:opacity-85 transition-opacity duration-500">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.01)_0%,transparent_70%)]" />
            <div 
              className="absolute w-20 h-20 border rounded-full flex items-center justify-center"
              style={{ borderColor: `${member.accentColor}20` }}
            >
              <div 
                className="w-full h-[1px] absolute animate-[spin_5s_linear_infinite] origin-center"
                style={{
                  background: `linear-gradient(90deg, transparent 50%, ${member.accentColor} 50%)`
                }}
              />
            </div>
            <div className="absolute w-7 h-7 border border-dotted rounded-full" style={{ borderColor: `${member.accentColor}25` }} />
            <div className="absolute top-2.5 right-2.5 text-[6px] font-mono opacity-30" style={{ color: member.accentColor }}>SCAN_SWP_{member.code.replace('OP-', '')}</div>
          </div>
        );
      case "scanning":
        return (
          <div className="absolute inset-0 flex items-center justify-center opacity-50 group-hover:opacity-85 transition-opacity duration-500">
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,0.4)_50%,rgba(255,255,255,0.015)_50%)] bg-[size:100%_2px]" />
            <div 
              className="absolute w-full h-[1.5px] top-0 animate-[bounce_4s_infinite]"
              style={{ 
                background: `linear-gradient(90deg, transparent 15%, ${member.accentColor} 50%, transparent 85%)`,
                boxShadow: `0 0 6px ${member.accentColor}`
              }}
            />
            <div className="w-4 h-4 absolute flex items-center justify-center">
              <div className="w-full h-[1px] absolute" style={{ backgroundColor: `${member.accentColor}30` }} />
              <div className="h-full w-[1px] absolute" style={{ backgroundColor: `${member.accentColor}30` }} />
            </div>
          </div>
        );
      case "cyber":
      default:
        return (
          <div className="absolute inset-0 flex items-center justify-center opacity-50 group-hover:opacity-85 transition-opacity duration-500">
            <div className="absolute w-[75%] h-[75%] border border-dashed rounded-lg" style={{ borderColor: `${member.accentColor}12` }} />
            <div className="absolute top-4 left-4 w-2.5 h-2.5 border-t border-l" style={{ borderColor: member.accentColor }} />
            <div className="absolute top-4 right-4 w-2.5 h-2.5 border-t border-r" style={{ borderColor: member.accentColor }} />
            <div className="absolute bottom-4 left-4 w-2.5 h-2.5 border-b border-l" style={{ borderColor: member.accentColor }} />
            <div className="absolute bottom-4 right-4 w-2.5 h-2.5 border-b border-r" style={{ borderColor: member.accentColor }} />
            <div className="text-center font-heading tracking-widest text-[7px] scale-90 opacity-40" style={{ color: member.accentColor }}>
              <p className="font-mono">{member.code}</p>
            </div>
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
                     L 0.45,1 
                     A 0.15,0.15 0 0,0 0.15,1 
                     L 0.05,1 
                     A 0.05,0.05 0 0,1 0,0.95 
                     L 0,0.05 
                     A 0.05,0.05 0 0,1 0.05,0 
                     Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="section-container">
        <div ref={cardsRef} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          
          {/* Title block spans 2 columns on grid */}
          <div 
            ref={titleBlockRef} 
            className="sm:col-span-2 flex flex-col justify-between p-6 sm:p-8 bg-gradient-to-br from-[#120524]/20 to-black/40 border border-white/5 rounded-2xl relative overflow-hidden min-h-[250px] group hover:border-[rgba(var(--accent-color-rgb),0.15)] transition-all duration-500"
          >
            {/* Corner brackets */}
            <div className="absolute top-0 left-0 w-6 h-[1px] bg-white/10" />
            <div className="absolute top-0 left-0 w-[1px] h-6 bg-white/10" />
            <div className="absolute bottom-0 right-0 w-6 h-[1px] bg-white/10" />
            <div className="absolute bottom-0 right-0 w-[1px] h-6 bg-white/10" />

            <div className="space-y-4">
              <p className="text-[10px] font-heading tracking-[0.3em] text-[var(--accent-color)] uppercase text-glow-accent">
                / Syndicate /
              </p>
              <h3 className="text-2xl sm:text-3xl font-heading font-black leading-[1.2] text-white">
                The Core Syndicate: uniting elite talent for <span className="gradient-text">competitive dominance</span>
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed font-sans max-w-md">
                Meet the operations officers, production staff, community builders, and managers running the KØRE ecosystem behind the scenes.
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 mt-4 border-t border-white/5">
              <div className="flex gap-8">
                <div>
                  <h4 className="text-3xl font-heading font-extrabold text-white leading-none">14</h4>
                  <p className="text-[9px] text-gray-500 font-mono uppercase tracking-wider mt-1">Staff Members</p>
                </div>
                <div>
                  <h4 className="text-3xl font-heading font-extrabold text-[var(--accent-color)] leading-none text-glow-accent">250+</h4>
                  <p className="text-[9px] text-gray-500 font-mono uppercase tracking-wider mt-1">Total Operatives</p>
                </div>
              </div>

              <button 
                onClick={() => {
                  const el = document.querySelector("#enquiry");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                className="group flex items-center gap-2.5 px-4 py-2 rounded-full border border-white/10 bg-white/[0.01] hover:bg-[rgba(var(--accent-color-rgb),0.1)] hover:border-[var(--accent-color)] transition-all duration-300 text-[9px] font-heading tracking-widest text-gray-400 hover:text-white uppercase cursor-pointer"
              >
                <span>Join Us</span>
                <span className="w-4.5 h-4.5 rounded-full bg-white/5 group-hover:bg-[var(--accent-color)] group-hover:text-black flex items-center justify-center text-[7px] transition-all duration-300">
                  →
                </span>
              </button>
            </div>
          </div>

          {/* Render all 14 tiles */}
          {members.map((member) => (
            <div key={member.id} className="member-card-wrapper">
              <MemberCard member={member} getHudPlaceholder={getHudPlaceholder} />
            </div>
          ))}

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
  const { playClick } = useCyberAudio();
  return (
    <div 
      onMouseEnter={playClick}
      className="glass-card rounded-2xl p-4 border border-white/5 bg-[rgba(20,10,40,0.35)] flex flex-col justify-between group transform hover:-translate-y-2 hover:scale-[1.02] hover:border-[rgba(var(--accent-color-rgb),0.25)] hover:shadow-[0_0_30px_rgba(0,0,0,0.5)] transition-all duration-500 ease-out overflow-visible relative laser-scan-container"
    >
      {/* Laser Scanning line effect */}
      <div 
        className="laser-scan-line" 
        style={{ 
          background: `linear-gradient(90deg, transparent 10%, ${member.accentColor} 50%, transparent 90%)`, 
          boxShadow: `0 0 8px ${member.accentColor}` 
        }} 
      />

      {/* Top neon indicator line */}
      <div 
        className="absolute top-0 left-10 right-10 h-[1.5px] bg-gradient-to-r from-transparent via-[var(--accent-color)] to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500" 
        style={{ filter: 'drop-shadow(0 0 3px var(--accent-color))' }}
      />

      {/* Image & overlap button wrapped in a relative wrapper for absolute layout stability */}
      <div className="relative overflow-visible">
        {/* Dossier Image Container (aspect-4/3 is smaller and shorter) */}
        <div 
          className="aspect-[4/3] bg-gradient-to-b from-[#0a0215] to-[#120524] relative overflow-hidden z-10 transition-colors duration-500"
          style={{
            clipPath: "url(#member-card-clip)",
            WebkitClipPath: "url(#member-card-clip)",
          }}
        >
          {/* Holographic scanning overlay lines */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-purple-500/5 to-cyan-500/5 mix-blend-overlay" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(var(--accent-color-rgb),0.06)_0%,transparent_80%)]" />

          {/* Telemetry info */}
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1 font-mono text-[6px] text-gray-500 tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full animate-ping" style={{ backgroundColor: member.accentColor }} />
            <span>{member.code}</span>
          </div>

          {/* Status */}
          <div className="absolute top-2.5 left-2.5 font-mono text-[6px] font-bold tracking-widest animate-pulse" style={{ color: member.accentColor }}>
            SYS_SEC_OK
          </div>

          {/* HUD Graphic visuals */}
          {getHudPlaceholder(member)}

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-[rgba(var(--accent-color-rgb),0.015)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>

        {/* Diagonal overlap arrow button (nestled in bottom-left notch, stays aligned on image bottom) */}
        <button 
          className="absolute left-[30%] bottom-0 -translate-x-1/2 translate-y-1/2 z-20 w-8 h-8 rounded-full flex items-center justify-center bg-[#0b0410] border border-[rgba(var(--accent-color-rgb),0.25)] text-gray-500 group-hover:text-white group-hover:border-[rgba(var(--accent-color-rgb),0.6)] group-hover:shadow-[0_0_15px_rgba(var(--accent-color-rgb),0.4)] transition-all duration-500 cursor-pointer"
        >
          <svg 
            className="w-3 h-3 transition-transform duration-500 group-hover:rotate-45" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </div>

      {/* Info Body (Opens up more vertical space for additional details) */}
      <div className="pt-4 pb-0.5 px-0.5 flex flex-col justify-end">
        <h4 className="font-heading text-sm font-bold text-white tracking-wide transition-colors duration-300">
          {member.name}
        </h4>
        <p 
          className="text-[8px] font-mono tracking-widest mt-1 uppercase transition-colors duration-300 truncate"
          style={{ color: `${member.accentColor}b0` }}
          title={member.role}
        >
          / {member.role} /
        </p>

        {/* Custom Tactical Dossier Profile Details */}
        <div className="mt-3.5 pt-2.5 border-t border-white/5 grid grid-cols-2 gap-2 text-[7px] font-mono text-gray-500 uppercase">
          <div>
            <span className="text-gray-600 block mb-0.5">Clearance</span>
            <span className="text-white font-semibold transition-colors group-hover:text-[var(--accent-color)]" style={{ color: member.accentColor }}>
              {member.clearance.replace('LEVEL ', 'L')}
            </span>
          </div>
          <div>
            <span className="text-gray-600 block mb-0.5">Division</span>
            <span className="text-white font-semibold truncate block">
              {member.sector}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

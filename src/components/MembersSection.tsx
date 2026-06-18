"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCyberAudio } from "@/lib/CyberAudioContext";

gsap.registerPlugin(ScrollTrigger);

interface Badge {
  name: string;
  icon?: string;
  tooltip: string;
  theme: "pink" | "gold" | "cyan" | "purple" | "green" | "red" | "accent";
}

interface Member {
  id: string;
  name: string;
  subName?: string;
  role: string;
  code: string;
  status: "ACTIVE" | "STANDBY" | "VACANT";
  accentColor: string;
  hudStyle: "grid" | "radar" | "scanning" | "cyber" | "glitch";
  clearance: string;
  sector: string;
  image?: string;
  instagramUrl?: string;
  quote?: string;
  badges?: Badge[];
}

const members: Member[] = [
  {
    id: "aamir",
    name: "Volite",
    subName: "Aamir",
    role: "CEO",
    code: "OP-0001",
    status: "ACTIVE",
    accentColor: "var(--accent-color)", // Purple
    hudStyle: "cyber",
    clearance: "LEVEL 5 (OVERLORD)",
    sector: "HQ COMMAND",
    image: "/team/aamir.png",
    instagramUrl: "https://www.instagram.com/aamir_sxyyed/",
    quote: "Lead by action, conquer by design.",
    badges: [
      {
        name: "FOUNDER",
        icon: "👑",
        tooltip: "Syndicate Founder & CEO",
        theme: "purple",
      },
      {
        name: "SPIDER",
        icon: "/team/spiderman_badge.jpg",
        tooltip: "The KØRE Syndicate Spider-Man Badge",
        theme: "red",
      }
    ],
  },
  {
    id: "spicyeee",
    name: "Spicyeee",
    subName: "Aanchal",
    role: "Instagram Team",
    code: "OP-4455",
    status: "ACTIVE",
    accentColor: "#ff0088", // Pink
    hudStyle: "scanning",
    clearance: "LEVEL 3 (FIELD)",
    sector: "PUBLIC RELS",
    image: "/team/spicyeee.png",
    instagramUrl: "https://www.instagram.com/aanchaltkd/",
    quote: "Just a pookie doing pookie things ✨",
    badges: [
      {
        name: "POOKIE",
        icon: "🎀",
        tooltip: "Server Princess",
        theme: "pink",
      }
    ],
  },
  {
    id: "notgonnadie",
    name: "Notgonnadie",
    subName: "Sahil",
    role: "CTO , Website manager",
    code: "OP-1111",
    status: "ACTIVE",
    accentColor: "#ffaa00", // Gold
    hudStyle: "grid",
    clearance: "LEVEL 4 (SENIOR)",
    sector: "SYS OPS",
    image: "/team/sahil.png",
    instagramUrl: "https://www.instagram.com/just.someone2218/",
    quote: "Code is law; efficiency is paramount.",
    badges: [
      {
        name: "DEV",
        icon: "💻",
        tooltip: "Lead Developer & CTO",
        theme: "gold",
      }
    ],
  },
  {
    id: "veronica",
    name: "Veronica",
    subName: "Arshi",
    role: "Commentary & Instagram Team",
    code: "OP-2020",
    status: "ACTIVE",
    accentColor: "#00f0ff", // Cyan
    hudStyle: "scanning",
    clearance: "LEVEL 4 (SENIOR)",
    sector: "MEDIA / CAST",
    image: "/team/veronica.png",
    instagramUrl: "https://www.instagram.com/veronica_xox1/",
    quote: "Always hallucinating, reality is just a glitch.",
    badges: [
      {
        name: "HOST",
        icon: "🎙️",
        tooltip: "Official Commentary",
        theme: "cyan",
      }
    ],
  },
  {
    id: "sohammm",
    name: "Sohammm",
    role: "Marketing head",
    code: "OP-7777",
    status: "ACTIVE",
    accentColor: "#e200ff", // Neon Purple/Magenta
    hudStyle: "cyber",
    clearance: "LEVEL 3 (FIELD)",
    sector: "MARKETING",
    image: "/team/sohammm.png",
    instagramUrl: "https://www.instagram.com/sohamtungal07/",
    quote: "Driving the vision, captivating the audience.",
    badges: [
      {
        name: "MARKETING",
        icon: "📣",
        tooltip: "Marketing & PR Lead",
        theme: "purple",
      }
    ],
  },
  {
    id: "yegnis",
    name: "Yegnis",
    subName: "Singey",
    role: "Management Team",
    code: "OP-5555",
    status: "ACTIVE",
    accentColor: "#b829ff", // Electric Purple
    hudStyle: "grid",
    clearance: "LEVEL 4 (SENIOR)",
    sector: "MANAGEMENT",
    image: "/team/yegnis.png",
    instagramUrl: "https://www.instagram.com/singey_dorje/",
    quote: "Operational excellence, seamless execution.",
    badges: [
      {
        name: "ADMIN",
        icon: "⚙️",
        tooltip: "Operations Admin",
        theme: "gold",
      }
    ],
  },
  {
    id: "ary",
    name: "ArySpider",
    subName: "Aryan",
    role: "YouTube Management",
    code: "OP-0707",
    status: "ACTIVE",
    accentColor: "#00ffcc", // Mint
    hudStyle: "scanning",
    clearance: "LEVEL 3 (FIELD)",
    sector: "CONTENT PROD",
    image: "/team/aryan.png",
    instagramUrl: "https://www.instagram.com/aryankuumar7/",
    quote: "Crafting the next wave of high-octane content.",
    badges: [
      {
        name: "CREATOR",
        icon: "🎥",
        tooltip: "Content Creator",
        theme: "cyan",
      },
      {
        name: "SPIDER",
        icon: "/team/spiderman_badge.jpg",
        tooltip: "The KØRE Syndicate Spider-Man Badge",
        theme: "red",
      }
    ],
  },
  {
    id: "shinigami",
    name: "Shinigami",
    subName: "Jassi paaji",
    role: "Commentary & OBS Production",
    code: "OP-0909",
    status: "ACTIVE",
    accentColor: "var(--cta-color)", // Magenta
    hudStyle: "radar",
    clearance: "LEVEL 4 (SENIOR)",
    sector: "BROADCAST",
    image: "/team/shinigami.png",
    instagramUrl: "https://www.instagram.com/__jassi_paaji__/",
    quote: "Broadcasting the future of competitive play.",
    badges: [
      {
        name: "BROADCASTER",
        icon: "🎬",
        tooltip: "OBS Broadcast Operator",
        theme: "red",
      }
    ],
  },
  {
    id: "tfxmonster",
    name: "TFX Monster",
    subName: "Bhavy",
    role: "Discord Management",
    code: "OP-3333",
    status: "ACTIVE",
    accentColor: "#39ff14", // Neon Green
    hudStyle: "cyber",
    clearance: "LEVEL 3 (FIELD)",
    sector: "COMMUNITY",
    image: "/team/tfxmonster.png",
    instagramUrl: "https://www.instagram.com/bhavy_54_/",
    quote: "Building the community, maintaining the peace.",
    badges: [
      {
        name: "MOD",
        icon: "🛡️",
        tooltip: "Discord Head Moderator",
        theme: "green",
      }
    ],
  },
  {
    id: "ben",
    name: "B£N",
    subName: "Shourya",
    role: "Management Team",
    code: "OP-8888",
    status: "ACTIVE",
    accentColor: "#0088ff", // Sky Blue
    hudStyle: "cyber",
    clearance: "LEVEL 4 (SENIOR)",
    sector: "MANAGEMENT",
    image: "/team/ben.png",
    instagramUrl: "https://www.instagram.com/sh0urya_7",
    quote: "Strategizing growth, empowering talent.",
    badges: [
      {
        name: "ADMIN",
        icon: "⚙️",
        tooltip: "Operations Admin",
        theme: "gold",
      }
    ],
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
    image: "/team/mahhen.png",
    instagramUrl: "https://www.instagram.com/mahhen_ig",
    quote: "Leading from the trenches, directing the play.",
    badges: [
      {
        name: "MANAGER",
        icon: "🎮",
        tooltip: "Esports Team Manager",
        theme: "green",
      }
    ],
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
    image: "/team/raiden.jpg",
    instagramUrl: "https://www.instagram.com/_nash_001/",
    quote: "Resolving conflicts, maintaining integrity.",
    badges: [
      {
        name: "STAFF",
        icon: "⚖️",
        tooltip: "Conflict Resolution Staff",
        theme: "red",
      }
    ],
  },
  {
    id: "gamingin",
    name: "gaming.in.",
    subName: "Priyanshu",
    role: "Team Manager",
    code: "OP-1212",
    status: "ACTIVE",
    accentColor: "#ff7700", // Orange
    hudStyle: "radar",
    clearance: "LEVEL 3 (FIELD)",
    sector: "TEAM OPS",
    instagramUrl: "https://www.instagram.com/priyanshu129255",
    quote: "Coordinating team dynamics, executing victory.",
    badges: [
      {
        name: "MANAGER",
        icon: "🎮",
        tooltip: "Esports Team Manager",
        theme: "green",
      }
    ],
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
    instagramUrl: "https://www.instagram.com/killua.dexd_/",
    quote: "Synchronizing the line-up, unlocking potential.",
    badges: [
      {
        name: "MANAGER",
        icon: "🎮",
        tooltip: "Esports Team Manager",
        theme: "green",
      }
    ],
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
    quote: "Driven by passion, executing with precision.",
    badges: [
      {
        name: "MANAGER",
        icon: "🎮",
        tooltip: "Esports Team Manager",
        theme: "green",
      }
    ],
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
        <div ref={cardsRef} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          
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
                The KØRE Syndicate: uniting elite talent for <span className="gradient-text">competitive dominance</span>
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed font-sans max-w-md">
                Meet the operations officers, production staff, community builders, and managers running the KØRE ecosystem behind the scenes.
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 mt-4 border-t border-white/5">
              <div className="flex gap-8">
                <div>
                  <h4 className="text-3xl font-heading font-extrabold text-white leading-none">15</h4>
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

const getBadgeClasses = (theme: string) => {
  switch (theme) {
    case "pink":
      return "bg-pink-500/10 text-pink-400 border-pink-500/25 hover:bg-pink-500/20 hover:border-pink-500/40 shadow-[0_0_10px_rgba(236,72,153,0.15)]";
    case "gold":
      return "bg-amber-500/10 text-amber-400 border-amber-500/25 hover:bg-amber-500/20 hover:border-amber-500/40 shadow-[0_0_10px_rgba(245,158,11,0.15)]";
    case "cyan":
      return "bg-cyan-500/10 text-cyan-400 border-cyan-500/25 hover:bg-cyan-500/20 hover:border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.15)]";
    case "purple":
      return "bg-purple-500/10 text-purple-400 border-purple-500/25 hover:bg-purple-500/20 hover:border-purple-500/40 shadow-[0_0_10px_rgba(168,85,247,0.15)]";
    case "green":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/20 hover:border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.15)]";
    case "red":
      return "bg-red-500/10 text-red-400 border-red-500/25 hover:bg-red-500/20 hover:border-red-500/40 shadow-[0_0_10px_rgba(239,68,68,0.15)]";
    case "accent":
    default:
      return "bg-purple-500/10 text-purple-400 border-purple-500/25 hover:bg-purple-500/20 hover:border-purple-500/40 shadow-[0_0_10px_rgba(168,85,247,0.15)]";
  }
};

interface MemberCardProps {
  member: Member;
  getHudPlaceholder: (member: Member) => React.ReactNode;
}

function MemberCard({ member, getHudPlaceholder }: MemberCardProps) {
  const { playClick } = useCyberAudio();
  const isSpicy = member.id === "spicyeee";
  return (
    <div 
      onMouseEnter={playClick}
      className="glass-card rounded-2xl p-3.5 border border-white/5 bg-[rgba(20,10,40,0.35)] flex flex-col justify-between group transform hover:-translate-y-2 hover:scale-[1.02] hover:border-[rgba(var(--accent-color-rgb),0.25)] hover:shadow-[0_0_30px_rgba(0,0,0,0.5)] transition-all duration-500 ease-out overflow-visible relative"
    >
      {/* Floating ribbon for Spicyeee */}
      {isSpicy && (
        <div className="absolute -top-3.5 -right-3.5 z-30 animate-[bounce_3.2s_infinite] text-2xl pointer-events-none drop-shadow-[0_0_10px_rgba(255,0,136,1)] select-none">
          🎀
        </div>
      )}

      {/* Laser Scanning line effect wrapper (clips the line to the card shape) */}
      <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none z-20">
        <div 
          className="laser-scan-line" 
          style={{ 
            background: isSpicy 
              ? "linear-gradient(90deg, transparent 10%, #ff0088 40%, #ffbb00 50%, #ff0088 60%, transparent 90%)"
              : `linear-gradient(90deg, transparent 10%, ${member.accentColor} 50%, transparent 90%)`, 
            boxShadow: isSpicy
              ? "0 0 10px #ff0088, 0 0 5px #ffbb00"
              : `0 0 8px ${member.accentColor}` 
          }} 
        />
      </div>

      {/* Top neon indicator line */}
      <div 
        className="absolute top-0 left-10 right-10 h-[1.5px] bg-gradient-to-r from-transparent via-[var(--accent-color)] to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500" 
        style={{ filter: 'drop-shadow(0 0 3px var(--accent-color))' }}
      />

      {/* Image & overlap button — full image box for photo members, slim accent strip for no-image */}
      {member.image ? (
        <div className="relative overflow-visible">
          {/* Full dossier image container */}
          <div 
            className="aspect-[4/3] bg-gradient-to-b from-[#0a0215] to-[#120524] relative overflow-hidden z-10 transition-colors duration-500"
            style={{
              clipPath: "url(#member-card-clip)",
              WebkitClipPath: "url(#member-card-clip)",
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-purple-500/5 to-cyan-500/5 mix-blend-overlay" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(var(--accent-color-rgb),0.06)_0%,transparent_80%)]" />
            <div className="absolute top-2.5 right-2.5 flex items-center gap-1 font-mono text-[6px] text-gray-500 tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full animate-ping" style={{ backgroundColor: member.accentColor }} />
              <span>{isSpicy ? "OP-POOKIE" : member.code}</span>
            </div>
            <div className="absolute top-2.5 left-2.5 font-mono text-[6px] font-bold tracking-widest animate-pulse" style={{ color: member.accentColor }}>
              {isSpicy ? "POOKIE_SYS_ACTIVE 🎀" : "SYS_SEC_OK"}
            </div>
            <div className="absolute inset-0 z-0">
              <img 
                src={member.image} 
                alt={member.name} 
                className="w-full h-full object-cover opacity-60 group-hover:opacity-90 transition-all duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,0.35)_50%,rgba(255,255,255,0.01)_50%)] bg-[size:100%_4px] mix-blend-overlay" />
            </div>
            <div className="absolute inset-0 bg-[rgba(var(--accent-color-rgb),0.015)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          </div>
          {/* Arrow button */}
          {member.instagramUrl ? (
            <a 
              href={member.instagramUrl} target="_blank" rel="noopener noreferrer"
              onClick={(e) => { e.stopPropagation(); playClick(); }}
              className="absolute left-[30%] bottom-0 -translate-x-1/2 translate-y-1/2 z-20 w-8 h-8 rounded-full flex items-center justify-center bg-[#0b0410] border border-[rgba(var(--accent-color-rgb),0.25)] text-gray-500 hover:text-white hover:border-[rgba(var(--accent-color-rgb),0.6)] hover:shadow-[0_0_15px_rgba(var(--accent-color-rgb),0.4)] transition-all duration-500 cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 transition-transform duration-500 hover:rotate-45" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>
          ) : (
            <button className="absolute left-[30%] bottom-0 -translate-x-1/2 translate-y-1/2 z-20 w-8 h-8 rounded-full flex items-center justify-center bg-[#0b0410] border border-[rgba(var(--accent-color-rgb),0.25)] text-gray-500 group-hover:text-white group-hover:border-[rgba(var(--accent-color-rgb),0.6)] group-hover:shadow-[0_0_15px_rgba(var(--accent-color-rgb),0.4)] transition-all duration-500 cursor-pointer">
              <svg className="w-3.5 h-3.5 transition-transform duration-500 group-hover:rotate-45" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          )}
        </div>
      ) : (
        /* No-image: ultra-slim accent bar — card stays compact, text-only rectangle */
        <div className="relative overflow-visible">
          <div
            className="h-10 rounded-xl relative overflow-hidden z-10 flex items-center px-3 gap-2"
            style={{ background: `linear-gradient(90deg, ${member.accentColor}18, transparent)`, border: `1px solid ${member.accentColor}30` }}
          >
            {/* Pulsing dot */}
            <span className="w-1.5 h-1.5 rounded-full animate-ping shrink-0" style={{ backgroundColor: member.accentColor }} />
            <span className="font-mono text-[7px] tracking-widest uppercase" style={{ color: member.accentColor }}>SYS_SEC_OK</span>
            <span className="ml-auto font-mono text-[7px] text-gray-600">{member.code}</span>
          </div>
          {/* Arrow button anchored to the bar */}
          {member.instagramUrl ? (
            <a 
              href={member.instagramUrl} target="_blank" rel="noopener noreferrer"
              onClick={(e) => { e.stopPropagation(); playClick(); }}
              className="absolute left-[30%] bottom-0 -translate-x-1/2 translate-y-1/2 z-20 w-7 h-7 rounded-full flex items-center justify-center bg-[#0b0410] border border-[rgba(var(--accent-color-rgb),0.25)] text-gray-500 hover:text-white hover:border-[rgba(var(--accent-color-rgb),0.6)] hover:shadow-[0_0_15px_rgba(var(--accent-color-rgb),0.4)] transition-all duration-500 cursor-pointer"
            >
              <svg className="w-3 h-3 transition-transform duration-500 hover:rotate-45" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>
          ) : (
            <button className="absolute left-[30%] bottom-0 -translate-x-1/2 translate-y-1/2 z-20 w-7 h-7 rounded-full flex items-center justify-center bg-[#0b0410] border border-[rgba(var(--accent-color-rgb),0.25)] text-gray-500 group-hover:text-white group-hover:border-[rgba(var(--accent-color-rgb),0.6)] group-hover:shadow-[0_0_15px_rgba(var(--accent-color-rgb),0.4)] transition-all duration-500 cursor-pointer">
              <svg className="w-3 h-3 transition-transform duration-500 group-hover:rotate-45" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          )}
        </div>
      )}

      {/* Info Body (Opens up more vertical space for additional details) */}
      <div className="pt-4 pb-0.5 px-0.5 flex flex-col justify-end">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h4 className={`font-heading text-sm font-black text-white tracking-wide transition-colors duration-300 leading-tight ${isSpicy ? "text-[#ff0088] drop-shadow-[0_0_8px_rgba(255,0,136,0.6)] animate-pulse" : ""}`}>
              {member.name} {isSpicy && "✨"}
            </h4>
            {member.badges?.map((badge, idx) => (
              <div key={idx} className="relative group/badge inline-flex items-center">
                <span className={`cursor-help px-1.5 py-0.5 rounded text-[8px] font-heading font-black tracking-wider uppercase border transition-all duration-300 flex items-center gap-1 ${getBadgeClasses(badge.theme)}`}>
                  {badge.icon && (
                    badge.icon.startsWith("/") || badge.icon.startsWith("http") ? (
                      <img src={badge.icon} alt={badge.name} className="w-3.5 h-3.5 object-contain rounded-full inline-block" />
                    ) : (
                      <span className="text-[9px] leading-none">{badge.icon}</span>
                    )
                  )}
                  <span>{badge.name}</span>
                </span>
                {/* Tooltip */}
                <div 
                  className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-[#0b0410]/95 border rounded text-[9px] font-mono whitespace-nowrap opacity-0 pointer-events-none group-hover/badge:opacity-100 transition-opacity duration-300 z-50 shadow-[0_0_15px_rgba(0,0,0,0.8)]" 
                  style={{ borderColor: member.accentColor, color: member.accentColor }}
                >
                  <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[4px]" style={{ borderTopColor: member.accentColor }} />
                  {badge.tooltip}
                </div>
              </div>
            ))}
          </div>
          {member.subName && (
            <p className="text-[9px] font-mono text-gray-400 tracking-wider leading-none">
              {member.subName}
            </p>
          )}
        </div>
        <p 
          className="text-[8px] font-mono tracking-widest mt-2 uppercase transition-colors duration-300 truncate"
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

        {/* Quote Line */}
        {member.quote && (
          <div className="mt-3 pt-2.5 border-t border-white/5">
            <p className="text-[9px] font-mono italic text-gray-500 text-center leading-snug group-hover:text-gray-300 transition-colors duration-300">
              "{member.quote}"
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

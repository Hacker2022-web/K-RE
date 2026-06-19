"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCyberAudio } from "@/lib/CyberAudioContext";

gsap.registerPlugin(ScrollTrigger);

interface PlayerStats {
  name: string;
  agent: string;
  adr: number;
  hsRate: number;
}

interface TeamData {
  name: string;
  score: number | string;
  winRatio: string;
  players: PlayerStats[];
  isWinner?: boolean;
}

interface MatchNode {
  id: string;
  round: "quarter" | "semi" | "final";
  teamA: TeamData;
  teamB: TeamData;
  status: "live" | "scheduled" | "completed";
  mapPick: string;
  time: string;
  x: number; // coordinates on bracket canvas
  y: number;
}

const defaultMatchNodes: MatchNode[] = [
  // Quarterfinals
  {
    id: "q1",
    round: "quarter",
    teamA: {
      name: "KØRE Alpha",
      score: 2,
      winRatio: "85%",
      players: [
        { name: "shinigami09", agent: "Jett", adr: 165, hsRate: 28 },
        { name: "Veronica", agent: "Viper", adr: 140, hsRate: 22 },
        { name: "Notgonnadie", agent: "Omen", adr: 132, hsRate: 20 },
      ],
      isWinner: true,
    },
    teamB: {
      name: "Team Vandal",
      score: 1,
      winRatio: "55%",
      players: [
        { name: "Kaelen", agent: "Phoenix", adr: 125, hsRate: 18 },
        { name: "Zenix", agent: "Sova", adr: 110, hsRate: 15 },
        { name: "Ryder", agent: "Sage", adr: 118, hsRate: 19 },
      ],
    },
    status: "completed",
    mapPick: "Bind (Decider)",
    time: "Completed June 1",
    x: 80,
    y: 80,
  },
  {
    id: "q2",
    round: "quarter",
    teamA: {
      name: "Shadow Squad",
      score: 2,
      winRatio: "70%",
      players: [
        { name: "TFX Monster", agent: "Cypher", adr: 138, hsRate: 24 },
        { name: "Chikki", agent: "Killjoy", adr: 128, hsRate: 22 },
        { name: "Yegnis", agent: "Breach", adr: 145, hsRate: 21 },
      ],
      isWinner: true,
    },
    teamB: {
      name: "Viper Gang",
      score: 0,
      winRatio: "48%",
      players: [
        { name: "Striker", agent: "Viper", adr: 112, hsRate: 14 },
        { name: "Vortex", agent: "Gekko", adr: 105, hsRate: 12 },
        { name: "Specter", agent: "Fade", adr: 98, hsRate: 15 },
      ],
    },
    status: "completed",
    mapPick: "Ascent",
    time: "Completed June 1",
    x: 80,
    y: 260,
  },
  {
    id: "q3",
    round: "quarter",
    teamA: {
      name: "KØRE Beta",
      score: 2,
      winRatio: "78%",
      players: [
        { name: "Ary._.", agent: "Reyna", adr: 158, hsRate: 26 },
        { name: "Ben", agent: "Chamber", adr: 148, hsRate: 31 },
        { name: "Adi-", agent: "Sage", adr: 112, hsRate: 17 },
      ],
      isWinner: true,
    },
    teamB: {
      name: "Ascent Esports",
      score: 0,
      winRatio: "52%",
      players: [
        { name: "Phantom", agent: "Omen", adr: 118, hsRate: 18 },
        { name: "Ghost", agent: "Jett", adr: 130, hsRate: 21 },
        { name: "Shadow", agent: "Sova", adr: 115, hsRate: 16 },
      ],
    },
    status: "completed",
    mapPick: "Haven",
    time: "Completed June 2",
    x: 80,
    y: 440,
  },
  {
    id: "q4",
    round: "quarter",
    teamA: {
      name: "Omen Syndicate",
      score: 2,
      winRatio: "66%",
      players: [
        { name: "Yash", agent: "Omen", adr: 135, hsRate: 23 },
        { name: "Mahhen", agent: "Breach", adr: 140, hsRate: 20 },
        { name: "Raiden", agent: "Sage", adr: 120, hsRate: 18 },
      ],
      isWinner: true,
    },
    teamB: {
      name: "Viper Clan",
      score: 1,
      winRatio: "60%",
      players: [
        { name: "Viper0", agent: "Viper", adr: 142, hsRate: 24 },
        { name: "Venom", agent: "Phoenix", adr: 128, hsRate: 17 },
        { name: "Fangs", agent: "Cypher", adr: 115, hsRate: 19 },
      ],
    },
    status: "completed",
    mapPick: "Split (Decider)",
    time: "Completed June 2",
    x: 80,
    y: 620,
  },

  // Semifinals
  {
    id: "s1",
    round: "semi",
    teamA: {
      name: "KØRE Alpha",
      score: 2,
      winRatio: "85%",
      players: [
        { name: "shinigami09", agent: "Jett", adr: 172, hsRate: 30 },
        { name: "Veronica", agent: "Viper", adr: 145, hsRate: 24 },
        { name: "Notgonnadie", agent: "Omen", adr: 128, hsRate: 21 },
      ],
      isWinner: true,
    },
    teamB: {
      name: "Shadow Squad",
      score: 0,
      winRatio: "70%",
      players: [
        { name: "TFX Monster", agent: "Cypher", adr: 122, hsRate: 19 },
        { name: "Chikki", agent: "Killjoy", adr: 118, hsRate: 18 },
        { name: "Yegnis", agent: "Breach", adr: 130, hsRate: 17 },
      ],
    },
    status: "completed",
    mapPick: "Sunset",
    time: "Completed June 4",
    x: 380,
    y: 170,
  },
  {
    id: "s2",
    round: "semi",
    teamA: {
      name: "KØRE Beta",
      score: 2,
      winRatio: "78%",
      players: [
        { name: "Ary._.", agent: "Reyna", adr: 162, hsRate: 29 },
        { name: "Ben", agent: "Chamber", adr: 152, hsRate: 33 },
        { name: "Adi-", agent: "Sage", adr: 120, hsRate: 20 },
      ],
      isWinner: true,
    },
    teamB: {
      name: "Omen Syndicate",
      score: 1,
      winRatio: "66%",
      players: [
        { name: "Yash", agent: "Omen", adr: 130, hsRate: 22 },
        { name: "Mahhen", agent: "Breach", adr: 132, hsRate: 19 },
        { name: "Raiden", agent: "Sage", adr: 125, hsRate: 21 },
      ],
    },
    status: "completed",
    mapPick: "Icebox (Decider)",
    time: "Completed June 5",
    x: 380,
    y: 530,
  },

  // Grand Finals
  {
    id: "f1",
    round: "final",
    teamA: {
      name: "KØRE Alpha",
      score: 1,
      winRatio: "85%",
      players: [
        { name: "shinigami09", agent: "Jett", adr: 175, hsRate: 32 },
        { name: "Veronica", agent: "Viper", adr: 148, hsRate: 25 },
        { name: "Notgonnadie", agent: "Omen", adr: 135, hsRate: 23 },
      ],
    },
    teamB: {
      name: "KØRE Beta",
      score: 1,
      winRatio: "78%",
      players: [
        { name: "Ary._.", agent: "Reyna", adr: 165, hsRate: 30 },
        { name: "Ben", agent: "Chamber", adr: 155, hsRate: 35 },
        { name: "Adi-", agent: "Sage", adr: 122, hsRate: 22 },
      ],
    },
    status: "live",
    mapPick: "Haven (Decider Map)",
    time: "LIVE NOW",
    x: 680,
    y: 350,
  },
];

export default function MatchSchedule() {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const { playClick, playSelect } = useCyberAudio();

  const [zoom, setZoom] = useState(0.85);
  const [pan, setPan] = useState({ x: 20, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedMatch, setSelectedMatch] = useState<MatchNode | null>(null);

  const [matchNodes, setMatchNodes] = useState<MatchNode[]>([]);
  const [liveTeamCount, setLiveTeamCount] = useState<number>(8);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLiveBracket = async () => {
      try {
        const res = await fetch("/api/tournaments");
        if (res.ok) {
          const data = await res.json();
          const champTournament = data.tournaments?.find((t: any) => 
            t.id === "champ-series" || 
            t.id === "k-re-championship-series" ||
            t.id === "kore-championship-series" ||
            t.title.toLowerCase().includes("championship series") ||
            t.title.toLowerCase().includes("championship")
          );
          if (champTournament && champTournament.bracket && champTournament.bracket.matches && champTournament.bracket.matches.length > 0) {
            const bracket = champTournament.bracket;
            const liveMatches: MatchNode[] = [];
            const teamCount = bracket.teamCount || 8;

            bracket.matches.forEach((m: any) => {
              let x = 80;
              let y = 80;

              let roundType: "quarter" | "semi" | "final" = "quarter";
              if (m.round === "Semi-Final") roundType = "semi";
              else if (m.round === "Final") roundType = "final";

              if (teamCount === 8) {
                if (m.id === "QF-1") { x = 80; y = 80; }
                else if (m.id === "QF-2") { x = 80; y = 260; }
                else if (m.id === "QF-3") { x = 80; y = 440; }
                else if (m.id === "QF-4") { x = 80; y = 620; }
                else if (m.id === "SF-1") { x = 380; y = 170; }
                else if (m.id === "SF-2") { x = 380; y = 530; }
                else if (m.id === "F-1") { x = 680; y = 350; }
              } else {
                if (m.id === "SF-1") { x = 80; y = 170; }
                else if (m.id === "SF-2") { x = 80; y = 530; }
                else if (m.id === "F-1") { x = 380; y = 350; }
              }

              let status: "live" | "scheduled" | "completed" = "scheduled";
              if (m.winner) status = "completed";
              else if (m.score1 || m.score2) status = "live";

              let timeStr = m.scheduledAt 
                ? new Date(m.scheduledAt).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })
                : "TBD";
              if (m.winner) {
                timeStr = "Winner: " + m.winner;
              }

              liveMatches.push({
                id: m.id,
                round: roundType,
                teamA: {
                  name: m.team1 || "TBD",
                  score: m.score1 !== undefined ? m.score1 : "",
                  winRatio: "50%",
                  players: [],
                  isWinner: m.winner === m.team1 && !!m.winner,
                },
                teamB: {
                  name: m.team2 || "TBD",
                  score: m.score2 !== undefined ? m.score2 : "",
                  winRatio: "50%",
                  players: [],
                  isWinner: m.winner === m.team2 && !!m.winner,
                },
                status: status,
                mapPick: m.round,
                time: timeStr,
                x,
                y,
              });
            });

            setMatchNodes(liveMatches);
            setLiveTeamCount(teamCount);
            setLoading(false);
            return;
          }
        }
      } catch (e) {
        console.error("Failed to load live bracket data:", e);
      }
      
      setMatchNodes(defaultMatchNodes);
      setLiveTeamCount(8);
      setLoading(false);
    };

    fetchLiveBracket();
  }, []);

  // Smooth scroll fade-in
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(containerRef.current, {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
        },
      });
    });
    return () => ctx.revert();
  }, []);

  // Handle drag mechanics
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Left click only
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Zoom helpers
  const zoomIn = () => {
    playClick();
    setZoom((z) => Math.min(z + 0.1, 1.3));
  };
  const zoomOut = () => {
    playClick();
    setZoom((z) => Math.max(z - 0.1, 0.6));
  };
  const resetCanvas = () => {
    playClick();
    setZoom(0.85);
    setPan({ x: 20, y: 0 });
  };

  return (
    <section
      id="schedule"
      ref={sectionRef}
      className="section-padding relative overflow-hidden bg-[#050008] border-b border-white/5"
    >
      {/* Background Gradients */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[rgba(var(--accent-color-rgb),0.01)] to-transparent pointer-events-none" />
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-[var(--accent-color)] rounded-full blur-[350px] opacity-[0.03] pointer-events-none" />

      <div className="section-container">
        {/* Section Header */}
        <div className="text-center mb-8">
          <h2 className="text-xs font-heading tracking-[0.3em] text-[var(--accent-color)] uppercase mb-3 text-glow-accent transition-colors duration-500">
            Telemetry
          </h2>
          <h3 className="text-3xl sm:text-4xl font-heading font-black mb-3">
            Syndicate <span className="gradient-text">Championship Bracket</span>
          </h3>
          <p className="text-gray-500 max-w-xl mx-auto text-xs sm:text-sm">
            Drag to pan, hover matches for live stats, and click nodes to view player dossiers.
          </p>
        </div>

        {/* DRAGGABLE BRACKET CANVAS WRAPPER */}
        <div 
          ref={containerRef}
          className="relative w-full h-[580px] bg-[#07020e]/60 border border-[rgba(var(--accent-color-rgb),0.15)] rounded-2xl overflow-hidden shadow-[0_10px_40px_rgba(0,0,0,0.6)] cursor-grab active:cursor-grabbing select-none"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Diagnostic Grid Gridlines */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:30px_30px]" />

          {/* Zoom controls float */}
          <div className="absolute bottom-5 right-5 z-20 flex gap-2">
            <button
              onClick={zoomIn}
              className="w-8 h-8 rounded-lg bg-black/80 border border-white/10 text-gray-400 hover:text-white hover:border-[var(--accent-color)] flex items-center justify-center font-heading text-sm transition-all duration-300 cursor-pointer"
            >
              +
            </button>
            <button
              onClick={zoomOut}
              className="w-8 h-8 rounded-lg bg-black/80 border border-white/10 text-gray-400 hover:text-white hover:border-[var(--accent-color)] flex items-center justify-center font-heading text-sm transition-all duration-300 cursor-pointer"
            >
              -
            </button>
            <button
              onClick={resetCanvas}
              className="px-3 py-1 rounded-lg bg-black/80 border border-white/10 text-gray-400 hover:text-white hover:border-[var(--accent-color)] flex items-center justify-center font-heading text-[9px] tracking-wider transition-all duration-300 cursor-pointer"
            >
              RESET
            </button>
          </div>

          {/* ACTUAL TRANSFORMED CANVAS AREA */}
          <div
            ref={canvasRef}
            className="absolute w-[980px] h-[750px] origin-top-left transition-transform duration-75 ease-out"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            }}
          >
            {/* SVG Connecting Flow Lines */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
              <defs>
                <linearGradient id="neon-glow-line" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="var(--accent-color)" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="var(--cta-color)" stopOpacity="0.8" />
                </linearGradient>
              </defs>
              
              {(() => {
                const connections: [string, string][] = [];
                if (liveTeamCount === 8) {
                  connections.push(["QF-1", "SF-1"]);
                  connections.push(["QF-2", "SF-1"]);
                  connections.push(["QF-3", "SF-2"]);
                  connections.push(["QF-4", "SF-2"]);
                  connections.push(["SF-1", "F-1"]);
                  connections.push(["SF-2", "F-1"]);
                } else if (liveTeamCount === 4) {
                  connections.push(["SF-1", "F-1"]);
                  connections.push(["SF-2", "F-1"]);
                } else {
                  // Fallback mock connections
                  connections.push(["q1", "s1"]);
                  connections.push(["q2", "s1"]);
                  connections.push(["q3", "s2"]);
                  connections.push(["q4", "s2"]);
                  connections.push(["s1", "f1"]);
                  connections.push(["s2", "f1"]);
                }

                return connections.map(([fromId, toId], idx) => {
                  const fromMatch = matchNodes.find((m) => m.id === fromId);
                  const toMatch = matchNodes.find((m) => m.id === toId);
                  if (!fromMatch || !toMatch) return null;
                  
                  const x1 = fromMatch.x;
                  const y1 = fromMatch.y;
                  const x2 = toMatch.x;
                  const y2 = toMatch.y;
                  
                  const pathData = `M ${x1 + 200},${y1 + 35} L ${x1 + 200 + 50},${y1 + 35} L ${x1 + 200 + 50},${y2 + 35} L ${x2},${y2 + 35}`;
                  const isFinalFlow = toId === "F-1" || toId === "f1";
                  const strokeWidth = isFinalFlow ? 2 : 1.5;
                  const dashArray = isFinalFlow ? "10,4" : "5,5";
                  const speedClass = isFinalFlow ? "animate-[dash_8s_linear_infinite]" : "animate-[dash_20s_linear_infinite]";

                  return (
                    <path
                      key={idx}
                      d={pathData}
                      fill="none"
                      stroke="url(#neon-glow-line)"
                      strokeWidth={strokeWidth}
                      strokeDasharray={dashArray}
                      className={speedClass}
                    />
                  );
                });
              })()}
            </svg>

            {/* BRACKET NODE MATCH CARDS */}
            {matchNodes.map((match) => {
              const isHovered = selectedMatch?.id === match.id;
              const isLive = match.status === "live";
              
              return (
                <div
                  key={match.id}
                  style={{ left: match.x, top: match.y }}
                  className={`absolute z-10 w-[200px] rounded-xl bg-[#090312]/90 border p-3.5 transition-all duration-300 text-xs font-sans ${
                    isLive 
                      ? "border-[var(--cta-color)] shadow-[0_0_20px_rgba(var(--cta-color-rgb),0.2)]" 
                      : "border-white/10 hover:border-[rgba(var(--accent-color-rgb),0.4)] hover:shadow-[0_0_15px_rgba(var(--accent-color-rgb),0.1)]"
                  }`}
                  onMouseEnter={() => {
                    playClick();
                    setSelectedMatch(match);
                  }}
                  onMouseLeave={() => setSelectedMatch(null)}
                >
                  {/* Telemetry info */}
                  <div className="flex items-center justify-between border-b border-white/5 pb-1.5 mb-2 font-mono text-[8px] uppercase tracking-wider text-gray-500">
                    <span>{match.mapPick}</span>
                    {isLive ? (
                      <span className="text-[var(--cta-color)] font-bold animate-pulse flex items-center gap-1">
                        <span className="w-1 h-1 bg-[var(--cta-color)] rounded-full" />
                        LIVE
                      </span>
                    ) : (
                      <span>{match.time}</span>
                    )}
                  </div>

                  {/* Team A */}
                  <div className="flex justify-between items-center py-1">
                    <span className={`font-semibold ${match.teamA.isWinner ? "text-[var(--accent-color)]" : "text-gray-300"}`}>
                      {match.teamA.name}
                    </span>
                    <span className={`font-mono ${match.teamA.isWinner ? "text-[var(--accent-color)] font-bold" : "text-gray-400"}`}>
                      {match.teamA.score}
                    </span>
                  </div>

                  {/* Team B */}
                  <div className="flex justify-between items-center py-1">
                    <span className={`font-semibold ${match.teamB.isWinner ? "text-[var(--accent-color)]" : "text-gray-300"}`}>
                      {match.teamB.name}
                    </span>
                    <span className={`font-mono ${match.teamB.isWinner ? "text-[var(--accent-color)] font-bold" : "text-gray-400"}`}>
                      {match.teamB.score}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* FLOATING DOSSIER DETAIL POPUP */}
            {selectedMatch && (
              <div
                style={{
                  left: selectedMatch.x + 215,
                  top: selectedMatch.y - 20,
                  transform: "translateZ(50px)"
                }}
                className="absolute z-20 w-[240px] glass rounded-2xl p-4 border border-[rgba(var(--accent-color-rgb),0.3)] shadow-[0_10px_30px_rgba(0,0,0,0.8)] backdrop-blur-xl animate-[fadeIn_0.2s_ease-out] font-sans text-xs crt-screen"
              >
                <div className="border-b border-white/10 pb-2 mb-3">
                  <h4 className="font-heading text-[10px] tracking-wider text-[var(--accent-color)] uppercase">Match Dossier Telemetry</h4>
                  <p className="text-[8px] text-gray-500 font-mono mt-0.5">{selectedMatch.time}</p>
                </div>

                {/* Team A details */}
                <div className="mb-4">
                  <div className="flex justify-between font-bold text-white border-b border-white/5 pb-1">
                    <span>{selectedMatch.teamA.name}</span>
                    <span className="text-[var(--accent-color)] text-[9px] font-mono">WIN WR: {selectedMatch.teamA.winRatio}</span>
                  </div>
                  <div className="mt-1 space-y-1 text-[9px] font-mono text-gray-400">
                    {selectedMatch.teamA.players && selectedMatch.teamA.players.length > 0 ? (
                      selectedMatch.teamA.players.map((p, i) => (
                        <div key={i} className="flex justify-between">
                          <span>{p.name} ({p.agent})</span>
                          <span>ADR:{p.adr} HS:{p.hsRate}%</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-[8px] text-gray-500 italic">ROSTER TELEMETRY CLASSIFIED</p>
                    )}
                  </div>
                </div>

                {/* Team B details */}
                <div>
                  <div className="flex justify-between font-bold text-white border-b border-white/5 pb-1">
                    <span>{selectedMatch.teamB.name}</span>
                    <span className="text-[var(--accent-color)] text-[9px] font-mono">WIN WR: {selectedMatch.teamB.winRatio}</span>
                  </div>
                  <div className="mt-1 space-y-1 text-[9px] font-mono text-gray-400">
                    {selectedMatch.teamB.players && selectedMatch.teamB.players.length > 0 ? (
                      selectedMatch.teamB.players.map((p, i) => (
                        <div key={i} className="flex justify-between">
                          <span>{p.name} ({p.agent})</span>
                          <span>ADR:{p.adr} HS:{p.hsRate}%</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-[8px] text-gray-500 italic">ROSTER TELEMETRY CLASSIFIED</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

    </section>
  );
}

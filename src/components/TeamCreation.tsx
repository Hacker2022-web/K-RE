"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "framer-motion";

gsap.registerPlugin(ScrollTrigger);

interface Player {
  id: number;
  name: string;
  role: string;
  rank: string;
}

const roleColors: Record<string, string> = {
  Duelist: "from-red-955/40 to-red-955/10",
  Initiator: "from-purple-955/40 to-purple-955/10",
  Controller: "from-blue-955/40 to-blue-955/10",
  Sentinel: "from-green-955/40 to-green-955/10",
  Flex: "from-yellow-955/40 to-yellow-955/10",
};

const roles = ["Duelist", "Initiator", "Controller", "Sentinel", "Flex"];

export default function TeamCreation() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [form, setForm] = useState({ name: "", role: "Duelist", rank: "" });

  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = contentRef.current?.querySelectorAll(".team-card");
      if (cards) {
        gsap.from(cards, {
          y: 60,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12,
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

  const addPlayer = () => {
    if (players.length >= 5) return;
    if (!form.name.trim()) return;
    setPlayers([
      ...players,
      { id: Date.now(), name: form.name, role: form.role, rank: form.rank || "Unranked" },
    ]);
    setForm({ name: "", role: "Duelist", rank: "" });
  };

  const removePlayer = (id: number) => {
    setPlayers(players.filter((p) => p.id !== id));
  };

  return (
    <section
      id="team"
      ref={sectionRef}
      className="section-padding relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[rgba(var(--cta-color-rgb),0.02)] to-transparent" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-[var(--cta-color)] rounded-full blur-[200px] opacity-[0.03] transition-colors duration-500" />

      <div className="section-container">
        <div className="text-center mb-12 lg:mb-16">
          <h2 className="text-xs font-heading tracking-[0.3em] text-[var(--accent-color)] uppercase mb-4 text-glow-accent transition-colors duration-500">
            Squad Up
          </h2>
          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold mb-4">
            Create Your <span className="gradient-text">Team</span>
          </h3>
          <p className="text-gray-500 max-w-xl mx-auto text-sm sm:text-base">
            Build your dream KØRE. Add up to 5 players and dominate the competition.
          </p>
        </div>

        <div ref={contentRef} className="max-w-4xl mx-auto">
          <div className="glass rounded-2xl p-6 sm:p-8 neon-border-accent mb-8 transition-colors duration-500">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <input
                type="text"
                placeholder="Player Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="input-field"
              >
                {roles.map((r) => (
                  <option key={r} value={r} className="bg-[#0a0015]">
                    {r}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Rank (optional)"
                value={form.rank}
                onChange={(e) => setForm({ ...form, rank: e.target.value })}
                className="input-field"
              />
            </div>
            <button
              onClick={addPlayer}
              disabled={players.length >= 5}
              className="btn-primary w-full disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>Add Player ({players.length}/5)</span>
            </button>
          </div>

          <AnimatePresence>
            {players.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <div className="w-20 h-20 mx-auto mb-4 rounded-full glass flex items-center justify-center">
                  <svg className="w-8 h-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                </div>
                <p className="text-gray-500 text-sm font-heading tracking-wider">
                  No players yet. Add your squad members above.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {players.map((player) => (
                <motion.div
                  key={player.id}
                  layout
                  initial={{ opacity: 0, scale: 0.8, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="team-card glass-card rounded-xl p-5 relative group"
                >
                  <button
                    onClick={() => removePlayer(player.id)}
                    className="absolute top-3 right-3 w-6 h-6 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 opacity-0 group-hover:opacity-100 transition-opacity text-xs cursor-pointer"
                  >
                    ✕
                  </button>

                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--accent-color)] to-[var(--cta-color)] flex items-center justify-center text-sm font-bold font-heading transition-colors duration-500">
                      {player.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-heading text-sm text-white">{player.name}</p>
                      <p className="text-xs text-gray-500">{player.rank}</p>
                    </div>
                  </div>

                  <span
                    className={`inline-block text-[10px] font-heading tracking-wider uppercase px-3 py-1 rounded-full bg-gradient-to-r ${roleColors[player.role] || "from-gray-600 to-gray-800"} text-white`}
                  >
                    {player.role}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {players.length > 0 && (
            <div className="text-center mt-8">
              <button className="btn-primary cursor-pointer">
                <span>Lock In KØRE</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

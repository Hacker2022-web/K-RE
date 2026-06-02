"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface Match {
  date: string;
  time: string;
  opponent: string;
  map: string;
  status: "upcoming" | "live" | "finished";
}

const matches: Match[] = [];

const statusConfig = {
  upcoming: { label: "Upcoming", color: "text-[var(--accent-color)]", bg: "bg-[rgba(var(--accent-color-rgb),0.1)]", border: "border-[rgba(var(--accent-color-rgb),0.25)]" },
  live: { label: "LIVE", color: "text-[var(--cta-color)]", bg: "bg-[rgba(var(--cta-color-rgb),0.1)]", border: "border-[rgba(var(--cta-color-rgb),0.25)]" },
  finished: { label: "Finished", color: "text-gray-500", bg: "bg-gray-500/10", border: "border-gray-500/30" },
};

export default function MatchSchedule() {
  const sectionRef = useRef<HTMLElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const rows = tableRef.current?.querySelectorAll(".match-row");
      if (rows && rows.length > 0) {
        gsap.from(rows, {
          x: -40,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
        });
      }
    });
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="schedule"
      ref={sectionRef}
      className="section-padding relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[rgba(var(--accent-color-rgb),0.02)] to-transparent" />
      <div className="absolute top-1/2 left-0 w-[400px] h-[400px] bg-[var(--accent-color)] rounded-full blur-[200px] opacity-[0.03] transition-colors duration-500" />

      <div className="section-container">
        <div className="text-center mb-12 lg:mb-16">
          <h2 className="text-xs font-heading tracking-[0.3em] text-[var(--accent-color)] uppercase mb-4 text-glow-accent transition-colors duration-500">
            Schedule
          </h2>
          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold mb-4">
            Match <span className="gradient-text">Dashboard</span>
          </h3>
          <p className="text-gray-500 max-w-xl mx-auto text-sm sm:text-base">
            Stay updated with upcoming matches and live scores.
          </p>
        </div>

        <div
          ref={tableRef}
          className="max-w-4xl mx-auto glass rounded-2xl overflow-hidden neon-border-accent transition-colors duration-500"
        >
          {matches.length === 0 ? (
            <div className="p-12 text-center text-sm text-gray-400 font-heading tracking-wider uppercase">
              no matches held yet
            </div>
          ) : (
            <>
              <div className="hidden sm:grid grid-cols-5 gap-4 p-5 border-b border-[rgba(var(--accent-color-rgb),0.15)] bg-[rgba(10,5,20,0.5)]">
                {["Date", "Time", "Opponent", "Map", "Status"].map((h) => (
                  <div key={h} className="text-xs font-heading tracking-wider text-gray-500 uppercase">
                    {h}
                  </div>
                ))}
              </div>

              {matches.map((match, i) => {
                const sc = statusConfig[match.status];
                return (
                  <div
                    key={i}
                    className={`match-row grid grid-cols-2 sm:grid-cols-5 gap-4 p-5 items-center border-b border-[rgba(var(--accent-color-rgb),0.08)] hover:bg-[rgba(var(--accent-color-rgb),0.03)] transition-all duration-300 ${
                      match.status === "live" ? "bg-[rgba(var(--cta-color-rgb),0.04)]" : ""
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="text-sm text-white font-medium">{match.date}</span>
                      <span className="text-xs text-gray-500 sm:hidden">{match.time}</span>
                    </div>
                    <div className="text-sm text-gray-300 hidden sm:block">{match.time}</div>
                    <div className="text-sm text-white font-heading flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[var(--accent-color)]/60 transition-colors duration-500" />
                      {match.opponent}
                    </div>
                    <div className="text-sm text-gray-400">{match.map}</div>
                    <div>
                      <span
                        className={`inline-block text-[10px] font-heading tracking-wider uppercase px-3 py-1 rounded-full border ${sc.bg} ${sc.border} ${sc.color} transition-all duration-500`}
                      >
                        {match.status === "live" && (
                          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--cta-color)] animate-pulse mr-1.5 align-middle transition-colors duration-500" />
                        )}
                        {sc.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

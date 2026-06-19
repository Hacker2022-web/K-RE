"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface Event {
  title: string;
  prize: string;
  date: string;
  game: string;
  type: string;
  targetDate: Date;
}

const staticEvents: Event[] = [
  {
    title: "KØRE Championship Series",
    prize: "₹10,000",
    date: "June 15, 2026",
    game: "Valorant",
    type: "Major",
    targetDate: new Date("2026-06-15"),
  },
  {
    title: "Shadow Strike Cup",
    prize: "₹5,000",
    date: "July 1, 2026",
    game: "Valorant",
    type: "Premium",
    targetDate: new Date("2026-07-01"),
  },
  {
    title: "Neon Collision",
    prize: "₹3,000",
    date: "July 20, 2026",
    game: "Valorant",
    type: "Weekly",
    targetDate: new Date("2026-07-20"),
  },
  {
    title: "Proving Grounds",
    prize: "₹50,000",
    date: "August 5, 2026",
    game: "Valorant",
    type: "Open",
    targetDate: new Date("2026-08-05"),
  },
];

// Single shared countdown that updates all timers at once, and only when visible
function useVisibleCountdown(targets: Date[]) {
  const [times, setTimes] = useState<{ d: number; h: number; m: number; s: number }[]>(() =>
    targets.map(() => ({ d: 0, h: 0, m: 0, s: 0 }))
  );
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    let observer: IntersectionObserver | null = null;

    const calculate = () => {
      const now = Date.now();
      setTimes(
        targets.map((target) => {
          const diff = target.getTime() - now;
          if (diff <= 0) return { d: 0, h: 0, m: 0, s: 0 };
          return {
            d: Math.floor(diff / (1000 * 60 * 60 * 24)),
            h: Math.floor((diff / (1000 * 60 * 60)) % 24),
            m: Math.floor((diff / (1000 * 60)) % 60),
            s: Math.floor((diff / 1000) % 60),
          };
        })
      );
    };

    // Calculate once immediately
    calculate();

    // Only tick when the section is visible on screen
    observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!interval) {
            interval = setInterval(calculate, 1000);
          }
        } else {
          if (interval) {
            clearInterval(interval);
            interval = null;
          }
        }
      },
      { threshold: 0.05 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (interval) clearInterval(interval);
      if (observer) observer.disconnect();
    };
  }, [targets]);

  return { times, sectionRef };
}

function CountdownDisplay({ time }: { time?: { d: number; h: number; m: number; s: number } }) {
  const displayTime = time || { d: 0, h: 0, m: 0, s: 0 };
  return (
    <div className="flex gap-3 sm:gap-4">
      {Object.entries(displayTime).map(([key, val]) => (
        <div key={key} className="text-center">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-[rgba(10,5,20,0.8)] border border-[rgba(var(--accent-color-rgb),0.2)] flex items-center justify-center transition-colors duration-500">
            <span className="text-sm sm:text-base font-heading font-bold gradient-text">
              {String(val).padStart(2, "0")}
            </span>
          </div>
          <span className="text-[8px] sm:text-[10px] font-heading tracking-wider text-gray-500 uppercase mt-1 block">
            {key}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function EventsSection() {
  const [eventsList, setEventsList] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLiveTournaments() {
      try {
        const res = await fetch("/api/tournaments");
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.tournaments && data.tournaments.length > 0) {
            const mapped = data.tournaments.map((t: any) => {
              let targetDate = new Date(t.date);
              if (isNaN(targetDate.getTime())) {
                // If parsing fails, default to 30 days in the future
                targetDate = new Date();
                targetDate.setDate(targetDate.getDate() + 30);
              }
              return {
                title: t.title,
                prize: t.prize,
                date: t.date,
                game: t.game,
                type: t.type,
                targetDate,
              };
            });
            setEventsList(mapped);
            setLoading(false);
            return;
          }
        }
      } catch (e) {
        console.error("Failed to fetch upcoming tournaments:", e);
      }
      setEventsList(staticEvents);
      setLoading(false);
    }

    fetchLiveTournaments();
  }, []);

  const targetDates = useMemo(() => eventsList.map((e) => e.targetDate), [eventsList]);
  const { times, sectionRef } = useVisibleCountdown(targetDates);

  useEffect(() => {
    if (loading) return;
    const ctx = gsap.context(() => {
      const cards = sectionRef.current?.querySelectorAll(".event-card");
      if (cards && cards.length > 0) {
        gsap.from(cards, {
          y: 80,
          opacity: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: "power3.out",
        });
      }
    });
    return () => ctx.revert();
  }, [loading]);

  return (
    <section
      id="events"
      ref={sectionRef}
      className="section-padding relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[rgba(var(--cta-color-rgb),0.02)] via-50% to-transparent" />
      <div className="absolute bottom-0 left-1/3 w-[500px] h-[500px] bg-[var(--cta-color)] rounded-full blur-[250px] opacity-[0.04] transition-colors duration-500" />

      <div className="section-container">
        <div className="text-center mb-12 lg:mb-16">
          <h2 className="text-xs font-heading tracking-[0.3em] text-[var(--accent-color)] uppercase mb-4 text-glow-accent transition-colors duration-500">
            Events
          </h2>
          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold mb-4">
            Upcoming <span className="gradient-text">Tournaments</span>
          </h3>
          <p className="text-gray-500 max-w-xl mx-auto text-sm sm:text-base">
            Mark your calendars. The next battles await.
          </p>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="w-8 h-8 border-2 border-t-transparent border-[var(--accent-color)] rounded-full animate-spin mx-auto" />
            <p className="text-xs text-gray-500 mt-3 font-mono">LOADING EVENTS TELEMETRY...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {eventsList.map((event, i) => (
              <div
                key={i}
                className="event-card glass-card rounded-xl p-5 sm:p-6 flex flex-col relative group"
              >
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[var(--accent-color)] to-[var(--cta-color)] rounded-t-xl opacity-0 group-hover:opacity-100 transition-all duration-300" />

                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-heading tracking-wider uppercase px-2.5 py-1 rounded-full bg-[rgba(var(--accent-color-rgb),0.1)] border border-[rgba(var(--accent-color-rgb),0.2)] text-[var(--accent-color)] transition-colors duration-500">
                    {event.type}
                  </span>
                  <span className="text-lg sm:text-xl font-heading font-bold gradient-text">
                    {event.prize}
                  </span>
                </div>

                <h4 className="font-heading text-sm sm:text-base text-white font-semibold mb-1">
                  {event.title}
                </h4>
                <p className="text-xs text-gray-500 mb-1">{event.game}</p>
                <p className="text-xs text-gray-500 mb-4">{event.date}</p>

                <div className="mt-auto">
                  <p className="text-[10px] font-heading tracking-wider text-gray-500 uppercase mb-2">
                    Starts in
                  </p>
                  <CountdownDisplay time={times[i]} />
                </div>

                <button
                  onClick={() => {
                    window.location.href = "/dashboard?tab=tournaments";
                  }}
                  className="w-full mt-4 btn-primary text-xs py-3 cursor-pointer text-center"
                >
                  <span>Register</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

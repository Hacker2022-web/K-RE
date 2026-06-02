"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAuth } from "@/lib/AuthContext";

gsap.registerPlugin(ScrollTrigger);

export default function MerchSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { user } = useAuth();
  const [checkingAuth, setCheckingAuth] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (cardRef.current) {
        gsap.from(cardRef.current, {
          y: 60,
          opacity: 0,
          duration: 0.8,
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

  const handleEnterVault = async () => {
    setCheckingAuth(true);
    try {
      // Check auth status
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          router.push("/dashboard?tab=merch");
        } else {
          router.push("/auth");
        }
      } else {
        router.push("/auth");
      }
    } catch (err) {
      router.push("/auth");
    } finally {
      setCheckingAuth(false);
    }
  };

  return (
    <section
      id="merch"
      ref={sectionRef}
      className="section-padding relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[rgba(var(--accent-color-rgb),0.02)] via-30% to-[rgba(var(--cta-color-rgb),0.02)]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[var(--accent-color)] rounded-full blur-[350px] opacity-[0.03] transition-colors duration-500 pointer-events-none" />

      <div className="section-container">
        <div className="text-center mb-10 lg:mb-12">
          <h2 className="text-xs font-heading tracking-[0.3em] text-[var(--accent-color)] uppercase mb-4 text-glow-accent transition-colors duration-500">
            Exclusive Vault
          </h2>
          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold mb-4">
            Official <span className="gradient-text">Merchandise</span>
          </h3>
          <p className="text-gray-500 max-w-xl mx-auto text-sm sm:text-base">
            Premium esports gear engineered for KØRE players. Log in to access pre-order staking portals.
          </p>
        </div>

        <div className="max-w-3xl mx-auto" ref={cardRef}>
          <div className="glass rounded-2xl p-8 sm:p-12 border border-[rgba(var(--accent-color-rgb),0.25)] shadow-[0_15px_50px_rgba(0,0,0,0.7)] relative overflow-hidden text-center group">
            {/* Ambient neon backdrop shapes */}
            <div className="absolute top-0 left-0 w-8 h-[2px] bg-[var(--accent-color)]" style={{ boxShadow: "0 0 10px var(--accent-color)" }} />
            <div className="absolute top-0 left-0 w-[2px] h-8 bg-[var(--accent-color)]" style={{ boxShadow: "0 0 10px var(--accent-color)" }} />
            <div className="absolute bottom-0 right-0 w-8 h-[2px] bg-[var(--cta-color)]" style={{ boxShadow: "0 0 10px var(--cta-color)" }} />
            <div className="absolute bottom-0 right-0 w-[2px] h-8 bg-[var(--cta-color)]" style={{ boxShadow: "0 0 10px var(--cta-color)" }} />

            <div className="absolute inset-0 bg-gradient-to-tr from-[rgba(var(--accent-color-rgb),0.02)] to-[rgba(var(--cta-color-rgb),0.02)] opacity-50 pointer-events-none" />

            <div className="max-w-md mx-auto space-y-6 relative z-10">
              <div className="inline-flex items-center gap-3 glass rounded-full px-5 py-2 border border-white/5 bg-white/5">
                <span className="w-2 h-2 rounded-full bg-[var(--accent-color)] animate-pulse" />
                <span className="text-[10px] font-heading tracking-widest text-gray-300">VAULT ONLINE — MEMBERS ONLY</span>
              </div>

              <div className="space-y-2">
                <h4 className="text-2xl sm:text-3xl font-heading font-black tracking-wider text-white">
                  KØRE APPAREL
                </h4>
                <p className="text-gray-400 text-xs sm:text-sm leading-relaxed font-sans">
                  The exclusive championship hoodie, jerseys, and XXL glowing mousepads are now available for early pre-order. Connect your player session credentials to enter the vault.
                </p>
              </div>

              {/* Items checklist */}
              <div className="grid grid-cols-2 gap-3 text-left max-w-sm mx-auto py-2 text-[10px] font-heading tracking-wider text-gray-500 font-mono">
                <div className="flex items-center gap-2">
                  <span className="text-[var(--accent-color)]">✓</span> CHAMPIONSHIP HOODIE
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[var(--accent-color)]">✓</span> CUSTOM PLAYER JERSEY
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[var(--accent-color)]">✓</span> GLOWING MOUSEPAD XXL
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[var(--accent-color)]">✓</span> LTD EDITION PANEL CAP
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={handleEnterVault}
                  disabled={checkingAuth}
                  className="btn-primary py-3.5 px-10 text-xs tracking-[0.25em] font-heading cursor-pointer uppercase"
                >
                  {checkingAuth ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
                      <span>CHECKING SEC-STREAM...</span>
                    </div>
                  ) : (
                    <span>ENTER MERCH VAULT</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

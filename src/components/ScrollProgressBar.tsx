"use client";

import { useEffect, useRef } from "react";

export default function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.transform = `scaleX(${progress / 100})`;
    };

    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div className="fixed top-0 left-0 w-full h-[2px] z-[9997]">
      <div
        ref={barRef}
        className="h-full origin-left"
        style={{
          background: "linear-gradient(90deg, var(--accent-color), var(--cta-color), var(--accent-color))",
          backgroundSize: "200% 100%",
          boxShadow: "0 0 10px rgba(var(--accent-color-rgb), 0.5), 0 0 20px rgba(var(--cta-color-rgb), 0.3)",
          transform: "scaleX(0)",
          willChange: "transform",
        }}
      />
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { useCyberTheme } from "@/lib/CyberThemeContext";

export default function CustomCursor() {
  const { graphicsMode } = useCyberTheme();
  const cursorRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (graphicsMode === "eco") {
      // Ensure the cursor-hiding class is removed in Eco Mode
      document.documentElement.classList.remove("custom-cursor-active");
      return;
    }

    // Add class to hide default browser cursor
    document.documentElement.classList.add("custom-cursor-active");

    const cursor = cursorRef.current;
    const trail = trailRef.current;
    if (!cursor || !trail) return;

    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;
    let isHovering = false;
    let animId: number;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.transform = `translate(${mouseX - 12}px, ${mouseY - 12}px)`;
    };

    const onPointerOver = (e: PointerEvent) => {
      const el = e.target as HTMLElement;
      const hoverable =
        el.tagName === "A" ||
        el.tagName === "BUTTON" ||
        el.tagName === "INPUT" ||
        el.tagName === "SELECT" ||
        el.closest("a") ||
        el.closest("button") ||
        el.getAttribute("role") === "button" ||
        el.classList.contains("cursor-pointer") ||
        el.classList.contains("glass-card");

      if (hoverable !== isHovering) {
        isHovering = !!hoverable;
        if (isHovering) {
          cursor.style.width = "48px";
          cursor.style.height = "48px";
          cursor.style.borderColor = "var(--cta-color)";
          cursor.style.backgroundColor = "rgba(var(--cta-color-rgb), 0.08)";
          cursor.style.boxShadow =
            "0 0 30px rgba(var(--cta-color-rgb), 0.4), 0 0 60px rgba(var(--cta-color-rgb), 0.15)";
          trail.style.opacity = "0";
        } else {
          cursor.style.width = "24px";
          cursor.style.height = "24px";
          cursor.style.borderColor = "rgba(var(--accent-color-rgb), 0.6)";
          cursor.style.backgroundColor = "transparent";
          cursor.style.boxShadow =
            "0 0 20px rgba(var(--accent-color-rgb), 0.25), 0 0 40px rgba(var(--accent-color-rgb), 0.12)";
          trail.style.opacity = "1";
        }
      }
    };

    document.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("pointerover", onPointerOver, { passive: true });

    // Trail lerp animation
    const animate = () => {
      cursorX += (mouseX - cursorX) * 0.15;
      cursorY += (mouseY - cursorY) * 0.15;
      trail.style.transform = `translate(${cursorX - 2}px, ${cursorY - 2}px)`;
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("pointerover", onPointerOver);
      cancelAnimationFrame(animId);
      document.documentElement.classList.remove("custom-cursor-active");
    };
  }, [graphicsMode]);

  if (graphicsMode === "eco") return null;

  return (
    <>
      {/* Outer Ring */}
      <div
        ref={cursorRef}
        className="fixed top-0 left-0 pointer-events-none z-[9999] rounded-full border transition-[width,height,border-color,background-color,box-shadow] duration-200"
        style={{
          width: "24px",
          height: "24px",
          borderColor: "rgba(var(--accent-color-rgb), 0.6)",
          borderWidth: "2px",
          backgroundColor: "transparent",
          boxShadow: "0 0 20px rgba(var(--accent-color-rgb), 0.2), 0 0 40px rgba(var(--accent-color-rgb), 0.1)",
          transform: "translate(-12px, -12px)",
          willChange: "transform",
        }}
      />
      {/* Inner Dot */}
      <div
        ref={trailRef}
        className="fixed top-0 left-0 pointer-events-none z-[9998] rounded-full"
        style={{
          width: "4px",
          height: "4px",
          backgroundColor: "var(--accent-color)",
          boxShadow: "0 0 10px var(--accent-color), 0 0 20px rgba(var(--accent-color-rgb), 0.4)",
          transform: "translate(-2px, -2px)",
          willChange: "transform",
        }}
      />
    </>
  );
}

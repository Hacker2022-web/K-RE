"use client";

import React, { useEffect, useRef } from "react";
import { usePookie } from "@/lib/PookieContext";

export default function HeartsRain() {
  const { settings } = usePookie();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!settings?.heartsRain) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    interface Heart {
      x: number;
      y: number;
      size: number;
      speed: number;
      sway: number;
      swaySpeed: number;
      char: string;
      opacity: number;
    }

    const hearts: Heart[] = [];
    const characters = ["💖", "💕", "🎀", "💖", "🌸", "✨"];
    const maxHearts = 45;

    // Distribute initially
    for (let i = 0; i < maxHearts; i++) {
      hearts.push({
        x: Math.random() * width,
        y: Math.random() * height - height - 20, // Start above screen
        size: Math.random() * 15 + 12,
        speed: Math.random() * 1.5 + 0.8,
        sway: Math.random() * 2 * Math.PI,
        swaySpeed: Math.random() * 0.02 + 0.005,
        char: characters[Math.floor(Math.random() * characters.length)],
        opacity: Math.random() * 0.5 + 0.4,
      });
    }

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < hearts.length; i++) {
        const h = hearts[i];

        h.y += h.speed;
        h.sway += h.swaySpeed;
        const currentX = h.x + Math.sin(h.sway) * 15;

        // Reset particle if it leaves the bottom
        if (h.y > height + 30) {
          h.y = -20;
          h.x = Math.random() * width;
          h.speed = Math.random() * 1.5 + 0.8;
          h.opacity = Math.random() * 0.5 + 0.4;
        }

        ctx.save();
        ctx.globalAlpha = h.opacity;
        ctx.font = `${h.size}px Arial, sans-serif`;
        ctx.fillText(h.char, currentX, h.y);
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    animationFrameId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [settings?.heartsRain]);

  if (!settings?.heartsRain) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 9999 }}
    />
  );
}

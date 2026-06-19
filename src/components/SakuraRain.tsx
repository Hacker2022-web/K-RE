"use client";

import React, { useEffect, useRef } from "react";
import { usePookie } from "@/lib/PookieContext";

export default function SakuraRain() {
  const { settings } = usePookie();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!settings?.sakuraRain) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    interface Petal {
      x: number;
      y: number;
      size: number;
      speed: number;
      sway: number;
      swaySpeed: number;
      rotation: number;
      rotationSpeed: number;
      opacity: number;
    }

    const petals: Petal[] = [];
    const maxPetals = 45;

    for (let i = 0; i < maxPetals; i++) {
      petals.push({
        x: Math.random() * width,
        y: Math.random() * height - height - 20,
        size: Math.random() * 8 + 6,
        speed: Math.random() * 1.2 + 0.6,
        sway: Math.random() * 2 * Math.PI,
        swaySpeed: Math.random() * 0.01 + 0.005,
        rotation: Math.random() * 2 * Math.PI,
        rotationSpeed: Math.random() * 0.02 - 0.01,
        opacity: Math.random() * 0.4 + 0.4,
      });
    }

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    const drawPetal = (x: number, y: number, size: number, rotation: number) => {
      ctx.beginPath();
      // Draw a sakura petal shape: ellipse
      ctx.ellipse(x, y, size, size / 2, rotation, 0, 2 * Math.PI);
      ctx.fillStyle = "rgba(255, 0, 212, 0.85)"; // Hot Pink
      ctx.fill();

      // Inner lighter petal highlight
      ctx.beginPath();
      ctx.ellipse(x, y, size * 0.6, size * 0.3, rotation, 0, 2 * Math.PI);
      ctx.fillStyle = "rgba(255, 175, 235, 0.9)"; // Light Pink
      ctx.fill();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];

        p.y += p.speed;
        p.sway += p.swaySpeed;
        p.rotation += p.rotationSpeed;
        const currentX = p.x + Math.sin(p.sway) * 20;

        if (p.y > height + 20) {
          p.y = -20;
          p.x = Math.random() * width;
          p.speed = Math.random() * 1.2 + 0.6;
          p.opacity = Math.random() * 0.4 + 0.4;
        }

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.shadowColor = "#ff00d4";
        ctx.shadowBlur = 6;
        drawPetal(currentX, p.y, p.size, p.rotation);
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    animationFrameId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [settings?.sakuraRain]);

  if (!settings?.sakuraRain) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 9991 }}
    />
  );
}

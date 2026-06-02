"use client";

import { useEffect } from "react";
import { useCyberTheme } from "@/lib/CyberThemeContext";

export default function GraphicsModeClassSetter() {
  const { graphicsMode } = useCyberTheme();

  useEffect(() => {
    const body = document.body;
    body.classList.remove("eco-mode", "perf-mode");
    if (graphicsMode === "eco") {
      body.classList.add("eco-mode");
    } else if (graphicsMode === "performance") {
      body.classList.add("perf-mode");
    }
  }, [graphicsMode]);

  return null;
}

"use client";

import { useEffect, useRef } from "react";
import { useCyberTheme } from "@/lib/CyberThemeContext";

export default function CyberBackground() {
  const { accentRgb, graphicsMode } = useCyberTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Normalize theme RGB string "r, g, b" to array of floats [0..1]
  const colorParts = accentRgb.split(",").map(Number);
  const normalizedColor = colorParts.map((val) => val / 255);

  useEffect(() => {
    if (graphicsMode === "eco") return;

    const canvasEl = canvasRef.current;
    if (!canvasEl) return;

    let gl: WebGLRenderingContext | null = null;
    let shaderProgram: WebGLProgram | null = null;
    let uniforms: Record<string, WebGLUniformLocation | null> = {};
    let animationFrameId: number;

    const pointer = { x: 0, y: 0, tX: 0, tY: 0 };

    // Initialize WebGL
    gl = canvasEl.getContext("webgl") || (canvasEl.getContext("experimental-webgl") as WebGLRenderingContext);
    if (!gl) {
      console.error("WebGL not supported");
      return;
    }

    const vsSource = `
      precision mediump float;
      varying vec2 vUv;
      attribute vec2 a_position;
      void main() {
        vUv = 0.5 * (a_position + 1.0);
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    const loops = graphicsMode === "performance" ? 6 : 15;
    const fsSource = `
      precision mediump float;
      varying vec2 vUv;
      uniform float u_time;
      uniform float u_ratio;
      uniform vec2 u_pointer_position;
      uniform vec3 u_color;
      uniform float u_speed;
      
      vec2 rotate(vec2 uv, float th) {
        return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
      }
      
      float neuro_shape(vec2 uv, float t, float p) {
        vec2 sine_acc = vec2(0.0);
        vec2 res = vec2(0.0);
        float scale = 8.0;
        for (int j = 0; j < ${loops}; j++) {
          uv = rotate(uv, 1.0);
          sine_acc = rotate(sine_acc, 1.0);
          vec2 layer = uv * scale + float(j) + sine_acc - t;
          sine_acc += sin(layer) + 2.4 * p;
          res += (0.5 + 0.5 * cos(layer)) / scale;
          scale *= 1.2;
        }
        return res.x + res.y;
      }
      
      void main() {
        vec2 uv = 0.5 * vUv;
        uv.x *= u_ratio;
        vec2 pointer = vUv - u_pointer_position;
        pointer.x *= u_ratio;
        float p = clamp(length(pointer), 0.0, 1.0);
        p = 0.5 * pow(1.0 - p, 2.0);
        float t = u_speed * u_time;
        vec3 col = vec3(0.0);
        float noise = neuro_shape(uv, t, p);
        noise = 1.2 * pow(noise, 3.0);
        noise += pow(noise, 10.0);
        noise = max(0.0, noise - 0.5);
        noise *= (1.0 - length(vUv - 0.5));
        col = u_color * noise;
        gl_FragColor = vec4(col, noise);
      }
    `;

    // Helper functions for shader setup
    function createShader(glCtx: WebGLRenderingContext, source: string, type: number): WebGLShader | null {
      const shader = glCtx.createShader(type);
      if (!shader) return null;
      glCtx.shaderSource(shader, source);
      glCtx.compileShader(shader);
      if (!glCtx.getShaderParameter(shader, glCtx.COMPILE_STATUS)) {
        console.error("Shader compile error:", glCtx.getShaderInfoLog(shader));
        glCtx.deleteShader(shader);
        return null;
      }
      return shader;
    }

    function createProgram(glCtx: WebGLRenderingContext, vs: WebGLShader, fs: WebGLShader): WebGLProgram | null {
      const program = glCtx.createProgram();
      if (!program) return null;
      glCtx.attachShader(program, vs);
      glCtx.attachShader(program, fs);
      glCtx.linkProgram(program);
      if (!glCtx.getProgramParameter(program, glCtx.LINK_STATUS)) {
        console.error("Program link error:", glCtx.getProgramInfoLog(program));
        return null;
      }
      return program;
    }

    function getUniformLocations(glCtx: WebGLRenderingContext, program: WebGLProgram) {
      const locs: Record<string, WebGLUniformLocation | null> = {};
      const uniformCount = glCtx.getProgramParameter(program, glCtx.ACTIVE_UNIFORMS);
      for (let i = 0; i < uniformCount; i++) {
        const activeInfo = glCtx.getActiveUniform(program, i);
        if (activeInfo) {
          locs[activeInfo.name] = glCtx.getUniformLocation(program, activeInfo.name);
        }
      }
      return locs;
    }

    const vertexShader = createShader(gl, vsSource, gl.VERTEX_SHADER);
    const fragmentShader = createShader(gl, fsSource, gl.FRAGMENT_SHADER);
    if (!vertexShader || !fragmentShader) return;

    shaderProgram = createProgram(gl, vertexShader, fragmentShader);
    if (!shaderProgram) return;

    uniforms = getUniformLocations(gl, shaderProgram);

    // Setup geometry buffers
    const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    const vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    gl.useProgram(shaderProgram);

    const positionLocation = gl.getAttribLocation(shaderProgram, "a_position");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    // Setup uniforms initial state
    gl.uniform3f(uniforms.u_color, normalizedColor[0], normalizedColor[1], normalizedColor[2]);
    gl.uniform1f(uniforms.u_speed, 0.0006); // Smooth and premium speed

    // Resize logic
    function resizeCanvas() {
      if (!canvasEl || !gl) return;
      const maxDpr = graphicsMode === "performance" ? 1.0 : 2.0;
      const devicePixelRatio = Math.min(window.devicePixelRatio, maxDpr);
      canvasEl.width = window.innerWidth * devicePixelRatio;
      canvasEl.height = window.innerHeight * devicePixelRatio;
      if (uniforms && uniforms.u_ratio) {
        gl.uniform1f(uniforms.u_ratio, canvasEl.width / canvasEl.height);
      }
      gl.viewport(0, 0, canvasEl.width, canvasEl.height);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Mouse events setup
    const updateMousePosition = (x: number, y: number) => {
      pointer.tX = x;
      pointer.tY = y;
    };
    const pointermove = (e: PointerEvent) => updateMousePosition(e.clientX, e.clientY);
    const touchmove = (e: TouchEvent) => {
      if (e.targetTouches[0]) updateMousePosition(e.targetTouches[0].clientX, e.targetTouches[0].clientY);
    };
    const click = (e: MouseEvent) => updateMousePosition(e.clientX, e.clientY);

    window.addEventListener("pointermove", pointermove);
    window.addEventListener("touchmove", touchmove);
    window.addEventListener("click", click);

    // Render loop
    function render() {
      if (!gl || !uniforms) return;
      const currentTime = performance.now();
      pointer.x += (pointer.tX - pointer.x) * 0.15; // Smooth drag coefficient
      pointer.y += (pointer.tY - pointer.y) * 0.15;

      gl.uniform1f(uniforms.u_time, currentTime);
      gl.uniform2f(uniforms.u_pointer_position, pointer.x / window.innerWidth, 1 - pointer.y / window.innerHeight);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      animationFrameId = requestAnimationFrame(render);
    }

    // Start loop
    render();

    // Cleanup logic
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", pointermove);
      window.removeEventListener("touchmove", touchmove);
      window.removeEventListener("click", click);
      
      // Clean up buffers and program
      if (gl) {
        gl.bindBuffer(gl.ARRAY_BUFFER, null);
        gl.deleteBuffer(vertexBuffer);
        if (shaderProgram) {
          gl.deleteProgram(shaderProgram);
        }
      }
    };
  }, [accentRgb, graphicsMode]); // Re-run when color or graphics mode updates to reinitialize WebGL context cleanly

  if (graphicsMode === "eco") return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{
        zIndex: 0,
        opacity: 0.75, // Perfect balance for glowing patterns without overlaying text
      }}
    />
  );
}

"use client";

import React, { useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useCyberTheme } from "@/lib/CyberThemeContext";

interface CyberNinjaSceneProps {
  className?: string;
}

// Pre-allocated module-level scratch vectors – zero GC pressure
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _tmpObj = new THREE.Object3D();

function SceneContent() {
  const { accentHex, isDrawing, drawProgressRef, graphicsMode } = useCyberTheme();

  const { camera, pointer } = useThree();

  // Bone refs
  const characterRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftUpperArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightUpperArmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const katanaRef = useRef<THREE.Group>(null);

  // Rain and sparks
  const rainRef = useRef<THREE.InstancedMesh>(null);
  const sparksRef = useRef<THREE.InstancedMesh>(null);

  // Blade material ref – so we don't traverse the scene every frame
  const bladeMaterialRef = useRef<THREE.MeshStandardMaterial>(null);

  // Constants – shoulder origins
  const S_right = useMemo(() => new THREE.Vector3(0.35, 0.5, 0.05), []);
  const S_left = useMemo(() => new THREE.Vector3(-0.35, 0.5, 0.05), []);
  const upperArmLength = 0.42;
  const forearmLength = 0.42;

  // IK hint directions
  const elbowRightDir = useMemo(() => new THREE.Vector3(1.0, -0.1, 0.4).normalize(), []);
  const elbowLeftDir = useMemo(() => new THREE.Vector3(-1.0, -0.1, 0.2).normalize(), []);

  // IK elbow result vectors
  const E_right = useMemo(() => new THREE.Vector3(), []);
  const E_left = useMemo(() => new THREE.Vector3(), []);

  // Animation state vectors
  const handWorldPos = useMemo(() => new THREE.Vector3(), []);
  const swordDirection = useMemo(() => new THREE.Vector3(), []);
  const handLeftPos = useMemo(() => new THREE.Vector3(), []);
  const targetCamPos = useMemo(() => new THREE.Vector3(0, 0.4, 3.8), []);
  const currentCamPos = useMemo(() => new THREE.Vector3(0, 0.4, 3.8), []);
  const camLookAt = useMemo(() => new THREE.Vector3(0, 0.4, 0), []);

  // Katana origin / path vectors
  const scabbardMouth = useMemo(() => new THREE.Vector3(-0.25, 0.12, -0.08), []);
  const scabbardDir = useMemo(() => new THREE.Vector3(0.3, -0.9, -0.2).normalize(), []);
  const slashStartHand = useMemo(
    () => new THREE.Vector3(-0.25, 0.12, -0.08).addScaledVector(new THREE.Vector3(0.3, -0.9, -0.2).normalize(), -0.75),
    []
  );
  const slashTargetHand = useMemo(() => new THREE.Vector3(0.5, 0.1, -0.7), []);
  const slashTargetSwordDir = useMemo(() => new THREE.Vector3(-0.85, -0.15, -0.5).normalize(), []);

  // IK solver (zero-alloc, uses module-level scratch)
  const solveIK = (
    shoulder: THREE.Vector3,
    hand: THREE.Vector3,
    ua: number,
    fa: number,
    elbowDir: THREE.Vector3,
    out: THREE.Vector3
  ) => {
    _v1.subVectors(hand, shoulder);
    const d = _v1.length();
    _v2.copy(_v1).normalize(); // vHat

    if (d >= ua + fa) {
      out.copy(shoulder).addScaledVector(_v2, ua);
    } else {
      const x = (ua * ua - fa * fa + d * d) / (2 * d);
      const h = Math.sqrt(Math.max(0, ua * ua - x * x));
      const dot = elbowDir.dot(_v2);
      _v3.copy(elbowDir).addScaledVector(_v2, -dot).normalize(); // perp
      out.copy(shoulder).addScaledVector(_v2, x).addScaledVector(_v3, h);
    }
  };

  // Rain particle data – lower count, pre-seeded
  const RAIN_COUNT = 80;
  const rainData = useMemo(() => {
    const arr = new Float32Array(RAIN_COUNT * 4); // x, y, z, speed
    for (let i = 0; i < RAIN_COUNT; i++) {
      const b = i * 4;
      arr[b + 0] = (Math.random() - 0.5) * 10;
      arr[b + 1] = Math.random() * 8 - 3;
      arr[b + 2] = (Math.random() - 0.5) * 6 - 2;
      arr[b + 3] = 0.12 + Math.random() * 0.08;
    }
    return arr;
  }, []);

  // Spark data
  const SPARK_COUNT = 24;
  const sparkData = useMemo(() => {
    type Spark = { x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number; maxLife: number; size: number };
    const arr: Spark[] = [];
    for (let i = 0; i < SPARK_COUNT; i++) {
      arr.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1, size: 0.015 + Math.random() * 0.02 });
    }
    return arr;
  }, []);

  // Throttled scroll reading – only update every 10 frames
  const scrollRef = useRef(0);
  const frameCount = useRef(0);

  useEffect(() => {
    const onScroll = () => { scrollRef.current = window.scrollY; };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    frameCount.current++;

    // ── 1. Draw progress ────────────────────────────────────────────────
    const targetProgress = isDrawing ? 1.0 : 0.0;
    const progressSpeed = isDrawing ? 0.08 : 0.05;
    drawProgressRef.current += (targetProgress - drawProgressRef.current) * progressSpeed;
    const dp = drawProgressRef.current;

    // Update DOM indicators only every 3 frames (unnecessary every frame)
    if (frameCount.current % 3 === 0 && typeof document !== "undefined") {
      const slider = document.getElementById("katana-slider") as HTMLInputElement | null;
      if (slider) {
        slider.value = String(Math.round(dp * 100));
        slider.style.background = `linear-gradient(90deg, var(--accent-color) 0%, var(--accent-color) ${dp * 100}%, rgba(139,47,201,0.15) ${dp * 100}%, rgba(139,47,201,0.15) 100%)`;
      }
      const pt = document.getElementById("katana-progress-text");
      if (pt) pt.innerText = `${Math.round(dp * 100)}%`;
    }

    // ── 2. Camera parallax ───────────────────────────────────────────────
    const scrollRatio = Math.min(scrollRef.current / 800, 1.0);
    targetCamPos.x = pointer.x * 0.8;
    targetCamPos.y = 0.4 + pointer.y * 0.4 + scrollRatio * 0.8;
    targetCamPos.z = 3.8 - scrollRatio * 1.5;
    currentCamPos.lerp(targetCamPos, 0.05);
    camera.position.copy(currentCamPos);
    camLookAt.set(0, 0.4 - scrollRatio * 0.2, 0);
    camera.lookAt(camLookAt);

    // ── 3. Character idle ────────────────────────────────────────────────
    const breathY = Math.sin(time * 2.0) * 0.015;
    if (characterRef.current) {
      characterRef.current.position.y = -1.0 + breathY;
      characterRef.current.rotation.y = Math.PI + pointer.x * 0.15;
    }
    if (headRef.current) {
      headRef.current.rotation.y = Math.PI + pointer.x * 0.7;
      headRef.current.rotation.x = pointer.y * 0.3;
      headRef.current.position.y = 0.95 + breathY * 0.5;
    }

    // ── 4. Katana draw IK ───────────────────────────────────────────────
    if (dp < 0.85) {
      const np = dp / 0.85;
      const slide = np * 0.72;
      handWorldPos.copy(scabbardMouth).addScaledVector(scabbardDir, -slide - 0.08);
      swordDirection.copy(scabbardDir);
    } else {
      const ns = (dp - 0.85) / 0.15;
      handWorldPos.lerpVectors(slashStartHand, slashTargetHand, ns);
      const arc = Math.sin(ns * Math.PI);
      handWorldPos.x += arc * 0.25;
      handWorldPos.y += arc * 0.1;
      handWorldPos.z -= arc * 0.2;
      swordDirection.lerpVectors(scabbardDir, slashTargetSwordDir, ns).normalize();
    }

    // Right arm IK
    solveIK(S_right, handWorldPos, upperArmLength, forearmLength, elbowRightDir, E_right);
    if (rightUpperArmRef.current) {
      rightUpperArmRef.current.position.copy(S_right);
      rightUpperArmRef.current.lookAt(E_right);
    }
    if (rightForearmRef.current) {
      rightForearmRef.current.position.copy(E_right);
      rightForearmRef.current.lookAt(handWorldPos);
    }

    // Katana transform
    if (katanaRef.current) {
      katanaRef.current.position.copy(handWorldPos);
      _v1.copy(handWorldPos).add(swordDirection);
      katanaRef.current.lookAt(_v1);
    }
    // Blade glow (direct material ref – no scene traversal)
    if (bladeMaterialRef.current) {
      bladeMaterialRef.current.emissiveIntensity = dp > 0.85 ? 4.0 : 1.5 + dp * 2.0;
    }

    // Left arm IK (holds scabbard)
    handLeftPos.copy(scabbardMouth).addScaledVector(scabbardDir, 0.05);
    solveIK(S_left, handLeftPos, upperArmLength, forearmLength, elbowLeftDir, E_left);
    if (leftUpperArmRef.current) {
      leftUpperArmRef.current.position.copy(S_left);
      leftUpperArmRef.current.lookAt(E_left);
    }
    if (leftForearmRef.current) {
      leftForearmRef.current.position.copy(E_left);
      leftForearmRef.current.lookAt(handLeftPos);
    }

    // ── 5. Rain (typed array, no Math.sin for wind) ─────────────────────
    if (graphicsMode === "high" && rainRef.current) {
      const d = rainData;
      for (let i = 0; i < RAIN_COUNT; i++) {
        const b = i * 4;
        d[b + 1] -= d[b + 3]; // y -= speed
        if (d[b + 1] < -3.5) {
          d[b + 1] = 4.5;
          d[b + 0] = (Math.random() - 0.5) * 10;
          d[b + 2] = (Math.random() - 0.5) * 6 - 2;
        }
        _tmpObj.position.set(d[b + 0], d[b + 1], d[b + 2]);
        _tmpObj.scale.set(0.008, 0.18, 0.008);
        _tmpObj.updateMatrix();
        rainRef.current.setMatrixAt(i, _tmpObj.matrix);
      }
      rainRef.current.instanceMatrix.needsUpdate = true;
    }

    // ── 6. Sparks ────────────────────────────────────────────────────────
    if (graphicsMode === "high" && sparksRef.current) {
      const activelyDrawing = dp > 0.02 && dp < 0.88;
      for (let i = 0; i < SPARK_COUNT; i++) {
        const sp = sparkData[i];
        if (sp.life <= 0) {
          if (activelyDrawing && Math.random() < 0.15) {
            sp.x = scabbardMouth.x; sp.y = scabbardMouth.y; sp.z = scabbardMouth.z;
            sp.vx = (Math.random() - 0.3) * 0.8;
            sp.vy = (Math.random() + 0.3) * 0.8;
            sp.vz = (Math.random() - 0.5) * 0.4;
            sp.life = 0.4 + Math.random() * 0.6;
            sp.maxLife = sp.life;
          } else {
            _tmpObj.position.set(0, -99, 0);
            _tmpObj.scale.setScalar(0);
            _tmpObj.updateMatrix();
            sparksRef.current.setMatrixAt(i, _tmpObj.matrix);
            continue;
          }
        }
        sp.x += sp.vx * 0.05; sp.y += sp.vy * 0.05; sp.z += sp.vz * 0.05;
        sp.vy -= 0.025; sp.vx *= 0.98; sp.vz *= 0.98;
        sp.life -= 0.016;
        const ratio = Math.max(0, sp.life / sp.maxLife);
        const s = sp.size * ratio;
        _tmpObj.position.set(sp.x, sp.y, sp.z);
        _tmpObj.scale.setScalar(s);
        _tmpObj.updateMatrix();
        sparksRef.current.setMatrixAt(i, _tmpObj.matrix);
      }
      sparksRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  // Skyscrapers – seeded so no random on re-render
  const skyscrapers = useMemo(() => {
    const items = [];
    const count = 10;
    // Deterministic pseudo-random using index
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const angle = t * Math.PI * 1.2 - Math.PI * 0.6;
      const rng1 = ((i * 1374761) % 1000) / 1000;
      const rng2 = ((i * 2531011) % 1000) / 1000;
      const rng3 = ((i * 3765413) % 1000) / 1000;
      const rng4 = ((i * 4218349) % 1000) / 1000;
      const rng5 = ((i * 5917283) % 1000) / 1000;
      const radius = 6.0 + rng1 * 3.0;
      items.push({
        x: Math.sin(angle) * radius,
        y: -1.0 + rng2 * 0.5,
        z: -Math.cos(angle) * radius - 2.5,
        w: 0.4 + rng3 * 0.8,
        h: 2.0 + rng4 * 4.0,
        d: 0.4 + rng5 * 0.8,
      });
    }
    return items;
  }, []);

  return (
    <>
      {/* Minimal lighting – directional lights are cheap */}
      <ambientLight intensity={0.15} />
      <directionalLight position={[2.0, 1.0, 1.5]} intensity={1.8} color={accentHex} />
      <directionalLight position={[-2.0, 0.8, 1.5]} intensity={2.0} color="#ff0055" />
      <pointLight position={[0, 1.5, -1.5]} intensity={2.5} distance={5} color={accentHex} />

      {/* ── Character ────────────────────────────────────────────────────── */}
      <group ref={characterRef} position={[0, -1.0, 0]}>

        {/* Head */}
        <group ref={headRef} position={[0, 0.95, 0]}>
          <mesh>
            {/* Reduced from 32x32 → 12x12 — visually identical at this scale */}
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshStandardMaterial color="#0d0818" roughness={0.1} metalness={0.9} />
          </mesh>
          {/* Visor */}
          <mesh position={[0, 0.04, -0.15]} rotation={[0.1, 0, 0]}>
            <boxGeometry args={[0.26, 0.05, 0.1]} />
            <meshStandardMaterial color={accentHex} emissive={accentHex} emissiveIntensity={3.0} />
          </mesh>
          {/* Ear plates – reduced to 6 segments */}
          <mesh position={[0.2, 0, -0.05]}>
            <cylinderGeometry args={[0.04, 0.04, 0.06, 6]} />
            <meshStandardMaterial color="#2a253a" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[-0.2, 0, -0.05]}>
            <cylinderGeometry args={[0.04, 0.04, 0.06, 6]} />
            <meshStandardMaterial color="#2a253a" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>

        {/* Neck */}
        <mesh position={[0, 0.74, 0]}>
          <cylinderGeometry args={[0.07, 0.08, 0.1, 8]} />
          <meshStandardMaterial color="#140e22" roughness={0.5} />
        </mesh>

        {/* Torso – removed expensive meshPhysicalMaterial transmission pass */}
        <group position={[0, 0.35, 0]}>
          <mesh>
            <cylinderGeometry args={[0.24, 0.18, 0.65, 8]} />
            <meshStandardMaterial color="#0f091f" roughness={0.25} metalness={0.8} />
          </mesh>
          {/* Simple tinted overlay instead of transmission (saves a full render pass) */}
          <mesh scale={[1.05, 1.02, 1.05]} position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.24, 0.18, 0.62, 8]} />
            <meshStandardMaterial
              color={accentHex}
              transparent={true}
              opacity={0.18}
              roughness={0.1}
              metalness={0.3}
            />
          </mesh>
          {/* High Collar */}
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.1, 12, 1, true]} />
            <meshStandardMaterial color="#0b1b16" roughness={0.65} side={THREE.DoubleSide} />
          </mesh>
          {/* Chest glow strip */}
          <mesh position={[0, 0.1, -0.19]}>
            <boxGeometry args={[0.03, 0.3, 0.015]} />
            <meshStandardMaterial color={accentHex} emissive={accentHex} emissiveIntensity={1.5} />
          </mesh>
        </group>

        {/* Shoulders – reduced to 8 segments */}
        <mesh position={[S_right.x, S_right.y, S_right.z]}>
          <sphereGeometry args={[0.09, 8, 8]} />
          <meshStandardMaterial color="#0c071a" roughness={0.15} metalness={0.8} />
        </mesh>
        <mesh position={[S_left.x, S_left.y, S_left.z]}>
          <sphereGeometry args={[0.09, 8, 8]} />
          <meshStandardMaterial color="#0c071a" roughness={0.15} metalness={0.8} />
        </mesh>

        {/* Right Arm – removed the expensive glass overlay */}
        <group ref={rightUpperArmRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, upperArmLength / 2]}>
            <cylinderGeometry args={[0.042, 0.036, upperArmLength, 6]} />
            <meshStandardMaterial color="#100b22" roughness={0.3} metalness={0.7} />
          </mesh>
        </group>
        <group ref={rightForearmRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, forearmLength / 2]}>
            <cylinderGeometry args={[0.034, 0.028, forearmLength, 6]} />
            <meshStandardMaterial color="#100b22" roughness={0.3} metalness={0.7} />
          </mesh>
          {/* Fist – single sphere */}
          <mesh position={[0, 0, forearmLength]} scale={[0.045, 0.045, 0.045]}>
            <sphereGeometry args={[1, 6, 6]} />
            <meshStandardMaterial color="#0d0818" roughness={0.6} />
          </mesh>
        </group>

        {/* Left Arm */}
        <group ref={leftUpperArmRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, upperArmLength / 2]}>
            <cylinderGeometry args={[0.042, 0.036, upperArmLength, 6]} />
            <meshStandardMaterial color="#100b22" roughness={0.3} metalness={0.7} />
          </mesh>
        </group>
        <group ref={leftForearmRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, forearmLength / 2]}>
            <cylinderGeometry args={[0.034, 0.028, forearmLength, 6]} />
            <meshStandardMaterial color="#100b22" roughness={0.3} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0, forearmLength]} scale={[0.045, 0.045, 0.045]}>
            <sphereGeometry args={[1, 6, 6]} />
            <meshStandardMaterial color="#0d0818" roughness={0.6} />
          </mesh>
        </group>

        {/* Scabbard */}
        <group position={[scabbardMouth.x, scabbardMouth.y, scabbardMouth.z]}>
          <group rotation={[0.4, 0.2, 0.5]}>
            <mesh position={[0, -0.4, 0]}>
              <cylinderGeometry args={[0.024, 0.018, 0.85, 6]} />
              <meshStandardMaterial color="#0b0812" roughness={0.4} metalness={0.8} />
            </mesh>
            <mesh position={[0, -0.4, 0.018]}>
              <boxGeometry args={[0.005, 0.8, 0.002]} />
              <meshStandardMaterial color={accentHex} emissive={accentHex} emissiveIntensity={0.8} />
            </mesh>
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.028, 0.028, 0.04, 6]} />
              <meshStandardMaterial color="#a08520" roughness={0.2} metalness={0.9} />
            </mesh>
          </group>
        </group>

        {/* Katana */}
        <group ref={katanaRef}>
          <group rotation={[Math.PI / 2, 0, 0]}>
            {/* Guard */}
            <mesh>
              <cylinderGeometry args={[0.045, 0.045, 0.016, 6]} />
              <meshStandardMaterial color="#1a1205" roughness={0.2} metalness={0.9} />
            </mesh>
            {/* Grip */}
            <mesh position={[0, 0, 0.1]}>
              <cylinderGeometry args={[0.018, 0.016, 0.2, 6]} />
              <meshStandardMaterial color="#160805" roughness={0.7} />
            </mesh>
            {/* Collar */}
            <mesh position={[0, 0, 0.2]}>
              <cylinderGeometry args={[0.02, 0.02, 0.02, 6]} />
              <meshStandardMaterial color="#a08520" roughness={0.2} metalness={0.9} />
            </mesh>
            {/* Blade – material ref attached via ref prop on meshStandardMaterial */}
            <mesh name="blade" position={[0, 0, -0.38]}>
              <boxGeometry args={[0.01, 0.03, 0.76]} />
              <meshStandardMaterial
                ref={bladeMaterialRef}
                color={accentHex}
                emissive={accentHex}
                emissiveIntensity={1.5}
                roughness={0.0}
              />
            </mesh>
            {/* Tip glow */}
            <mesh position={[0, 0, -0.76]} scale={[0.012, 0.012, 0.012]}>
              <sphereGeometry args={[1, 4, 4]} />
              <meshBasicMaterial color={accentHex} />
            </mesh>
          </group>
        </group>

        {/* Hip */}
        <mesh position={[0, -0.06, 0]}>
          <sphereGeometry args={[0.15, 8, 8]} />
          <meshStandardMaterial color="#0c071a" roughness={0.4} />
        </mesh>

        {/* Coat tails */}
        <group position={[0, -0.05, 0.08]}>
          <mesh rotation={[0.15, -0.2, 0]} position={[-0.12, -0.4, 0]}>
            <boxGeometry args={[0.14, 0.8, 0.02]} />
            <meshStandardMaterial color="#0b1b16" roughness={0.7} />
          </mesh>
          <mesh rotation={[0.15, 0.2, 0]} position={[0.12, -0.4, 0]}>
            <boxGeometry args={[0.14, 0.8, 0.02]} />
            <meshStandardMaterial color="#0b1b16" roughness={0.7} />
          </mesh>
        </group>

        {/* Legs */}
        <mesh position={[-0.14, -0.35, 0]}>
          <cylinderGeometry args={[0.09, 0.07, 0.5, 6]} />
          <meshStandardMaterial color="#0d091a" roughness={0.6} />
        </mesh>
        <mesh position={[-0.14, -0.7, 0.02]}>
          <boxGeometry args={[0.09, 0.2, 0.16]} />
          <meshStandardMaterial color="#eceef2" roughness={0.3} metalness={0.1} />
        </mesh>
        <mesh position={[0.14, -0.35, 0]}>
          <cylinderGeometry args={[0.09, 0.07, 0.5, 6]} />
          <meshStandardMaterial color="#0d091a" roughness={0.6} />
        </mesh>
        <mesh position={[0.14, -0.7, 0.02]}>
          <boxGeometry args={[0.09, 0.2, 0.16]} />
          <meshStandardMaterial color="#eceef2" roughness={0.3} metalness={0.1} />
        </mesh>
      </group>

      {/* Skyscrapers – wireframe backdrop (skip in performance mode for fewer draw calls) */}
      {graphicsMode === "high" && skyscrapers.map((b, idx) => (
        <mesh key={idx} position={[b.x, b.y, b.z]}>
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshBasicMaterial color="#7030a0" wireframe transparent opacity={0.05} />
        </mesh>
      ))}

      {/* Neon backdrop ring – reduced segments (skip in performance mode) */}
      {graphicsMode === "high" && (
        <group position={[0, 0.5, -2.5]} rotation={[0.15, 0, 0.2]}>
          <mesh>
            <torusGeometry args={[2.5, 0.035, 6, 48]} />
            <meshBasicMaterial color="#ff0044" />
          </mesh>
          <mesh scale={[0.96, 0.96, 0.96]} rotation={[0, 0, Math.PI / 4]}>
            <torusGeometry args={[2.5, 0.015, 6, 48]} />
            <meshBasicMaterial color={accentHex} />
          </mesh>
        </group>
      )}

      {/* Rain instances */}
      {graphicsMode === "high" && (
        <instancedMesh ref={rainRef} args={[undefined, undefined, RAIN_COUNT]}>
          <cylinderGeometry args={[1, 1, 1, 3]} />
          <meshBasicMaterial color="#a0c0ff" transparent opacity={0.12} />
        </instancedMesh>
      )}

      {/* Spark instances */}
      {graphicsMode === "high" && (
        <instancedMesh ref={sparksRef} args={[undefined, undefined, SPARK_COUNT]}>
          <sphereGeometry args={[1, 4, 4]} />
          <meshBasicMaterial color={accentHex} />
        </instancedMesh>
      )}
    </>
  );
}

export default function CyberNinjaScene({ className = "" }: CyberNinjaSceneProps) {
  const { graphicsMode } = useCyberTheme();

  if (graphicsMode === "eco") {
    return (
      <div className={`w-full h-full absolute inset-0 bg-[#0c0108] flex items-center justify-center overflow-hidden ${className}`} style={{ zIndex: 0 }}>
        {/* Cyber grid lines */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,10,36,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(18,10,36,0.15)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
        
        {/* Radial background glow */}
        <div className="absolute w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(255,0,85,0.08)_0%,transparent_70%)] rounded-full filter blur-3xl translate-x-[-100px] translate-y-[50px] pointer-events-none" />
        
        {/* Glowing sun ring (static) */}
        <div className="absolute w-[320px] h-[320px] rounded-full border border-[rgba(255,0,68,0.2)] flex items-center justify-center pointer-events-none">
          <div className="w-[280px] h-[280px] rounded-full border border-dotted border-[rgba(0,243,255,0.15)] animate-[spin_120s_linear_infinite]" />
        </div>

        {/* Perspective grid layout */}
        <div className="absolute bottom-0 w-full h-[35%] bg-gradient-to-t from-[#050008] to-transparent border-t border-[rgba(0,243,255,0.08)] opacity-40 pointer-events-none" 
             style={{
               transform: "perspective(300px) rotateX(60deg)",
               transformOrigin: "bottom center",
               backgroundImage: "linear-gradient(rgba(0,243,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,243,255,0.06) 1px, transparent 1px)",
               backgroundSize: "20px 20px"
             }}
        />
        
        {/* Eco Mode indicator */}
        <div className="relative text-center select-none pointer-events-none z-10 opacity-60">
          <div className="text-[var(--accent-color)] font-heading text-xs tracking-[0.5em] mb-2 uppercase text-glow-accent">
            ECO GRAPHICS ACTIVE
          </div>
          <div className="text-[10px] text-gray-500 font-sans tracking-wide max-w-[200px] mx-auto leading-normal">
            GPU rendering paused to maximize performance.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full h-full absolute inset-0 ${className}`} style={{ zIndex: 0 }}>
      <Canvas
        camera={{ position: [0, 0.4, 3.8], fov: 45, near: 0.1, far: 20 }}
        gl={{
          antialias: false,
          powerPreference: "high-performance",
          stencil: false,
          depth: true,
        }}
        dpr={graphicsMode === "performance" ? 0.7 : [1, 1.2]}
        style={{ width: "100%", height: "100%", background: "#0c0108" }}
      >
        <fog attach="fog" args={["#0c0108", 2.0, 7.5]} />
        <SceneContent />
      </Canvas>
    </div>
  );
}

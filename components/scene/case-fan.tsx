"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useGlow } from "./atoms";

/**
 * Reusable case / cooler / GPU fan. Repeated blades and frame bars are merged
 * into single geometries so a dozen spinning fans stay cheap on software WebGL.
 */

const BLADE_COUNT = 9;
const bladeCache = new Map<number, THREE.BufferGeometry>();
const frameCache = new Map<number, THREE.BufferGeometry>();

function getRotorGeometry(radius: number): THREE.BufferGeometry {
  const key = Math.round(radius * 100);
  const cached = bladeCache.get(key);
  if (cached) return cached;

  const hubRadius = radius * 0.3;
  const inner = hubRadius * 0.82;
  const outer = radius * 0.88;
  const bladeLength = outer - inner;
  const parts: THREE.BufferGeometry[] = [];
  for (let index = 0; index < BLADE_COUNT; index += 1) {
    const blade = new THREE.BoxGeometry(bladeLength, radius * 0.24, radius * 0.032);
    // pitch the blade like a propeller around its radial axis, then sweep it slightly
    blade.rotateX(0.58);
    blade.rotateY(0.16);
    blade.translate(inner + bladeLength / 2, 0, 0);
    blade.rotateZ((index * Math.PI * 2) / BLADE_COUNT);
    parts.push(blade);
  }
  const merged = mergeGeometries(parts, false);
  parts.forEach((part) => part.dispose());
  bladeCache.set(key, merged);
  return merged;
}

function getFrameGeometry(radius: number, depth: number): THREE.BufferGeometry {
  const key = Math.round(radius * 100) * 1000 + Math.round(depth * 100);
  const cached = frameCache.get(key);
  if (cached) return cached;

  const half = radius * 1.07;
  const clear = radius * 0.94;
  const bar = half - clear;
  const center = clear + bar / 2;
  const bars: [number, number, number, number, number][] = [
    [0, center, half * 2, bar, depth],
    [0, -center, half * 2, bar, depth],
    [center, 0, bar, clear * 2, depth],
    [-center, 0, bar, clear * 2, depth],
  ];
  const parts = bars.map(([x, y, width, height, thickness]) => {
    const geometry = new THREE.BoxGeometry(width, height, thickness);
    geometry.translate(x, y, 0);
    return geometry;
  });
  // structural ribs across the open corners so the frame reads as moulded plastic
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const gusset = new THREE.BoxGeometry(bar * 2.6, bar * 0.7, depth * 0.82);
      gusset.rotateZ((sx * sy * -Math.PI) / 4);
      gusset.translate(sx * (clear + bar * 0.28), sy * (clear + bar * 0.28), 0);
      parts.push(gusset);
    }
  }
  const merged = mergeGeometries(parts, false);
  parts.forEach((part) => part.dispose());
  frameCache.set(key, merged);
  return merged;
}

export type CaseFanProps = {
  position: [number, number, number];
  rotation?: [number, number, number];
  /** Blade radius in world units. */
  radius?: number;
  depth?: number;
  /** Solid square frame (case fans) versus bare rotor (GPU fans). */
  frame?: boolean;
  /** LED ring around the blades. */
  led?: boolean;
  ledColor?: string;
  ledBase?: number;
  ledActive?: number;
  ledRunning?: number;
  active?: boolean;
  hovered?: boolean;
  running: boolean;
  reducedMotion: boolean;
  hubTexture: THREE.Texture;
  bladeColor?: string;
  frameColor?: string;
  speedScale?: number;
};

export function CaseFan({
  position,
  rotation = [0, 0, 0],
  radius = 2.05,
  depth = 0.62,
  frame = true,
  led = true,
  ledColor = "#5c8dff",
  ledBase = 0.75,
  ledActive = 2.6,
  ledRunning = 3.4,
  active = false,
  hovered = false,
  running,
  reducedMotion,
  hubTexture,
  bladeColor = "#2a2e37",
  frameColor = "#17191f",
  speedScale = 1,
}: CaseFanProps) {
  const rotor = useMemo(() => getRotorGeometry(radius), [radius]);
  const frameGeometry = useMemo(
    () => (frame ? getFrameGeometry(radius, depth) : null),
    [frame, radius, depth],
  );
  const spinRef = useRef<THREE.Group>(null);
  const speedRef = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  const glow = useGlow(active, hovered, running, reducedMotion, ledColor, {
    base: ledBase,
    active: ledActive,
    running: ledRunning,
    pulse: false,
  });

  useEffect(() => () => glow.dispose(), [glow]);

  useEffect(() => {
    invalidate();
  }, [running, reducedMotion, speedScale, invalidate]);

  useFrame((_, delta) => {
    const target = reducedMotion ? 0 : running ? 7.4 * speedScale : 0;
    if (reducedMotion) {
      speedRef.current = 0;
      return;
    }
    const next = THREE.MathUtils.damp(speedRef.current, target, 2.8, Math.min(delta, 0.06));
    const settled = Math.abs(next - target) < 0.04;
    speedRef.current = settled ? target : next;
    if (spinRef.current && speedRef.current !== 0) {
      spinRef.current.rotation.z -= speedRef.current * delta;
    }
    if (!settled || target !== 0) invalidate();
  });

  const hubRadius = radius * 0.3;
  const hubDepth = Math.min(0.24, depth * 0.42);
  const bladeZ = depth * 0.5 - 0.11;
  const ringZ = depth * 0.5 + 0.02;
  const half = radius * 1.07;

  return (
    <group position={position} rotation={rotation}>
      {frameGeometry && (
        <mesh geometry={frameGeometry} castShadow receiveShadow>
          <meshStandardMaterial color={frameColor} roughness={0.58} metalness={0.28} />
        </mesh>
      )}

      {/* moulded inner ring */}
      <mesh position={[0, 0, ringZ - 0.05]}>
        <torusGeometry args={[radius * 0.9, Math.max(0.035, radius * 0.028), 8, 36]} />
        <meshStandardMaterial color="#1b1e25" roughness={0.5} metalness={0.45} />
      </mesh>

      {frame &&
        [
          [-half * 0.88, half * 0.88],
          [half * 0.88, half * 0.88],
          [-half * 0.88, -half * 0.88],
          [half * 0.88, -half * 0.88],
        ].map(([x, y], index) => (
          <mesh key={index} position={[x, y, depth * 0.5 + 0.006]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[radius * 0.055, radius * 0.055, 0.03, 10]} />
            <meshStandardMaterial color="#06070a" roughness={0.85} />
          </mesh>
        ))}

      <group ref={spinRef} position={[0, 0, bladeZ]}>
        <mesh geometry={rotor}>
          <meshStandardMaterial color={bladeColor} roughness={0.42} metalness={0.32} />
        </mesh>
        <mesh position={[0, 0, 0.045]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[hubRadius * 1.04, hubRadius * 1.14, hubDepth, 20]} />
          <meshStandardMaterial color="#12141a" roughness={0.44} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.045 + hubDepth / 2 + 0.006]}>
          <circleGeometry args={[hubRadius * 0.96, 24]} />
          <meshBasicMaterial map={hubTexture} transparent alphaTest={0.05} />
        </mesh>
      </group>

      {led && (
        <mesh position={[0, 0, ringZ + 0.035]} material={glow}>
          <torusGeometry args={[radius * 0.985, Math.max(0.03, radius * 0.026), 6, 44]} />
        </mesh>
      )}
    </group>
  );
}

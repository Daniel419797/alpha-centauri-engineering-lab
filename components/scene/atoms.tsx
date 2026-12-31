"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { type ReactNode, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { HardwareId } from "@/components/hardware-data";

export type PartRuntimeProps = {
  active: boolean;
  hovered: boolean;
  running: boolean;
  exploded: boolean;
  reducedMotion: boolean;
  onSelect: (id: HardwareId) => void;
  onHover: (id: HardwareId | null) => void;
};

type SelectableProps = {
  id: HardwareId;
  onSelect: (id: HardwareId) => void;
  onHover: (id: HardwareId | null) => void;
  children: ReactNode;
};

/**
 * Pointer handling for a 3D component. Selection only fires on a clean click
 * (movement under 6px), so orbiting the camera never selects parts by accident.
 */
export function Selectable({ id, onSelect, onHover, children }: SelectableProps) {
  const down = useRef<{ x: number; y: number } | null>(null);

  return (
    <group
      onPointerDown={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        down.current = { x: event.nativeEvent.clientX, y: event.nativeEvent.clientY };
      }}
      onPointerUp={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        const start = down.current;
        down.current = null;
        if (!start) return;
        const dx = event.nativeEvent.clientX - start.x;
        const dy = event.nativeEvent.clientY - start.y;
        if (Math.hypot(dx, dy) < 6) onSelect(id);
      }}
      onPointerOver={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        onHover(id);
      }}
      onPointerOut={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        onHover(null);
      }}
    >
      {children}
    </group>
  );
}

/** Smoothly lifts an exploded-view sub-assembly (and a touch on hover). */
export function useLift(target: number, hovered: boolean, reducedMotion: boolean, hoverAmount = 0.055) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    const group = ref.current;
    if (!group) return;
    const goal = target + (hovered ? hoverAmount : 0);
    group.position.y = reducedMotion ? goal : THREE.MathUtils.damp(group.position.y, goal, 6.5, delta);
  });
  return ref;
}

type GlowOptions = {
  base?: number;
  active?: number;
  running?: number;
  pulse?: boolean;
};

/** Shared emissive material that breathes with selection and workload state. */
export function useGlow(
  active: boolean,
  hovered: boolean,
  running: boolean,
  reducedMotion: boolean,
  color = "#5c8dff",
  options: GlowOptions = {},
) {
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 1,
        metalness: 0.1,
        roughness: 0.35,
      }),
    [color],
  );
  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ clock }, delta) => {
    const base = options.base ?? 0.55;
    const activeLevel = options.active ?? 2.4;
    const runningLevel = options.running ?? 4.2;
    let goal = active ? activeLevel : base;
    if (hovered) goal += 0.5;
    if (running) {
      const pulse = reducedMotion || options.pulse === false ? 0 : Math.sin(clock.elapsedTime * 8) * 0.7;
      goal = (active ? runningLevel : runningLevel * 0.72) + pulse;
    }
    material.emissiveIntensity = reducedMotion
      ? goal
      : THREE.MathUtils.damp(material.emissiveIntensity, goal, 6, delta);
  });

  return material;
}

export function Capacitor({
  position,
  radius = 0.12,
  height = 0.4,
}: {
  position: [number, number, number];
  radius?: number;
  height?: number;
}) {
  return (
    <group position={position}>
      <mesh castShadow position={[0, height / 2, 0]}>
        <cylinderGeometry args={[radius, radius, height, 20]} />
        <meshStandardMaterial color="#1b1e26" metalness={0.55} roughness={0.34} />
      </mesh>
      <mesh position={[0, height + 0.008, 0]}>
        <cylinderGeometry args={[radius * 0.9, radius * 0.9, 0.024, 20]} />
        <meshStandardMaterial color="#d5d0c2" metalness={1} roughness={0.3} />
      </mesh>
      <mesh position={[0, height + 0.024, 0]}>
        <cylinderGeometry args={[radius * 0.42, radius * 0.42, 0.012, 16]} />
        <meshStandardMaterial color="#262a33" metalness={0.6} roughness={0.42} />
      </mesh>
      {radius >= 0.14 && (
        <mesh position={[radius * 0.58, height + 0.021, 0]}>
          <boxGeometry args={[radius * 0.36, 0.008, radius * 0.52]} />
          <meshStandardMaterial color="#f2c94c" roughness={0.5} />
        </mesh>
      )}
    </group>
  );
}

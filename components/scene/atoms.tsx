"use client";

import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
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
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    invalidate();
  }, [target, hovered, reducedMotion, invalidate]);

  useFrame((_, delta) => {
    const group = ref.current;
    if (!group) return;
    const goal = target + (hovered ? hoverAmount : 0);
    if (reducedMotion) {
      group.position.y = goal;
      return;
    }
    const next = THREE.MathUtils.damp(group.position.y, goal, 6.5, Math.min(delta, 0.1));
    if (Math.abs(next - goal) < 0.0008) {
      group.position.y = goal;
      return;
    }
    group.position.y = next;
    invalidate();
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
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    invalidate();
  }, [active, hovered, running, reducedMotion, options.pulse, invalidate]);

  useFrame(({ clock }, delta) => {
    const base = options.base ?? 0.55;
    const activeLevel = options.active ?? 2.4;
    const runningLevel = options.running ?? 4.2;
    let goal = active ? activeLevel : base;
    if (hovered) goal += 0.5;
    const pulsing = running && !reducedMotion && options.pulse !== false;
    if (running) {
      const pulse = pulsing ? Math.sin(clock.elapsedTime * 8) * 0.7 : 0;
      goal = (active ? runningLevel : runningLevel * 0.72) + pulse;
    }
    if (reducedMotion) {
      material.emissiveIntensity = goal;
      return;
    }
    const next = THREE.MathUtils.damp(
      material.emissiveIntensity,
      goal,
      6,
      Math.min(delta, 0.1),
    );
    const settled = Math.abs(next - goal) < 0.0008;
    material.emissiveIntensity = settled ? goal : next;
    if (pulsing || !settled) invalidate();
  });

  return material;
}

export type InstanceTransform = {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
};

/**
 * Batches many small identical boxes (socket pins, SMD parts, fins, contact pads)
 * into one instanced draw call so added detail stays cheap on software WebGL.
 */
export function Instances({
  transforms,
  size,
  color,
  metalness = 0.8,
  roughness = 0.35,
  emissive,
  emissiveIntensity = 0,
  castShadow = false,
  receiveShadow = false,
}: {
  transforms: InstanceTransform[];
  size: [number, number, number];
  color: string;
  metalness?: number;
  roughness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const [sx, sy, sz] = size;
  const geometry = useMemo(() => new THREE.BoxGeometry(sx, sy, sz), [sx, sy, sz]);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        metalness,
        roughness,
        emissive: emissive ?? "#000000",
        emissiveIntensity,
      }),
    [color, metalness, roughness, emissive, emissiveIntensity],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    transforms.forEach((item, index) => {
      dummy.position.set(item.position[0], item.position[1], item.position[2]);
      if (item.rotation) dummy.rotation.set(item.rotation[0], item.rotation[1], item.rotation[2]);
      else dummy.rotation.set(0, 0, 0);
      if (item.scale) dummy.scale.set(item.scale[0], item.scale[1], item.scale[2]);
      else dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [transforms]);

  if (transforms.length === 0) return null;

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, transforms.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      frustumCulled={false}
    />
  );
}

/** Solid polymer capacitor with sleeve stripe, scored aluminium top and polarity mark. */
export function Capacitor({
  position,
  radius = 0.12,
  height = 0.4,
  stripe = "#5c8dff",
}: {
  position: [number, number, number];
  radius?: number;
  height?: number;
  stripe?: string;
}) {
  return (
    <group position={position}>
      <mesh castShadow position={[0, height / 2, 0]}>
        <cylinderGeometry args={[radius, radius, height, 20]} />
        <meshStandardMaterial color="#1a1d25" metalness={0.5} roughness={0.36} />
      </mesh>
      {/* polarity stripe on the sleeve */}
      <mesh position={[radius * 0.92, height / 2, 0]}>
        <boxGeometry args={[radius * 0.2, height * 0.86, radius * 0.62]} />
        <meshStandardMaterial color={stripe} roughness={0.45} metalness={0.2} />
      </mesh>
      <mesh position={[0, height + 0.006, 0]}>
        <cylinderGeometry args={[radius * 0.92, radius * 0.92, 0.02, 20]} />
        <meshStandardMaterial color="#d5d0c2" metalness={1} roughness={0.3} />
      </mesh>
      <mesh position={[0, height + 0.02, 0]}>
        <cylinderGeometry args={[radius * 0.74, radius * 0.74, 0.012, 20]} />
        <meshStandardMaterial color="#b8b3a4" metalness={0.95} roughness={0.36} />
      </mesh>
      {/* vent score lines */}
      <mesh position={[0, height + 0.028, 0]}>
        <boxGeometry args={[radius * 1.12, 0.006, radius * 0.1]} />
        <meshStandardMaterial color="#6d6a60" metalness={0.5} roughness={0.6} />
      </mesh>
      <mesh position={[0, height + 0.028, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[radius * 1.12, 0.006, radius * 0.1]} />
        <meshStandardMaterial color="#6d6a60" metalness={0.5} roughness={0.6} />
      </mesh>
      <mesh position={[-radius * 0.52, height + 0.03, radius * 0.48]}>
        <boxGeometry args={[radius * 0.28, 0.008, radius * 0.28]} />
        <meshStandardMaterial color="#2a2d35" roughness={0.6} />
      </mesh>
    </group>
  );
}

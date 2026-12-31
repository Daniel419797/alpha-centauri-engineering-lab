"use client";

import { RoundedBox } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import { Capacitor } from "./atoms";
import { createPcbTexture } from "./pcb-textures";

function PcieSlot({
  start,
  z,
  length,
  armored = false,
}: {
  start: number;
  z: number;
  length: number;
  armored?: boolean;
}) {
  const centerX = start + length / 2;
  return (
    <group position={[centerX, 0, z]}>
      <RoundedBox
        args={[length, 0.3, 0.28]}
        radius={0.05}
        smoothness={2}
        position={[0, 0.15, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#1a1c23" roughness={0.52} metalness={0.32} />
      </RoundedBox>
      <mesh position={[0, 0.303, 0]}>
        <boxGeometry args={[length - 0.14, 0.012, 0.085]} />
        <meshStandardMaterial color="#090b10" roughness={0.9} />
      </mesh>
      <mesh position={[0.04, 0.309, 0]}>
        <boxGeometry args={[length - 0.52, 0.008, 0.03]} />
        <meshStandardMaterial color="#e2c05a" metalness={1} roughness={0.3} />
      </mesh>
      {armored && (
        <>
          <RoundedBox
            args={[length, 0.075, 0.05]}
            radius={0.02}
            smoothness={2}
            position={[0, 0.3, 0.17]}
            castShadow
          >
            <meshStandardMaterial color="#cfc9ba" metalness={1} roughness={0.34} />
          </RoundedBox>
          <RoundedBox
            args={[length, 0.075, 0.05]}
            radius={0.02}
            smoothness={2}
            position={[0, 0.3, -0.17]}
            castShadow
          >
            <meshStandardMaterial color="#cfc9ba" metalness={1} roughness={0.34} />
          </RoundedBox>
          <RoundedBox
            args={[0.16, 0.34, 0.44]}
            radius={0.04}
            smoothness={2}
            position={[-length / 2 + 0.12, 0.19, 0]}
            castShadow
          >
            <meshStandardMaterial color="#cfc9ba" metalness={1} roughness={0.36} />
          </RoundedBox>
        </>
      )}
      <RoundedBox
        args={[0.14, 0.3, 0.36]}
        radius={0.04}
        smoothness={2}
        position={[length / 2 - 0.02, 0.18, 0]}
        castShadow
      >
        <meshStandardMaterial color="#2c3039" metalness={0.4} roughness={0.5} />
      </RoundedBox>
    </group>
  );
}

function PinHeader({
  position,
  cols,
  rows,
}: {
  position: [number, number, number];
  cols: number;
  rows: number;
}) {
  const width = cols * 0.13 + 0.1;
  const depth = rows * 0.18 + 0.12;
  const pins: { x: number; z: number }[] = [];
  for (let c = 0; c < cols; c += 1) {
    for (let r = 0; r < rows; r += 1) {
      pins.push({
        x: (c - (cols - 1) / 2) * 0.13,
        z: (r - (rows - 1) / 2) * 0.18,
      });
    }
  }
  return (
    <group position={position}>
      <RoundedBox
        args={[width, 0.2, depth]}
        radius={0.035}
        smoothness={2}
        position={[0, 0.1, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#191c23" roughness={0.55} metalness={0.3} />
      </RoundedBox>
      {pins.map((pin, index) => (
        <mesh key={index} position={[pin.x, 0.25, pin.z]} castShadow>
          <boxGeometry args={[0.04, 0.16, 0.04]} />
          <meshStandardMaterial color="#e2c05a" metalness={1} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

function SmallChip({
  position,
  size,
  lid = true,
}: {
  position: [number, number, number];
  size: [number, number, number];
  lid?: boolean;
}) {
  return (
    <group position={position}>
      <RoundedBox args={size} radius={0.025} smoothness={2} position={[0, size[1] / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#191c23" roughness={0.5} metalness={0.3} />
      </RoundedBox>
      {lid && (
        <mesh position={[0, size[1] + 0.006, 0]} castShadow>
          <boxGeometry args={[size[0] * 0.64, 0.012, size[2] * 0.64]} />
          <meshStandardMaterial color="#c9c4b6" metalness={0.95} roughness={0.34} />
        </mesh>
      )}
    </group>
  );
}

/** Static board body: PCB artwork, slots, connectors and supporting components. */
export function Board() {
  const pcbTexture = useMemo(() => createPcbTexture(), []);
  useEffect(() => () => pcbTexture.dispose(), [pcbTexture]);

  return (
    <group>
      <RoundedBox
        args={[14, 0.18, 10]}
        radius={0.09}
        smoothness={2}
        position={[0, -0.09, 0]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial color="#11141c" roughness={0.55} metalness={0.35} />
      </RoundedBox>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} receiveShadow>
        <planeGeometry args={[14, 10]} />
        <meshStandardMaterial map={pcbTexture} roughness={0.6} metalness={0.24} />
      </mesh>

      {/* PCIe expansion slots */}
      <PcieSlot start={0.5} z={2.05} length={3.9} armored />
      <PcieSlot start={0.5} z={2.95} length={1.7} />
      <PcieSlot start={0.5} z={3.85} length={0.95} />

      {/* 24-pin ATX power connector */}
      <group position={[6.52, 0, -2.5]}>
        <RoundedBox args={[0.52, 0.58, 2.0]} radius={0.06} smoothness={2} position={[0, 0.29, 0]} castShadow>
          <meshStandardMaterial color="#171920" roughness={0.52} metalness={0.3} />
        </RoundedBox>
        {Array.from({ length: 6 }, (_, row) =>
          [-0.11, 0.11].map((x) => (
            <mesh key={`${row}-${x}`} position={[x, 0.585, (row - 2.5) * 0.3]}>
              <boxGeometry args={[0.11, 0.018, 0.17]} />
              <meshStandardMaterial color="#090b10" roughness={0.9} />
            </mesh>
          )),
        )}
        <RoundedBox args={[0.07, 0.2, 0.44]} radius={0.025} smoothness={2} position={[0.29, 0.42, 0]} castShadow>
          <meshStandardMaterial color="#ddd6c4" roughness={0.5} />
        </RoundedBox>
      </group>

      {/* 8-pin CPU power connector */}
      <group position={[-0.55, 0, -4.45]}>
        <RoundedBox args={[1.25, 0.42, 0.5]} radius={0.06} smoothness={2} position={[0, 0.21, 0]} castShadow>
          <meshStandardMaterial color="#161920" roughness={0.52} metalness={0.3} />
        </RoundedBox>
        {Array.from({ length: 4 }, (_, col) =>
          [-0.11, 0.11].map((z) => (
            <mesh key={`${col}-${z}`} position={[(col - 1.5) * 0.26, 0.423, z]}>
              <boxGeometry args={[0.16, 0.018, 0.12]} />
              <meshStandardMaterial color="#090b10" roughness={0.9} />
            </mesh>
          )),
        )}
      </group>

      {/* CMOS coin-cell battery */}
      <group position={[-4.35, 0, 4.02]}>
        <mesh position={[0, 0.035, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.3, 0.07, 32]} />
          <meshStandardMaterial color="#d5d0c2" metalness={1} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.074, 0]}>
          <cylinderGeometry args={[0.21, 0.21, 0.02, 28]} />
          <meshStandardMaterial color="#b6b1a3" metalness={1} roughness={0.36} />
        </mesh>
        <mesh position={[0, 0.088, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.012, 16]} />
          <meshStandardMaterial color="#8a8a84" metalness={0.9} roughness={0.4} />
        </mesh>
      </group>

      {/* Pin headers */}
      <PinHeader position={[-5.85, 0, 3.08]} cols={6} rows={2} />
      <PinHeader position={[-2.9, 0, 4.15]} cols={5} rows={2} />

      {/* Audio capacitors */}
      <Capacitor position={[-6.3, 0, 1.5]} radius={0.17} height={0.46} />
      <Capacitor position={[-6.3, 0, 2.02]} radius={0.17} height={0.46} />

      {/* Small support chips */}
      <SmallChip position={[-4.65, 0, 1.32]} size={[0.5, 0.06, 0.5]} />
      <SmallChip position={[-4.58, 0, 2.2]} size={[0.36, 0.055, 0.28]} lid={false} />
      <SmallChip position={[-5.55, 0, 1.5]} size={[0.3, 0.05, 0.3]} />
    </group>
  );
}

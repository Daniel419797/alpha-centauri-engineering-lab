"use client";

import { RoundedBox } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import type { Texture } from "three";
import { Capacitor, Instances, type InstanceTransform } from "./atoms";
import { createPcbTexture, createQCodeTexture } from "./pcb-textures";

const SLOT_BLACK = "#151821";
const SLOT_DARK = "#0c0e13";
const STEEL = "#c9c4b6";
const STEEL_DARK = "#8f8a7d";
const GOLD = "#e2c05a";

/* -------------------------------------------------------------------------- */
/*  PCIe slots                                                                */
/* -------------------------------------------------------------------------- */

function PcieSlot({
  start,
  z,
  length,
  armored = false,
  keyAt = 0.22,
}: {
  start: number;
  z: number;
  length: number;
  armored?: boolean;
  keyAt?: number;
}) {
  const centerX = start + length / 2;
  const contactCount = Math.max(8, Math.floor((length - 0.3) / 0.11));
  const contactTransforms = useMemo<InstanceTransform[]>(() => {
    const items: InstanceTransform[] = [];
    for (let i = 0; i < contactCount; i += 1) {
      const x = -length / 2 + 0.2 + (i * (length - 0.4)) / (contactCount - 1);
      items.push({ position: [x, 0.312, -0.032] });
      items.push({ position: [x, 0.312, 0.032] });
    }
    return items;
  }, [contactCount, length]);

  return (
    <group position={[centerX, 0, z]}>
      {/* slotted body */}
      <RoundedBox
        args={[length, 0.32, 0.3]}
        radius={0.035}
        smoothness={2}
        position={[0, 0.16, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={SLOT_BLACK} roughness={0.5} metalness={0.32} />
      </RoundedBox>
      {/* moulded channel */}
      <mesh position={[0, 0.322, 0]}>
        <boxGeometry args={[length - 0.12, 0.014, 0.1]} />
        <meshStandardMaterial color={SLOT_DARK} roughness={0.9} />
      </mesh>
      {/* gold contact teeth */}
      <Instances transforms={contactTransforms} size={[0.052, 0.012, 0.032]} color={GOLD} metalness={1} roughness={0.3} />
      {/* keying rib */}
      <mesh position={[-length / 2 + length * keyAt, 0.33, 0]}>
        <boxGeometry args={[0.07, 0.03, 0.11]} />
        <meshStandardMaterial color="#2a2e38" roughness={0.5} metalness={0.35} />
      </mesh>
      {/* retaining latch at the far end */}
      <group position={[length / 2 + 0.04, 0.2, 0]}>
        <RoundedBox args={[0.16, 0.28, 0.38]} radius={0.04} smoothness={2} castShadow>
          <meshStandardMaterial color="#2b303b" metalness={0.45} roughness={0.46} />
        </RoundedBox>
        <mesh position={[0.02, 0.14, 0]} rotation={[0, 0, -0.35]}>
          <boxGeometry args={[0.12, 0.03, 0.3]} />
          <meshStandardMaterial color="#3a4050" metalness={0.5} roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.145, 0]}>
          <boxGeometry args={[0.07, 0.02, 0.12]} />
          <meshStandardMaterial color={SLOT_DARK} roughness={0.85} />
        </mesh>
      </group>
      {armored && (
        <>
          {/* steel armour sleeve */}
          {[-0.165, 0.165].map((offsetZ) => (
            <RoundedBox
              key={offsetZ}
              args={[length - 0.02, 0.08, 0.045]}
              radius={0.015}
              smoothness={2}
              position={[0, 0.3, offsetZ]}
              castShadow
            >
              <meshStandardMaterial color={STEEL} metalness={1} roughness={0.32} />
            </RoundedBox>
          ))}
          <RoundedBox
            args={[0.15, 0.34, 0.42]}
            radius={0.035}
            smoothness={2}
            position={[-length / 2 + 0.08, 0.18, 0]}
            castShadow
          >
            <meshStandardMaterial color={STEEL} metalness={1} roughness={0.34} />
          </RoundedBox>
          <mesh position={[-length / 2 + 0.08, 0.18, 0.22]} rotation={[0, 0, 0]}>
            <boxGeometry args={[0.07, 0.07, 0.025]} />
            <meshStandardMaterial color="#3a3f4a" metalness={0.6} roughness={0.45} />
          </mesh>
        </>
      )}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Pin headers and small ICs                                                 */
/* -------------------------------------------------------------------------- */

function PinHeader({
  position,
  cols,
  rows,
  color = "#1b1f27",
}: {
  position: [number, number, number];
  cols: number;
  rows: number;
  color?: string;
}) {
  const width = cols * 0.13 + 0.1;
  const depth = rows * 0.17 + 0.12;
  const pins = useMemo<InstanceTransform[]>(() => {
    const items: InstanceTransform[] = [];
    for (let c = 0; c < cols; c += 1) {
      for (let r = 0; r < rows; r += 1) {
        items.push({
          position: [(c - (cols - 1) / 2) * 0.13, 0.255, (r - (rows - 1) / 2) * 0.17],
        });
      }
    }
    return items;
  }, [cols, rows]);

  return (
    <group position={position}>
      <RoundedBox
        args={[width, 0.2, depth]}
        radius={0.03}
        smoothness={2}
        position={[0, 0.1, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={color} roughness={0.55} metalness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0.205, -depth / 2 + 0.05]}>
        <boxGeometry args={[width * 0.16, 0.03, 0.06]} />
        <meshStandardMaterial color={SLOT_DARK} roughness={0.85} />
      </mesh>
      <Instances transforms={pins} size={[0.038, 0.16, 0.038]} color={GOLD} metalness={1} roughness={0.3} castShadow />
    </group>
  );
}

function SmallChip({
  position,
  size,
  lid = true,
  legs = 0,
  legColor = "#c9c4b6",
  bodyColor = "#15171d",
  rotation = 0,
}: {
  position: [number, number, number];
  size: [number, number, number];
  lid?: boolean;
  legs?: number;
  legColor?: string;
  bodyColor?: string;
  rotation?: number;
}) {
  const [sx, sy, sz] = size;
  const legTransforms = useMemo<InstanceTransform[]>(() => {
    if (legs <= 0) return [];
    const items: InstanceTransform[] = [];
    const perSide = Math.max(2, Math.floor(legs / 4));
    for (let i = 0; i < perSide; i += 1) {
      const t = (i + 1) / (perSide + 1);
      const x = (t - 0.5) * sx;
      const z = (t - 0.5) * sz;
      items.push({ position: [x, 0.02, sz / 2 + 0.045] });
      items.push({ position: [x, 0.02, -sz / 2 - 0.045] });
      items.push({ position: [sx / 2 + 0.045, 0.02, z], rotation: [0, Math.PI / 2, 0] });
      items.push({ position: [-sx / 2 - 0.045, 0.02, z], rotation: [0, Math.PI / 2, 0] });
    }
    return items;
  }, [legs, sx, sz]);

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RoundedBox args={size} radius={0.02} smoothness={2} position={[0, sy / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={bodyColor} roughness={0.5} metalness={0.3} />
      </RoundedBox>
      {lid && (
        <mesh position={[0, sy + 0.006, 0]} castShadow>
          <boxGeometry args={[sx * 0.66, 0.012, sz * 0.66]} />
          <meshStandardMaterial color={legColor} metalness={0.95} roughness={0.34} />
        </mesh>
      )}
      {legs > 0 && (
        <Instances
          transforms={legTransforms}
          size={[0.05, 0.022, 0.075]}
          color="#c9c4b6"
          metalness={1}
          roughness={0.32}
        />
      )}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Power, storage and front-panel connectors                                 */
/* -------------------------------------------------------------------------- */

function Atx24Pin() {
  const pinTransforms = useMemo<InstanceTransform[]>(() => {
    const items: InstanceTransform[] = [];
    for (let row = 0; row < 12; row += 1) {
      for (const x of [-0.115, 0.115]) {
        items.push({ position: [x, 0.612, (row - 5.5) * 0.155] });
      }
    }
    return items;
  }, []);

  return (
    <group position={[6.52, 0, -2.5]}>
      <RoundedBox args={[0.56, 0.62, 2.08]} radius={0.05} smoothness={2} position={[0, 0.31, 0]} castShadow>
        <meshStandardMaterial color="#1c1f27" roughness={0.5} metalness={0.3} />
      </RoundedBox>
      {/* pin cells */}
      <Instances transforms={pinTransforms} size={[0.085, 0.018, 0.095]} color="#07080c" roughness={0.9} metalness={0.1} />
      {/* gold pin glints inside the cells */}
      <mesh position={[-0.115, 0.618, -0.62]}>
        <boxGeometry args={[0.036, 0.012, 0.62]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.34} />
      </mesh>
      <mesh position={[0.115, 0.618, 0.62]}>
        <boxGeometry args={[0.036, 0.012, 0.62]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.34} />
      </mesh>
      {/* guide rails and retention latch */}
      {[-0.24, 0.24].map((x) => (
        <mesh key={x} position={[x, 0.63, 0]}>
          <boxGeometry args={[0.05, 0.06, 1.9]} />
          <meshStandardMaterial color="#2c313c" metalness={0.45} roughness={0.45} />
        </mesh>
      ))}
      <RoundedBox args={[0.08, 0.24, 0.46]} radius={0.025} smoothness={2} position={[0.31, 0.46, 0]} castShadow>
        <meshStandardMaterial color="#ddd6c4" roughness={0.5} />
      </RoundedBox>
      <mesh position={[0.29, 0.62, 0]}>
        <boxGeometry args={[0.035, 0.12, 0.2]} />
        <meshStandardMaterial color="#b9b2a0" roughness={0.5} />
      </mesh>
    </group>
  );
}

function Eps8Pin() {
  const pinTransforms = useMemo<InstanceTransform[]>(() => {
    const items: InstanceTransform[] = [];
    for (let col = 0; col < 4; col += 1) {
      for (const z of [-0.115, 0.115]) {
        items.push({ position: [(col - 1.5) * 0.255, 0.442, z] });
      }
    }
    return items;
  }, []);
  return (
    <group position={[-0.55, 0, -4.45]}>
      <RoundedBox args={[1.26, 0.44, 0.54]} radius={0.05} smoothness={2} position={[0, 0.22, 0]} castShadow>
        <meshStandardMaterial color="#1b1e26" roughness={0.5} metalness={0.3} />
      </RoundedBox>
      <Instances transforms={pinTransforms} size={[0.15, 0.016, 0.11]} color="#07080c" roughness={0.9} metalness={0.1} />
      <mesh position={[0, 0.44, -0.24]}>
        <boxGeometry args={[1.12, 0.05, 0.035]} />
        <meshStandardMaterial color="#2c313c" metalness={0.45} roughness={0.45} />
      </mesh>
      <RoundedBox args={[0.24, 0.18, 0.07]} radius={0.025} smoothness={2} position={[0.72, 0.34, 0]} castShadow>
        <meshStandardMaterial color="#ddd6c4" roughness={0.5} />
      </RoundedBox>
    </group>
  );
}

function SataPorts() {
  const zs = [2.34, 2.72, 3.1, 3.48, 3.86];
  return (
    <group>
      {zs.map((z, index) => (
        <group key={z} position={[6.7, 0, z]}>
          <RoundedBox args={[0.5, 0.34, 0.3]} radius={0.03} smoothness={2} position={[0, 0.17, 0]} castShadow>
            <meshStandardMaterial color={index % 2 === 0 ? "#1d2028" : "#222731"} roughness={0.52} metalness={0.3} />
          </RoundedBox>
          {/* right-angle L opening facing the board edge */}
          <mesh position={[0.252, 0.18, 0]}>
            <boxGeometry args={[0.015, 0.17, 0.17]} />
            <meshStandardMaterial color="#05070a" roughness={0.95} />
          </mesh>
          <mesh position={[0.24, 0.1, 0]}>
            <boxGeometry args={[0.03, 0.03, 0.14]} />
            <meshStandardMaterial color={GOLD} metalness={1} roughness={0.34} />
          </mesh>
          <mesh position={[-0.08, 0.345, 0]}>
            <boxGeometry args={[0.22, 0.02, 0.12]} />
            <meshStandardMaterial color="#2e3440" metalness={0.5} roughness={0.42} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Usb3Header() {
  const pins = useMemo<InstanceTransform[]>(() => {
    const items: InstanceTransform[] = [];
    for (let col = 0; col < 10; col += 1) {
      for (const z of [-0.09, 0.09]) {
        items.push({ position: [(col - 4.5) * 0.14, 0.36, z] });
      }
    }
    return items;
  }, []);
  return (
    <group position={[4.78, 0, 4.36]}>
      <RoundedBox args={[1.62, 0.36, 0.36]} radius={0.035} smoothness={2} position={[0, 0.18, 0]} castShadow>
        <meshStandardMaterial color="#1c2a4a" roughness={0.5} metalness={0.3} />
      </RoundedBox>
      <Instances transforms={pins} size={[0.06, 0.06, 0.07]} color={GOLD} metalness={1} roughness={0.32} />
      <mesh position={[0.645, 0.365, 0]}>
        <boxGeometry args={[0.2, 0.025, 0.2]} />
        <meshStandardMaterial color="#0a0d14" roughness={0.9} />
      </mesh>
      <mesh position={[-0.82, 0.22, 0]}>
        <boxGeometry args={[0.06, 0.16, 0.24]} />
        <meshStandardMaterial color="#2e3c60" metalness={0.4} roughness={0.45} />
      </mesh>
    </group>
  );
}

function FanHeader({ position }: { position: [number, number, number] }) {
  const pins = useMemo<InstanceTransform[]>(
    () => [-0.17, -0.055, 0.06, 0.175].map((x) => ({ position: [x, 0.22, 0] })),
    [],
  );
  return (
    <group position={position}>
      <RoundedBox args={[0.5, 0.16, 0.18]} radius={0.025} smoothness={2} position={[0, 0.08, 0]} castShadow>
        <meshStandardMaterial color="#1b1e26" roughness={0.55} metalness={0.3} />
      </RoundedBox>
      <Instances transforms={pins} size={[0.032, 0.14, 0.032]} color={GOLD} metalness={1} roughness={0.3} />
      <mesh position={[0.26, 0.1, 0]}>
        <boxGeometry args={[0.05, 0.13, 0.2]} />
        <meshStandardMaterial color="#2c313c" roughness={0.5} metalness={0.3} />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Board furniture                                                           */
/* -------------------------------------------------------------------------- */

const SCREW_HOLES: [number, number][] = [
  [-6.6, 4.35],
  [6.6, 4.35],
  [-6.6, 0.62],
  [6.6, -4.5],
  [0.2, 4.55],
  [1.7, -4.55],
];

function MountingScrew({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.025, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.22, 0.05, 20]} />
        <meshStandardMaterial color="#15181f" metalness={0.6} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.075, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.14, 0.1, 6]} />
        <meshStandardMaterial color={STEEL} metalness={1} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.128, 0]}>
        <boxGeometry args={[0.16, 0.012, 0.035]} />
        <meshStandardMaterial color="#3b404b" metalness={0.6} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.128, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[0.16, 0.012, 0.035]} />
        <meshStandardMaterial color="#3b404b" metalness={0.6} roughness={0.45} />
      </mesh>
    </group>
  );
}

function CmosBattery() {
  return (
    <group position={[-4.35, 0, 4.02]}>
      {/* holder */}
      <mesh position={[0, 0.035, 0]} castShadow>
        <cylinderGeometry args={[0.38, 0.38, 0.07, 28]} />
        <meshStandardMaterial color="#191c24" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.03, 0.055]}>
        <boxGeometry args={[0.34, 0.075, 0.09]} />
        <meshStandardMaterial color="#191c24" roughness={0.5} metalness={0.4} />
      </mesh>
      {/* coin cell */}
      <mesh position={[0, 0.1, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.3, 0.075, 32]} />
        <meshStandardMaterial color="#d5d0c2" metalness={1} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.21, 0.21, 0.02, 28]} />
        <meshStandardMaterial color="#b6b1a3" metalness={1} roughness={0.36} />
      </mesh>
      <mesh position={[0, 0.154, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.012, 16]} />
        <meshStandardMaterial color="#8a8a84" metalness={0.9} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.16, 0.215]}>
        <boxGeometry args={[0.26, 0.04, 0.34]} />
        <meshStandardMaterial color={STEEL_DARK} metalness={0.95} roughness={0.34} />
      </mesh>
      <mesh position={[0, 0.158, -0.02]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.06, 0.01, 0.16]} />
        <meshStandardMaterial color="#d5d0c2" metalness={1} roughness={0.32} />
      </mesh>
    </group>
  );
}

function QCodeDisplay({ texture }: { texture: Texture }) {
  return (
    <group position={[5.05, 0, -4.24]}>
      <RoundedBox args={[0.62, 0.07, 0.36]} radius={0.025} smoothness={2} position={[0, 0.035, 0]} castShadow>
        <meshStandardMaterial color="#15181f" roughness={0.5} metalness={0.35} />
      </RoundedBox>
      <mesh position={[0, 0.074, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.54, 0.27]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      {[-0.38, 0.38].map((x) => (
        <mesh key={x} position={[x, 0.05, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.1, 10]} />
          <meshStandardMaterial color={STEEL} metalness={1} roughness={0.32} />
        </mesh>
      ))}
    </group>
  );
}

function DebugLeds() {
  const leds: { z: number; color: string; label: string }[] = [
    { z: -4.32, color: "#ff5b3d", label: "CPU" },
    { z: -4.18, color: "#f2c94c", label: "DRAM" },
    { z: -4.04, color: "#59d98c", label: "VGA" },
    { z: -3.9, color: "#5c8dff", label: "BOOT" },
  ];
  return (
    <group position={[4.36, 0, 0]}>
      <mesh position={[0, 0.02, -4.11]}>
        <boxGeometry args={[0.3, 0.04, 0.62]} />
        <meshStandardMaterial color="#15181f" roughness={0.55} metalness={0.3} />
      </mesh>
      {leds.map((led) => (
        <mesh key={led.label} position={[0, 0.048, led.z]}>
          <boxGeometry args={[0.09, 0.03, 0.07]} />
          <meshStandardMaterial
            color={led.color}
            emissive={led.color}
            emissiveIntensity={0.55}
            roughness={0.35}
          />
        </mesh>
      ))}
    </group>
  );
}

function AudioSection() {
  return (
    <group>
      {/* isolation boundary between digital and analogue domains */}
      <mesh position={[-5.72, 0.012, 1.58]}>
        <boxGeometry args={[0.022, 0.008, 2.75]} />
        <meshStandardMaterial
          color="#f2c94c"
          emissive="#f2c94c"
          emissiveIntensity={0.32}
          roughness={0.4}
          metalness={0.2}
        />
      </mesh>
      <Capacitor position={[-6.46, 0, 1.1]} radius={0.15} height={0.46} stripe="#c93a22" />
      <Capacitor position={[-6.46, 0, 1.56]} radius={0.15} height={0.46} stripe="#c93a22" />
      <Capacitor position={[-6.46, 0, 2.02]} radius={0.15} height={0.46} stripe="#c93a22" />
      <Capacitor position={[-5.98, 0, 1.36]} radius={0.105} height={0.36} stripe="#e2c05a" />
      <SmallChip position={[-6.08, 0, 2.56]} size={[0.4, 0.065, 0.4]} legs={12} />
      <SmallChip position={[-5.46, 0, 2.62]} size={[0.24, 0.055, 0.24]} lid />
    </group>
  );
}

/** Static board body: PCB artwork, slots, connectors and supporting components. */
export function Board() {
  const pcbTexture = useMemo(() => createPcbTexture(), []);
  const qcodeTexture = useMemo(() => createQCodeTexture(), []);
  useEffect(
    () => () => {
      pcbTexture.dispose();
      qcodeTexture.dispose();
    },
    [pcbTexture, qcodeTexture],
  );

  return (
    <group>
      {/* FR4 slab */}
      <RoundedBox
        args={[14, 0.18, 10]}
        radius={0.045}
        smoothness={2}
        position={[0, -0.09, 0]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial color="#0d1018" roughness={0.56} metalness={0.32} />
      </RoundedBox>
      {/* artwork plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} receiveShadow>
        <planeGeometry args={[14, 10]} />
        <meshStandardMaterial map={pcbTexture} roughness={0.52} metalness={0.3} />
      </mesh>

      {/* PCIe expansion slots */}
      <PcieSlot start={0.5} z={2.05} length={3.9} armored keyAt={0.2} />
      <PcieSlot start={0.5} z={2.95} length={1.75} keyAt={0.26} />
      <PcieSlot start={0.5} z={3.85} length={1.02} keyAt={0.3} />

      {/* power delivery connectors */}
      <Atx24Pin />
      <Eps8Pin />

      {/* storage and front-panel headers */}
      <SataPorts />
      <Usb3Header />
      <FanHeader position={[5.95, 0, -4.3]} />
      <FanHeader position={[6.38, 0, -0.44]} />
      <FanHeader position={[6.38, 0, 4.46]} />
      <PinHeader position={[-5.85, 0, 3.12]} cols={5} rows={2} />
      <PinHeader position={[-2.9, 0, 4.16]} cols={5} rows={2} color="#1a2338" />

      {/* support ICs */}
      <SmallChip position={[-4.65, 0, 1.32]} size={[0.52, 0.07, 0.36]} legs={8} legColor="#b7b1a2" />
      <SmallChip position={[-4.62, 0, 2.24]} size={[0.56, 0.07, 0.56]} legs={32} />
      <SmallChip position={[-5.36, 0, 1.24]} size={[0.32, 0.06, 0.32]} lid />
      <SmallChip position={[-5.3, 0, 1.74]} size={[0.22, 0.055, 0.16]} />
      <SmallChip position={[4.35, 0, 4.42]} size={[0.3, 0.055, 0.24]} />

      {/* audio domain */}
      <AudioSection />

      {/* diagnostics and CMOS */}
      <QCodeDisplay texture={qcodeTexture} />
      <DebugLeds />
      <CmosBattery />

      {/* mounting screws */}
      {SCREW_HOLES.map(([x, z]) => (
        <MountingScrew key={`${x}-${z}`} x={x} z={z} />
      ))}
    </group>
  );
}

"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  Capacitor,
  Instances,
  Selectable,
  useGlow,
  useLift,
  type InstanceTransform,
  type PartRuntimeProps,
} from "./atoms";
import {
  createChipBadgeTexture,
  createFanHubTexture,
  createIhsTexture,
  createRamBadgeTexture,
  createSsdLabelTexture,
} from "./pcb-textures";

const GOLD = "#e2c05a";
const GOLD_DEEP = "#b8902c";
const STEEL = "#cfc9ba";
const STEEL_DARK = "#8f8a7d";
const DARK_METAL = "#232730";
const BLACK_PLASTIC = "#14161b";
const PCB_DARK = "#10151f";

/* -------------------------------------------------------------------------- */
/*  Processor                                                                 */
/* -------------------------------------------------------------------------- */

const LGA_PITCH = 0.112;
const LGA_GRID = 15;

export function CpuModel({
  active,
  hovered,
  running,
  exploded,
  reducedMotion,
  onSelect,
  onHover,
}: PartRuntimeProps) {
  const liftRef = useLift(exploded ? 0.85 : 0, hovered, reducedMotion);
  const glow = useGlow(active, hovered, running, reducedMotion);
  const ihsTexture = useMemo(() => createIhsTexture(), []);
  useEffect(() => () => ihsTexture.dispose(), [ihsTexture]);

  const pinTransforms = useMemo<InstanceTransform[]>(() => {
    const items: InstanceTransform[] = [];
    const half = ((LGA_GRID - 1) * LGA_PITCH) / 2;
    for (let ix = 0; ix < LGA_GRID; ix += 1) {
      for (let iz = 0; iz < LGA_GRID; iz += 1) {
        items.push({
          position: [ix * LGA_PITCH - half, 0.158, iz * LGA_PITCH - half],
        });
      }
    }
    return items;
  }, []);

  const smdTransforms = useMemo<InstanceTransform[]>(() => {
    const items: InstanceTransform[] = [];
    // rows along the top and bottom substrate edges
    for (let i = 0; i < 9; i += 1) {
      const x = -0.6 + i * 0.15;
      items.push({ position: [x, 0.293, -0.71] });
      items.push({ position: [x, 0.293, 0.71] });
    }
    // columns on the left and right edges
    for (let i = 0; i < 7; i += 1) {
      const z = -0.48 + i * 0.16;
      items.push({ position: [-0.71, 0.293, z], rotation: [0, Math.PI / 2, 0] });
      items.push({ position: [0.71, 0.293, z], rotation: [0, Math.PI / 2, 0] });
    }
    return items;
  }, []);

  return (
    <group position={[-2.2, 0, -0.4]}>
      <Selectable id="cpu" onSelect={onSelect} onHover={onHover}>
        {/* socket stiffener frame */}
        <RoundedBox
          args={[2.5, 0.14, 2.5]}
          radius={0.06}
          smoothness={2}
          position={[0, 0.07, 0]}
          receiveShadow
          castShadow
        >
          <meshStandardMaterial color="#0f1219" roughness={0.48} metalness={0.5} />
        </RoundedBox>
        {/* contact cavity */}
        <mesh position={[0, 0.144, 0]}>
          <boxGeometry args={[1.9, 0.018, 1.9]} />
          <meshStandardMaterial color="#06080c" roughness={0.86} metalness={0.3} />
        </mesh>
        {/* LGA contact field */}
        <Instances
          transforms={pinTransforms}
          size={[0.044, 0.016, 0.044]}
          color="#e6c56a"
          metalness={1}
          roughness={0.28}
        />

        {/* warm light seam inside the socket frame */}
        {[-1.04, 1.04].map((offset) => (
          <group key={offset}>
            <mesh position={[0, 0.156, offset]} material={glow}>
              <boxGeometry args={[1.84, 0.02, 0.03]} />
            </mesh>
            <mesh position={[offset, 0.156, 0]} material={glow}>
              <boxGeometry args={[0.03, 0.02, 1.84]} />
            </mesh>
          </group>
        ))}

        {/* steel retention frame */}
        {[-1.12, 1.12].map((offset) => (
          <group key={offset}>
            <RoundedBox
              args={[2.2, 0.09, 0.13]}
              radius={0.03}
              smoothness={2}
              position={[0, 0.2, offset]}
              castShadow
            >
              <meshStandardMaterial color={STEEL} metalness={1} roughness={0.3} />
            </RoundedBox>
            <RoundedBox
              args={[0.13, 0.09, 2.0]}
              radius={0.03}
              smoothness={2}
              position={[offset, 0.2, 0]}
              castShadow
            >
              <meshStandardMaterial color={STEEL} metalness={1} roughness={0.3} />
            </RoundedBox>
          </group>
        ))}
        {[-1, 1].map((sx) =>
          [-1, 1].map((sz) => (
            <group key={`${sx}-${sz}`} position={[sx * 1.04, 0.22, sz * 1.04]}>
              <RoundedBox args={[0.26, 0.12, 0.26]} radius={0.04} smoothness={2} castShadow>
                <meshStandardMaterial color={STEEL_DARK} metalness={0.95} roughness={0.36} />
              </RoundedBox>
              <mesh position={[0, 0.068, 0]}>
                <cylinderGeometry args={[0.055, 0.055, 0.02, 10]} />
                <meshStandardMaterial color="#3a3f4a" metalness={0.7} roughness={0.4} />
              </mesh>
            </group>
          )),
        )}

        {/* load lever along the left edge with pivot and handle */}
        <mesh position={[-1.2, 0.29, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.036, 0.036, 2.06, 10]} />
          <meshStandardMaterial color={STEEL} metalness={1} roughness={0.3} />
        </mesh>
        <mesh position={[-1.2, 0.29, -1.02]}>
          <cylinderGeometry args={[0.07, 0.07, 0.14, 12]} />
          <meshStandardMaterial color={STEEL_DARK} metalness={1} roughness={0.34} />
        </mesh>
        <mesh position={[-1.09, 0.3, 1.02]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.036, 0.036, 0.5, 10]} />
          <meshStandardMaterial color={STEEL} metalness={1} roughness={0.3} />
        </mesh>
        <mesh position={[-0.86, 0.26, 1.02]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.055, 0.055, 0.16, 10]} />
          <meshStandardMaterial color={STEEL_DARK} metalness={1} roughness={0.34} />
        </mesh>

        {/* lifted processor package */}
        <group ref={liftRef}>
          <RoundedBox
            args={[1.64, 0.07, 1.64]}
            radius={0.018}
            smoothness={2}
            position={[0, 0.238, 0]}
            castShadow
          >
            <meshStandardMaterial color="#102130" roughness={0.46} metalness={0.3} />
          </RoundedBox>
          {/* gold test pads along the substrate rim */}
          {[-0.58, -0.3, 0, 0.3, 0.58].map((x) => (
            <mesh key={`pad-${x}`} position={[x, 0.276, 0.79]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.09, 0.035]} />
              <meshStandardMaterial color={GOLD} metalness={1} roughness={0.3} />
            </mesh>
          ))}
          {/* SMD capacitor ring */}
          <Instances
            transforms={smdTransforms}
            size={[0.085, 0.048, 0.048]}
            color="#b7ad97"
            metalness={0.35}
            roughness={0.5}
            castShadow
          />
          {/* pin-1 triangle */}
          <mesh position={[-0.67, 0.278, 0.67]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.055, 3]} />
            <meshStandardMaterial color={GOLD} metalness={1} roughness={0.3} />
          </mesh>

          {/* integrated heat spreader: flange + raised lid */}
          <RoundedBox
            args={[1.31, 0.04, 1.31]}
            radius={0.014}
            smoothness={3}
            position={[0, 0.293, 0]}
            castShadow
          >
            <meshStandardMaterial color="#bdb7a8" metalness={1} roughness={0.34} />
          </RoundedBox>
          <RoundedBox
            args={[1.16, 0.16, 1.16]}
            radius={0.075}
            smoothness={4}
            position={[0, 0.362, 0]}
            castShadow
          >
            <meshStandardMaterial color="#d7d1c2" metalness={1} roughness={0.25} />
          </RoundedBox>
          <mesh position={[0, 0.445, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.0, 1.0]} />
            <meshBasicMaterial map={ihsTexture} transparent depthWrite={false} />
          </mesh>
        </group>
      </Selectable>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  System memory                                                             */
/* -------------------------------------------------------------------------- */

const RAM_SLOTS = [0.75, 1.6, 2.45, 3.3];
const RAM_POPULATED = [1.6, 3.3];

function Dimm({
  x,
  badge,
  glow,
}: {
  x: number;
  badge: THREE.Texture;
  glow: THREE.Material;
}) {
  const smdTransforms = useMemo<InstanceTransform[]>(() => {
    const items: InstanceTransform[] = [];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 13; i += 1) {
        items.push({ position: [side * 0.042, 0.53, -1.5 + i * 0.25] });
      }
    }
    return items;
  }, []);

  return (
    <group position={[x, 0, 0]}>
      {/* module PCB */}
      <mesh position={[0, 0.86, 0]} castShadow>
        <boxGeometry args={[0.06, 1.3, 3.76]} />
        <meshStandardMaterial color={PCB_DARK} roughness={0.44} metalness={0.28} />
      </mesh>
      {/* gold edge fingers with key notch */}
      <mesh position={[0, 0.32, -0.92]}>
        <boxGeometry args={[0.072, 0.24, 1.84]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.26} />
      </mesh>
      <mesh position={[0, 0.32, 0.92]}>
        <boxGeometry args={[0.072, 0.24, 1.84]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.26} />
      </mesh>
      <mesh position={[0, 0.325, 0]}>
        <boxGeometry args={[0.076, 0.25, 0.16]} />
        <meshStandardMaterial color="#0a0d14" roughness={0.8} />
      </mesh>
      {/* exposed SMD decoupling row */}
      <Instances transforms={smdTransforms} size={[0.028, 0.075, 0.055]} color="#b9b09a" metalness={0.35} roughness={0.5} />

      {/* brushed heat spreaders, one per side */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <RoundedBox
            args={[0.14, 1.04, 3.6]}
            radius={0.04}
            smoothness={2}
            position={[side * 0.1, 1.03, 0]}
            castShadow
          >
            <meshStandardMaterial color="#2b303b" metalness={0.9} roughness={0.3} />
          </RoundedBox>
          {/* facet ridge along the top */}
          <RoundedBox
            args={[0.17, 0.07, 3.62]}
            radius={0.025}
            smoothness={2}
            position={[side * 0.105, 1.49, 0]}
            castShadow
          >
            <meshStandardMaterial color="#3b414e" metalness={0.92} roughness={0.28} />
          </RoundedBox>
          <mesh
            position={[side * 0.176, 1.05, 0]}
            rotation={[0, (side * Math.PI) / 2, 0]}
          >
            <planeGeometry args={[0.86, 0.43]} />
            <meshStandardMaterial map={badge} roughness={0.36} metalness={0.55} />
          </mesh>
          {[-1.56, 1.56].map((z) => (
            <mesh
              key={z}
              position={[side * 0.176, 1.4, z]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.036, 0.036, 0.025, 10]} />
              <meshStandardMaterial color={GOLD} metalness={1} roughness={0.32} />
            </mesh>
          ))}
        </group>
      ))}

      {/* top spine and light diffuser */}
      <RoundedBox args={[0.3, 0.075, 3.54]} radius={0.03} smoothness={2} position={[0, 1.57, 0]} castShadow>
        <meshStandardMaterial color="#1a1e27" metalness={0.9} roughness={0.32} />
      </RoundedBox>
      <mesh position={[0, 1.62, 0]} material={glow}>
        <boxGeometry args={[0.14, 0.032, 3.36]} />
      </mesh>
      {[-1.72, 1.72].map((z) => (
        <RoundedBox key={z} args={[0.28, 0.055, 0.1]} radius={0.02} smoothness={2} position={[0, 1.575, z]}>
          <meshStandardMaterial color={GOLD_DEEP} metalness={0.95} roughness={0.32} />
        </RoundedBox>
      ))}
    </group>
  );
}

export function RamModel({
  active,
  hovered,
  running,
  exploded,
  reducedMotion,
  onSelect,
  onHover,
}: PartRuntimeProps) {
  const liftRef = useLift(exploded ? 1.55 : 0, hovered, reducedMotion);
  const glow = useGlow(active, hovered, running, reducedMotion, "#5c8dff", {
    base: 0.9,
    active: 2.6,
    running: 4.2,
  });
  const badge = useMemo(() => createRamBadgeTexture(), []);
  useEffect(() => () => badge.dispose(), [badge]);

  return (
    <group position={[0, 0, -0.7]}>
      <Selectable id="memory" onSelect={onSelect} onHover={onHover}>
        {RAM_SLOTS.map((x) => {
          const populated = RAM_POPULATED.includes(x);
          return (
            <group key={x} position={[x, 0, 0]}>
              {/* slot body */}
              <RoundedBox
                args={[0.28, 0.19, 4.06]}
                radius={0.045}
                smoothness={2}
                position={[0, 0.095, 0]}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial
                  color={populated ? "#1c2029" : "#171a21"}
                  roughness={0.5}
                  metalness={0.35}
                />
              </RoundedBox>
              {/* slot channel */}
              <mesh position={[0, 0.194, 0]}>
                <boxGeometry args={[0.082, 0.014, 3.84]} />
                <meshStandardMaterial color="#06080c" roughness={0.92} />
              </mesh>
              {/* keying rib */}
              <mesh position={[0, 0.204, 0]}>
                <boxGeometry args={[0.07, 0.03, 0.14]} />
                <meshStandardMaterial color="#2a2f3a" roughness={0.5} metalness={0.35} />
              </mesh>
              {/* end latches (open arms on empty slots) */}
              {[-1, 1].map((end) => (
                <group key={end} position={[0, 0, end * 2.18]}>
                  <RoundedBox
                    args={[0.34, 0.2, 0.22]}
                    radius={0.045}
                    smoothness={2}
                    position={[0, 0.12, 0]}
                    castShadow
                  >
                    <meshStandardMaterial
                      color={populated ? "#3a4050" : "#2a2f39"}
                      roughness={0.5}
                      metalness={0.4}
                    />
                  </RoundedBox>
                  <group
                    position={[0, 0.15, end * 0.13]}
                    rotation={[populated ? 0 : end * 0.5, 0, 0]}
                  >
                    <RoundedBox args={[0.18, 0.36, 0.12]} radius={0.035} smoothness={2} castShadow>
                      <meshStandardMaterial
                        color={populated ? "#4a5060" : "#343945"}
                        roughness={0.48}
                        metalness={0.42}
                      />
                    </RoundedBox>
                    <mesh position={[0, 0.13, end * 0.03]}>
                      <boxGeometry args={[0.1, 0.05, 0.05]} />
                      <meshStandardMaterial color="#191c24" roughness={0.7} />
                    </mesh>
                  </group>
                </group>
              ))}
            </group>
          );
        })}
        <group ref={liftRef}>
          {RAM_POPULATED.map((x) => (
            <Dimm key={x} x={x} badge={badge} glow={glow} />
          ))}
        </group>
      </Selectable>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  NVMe storage                                                              */
/* -------------------------------------------------------------------------- */

export function SsdModel({
  active,
  hovered,
  running,
  exploded,
  reducedMotion,
  onSelect,
  onHover,
}: PartRuntimeProps) {
  const liftRef = useLift(exploded ? 1.0 : 0, hovered, reducedMotion);
  const glow = useGlow(active, hovered, running, reducedMotion, "#5c8dff", {
    base: 0.7,
    active: 2.4,
    running: 4,
  });
  const labelTexture = useMemo(() => createSsdLabelTexture(), []);
  useEffect(() => () => labelTexture.dispose(), [labelTexture]);

  const boardSmd = useMemo<InstanceTransform[]>(() => {
    const items: InstanceTransform[] = [];
    for (let i = 0; i < 7; i += 1) {
      const x = -0.62 + i * 0.16;
      items.push({ position: [x, 0.155, 0.3] });
      items.push({ position: [x + 0.05, 0.155, -0.3] });
    }
    return items;
  }, []);

  return (
    <group position={[-2.0, 0, 2.2]}>
      <Selectable id="storage" onSelect={onSelect} onHover={onHover}>
        {/* populated M.2 socket */}
        <RoundedBox
          args={[0.22, 0.19, 0.95]}
          radius={0.035}
          smoothness={2}
          position={[-1.33, 0.095, 0]}
          castShadow
        >
          <meshStandardMaterial color={BLACK_PLASTIC} roughness={0.52} metalness={0.3} />
        </RoundedBox>
        <mesh position={[-1.216, 0.115, 0]}>
          <boxGeometry args={[0.02, 0.055, 0.74]} />
          <meshStandardMaterial color={GOLD} metalness={1} roughness={0.3} />
        </mesh>
        <mesh position={[-1.214, 0.13, 0.1]}>
          <boxGeometry args={[0.024, 0.065, 0.1]} />
          <meshStandardMaterial color="#0a0c11" roughness={0.85} />
        </mesh>
        {/* brass standoffs */}
        <mesh position={[1.25, 0.07, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.085, 0.14, 6]} />
          <meshStandardMaterial color={GOLD_DEEP} metalness={1} roughness={0.35} />
        </mesh>

        {/* empty second M.2 slot */}
        <RoundedBox
          args={[0.22, 0.17, 0.95]}
          radius={0.035}
          smoothness={2}
          position={[-1.33, 0.085, 1.05]}
          castShadow
        >
          <meshStandardMaterial color={BLACK_PLASTIC} roughness={0.52} metalness={0.3} />
        </RoundedBox>
        <mesh position={[-1.216, 0.105, 1.05]}>
          <boxGeometry args={[0.02, 0.045, 0.74]} />
          <meshStandardMaterial color={GOLD} metalness={1} roughness={0.3} />
        </mesh>
        <mesh position={[-0.05, 0.026, 1.05]}>
          <boxGeometry args={[2.36, 0.026, 0.11]} />
          <meshStandardMaterial color="#12151d" roughness={0.55} metalness={0.3} />
        </mesh>
        <mesh position={[1.25, 0.07, 1.05]} castShadow>
          <cylinderGeometry args={[0.075, 0.085, 0.14, 6]} />
          <meshStandardMaterial color={GOLD_DEEP} metalness={1} roughness={0.35} />
        </mesh>

        {/* drive, lifted in exploded view */}
        <group ref={liftRef}>
          <RoundedBox
            args={[2.62, 0.055, 0.84]}
            radius={0.02}
            smoothness={2}
            position={[0, 0.12, 0]}
            castShadow
          >
            <meshStandardMaterial color={PCB_DARK} roughness={0.46} metalness={0.3} />
          </RoundedBox>
          {/* M-key gold fingers on either side of the key notch */}
          <mesh position={[-1.21, 0.121, -0.19]}>
            <boxGeometry args={[0.2, 0.058, 0.3]} />
            <meshStandardMaterial color={GOLD} metalness={1} roughness={0.27} />
          </mesh>
          <mesh position={[-1.21, 0.121, 0.19]}>
            <boxGeometry args={[0.2, 0.058, 0.3]} />
            <meshStandardMaterial color={GOLD} metalness={1} roughness={0.27} />
          </mesh>
          <mesh position={[-1.212, 0.13, 0]}>
            <boxGeometry args={[0.21, 0.06, 0.075]} />
            <meshStandardMaterial color="#0a0d13" roughness={0.85} />
          </mesh>

          {/* controller + DRAM + NAND packages */}
          <RoundedBox
            args={[0.42, 0.085, 0.42]}
            radius={0.02}
            smoothness={2}
            position={[-0.9, 0.18, 0]}
            castShadow
          >
            <meshStandardMaterial color="#171a21" roughness={0.42} metalness={0.45} />
          </RoundedBox>
          <mesh position={[-0.9, 0.228, 0]}>
            <boxGeometry args={[0.27, 0.02, 0.27]} />
            <meshStandardMaterial color={STEEL} metalness={0.95} roughness={0.3} />
          </mesh>
          <mesh position={[-0.9, 0.24, 0.03]}>
            <boxGeometry args={[0.14, 0.006, 0.035]} />
            <meshStandardMaterial color="#55524a" roughness={0.6} />
          </mesh>
          <RoundedBox
            args={[0.24, 0.06, 0.28]}
            radius={0.015}
            smoothness={2}
            position={[-0.52, 0.17, 0]}
            castShadow
          >
            <meshStandardMaterial color="#1b1e26" roughness={0.46} metalness={0.35} />
          </RoundedBox>
          {[-0.2, 0.16].map((x, index) => (
            <group key={x} position={[x, 0.18, 0]}>
              <RoundedBox args={[0.32, 0.075, 0.52]} radius={0.02} smoothness={2} castShadow>
                <meshStandardMaterial color="#15181f" roughness={0.5} metalness={0.3} />
              </RoundedBox>
              <mesh position={[0, 0.041, 0.05]}>
                <boxGeometry args={[0.2, 0.006, 0.045]} />
                <meshStandardMaterial color="#7a766c" roughness={0.55} />
              </mesh>
              <mesh position={[0, 0.042, -0.2]}>
                <boxGeometry args={[0.035, 0.008, 0.035]} />
                <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.35} />
              </mesh>
              {index === 1 && (
                <mesh position={[-0.08, 0.042, 0.14]}>
                  <boxGeometry args={[0.08, 0.006, 0.02]} />
                  <meshStandardMaterial color="#7a766c" roughness={0.55} />
                </mesh>
              )}
            </group>
          ))}
          <Instances transforms={boardSmd} size={[0.075, 0.032, 0.05]} color="#b9b09a" metalness={0.35} roughness={0.5} />

          {/* copper heat spreader with printed label */}
          <RoundedBox
            args={[1.04, 0.1, 0.78]}
            radius={0.04}
            smoothness={2}
            position={[0.76, 0.19, 0]}
            castShadow
          >
            <meshStandardMaterial color="#c79a16" metalness={0.92} roughness={0.28} />
          </RoundedBox>
          <mesh position={[0.76, 0.2425, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.94, 0.57]} />
            <meshStandardMaterial map={labelTexture} roughness={0.46} metalness={0.2} />
          </mesh>

          {/* activity LED */}
          <mesh position={[1.17, 0.152, 0.3]} material={glow}>
            <boxGeometry args={[0.08, 0.026, 0.05]} />
          </mesh>

          {/* retention screw with cross slot */}
          <mesh position={[1.25, 0.165, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 0.05, 16]} />
            <meshStandardMaterial color={STEEL} metalness={1} roughness={0.3} />
          </mesh>
          <mesh position={[1.25, 0.193, 0]}>
            <boxGeometry args={[0.1, 0.012, 0.022]} />
            <meshStandardMaterial color="#3a3f4a" metalness={0.6} roughness={0.45} />
          </mesh>
          <mesh position={[1.25, 0.193, 0]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[0.1, 0.012, 0.022]} />
            <meshStandardMaterial color="#3a3f4a" metalness={0.6} roughness={0.45} />
          </mesh>
        </group>
      </Selectable>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Chipset / fabric                                                          */
/* -------------------------------------------------------------------------- */

export function ChipsetModel({
  active,
  hovered,
  running,
  exploded,
  reducedMotion,
  onSelect,
  onHover,
}: PartRuntimeProps) {
  const liftRef = useLift(exploded ? 1.05 : 0, hovered, reducedMotion);
  const glow = useGlow(active, hovered, running, reducedMotion, "#5c8dff");
  const badgeTexture = useMemo(() => createChipBadgeTexture(), []);
  const fanTexture = useMemo(() => createFanHubTexture(), []);
  useEffect(
    () => () => {
      badgeTexture.dispose();
      fanTexture.dispose();
    },
    [badgeTexture, fanTexture],
  );

  const spinRef = useRef<THREE.Group>(null);
  const speedRef = useRef(0);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    invalidate();
  }, [running, reducedMotion, invalidate]);

  useFrame((_, delta) => {
    const target = reducedMotion ? 0 : running ? 22 : 0;
    if (reducedMotion) {
      speedRef.current = 0;
      return;
    }
    const next = THREE.MathUtils.damp(speedRef.current, target, 3, Math.min(delta, 0.06));
    const settled = Math.abs(next - target) < 0.12;
    speedRef.current = settled ? target : next;
    if (spinRef.current && speedRef.current !== 0) {
      spinRef.current.rotation.y += speedRef.current * delta;
    }
    if (!settled || target !== 0) invalidate();
  });

  const xFins = useMemo<InstanceTransform[]>(() => {
    const items: InstanceTransform[] = [];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i += 1) {
        items.push({ position: [side * (0.5 + i * 0.075), 0.6, 0] });
      }
    }
    return items;
  }, []);
  const zFins = useMemo<InstanceTransform[]>(() => {
    const items: InstanceTransform[] = [];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i += 1) {
        items.push({ position: [0, 0.6, side * (0.5 + i * 0.075)] });
      }
    }
    return items;
  }, []);

  return (
    <group position={[5.65, 0, 2.75]}>
      <Selectable id="fabric" onSelect={onSelect} onHover={onHover}>
        <RoundedBox args={[1.34, 0.08, 1.34]} radius={0.03} smoothness={2} position={[0, 0.04, 0]} castShadow>
          <meshStandardMaterial color="#111a29" roughness={0.5} metalness={0.3} />
        </RoundedBox>
        {[-0.86, 0.86].map((offset) => (
          <group key={offset}>
            <mesh position={[0, 0.1, offset]} material={glow}>
              <boxGeometry args={[1.7, 0.032, 0.04]} />
            </mesh>
            <mesh position={[offset, 0.1, 0]} material={glow}>
              <boxGeometry args={[0.04, 0.032, 1.7]} />
            </mesh>
          </group>
        ))}

        <group ref={liftRef}>
          <RoundedBox
            args={[1.58, 0.3, 1.58]}
            radius={0.07}
            smoothness={3}
            position={[0, 0.22, 0]}
            castShadow
          >
            <meshStandardMaterial color={DARK_METAL} metalness={0.85} roughness={0.38} />
          </RoundedBox>
          <RoundedBox
            args={[1.62, 0.05, 1.62]}
            radius={0.018}
            smoothness={2}
            position={[0, 0.385, 0]}
            castShadow
          >
            <meshStandardMaterial color="#2c313c" metalness={0.9} roughness={0.32} />
          </RoundedBox>

          {/* fin banks around the fan */}
          <Instances transforms={xFins} size={[0.05, 0.34, 1.32]} color="#2c303a" metalness={0.86} roughness={0.32} castShadow />
          <Instances transforms={zFins} size={[0.7, 0.34, 0.05]} color="#2c303a" metalness={0.86} roughness={0.32} castShadow />

          {/* copper nameplate on the front face */}
          <mesh position={[0, 0.17, 0.796]}>
            <planeGeometry args={[0.94, 0.235]} />
            <meshStandardMaterial map={badgeTexture} roughness={0.36} metalness={0.55} />
          </mesh>
          {/* nickel heatpipes emerging at each side */}
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.8, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.035, 0.035, 1.46, 10]} />
              <meshStandardMaterial color={STEEL} metalness={1} roughness={0.3} />
            </mesh>
          ))}

          {/* fan support struts */}
          {[0, 1, 2, 3].map((index) => (
            <mesh
              key={index}
              position={[0, 0.54, 0]}
              rotation={[0, Math.PI / 4 + (index * Math.PI) / 2, 0]}
            >
              <boxGeometry args={[0.94, 0.035, 0.05]} />
              <meshStandardMaterial color="#191c24" metalness={0.6} roughness={0.45} />
            </mesh>
          ))}

          {/* fan shroud ring */}
          <mesh position={[0, 0.63, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.46, 0.055, 12, 44]} />
            <meshStandardMaterial color="#1b1f28" metalness={0.82} roughness={0.36} />
          </mesh>

          {/* spinning fan */}
          <group ref={spinRef} position={[0, 0.63, 0]}>
            <mesh castShadow position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.17, 0.17, 0.11, 24]} />
              <meshStandardMaterial color="#14161b" metalness={0.65} roughness={0.42} />
            </mesh>
            {Array.from({ length: 9 }, (_, index) => (
              <group key={index} rotation={[0, (index * Math.PI * 2) / 9, 0]}>
                <mesh position={[0.29, 0.02, 0.02]} rotation={[0.42, 0, 0.14]} castShadow>
                  <boxGeometry args={[0.31, 0.02, 0.115]} />
                  <meshStandardMaterial color="#2b2f38" metalness={0.5} roughness={0.42} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, 0.078, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.2, 32]} />
              <meshBasicMaterial map={fanTexture} transparent />
            </mesh>
          </group>

          {/* spring-loaded mounting screws */}
          {[-0.64, 0.64].map((x) =>
            [-0.64, 0.64].map((z) => (
              <group key={`${x}-${z}`} position={[x, 0.41, z]}>
                <mesh>
                  <cylinderGeometry args={[0.07, 0.07, 0.05, 14]} />
                  <meshStandardMaterial color={STEEL} metalness={1} roughness={0.32} />
                </mesh>
                <mesh position={[0, 0.028, 0]}>
                  <boxGeometry args={[0.08, 0.012, 0.022]} />
                  <meshStandardMaterial color="#3a3f4a" metalness={0.6} roughness={0.45} />
                </mesh>
              </group>
            )),
          )}
        </group>
      </Selectable>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Rear I/O                                                                  */
/* -------------------------------------------------------------------------- */

const IO_PORTS = {
  usbA: [-1.68, -1.14],
  usbC: -0.68,
  rj45: -0.12,
  hdmi: 0.42,
  audio: [
    { z: 0.98, color: "#59d98c" },
    { z: 1.32, color: "#ff7eb6" },
    { z: 1.66, color: "#5c8dff" },
  ],
};

function UsbAStack({ z }: { z: number }) {
  return (
    <group position={[0, 0, z]}>
      <RoundedBox args={[0.48, 0.44, 0.5]} radius={0.045} smoothness={2} position={[0, 0.52, 0]} castShadow>
        <meshStandardMaterial color={STEEL_DARK} metalness={0.92} roughness={0.34} />
      </RoundedBox>
      <mesh position={[0, 0.742, 0]}>
        <boxGeometry args={[0.34, 0.014, 0.3]} />
        <meshStandardMaterial color="#05070a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.752, 0.05]}>
        <boxGeometry args={[0.24, 0.022, 0.085]} />
        <meshStandardMaterial color="#2f67d8" roughness={0.42} metalness={0.2} />
      </mesh>
      {[-0.09, -0.03, 0.03, 0.09].map((x) => (
        <mesh key={x} position={[x, 0.755, -0.09]}>
          <boxGeometry args={[0.028, 0.018, 0.075]} />
          <meshStandardMaterial color={GOLD} metalness={1} roughness={0.32} />
        </mesh>
      ))}
      <mesh position={[0, 0.52, 0.252]}>
        <boxGeometry args={[0.34, 0.03, 0.012]} />
        <meshStandardMaterial color="#2f67d8" roughness={0.42} metalness={0.2} />
      </mesh>
    </group>
  );
}

function Rj45Jack() {
  return (
    <group>
      <RoundedBox args={[0.5, 0.52, 0.62]} radius={0.045} smoothness={2} position={[0, 0.55, 0]} castShadow>
        <meshStandardMaterial color={STEEL_DARK} metalness={0.92} roughness={0.34} />
      </RoundedBox>
      <mesh position={[0, 0.812, 0]}>
        <boxGeometry args={[0.36, 0.016, 0.42]} />
        <meshStandardMaterial color="#05070a" roughness={0.9} />
      </mesh>
      {Array.from({ length: 8 }, (_, index) => (
        <mesh key={index} position={[(index - 3.5) * 0.042, 0.822, 0.06]}>
          <boxGeometry args={[0.024, 0.014, 0.12]} />
          <meshStandardMaterial color={GOLD} metalness={1} roughness={0.3} />
        </mesh>
      ))}
      {[-0.15, 0.15].map((x, index) => (
        <mesh key={x} position={[x, 0.815, -0.24]}>
          <boxGeometry args={[0.045, 0.014, 0.07]} />
          <meshStandardMaterial
            color={index === 0 ? "#59d98c" : "#f2a53c"}
            emissive={index === 0 ? "#59d98c" : "#f2a53c"}
            emissiveIntensity={0.5}
            roughness={0.4}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.56, 0.312]}>
        <boxGeometry args={[0.3, 0.1, 0.012]} />
        <meshStandardMaterial color="#1a1d25" roughness={0.6} />
      </mesh>
    </group>
  );
}

export function IoModel({
  active,
  hovered,
  running,
  exploded,
  reducedMotion,
  onSelect,
  onHover,
}: PartRuntimeProps) {
  const liftRef = useLift(exploded ? 0.85 : 0, hovered, reducedMotion);
  const glow = useGlow(active, hovered, running, reducedMotion, "#5c8dff", {
    base: 0.55,
    active: 2.2,
    running: 3.6,
  });

  return (
    <group position={[-6.58, 0, -1.9]}>
      <Selectable id="io" onSelect={onSelect} onHover={onHover}>
        <group ref={liftRef}>
          {/* I/O shield spine */}
          <RoundedBox
            args={[0.56, 0.3, 3.92]}
            radius={0.06}
            smoothness={2}
            position={[0, 0.15, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color="#232732" metalness={0.82} roughness={0.42} />
          </RoundedBox>

          {IO_PORTS.usbA.map((z) => (
            <UsbAStack key={z} z={z} />
          ))}

          {/* USB-C */}
          <group position={[0, 0, IO_PORTS.usbC]}>
            <RoundedBox args={[0.46, 0.36, 0.38]} radius={0.045} smoothness={2} position={[0, 0.5, 0]} castShadow>
              <meshStandardMaterial color={STEEL_DARK} metalness={0.92} roughness={0.34} />
            </RoundedBox>
            <mesh position={[0, 0.684, 0]}>
              <boxGeometry args={[0.3, 0.014, 0.12]} />
              <meshStandardMaterial color="#05070a" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.694, 0]}>
              <boxGeometry args={[0.2, 0.02, 0.036]} />
              <meshStandardMaterial color={STEEL} metalness={1} roughness={0.3} />
            </mesh>
            {[-0.06, 0, 0.06].map((x) => (
              <mesh key={x} position={[x, 0.702, 0]}>
                <boxGeometry args={[0.022, 0.012, 0.026]} />
                <meshStandardMaterial color={GOLD} metalness={1} roughness={0.32} />
              </mesh>
            ))}
          </group>

          {/* RJ45 */}
          <group position={[0, 0, IO_PORTS.rj45]}>
            <Rj45Jack />
          </group>

          {/* HDMI */}
          <group position={[0, 0, IO_PORTS.hdmi]}>
            <RoundedBox args={[0.48, 0.4, 0.52]} radius={0.045} smoothness={2} position={[0, 0.5, 0]} castShadow>
              <meshStandardMaterial color={STEEL_DARK} metalness={0.92} roughness={0.34} />
            </RoundedBox>
            <mesh position={[0, 0.704, 0]}>
              <boxGeometry args={[0.34, 0.014, 0.18]} />
              <meshStandardMaterial color="#05070a" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.716, 0]}>
              <boxGeometry args={[0.22, 0.02, 0.06]} />
              <meshStandardMaterial color={STEEL} metalness={1} roughness={0.3} />
            </mesh>
            {[-0.08, -0.04, 0, 0.04, 0.08].map((x) => (
              <mesh key={x} position={[x, 0.726, -0.02]}>
                <boxGeometry args={[0.022, 0.014, 0.04]} />
                <meshStandardMaterial color={GOLD} metalness={1} roughness={0.32} />
              </mesh>
            ))}
            <mesh position={[0, 0.5, 0.262]}>
              <boxGeometry args={[0.34, 0.03, 0.012]} />
              <meshStandardMaterial color="#2c313c" roughness={0.5} metalness={0.4} />
            </mesh>
          </group>

          {/* colour-coded audio jacks */}
          {IO_PORTS.audio.map(({ z, color }) => (
            <group key={z} position={[0, 0, z]}>
              <RoundedBox args={[0.36, 0.4, 0.32]} radius={0.04} smoothness={2} position={[0, 0.5, 0]} castShadow>
                <meshStandardMaterial color="#1a1d25" metalness={0.72} roughness={0.4} />
              </RoundedBox>
              <mesh position={[0, 0.706, 0]} castShadow>
                <cylinderGeometry args={[0.15, 0.15, 0.035, 22]} />
                <meshStandardMaterial color={color} roughness={0.42} metalness={0.2} />
              </mesh>
              <mesh position={[0, 0.726, 0]}>
                <cylinderGeometry args={[0.09, 0.09, 0.02, 20]} />
                <meshStandardMaterial color="#05070a" roughness={0.92} />
              </mesh>
              <mesh position={[0, 0.738, 0]}>
                <cylinderGeometry args={[0.032, 0.032, 0.014, 12]} />
                <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.35} />
              </mesh>
            </group>
          ))}

          {/* Wi-Fi antenna connectors */}
          {[1.38, 1.74].map((z) => (
            <group key={z} position={[1.35, 0, z]}>
              <mesh position={[0, 0.12, 0]} castShadow>
                <cylinderGeometry args={[0.115, 0.115, 0.24, 6]} />
                <meshStandardMaterial color={GOLD_DEEP} metalness={1} roughness={0.32} />
              </mesh>
              <mesh position={[0, 0.245, 0]}>
                <cylinderGeometry args={[0.06, 0.06, 0.04, 14]} />
                <meshStandardMaterial color="#f4efe2" roughness={0.5} />
              </mesh>
            </group>
          ))}

          {/* BIOS flashback button and status LED */}
          <group position={[1.42, 0, 0.5]}>
            <mesh position={[0, 0.06, 0]} castShadow>
              <cylinderGeometry args={[0.13, 0.14, 0.12, 16]} />
              <meshStandardMaterial color={STEEL_DARK} metalness={0.95} roughness={0.34} />
            </mesh>
            <mesh position={[0, 0.124, 0]}>
              <cylinderGeometry args={[0.065, 0.065, 0.015, 14]} />
              <meshStandardMaterial color="#2c313c" metalness={0.5} roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.126, 0.045]} material={glow}>
              <boxGeometry args={[0.03, 0.012, 0.03]} />
            </mesh>
          </group>

          {/* I/O controller chip on the board */}
          <group position={[1.5, 0, 2.15]}>
            <RoundedBox args={[0.72, 0.085, 0.72]} radius={0.03} smoothness={2} position={[0, 0.045, 0]} castShadow>
              <meshStandardMaterial color="#121b2b" roughness={0.5} metalness={0.3} />
            </RoundedBox>
            <RoundedBox args={[0.46, 0.05, 0.46]} radius={0.018} smoothness={2} position={[0, 0.112, 0]} castShadow>
              <meshStandardMaterial color="#c9c4b6" metalness={0.95} roughness={0.32} />
            </RoundedBox>
            <mesh position={[0.14, 0.14, 0.14]} material={glow}>
              <boxGeometry args={[0.065, 0.016, 0.065]} />
            </mesh>
            <mesh position={[-0.02, 0.141, 0]}>
              <boxGeometry args={[0.2, 0.006, 0.04]} />
              <meshStandardMaterial color="#5d5a52" roughness={0.55} />
            </mesh>
          </group>
        </group>
      </Selectable>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Power delivery (VRM)                                                      */
/* -------------------------------------------------------------------------- */

const INDUCTOR_X = [-5.5, -4.87, -4.24, -3.61, -2.98, -2.35, -1.72, -1.09];
const LARGE_CAP_X = [-5.3, -4.68, -4.06, -3.44, -2.82];

export function VrmModel({
  active,
  hovered,
  running,
  exploded,
  reducedMotion,
  onSelect,
  onHover,
}: PartRuntimeProps) {
  const heatsinkRef = useLift(exploded ? 0.95 : 0, hovered, reducedMotion);
  const inductorRef = useLift(exploded ? 0.5 : 0, hovered, reducedMotion, 0.035);
  const capRef = useLift(exploded ? 0.5 : 0, hovered, reducedMotion, 0.035);
  const glow = useGlow(active, hovered, running, reducedMotion, "#f2c94c", {
    base: 0.4,
    active: 2.3,
    running: 3.8,
  });

  const finTransforms = useMemo<InstanceTransform[]>(
    () =>
      Array.from({ length: 22 }, (_, index) => ({
        position: [-5.76 + index * (4.82 / 21), 0.53, -4.3] as [number, number, number],
      })),
    [],
  );
  const drmosBody = useMemo<InstanceTransform[]>(
    () => INDUCTOR_X.map((x) => ({ position: [x, 0.045, -3.74] as [number, number, number] })),
    [],
  );
  const drmosLid = useMemo<InstanceTransform[]>(
    () =>
      INDUCTOR_X.map((x) => ({
        position: [x, 0.092, -3.74] as [number, number, number],
      })),
    [],
  );

  return (
    <Selectable id="power" onSelect={onSelect} onHover={onHover}>
      {/* VRM heatsink */}
      <group ref={heatsinkRef}>
        <RoundedBox
          args={[5.02, 0.16, 0.92]}
          radius={0.04}
          smoothness={2}
          position={[-3.35, 0.2, -4.3]}
          castShadow
        >
          <meshStandardMaterial color={DARK_METAL} metalness={0.85} roughness={0.38} />
        </RoundedBox>
        <Instances
          transforms={finTransforms}
          size={[0.06, 0.48, 0.84]}
          color="#2b2f39"
          metalness={0.86}
          roughness={0.32}
          castShadow
        />
        {/* heatpipes */}
        {[-0.24, 0.24].map((dz) => (
          <mesh key={dz} position={[-3.35, 0.79, -4.3 + dz]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 4.72, 14]} />
            <meshStandardMaterial color="#d9b24a" metalness={0.95} roughness={0.3} />
          </mesh>
        ))}
        {/* spring screws */}
        {[-5.62, -1.08].map((x) =>
          [-0.36, 0.36].map((dz) => (
            <group key={`${x}-${dz}`} position={[x, 0.31, -4.3 + dz]}>
              <mesh>
                <cylinderGeometry args={[0.07, 0.07, 0.07, 12]} />
                <meshStandardMaterial color={STEEL} metalness={1} roughness={0.32} />
              </mesh>
              <mesh position={[0, 0.04, 0]}>
                <boxGeometry args={[0.08, 0.012, 0.02]} />
                <meshStandardMaterial color="#3a3f4a" metalness={0.6} roughness={0.45} />
              </mesh>
            </group>
          )),
        )}
      </group>

      {/* DrMOS power stages tucked under the heatsink edge */}
      <Instances transforms={drmosBody} size={[0.3, 0.08, 0.26]} color="#14171e" metalness={0.4} roughness={0.5} />
      <Instances transforms={drmosLid} size={[0.16, 0.02, 0.14]} color="#b7b2a4" metalness={0.95} roughness={0.34} />

      {/* inductors */}
      <group ref={inductorRef}>
        {INDUCTOR_X.map((x) => (
          <group key={x} position={[x, 0, -3.42]}>
            <RoundedBox args={[0.46, 0.38, 0.46]} radius={0.07} smoothness={2} position={[0, 0.21, 0]} castShadow>
              <meshStandardMaterial color="#2b2e37" metalness={0.45} roughness={0.5} />
            </RoundedBox>
            {/* copper winding peeking out at the base */}
            <mesh position={[0, 0.055, 0]}>
              <boxGeometry args={[0.468, 0.09, 0.468]} />
              <meshStandardMaterial color="#b27a3c" metalness={0.85} roughness={0.38} />
            </mesh>
            <RoundedBox args={[0.34, 0.05, 0.34]} radius={0.018} smoothness={2} position={[0, 0.42, 0]} castShadow>
              <meshStandardMaterial color="#434752" metalness={0.7} roughness={0.35} />
            </RoundedBox>
            <mesh position={[0, 0.448, 0]}>
              <boxGeometry args={[0.18, 0.008, 0.05]} />
              <meshStandardMaterial color="#c9c4b6" roughness={0.5} metalness={0.4} />
            </mesh>
          </group>
        ))}
      </group>

      {/* capacitors */}
      <group ref={capRef}>
        {INDUCTOR_X.map((x) => (
          <Capacitor key={x} position={[x, 0, -2.88]} radius={0.112} height={0.4} stripe="#5c8dff" />
        ))}
        {LARGE_CAP_X.map((x) => (
          <Capacitor key={x} position={[x, 0, -2.38]} radius={0.16} height={0.5} stripe="#e2c05a" />
        ))}
      </group>

      {/* power-rail light line between inductors and capacitors */}
      <mesh position={[-3.3, 0.02, -3.14]} material={glow}>
        <boxGeometry args={[4.7, 0.022, 0.04]} />
      </mesh>
    </Selectable>
  );
}

"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Capacitor, Selectable, useGlow, useLift, type PartRuntimeProps } from "./atoms";
import {
  createChipBadgeTexture,
  createFanHubTexture,
  createIhsTexture,
  createRamBadgeTexture,
  createSsdLabelTexture,
} from "./pcb-textures";

const GOLD = "#d8a560";
const GOLD_DEEP = "#c8965a";
const STEEL = "#bac0c5";
const STEEL_DARK = "#8e9599";
const DARK_METAL = "#222726";
const BLACK_PLASTIC = "#141817";

/* -------------------------------------------------------------------------- */
/*  Processor                                                                 */
/* -------------------------------------------------------------------------- */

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

  return (
    <group position={[-2.2, 0, -0.4]}>
      <Selectable id="cpu" onSelect={onSelect} onHover={onHover}>
        {/* socket base */}
        <RoundedBox
          args={[2.36, 0.12, 2.36]}
          radius={0.06}
          smoothness={2}
          position={[0, 0.06, 0]}
          receiveShadow
          castShadow
        >
          <meshStandardMaterial color="#0f1312" roughness={0.48} metalness={0.5} />
        </RoundedBox>

        {/* warm light seam inside the socket frame */}
        {[-0.86, 0.86].map((offset) => (
          <group key={offset}>
            <mesh position={[0, 0.125, offset]} material={glow}>
              <boxGeometry args={[1.72, 0.022, 0.035]} />
            </mesh>
            <mesh position={[offset, 0.125, 0]} material={glow}>
              <boxGeometry args={[0.035, 0.022, 1.72]} />
            </mesh>
          </group>
        ))}

        {/* retention frame */}
        {[-0.98, 0.98].map((offset) => (
          <group key={offset}>
            <RoundedBox
              args={[2.1, 0.085, 0.12]}
              radius={0.03}
              smoothness={2}
              position={[0, 0.19, offset]}
              castShadow
            >
              <meshStandardMaterial color={STEEL} metalness={1} roughness={0.3} />
            </RoundedBox>
            <RoundedBox
              args={[0.12, 0.085, 1.9]}
              radius={0.03}
              smoothness={2}
              position={[offset, 0.19, 0]}
              castShadow
            >
              <meshStandardMaterial color={STEEL} metalness={1} roughness={0.3} />
            </RoundedBox>
          </group>
        ))}
        {[-1, 1].map((sx) =>
          [-1, 1].map((sz) => (
            <RoundedBox
              key={`${sx}-${sz}`}
              args={[0.24, 0.11, 0.24]}
              radius={0.04}
              smoothness={2}
              position={[sx * 0.98, 0.2, sz * 0.98]}
              castShadow
            >
              <meshStandardMaterial color={STEEL_DARK} metalness={0.95} roughness={0.36} />
            </RoundedBox>
          )),
        )}

        {/* retention lever */}
        <mesh position={[-1.11, 0.21, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.035, 0.035, 1.95, 10]} />
          <meshStandardMaterial color={STEEL} metalness={1} roughness={0.3} />
        </mesh>
        <mesh position={[-0.98, 0.27, 0.99]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.035, 0.035, 0.44, 10]} />
          <meshStandardMaterial color={STEEL} metalness={1} roughness={0.3} />
        </mesh>

        {/* lifted processor package */}
        <group ref={liftRef}>
          <RoundedBox
            args={[1.56, 0.07, 1.56]}
            radius={0.035}
            smoothness={2}
            position={[0, 0.225, 0]}
            castShadow
          >
            <meshStandardMaterial color="#0d3526" roughness={0.5} metalness={0.28} />
          </RoundedBox>

          {/* substrate SMD capacitors */}
          {[-0.55, -0.3, -0.05, 0.2, 0.45].map((x) =>
            [-0.68, 0.68].map((z) => (
              <mesh key={`${x}-${z}`} position={[x, 0.285, z]} castShadow>
                <boxGeometry args={[0.1, 0.045, 0.055]} />
                <meshStandardMaterial color="#b39a7b" roughness={0.6} metalness={0.2} />
              </mesh>
            )),
          )}

          {/* pin-1 marker */}
          <mesh position={[-0.65, 0.263, 0.65]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.04, 3]} />
            <meshStandardMaterial color={GOLD} metalness={1} roughness={0.3} />
          </mesh>

          {/* integrated heat spreader */}
          <RoundedBox
            args={[1.14, 0.15, 1.14]}
            radius={0.07}
            smoothness={4}
            position={[0, 0.337, 0]}
            castShadow
          >
            <meshStandardMaterial color="#c6cacd" metalness={1} roughness={0.27} />
          </RoundedBox>
          <mesh position={[0, 0.414, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.98, 0.98]} />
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
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, 0.82, 0]} castShadow>
        <boxGeometry args={[0.05, 1.26, 3.74]} />
        <meshStandardMaterial color="#0c2119" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[0.064, 0.2, 3.62]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.28} />
      </mesh>
      {[-1, 1].map((side) => (
        <RoundedBox
          key={side}
          args={[0.115, 0.96, 3.56]}
          radius={0.035}
          smoothness={2}
          position={[side * 0.085, 1.02, 0]}
          castShadow
        >
          <meshStandardMaterial color="#1e2528" metalness={0.88} roughness={0.34} />
        </RoundedBox>
      ))}
      <RoundedBox args={[0.26, 0.07, 3.52]} radius={0.03} smoothness={2} position={[0, 1.52, 0]} castShadow>
        <meshStandardMaterial color="#c67a44" metalness={0.95} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 1.575, 0]} material={glow}>
        <boxGeometry args={[0.15, 0.035, 3.3]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.147, 1.0, 0]}
          rotation={[0, (side * Math.PI) / 2, 0]}
        >
          <planeGeometry args={[0.84, 0.42]} />
          <meshStandardMaterial map={badge} roughness={0.36} metalness={0.55} />
        </mesh>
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
  const glow = useGlow(active, hovered, running, reducedMotion, "#ffb35e", {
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
              <RoundedBox
                args={[0.26, 0.17, 4.05]}
                radius={0.045}
                smoothness={2}
                position={[0, 0.085, 0]}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial
                  color={populated ? "#1b201f" : "#171b1a"}
                  roughness={0.5}
                  metalness={0.35}
                />
              </RoundedBox>
              <mesh position={[0, 0.174, 0]}>
                <boxGeometry args={[0.075, 0.012, 3.84]} />
                <meshStandardMaterial color="#050706" roughness={0.9} />
              </mesh>
              {[-1, 1].map((end) => (
                <RoundedBox
                  key={end}
                  args={[0.3, 0.24, 0.22]}
                  radius={0.05}
                  smoothness={2}
                  position={[0, 0.12, end * 2.14]}
                  castShadow
                >
                  <meshStandardMaterial
                    color={populated ? "#3a4140" : "#2b3130"}
                    roughness={0.5}
                    metalness={0.35}
                  />
                </RoundedBox>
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
  const glow = useGlow(active, hovered, running, reducedMotion, "#ffb35e", {
    base: 0.7,
    active: 2.4,
    running: 4,
  });
  const labelTexture = useMemo(() => createSsdLabelTexture(), []);
  useEffect(() => () => labelTexture.dispose(), [labelTexture]);

  return (
    <group position={[-2.0, 0, 2.2]}>
      <Selectable id="storage" onSelect={onSelect} onHover={onHover}>
        {/* M.2 socket */}
        <RoundedBox args={[0.2, 0.17, 0.92]} radius={0.04} smoothness={2} position={[-1.33, 0.085, 0]} castShadow>
          <meshStandardMaterial color={BLACK_PLASTIC} roughness={0.52} metalness={0.3} />
        </RoundedBox>
        <mesh position={[-1.225, 0.1, 0]}>
          <boxGeometry args={[0.04, 0.05, 0.74]} />
          <meshStandardMaterial color={GOLD} metalness={1} roughness={0.3} />
        </mesh>
        <mesh position={[1.25, 0.06, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.12, 14]} />
          <meshStandardMaterial color={GOLD_DEEP} metalness={1} roughness={0.35} />
        </mesh>

        {/* empty second M.2 slot */}
        <RoundedBox
          args={[0.2, 0.15, 0.9]}
          radius={0.04}
          smoothness={2}
          position={[-1.33, 0.075, 1.05]}
          castShadow
        >
          <meshStandardMaterial color={BLACK_PLASTIC} roughness={0.52} metalness={0.3} />
        </RoundedBox>
        <mesh position={[-0.05, 0.028, 1.05]}>
          <boxGeometry args={[2.36, 0.035, 0.12]} />
          <meshStandardMaterial color="#131716" roughness={0.55} metalness={0.3} />
        </mesh>
        <mesh position={[1.25, 0.06, 1.05]}>
          <cylinderGeometry args={[0.06, 0.06, 0.12, 14]} />
          <meshStandardMaterial color={GOLD_DEEP} metalness={1} roughness={0.35} />
        </mesh>

        {/* drive, lifted in exploded view */}
        <group ref={liftRef}>
          <RoundedBox
            args={[2.6, 0.05, 0.82]}
            radius={0.02}
            smoothness={2}
            position={[0, 0.115, 0]}
            castShadow
          >
            <meshStandardMaterial color="#0b1e16" roughness={0.5} metalness={0.3} />
          </RoundedBox>
          <mesh position={[-1.2, 0.115, 0]}>
            <boxGeometry args={[0.2, 0.056, 0.72]} />
            <meshStandardMaterial color={GOLD} metalness={1} roughness={0.28} />
          </mesh>

          {/* controller + NAND packages */}
          <RoundedBox
            args={[0.4, 0.075, 0.4]}
            radius={0.02}
            smoothness={2}
            position={[-0.95, 0.175, 0]}
            castShadow
          >
            <meshStandardMaterial color="#191d1e" roughness={0.42} metalness={0.45} />
          </RoundedBox>
          <mesh position={[-0.95, 0.222, 0]}>
            <boxGeometry args={[0.24, 0.02, 0.24]} />
            <meshStandardMaterial color={STEEL} metalness={0.95} roughness={0.32} />
          </mesh>
          {[-0.19, 0.19].map((z) => (
            <group key={z} position={[-0.47, 0.165, z]}>
              <RoundedBox args={[0.38, 0.06, 0.3]} radius={0.02} smoothness={2} castShadow>
                <meshStandardMaterial color="#222728" roughness={0.45} metalness={0.35} />
              </RoundedBox>
              <mesh position={[0, 0.036, 0]}>
                <boxGeometry args={[0.08, 0.008, 0.08]} />
                <meshStandardMaterial color="#c98a55" metalness={0.8} roughness={0.35} />
              </mesh>
            </group>
          ))}
          <mesh position={[-0.1, 0.148, 0.27]} castShadow>
            <boxGeometry args={[0.08, 0.03, 0.045]} />
            <meshStandardMaterial color="#b39a7b" roughness={0.6} />
          </mesh>
          <mesh position={[0.02, 0.148, -0.27]} castShadow>
            <boxGeometry args={[0.08, 0.03, 0.045]} />
            <meshStandardMaterial color="#b39a7b" roughness={0.6} />
          </mesh>

          {/* copper heat spreader with printed label */}
          <RoundedBox
            args={[1.04, 0.09, 0.78]}
            radius={0.04}
            smoothness={2}
            position={[0.66, 0.18, 0]}
            castShadow
          >
            <meshStandardMaterial color="#bb7542" metalness={0.92} roughness={0.3} />
          </RoundedBox>
          <mesh position={[0.66, 0.2285, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.98, 0.6]} />
            <meshStandardMaterial map={labelTexture} roughness={0.46} metalness={0.2} />
          </mesh>

          {/* activity LED */}
          <mesh position={[1.2, 0.147, 0.28]} material={glow}>
            <boxGeometry args={[0.07, 0.025, 0.05]} />
          </mesh>

          {/* retention screw */}
          <mesh position={[1.25, 0.16, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.045, 14]} />
            <meshStandardMaterial color={STEEL} metalness={1} roughness={0.3} />
          </mesh>
          <mesh position={[1.25, 0.186, 0]}>
            <boxGeometry args={[0.09, 0.012, 0.022]} />
            <meshStandardMaterial color="#3a4043" metalness={0.6} roughness={0.45} />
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
  const glow = useGlow(active, hovered, running, reducedMotion, "#ffb35e");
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
  useFrame((_, delta) => {
    const target = reducedMotion ? 0 : running ? 22 : 1.6;
    speedRef.current = THREE.MathUtils.damp(speedRef.current, target, 3, delta);
    if (spinRef.current) spinRef.current.rotation.y += speedRef.current * delta;
  });

  const finPositions = [-0.48, -0.32, -0.16, 0, 0.16, 0.32, 0.48];

  return (
    <group position={[5.65, 0, 2.75]}>
      <Selectable id="fabric" onSelect={onSelect} onHover={onHover}>
        <RoundedBox args={[1.24, 0.08, 1.24]} radius={0.03} smoothness={2} position={[0, 0.04, 0]} castShadow>
          <meshStandardMaterial color="#0e2a20" roughness={0.5} metalness={0.28} />
        </RoundedBox>
        {[-0.8, 0.8].map((offset) => (
          <group key={offset}>
            <mesh position={[0, 0.1, offset]} material={glow}>
              <boxGeometry args={[1.66, 0.035, 0.05]} />
            </mesh>
            <mesh position={[offset, 0.1, 0]} material={glow}>
              <boxGeometry args={[0.05, 0.035, 1.66]} />
            </mesh>
          </group>
        ))}

        <group ref={liftRef}>
          <RoundedBox
            args={[1.5, 0.22, 1.5]}
            radius={0.05}
            smoothness={2}
            position={[0, 0.24, 0]}
            castShadow
          >
            <meshStandardMaterial color={DARK_METAL} metalness={0.85} roughness={0.38} />
          </RoundedBox>
          {finPositions.map((x) => (
            <mesh key={x} position={[x, 0.47, 0]} castShadow>
              <boxGeometry args={[0.065, 0.24, 1.3]} />
              <meshStandardMaterial color="#2c3231" metalness={0.85} roughness={0.34} />
            </mesh>
          ))}

          {/* nameplate on the cooler's front face */}
          <mesh position={[0, 0.24, 0.757]}>
            <planeGeometry args={[0.9, 0.225]} />
            <meshStandardMaterial map={badgeTexture} roughness={0.36} metalness={0.55} />
          </mesh>

          {/* fan support struts */}
          <mesh position={[0, 0.62, 0]} rotation={[0, Math.PI / 4, 0]}>
            <boxGeometry args={[1.56, 0.05, 0.07]} />
            <meshStandardMaterial color="#191e1d" metalness={0.6} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.62, 0]} rotation={[0, -Math.PI / 4, 0]}>
            <boxGeometry args={[1.56, 0.05, 0.07]} />
            <meshStandardMaterial color="#191e1d" metalness={0.6} roughness={0.45} />
          </mesh>

          {/* fan shroud ring */}
          <mesh position={[0, 0.67, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.56, 0.075, 12, 44]} />
            <meshStandardMaterial color="#1a1f1e" metalness={0.7} roughness={0.4} />
          </mesh>

          {/* spinning fan */}
          <group ref={spinRef} position={[0, 0.67, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.2, 0.2, 0.14, 24]} />
              <meshStandardMaterial color="#141817" metalness={0.65} roughness={0.42} />
            </mesh>
            {Array.from({ length: 7 }, (_, index) => (
              <group key={index} rotation={[0, (index * Math.PI * 2) / 7, 0]}>
                <mesh position={[0.35, 0.02, 0]} rotation={[0.48, 0, 0.14]} castShadow>
                  <boxGeometry args={[0.3, 0.022, 0.135]} />
                  <meshStandardMaterial color="#2b3130" metalness={0.5} roughness={0.42} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.2, 32]} />
              <meshBasicMaterial map={fanTexture} transparent />
            </mesh>
          </group>
        </group>
      </Selectable>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Rear I/O                                                                  */
/* -------------------------------------------------------------------------- */

const IO_PORTS = {
  usbA: [-1.65, -1.08],
  usbC: -0.52,
  rj45: 0.12,
  hdmi: 0.74,
  audio: [
    { z: 1.35, color: "#7fc76d" },
    { z: 1.72, color: "#e58aa0" },
  ],
};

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
  const glow = useGlow(active, hovered, running, reducedMotion, "#ffb35e", {
    base: 0.55,
    active: 2.2,
    running: 3.6,
  });

  return (
    <group position={[-6.58, 0, -1.9]}>
      <Selectable id="io" onSelect={onSelect} onHover={onHover}>
        <group ref={liftRef}>
          <RoundedBox
            args={[0.56, 0.3, 3.9]}
            radius={0.06}
            smoothness={2}
            position={[0, 0.15, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color="#24292b" metalness={0.82} roughness={0.42} />
          </RoundedBox>

          {/* USB-A ×2 */}
          {IO_PORTS.usbA.map((z) => (
            <group key={z} position={[0, 0, z]}>
              <RoundedBox args={[0.48, 0.42, 0.5]} radius={0.045} smoothness={2} position={[0, 0.51, 0]} castShadow>
                <meshStandardMaterial color={STEEL_DARK} metalness={0.92} roughness={0.34} />
              </RoundedBox>
              <mesh position={[0, 0.724, 0]}>
                <boxGeometry args={[0.34, 0.02, 0.3]} />
                <meshStandardMaterial color="#090b0b" roughness={0.85} />
              </mesh>
              <mesh position={[-0.04, 0.74, 0]}>
                <boxGeometry args={[0.17, 0.03, 0.1]} />
                <meshStandardMaterial color="#3c7ddd" roughness={0.42} metalness={0.2} />
              </mesh>
            </group>
          ))}

          {/* USB-C */}
          <group position={[0, 0, IO_PORTS.usbC]}>
            <RoundedBox args={[0.48, 0.34, 0.36]} radius={0.045} smoothness={2} position={[0, 0.47, 0]} castShadow>
              <meshStandardMaterial color={STEEL_DARK} metalness={0.92} roughness={0.34} />
            </RoundedBox>
            <mesh position={[0, 0.644, 0]}>
              <boxGeometry args={[0.32, 0.02, 0.11]} />
              <meshStandardMaterial color="#090b0b" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.66, 0]}>
              <boxGeometry args={[0.22, 0.028, 0.036]} />
              <meshStandardMaterial color={STEEL} metalness={1} roughness={0.3} />
            </mesh>
          </group>

          {/* RJ45 network jack */}
          <group position={[0, 0, IO_PORTS.rj45]}>
            <RoundedBox args={[0.5, 0.46, 0.58]} radius={0.045} smoothness={2} position={[0, 0.53, 0]} castShadow>
              <meshStandardMaterial color={STEEL_DARK} metalness={0.92} roughness={0.34} />
            </RoundedBox>
            <mesh position={[0, 0.764, 0]}>
              <boxGeometry args={[0.34, 0.02, 0.38]} />
              <meshStandardMaterial color="#090b0b" roughness={0.85} />
            </mesh>
            {[0, 1, 2, 3].map((index) => (
              <mesh key={index} position={[0.05, 0.781, -0.09 + index * 0.06]}>
                <boxGeometry args={[0.13, 0.02, 0.028]} />
                <meshStandardMaterial color={GOLD} metalness={1} roughness={0.3} />
              </mesh>
            ))}
          </group>

          {/* HDMI */}
          <group position={[0, 0, IO_PORTS.hdmi]}>
            <RoundedBox args={[0.48, 0.36, 0.5]} radius={0.045} smoothness={2} position={[0, 0.48, 0]} castShadow>
              <meshStandardMaterial color={STEEL_DARK} metalness={0.92} roughness={0.34} />
            </RoundedBox>
            <mesh position={[0, 0.664, 0]}>
              <boxGeometry args={[0.32, 0.02, 0.17]} />
              <meshStandardMaterial color="#090b0b" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.68, 0]}>
              <boxGeometry args={[0.2, 0.02, 0.055]} />
              <meshStandardMaterial color={STEEL} metalness={1} roughness={0.3} />
            </mesh>
          </group>

          {/* audio jacks */}
          {IO_PORTS.audio.map(({ z, color }) => (
            <group key={z} position={[0, 0, z]}>
              <mesh position={[0, 0.4, 0]} castShadow>
                <cylinderGeometry args={[0.155, 0.155, 0.2, 22]} />
                <meshStandardMaterial color="#1a1e1e" metalness={0.7} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.515, 0]}>
                <cylinderGeometry args={[0.145, 0.145, 0.045, 22]} />
                <meshStandardMaterial color={color} roughness={0.42} metalness={0.2} />
              </mesh>
              <mesh position={[0, 0.535, 0]}>
                <cylinderGeometry args={[0.075, 0.075, 0.022, 18]} />
                <meshStandardMaterial color="#070909" roughness={0.9} />
              </mesh>
            </group>
          ))}

          {/* I/O controller chip on the board */}
          <group position={[1.63, 0, 2.75]}>
            <RoundedBox args={[0.7, 0.08, 0.7]} radius={0.03} smoothness={2} position={[0, 0.04, 0]} castShadow>
              <meshStandardMaterial color="#0f2e22" roughness={0.5} metalness={0.28} />
            </RoundedBox>
            <RoundedBox args={[0.46, 0.05, 0.46]} radius={0.03} smoothness={2} position={[0, 0.105, 0]} castShadow>
              <meshStandardMaterial color="#b3b9be" metalness={0.95} roughness={0.32} />
            </RoundedBox>
            <mesh position={[0.17, 0.125, 0.17]} material={glow}>
              <boxGeometry args={[0.07, 0.03, 0.07]} />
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
const LARGE_CAP_X = [-4.9, -4.42, -3.95];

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
  const glow = useGlow(active, hovered, running, reducedMotion, "#c9e36b", {
    base: 0.4,
    active: 2.3,
    running: 3.8,
  });

  const finX = Array.from({ length: 12 }, (_, index) => -5.55 + index * (2.4 / 11));

  return (
    <Selectable id="power" onSelect={onSelect} onHover={onHover}>
      {/* VRM heatsink */}
      <group ref={heatsinkRef}>
        <RoundedBox
          args={[2.6, 0.12, 1.0]}
          radius={0.04}
          smoothness={2}
          position={[-4.35, 0.22, -4.28]}
          castShadow
        >
          <meshStandardMaterial color={DARK_METAL} metalness={0.85} roughness={0.38} />
        </RoundedBox>
        {finX.map((x) => (
          <mesh key={x} position={[x, 0.51, -4.28]} castShadow>
            <boxGeometry args={[0.065, 0.46, 0.88]} />
            <meshStandardMaterial color="#2b3130" metalness={0.85} roughness={0.33} />
          </mesh>
        ))}
        <mesh position={[-4.35, 0.765, -4.28]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 2.5, 14]} />
          <meshStandardMaterial color="#c67a44" metalness={0.95} roughness={0.3} />
        </mesh>
      </group>

      {/* inductors */}
      <group ref={inductorRef}>
        {INDUCTOR_X.map((x) => (
          <group key={x} position={[x, 0, -3.45]}>
            <RoundedBox args={[0.46, 0.36, 0.46]} radius={0.07} smoothness={2} position={[0, 0.18, 0]} castShadow>
              <meshStandardMaterial color="#2b2e2d" metalness={0.45} roughness={0.5} />
            </RoundedBox>
            <RoundedBox args={[0.32, 0.05, 0.32]} radius={0.04} smoothness={2} position={[0, 0.385, 0]} castShadow>
              <meshStandardMaterial color="#434746" metalness={0.7} roughness={0.35} />
            </RoundedBox>
          </group>
        ))}
      </group>

      {/* capacitors */}
      <group ref={capRef}>
        {INDUCTOR_X.map((x) => (
          <Capacitor key={x} position={[x, 0, -2.78]} radius={0.115} height={0.4} />
        ))}
        {LARGE_CAP_X.map((x) => (
          <Capacitor key={x} position={[x, 0, -2.3]} radius={0.16} height={0.5} />
        ))}
      </group>

      {/* power-rail light line between inductors and capacitors */}
      <mesh position={[-3.4, 0.02, -3.06]} material={glow}>
        <boxGeometry args={[4.7, 0.022, 0.045]} />
      </mesh>
    </Selectable>
  );
}

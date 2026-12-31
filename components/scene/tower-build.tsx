"use client";

import { RoundedBox } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { HardwareId } from "@/components/hardware-data";
import { Instances, Selectable, useGlow, type InstanceTransform } from "./atoms";
import { CaseFan } from "./case-fan";
import {
  createBraidedTexture,
  createCoolerBadgeTexture,
  createFanHubTexture,
  createGlassTexture,
  createGpuStripTexture,
  createPsuLabelTexture,
} from "./pcb-textures";

/**
 * Full-build showcase tower. The selectable board assembly is mounted upright
 * inside this case by machine-scene; everything here lives in tower world
 * coordinates so camera presets and effects stay simple.
 */

export const TOWER_BOARD_ORIGIN: [number, number, number] = [-1.0, 17.6, -1.85];
export const TOWER_BOARD_ROTATION: [number, number, number] = [Math.PI / 2, 0, 0];

/** Camera targets in tower world space. Board local (x, y, z) maps to (X + x, Y - z, Z + y). */
export const TOWER_FOCUS_VIEWS: Record<
  HardwareId,
  { target: [number, number, number]; offset: [number, number, number] }
> = {
  cpu: { target: [-3.2, 18.0, 0.45], offset: [1.8, 1.2, 12.4] },
  memory: { target: [1.1, 18.3, -0.2], offset: [1.8, 1.2, 11.0] },
  storage: { target: [-2.9, 14.9, -1.35], offset: [0.7, 1.0, 4.9] },
  fabric: { target: [4.65, 14.85, -1.0], offset: [2.2, 1.5, 9.8] },
  io: { target: [-7.58, 19.5, -1.1], offset: [-2.4, 1.2, 9.8] },
  power: { target: [-4.4, 20.8, -1.0], offset: [-1.1, 1.7, 10.2] },
};

const CASE = {
  left: -10.6,
  right: 11.2,
  bottom: 0,
  top: 29.8,
  back: -2.9,
  glass: 5.0,
};
const CASE_CX = (CASE.left + CASE.right) / 2;
const CASE_W = CASE.right - CASE.left;
const CASE_CZ = 1.1;
const CASE_D = 8.0;

const SHELL = "#15181e";
const SHELL_MID = "#151820";
const METAL_DARK = "#1c2027";
const RUBBER = "#06070a";

/* -------------------------------------------------------------------------- */
/*  Case frame, tray and glass                                                */
/* -------------------------------------------------------------------------- */

function CaseFrame() {
  const feet: [number, number][] = [
    [CASE.left + 1.4, -1.6],
    [CASE.right - 1.4, -1.6],
    [CASE.left + 1.4, 3.5],
    [CASE.right - 1.4, 3.5],
  ];
  const cornerScrews: [number, number][] = [
    [CASE.left + 0.55, 1.0],
    [CASE.right - 0.55, 1.0],
    [CASE.left + 0.55, CASE.top - 1.0],
    [CASE.right - 0.55, CASE.top - 1.0],
  ];
  return (
    <group>
      {feet.map(([x, z]) => (
        <RoundedBox
          key={`${x}-${z}`}
          args={[1.9, 0.34, 1.1]}
          radius={0.09}
          smoothness={2}
          position={[x, -0.09, z]}
          castShadow
        >
          <meshStandardMaterial color="#0a0b0e" roughness={0.92} metalness={0.05} />
        </RoundedBox>
      ))}

      {/* floor and roof */}
      <mesh position={[CASE_CX, 0.17, CASE_CZ]} receiveShadow>
        <boxGeometry args={[CASE_W, 0.34, CASE_D]} />
        <meshStandardMaterial color="#121419" metalness={0.16} roughness={0.76} />
      </mesh>
      <mesh position={[CASE_CX, CASE.top - 0.15, CASE_CZ]} castShadow receiveShadow>
        <boxGeometry args={[CASE_W, 0.3, CASE_D]} />
        <meshStandardMaterial color="#15181e" metalness={0.18} roughness={0.7} />
      </mesh>

      {/* back panel, side walls */}
      <mesh position={[CASE_CX, CASE.top / 2, CASE.back + 0.14]}>
        <boxGeometry args={[CASE_W, CASE.top, 0.28]} />
        <meshStandardMaterial color="#090b0e" metalness={0.35} roughness={0.68} />
      </mesh>
      <mesh position={[CASE.left + 0.15, CASE.top / 2, CASE_CZ]} castShadow>
        <boxGeometry args={[0.3, CASE.top, CASE_D]} />
        <meshStandardMaterial color={SHELL} metalness={0.18} roughness={0.7} />
      </mesh>
      <mesh position={[CASE.right - 0.15, CASE.top / 2, CASE_CZ]} castShadow>
        <boxGeometry args={[0.3, CASE.top, CASE_D]} />
        <meshStandardMaterial color={SHELL} metalness={0.18} roughness={0.7} />
      </mesh>

      {/* motherboard tray */}
      <RoundedBox
        args={[CASE_W - 0.9, 23.9, 0.22]}
        radius={0.06}
        smoothness={2}
        position={[CASE_CX - 0.05, 17.55, -2.44]}
        receiveShadow
      >
        <meshStandardMaterial color={SHELL_MID} metalness={0.26} roughness={0.76} />
      </RoundedBox>
      {/* tray stamped strengthening ribs */}
      {[-8.4, -3.0, 1.6, 6.6].map((x) => (
        <mesh key={x} position={[x, 26.4, -2.325]}>
          <boxGeometry args={[2.4, 0.07, 0.02]} />
          <meshStandardMaterial color="#1c2028" metalness={0.38} roughness={0.66} />
        </mesh>
      ))}

      {/* front glass frame rails */}
      <mesh position={[CASE_CX, CASE.top - 0.18, 4.97]} castShadow>
        <boxGeometry args={[CASE_W, 0.36, 0.32]} />
        <meshStandardMaterial color={METAL_DARK} metalness={0.2} roughness={0.6} />
      </mesh>
      <mesh position={[CASE_CX, 0.2, 4.97]} castShadow>
        <boxGeometry args={[CASE_W, 0.4, 0.32]} />
        <meshStandardMaterial color={METAL_DARK} metalness={0.2} roughness={0.6} />
      </mesh>
      <mesh position={[CASE.left + 0.18, CASE.top / 2, 4.97]} castShadow>
        <boxGeometry args={[0.36, CASE.top, 0.32]} />
        <meshStandardMaterial color={METAL_DARK} metalness={0.2} roughness={0.6} />
      </mesh>
      <mesh position={[CASE.right - 0.18, CASE.top / 2, 4.97]} castShadow>
        <boxGeometry args={[0.36, CASE.top, 0.32]} />
        <meshStandardMaterial color={METAL_DARK} metalness={0.2} roughness={0.6} />
      </mesh>
      {cornerScrews.map(([x, y]) => (
        <mesh key={`${x}-${y}`} position={[x, y, 5.14]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.06, 6]} />
          <meshStandardMaterial color="#b9b4a6" metalness={1} roughness={0.3} />
        </mesh>
      ))}
      {/* top vent grille behind the roof fans */}
      <Instances
        transforms={Array.from({ length: 18 }, (_, index) => ({
          position: [CASE_CX - 8.2 + index * 0.96, CASE.top + 0.022, -1.9] as [number, number, number],
        }))}
        size={[0.42, 0.03, 1.4]}
        color="#0a0b0e"
        roughness={0.85}
        metalness={0.1}
      />
    </group>
  );
}

function TrayGrommet({ x, y, width = 1.5, height = 0.86 }: { x: number; y: number; width?: number; height?: number }) {
  return (
    <group position={[x, y, -2.28]}>
      <RoundedBox args={[width, height, 0.1]}
        radius={0.04} smoothness={3} castShadow>
        <meshStandardMaterial color="#262a33" metalness={0.45} roughness={0.55} />
      </RoundedBox>
      <RoundedBox args={[width - 0.42, height - 0.34, 0.12]}
        radius={0.045} smoothness={3} position={[0, 0, 0.012]}>
        <meshStandardMaterial color={RUBBER} roughness={0.95} />
      </RoundedBox>
    </group>
  );
}

function GlassPanel({ texture }: { texture: THREE.Texture }) {
  const width = CASE_W - 0.8;
  const height = 28.6;
  const y = 14.95;
  return (
    <group>
      <mesh position={[CASE_CX, y, CASE.glass]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          color="#a8c8f2"
          transparent
          opacity={0.09}
          roughness={0.06}
          metalness={0.18}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[CASE_CX, y, CASE.glass + 0.035]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          map={texture}
          transparent
          opacity={0.3}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {/* tinted glass edges */}
      {[
        { position: [CASE_CX, y + height / 2 - 0.06, CASE.glass + 0.02] as [number, number, number], size: [width, 0.12, 0.04] as [number, number, number] },
        { position: [CASE_CX, y - height / 2 + 0.06, CASE.glass + 0.02] as [number, number, number], size: [width, 0.12, 0.04] as [number, number, number] },
        { position: [CASE_CX - width / 2 + 0.06, y, CASE.glass + 0.02] as [number, number, number], size: [0.12, height, 0.04] as [number, number, number] },
        { position: [CASE_CX + width / 2 - 0.06, y, CASE.glass + 0.02] as [number, number, number], size: [0.12, height, 0.04] as [number, number, number] },
      ].map(({ position, size }, index) => (
        <mesh key={index} position={position}>
          <boxGeometry args={size} />
          <meshStandardMaterial color="#1d3b45" metalness={0.55} roughness={0.22} transparent opacity={0.82} />
        </mesh>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  PSU shroud                                                                */
/* -------------------------------------------------------------------------- */

function PowerShroud({
  psuLabel,
  running,
  reducedMotion,
  onSelect,
  onHover,
}: {
  psuLabel: THREE.Texture;
  running: boolean;
  reducedMotion: boolean;
  onSelect: (id: HardwareId) => void;
  onHover: (id: HardwareId | null) => void;
}) {
  const warmGlow = useGlow(false, false, running, reducedMotion, "#f2c94c", {
    base: 0.55,
    running: 2.1,
    pulse: false,
  });
  const coolGlow = useGlow(false, false, running, reducedMotion, "#5c8dff", {
    base: 0.6,
    running: 2.2,
    pulse: false,
  });
  useEffect(
    () => () => {
      warmGlow.dispose();
      coolGlow.dispose();
    },
    [warmGlow, coolGlow],
  );

  const vents = useMemo<InstanceTransform[]>(
    () =>
      Array.from({ length: 12 }, (_, index) => ({
        position: [-2.9 + index * 0.46, 1.62, 4.735] as [number, number, number],
      })),
    [],
  );

  return (
    <Selectable id="power" onSelect={onSelect} onHover={onHover}>
      <RoundedBox
        args={[20.1, 5.2, 7.15]}
        radius={0.12}
        smoothness={2}
        position={[CASE_CX, 2.85, 1.14]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#0d0f14" metalness={0.26} roughness={0.78} />
      </RoundedBox>

      {/* top lip and brow */}
      <mesh position={[CASE_CX, 5.5, 4.6]} castShadow>
        <boxGeometry args={[20.1, 0.16, 0.34]} />
        <meshStandardMaterial color="#1b1f27" metalness={0.52} roughness={0.46} />
      </mesh>
      <mesh position={[CASE_CX, 5.42, 4.76]} material={warmGlow}>
        <boxGeometry args={[7.6, 0.055, 0.03]} />
      </mesh>
      <mesh position={[CASE_CX + 6.0, 5.42, 4.76]} material={coolGlow}>
        <boxGeometry args={[6.4, 0.055, 0.03]} />
      </mesh>

      {/* PSU window with printed label */}
      <RoundedBox args={[3.85, 2.15, 0.07]} radius={0.028} smoothness={2} position={[-6.2, 3.2, 4.72]}>
        <meshStandardMaterial color="#0b0d11" metalness={0.55} roughness={0.5} />
      </RoundedBox>
      <mesh position={[-6.2, 3.2, 4.762]}>
        <planeGeometry args={[3.5, 1.75]} />
        <meshStandardMaterial map={psuLabel} roughness={0.48} metalness={0.25} />
      </mesh>

      {/* intake slots */}
      <Instances transforms={vents} size={[0.2, 0.95, 0.03]} color="#050608" roughness={0.9} metalness={0.05} />
      <mesh position={[-0.9, 1.62, 4.7]}>
        <boxGeometry args={[6.1, 1.15, 0.03]} />
        <meshStandardMaterial color="#0d0f13" metalness={0.5} roughness={0.5} />
      </mesh>

      {/* brushed accent panel on the right */}
      <RoundedBox args={[3.4, 1.75, 0.06]} radius={0.025} smoothness={2} position={[7.3, 3.2, 4.72]}>
        <meshStandardMaterial color="#171b22" metalness={0.56} roughness={0.44} />
      </RoundedBox>
      <mesh position={[7.3, 3.2, 4.755]}>
        <planeGeometry args={[2.7, 0.075]} />
        <meshStandardMaterial color="#f2c94c" metalness={0.7} roughness={0.34} emissive="#f2c94c" emissiveIntensity={0.35} />
      </mesh>

      {/* cable pass-through grommet on the shroud roof */}
      <group position={[5.35, 5.46, -1.55]}>
        <RoundedBox args={[1.55, 0.1, 0.8]}
          radius={0.045} smoothness={2}>
          <meshStandardMaterial color="#262a33" metalness={0.45} roughness={0.55} />
        </RoundedBox>
        <RoundedBox args={[1.1, 0.12, 0.4]}
          radius={0.05} smoothness={2} position={[0, 0.01, 0]}>
          <meshStandardMaterial color={RUBBER} roughness={0.95} />
        </RoundedBox>
      </group>
    </Selectable>
  );
}

/* -------------------------------------------------------------------------- */
/*  Graphics card (vertical showcase mount)                                   */
/* -------------------------------------------------------------------------- */

const GPU_POS: [number, number, number] = [1.4, 10.1, 0.85];
const GPU_FAN_X = [-2.82, 0, 2.82];

function GraphicsCard({
  hubTexture,
  stripTexture,
  running,
  reducedMotion,
}: {
  hubTexture: THREE.Texture;
  stripTexture: THREE.Texture;
  running: boolean;
  reducedMotion: boolean;
}) {
  const accent = useGlow(false, false, running, reducedMotion, "#5c8dff", {
    base: 1.0,
    running: 3.2,
    pulse: false,
  });
  const warm = useGlow(false, false, running, reducedMotion, "#f2c94c", {
    base: 0.6,
    running: 2.3,
    pulse: false,
  });
  useEffect(
    () => () => {
      accent.dispose();
      warm.dispose();
    },
    [accent, warm],
  );

  return (
    <group position={GPU_POS}>
      {/* blocker so clicks on the card do not select hardware behind it */}
      <mesh position={[0, 0, 0.3]}>
        <boxGeometry args={[8.95, 3.55, 1.8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>

      {/* backplate */}
      <RoundedBox args={[8.9, 3.46, 0.12]} radius={0.05} smoothness={2} position={[0, 0, -0.42]} castShadow>
        <meshStandardMaterial color="#262b34" metalness={0.9} roughness={0.32} />
      </RoundedBox>
      {/* main shroud housing */}
      <RoundedBox args={[8.84, 3.42, 0.44]} radius={0.1} smoothness={2} position={[0, 0, -0.08]} castShadow receiveShadow>
        <meshStandardMaterial color="#15181f" metalness={0.72} roughness={0.38} />
      </RoundedBox>
      {/* brushed front fascia */}
      <RoundedBox args={[8.68, 3.24, 0.08]} radius={0.035} smoothness={2} position={[0, 0, 0.18]}>
        <meshStandardMaterial color="#1c2028" metalness={0.86} roughness={0.34} />
      </RoundedBox>

      {/* triple fan bank */}
      {GPU_FAN_X.map((x) => (
        <group key={x} position={[x, 0.02, 0.2]}>
          <mesh position={[0, 0, 0.032]}>
            <circleGeometry args={[1.34, 36]} />
            <meshStandardMaterial color="#06080c" metalness={0.2} roughness={0.82} />
          </mesh>
          <CaseFan
            position={[0, 0, 0.06]}
            radius={1.24}
            depth={0.6}
            frame={false}
            led
            ledColor="#5c8dff"
            ledBase={0.55}
            ledRunning={2.7}
            running={running}
            reducedMotion={reducedMotion}
            hubTexture={hubTexture}
            bladeColor="#2f343f"
            speedScale={1.12}
          />
          <mesh position={[0, 0, 0.2]}>
            <torusGeometry args={[1.3, 0.055, 8, 40]} />
            <meshStandardMaterial color="#2d323d" metalness={0.9} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* angular frame rails */}
      {[1.62, -1.62].map((y) => (
        <RoundedBox key={y} args={[8.78, 0.17, 0.2]} radius={0.05} smoothness={2} position={[0, y, 0.3]}>
          <meshStandardMaterial color="#353b47" metalness={0.9} roughness={0.28} />
        </RoundedBox>
      ))}
      {[-4.37, 4.37].map((x) => (
        <RoundedBox key={x} args={[0.17, 3.28, 0.2]} radius={0.05} smoothness={2} position={[x, 0, 0.3]}>
          <meshStandardMaterial color="#353b47" metalness={0.9} roughness={0.28} />
        </RoundedBox>
      ))}
      {/* chamfered corner facets */}
      {[
        [-4.0, 1.5, 0.62],
        [4.0, 1.5, -0.62],
        [-4.0, -1.5, -0.62],
        [4.0, -1.5, 0.62],
      ].map(([x, y, angle], index) => (
        <mesh key={index} position={[x, y, 0.39]} rotation={[0, 0, angle]}>
          <boxGeometry args={[1.2, 0.12, 0.08]} />
          <meshStandardMaterial color="#4b5362" metalness={0.9} roughness={0.3} />
        </mesh>
      ))}

      {/* printed strip along the bottom bezel */}
      <mesh position={[0, -1.5, 0.405]}>
        <planeGeometry args={[7.5, 0.34]} />
        <meshStandardMaterial map={stripTexture} roughness={0.46} metalness={0.3} />
      </mesh>

      {/* accent light bars */}
      <mesh position={[-1.1, 1.66, 0.42]} material={accent}>
        <boxGeometry args={[5.4, 0.075, 0.07]} />
      </mesh>
      <mesh position={[4.42, 0.0, 0.42]} material={accent}>
        <boxGeometry args={[0.075, 1.5, 0.07]} />
      </mesh>
      <mesh position={[-4.42, 0.0, 0.42]} material={warm}>
        <boxGeometry args={[0.075, 1.1, 0.07]} />
      </mesh>

      {/* PCI bracket on the left */}
      <RoundedBox args={[0.16, 3.85, 0.72]} radius={0.04} smoothness={2} position={[-4.52, 0, -0.15]} castShadow>
        <meshStandardMaterial color="#b6b1a3" metalness={1} roughness={0.3} />
      </RoundedBox>
      {[0.5, -0.15, -0.8].map((y) => (
        <mesh key={y} position={[-4.61, y, 0.02]}>
          <boxGeometry args={[0.03, 0.36, 0.3]} />
          <meshStandardMaterial color="#0a0c10" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[-4.61, 1.55, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.05, 8]} />
        <meshStandardMaterial color="#d5d0c2" metalness={1} roughness={0.3} />
      </mesh>

      {/* 12V-2x6 power socket on the top edge */}
      <RoundedBox args={[1.0, 0.36, 0.5]} radius={0.06} smoothness={2} position={[1.8, 1.82, 0.25]} castShadow>
        <meshStandardMaterial color="#101218" metalness={0.5} roughness={0.46} />
      </RoundedBox>
      <Instances
        transforms={Array.from({ length: 6 }, (_, index) => ({
          position: [1.45 + index * 0.14, 2.01, 0.25] as [number, number, number],
        }))}
        size={[0.07, 0.03, 0.3]}
        color="#e2c05a"
        metalness={1}
        roughness={0.3}
      />

      {/* anti-sag support bracket down to the PSU shroud */}
      <group position={[3.1, -1.7, 0.15]}>
        <mesh position={[0, -1.5, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.1, 3.0, 10]} />
          <meshStandardMaterial color="#2d323c" metalness={0.85} roughness={0.36} />
        </mesh>
        <RoundedBox args={[0.7, 0.16, 0.46]} radius={0.05} smoothness={2} position={[0, -3.03, 0]} castShadow>
          <meshStandardMaterial color="#1a1d24" metalness={0.6} roughness={0.5} />
        </RoundedBox>
        <RoundedBox args={[0.64, 0.14, 0.42]} radius={0.05} smoothness={2} position={[0, 0.09, 0]}>
          <meshStandardMaterial color="#22262f" metalness={0.5} roughness={0.55} />
        </RoundedBox>
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Tower CPU air cooler                                                      */
/* -------------------------------------------------------------------------- */

const COOLER_FIN_COUNT = 27;

function CpuCooler({
  hubTexture,
  badgeTexture,
  active,
  hovered,
  running,
  reducedMotion,
  onSelect,
  onHover,
}: {
  hubTexture: THREE.Texture;
  badgeTexture: THREE.Texture;
  active: boolean;
  hovered: boolean;
  running: boolean;
  reducedMotion: boolean;
  onSelect: (id: HardwareId) => void;
  onHover: (id: HardwareId | null) => void;
}) {
  const fins = useMemo<InstanceTransform[]>(
    () =>
      Array.from({ length: COOLER_FIN_COUNT }, (_, index) => ({
        position: [-3.2, 15.8 + (index * 4.4) / (COOLER_FIN_COUNT - 1), 0.32] as [number, number, number],
      })),
    [],
  );
  const pipeEnds = useMemo<InstanceTransform[]>(() => {
    const items: InstanceTransform[] = [];
    for (const x of [-4.5, -3.2, -1.9]) {
      for (const z of [-0.32, 0.96]) {
        items.push({ position: [x, 20.42, z], rotation: [0, 0, 0] });
      }
    }
    return items;
  }, []);

  return (
    <Selectable id="cpu" onSelect={onSelect} onHover={onHover}>
      {/* cold plate and mounting crossbar */}
      <RoundedBox args={[1.78, 1.78, 0.44]} radius={0.07} smoothness={2} position={[-3.2, 18.0, -1.17]} castShadow>
        <meshStandardMaterial color="#c9c4b6" metalness={1} roughness={0.28} />
      </RoundedBox>
      <RoundedBox args={[0.34, 3.3, 0.18]} radius={0.05} smoothness={2} position={[-3.2, 18.0, -0.92]} castShadow>
        <meshStandardMaterial color="#2d323d" metalness={0.86} roughness={0.34} />
      </RoundedBox>
      {[-1.42, 1.42].map((dy) => (
        <group key={dy} position={[-3.2, 18.0 + dy, -0.83]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.14, 0.26, 14]} />
            <meshStandardMaterial color="#cfcabc" metalness={1} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.14]}>
            <boxGeometry args={[0.2, 0.04, 0.03]} />
            <meshStandardMaterial color="#3b404c" metalness={0.6} roughness={0.45} />
          </mesh>
        </group>
      ))}

      {/* fin stack */}
      <Instances
        transforms={fins}
        size={[4.22, 0.034, 2.52]}
        color="#3c414d"
        metalness={0.9}
        roughness={0.3}
        castShadow
      />
      {/* top cap and badge */}
      <RoundedBox args={[4.36, 0.12, 2.66]} radius={0.05} smoothness={2} position={[-3.2, 20.27, 0.32]} castShadow>
        <meshStandardMaterial color="#1b1f27" metalness={0.85} roughness={0.3} />
      </RoundedBox>
      <mesh position={[-3.2, 20.338, 0.32]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.45, 2.45]} />
        <meshStandardMaterial map={badgeTexture} roughness={0.4} metalness={0.5} />
      </mesh>
      {/* heatpipe ends */}
      <Instances transforms={pipeEnds} size={[0.17, 0.14, 0.17]} color="#d0cbbd" metalness={1} roughness={0.26} />

      {/* 120 mm fan clipped to the front of the stack */}
      <CaseFan
        position={[-3.2, 18.0, 1.96]}
        radius={1.78}
        depth={0.68}
        frame
        led
        ledColor="#f2c94c"
        ledBase={0.7}
        ledActive={2.9}
        ledRunning={3.1}
        active={active}
        hovered={hovered}
        running={running}
        reducedMotion={reducedMotion}
        hubTexture={hubTexture}
        bladeColor="#b8b2a4"
        frameColor="#16191f"
      />
      {/* mounting clips */}
      {[-1.55, 1.55].map((dx) => (
        <mesh key={dx} position={[-3.2 + dx, 16.0, 1.6]} rotation={[0.3, 0, 0]}>
          <boxGeometry args={[0.1, 0.5, 0.06]} />
          <meshStandardMaterial color="#b9b4a6" metalness={0.95} roughness={0.32} />
        </mesh>
      ))}
    </Selectable>
  );
}

/* -------------------------------------------------------------------------- */
/*  Braided cables                                                            */
/* -------------------------------------------------------------------------- */

type Point3 = [number, number, number];

const CABLE_24_PIN: Point3[] = [
  [5.52, 20.1, -1.1],
  [5.52, 20.1, -0.35],
  [5.95, 20.45, 0.05],
  [6.35, 21.3, -0.25],
  [6.38, 22.55, -1.3],
  [6.15, 23.4, -2.22],
];
const CABLE_EPS: Point3[] = [
  [-1.55, 22.05, -1.25],
  [-1.55, 22.05, -0.6],
  [-1.75, 22.55, 0.05],
  [-2.3, 23.6, 0.05],
  [-4.2, 24.4, -0.7],
  [-5.6, 24.8, -1.8],
  [-5.8, 24.9, -2.22],
];
const CABLE_GPU: Point3[] = [
  [3.2, 12.0, 1.15],
  [3.2, 12.55, 1.35],
  [3.55, 13.05, 1.1],
  [4.55, 12.85, 0.45],
  [5.2, 12.0, -0.35],
  [5.35, 10.5, -0.9],
  [5.38, 8.0, -1.4],
  [5.38, 5.62, -1.55],
];
const CABLE_RISER: Point3[] = [
  [0.9, 15.5, -1.35],
  [1.0, 14.9, -0.7],
  [1.2, 13.9, 0.05],
  [1.45, 12.85, 0.7],
  [1.48, 11.95, 1.0],
];

function CableRun({
  points,
  radius,
  texture,
  strands = 1,
  spread = [0, 0, 0],
}: {
  points: Point3[];
  radius: number;
  texture: THREE.Texture;
  strands?: number;
  spread?: [number, number, number];
}) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
    return new THREE.TubeGeometry(curve, 40, radius, 7, false);
  }, [points, radius]);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: texture,
        color: "#ffffff",
        roughness: 0.74,
        metalness: 0.08,
      }),
    [texture],
  );
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  const offsets = Array.from({ length: strands }, (_, index) => {
    const k = index - (strands - 1) / 2;
    return [spread[0] * k, spread[1] * k, spread[2] * k] as Point3;
  });

  return (
    <group>
      {offsets.map((offset, index) => (
        <mesh
          key={index}
          geometry={geometry}
          material={material}
          position={offset}
          castShadow
        />
      ))}
    </group>
  );
}

function Cables({
  lightBraid,
  darkBraid,
}: {
  lightBraid: THREE.Texture;
  darkBraid: THREE.Texture;
}) {
  return (
    <group>
      {/* 24-pin ATX motherboard bundle */}
      <CableRun points={CABLE_24_PIN} radius={0.092} strands={4} spread={[0, 0.22, 0]} texture={lightBraid} />
      {/* 8-pin EPS CPU bundle */}
      <CableRun points={CABLE_EPS} radius={0.11} strands={2} spread={[0.24, 0, 0]} texture={lightBraid} />
      {/* GPU power bundle */}
      <CableRun points={CABLE_GPU} radius={0.088} strands={3} spread={[0.21, 0, 0]} texture={lightBraid} />
      {/* PCIe riser cable */}
      <CableRun points={CABLE_RISER} radius={0.19} texture={darkBraid} />

      {/* riser plug seated in the x16 slot */}
      <RoundedBox args={[3.3, 0.38, 0.5]} radius={0.07} smoothness={2} position={[1.45, 15.55, -1.34]} castShadow>
        <meshStandardMaterial color="#10131a" metalness={0.45} roughness={0.48} />
      </RoundedBox>
      {/* riser plug at the GPU top edge */}
      <RoundedBox args={[0.55, 0.2, 0.44]} radius={0.05} smoothness={2} position={[1.48, 11.92, 0.98]}>
        <meshStandardMaterial color="#10131a" metalness={0.45} roughness={0.48} />
      </RoundedBox>

      {/* PSU-side connector boots where the bundles meet the board */}
      <RoundedBox args={[0.9, 0.32, 0.36]} radius={0.06} smoothness={2} position={[5.52, 20.1, -1.18]}>
        <meshStandardMaterial color="#171a21" metalness={0.4} roughness={0.55} />
      </RoundedBox>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Case fans                                                                 */
/* -------------------------------------------------------------------------- */

function CaseFans({
  hubTexture,
  running,
  reducedMotion,
}: {
  hubTexture: THREE.Texture;
  running: boolean;
  reducedMotion: boolean;
}) {
  const sideY = [9.2, 14.4, 19.6];
  return (
    <group>
      {/* side intake wall */}
      <mesh position={[8.3, 14.4, -2.24]} receiveShadow>
        <boxGeometry args={[4.7, 17.2, 0.14]} />
        <meshStandardMaterial color="#121419" metalness={0.55} roughness={0.52} />
      </mesh>
      {sideY.map((y) => (
        <CaseFan
          key={`side-${y}`}
          position={[8.3, y, -1.72]}
          radius={2.0}
          depth={0.64}
          ledColor="#5c8dff"
          ledBase={0.8}
          ledRunning={3.4}
          running={running}
          reducedMotion={reducedMotion}
          hubTexture={hubTexture}
          frameColor="#15181e"
          bladeColor="#2a2f3a"
        />
      ))}
      {/* vertical intake light bar beside the side fans */}
      <mesh position={[10.48, 14.4, -1.35]}>
        <boxGeometry args={[0.08, 14.6, 0.08]} />
        <meshStandardMaterial color="#5c8dff" emissive="#5c8dff" emissiveIntensity={0.85} roughness={0.4} />
      </mesh>

      {/* rear exhaust fan */}
      <CaseFan
        position={[-8.5, 23.6, -1.55]}
        radius={1.85}
        depth={0.62}
        ledColor="#f2c94c"
        ledBase={0.7}
        ledRunning={2.9}
        running={running}
        reducedMotion={reducedMotion}
        hubTexture={hubTexture}
        frameColor="#171a20"
        bladeColor="#2b303b"
      />

      {/* top exhaust fans */}
      <CaseFan
        position={[CASE_CX - 3.4, 28.84, 0.4]}
        rotation={[Math.PI / 2, 0, 0]}
        radius={1.95}
        depth={0.62}
        ledColor="#5c8dff"
        ledBase={0.75}
        ledRunning={3.1}
        running={running}
        reducedMotion={reducedMotion}
        hubTexture={hubTexture}
        frameColor="#171a20"
        bladeColor="#2a2f3a"
      />
      <CaseFan
        position={[CASE_CX + 3.4, 28.84, 0.4]}
        rotation={[Math.PI / 2, 0, 0]}
        radius={1.95}
        depth={0.62}
        ledColor="#5c8dff"
        ledBase={0.75}
        ledRunning={3.1}
        running={running}
        reducedMotion={reducedMotion}
        hubTexture={hubTexture}
        frameColor="#171a20"
        bladeColor="#2a2f3a"
      />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Composed tower                                                            */
/* -------------------------------------------------------------------------- */

export type TowerBuildProps = {
  active: HardwareId;
  hovered: HardwareId | null;
  running: boolean;
  reducedMotion: boolean;
  onSelect: (id: HardwareId) => void;
  onHover: (id: HardwareId | null) => void;
};

export function TowerBuild({
  active,
  hovered,
  running,
  reducedMotion,
  onSelect,
  onHover,
}: TowerBuildProps) {
  const textures = useMemo(
    () => ({
      hub: createFanHubTexture(),
      glass: createGlassTexture(),
      psu: createPsuLabelTexture(),
      strip: createGpuStripTexture(),
      cooler: createCoolerBadgeTexture(),
      lightBraid: createBraidedTexture(true),
      darkBraid: createBraidedTexture(false),
    }),
    [],
  );
  useEffect(
    () => () => {
      Object.values(textures).forEach((texture) => texture.dispose());
    },
    [textures],
  );

  return (
    <group>
      <CaseFrame />
      {/* hex standoffs under the board */}
      {[
        [-7.6, 13.25],
        [5.6, 13.25],
        [-7.6, 16.98],
        [5.6, 22.1],
        [-0.8, 13.05],
        [0.7, 22.15],
      ].map(([x, y]) => (
        <mesh key={`${x}-${y}`} position={[x, y, -2.18]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.3, 6]} />
          <meshStandardMaterial color="#b08f35" metalness={1} roughness={0.36} />
        </mesh>
      ))}
      <TrayGrommet x={6.1} y={23.5} />
      <TrayGrommet x={-5.8} y={24.9} />
      <TrayGrommet x={-0.6} y={25.1} width={1.8} height={0.9} />

      <PowerShroud
        psuLabel={textures.psu}
        running={running}
        reducedMotion={reducedMotion}
        onSelect={onSelect}
        onHover={onHover}
      />
      <CpuCooler
        hubTexture={textures.hub}
        badgeTexture={textures.cooler}
        active={active === "cpu"}
        hovered={hovered === "cpu"}
        running={running}
        reducedMotion={reducedMotion}
        onSelect={onSelect}
        onHover={onHover}
      />
      <GraphicsCard
        hubTexture={textures.hub}
        stripTexture={textures.strip}
        running={running}
        reducedMotion={reducedMotion}
      />
      <Cables lightBraid={textures.lightBraid} darkBraid={textures.darkBraid} />
      <CaseFans hubTexture={textures.hub} running={running} reducedMotion={reducedMotion} />
      <GlassPanel texture={textures.glass} />

      {/* interior accent lights */}
      <pointLight
        position={[3.2, 19.5, 7.6]}
        intensity={running ? 78 : 46}
        distance={30}
        decay={2}
        color="#6f9dff"
      />
      <pointLight
        position={[-5.2, 8.2, 7.2]}
        intensity={running ? 50 : 30}
        distance={22}
        decay={2}
        color="#f2c94c"
      />
    </group>
  );
}

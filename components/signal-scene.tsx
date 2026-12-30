"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { HardwareId } from "@/components/hardware-data";
import { MACHINE_FOCUS_VIEWS } from "./machine-scene";
import { Board } from "./scene/board";
import { ChipsetModel, CpuModel, IoModel, RamModel, SsdModel, VrmModel } from "./scene/part-models";

export type SignalSceneProps = {
  focus: HardwareId;
  chapterIndex: number;
  reducedMotion: boolean;
  onContextLost: () => void;
};

/** Chapter positions for a soft beacon that travels with the active focus. */
const CHAPTER_BEACONS: Record<HardwareId, [number, number, number]> = {
  io: [-6.2, 0.65, -1.9],
  cpu: [-2.2, 0.85, -0.4],
  memory: [2.0, 1.75, -0.7],
  storage: [-2.0, 0.75, 2.2],
  fabric: [5.5, 0.72, 2.65],
  power: [-3.6, 0.8, -3.0],
};

function SignalCamera({ focus, reducedMotion }: { focus: HardwareId; reducedMotion: boolean }) {
  const { camera } = useThree();
  const goal = useRef(new THREE.Vector3());
  const look = useRef(new THREE.Vector3());
  const scratch = useRef(new THREE.Vector3());

  useEffect(() => {
    const preset = MACHINE_FOCUS_VIEWS[focus];
    look.current.set(preset.target[0], preset.target[1] + 0.35, preset.target[2]);
    goal.current
      .set(preset.target[0] + preset.offset[0] * 1.85, 5.4, preset.target[2] + preset.offset[2] * 1.85);
    if (reducedMotion) {
      camera.position.copy(goal.current);
      camera.lookAt(look.current);
    }
  }, [focus, reducedMotion, camera]);

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05);
    if (reducedMotion) {
      camera.position.copy(goal.current);
      camera.lookAt(look.current);
      return;
    }
    camera.position.copy(scratch.current.copy(camera.position).lerp(goal.current, 1 - Math.exp(-step * 2.6)));
    camera.lookAt(look.current);
  });

  return null;
}

function SignalBeacon({
  focus,
  chapterIndex,
  reducedMotion,
}: {
  focus: HardwareId;
  chapterIndex: number;
  reducedMotion: boolean;
}) {
  const orbRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const [x, y, z] = CHAPTER_BEACONS[focus];
  const color = chapterIndex >= 3 ? "#c9e36b" : "#ffc27d";

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (orbRef.current) {
      if (!reducedMotion) {
        orbRef.current.position.y = y + Math.sin(t * 1.6) * 0.12;
        const pulse = 1 + Math.sin(t * 3.2) * 0.14;
        orbRef.current.scale.setScalar(pulse);
      } else {
        orbRef.current.position.y = y;
        orbRef.current.scale.setScalar(1);
      }
    }
    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z = t * 0.35;
      const material = ringRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.34 + Math.sin(t * 2.2) * 0.12;
    }
  });

  return (
    <group>
      <mesh ref={orbRef} position={[x, y, z]}>
        <sphereGeometry args={[0.11, 20, 20]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <pointLight ref={lightRef} position={[x, y + 0.4, z]} color={color} intensity={12} distance={8} decay={2} />
      <mesh ref={ringRef} position={[x, 0.16, z]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.5, 1.56, 64]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.4}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function SceneContents({ focus, chapterIndex, reducedMotion }: Omit<SignalSceneProps, "onContextLost">) {
  const shared = {
    hovered: false,
    running: true,
    exploded: false,
    reducedMotion,
    onSelect: () => {},
    onHover: () => {},
  };
  return (
    <>
      <Environment resolution={128} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer form="rect" intensity={4.8} color="#fff0da" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[14, 9, 1]} />
          <Lightformer form="rect" intensity={2.2} color="#ffc48a" position={[-9, 2, 2]} rotation-y={Math.PI / 2} scale={[7, 5, 1]} />
          <Lightformer form="rect" intensity={2.6} color="#9cc0dd" position={[9, 3, -4]} rotation-y={-Math.PI / 2} scale={[7, 6, 1]} />
        </group>
      </Environment>
      <ambientLight intensity={0.36} color="#cbd8d1" />
      <directionalLight position={[-7, 12, 8]} intensity={2.15} color="#ffe6cb" />
      <directionalLight position={[9, 6, -7]} intensity={0.85} color="#8fb6d6" />
      <fog attach="fog" args={["#0a0d0b", 24, 46]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.26, 0]}>
        <planeGeometry args={[46, 46]} />
        <meshStandardMaterial color="#0c100e" roughness={0.95} metalness={0.06} />
      </mesh>
      <Board />
      <CpuModel {...shared} active={focus === "cpu"} />
      <RamModel {...shared} active={focus === "memory"} />
      <SsdModel {...shared} active={focus === "storage"} />
      <ChipsetModel {...shared} active={focus === "fabric"} />
      <IoModel {...shared} active={focus === "io"} />
      <VrmModel {...shared} active={focus === "power"} />
      <SignalBeacon focus={focus} chapterIndex={chapterIndex} reducedMotion={reducedMotion} />
      <SignalCamera focus={focus} reducedMotion={reducedMotion} />
    </>
  );
}

export default function SignalScene({ focus, chapterIndex, reducedMotion, onContextLost }: SignalSceneProps) {
  const glConfig = useMemo(
    () => ({ antialias: true, alpha: true, powerPreference: "low-power" as const }),
    [],
  );
  return (
    <div className="signal-scene" aria-hidden="true">
      <Canvas
        dpr={[1, 1.6]}
        camera={{ fov: 34, near: 0.1, far: 120, position: [-1, 6, 12] }}
        gl={glConfig}
        tabIndex={-1}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.08;
          gl.domElement.addEventListener("webglcontextlost", (event) => {
            event.preventDefault();
            onContextLost();
          });
        }}
      >
        <SceneContents focus={focus} chapterIndex={chapterIndex} reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}

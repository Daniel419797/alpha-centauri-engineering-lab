"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Board } from "./scene/board";
import { ChipsetModel, CpuModel, IoModel, RamModel, SsdModel, VrmModel } from "./scene/part-models";
import type { PartRuntimeProps } from "./scene/atoms";

export type HeroTeaseSceneProps = {
  reducedMotion: boolean;
  onContextLost: () => void;
};

/** Slow, celebratory drift around the idle motherboard. */
function TeaseRig({ reducedMotion }: { reducedMotion: boolean }) {
  const { camera } = useThree();
  const heading = useRef(0.62);

  useEffect(() => {
    if (!reducedMotion) return;
    camera.position.set(5.6, 7.0, 10.8);
    camera.lookAt(0.1, 0.35, 0.1);
  }, [camera, reducedMotion]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    heading.current += Math.min(delta, 0.05) * 0.085;
    const a = heading.current;
    camera.position.set(Math.sin(a) * 9.6 + 0.3, 7.0 + Math.sin(a * 0.55) * 0.55, Math.cos(a) * 12.6);
    camera.lookAt(0.1, 0.35, 0.1);
  });
  return null;
}

function TeaseContents({ reducedMotion }: { reducedMotion: boolean }) {
  const shared: PartRuntimeProps = {
    active: false,
    hovered: false,
    running: false,
    exploded: false,
    reducedMotion,
    onSelect: () => {},
    onHover: () => {},
  };
  return (
    <>
      <Environment resolution={128} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={4.6}
            color="#fff0da"
            position={[0, 6, 0]}
            rotation-x={Math.PI / 2}
            scale={[14, 9, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2.1}
            color="#ffc48a"
            position={[-9, 2, 2]}
            rotation-y={Math.PI / 2}
            scale={[7, 5, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2.6}
            color="#9cc0dd"
            position={[9, 3, -4]}
            rotation-y={-Math.PI / 2}
            scale={[7, 6, 1]}
          />
        </group>
      </Environment>
      <ambientLight intensity={0.36} color="#cbd8d1" />
      <directionalLight position={[-7, 12, 8]} intensity={2.2} color="#ffe6cb" />
      <directionalLight position={[9, 6, -7]} intensity={0.8} color="#8fb6d6" />
      <fog attach="fog" args={["#0b100d", 24, 44]} />
      <Board />
      <CpuModel {...shared} />
      <RamModel {...shared} />
      <SsdModel {...shared} />
      <ChipsetModel {...shared} />
      <IoModel {...shared} />
      <VrmModel {...shared} />
      <TeaseRig reducedMotion={reducedMotion} />
    </>
  );
}

export default function HeroTeaseScene({ reducedMotion, onContextLost }: HeroTeaseSceneProps) {
  return (
    <div className="hero-tease-scene" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ fov: 30, near: 0.1, far: 120, position: [5.6, 7.0, 10.8] }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        tabIndex={-1}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.08;
          gl.domElement.addEventListener("webglcontextlost", (event) => {
            event.preventDefault();
            onContextLost();
          });
        }}
      >
        <TeaseContents reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}

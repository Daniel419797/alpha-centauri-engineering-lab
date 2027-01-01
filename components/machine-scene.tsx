"use client";

import { Environment, Lightformer, OrbitControls, useCursor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type ComponentRef, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { HardwareId } from "@/components/hardware-data";
import { boardMotion } from "@/lib/board-motion";
import { Board } from "./scene/board";
import { ChipsetModel, CpuModel, IoModel, RamModel, SsdModel, VrmModel } from "./scene/part-models";
import { createShadowTexture } from "./scene/pcb-textures";
import {
  TOWER_BOARD_ORIGIN,
  TOWER_BOARD_ROTATION,
  TOWER_FOCUS_VIEWS,
  TowerBuild,
} from "./scene/tower-build";

export type MachineView = "assembled" | "exploded" | "tower";

export type MachineSceneProps = {
  active: HardwareId;
  focusId: HardwareId | null;
  focusNonce: number;
  view: MachineView;
  running: boolean;
  /** Guided tour: dim every component except the active one. */
  dimNonActive?: boolean;
  /** Hero preview: exploded lift and an overview focus. */
  preview?: boolean;
  onSelect: (id: HardwareId) => void;
  onContextLost: () => void;
};

type OrbitControlsRef = ComponentRef<typeof OrbitControls>;

const VIEW_TARGET: [number, number, number] = [0.1, 0.15, -0.1];
const VIEW_OFFSET: [number, number, number] = [8.4, 10.0, 11.9];

const TOWER_VIEW_TARGET: [number, number, number] = [0.3, 15.1, 0.9];
const TOWER_VIEW_OFFSET: [number, number, number] = [5.6, 7.4, 54.0];

export const MACHINE_FOCUS_VIEWS: Record<
  HardwareId,
  { target: [number, number, number]; offset: [number, number, number] }
> = {
  cpu: { target: [-2.2, 0.35, -0.4], offset: [2.8, 3.5, 4.3] },
  memory: { target: [2.0, 0.75, -0.7], offset: [3.4, 3.2, 4.6] },
  storage: { target: [-2.0, 0.25, 2.2], offset: [-2.7, 3.5, 4.6] },
  fabric: { target: [5.5, 0.45, 2.65], offset: [3.2, 3.4, 4.4] },
  io: { target: [-6.15, 0.45, -1.9], offset: [-2.6, 3.6, 4.5] },
  power: { target: [-4.3, 0.4, -3.25], offset: [-2.2, 3.8, 4.2] },
};

type RouteDef = {
  id: HardwareId;
  color: string;
  points: [number, number, number][];
};

const ROUTES: RouteDef[] = [
  {
    id: "memory",
    color: "#7fc0ff",
    points: [
      [-1.0, 0.15, -0.75],
      [-0.5, 0.1, -0.75],
      [0.15, 0.1, -0.75],
      [0.85, 0.12, -0.75],
      [1.6, 0.24, -0.75],
    ],
  },
  {
    id: "storage",
    color: "#7fc0ff",
    points: [
      [-2.2, 0.15, 0.78],
      [-2.2, 0.1, 1.4],
      [-2.08, 0.1, 1.72],
      [-2.0, 0.16, 1.86],
    ],
  },
  {
    id: "fabric",
    color: "#7fc0ff",
    points: [
      [-1.05, 0.15, 0.42],
      [-0.6, 0.1, 0.95],
      [0.1, 0.1, 1.68],
      [4.25, 0.1, 1.68],
      [4.95, 0.1, 1.96],
      [5.4, 0.16, 2.3],
    ],
  },
  {
    id: "io",
    color: "#7fc0ff",
    points: [
      [-3.36, 0.15, -0.55],
      [-4.05, 0.1, -0.95],
      [-5.15, 0.1, -1.6],
      [-6.15, 0.1, -1.9],
      [-6.48, 0.22, -1.9],
    ],
  },
  {
    id: "power",
    color: "#ffb35f",
    points: [
      [-3.78, 0.15, -3.22],
      [-3.32, 0.1, -2.68],
      [-3.08, 0.1, -1.92],
      [-2.72, 0.16, -1.56],
    ],
  },
];

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function computeView(
  focusId: HardwareId | null,
  view: MachineView,
  aspect: number,
  preview = false,
) {
  const fit = Math.max(1, 1.45 / Math.max(0.4, aspect));
  const tower = view === "tower";
  const exploded = view === "exploded" || (preview && !tower);
  const target = new THREE.Vector3();
  const offset = new THREE.Vector3();

  if (tower) {
    const towerFit = Math.max(1, 0.82 / Math.max(0.45, aspect));
    if (!focusId) {
      target.set(...TOWER_VIEW_TARGET);
      offset.set(...TOWER_VIEW_OFFSET).multiplyScalar(towerFit);
    } else {
      const preset = TOWER_FOCUS_VIEWS[focusId];
      target.set(...preset.target);
      offset.set(...preset.offset).multiplyScalar(Math.max(1, 0.95 / Math.max(0.45, aspect)));
    }
    return { position: target.clone().add(offset), target };
  }

  if (!focusId) {
    target.set(...VIEW_TARGET);
    target.y += exploded ? 0.55 : 0;
    offset.set(...VIEW_OFFSET).multiplyScalar((exploded ? 1.16 : 1) * fit);
  } else {
    const preset = MACHINE_FOCUS_VIEWS[focusId];
    target.set(...preset.target);
    target.y += exploded ? 0.55 : 0;
    offset.set(...preset.offset);
    if (exploded) offset.y += 0.9;
    offset.multiplyScalar((exploded ? 1.16 : 1) * (1 + (fit - 1) * 0.65));
  }

  return { position: target.clone().add(offset), target };
}

/** Applies the shared clockwise yaw around the board's vertical axis. */
function BoardYaw({ reducedMotion, children }: { reducedMotion: boolean; children: ReactNode }) {
  const groupRef = useRef<THREE.Group>(null);
  const invalidate = useThree((state) => state.invalidate);

  const applyYaw = useCallback(() => {
    const group = groupRef.current;
    if (!group) return;
    group.rotation.y = -THREE.MathUtils.degToRad(boardMotion.getYawDegrees());
  }, []);

  useEffect(() => {
    const unsubscribe = boardMotion.subscribe(() => {
      applyYaw();
      invalidate();
    });
    applyYaw();
    invalidate();
    return unsubscribe;
  }, [applyYaw, invalidate]);

  useEffect(() => {
    if (reducedMotion) {
      boardMotion.setReducedMotion(true);
      boardMotion.skipIntro();
      applyYaw();
      invalidate();
      return;
    }
    const raf = window.requestAnimationFrame(() => {
      boardMotion.startIntro(performance.now());
      applyYaw();
      invalidate();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [reducedMotion, applyYaw, invalidate]);

  useFrame(() => {
    if (boardMotion.getState().introState === "running") {
      boardMotion.tickIntro(performance.now());
      invalidate();
    }
    applyYaw();
  });

  return <group ref={groupRef}>{children}</group>;
}

function CameraRig({
  focusId,
  focusNonce,
  view,
  preview,
  reducedMotion,
}: {
  focusId: HardwareId | null;
  focusNonce: number;
  view: MachineView;
  preview: boolean;
  reducedMotion: boolean;
}) {
  const controlsRef = useRef<OrbitControlsRef>(null);
  const { camera, size, invalidate } = useThree();
  const aspectRef = useRef(size.width / Math.max(1, size.height));
  aspectRef.current = size.width / Math.max(1, size.height);
  const flight = useRef<{
    fromPos: THREE.Vector3;
    fromTarget: THREE.Vector3;
    toPos: THREE.Vector3;
    toTarget: THREE.Vector3;
    t: number;
  } | null>(null);
  const hasMounted = useRef(false);
  const tower = view === "tower";

  useEffect(() => {
    const goal = computeView(focusId, view, aspectRef.current, preview);
    const controls = controlsRef.current;
    const intro = !hasMounted.current;
    hasMounted.current = true;

    if (reducedMotion || !controls) {
      camera.position.copy(goal.position);
      if (controls) {
        controls.target.copy(goal.target);
        controls.update();
      }
      flight.current = null;
      invalidate();
      return;
    }

    const fromPos = intro
      ? goal.position.clone().add(new THREE.Vector3(0.9, 2.6, 2.2))
      : camera.position.clone();
    const fromTarget = intro ? goal.target.clone() : controls.target.clone();
    flight.current = { fromPos, fromTarget, toPos: goal.position, toTarget: goal.target, t: 0 };
    invalidate();
  }, [focusId, focusNonce, view, preview, reducedMotion, camera, invalidate]);

  useFrame((_, delta) => {
    const current = flight.current;
    if (!current) return;
    current.t = Math.min(1, current.t + delta / 1.1);
    const k = easeInOutCubic(current.t);
    camera.position.lerpVectors(current.fromPos, current.toPos, k);
    const controls = controlsRef.current;
    if (controls) {
      controls.target.lerpVectors(current.fromTarget, current.toTarget, k);
      controls.update();
    }
    if (current.t >= 1) {
      camera.position.copy(current.toPos);
      if (controls) {
        controls.target.copy(current.toTarget);
        controls.update();
      }
      flight.current = null;
    } else {
      invalidate();
    }
  });

  const cancelFlight = useCallback(() => {
    flight.current = null;
  }, []);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={VIEW_TARGET}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.72}
      zoomSpeed={0.85}
      minDistance={tower ? 8 : 3.2}
      maxDistance={tower ? 125 : 80}
      minPolarAngle={tower ? Math.PI * 0.2 : 0.12}
      maxPolarAngle={tower ? Math.PI * 0.62 : Math.PI * 0.47}
      onStart={cancelFlight}
    />
  );
}

function RoutePulse({
  route,
  emphasized,
  running,
  reducedMotion,
}: {
  route: RouteDef;
  emphasized: boolean;
  running: boolean;
  reducedMotion: boolean;
}) {
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        route.points.map((point) => new THREE.Vector3(...point)),
        false,
        "catmullrom",
        0.06,
      ),
    [route],
  );
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 44, 0.018, 5, false), [curve]);
  const lineMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: route.color,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [route.color],
  );
  const packetMaterials = useMemo(
    () =>
      [0, 1, 2].map(
        () =>
          new THREE.MeshBasicMaterial({
            color: route.color,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
      ),
    [route.color],
  );
  const packets = useRef<(THREE.Mesh | null)[]>([]);
  const progress = useRef(0);
  const visibility = useRef(0);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(
    () => () => {
      tube.dispose();
      lineMaterial.dispose();
      packetMaterials.forEach((material) => material.dispose());
    },
    [tube, lineMaterial, packetMaterials],
  );

  useEffect(() => {
    invalidate();
  }, [emphasized, running, reducedMotion, invalidate]);

  useFrame((_, delta) => {
    const goal = emphasized ? 1 : 0;
    if (reducedMotion) {
      visibility.current = goal;
    } else {
      const next = THREE.MathUtils.damp(
        visibility.current,
        goal,
        5,
        Math.min(delta, 0.1),
      );
      visibility.current = Math.abs(next - goal) < 0.002 ? goal : next;
    }
    const v = visibility.current;

    lineMaterial.opacity = v * 0.34;
    packetMaterials.forEach((material) => {
      material.opacity = v * (running ? 0.95 : 0.85);
    });

    const animated = running && !reducedMotion && v > 0.02;
    if (v > 0.02) {
      if (animated) {
        progress.current = (progress.current + delta * 0.52) % 1;
      }
      packets.current.forEach((mesh, index) => {
        if (!mesh) return;
        mesh.visible = true;
        const t = (progress.current + index / 3) % 1;
        curve.getPointAt(t, mesh.position);
        const scale = reducedMotion
          ? 1
          : 1 + Math.sin((progress.current * 7 + index) * Math.PI * 2) * 0.2;
        mesh.scale.setScalar(scale);
      });
    } else {
      packets.current.forEach((mesh) => {
        if (mesh) mesh.visible = false;
      });
    }

    const settled = Math.abs(visibility.current - goal) < 0.0001;
    if (animated || !settled) invalidate();
  });

  return (
    <group>
      <mesh geometry={tube} material={lineMaterial} />
      {[0, 1, 2].map((index) => (
        <mesh
          key={index}
          visible={false}
          material={packetMaterials[index]}
          ref={(node) => {
            packets.current[index] = node;
          }}
        >
          <sphereGeometry args={[0.058, 12, 12]} />
        </mesh>
      ))}
    </group>
  );
}

function WorkloadLight({
  running,
  reducedMotion,
  tower,
}: {
  running: boolean;
  reducedMotion: boolean;
  tower: boolean;
}) {
  const lightRef = useRef<THREE.PointLight>(null);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    invalidate();
  }, [running, reducedMotion, tower, invalidate]);

  useFrame((_, delta) => {
    const light = lightRef.current;
    if (!light) return;
    const idle = tower ? 34 : 16;
    const active = tower ? 150 : 70;
    const goal = running ? active : idle;
    if (reducedMotion) {
      light.intensity = goal;
      return;
    }
    const next = THREE.MathUtils.damp(light.intensity, goal, 4, Math.min(delta, 0.1));
    if (Math.abs(next - goal) < 0.01) {
      light.intensity = goal;
      return;
    }
    light.intensity = next;
    invalidate();
  });
  return (
    <pointLight
      ref={lightRef}
      position={tower ? [0.3, 16, 8.5] : [-0.6, 4.2, 0.6]}
      intensity={tower ? 34 : 16}
      distance={tower ? 36 : 18}
      decay={2}
      color="#7fc0ff"
    />
  );
}

function Dust({ lift = 0 }: { lift?: number }) {
  const positions = useMemo(() => {
    const array = new Float32Array(110 * 3);
    let seed = 1337;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 110; i += 1) {
      array[i * 3] = -10 + random() * 20;
      array[i * 3 + 1] = 0.6 + random() * 6;
      array[i * 3 + 2] = -7 + random() * 16;
    }
    return array;
  }, []);

  return (
    <group position={[0, lift, 0]}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#d7e6ff"
          size={0.035}
          sizeAttenuation
          transparent
          opacity={0.52}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

/** Softly fades a component's materials when the guided tour moves elsewhere. */
function DimGroup({
  dimmed,
  reducedMotion,
  children,
}: {
  dimmed: boolean;
  reducedMotion: boolean;
  children: ReactNode;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const factor = useRef(1);
  const applied = useRef(1);
  const invalidate = useThree((state) => state.invalidate);

  const apply = (value: number) => {
    const group = groupRef.current;
    if (!group) return;
    group.traverse((node) => {
      const mesh = node as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material) => {
        const mat = material as THREE.Material & {
          userData: { baseOpacity?: number; baseTransparent?: boolean };
        };
        if (mat.userData.baseOpacity === undefined) mat.userData.baseOpacity = mat.opacity ?? 1;
        if (mat.userData.baseTransparent === undefined) mat.userData.baseTransparent = mat.transparent;
        const base = mat.userData.baseOpacity;
        const shouldBeTransparent = mat.userData.baseTransparent || value < 0.985;
        if (mat.transparent !== shouldBeTransparent) {
          mat.transparent = shouldBeTransparent;
          mat.needsUpdate = true;
        }
        mat.opacity = base * value;
      });
    });
  };

  useEffect(() => {
    invalidate();
  }, [dimmed, reducedMotion, invalidate]);

  useFrame((_, delta) => {
    const target = dimmed ? 0.15 : 1;
    if (reducedMotion) {
      factor.current = target;
      if (Math.abs(applied.current - target) > 0.0001) {
        applied.current = target;
        apply(target);
      }
      return;
    }
    const next = THREE.MathUtils.damp(
      factor.current,
      target,
      6,
      Math.min(delta, 0.05),
    );
    if (Math.abs(next - target) < 0.002) {
      factor.current = target;
      if (Math.abs(applied.current - target) > 0.0001) {
        applied.current = target;
        apply(target);
      }
      return;
    }
    factor.current = next;
    if (Math.abs(next - applied.current) >= 0.002) {
      applied.current = next;
      apply(next);
    }
    invalidate();
  });

  return <group ref={groupRef}>{children}</group>;
}

type BoardAssemblyProps = {
  active: HardwareId;
  hovered: HardwareId | null;
  running: boolean;
  exploded: boolean;
  dimNonActive: boolean;
  reducedMotion: boolean;
  showRoutes: boolean;
  onSelect: (id: HardwareId) => void;
  onHover: (id: HardwareId | null) => void;
};

/** The AC-01 motherboard and its six selectable component models, in board space. */
function BoardAssembly({
  active,
  hovered,
  running,
  exploded,
  dimNonActive,
  reducedMotion,
  showRoutes,
  onSelect,
  onHover,
}: BoardAssemblyProps) {
  const partProps = (id: HardwareId) => ({
    active: active === id,
    hovered: hovered === id,
    running,
    exploded,
    reducedMotion,
    onSelect,
    onHover,
  });

  const isRouteEmphasized = (id: HardwareId) =>
    running || active === id || (active === "cpu" && id !== "power");

  return (
    <>
      <Board />
      <DimGroup dimmed={dimNonActive && active !== "cpu"} reducedMotion={reducedMotion}>
        <CpuModel {...partProps("cpu")} />
      </DimGroup>
      <DimGroup dimmed={dimNonActive && active !== "memory"} reducedMotion={reducedMotion}>
        <RamModel {...partProps("memory")} />
      </DimGroup>
      <DimGroup dimmed={dimNonActive && active !== "storage"} reducedMotion={reducedMotion}>
        <SsdModel {...partProps("storage")} />
      </DimGroup>
      <DimGroup dimmed={dimNonActive && active !== "fabric"} reducedMotion={reducedMotion}>
        <ChipsetModel {...partProps("fabric")} />
      </DimGroup>
      <DimGroup dimmed={dimNonActive && active !== "io"} reducedMotion={reducedMotion}>
        <IoModel {...partProps("io")} />
      </DimGroup>
      <DimGroup dimmed={dimNonActive && active !== "power"} reducedMotion={reducedMotion}>
        <VrmModel {...partProps("power")} />
      </DimGroup>

      {showRoutes &&
        ROUTES.map((route) => (
          <RoutePulse
            key={route.id}
            route={route}
            emphasized={isRouteEmphasized(route.id)}
            running={running}
            reducedMotion={reducedMotion}
          />
        ))}
    </>
  );
}

function SceneContents({
  active,
  focusId,
  focusNonce,
  view,
  running,
  preview = false,
  dimNonActive = false,
  reducedMotion,
  hovered,
  onSelect,
  onHover,
}: MachineSceneProps & {
  reducedMotion: boolean;
  hovered: HardwareId | null;
  onHover: (id: HardwareId | null) => void;
}) {
  const tower = view === "tower";
  const exploded = view === "exploded" || (preview && !tower);
  const shadowTexture = useMemo(() => createShadowTexture(), []);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => () => shadowTexture.dispose(), [shadowTexture]);
  useEffect(() => {
    invalidate();
  });

  return (
    <>
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={4.4}
            color="#cfe2ff"
            position={[0, 6, 0]}
            rotation-x={Math.PI / 2}
            scale={[14, 9, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#ffb35f"
            position={[-9, 2, 2]}
            rotation-y={Math.PI / 2}
            scale={[7, 5, 1]}
          />
          <Lightformer
            form="rect"
            intensity={3.2}
            color="#6aa9ff"
            position={[9, 3, -4]}
            rotation-y={-Math.PI / 2}
            scale={[7, 6, 1]}
          />
          <Lightformer form="rect" intensity={1.8} color="#9cc6ff" position={[0, 3, -10]} scale={[6, 3, 1]} />
        </group>
      </Environment>

      <ambientLight intensity={tower ? 0.4 : 0.32} color="#a9c2e6" />
      <directionalLight
        position={tower ? [-9, 30, 26] : [-7, 12, 8]}
        intensity={tower ? 2.3 : 2.15}
        color="#f1ead9"
      />
      <directionalLight
        position={tower ? [12, 22, 14] : [9, 6, -7]}
        intensity={tower ? 0.7 : 1.05}
        color={tower ? "#7fb4ff" : "#6aa9ff"}
      />
      <directionalLight position={[-10, 5, -8]} intensity={0.45} color="#ffb35f" />
      <WorkloadLight running={running} reducedMotion={reducedMotion} tower={tower} />

      {/* Fade the far edge of the workbench floor into the midnight backdrop. */}
      <fog attach="fog" args={tower ? ["#070d19", 40, 108] : ["#070d19", 26, 47]} />

      {/* workbench floor + contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.26, 0]} receiveShadow>
        <planeGeometry args={[tower ? 110 : 46, tower ? 110 : 46]} />
        <meshStandardMaterial
          color={tower ? "#060c17" : "#081120"}
          roughness={0.94}
          metalness={0.06}
        />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={tower ? [0.3, -0.252, 1.2] : [0, -0.252, 0]}
      >
        <planeGeometry args={tower ? [32, 24] : [19.5, 15.5]} />
        <meshBasicMaterial map={shadowTexture} transparent depthWrite={false} />
      </mesh>

      <BoardYaw reducedMotion={reducedMotion}>
        {tower ? (
          <>
            <group position={TOWER_BOARD_ORIGIN} rotation={TOWER_BOARD_ROTATION}>
              <BoardAssembly
                active={active}
                hovered={hovered}
                running={running}
                exploded={false}
                dimNonActive={dimNonActive}
                reducedMotion={reducedMotion}
                showRoutes={false}
                onSelect={onSelect}
                onHover={onHover}
              />
            </group>
            <TowerBuild
              active={active}
              hovered={hovered}
              running={running}
              reducedMotion={reducedMotion}
              onSelect={onSelect}
              onHover={onHover}
            />
          </>
        ) : (
          <BoardAssembly
            active={active}
            hovered={hovered}
            running={running}
            exploded={exploded}
            dimNonActive={dimNonActive}
            reducedMotion={reducedMotion}
            showRoutes
            onSelect={onSelect}
            onHover={onHover}
          />
        )}
      </BoardYaw>

      <Dust lift={tower ? 11 : 0} />
      <CameraRig
        focusId={focusId}
        focusNonce={focusNonce}
        view={view}
        preview={preview}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

export default function MachineScene(props: MachineSceneProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [hovered, setHovered] = useState<HardwareId | null>(null);
  useCursor(hovered !== null);

  return (
    <div
      className="scene-shell"
      onWheelCapture={(event) => {
        // Let the page scroll normally; zoom the view only with Ctrl/⌘ + wheel.
        if (!event.ctrlKey && !event.metaKey) event.stopPropagation();
      }}
    >
      <Canvas
        frameloop="demand"
        dpr={[1, 1.35]}
        camera={{ fov: 33, near: 0.1, far: 190, position: [8.5, 10.15, 11.8] }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          stencil: false,
        }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.04;
          gl.shadowMap.enabled = false;
          gl.domElement.addEventListener("webglcontextlost", (event) => {
            event.preventDefault();
            props.onContextLost();
          });
        }}
      >
        <SceneContents
          {...props}
          dimNonActive={props.dimNonActive ?? false}
          reducedMotion={reducedMotion}
          hovered={hovered}
          onHover={setHovered}
        />
      </Canvas>
    </div>
  );
}

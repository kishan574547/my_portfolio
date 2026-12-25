import { Canvas, useFrame } from "@react-three/fiber";
import { Icosahedron, TorusKnot, Points, PointMaterial } from "@react-three/drei";
import { useMemo, useRef, useEffect, useState } from "react";
import type { Group, Points as ThreePoints } from "three";

interface ScenePalette {
  main: string;
  glow: string;
  light: string;
}

const DEFAULT_PALETTE: ScenePalette = { main: "#4338ca", glow: "#8b5cf6", light: "#c4b5fd" };

const SCENE_THEMES: Record<string, ScenePalette> = {
  "default-gold": { main: "#b45309", glow: "#eab308", light: "#fef08a" },
  "ocean-blue": { main: "#0284c7", glow: "#0ea5e9", light: "#7dd3fc" },
  "rose-pink": { main: "#be123c", glow: "#f43f5e", light: "#fca5a5" },
  "emerald-green": { main: "#047857", glow: "#10b981", light: "#6ee7b7" },
  "royal-purple": DEFAULT_PALETTE,
  "sunset-orange": { main: "#c2410c", glow: "#f97316", light: "#fdba74" },
  "cyan-neon": { main: "#0e7490", glow: "#06b6d4", light: "#67e8f9" },
  "cherry-red": { main: "#b91c1c", glow: "#ef4444", light: "#fca5a5" },
};

function Starfield({ glowColor }: { glowColor: string }) {
  const ref = useRef<ThreePoints>(null);
  const positions = useMemo(() => {
    const count = 600;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 6 + Math.random() * 10;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6;
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.02;
    }
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        opacity={0.45}
        color={glowColor}
        size={0.035}
        sizeAttenuation
        depthWrite={false}
      />
    </Points>
  );
}

function Cluster({ colors }: { colors: ScenePalette }) {
  const group = useRef<Group>(null);

  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.07;
    const { x, y } = state.pointer;
    group.current.rotation.x += (y * 0.16 - group.current.rotation.x) * 0.04;
    group.current.position.x += (x * 0.45 - group.current.position.x) * 0.04;
  });

  return (
    <group ref={group}>
      <TorusKnot args={[0.95, 0.24, 160, 28]} position={[0, 0.45, -1.6]}>
        <meshStandardMaterial color={colors.main} roughness={0.42} metalness={0.65} />
      </TorusKnot>

      <Icosahedron args={[0.4, 0]} position={[3.2, 1.35, -1.4]}>
        <meshStandardMaterial color={colors.light} roughness={0.28} metalness={0.7} wireframe />
      </Icosahedron>

      <Icosahedron args={[0.48, 0]} position={[-3.2, -1.4, -1.0]}>
        <meshStandardMaterial color={colors.glow} roughness={0.45} metalness={0.6} wireframe />
      </Icosahedron>
    </group>
  );
}

export default function HeroScene() {
  const [sceneColors, setSceneColors] = useState<ScenePalette>(() => {
    if (typeof window === "undefined") return DEFAULT_PALETTE;
    const savedId = localStorage.getItem("portfolio_theme") || "royal-purple";
    return SCENE_THEMES[savedId] ?? DEFAULT_PALETTE;
  });

  useEffect(() => {
    const handleThemeChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ id?: string }>;
      const themeId =
        customEvent.detail?.id || localStorage.getItem("portfolio_theme") || "royal-purple";
      const next = SCENE_THEMES[themeId];
      if (next) {
        setSceneColors(next);
      }
    };

    window.addEventListener("theme-changed", handleThemeChange);
    return () => window.removeEventListener("theme-changed", handleThemeChange);
  }, []);

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6], fov: 48 }}
      gl={{ antialias: true, alpha: true }}
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 5, 5]} intensity={1.8} color={sceneColors.light} />
      <directionalLight position={[-4, -3, 2]} intensity={0.75} color={sceneColors.glow} />
      <Starfield glowColor={sceneColors.glow} />
      <Cluster colors={sceneColors} />
    </Canvas>
  );
}

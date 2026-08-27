import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Icosahedron, TorusKnot, Points, PointMaterial } from "@react-three/drei";
import { useMemo, useRef, useEffect, useState } from "react";
import type { Group, Points as ThreePoints } from "three";

const SCENE_THEMES: Record<string, { main: string; glow: string; light: string }> = {
  "default-gold": { main: "#b45309", glow: "#eab308", light: "#fef08a" },
  "ocean-blue": { main: "#0284c7", glow: "#0ea5e9", light: "#7dd3fc" },
  "rose-pink": { main: "#be123c", glow: "#f43f5e", light: "#fca5a5" },
  "emerald-green": { main: "#047857", glow: "#10b981", light: "#6ee7b7" },
  "royal-purple": { main: "#4338ca", glow: "#8b5cf6", light: "#c4b5fd" },
  "sunset-orange": { main: "#c2410c", glow: "#f97316", light: "#fdba74" },
  "cyan-neon": { main: "#0e7490", glow: "#06b6d4", light: "#67e8f9" },
  "cherry-red": { main: "#b91c1c", glow: "#ef4444", light: "#fca5a5" },
};

function Starfield({ glowColor }: { glowColor: string }) {
  const ref = useRef<ThreePoints>(null);
  const positions = useMemo(() => {
    const count = 900;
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
      ref.current.rotation.y += delta * 0.03;
      ref.current.rotation.x += delta * 0.008;
    }
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial transparent color={glowColor} size={0.045} sizeAttenuation depthWrite={false} />
    </Points>
  );
}

function Cluster({ colors }: { colors: { main: string; glow: string; light: string } }) {
  const group = useRef<Group>(null);

  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.12;
    const { x, y } = state.pointer;
    group.current.rotation.x += (y * 0.25 - group.current.rotation.x) * 0.04;
    group.current.position.x += (x * 0.6 - group.current.position.x) * 0.04;
  });

  return (
    <group ref={group}>
      <Float speed={1.2} rotationIntensity={0.5} floatIntensity={1.0}>
        <TorusKnot args={[0.95, 0.25, 180, 32]} position={[0, 0.5, -1.4]}>
          <meshStandardMaterial
            color={colors.main}
            emissive={colors.glow}
            emissiveIntensity={0.25}
            roughness={0.3}
            metalness={0.8}
          />
        </TorusKnot>
      </Float>

      <Float speed={1.8} rotationIntensity={1} floatIntensity={1.5}>
        <Icosahedron args={[0.42, 0]} position={[3.2, 1.4, -1.2]}>
          <meshStandardMaterial color={colors.light} roughness={0.15} metalness={0.9} wireframe />
        </Icosahedron>
      </Float>

      <Float speed={1.5} rotationIntensity={1.1} floatIntensity={1.4}>
        <Icosahedron args={[0.52, 0]} position={[-3.2, -1.5, -0.8]}>
          <meshStandardMaterial
            color={colors.glow}
            emissive={colors.main}
            emissiveIntensity={0.4}
            roughness={0.35}
            metalness={0.7}
          />
        </Icosahedron>
      </Float>
    </group>
  );
}

export default function HeroScene() {
  const [sceneColors, setSceneColors] = useState(() => {
    if (typeof window === "undefined") return SCENE_THEMES["royal-purple"];
    const savedId = localStorage.getItem("portfolio_theme") || "royal-purple";
    return SCENE_THEMES[savedId] || SCENE_THEMES["royal-purple"];
  });

  useEffect(() => {
    const handleThemeChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      const themeId = customEvent.detail?.id || localStorage.getItem("portfolio_theme") || "royal-purple";
      if (SCENE_THEMES[themeId]) {
        setSceneColors(SCENE_THEMES[themeId]);
      }
    };

    window.addEventListener("theme-changed", handleThemeChange);
    return () => window.removeEventListener("theme-changed", handleThemeChange);
  }, []);

  return (
    <Canvas
      dpr={[1, 1.6]}
      camera={{ position: [0, 0, 6], fov: 48 }}
      gl={{ antialias: true, alpha: true }}
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 5, 5]} intensity={2.4} color={sceneColors.light} />
      <pointLight position={[-5, -3, 2]} intensity={30} color={sceneColors.glow} />
      <Starfield glowColor={sceneColors.glow} />
      <Cluster colors={sceneColors} />
    </Canvas>
  );
}


"use client";

import { Float, RoundedBox, useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { type ReactNode, Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import { brand } from "@/config/brand";

const C = {
  black: new THREE.Color(brand.colors.midnightBlack.hex),
  charcoal: new THREE.Color(brand.colors.charcoal.hex),
  card: new THREE.Color(brand.neutrals.card),
  purple: new THREE.Color(brand.colors.electricPurple.hex),
  violet: new THREE.Color(brand.colors.violet.hex),
  blue: new THREE.Color(brand.colors.electricBlue.hex),
  white: new THREE.Color(brand.colors.pureWhite.hex),
};

/** Seeded random so the circuit layout is identical on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/* ------------------------------------------------------------------ */
/* Circuit board: grid, traces and travelling light pulses             */
/* ------------------------------------------------------------------ */

type Trace = { points: THREE.Vector3[]; lengths: number[]; total: number; color: THREE.Color };

function buildTraces(): Trace[] {
  const rand = seeded(7);
  const traces: Trace[] = [];
  const y = -0.11;
  const sides = [
    { axis: "x", sign: 1 },
    { axis: "x", sign: -1 },
    { axis: "z", sign: 1 },
    { axis: "z", sign: -1 },
  ] as const;

  for (const side of sides) {
    for (let i = 0; i < 5; i++) {
      const offset = -1.1 + i * 0.55 + (rand() - 0.5) * 0.1;
      const start =
        side.axis === "x"
          ? new THREE.Vector3(side.sign * 1.75, y, offset)
          : new THREE.Vector3(offset, y, side.sign * 1.75);
      const points = [start.clone()];
      let current = start.clone();
      let outward = true;
      const segments = 2 + Math.floor(rand() * 3);
      for (let s = 0; s < segments; s++) {
        const length = 0.6 + rand() * 2.2;
        const next = current.clone();
        if (outward) {
          if (side.axis === "x") next.x += side.sign * length;
          else next.z += side.sign * length;
        } else {
          const turn = (rand() > 0.5 ? 1 : -1) * length * 0.6;
          if (side.axis === "x") next.z += turn;
          else next.x += turn;
        }
        points.push(next);
        current = next;
        outward = !outward;
      }
      const lengths = points.slice(1).map((p, k) => p.distanceTo(points[k]));
      traces.push({
        points,
        lengths,
        total: lengths.reduce((a, b) => a + b, 0),
        color: [C.violet, C.purple, C.blue][Math.floor(rand() * 3)],
      });
    }
  }
  return traces;
}

function pointAlong(trace: Trace, t: number, target: THREE.Vector3) {
  let distance = t * trace.total;
  for (let i = 0; i < trace.lengths.length; i++) {
    if (distance <= trace.lengths[i]) {
      return target.lerpVectors(trace.points[i], trace.points[i + 1], distance / trace.lengths[i]);
    }
    distance -= trace.lengths[i];
  }
  return target.copy(trace.points[trace.points.length - 1]);
}

function Board({ animate }: { animate: boolean }) {
  const traces = useMemo(() => buildTraces(), []);

  const grid = useMemo(() => {
    const size = 16;
    const step = 0.55;
    const positions: number[] = [];
    for (let v = -size / 2; v <= size / 2; v += step) {
      positions.push(-size / 2, -0.12, v, size / 2, -0.12, v, v, -0.12, -size / 2, v, -0.12, size / 2);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    const material = new THREE.LineBasicMaterial({ color: C.purple, transparent: true, opacity: 0.12 });
    return new THREE.LineSegments(geometry, material);
  }, []);

  const lines = useMemo(
    () =>
      traces.map((trace) => {
        const geometry = new THREE.BufferGeometry().setFromPoints(trace.points);
        const material = new THREE.LineBasicMaterial({
          color: trace.color,
          transparent: true,
          opacity: 0.55,
        });
        return new THREE.Line(geometry, material);
      }),
    [traces],
  );

  const pads = useMemo(() => traces.map((trace) => trace.points[trace.points.length - 1]), [traces]);

  const pulses = useRef<THREE.Mesh[]>([]);
  const timing = useMemo(() => {
    const rand = seeded(42);
    return traces.map(() => ({ offset: rand(), speed: 0.12 + rand() * 0.22 }));
  }, [traces]);

  useFrame(({ clock }) => {
    if (!animate) return;
    const time = clock.getElapsedTime();
    pulses.current.forEach((mesh, i) => {
      if (!mesh) return;
      // Pulses travel inwards, from the pad towards the chip.
      const t = 1 - ((time * timing[i].speed + timing[i].offset) % 1);
      pointAlong(traces[i], t, mesh.position);
      const scale = 0.6 + Math.sin(t * Math.PI) * 0.6;
      mesh.scale.setScalar(scale);
    });
  });

  return (
    <group>
      <primitive object={grid} />
      {lines.map((line, i) => (
        <primitive key={i} object={line} />
      ))}
      {pads.map((pad, i) => (
        <mesh key={i} position={pad} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.16, 0.16]} />
          <meshBasicMaterial color={traces[i].color} transparent opacity={0.8} toneMapped={false} />
        </mesh>
      ))}
      {traces.map((trace, i) => (
        <mesh
          key={i}
          ref={(mesh) => {
            if (mesh) pulses.current[i] = mesh;
          }}
          position={trace.points[0]}
        >
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshBasicMaterial color={trace.color.clone().multiplyScalar(4)} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* The chip, crowned with the TOPAIMA "A" mark                         */
/* ------------------------------------------------------------------ */

function Chip({ animate }: { animate: boolean }) {
  const mark = useTexture(brand.assets.mark.src, (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
  });

  // One shared material so all four frame edges glow in sync.
  const frameMaterial = useMemo(
    () => new THREE.MeshBasicMaterial({ color: C.violet, toneMapped: false }),
    [],
  );
  const glowLight = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    const pulse = animate ? 0.5 + Math.sin(clock.getElapsedTime() * 1.6) * 0.5 : 0.7;
    frameMaterial.color
      .copy(C.violet)
      .lerp(C.blue, pulse * 0.6)
      .multiplyScalar(2.2 + pulse * 1.6);
    if (glowLight.current) glowLight.current.intensity = 10 + pulse * 10;
  });

  const pins = useMemo(() => {
    const result: { position: [number, number, number]; rotation: number }[] = [];
    for (let i = 0; i < 9; i++) {
      const offset = -1.2 + i * 0.3;
      result.push({ position: [1.66, 0.02, offset], rotation: 0 });
      result.push({ position: [-1.66, 0.02, offset], rotation: 0 });
      result.push({ position: [offset, 0.02, 1.66], rotation: Math.PI / 2 });
      result.push({ position: [offset, 0.02, -1.66], rotation: Math.PI / 2 });
    }
    return result;
  }, []);

  const markAspect = brand.assets.mark.width / brand.assets.mark.height;
  const frameSize = 2.25;
  const bar = 0.05;

  return (
    <group>
      {/* Substrate */}
      <RoundedBox args={[3.2, 0.16, 3.2]} radius={0.1} smoothness={4}>
        <meshStandardMaterial color={C.charcoal} metalness={0.75} roughness={0.35} />
      </RoundedBox>
      {/* Pins */}
      {pins.map((pin, i) => (
        <mesh key={i} position={pin.position} rotation-y={pin.rotation}>
          <boxGeometry args={[0.22, 0.05, 0.08]} />
          <meshStandardMaterial
            color={C.violet}
            emissive={C.purple}
            emissiveIntensity={0.5}
            metalness={0.9}
            roughness={0.3}
          />
        </mesh>
      ))}
      {/* Die body */}
      <RoundedBox args={[2.6, 0.32, 2.6]} radius={0.14} smoothness={4} position={[0, 0.24, 0]}>
        <meshStandardMaterial color={C.card} metalness={0.6} roughness={0.25} />
      </RoundedBox>
      {/* Glowing frame */}
      <group position={[0, 0.41, 0]}>
        {[
          { p: [0, 0, frameSize / 2], s: [frameSize + bar, bar, bar] },
          { p: [0, 0, -frameSize / 2], s: [frameSize + bar, bar, bar] },
          { p: [frameSize / 2, 0, 0], s: [bar, bar, frameSize] },
          { p: [-frameSize / 2, 0, 0], s: [bar, bar, frameSize] },
        ].map((edge, i) => (
          <mesh key={i} position={edge.p as [number, number, number]} material={frameMaterial}>
            <boxGeometry args={edge.s as [number, number, number]} />
          </mesh>
        ))}
      </group>
      {/* Inner face */}
      <mesh position={[0, 0.405, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[frameSize - 0.1, frameSize - 0.1]} />
        <meshStandardMaterial color={C.black} metalness={0.4} roughness={0.5} />
      </mesh>
      {/* TOPAIMA mark */}
      <mesh position={[0, 0.42, 0.02]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.55, 1.55 / markAspect]} />
        <meshBasicMaterial
          map={mark}
          transparent
          color={C.white.clone().multiplyScalar(1.8)}
          toneMapped={false}
        />
      </mesh>
      <pointLight ref={glowLight} position={[0, 1.2, 0]} color={C.purple} distance={6} decay={1.6} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Particles and camera rig                                            */
/* ------------------------------------------------------------------ */

function Particles({ animate }: { animate: boolean }) {
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const rand = seeded(3);
    const count = 260;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 12;
      positions[i * 3 + 1] = rand() * 5;
      positions[i * 3 + 2] = (rand() - 0.5) * 12;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame((_, delta) => {
    if (!animate || !points.current) return;
    const position = points.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < position.count; i++) {
      let y = position.getY(i) + delta * 0.18;
      if (y > 5) y = 0;
      position.setY(i, y);
    }
    position.needsUpdate = true;
  });

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial
        size={0.035}
        color={C.violet.clone().multiplyScalar(2)}
        transparent
        opacity={0.75}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

function Rig({ children, animate }: { children: ReactNode; animate: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { width } = useThree((state) => state.viewport);
  const scale = Math.min(1, Math.max(0.62, width / 9));
  const intro = useRef(0);

  useFrame(({ pointer }, delta) => {
    if (!group.current) return;
    intro.current = Math.min(1, intro.current + delta * 0.6);
    const ease = 1 - Math.pow(1 - intro.current, 3);
    const targetY = animate ? pointer.x * 0.35 : 0;
    const targetX = animate ? -pointer.y * 0.12 : 0;
    group.current.rotation.y = THREE.MathUtils.lerp(
      group.current.rotation.y,
      targetY - 0.25 + (1 - ease) * 0.9,
      0.06,
    );
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, targetX, 0.06);
    group.current.scale.setScalar(scale * (0.85 + ease * 0.15));
    group.current.position.y = (1 - ease) * -0.6;
  });

  return <group ref={group}>{children}</group>;
}

/* ------------------------------------------------------------------ */

export default function ChipScene({ active, animate }: { active: boolean; animate: boolean }) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [6.4, 6.2, 6.4], fov: 32, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={active ? (animate ? "always" : "demand") : "never"}
      onCreated={({ camera }) => camera.lookAt(0, -0.3, 0)}
    >
      <fog attach="fog" args={[C.black, 9, 18]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 8, 2]} intensity={1.2} color={C.blue} />
      <directionalLight position={[-6, 4, -4]} intensity={0.8} color={C.purple} />
      <Suspense fallback={null}>
        <Rig animate={animate}>
          <Board animate={animate} />
          <Float
            speed={animate ? 1.6 : 0}
            rotationIntensity={0}
            floatIntensity={0.35}
            floatingRange={[0, 0.25]}
          >
            <Chip animate={animate} />
          </Float>
          <Particles animate={animate} />
        </Rig>
      </Suspense>
      <EffectComposer>
        <Bloom
          mipmapBlur
          intensity={1.15}
          luminanceThreshold={0.35}
          luminanceSmoothing={0.25}
          radius={0.75}
        />
      </EffectComposer>
    </Canvas>
  );
}

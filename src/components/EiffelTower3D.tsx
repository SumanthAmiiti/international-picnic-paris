"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";

interface TiltState {
  x: number;
  y: number;
}

function eiffelRadius(t: number): number {
  // Exponential concave sweep matching the Eiffel Tower silhouette
  return 0.055 + 1.48 * Math.pow(1 - t, 2.35);
}

function buildEiffelLatticeGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const yMin = -2.25;
  const yMax = 2.85;
  const height = yMax - yMin;
  const tiers = 24;

  const pushSegment = (
    x1: number,
    y1: number,
    z1: number,
    x2: number,
    y2: number,
    z2: number
  ) => {
    positions.push(x1, y1, z1, x2, y2, z2);
  };

  for (let i = 0; i < tiers; i++) {
    const t0 = i / tiers;
    const t1 = (i + 1) / tiers;
    const y0 = yMin + t0 * height;
    const y1 = yMin + t1 * height;
    const r0 = eiffelRadius(t0);
    const r1 = eiffelRadius(t1);

    const corners0: [number, number][] = [
      [-r0, -r0],
      [r0, -r0],
      [r0, r0],
      [-r0, r0],
    ];
    const corners1: [number, number][] = [
      [-r1, -r1],
      [r1, -r1],
      [r1, r1],
      [-r1, r1],
    ];

    for (let f = 0; f < 4; f++) {
      const next = (f + 1) % 4;
      const [ax0, az0] = corners0[f];
      const [bx0, bz0] = corners0[next];
      const [ax1, az1] = corners1[f];
      const [bx1, bz1] = corners1[next];

      // Main corner spine
      pushSegment(ax0, y0, az0, ax1, y1, az1);

      // Horizontal ring beam
      pushSegment(ax0, y0, az0, bx0, y0, bz0);

      // Diagonal X-bracing on each face (skip lowest open arch region for outer middle)
      if (i >= 3) {
        pushSegment(ax0, y0, az0, bx1, y1, bz1);
        pushSegment(bx0, y0, bz0, ax1, y1, az1);
      } else {
        // Leg pillars + arch lattice at the lower legs
        const innerScale = 0.52;
        const iax0 = ax0 * innerScale;
        const iaz0 = az0 * innerScale;
        const iax1 = ax1 * innerScale;
        const iaz1 = az1 * innerScale;
        pushSegment(iax0, y0, iaz0, iax1, y1, iaz1);
        pushSegment(ax0, y0, az0, iax1, y1, iaz1);
        pushSegment(iax0, y0, iaz0, ax1, y1, az1);
      }
    }
  }

  // Semicircular base arches under the 1st observation deck
  const archBaseY = yMin + 0.08 * height;
  const archPeakY = yMin + 0.21 * height;
  const archSpanR = eiffelRadius(0.11) * 0.85;
  const archSegments = 16;

  for (let f = 0; f < 4; f++) {
    for (let s = 0; s < archSegments; s++) {
      const a0 = (s / archSegments) * Math.PI;
      const a1 = ((s + 1) / archSegments) * Math.PI;

      const u0 = Math.cos(a0) * archSpanR;
      const v0 = archBaseY + Math.sin(a0) * (archPeakY - archBaseY);
      const u1 = Math.cos(a1) * archSpanR;
      const v1 = archBaseY + Math.sin(a1) * (archPeakY - archBaseY);

      if (f === 0) pushSegment(u0, v0, archSpanR, u1, v1, archSpanR);
      if (f === 1) pushSegment(u0, v0, -archSpanR, u1, v1, -archSpanR);
      if (f === 2) pushSegment(archSpanR, v0, u0, archSpanR, v1, u1);
      if (f === 3) pushSegment(-archSpanR, v0, u0, -archSpanR, v1, u1);
    }
  }

  // Antenna spire
  pushSegment(0, yMax, 0, 0, yMax + 0.62, 0);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  return geometry;
}

function EiffelStructure({
  tiltRef,
  reducedMotion,
}: {
  tiltRef: React.MutableRefObject<TiltState>;
  reducedMotion: boolean;
}) {
  const towerGroupRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Group>(null);

  const latticeGeometry = useMemo(() => buildEiffelLatticeGeometry(), []);

  useEffect(() => {
    return () => {
      latticeGeometry.dispose();
    };
  }, [latticeGeometry]);

  const decks = useMemo(
    () => [
      { t: 0.23, thickness: 0.085, overhang: 1.14 },
      { t: 0.45, thickness: 0.075, overhang: 1.18 },
      { t: 0.86, thickness: 0.065, overhang: 1.35 },
    ],
    []
  );

  useFrame((state, delta) => {
    const group = towerGroupRef.current;
    if (!group) return;

    if (!reducedMotion) {
      group.rotation.y += delta * 0.24;
    }

    const targetRotX = tiltRef.current.y * 0.16;
    const targetRotZ = -tiltRef.current.x * 0.16;
    const targetPosX = tiltRef.current.x * 0.22;
    const targetPosY = -0.15 + tiltRef.current.y * 0.12;

    group.rotation.x = THREE.MathUtils.lerp(
      group.rotation.x,
      targetRotX,
      0.06
    );
    group.rotation.z = THREE.MathUtils.lerp(
      group.rotation.z,
      targetRotZ,
      0.06
    );
    group.position.x = THREE.MathUtils.lerp(
      group.position.x,
      targetPosX,
      0.06
    );
    group.position.y = THREE.MathUtils.lerp(
      group.position.y,
      targetPosY,
      0.06
    );

    if (beaconRef.current && !reducedMotion) {
      beaconRef.current.rotation.y = state.clock.elapsedTime * 1.1;
    }
  });

  const yMin = -2.25;
  const height = 5.1;

  return (
    <group ref={towerGroupRef} position={[0, -0.15, 0]}>
      {/* Primary golden Eiffel lattice */}
      <lineSegments geometry={latticeGeometry}>
        <lineBasicMaterial
          color="#f6d98a"
          transparent
          opacity={0.92}
        />
      </lineSegments>

      {/* Subtle warm copper inner lattice for extra depth */}
      <lineSegments geometry={latticeGeometry} scale={[0.965, 0.996, 0.965]}>
        <lineBasicMaterial
          color="#d69c46"
          transparent
          opacity={0.35}
        />
      </lineSegments>

      {/* Observation Decks */}
      {decks.map((deck) => {
        const y = yMin + deck.t * height;
        const size = eiffelRadius(deck.t) * 2 * deck.overhang;
        return (
          <group key={deck.t} position={[0, y, 0]}>
            <mesh>
              <boxGeometry args={[size, deck.thickness, size]} />
              <meshStandardMaterial
                color="#1c274d"
                emissive="#f6d98a"
                emissiveIntensity={0.38}
                metalness={0.8}
                roughness={0.25}
              />
            </mesh>
            <mesh position={[0, deck.thickness * 0.55, 0]}>
              <boxGeometry args={[size * 1.03, 0.018, size * 1.03]} />
              <meshBasicMaterial color="#f6d98a" transparent opacity={0.75} />
            </mesh>
          </group>
        );
      })}

      {/* 4 solid corner plinths at the Champ de Mars base */}
      {[
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([sx, sz], idx) => {
        const rBase = eiffelRadius(0);
        return (
          <mesh
            key={idx}
            position={[sx * rBase, yMin - 0.04, sz * rBase]}
          >
            <boxGeometry args={[0.34, 0.12, 0.34]} />
            <meshStandardMaterial
              color="#192344"
              emissive="#f6d98a"
              emissiveIntensity={0.25}
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>
        );
      })}

      {/* Summit beacon & sweeping Parisian light beams */}
      <group ref={beaconRef} position={[0, 2.85 + 0.58, 0]}>
        <mesh>
          <sphereGeometry args={[0.075, 16, 16]} />
          <meshBasicMaterial color="#fff7d6" />
        </mesh>
        <mesh position={[0, 0, 1.55]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.45, 3.1, 20, 1, true]} />
          <meshBasicMaterial
            color="#f6d98a"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh position={[0, 0, -1.55]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.45, 3.1, 20, 1, true]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.12}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* Tricolor Paris aura rings at the base */}
      <mesh position={[0, yMin - 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.9, 2.02, 64]} />
        <meshBasicMaterial
          color="#3b82f6"
          transparent
          opacity={0.42}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, yMin - 0.11, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.16, 2.26, 64]} />
        <meshBasicMaterial
          color="#f6d98a"
          transparent
          opacity={0.34}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, yMin - 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.4, 2.5, 64]} />
        <meshBasicMaterial
          color="#d6293a"
          transparent
          opacity={0.38}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

export function EiffelTower3D({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const tiltRef = useRef<TiltState>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      tiltRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      tiltRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      const nx = THREE.MathUtils.clamp(e.gamma / 35, -1, 1);
      const ny = THREE.MathUtils.clamp((e.beta - 45) / 35, -1, 1);
      tiltRef.current.x = nx;
      tiltRef.current.y = ny;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("deviceorientation", handleOrientation, {
      passive: true,
    });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("deviceorientation", handleOrientation);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative h-full w-full select-none"
    >
      {/* Ambient radial glow behind the 3D tower */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(246,217,138,0.22)_0%,rgba(59,130,246,0.12)_45%,rgba(214,41,58,0.06)_70%,transparent_80%)] blur-2xl sm:h-[460px] sm:w-[460px]" />
      </div>

      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.55, 7.6], fov: 44 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        className="h-full w-full"
      >
        <ambientLight intensity={0.75} color="#dbeafe" />
        <pointLight position={[4, 5, 5]} intensity={2.2} color="#f6d98a" />
        <pointLight position={[-4, 1, 3]} intensity={1.4} color="#3b82f6" />
        <pointLight position={[0, -3, 3]} intensity={1.1} color="#d6293a" />

        <EiffelStructure tiltRef={tiltRef} reducedMotion={reducedMotion} />

        <Sparkles
          count={reducedMotion ? 35 : 85}
          scale={[7, 7, 5]}
          size={2.3}
          speed={reducedMotion ? 0 : 0.35}
          opacity={0.75}
          color="#f6d98a"
        />
        <Sparkles
          count={reducedMotion ? 20 : 45}
          scale={[8, 7, 6]}
          size={1.8}
          speed={reducedMotion ? 0 : 0.25}
          opacity={0.55}
          color="#38bdf8"
        />
      </Canvas>
    </div>
  );
}

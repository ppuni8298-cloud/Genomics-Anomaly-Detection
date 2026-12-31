'use client';

import React, { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export interface NucleotideSelection {
  id: number;
  strand: 'A' | 'B';
  base: 'A' | 'T' | 'G' | 'C';
  complement: 'A' | 'T' | 'G' | 'C';
  hydrogenBonds: 2 | 3;
  locus: string;
  molarMass: string;
}

const BASE_SEQUENCE: Array<{ base: 'A' | 'T' | 'G' | 'C'; comp: 'A' | 'T' | 'G' | 'C'; bonds: 2 | 3; mass: string }> = [
  { base: 'A', comp: 'T', bonds: 2, mass: '313.2 g/mol' },
  { base: 'G', comp: 'C', bonds: 3, mass: '329.2 g/mol' },
  { base: 'T', comp: 'A', bonds: 2, mass: '304.2 g/mol' },
  { base: 'C', comp: 'G', bonds: 3, mass: '289.2 g/mol' },
];

interface DnaHelixSceneProps {
  reducedMotion?: boolean;
  selectedId?: number | null;
  onSelectNucleotide?: (info: NucleotideSelection) => void;
}

export function DnaHelixScene({
  reducedMotion = false,
  selectedId = null,
  onSelectNucleotide,
}: DnaHelixSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const { viewport } = useThree();

  // Track mouse coordinates for desktop parallax
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const normalizedX = (event.clientX / window.innerWidth) * 2 - 1;
      const normalizedY = -(event.clientY / window.innerHeight) * 2 + 1;
      mouseRef.current.targetX = normalizedX * 0.4;
      mouseRef.current.targetY = normalizedY * 0.4;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Generate DNA Double Helix geometry data
  const { strandA, strandB, rungs } = useMemo(() => {
    const count = 28;
    const radius = 1.35;
    const heightSpread = 0.24;
    const twistFactor = 0.38;

    const sA: { position: [number, number, number]; id: number }[] = [];
    const sB: { position: [number, number, number]; id: number }[] = [];
    const connectingRungs: {
      position: [number, number, number];
      rotation: [number, number, number];
      length: number;
      id: number;
    }[] = [];

    for (let i = 0; i < count; i++) {
      const angle = i * twistFactor;
      const y = (i - count / 2) * heightSpread;

      const xA = Math.cos(angle) * radius;
      const zA = Math.sin(angle) * radius;

      const xB = Math.cos(angle + Math.PI) * radius;
      const zB = Math.sin(angle + Math.PI) * radius;

      sA.push({ position: [xA, y, zA], id: i });
      sB.push({ position: [xB, y, zB], id: i });

      // Midpoint between the two strands for the nucleotide rung
      const midX = (xA + xB) / 2;
      const midY = y;
      const midZ = (zA + zB) / 2;

      // Direction vector
      const dx = xB - xA;
      const dz = zB - zA;
      const length = Math.sqrt(dx * dx + dz * dz);
      const rotY = -Math.atan2(dz, dx);

      connectingRungs.push({
        position: [midX, midY, midZ],
        rotation: [0, rotY, Math.PI / 2],
        length,
        id: i,
      });
    }

    return { strandA: sA, strandB: sB, rungs: connectingRungs };
  }, []);

  // Ambient floating background particles (deterministic pure coords)
  const particlePositions = useMemo(() => {
    const pCount = 70;
    const positions = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const hash1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
      const hash2 = Math.sin(i * 78.233 + 4.56) * 43758.5453;
      const hash3 = Math.sin(i * 39.425 + 7.89) * 43758.5453;
      positions[i * 3] = ((hash1 - Math.floor(hash1)) - 0.5) * 8;
      positions[i * 3 + 1] = ((hash2 - Math.floor(hash2)) - 0.5) * 9;
      positions[i * 3 + 2] = ((hash3 - Math.floor(hash3)) - 0.5) * 6;
    }
    return positions;
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    if (!reducedMotion) {
      // Smooth mouse follow
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05;

      // Gentle continuous rotation & floating
      groupRef.current.rotation.y += delta * 0.45;
      groupRef.current.rotation.x = 0.15 + mouseRef.current.y * 0.3;
      groupRef.current.rotation.z = mouseRef.current.x * 0.2;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.12;

      if (particlesRef.current) {
        particlesRef.current.rotation.y += delta * 0.08;
      }
    }
  });

  // Responsive scale based on viewport width
  const scale = viewport.width < 5 ? 0.75 : 1.0;

  return (
    <>
      {/* Lighting tailored to cyan & neon violet palette */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 6, 4]} intensity={0.8} color="#F8FAFC" />
      <pointLight position={[-3, 2, 3]} intensity={3.5} distance={8} color="#28D7FF" />
      <pointLight position={[3, -2, -3]} intensity={4.0} distance={8} color="#8B5CF6" />
      <pointLight position={[0, 4, 0]} intensity={2.0} distance={6} color="#C084FC" />

      {/* Main DNA Double Helix */}
      <group ref={groupRef} scale={[scale, scale, scale]}>
        {/* Strand A: Electric Cyan Spheres (Clickable) */}
        {strandA.map((node) => {
          const info = BASE_SEQUENCE[node.id % BASE_SEQUENCE.length];
          const isSelected = selectedId === node.id;
          return (
            <mesh
              key={`a-${node.id}`}
              position={node.position}
              scale={isSelected ? 1.45 : 1}
              onClick={(e) => {
                e.stopPropagation();
                onSelectNucleotide?.({
                  id: node.id,
                  strand: 'A',
                  base: info.base,
                  complement: info.comp,
                  hydrogenBonds: info.bonds,
                  locus: `CHR_01:${(node.id + 1) * 125}-${(node.id + 2) * 125} bp`,
                  molarMass: info.mass,
                });
              }}
              onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
              onPointerOut={() => { document.body.style.cursor = 'auto'; }}
            >
              <sphereGeometry args={[0.13, 16, 16]} />
              <meshStandardMaterial
                color={isSelected ? '#F59E0B' : '#28D7FF'}
                emissive={isSelected ? '#F59E0B' : '#28D7FF'}
                emissiveIntensity={isSelected ? 1.1 : 0.6}
                roughness={0.2}
                metalness={0.8}
              />
            </mesh>
          );
        })}

        {/* Strand B: Violet Spheres (Clickable) */}
        {strandB.map((node) => {
          const info = BASE_SEQUENCE[node.id % BASE_SEQUENCE.length];
          const isSelected = selectedId === node.id;
          return (
            <mesh
              key={`b-${node.id}`}
              position={node.position}
              scale={isSelected ? 1.45 : 1}
              onClick={(e) => {
                e.stopPropagation();
                onSelectNucleotide?.({
                  id: node.id,
                  strand: 'B',
                  base: info.comp,
                  complement: info.base,
                  hydrogenBonds: info.bonds,
                  locus: `CHR_01:${(node.id + 1) * 125}-${(node.id + 2) * 125} bp`,
                  molarMass: info.mass,
                });
              }}
              onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
              onPointerOut={() => { document.body.style.cursor = 'auto'; }}
            >
              <sphereGeometry args={[0.13, 16, 16]} />
              <meshStandardMaterial
                color={isSelected ? '#F59E0B' : '#8B5CF6'}
                emissive={isSelected ? '#F59E0B' : '#8B5CF6'}
                emissiveIntensity={isSelected ? 1.1 : 0.65}
                roughness={0.2}
                metalness={0.8}
              />
            </mesh>
          );
        })}

        {/* Connecting Nucleotide Rungs (Base Pairs) */}
        {rungs.map((rung) => (
          <mesh
            key={`rung-${rung.id}`}
            position={rung.position}
            rotation={rung.rotation}
          >
            <cylinderGeometry args={[0.026, 0.026, rung.length, 10]} />
            <meshStandardMaterial
              color="#C084FC"
              emissive="#C084FC"
              emissiveIntensity={0.35}
              transparent
              opacity={0.75}
              roughness={0.4}
              metalness={0.6}
            />
          </mesh>
        ))}
      </group>

      {/* Ambient glowing bio-particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.035}
          color="#28D7FF"
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
}

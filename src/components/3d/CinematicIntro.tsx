'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import { ArrowRight, Volume2, VolumeX } from 'lucide-react';

function IntroMolecularScene({ stage }: { stage: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const scanRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const { strandA, strandB, particlePositions } = useMemo(() => {
    const count = 24;
    const radius = 1.25;
    const sA: [number, number, number][] = [];
    const sB: [number, number, number][] = [];
    for (let i = 0; i < count; i++) {
      const a = i * 0.42;
      const y = (i - count / 2) * 0.24;
      sA.push([Math.cos(a) * radius, y, Math.sin(a) * radius]);
      sB.push([Math.cos(a + Math.PI) * radius, y, Math.sin(a + Math.PI) * radius]);
    }
    const pCount = 260;
    const pos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const h1 = Math.sin(i * 12.9898 + 1.1) * 43758.5453;
      const h2 = Math.sin(i * 78.233 + 2.2) * 43758.5453;
      const h3 = Math.sin(i * 39.425 + 3.3) * 43758.5453;
      pos[i * 3] = ((h1 - Math.floor(h1)) - 0.5) * 10;
      pos[i * 3 + 1] = ((h2 - Math.floor(h2)) - 0.5) * 10;
      pos[i * 3 + 2] = ((h3 - Math.floor(h3)) - 0.5) * 8;
    }
    return { strandA: sA, strandB: sB, particlePositions: pos };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.7;
      const targetScale = stage >= 1 ? 1 : 0.2;
      groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.06);
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y -= delta * 0.15;
    }
    if (scanRef.current) {
      scanRef.current.position.y = Math.sin(t * 2.1) * 2.4;
    }
    // Smooth camera fly-in on later stages
    const targetZ = stage >= 3 ? 2.8 : 5.6;
    state.camera.position.z += (targetZ - state.camera.position.z) * 0.03;
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[-3, 2, 4]} intensity={4} color="#28D7FF" />
      <pointLight position={[3, -2, -2]} intensity={4} color="#8B5CF6" />

      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particlePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.045} color="#28D7FF" transparent opacity={0.75} blending={THREE.AdditiveBlending} />
      </points>

      <group ref={groupRef}>
        {strandA.map((pos, i) => (
          <mesh key={`ia-${i}`} position={pos}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial color="#28D7FF" emissive="#28D7FF" emissiveIntensity={0.8} />
          </mesh>
        ))}
        {strandB.map((pos, i) => (
          <mesh key={`ib-${i}`} position={pos}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={0.8} />
          </mesh>
        ))}
      </group>

      {stage >= 2 && (
        <mesh ref={scanRef} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.05, 1.55, 48]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
      )}
    </>
  );
}

const STAGES = [
  '01 · Initializing Molecular Particle Field',
  '02 · Assembling 3D Double-Helix Geometry',
  '03 · Scanning A · T · G · C Nucleotide Strands',
  '04 · Activating Autonomous AI Research Nodes',
];

export default function CinematicIntro({
  forceShow = false,
  onComplete,
}: {
  forceShow?: boolean;
  onComplete?: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const [stage, setStage] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const playPulse = () => {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch {}
  };

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced && !forceShow) return;

    const alreadyPlayed = !forceShow && sessionStorage.getItem('genome_intro_seen') === '1';
    if (alreadyPlayed) return;

    queueMicrotask(() => {
      setVisible(true);
      setStage(0);
    });

    const t1 = setTimeout(() => setStage(1), 700);
    const t2 = setTimeout(() => setStage(2), 1400);
    const t3 = setTimeout(() => setStage(3), 2200);
    const t4 = setTimeout(() => {
      sessionStorage.setItem('genome_intro_seen', '1');
      setVisible(false);
      onComplete?.();
    }, 3600);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [forceShow, onComplete]);

  const dismiss = () => {
    try {
      sessionStorage.setItem('genome_intro_seen', '1');
    } catch {}
    setVisible(false);
    onComplete?.();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55 }}
          className="fixed inset-0 z-[100] bg-[#050816] text-[#F8FAFC] flex flex-col items-center justify-center overflow-hidden"
        >
          <div className="absolute inset-0">
            <Canvas camera={{ position: [0, 0, 5.6], fov: 45 }} dpr={[1, 1.5]}>
              <Suspense fallback={null}>
                <IntroMolecularScene stage={stage} />
              </Suspense>
            </Canvas>
          </div>

          {/* Overlay Controls & Title Reveal */}
          <div className="relative z-10 flex flex-col items-center text-center px-6 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: stage >= 2 ? 1 : 0, scale: stage >= 2 ? 1 : 0.9 }}
              transition={{ duration: 0.6 }}
              className="space-y-3"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white/10 backdrop-blur-md border border-[#28D7FF]/40 text-xs font-mono text-[#28D7FF]">
                <span>A · T · G · C · AI</span>
              </div>
              <h2 className="font-editorial text-5xl sm:text-7xl tracking-tight text-white">
                Genome<span className="italic text-[#28D7FF]">AI</span>
              </h2>
              <p className="text-xs sm:text-sm font-mono tracking-[0.28em] text-[#A7B1C8] uppercase">
                BEYOND SEQUENCE. INTO DISCOVERY.
              </p>
            </motion.div>

            <p className="mt-10 text-xs font-mono text-[#28D7FF]/90">
              {STAGES[stage]}
            </p>
          </div>

          {/* Bottom Action Bar */}
          <div className="absolute bottom-8 inset-x-0 flex items-center justify-center gap-3 z-20 px-4">
            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playPulse();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-mono bg-white/10 hover:bg-white/20 border border-white/15 text-[#A7B1C8] cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#28D7FF]" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{soundEnabled ? 'Audio On' : 'Audio Off'}</span>
            </button>

            <button
              type="button"
              onClick={dismiss}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-semibold bg-white text-black hover:bg-zinc-200 transition-colors cursor-pointer"
            >
              <span>Skip Introduction</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

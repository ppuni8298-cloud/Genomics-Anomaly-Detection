'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line, OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { GraphEdgePayload, GraphNodePayload } from '@/app/api/knowledge-graph/route';

export type GraphViewMode =
  | 'network'
  | 'molecular'
  | 'research'
  | 'anomaly'
  | 'twin'
  | 'timeline';

interface KnowledgeGraph3DProps {
  nodes: GraphNodePayload[];
  edges: GraphEdgePayload[];
  mode: GraphViewMode;
  selectedId: string | null;
  highlightedPathIds: Set<string>;
  highlightedPathEdges: Set<string>;
  onSelectNode: (node: GraphNodePayload) => void;
  reducedMotion?: boolean;
}

const TYPE_COLORS: Record<GraphNodePayload['type'], string> = {
  workspace: '#38BDF8',
  twin: '#22D3EE',
  simulation: '#A78BFA',
  experiment: '#34D399',
  synthetic: '#FBBF24',
  anomaly: '#FB7185',
};

const BASE_PAIR_COLORS: Record<string, string> = {
  A: '#22D3EE',
  T: '#A78BFA',
  G: '#34D399',
  C: '#FBBF24',
};

const COMPLEMENT: Record<string, string> = {
  A: 'T',
  T: 'A',
  G: 'C',
  C: 'G',
};

const SAMPLE_SEQUENCE = ['A', 'T', 'G', 'C', 'G', 'A', 'T', 'C', 'C', 'G', 'A', 'T', 'T', 'A', 'G', 'C'];

function deterministicHash(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

interface PositionedNode {
  node: GraphNodePayload;
  position: [number, number, number];
}

function computeNodePositions(
  nodes: GraphNodePayload[],
  mode: GraphViewMode
): PositionedNode[] {
  if (nodes.length === 0) return [];

  const sortedForTimeline =
    mode === 'timeline'
      ? [...nodes].sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        )
      : nodes;

  return sortedForTimeline.map((node, index) => {
    if (node.type === 'workspace' && mode !== 'timeline') {
      return { node, position: [0, 0, 0] };
    }

    if (mode === 'timeline') {
      const total = Math.max(1, sortedForTimeline.length - 1);
      const t = index / total;
      const x = (t - 0.5) * 14;
      const angle = t * Math.PI * 3;
      const y = Math.sin(angle) * 2.1;
      const z = Math.cos(angle) * 2.1;
      return { node, position: [x, y, z] };
    }

    if (mode === 'anomaly') {
      const isAnomaly = node.type === 'anomaly';
      const radius = isAnomaly ? 2.6 + (index % 3) * 0.7 : 6.2 + (index % 2) * 1.1;
      const angle = (index / Math.max(1, nodes.length)) * Math.PI * 2;
      const y = isAnomaly ? (deterministicHash(index + 1) - 0.5) * 2.4 : (deterministicHash(index + 9) - 0.5) * 5;
      return {
        node,
        position: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
      };
    }

    if (mode === 'twin') {
      const layerMap: Record<GraphNodePayload['type'], number> = {
        workspace: 0,
        twin: 2.8,
        simulation: 4.8,
        experiment: 5.5,
        synthetic: 6.2,
        anomaly: 7.0,
      };
      const radius = layerMap[node.type] ?? 4.5;
      const angle = (index / Math.max(1, nodes.length)) * Math.PI * 2 + deterministicHash(index) * 0.4;
      const y = (deterministicHash(index + 31) - 0.5) * 3.2;
      return {
        node,
        position: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
      };
    }

    if (mode === 'research') {
      const clusterAngleMap: Record<GraphNodePayload['type'], number> = {
        workspace: 0,
        experiment: 0,
        twin: Math.PI * 0.4,
        simulation: Math.PI * 0.8,
        synthetic: Math.PI * 1.2,
        anomaly: Math.PI * 1.6,
      };
      const baseAngle = clusterAngleMap[node.type] ?? 0;
      const spread = (deterministicHash(index + 17) - 0.5) * 0.85;
      const radius = 3.8 + deterministicHash(index + 5) * 3.2;
      const y = (deterministicHash(index + 23) - 0.5) * 3.8;
      return {
        node,
        position: [
          Math.cos(baseAngle + spread) * radius,
          y,
          Math.sin(baseAngle + spread) * radius,
        ],
      };
    }

    // Default 'network' and 'molecular' orbital layout around central DNA helix
    const angle = (index / Math.max(1, nodes.length)) * Math.PI * 2;
    const radius = mode === 'molecular' ? 5.6 + (index % 3) * 0.9 : 4.2 + (index % 3) * 1.3;
    const y = (deterministicHash(index + 7) - 0.5) * 4.6;
    return {
      node,
      position: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
    };
  });
}

function CentralDnaHelix({
  mode,
  reducedMotion,
}: {
  mode: GraphViewMode;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const isMolecular = mode === 'molecular';
  const count = isMolecular ? 20 : 12;
  const radius = isMolecular ? 1.55 : 0.95;
  const heightStep = isMolecular ? 0.36 : 0.32;

  useFrame((_, delta) => {
    if (!groupRef.current || reducedMotion) return;
    groupRef.current.rotation.y += delta * (isMolecular ? 0.32 : 0.18);
  });

  const rungs = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = i * 0.55;
      const y = (i - (count - 1) / 2) * heightStep;
      const x1 = Math.cos(angle) * radius;
      const z1 = Math.sin(angle) * radius;
      const x2 = Math.cos(angle + Math.PI) * radius;
      const z2 = Math.sin(angle + Math.PI) * radius;
      const baseA = SAMPLE_SEQUENCE[i % SAMPLE_SEQUENCE.length];
      const baseB = COMPLEMENT[baseA] || 'T';
      return {
        id: i,
        y,
        p1: [x1, y, z1] as [number, number, number],
        p2: [x2, y, z2] as [number, number, number],
        baseA,
        baseB,
        colorA: BASE_PAIR_COLORS[baseA],
        colorB: BASE_PAIR_COLORS[baseB],
      };
    });
  }, [count, heightStep, radius]);

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {rungs.map((rung) => (
        <group key={rung.id}>
          <Line
            points={[rung.p1, rung.p2]}
            color={isMolecular ? '#60A5FA' : '#1E3A8A'}
            lineWidth={isMolecular ? 2.2 : 1.2}
            transparent
            opacity={isMolecular ? 0.8 : 0.45}
          />
          <mesh position={rung.p1}>
            <sphereGeometry args={[isMolecular ? 0.16 : 0.09, 16, 16]} />
            <meshStandardMaterial
              color={rung.colorA}
              emissive={rung.colorA}
              emissiveIntensity={isMolecular ? 0.85 : 0.5}
              roughness={0.25}
              metalness={0.2}
            />
          </mesh>
          <mesh position={rung.p2}>
            <sphereGeometry args={[isMolecular ? 0.16 : 0.09, 16, 16]} />
            <meshStandardMaterial
              color={rung.colorB}
              emissive={rung.colorB}
              emissiveIntensity={isMolecular ? 0.85 : 0.5}
              roughness={0.25}
              metalness={0.2}
            />
          </mesh>
          {isMolecular && rung.id % 2 === 0 && (
            <Html
              position={[rung.p1[0] * 1.22, rung.y, rung.p1[2] * 1.22]}
              center
              distanceFactor={10}
              style={{ pointerEvents: 'none' }}
            >
              <span className="px-1.5 py-0.5 rounded bg-slate-950/85 border border-cyan-400/40 text-[10px] font-mono font-bold text-cyan-200 whitespace-nowrap">
                {rung.baseA}–{rung.baseB}
              </span>
            </Html>
          )}
        </group>
      ))}
    </group>
  );
}

function MolecularParticles({ reducedMotion }: { reducedMotion: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(180 * 3);
    for (let i = 0; i < 180; i++) {
      arr[i * 3] = (deterministicHash(i * 3 + 1) - 0.5) * 24;
      arr[i * 3 + 1] = (deterministicHash(i * 3 + 2) - 0.5) * 14;
      arr[i * 3 + 2] = (deterministicHash(i * 3 + 3) - 0.5) * 24;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (!pointsRef.current || reducedMotion) return;
    pointsRef.current.rotation.y += delta * 0.025;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        color="#38BDF8"
        transparent
        opacity={0.45}
        sizeAttenuation
      />
    </points>
  );
}

function GraphNodeMesh({
  item,
  isSelected,
  isHovered,
  isPathHighlighted,
  dimmed,
  onSelect,
  onHover,
  reducedMotion,
}: {
  item: PositionedNode;
  isSelected: boolean;
  isHovered: boolean;
  isPathHighlighted: boolean;
  dimmed: boolean;
  onSelect: (node: GraphNodePayload) => void;
  onHover: (id: string | null) => void;
  reducedMotion: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const color = TYPE_COLORS[item.node.type] || '#38BDF8';
  const baseRadius =
    item.node.type === 'workspace' ? 0.52 : item.node.type === 'anomaly' ? 0.34 : 0.38;

  useFrame((state) => {
    if (!meshRef.current || reducedMotion) return;
    const pulse =
      isSelected || isPathHighlighted
        ? 1 + Math.sin(state.clock.elapsedTime * 3.5) * 0.09
        : isHovered
        ? 1.15
        : 1;
    meshRef.current.scale.setScalar(pulse);
  });

  return (
    <group position={item.position}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(item.node);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(item.node.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          onHover(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <icosahedronGeometry args={[baseRadius, 2]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isSelected || isPathHighlighted ? 1.1 : isHovered ? 0.85 : dimmed ? 0.15 : 0.45}
          roughness={0.22}
          metalness={0.35}
          transparent
          opacity={dimmed ? 0.32 : 0.95}
        />
      </mesh>

      {(isSelected || isHovered || isPathHighlighted) && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[baseRadius * 1.35, baseRadius * 1.58, 32]} />
          <meshBasicMaterial color={color} side={THREE.DoubleSide} transparent opacity={0.85} />
        </mesh>
      )}

      <Html
        position={[0, baseRadius + 0.34, 0]}
        center
        distanceFactor={12}
        style={{ pointerEvents: 'none' }}
      >
        <div
          className={`px-2 py-0.5 rounded-md text-[11px] font-mono whitespace-nowrap border backdrop-blur-md transition-opacity ${
            isSelected || isPathHighlighted
              ? 'bg-slate-950/95 border-cyan-400 text-white font-semibold shadow-lg shadow-cyan-500/20'
              : dimmed
              ? 'bg-slate-950/50 border-white/10 text-slate-400 opacity-45'
              : 'bg-slate-950/80 border-white/15 text-slate-100'
          }`}
        >
          {item.node.label}
        </div>
      </Html>
    </group>
  );
}

export default function KnowledgeGraph3D({
  nodes,
  edges,
  mode,
  selectedId,
  highlightedPathIds,
  highlightedPathEdges,
  onSelectNode,
  reducedMotion = false,
}: KnowledgeGraph3DProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const positioned = useMemo(() => computeNodePositions(nodes, mode), [nodes, mode]);

  const positionMap = useMemo(() => {
    const map = new Map<string, [number, number, number]>();
    for (const item of positioned) {
      map.set(item.node.id, item.position);
    }
    return map;
  }, [positioned]);

  const connectedToHovered = useMemo(() => {
    const set = new Set<string>();
    if (!hoveredId) return set;
    set.add(hoveredId);
    for (const edge of edges) {
      if (edge.from === hoveredId) set.add(edge.to);
      if (edge.to === hoveredId) set.add(edge.from);
    }
    return set;
  }, [edges, hoveredId]);

  return (
    <div className="w-full h-full relative select-none">
      <Canvas
        camera={{ position: [0, 3.2, 11.5], fov: 50 }}
        dpr={[1, 2]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#030816']} />
        <fog attach="fog" args={['#030816', 14, 34]} />

        <ambientLight intensity={0.55} />
        <pointLight position={[8, 10, 8]} intensity={1.6} color="#38BDF8" />
        <pointLight position={[-8, -6, -8]} intensity={1.1} color="#A78BFA" />

        <Stars radius={32} depth={20} count={900} factor={2.5} saturation={0.3} fade speed={reducedMotion ? 0 : 0.4} />
        <MolecularParticles reducedMotion={reducedMotion} />
        <CentralDnaHelix mode={mode} reducedMotion={reducedMotion} />

        {edges.map((edge) => {
          const p1 = positionMap.get(edge.from);
          const p2 = positionMap.get(edge.to);
          if (!p1 || !p2) return null;

          const edgeKey = `${edge.from}->${edge.to}`;
          const reverseKey = `${edge.to}->${edge.from}`;
          const isPath =
            highlightedPathEdges.has(edgeKey) || highlightedPathEdges.has(reverseKey);
          const isHoverEdge =
            hoveredId !== null && (edge.from === hoveredId || edge.to === hoveredId);
          const dimmed = hoveredId !== null && !isHoverEdge && !isPath;

          return (
            <Line
              key={edgeKey}
              points={[p1, p2]}
              color={isPath ? '#22D3EE' : isHoverEdge ? '#A78BFA' : '#334155'}
              lineWidth={isPath ? 3 : isHoverEdge ? 2.2 : 1.1}
              transparent
              opacity={isPath ? 0.95 : isHoverEdge ? 0.85 : dimmed ? 0.14 : 0.45}
            />
          );
        })}

        {positioned.map((item) => {
          const isSelected = item.node.id === selectedId;
          const isHovered = item.node.id === hoveredId;
          const isPathHighlighted = highlightedPathIds.has(item.node.id);
          const dimmed =
            hoveredId !== null &&
            !connectedToHovered.has(item.node.id) &&
            !isSelected &&
            !isPathHighlighted;

          return (
            <GraphNodeMesh
              key={item.node.id}
              item={item}
              isSelected={isSelected}
              isHovered={isHovered}
              isPathHighlighted={isPathHighlighted}
              dimmed={dimmed}
              onSelect={onSelectNode}
              onHover={setHoveredId}
              reducedMotion={reducedMotion}
            />
          );
        })}

        <OrbitControls
          enableDamping
          dampingFactor={0.07}
          minDistance={4}
          maxDistance={24}
          autoRotate={!reducedMotion && !hoveredId && !selectedId}
          autoRotateSpeed={0.35}
        />
      </Canvas>
    </div>
  );
}

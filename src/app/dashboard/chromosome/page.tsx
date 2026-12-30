'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Compass, ZoomIn, ZoomOut, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { DnaLoader } from '@/components/ui/DnaLoader';

interface LocusMarker {
  id: string;
  chromosome: string;
  startBp: number;
  endBp: number;
  gcPercent: number;
  score: number;
  severity: 'high' | 'medium' | 'low' | 'normal';
  label: string;
  source: 'dataset' | 'reference';
}

const REFERENCE_CHROMS = ['CHR_01', 'CHR_02', 'CHR_03', 'CHR_04', 'CHR_05', 'CHR_06'];

function buildReferenceTrack(chrom: string): LocusMarker[] {
  const seed = chrom.charCodeAt(chrom.length - 1);
  return Array.from({ length: 24 }, (_, idx) => {
    const startBp = idx * 500;
    const endBp = startBp + 500;
    const wave = Math.sin((idx + seed) * 0.75) * 18;
    const gcPercent = Math.max(22, Math.min(86, Math.round(50 + wave)));
    const isOutlier = gcPercent > 65 || gcPercent < 34;
    return {
      id: `${chrom}_REF_${startBp}`,
      chromosome: chrom,
      startBp,
      endBp,
      gcPercent,
      score: isOutlier ? Number((0.72 + Math.abs(gcPercent - 50) / 100).toFixed(2)) : Number((0.18 + Math.abs(gcPercent - 50) / 120).toFixed(2)),
      severity: gcPercent > 75 || gcPercent < 28 ? 'high' : isOutlier ? 'medium' : 'normal',
      label: isOutlier ? 'Illustrative GC-Skew Region' : 'Reference Baseline Window',
      source: 'reference',
    };
  });
}

export default function ChromosomeExplorerPage() {
  const [selectedChrom, setSelectedChrom] = useState('CHR_01');
  const [zoom, setZoom] = useState(1);
  const [panOffset, setPanOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [backendMarkers, setBackendMarkers] = useState<LocusMarker[]>([]);
  const [selectedLocus, setSelectedLocus] = useState<LocusMarker | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/proxy/anomalies?limit=100');
        if (res.ok) {
          const data = await res.json();
          const items = Array.isArray(data?.anomalies) ? data.anomalies : [];
          const mapped: LocusMarker[] = items.map((a: Record<string, unknown>, idx: number) => {
            const posStr = String(a.position || `${idx * 500} - ${(idx + 1) * 500} bp`);
            const nums = posStr.replace(/,/g, '').match(/\d+/g);
            const startBp = nums ? Number(nums[0]) : idx * 500;
            const endBp = nums && nums[1] ? Number(nums[1]) : startBp + 500;
            const seqId = String(a.sequence_id || 'CHR_01');
            const chromMatch = seqId.match(/CHR_\d+/i);
            return {
              id: String(a.id || `${seqId}_${idx}`),
              chromosome: chromMatch ? chromMatch[0].toUpperCase() : 'CHR_01',
              startBp,
              endBp,
              gcPercent: 68,
              score: Number(a.score || 0.78),
              severity: (String(a.severity || 'medium') as LocusMarker['severity']),
              label: String(a.anomaly_type || 'Detected Outlier'),
              source: 'dataset',
            };
          });
          if (active) setBackendMarkers(mapped);
        }
      } catch {
        // Fallback cleanly to reference track
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const track = useMemo(() => {
    const realForChrom = backendMarkers.filter((m) => m.chromosome === selectedChrom);
    return realForChrom.length > 0 ? realForChrom : buildReferenceTrack(selectedChrom);
  }, [backendMarkers, selectedChrom]);

  const isReference = track[0]?.source === 'reference';
  const visibleCount = Math.max(6, Math.round(track.length / zoom));
  const maxPan = Math.max(0, track.length - visibleCount);
  const safePan = Math.min(panOffset, maxPan);
  const visibleTrack = track.slice(safePan, safePan + visibleCount);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono text-[#28D7FF] bg-[#28D7FF]/10 border border-[#28D7FF]/30 mb-2">
            <Compass className="w-3.5 h-3.5" />
            <span>Genomic Coordinate Navigation</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Chromosome Explorer
          </h1>
          <p className="text-sm text-[#A7B1C8] mt-1">
            Zoom, pan, and inspect sliding-window GC-content tracks and anomaly markers across chromosomes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, z - 0.5))}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 cursor-pointer"
            aria-label="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-white">
            {zoom}x
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(4, z + 0.5))}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 cursor-pointer"
            aria-label="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chromosome Selector */}
      <div className="flex flex-wrap items-center gap-2">
        {REFERENCE_CHROMS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              setSelectedChrom(c);
              setPanOffset(0);
              setSelectedLocus(null);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-mono border transition-all cursor-pointer ${
              selectedChrom === c
                ? 'bg-[#28D7FF]/20 text-[#28D7FF] border-[#28D7FF]/50'
                : 'bg-white/5 text-[#A7B1C8] border-white/10 hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {isReference && (
        <div className="p-3.5 rounded-xl bg-[#28D7FF]/10 border border-[#28D7FF]/25 flex items-center gap-2.5 text-xs text-[#A7B1C8]">
          <Info className="w-4 h-4 text-[#28D7FF] shrink-0" />
          <span>
            Displaying <strong>illustrative reference tracks</strong> for {selectedChrom}. Upload and run an analysis on a dataset to overlay your real genomic coordinates.
          </span>
        </div>
      )}

      {loading ? (
        <DnaLoader label="Loading chromosome coordinate tracks..." />
      ) : (
        <div className="glass-panel rounded-2xl p-6 space-y-5">
          {/* Pan Slider */}
          {maxPan > 0 && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono text-[#A7B1C8]">
                <span>Pan Window Offset</span>
                <span>{visibleTrack[0]?.startBp.toLocaleString()} – {visibleTrack[visibleTrack.length - 1]?.endBp.toLocaleString()} bp</span>
              </div>
              <input
                type="range"
                min={0}
                max={maxPan}
                value={safePan}
                onChange={(e) => setPanOffset(Number(e.target.value))}
                className="w-full"
              />
            </div>
          )}

          {/* GC-Content & Anomaly Track */}
          <div className="h-56 flex items-end gap-1.5 p-4 rounded-2xl bg-[#050816]/60 border border-white/10">
            {visibleTrack.map((w) => {
              const isSelected = selectedLocus?.id === w.id;
              const isFlagged = w.severity !== 'normal';
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setSelectedLocus(w)}
                  title={`${w.startBp}-${w.endBp} bp · GC ${w.gcPercent}% · Score ${w.score}`}
                  className="flex-1 h-full flex flex-col justify-end items-center gap-1.5 group cursor-pointer"
                >
                  <div
                    className={`w-full rounded-t-lg transition-all ${
                      isSelected
                        ? 'bg-white ring-2 ring-[#28D7FF]'
                        : isFlagged
                        ? 'bg-gradient-to-t from-amber-600 to-amber-400'
                        : 'bg-gradient-to-t from-[#28D7FF]/50 to-[#8B5CF6]/60 group-hover:opacity-90'
                    }`}
                    style={{ height: `${w.gcPercent}%` }}
                  />
                  <span className="text-[9px] font-mono text-[#A7B1C8] hidden md:block">
                    {w.startBp}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Locus Inspector */}
          {selectedLocus && (
            <div className="p-4 rounded-xl bg-[#050816]/70 border border-[#28D7FF]/30 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {selectedLocus.severity === 'normal' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                  )}
                  <strong className="text-sm text-white">{selectedLocus.label}</strong>
                  <span className="text-xs font-mono text-[#28D7FF]">
                    {selectedLocus.chromosome}:{selectedLocus.startBp.toLocaleString()}–{selectedLocus.endBp.toLocaleString()} bp
                  </span>
                </div>
                <p className="text-xs text-[#A7B1C8] font-mono">
                  GC Content: {selectedLocus.gcPercent}% · Outlier Score: {selectedLocus.score} · Source: {selectedLocus.source}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export interface SequenceSummary {
  length: number;
  gcPercent: number;
  atPercent: number;
  gcSkew: number;
  cpgRatio: number;
  entropyBits: number;
  tmCelsius: number;
  anomalyScore: number;
  isFlagged: boolean;
  counts: { A: number; T: number; G: number; C: number };
}

export interface TwinRegion {
  regionId: string;
  startBp: number;
  endBp: number;
  gcPercent: number;
  cpgRatio: number;
  entropyBits: number;
  anomalyScore: number;
  status: 'normal' | 'flagged';
}

export function sanitizeDna(raw: string): string {
  return raw.toUpperCase().replace(/[^ATGC]/g, '');
}

export function analyzeSequence(raw: string): SequenceSummary {
  const clean = sanitizeDna(raw);
  const len = clean.length || 1;
  let a = 0, t = 0, g = 0, c = 0, cg = 0;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (ch === 'A') a++;
    else if (ch === 'T') t++;
    else if (ch === 'G') g++;
    else if (ch === 'C') {
      c++;
      if (clean[i + 1] === 'G') cg++;
    }
  }
  const gcPercent = Number((((g + c) / len) * 100).toFixed(1));
  const atPercent = Number((((a + t) / len) * 100).toFixed(1));
  const gcSkew = g + c > 0 ? Number(((g - c) / (g + c)).toFixed(3)) : 0;
  const expectedCpg = (c * g) / len;
  const cpgRatio = expectedCpg > 0 ? Number((cg / expectedCpg).toFixed(2)) : 0;

  let entropy = 0;
  for (const count of [a, t, g, c]) {
    if (count > 0) {
      const p = count / len;
      entropy -= p * Math.log2(p);
    }
  }
  const entropyBits = Number(entropy.toFixed(2));
  const tmCelsius =
    clean.length < 14
      ? 2 * (a + t) + 4 * (g + c)
      : Number((64.9 + (41 * (g + c - 16.4)) / len).toFixed(1));

  const dev = Math.abs(gcPercent - 50) / 50;
  const anomalyScore = Number(Math.min(0.99, 0.12 + dev * 0.82 + (cpgRatio > 1.3 ? 0.12 : 0)).toFixed(3));
  const isFlagged = gcPercent > 68 || gcPercent < 32 || cpgRatio > 1.35 || entropyBits < 1.35;

  return {
    length: clean.length,
    gcPercent,
    atPercent,
    gcSkew,
    cpgRatio,
    entropyBits,
    tmCelsius,
    anomalyScore,
    isFlagged,
    counts: { A: a, T: t, G: g, C: c },
  };
}

export function extractTwinRegions(raw: string, windowSize = 50): TwinRegion[] {
  const clean = sanitizeDna(raw);
  if (!clean) return [];
  const step = Math.max(20, Math.floor(windowSize / 2));
  const regions: TwinRegion[] = [];
  for (let start = 0; start < clean.length; start += step) {
    const slice = clean.slice(start, start + windowSize);
    if (slice.length < 15 && regions.length > 0) break;
    const summary = analyzeSequence(slice);
    regions.push({
      regionId: `REG_${String(regions.length + 1).padStart(2, '0')}`,
      startBp: start + 1,
      endBp: start + slice.length,
      gcPercent: summary.gcPercent,
      cpgRatio: summary.cpgRatio,
      entropyBits: summary.entropyBits,
      anomalyScore: summary.anomalyScore,
      status: summary.isFlagged ? 'flagged' : 'normal',
    });
    if (start + windowSize >= clean.length) break;
  }
  return regions;
}

export function generateSyntheticDna(lengthBp: number, strategy: string, gcTarget = 50): string {
  const clampedLen = Math.max(50, Math.min(5000, lengthBp));
  const target = strategy === 'gc_rich' ? 78 : strategy === 'at_rich' ? 22 : strategy === 'cpg_island' ? 72 : gcTarget;
  const gcProb = Math.max(0.1, Math.min(0.9, target / 100));
  const out: string[] = [];

  for (let i = 0; i < clampedLen; i++) {
    if (strategy === 'cpg_island' && i % 6 === 0 && i + 1 < clampedLen) {
      out.push('C', 'G');
      i++;
      continue;
    }
    if (Math.random() < gcProb) {
      out.push(Math.random() < 0.5 ? 'G' : 'C');
    } else {
      out.push(Math.random() < 0.5 ? 'A' : 'T');
    }
  }
  if (strategy === 'motif_injected' && clampedLen >= 40) {
    const motif = 'GAATTCGGATCCAAGCTT'.split('');
    out.splice(Math.floor(clampedLen / 3), motif.length, ...motif);
  }
  return out.slice(0, clampedLen).join('');
}

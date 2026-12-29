import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { getSession, SESSION_COOKIE_NAME } from '@/lib/auth';

const BACKEND_URL = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const prompt = String(body?.prompt || '').trim();
  if (!prompt) {
    return NextResponse.json({ error: 'Prompt is required.' }, { status: 400 });
  }

  // Gather grounded workspace data from Prisma
  const [experiments, bookmarks, auditCount] = await Promise.all([
    prisma.experiment.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.anomalyBookmark.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.auditLog.count({ where: { userId: session.user.id } }),
  ]);

  // Optionally query FastAPI backend stats if running
  let backendStats: Record<string, unknown> | null = null;
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (token) {
      const res = await fetch(`${BACKEND_URL}/api/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(1800),
      });
      if (res.ok) {
        backendStats = await res.json();
      }
    }
  } catch {
    backendStats = null;
  }

  // Check if user pasted a DNA sequence (>= 20 ATGC chars) to analyze deterministically
  const seqCandidate = prompt.toUpperCase().replace(/[^ATGC]/g, '');
  const hasInlineSequence = seqCandidate.length >= 20 && /[ATGC]{20,}/.test(prompt.toUpperCase());

  const sections: string[] = [];
  sections.push(
    `**Grounded Workspace Summary for ${session.user.name}** (${session.user.email}):`
  );

  if (backendStats) {
    sections.push(
      `- **Compute Engine**: Connected to FastAPI/PySpark backend.\n` +
        `- **Datasets**: ${backendStats.total_datasets ?? 0} · **Analyses**: ${backendStats.total_analyses ?? 0} · **Flagged Anomalies**: ${backendStats.total_anomalies ?? 0}`
    );
  } else {
    sections.push(
      `- **Compute Engine**: FastAPI/PySpark backend is currently offline (start \`uvicorn app.main:app --port 8000\` to enable cluster execution).`
    );
  }

  if (hasInlineSequence) {
    const len = seqCandidate.length;
    const g = (seqCandidate.match(/G/g) || []).length;
    const c = (seqCandidate.match(/C/g) || []).length;
    const a = (seqCandidate.match(/A/g) || []).length;
    const t = (seqCandidate.match(/T/g) || []).length;
    const gcPct = ((g + c) / len) * 100;
    const gcSkew = g + c > 0 ? (g - c) / (g + c) : 0;
    sections.push(
      `\n**Inline Sequence Analysis (${len} bp)**:\n` +
        `- **GC Content**: ${gcPct.toFixed(1)}% (A=${a}, T=${t}, G=${g}, C=${c})\n` +
        `- **GC Skew**: ${gcSkew.toFixed(3)}\n` +
        `- **Statistical Note**: ${
          gcPct > 68 || gcPct < 32
            ? 'Elevated compositional deviation relative to a balanced 50% GC baseline; suitable for Isolation Forest / LOF window scoring.'
            : 'Compositional GC profile falls within typical balanced genomic ranges.'
        }`
    );
  }

  if (experiments.length > 0) {
    const expLines = experiments
      .map((e) => `  - \`${e.name}\` (${e.modelType} on *${e.datasetName}*, status: ${e.status})`)
      .join('\n');
    sections.push(`\n**Recent Recorded Experiments (${experiments.length})**:\n${expLines}`);
  } else {
    sections.push(
      `\n**Recorded Experiments**: None saved yet. Run a model comparison in **AI Model Lab** (\`/dashboard/ai-lab\`) to persist reproducible experiment metrics.`
    );
  }

  if (bookmarks.length > 0) {
    sections.push(
      `\n**Bookmarked Anomalies (${bookmarks.length})**: ${bookmarks.map((b) => `\`${b.sequenceId}\` (${b.severity})`).join(', ')}`
    );
  }

  sections.push(
    `\n**Audit Trail**: ${auditCount} recorded security/workspace events.\n\n` +
      `> *Scientific Disclaimer: Statistical anomaly scores reflect unsupervised outlier isolation depth under the configured model parameters and do not constitute confirmed biological mutations or clinical diagnoses.*`
  );

  return NextResponse.json({
    reply: sections.join('\n'),
    grounded: {
      backendOnline: Boolean(backendStats),
      experimentCount: experiments.length,
      bookmarkCount: bookmarks.length,
      auditCount,
    },
  });
}

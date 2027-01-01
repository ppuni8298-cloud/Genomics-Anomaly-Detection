import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { getSession, SESSION_COOKIE_NAME } from '@/lib/auth';
import { analyzeSequence } from '@/lib/genomicsCompute';

const BACKEND_URL = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const prompt = String(body?.prompt || '').trim();
  const currentModule = String(body?.currentModule || '/dashboard');
  if (!prompt) {
    return NextResponse.json({ error: 'Prompt is required.' }, { status: 400 });
  }

  const [experiments, twins, sims, synthetics, bookmarks, auditCount] = await Promise.all([
    prisma.experiment.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: 'desc' }, take: 5 }),
    prisma.digitalTwin.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: 'desc' }, take: 5 }),
    prisma.simulation.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: 'desc' }, take: 5 }),
    prisma.syntheticDataset.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: 'desc' }, take: 5 }),
    prisma.anomalyBookmark.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: 'desc' }, take: 5 }),
    prisma.auditLog.count({ where: { userId: session.user.id } }),
  ]);

  let backendStats: Record<string, unknown> | null = null;
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (token) {
      const res = await fetch(`${BACKEND_URL}/api/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(1500),
      });
      if (res.ok) backendStats = await res.json();
    }
  } catch {
    backendStats = null;
  }

  const seqCandidate = prompt.toUpperCase().replace(/[^ATGC]/g, '');
  const hasInlineSequence = seqCandidate.length >= 20 && /[ATGC]{20,}/.test(prompt.toUpperCase());
  const seqMetrics = hasInlineSequence ? analyzeSequence(seqCandidate) : null;

  const lower = prompt.toLowerCase();
  const actions: Array<{ label: string; href: string }> = [];

  if (lower.includes('twin') || lower.includes('simulat')) {
    actions.push({ label: 'Open Genome Digital Twin', href: '/dashboard/digital-twin' });
  }
  if (lower.includes('graph') || lower.includes('connect') || lower.includes('3d')) {
    actions.push({ label: 'Open 3D Knowledge Graph', href: '/dashboard/knowledge-graph' });
  }
  if (lower.includes('model') || lower.includes('compare') || lower.includes('isolation')) {
    actions.push({ label: 'Open AI Model Lab', href: '/dashboard/ai-lab' });
  }
  if (lower.includes('synthetic')) {
    actions.push({ label: 'Open Synthetic Genome Lab', href: '/dashboard/synthetic' });
  }
  if (lower.includes('upload') || lower.includes('dataset') || lower.includes('fasta')) {
    actions.push({ label: 'Upload FASTA / CSV Dataset', href: '/dashboard/new-analysis' });
  }
  if (session.user.role === 'admin' && (lower.includes('admin') || lower.includes('user') || lower.includes('audit'))) {
    actions.push({ label: 'Open Enterprise Admin Console', href: '/dashboard/admin' });
  }
  if (actions.length === 0) {
    actions.push({ label: 'Open 3D Knowledge Graph', href: '/dashboard/knowledge-graph' });
    actions.push({ label: 'Open AI Model Lab', href: '/dashboard/ai-lab' });
  }

  const lines: string[] = [];
  lines.push(`**Context-Aware Research Assistant** · User: **${session.user.name}** (\`${session.user.role}\`) · Module: \`${currentModule}\``);

  if (seqMetrics) {
    lines.push(
      `\n**Inline Sequence Analysis (${seqMetrics.length} bp)**:\n` +
        `- **GC Content**: ${seqMetrics.gcPercent}% (AT: ${seqMetrics.atPercent}%) · **GC Skew**: ${seqMetrics.gcSkew}\n` +
        `- **Melting Temp ($T_m$)**: ${seqMetrics.tmCelsius}°C · **CpG Ratio**: ${seqMetrics.cpgRatio} · **Entropy**: ${seqMetrics.entropyBits} bits\n` +
        `- **Outlier Score**: ${seqMetrics.anomalyScore} (**${seqMetrics.isFlagged ? 'Flagged for review' : 'Normal baseline'}**)`
    );
  }

  if (lower.includes('upload') || lower.includes('how') || lower.includes('guide')) {
    lines.push(
      `\n**How to Analyze a Dataset in GenomeAI**:\n` +
        `1. Open **New Analysis** (\`/dashboard/new-analysis\`) and drop a \`.fasta\`, \`.fa\`, or \`.csv\` file.\n` +
        `2. Configure window size (100–10,000 bp), stride, and k-mer length.\n` +
        `3. Or test models immediately in **AI Model Lab** (\`/dashboard/ai-lab\`) and explore connections in **3D Knowledge Graph** (\`/dashboard/knowledge-graph\`).`
    );
  }

  lines.push(
    `\n**Authorized Workspace Records**:\n` +
      `- **Digital Twins**: ${twins.length} · **Simulations**: ${sims.length} · **Synthetic Cohorts**: ${synthetics.length}\n` +
      `- **Saved Experiments**: ${experiments.length} · **Bookmarked Anomalies**: ${bookmarks.length} · **Audit Events**: ${auditCount}\n` +
      `- **PySpark / FastAPI Backend**: ${backendStats ? `Online (${backendStats.total_datasets ?? 0} datasets, ${backendStats.total_anomalies ?? 0} anomalies)` : 'Offline (start `uvicorn app.main:app --port 8000` for cluster jobs)'}`
  );

  if (experiments.length > 0) {
    lines.push(
      `\n**Latest Experiments**:\n` +
        experiments.slice(0, 3).map((e) => `- \`${e.name}\` (${e.modelType} on *${e.datasetName}*)`).join('\n')
    );
  }

  lines.push(
    `\n> *Grounded Retrieval Mode (no external LLM key required). Statistical anomaly scores are exploratory research metrics and do not constitute clinical diagnoses.*`
  );

  return NextResponse.json({
    reply: lines.join('\n'),
    actions,
    grounded: {
      backendOnline: Boolean(backendStats),
      experimentCount: experiments.length,
      twinCount: twins.length,
      simCount: sims.length,
      syntheticCount: synthetics.length,
      bookmarkCount: bookmarks.length,
      auditCount,
    },
  });
}

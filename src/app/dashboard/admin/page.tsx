'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Shield,
  Users,
  FlaskConical,
  Bookmark,
  Activity,
  AlertTriangle,
  Database,
  Trash2,
  Search,
  GitBranch,
  Cpu,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  organization: string;
  createdAt: string;
  _count: {
    experiments: number;
    bookmarks: number;
    digitalTwins: number;
    simulations: number;
    syntheticDatasets: number;
  };
}

interface AdminExperiment {
  id: string;
  name: string;
  modelType: string;
  status: string;
  anomalyCount: number;
  avgGc: number;
  createdAt: string;
  user?: { email: string; name: string } | null;
}

interface AdminTwin {
  id: string;
  name: string;
  lengthBp: number;
  gcPercent: number;
  createdAt: string;
  user?: { email: string; name: string } | null;
}

interface AdminSimulation {
  id: string;
  name: string;
  deltaScore: number;
  createdAt: string;
  user?: { email: string; name: string } | null;
}

interface AdminSynthetic {
  id: string;
  name: string;
  lengthBp: number;
  strategy: string;
  createdAt: string;
  user?: { email: string; name: string } | null;
}

interface AdminLog {
  id: string;
  action: string;
  resource: string;
  createdAt: string;
  user?: { email: string; role: string } | null;
}

type AdminTab = 'overview' | 'users' | 'data' | 'audit';

function AdminPageInner() {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab') as AdminTab | null;

  const [activeTab, setActiveTab] = useState<AdminTab>(
    tabParam && ['overview', 'users', 'data', 'audit'].includes(tabParam) ? tabParam : 'overview'
  );
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [experiments, setExperiments] = useState<AdminExperiment[]>([]);
  const [twins, setTwins] = useState<AdminTwin[]>([]);
  const [simulations, setSimulations] = useState<AdminSimulation[]>([]);
  const [synthetics, setSynthetics] = useState<AdminSynthetic[]>([]);
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [totals, setTotals] = useState<{
    users: number;
    admins: number;
    researchers: number;
    experiments: number;
    twins: number;
    simulations: number;
    synthetics: number;
    bookmarks: number;
    auditEvents: number;
  } | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  useEffect(() => {
    if (tabParam && ['overview', 'users', 'data', 'audit'].includes(tabParam)) {
      queueMicrotask(() => setActiveTab(tabParam));
    }
  }, [tabParam]);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin', { cache: 'no-store' });
      if (res.status === 403 || res.status === 401) {
        setForbidden(true);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
        setExperiments(data.experiments || []);
        setTwins(data.twins || []);
        setSimulations(data.simulations || []);
        setSynthetics(data.synthetics || []);
        setLogs(data.recentLogs || []);
        setTotals(data.totals || null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    queueMicrotask(() => void loadAdminData());
  }, []);

  const flashBanner = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(null), 3000);
  };

  const toggleRole = async (u: AdminUser) => {
    const nextRole = u.role === 'admin' ? 'researcher' : 'admin';
    const res = await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resourceType: 'user', userId: u.id, role: nextRole }),
    });
    if (res.ok) {
      setUsers((prev) => prev.map((item) => (item.id === u.id ? { ...item, role: nextRole } : item)));
      flashBanner(`Updated ${u.email} role to ${nextRole.toUpperCase()}`);
    }
  };

  const updateOrg = async (u: AdminUser, organization: string) => {
    const res = await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resourceType: 'user', userId: u.id, organization }),
    });
    if (res.ok) {
      setUsers((prev) => prev.map((item) => (item.id === u.id ? { ...item, organization } : item)));
      flashBanner(`Updated organization for ${u.email}`);
    }
  };

  const toggleExperimentStatus = async (exp: AdminExperiment) => {
    const nextStatus = exp.status === 'flagged_by_admin' ? 'completed' : 'flagged_by_admin';
    const res = await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resourceType: 'experiment', id: exp.id, status: nextStatus }),
    });
    if (res.ok) {
      setExperiments((prev) => prev.map((item) => (item.id === exp.id ? { ...item, status: nextStatus } : item)));
      flashBanner(`Experiment "${exp.name}" marked as ${nextStatus}`);
    }
  };

  const deleteResource = async (
    resourceType: 'user' | 'experiment' | 'twin' | 'simulation' | 'synthetic',
    id: string,
    label: string
  ) => {
    const res = await fetch('/api/admin', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resourceType, id }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => null);
      flashBanner(err?.error || 'Delete failed.');
      return;
    }
    if (resourceType === 'user') setUsers((p) => p.filter((x) => x.id !== id));
    if (resourceType === 'experiment') setExperiments((p) => p.filter((x) => x.id !== id));
    if (resourceType === 'twin') setTwins((p) => p.filter((x) => x.id !== id));
    if (resourceType === 'simulation') setSimulations((p) => p.filter((x) => x.id !== id));
    if (resourceType === 'synthetic') setSynthetics((p) => p.filter((x) => x.id !== id));
    flashBanner(`Deleted ${resourceType}: ${label}`);
  };

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.organization.toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (l) =>
        l.action.toLowerCase().includes(q) ||
        l.resource.toLowerCase().includes(q) ||
        (l.user?.email || '').toLowerCase().includes(q)
    );
  }, [logs, searchQuery]);

  if (loading) {
    return <p className="text-sm text-[#A7B1C8]">Verifying administrator privileges & loading platform telemetry...</p>;
  }

  if (forbidden) {
    return (
      <div className="glass-panel rounded-2xl p-8 max-w-xl border border-amber-500/30 space-y-3">
        <div className="flex items-center gap-2.5 text-amber-400">
          <AlertTriangle className="w-5 h-5" />
          <h1 className="text-lg font-bold">{t('admin.forbiddenTitle', '403 · Administrator Access Required')}</h1>
        </div>
        <p className="text-sm text-[#A7B1C8]">
          {t('admin.forbiddenDesc', 'Your current session has standard Researcher privileges. Sign in via Demo Admin to access organization-wide administration.')}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono text-[#C084FC] bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 mb-2">
            <Shield className="w-3.5 h-3.5" />
            <span>{t('admin.badge', 'Enterprise Governance · Full Platform Control')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {t('admin.title', 'Admin Command Center')}
          </h1>
          <p className="text-sm text-[#A7B1C8] mt-1">
            Full cross-tenant visibility and modification control across all researchers, datasets, experiments, digital twins, and audit logs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadAdminData()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono text-white cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Telemetry
        </button>
      </div>

      {statusBanner && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-mono">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      {/* Admin Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview' as AdminTab, label: 'Command Overview', icon: Activity },
            { id: 'users' as AdminTab, label: `Users & Roles (${users.length})`, icon: Users },
            {
              id: 'data' as AdminTab,
              label: `Global Data Oversight (${experiments.length + twins.length + simulations.length + synthetics.length})`,
              icon: Database,
            },
            { id: 'audit' as AdminTab, label: `Security & Audit (${logs.length})`, icon: Shield },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#8B5CF6] to-cyan-500 text-white shadow-lg shadow-purple-500/20'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {(activeTab === 'users' || activeTab === 'audit') && (
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by email, action..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
        )}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && totals && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Accounts', value: totals.users, sub: `${totals.admins} Admin · ${totals.researchers} User`, icon: Users },
              { label: 'Platform Experiments', value: totals.experiments, sub: 'All researchers', icon: FlaskConical },
              { label: 'Digital Twins & Sims', value: totals.twins + totals.simulations, sub: `${totals.twins} Twins · ${totals.simulations} Sims`, icon: GitBranch },
              { label: 'Audit & Bookmarks', value: totals.auditEvents, sub: `${totals.bookmarks} Flagged Anomalies`, icon: Bookmark },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="glass-panel rounded-2xl p-4 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[#A7B1C8]">{stat.label}</span>
                    <Icon className="w-4 h-4 text-[#28D7FF]" />
                  </div>
                  <strong className="text-2xl font-bold text-white block">{stat.value}</strong>
                  <span className="text-[11px] font-mono text-slate-400">{stat.sub}</span>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-white">Recent Platform Activity</h2>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {logs.slice(0, 8).map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs">
                    <div>
                      <span className="font-mono text-cyan-300 font-semibold">{log.action}</span>
                      <p className="text-[11px] text-slate-400 font-mono">{log.user?.email || 'system'} &rarr; {log.resource}</p>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">
                      {new Date(log.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-white">Latest Researcher Experiments</h2>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {experiments.slice(0, 8).map((exp) => (
                  <div key={exp.id} className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs">
                    <div>
                      <p className="font-semibold text-white">{exp.name}</p>
                      <p className="text-[11px] font-mono text-slate-400">
                        {exp.user?.email || 'unknown'} &bull; {exp.modelType} &bull; {exp.anomalyCount} anomalies
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      {exp.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Users & Roles Tab */}
      {activeTab === 'users' && (
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-white">All Registered Accounts & Permissions</h2>
          <div className="space-y-2.5">
            {filteredUsers.map((u) => (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#050816]/60 border border-white/10"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <strong className="text-sm text-white">{u.name}</strong>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase ${
                        u.role === 'admin'
                          ? 'bg-[#8B5CF6]/20 text-[#C084FC] border border-[#8B5CF6]/40'
                          : 'bg-[#28D7FF]/15 text-[#28D7FF] border border-[#28D7FF]/30'
                      }`}
                    >
                      {u.role}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-[#A7B1C8]">
                    {u.email} &bull; Org: {u.organization}
                  </p>
                  <p className="text-[11px] font-mono text-slate-400">
                    {u._count.experiments} Experiments &bull; {u._count.digitalTwins} Twins &bull; {u._count.simulations} Simulations &bull; {u._count.syntheticDatasets} Synthetic
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      const nextOrg = window.prompt('Update organization name:', u.organization);
                      if (nextOrg && nextOrg.trim()) void updateOrg(u, nextOrg.trim());
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-mono bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 cursor-pointer"
                  >
                    Edit Org
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleRole(u)}
                    className="px-3 py-1.5 rounded-lg text-xs font-mono bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/35 text-[#C084FC] border border-[#8B5CF6]/40 cursor-pointer"
                  >
                    {u.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteResource('user', u.id, u.email)}
                    className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 cursor-pointer"
                    title="Delete user"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Global Data Oversight Tab */}
      {activeTab === 'data' && (
        <div className="space-y-6">
          {/* All Experiments */}
          <div className="glass-panel rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-cyan-400" />
              All User Experiments ({experiments.length})
            </h2>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {experiments.map((exp) => (
                <div key={exp.id} className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-white/5 border border-white/10 text-xs">
                  <div>
                    <p className="font-semibold text-white">{exp.name}</p>
                    <p className="font-mono text-slate-400">
                      Owner: {exp.user?.email || 'unknown'} &bull; Model: {exp.modelType} &bull; Avg GC: {exp.avgGc.toFixed(1)}% &bull; Anomalies: {exp.anomalyCount}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void toggleExperimentStatus(exp)}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 font-mono cursor-pointer"
                    >
                      {exp.status === 'flagged_by_admin' ? 'Unflag' : 'Flag Review'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteResource('experiment', exp.id, exp.name)}
                      className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 cursor-pointer"
                      title="Delete experiment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {experiments.length === 0 && <p className="text-xs text-slate-400">No experiments recorded yet.</p>}
            </div>
          </div>

          {/* All Digital Twins, Simulations, Synthetics */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-cyan-400" />
                Digital Twins ({twins.length})
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {twins.map((tw) => (
                  <div key={tw.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-white truncate">{tw.name}</p>
                      <p className="text-[11px] font-mono text-slate-400 truncate">
                        {tw.user?.email} &bull; {tw.lengthBp} bp
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteResource('twin', tw.id, tw.name)}
                      className="p-1 rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/30 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-purple-400" />
                Simulations ({simulations.length})
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {simulations.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-white truncate">{s.name}</p>
                      <p className="text-[11px] font-mono text-slate-400 truncate">
                        {s.user?.email} &bull; Δ {s.deltaScore.toFixed(3)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteResource('simulation', s.id, s.name)}
                      className="p-1 rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/30 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Database className="w-4 h-4 text-amber-400" />
                Synthetic Datasets ({synthetics.length})
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {synthetics.map((syn) => (
                  <div key={syn.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-white truncate">{syn.name}</p>
                      <p className="text-[11px] font-mono text-slate-400 truncate">
                        {syn.user?.email} &bull; {syn.lengthBp} bp ({syn.strategy})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteResource('synthetic', syn.id, syn.name)}
                      className="p-1 rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/30 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Security & Audit Logs Tab */}
      {activeTab === 'audit' && (
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-white">Platform Security & Audit Trail</h2>
          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#050816]/50 border border-white/5 text-xs font-mono"
              >
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-semibold">
                    {log.action}
                  </span>
                  <span className="text-slate-300">{log.user?.email || 'system'}</span>
                  <span className="text-slate-500">&rarr; {log.resource}</span>
                </div>
                <span className="text-slate-500">{new Date(log.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[#A7B1C8]">Loading Admin Command Center...</p>}>
      <AdminPageInner />
    </Suspense>
  );
}

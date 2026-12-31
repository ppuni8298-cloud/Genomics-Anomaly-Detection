'use client';

import React, { useEffect, useState } from 'react';
import { Shield, Users, FlaskConical, Bookmark, Activity, AlertTriangle } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  organization: string;
  createdAt: string;
  _count: { experiments: number; bookmarks: number };
}

interface AdminLog {
  id: string;
  action: string;
  resource: string;
  createdAt: string;
  user?: { email: string; role: string } | null;
}

export default function AdminPage() {
  const { t } = useLanguage();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [totals, setTotals] = useState<{ users: number; experiments: number; bookmarks: number; auditEvents: number } | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/admin');
        if (!active) return;
        if (res.status === 403 || res.status === 401) {
          setForbidden(true);
          return;
        }
        if (res.ok) {
          const data = await res.json();
          if (!active) return;
          setUsers(data.users || []);
          setLogs(data.recentLogs || []);
          setTotals(data.totals || null);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const toggleRole = async (u: AdminUser) => {
    const nextRole = u.role === 'admin' ? 'researcher' : 'admin';
    const res = await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: u.id, role: nextRole }),
    });
    if (res.ok) {
      setUsers((prev) => prev.map((item) => (item.id === u.id ? { ...item, role: nextRole } : item)));
    }
  };

  if (loading) {
    return <p className="text-sm text-[#A7B1C8]">Verifying administrator privileges...</p>;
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
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono text-[#C084FC] bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 mb-2">
          <Shield className="w-3.5 h-3.5" />
          <span>{t('admin.badge', 'Enterprise Governance · RBAC')}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          {t('admin.title', 'Enterprise Admin Console')}
        </h1>
        <p className="text-sm text-[#A7B1C8] mt-1">
          {t('admin.subtitle', 'Manage researcher accounts, role-based access control, and platform-wide audit telemetry.')}
        </p>
      </div>

      {totals && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: t('admin.totalAccounts', 'Total Accounts'), value: totals.users, icon: Users },
            { label: t('admin.experiments', 'Experiments'), value: totals.experiments, icon: FlaskConical },
            { label: t('admin.bookmarks', 'Bookmarks'), value: totals.bookmarks, icon: Bookmark },
            { label: t('admin.recentEvents', 'Recent Events'), value: totals.auditEvents, icon: Activity },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="glass-panel rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono text-[#A7B1C8] block">{stat.label}</span>
                  <strong className="text-2xl font-bold text-white">{stat.value}</strong>
                </div>
                <Icon className="w-5 h-5 text-[#28D7FF]" />
              </div>
            );
          })}
        </div>
      )}

      {/* User Role Management */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-white">{t('admin.registeredUsers', 'Registered Accounts & Roles')}</h2>
        <div className="space-y-2.5">
          {users.map((u) => (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#050816]/60 border border-white/10"
            >
              <div>
                <div className="flex items-center gap-2">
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
                <span className="text-xs font-mono text-[#A7B1C8]">
                  {u.email} · {u._count.experiments} {t('admin.experiments', 'Experiments')} · {u._count.bookmarks} {t('admin.bookmarks', 'Bookmarks')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => toggleRole(u)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/10 text-white hover:bg-white/20 border border-white/15 cursor-pointer"
              >
                {u.role === 'admin'
                  ? t('admin.switchToResearcher', 'Switch to Researcher')
                  : t('admin.switchToAdmin', 'Switch to Admin')}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Global Audit Feed */}
      <div className="glass-panel rounded-2xl p-6 space-y-3">
        <h2 className="text-base font-bold text-white">{t('admin.auditStream', 'Platform Audit Stream')}</h2>
        <div className="space-y-2 max-h-72 overflow-y-auto">
          {logs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-[#050816]/50 border border-white/10 text-xs font-mono"
            >
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  {log.action}
                </span>
                <span className="text-white">{log.resource}</span>
                {log.user && <span className="text-[#A7B1C8]">({log.user.email})</span>}
              </div>
              <span className="text-[#A7B1C8]">{new Date(log.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

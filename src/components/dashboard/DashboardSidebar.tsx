'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Dna,
  LayoutDashboard,
  PlusCircle,
  History,
  ShieldAlert,
  Database,
  Settings,
  LogOut,
  User,
  X,
  ChevronRight,
  BrainCircuit,
  Bot,
  FlaskConical,
  Shield,
  Compass,
  GitBranch,
  Share2,
  Workflow,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import LanguageSwitcher from '@/components/LanguageSwitcher';

interface SidebarProps {
  user: {
    id: string;
    name: string;
    email: string;
    role?: string;
    avatarUrl?: string | null;
  };
  isOpen?: boolean;
  onClose?: () => void;
}

const NAV_ITEMS = [
  {
    name: 'Overview',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    name: 'New Analysis',
    href: '/dashboard/new-analysis',
    icon: PlusCircle,
  },
  {
    name: 'Analysis History',
    href: '/dashboard/history',
    icon: History,
  },
  {
    name: 'Anomaly Explorer',
    href: '/dashboard/anomalies',
    icon: ShieldAlert,
  },
  {
    name: 'Chromosome Explorer',
    href: '/dashboard/chromosome',
    icon: Compass,
  },
  {
    name: 'Genome Digital Twin',
    href: '/dashboard/digital-twin',
    icon: GitBranch,
  },
  {
    name: 'AI Model Lab',
    href: '/dashboard/ai-lab',
    icon: BrainCircuit,
  },
  {
    name: 'AI Research Agents',
    href: '/dashboard/agents',
    icon: Bot,
  },
  {
    name: 'Synthetic Genome Lab',
    href: '/dashboard/synthetic',
    icon: FlaskConical,
  },
  {
    name: 'Knowledge Graph',
    href: '/dashboard/knowledge-graph',
    icon: Share2,
  },
  {
    name: 'Workflow Builder',
    href: '/dashboard/workflow-builder',
    icon: Workflow,
  },
  {
    name: 'AI Copilot',
    href: '/dashboard/copilot',
    icon: Bot,
  },
  {
    name: 'Experiments & Audit',
    href: '/dashboard/experiments',
    icon: FlaskConical,
  },
  {
    name: 'Dataset Manager',
    href: '/dashboard/datasets',
    icon: Database,
  },
  {
    name: 'Settings',
    href: '/dashboard/settings',
    icon: Settings,
  },
];

export default function DashboardSidebar({ user, isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const isAdmin = user.role === 'admin';

  const handleLogout = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      window.location.href = '/login';
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#050816]/95 border-r border-[#28D7FF]/15 text-[#F8FAFC] select-none">

      {/* Brand Header */}
      <div className="p-5 flex items-center justify-between border-b border-white/5">
        <Link
          href="/dashboard"
          onClick={onClose}
          className="flex items-center gap-3 group focus:outline-none"
        >
          <div className="w-10 h-10 rounded-xl overflow-hidden bg-white border border-[#28D7FF]/30 flex items-center justify-center shadow-[0_0_15px_rgba(40,215,255,0.2)]">
            <img src="/genomeai-logo.jpg" alt="GenomeAI Logo" className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5">
              Genome<span className="text-[#28D7FF]">AI</span>
            </span>
            <span className="text-[10px] font-mono text-[#A7B1C8]/70 uppercase tracking-wider">
              Analytics Console
            </span>
          </div>
        </Link>

        {/* Mobile close button */}
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-[#A7B1C8] hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
        {isAdmin && (
          <div className="mb-4 pb-3 border-b border-[#8B5CF6]/25 space-y-1.5">
            <div className="px-3 pb-1 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#C084FC] font-semibold">
              <span>{t('side.adminGroup', 'Admin Command Center')}</span>
              <span className="px-1.5 py-0.5 rounded text-[9px] bg-[#8B5CF6]/25 text-[#C084FC] border border-[#8B5CF6]/40">
                ADMIN
              </span>
            </div>

            {[
              { name: 'Command Center', href: '/dashboard/admin', icon: Shield },
              { name: 'User & Role Control', href: '/dashboard/admin?tab=users', icon: User },
              { name: 'Global Data Oversight', href: '/dashboard/admin?tab=data', icon: Database },
              { name: 'Security & Audit Logs', href: '/dashboard/admin?tab=audit', icon: ShieldAlert },
            ].map((adminItem) => {
              const Icon = adminItem.icon;
              const isActive = pathname === '/dashboard/admin' && adminItem.href === '/dashboard/admin';
              return (
                <Link
                  key={adminItem.name}
                  href={adminItem.href}
                  onClick={onClose}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#8B5CF6]/25 text-white border border-[#8B5CF6]/50'
                      : 'text-[#C084FC] hover:text-white hover:bg-[#8B5CF6]/15 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{adminItem.name}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                </Link>
              );
            })}
          </div>
        )}

        <div className="px-3 pb-2 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#A7B1C8]/60 font-semibold">
          <span>{isAdmin ? 'Research Modules (Inspect)' : t('side.userGroup', 'Research Workspace')}</span>
          <span
            className={`px-1.5 py-0.5 rounded text-[9px] ${
              isAdmin ? 'bg-white/10 text-slate-300' : 'bg-[#28D7FF]/15 text-[#28D7FF]'
            }`}
          >
            {isAdmin ? 'TOOLS' : 'USER'}
          </span>
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const labelMap: Record<string, string> = {
            '/dashboard': t('side.overview', 'Overview'),
            '/dashboard/new-analysis': t('side.newAnalysis', 'New Analysis'),
            '/dashboard/history': t('side.history', 'Analysis History'),
            '/dashboard/anomalies': t('side.anomalies', 'Anomaly Explorer'),
            '/dashboard/chromosome': t('side.chromosome', 'Chromosome Explorer'),
            '/dashboard/ai-lab': t('side.aiLab', 'AI Model Lab'),
            '/dashboard/copilot': t('side.copilot', 'AI Copilot'),
            '/dashboard/experiments': t('side.experiments', 'Experiments & Audit'),
            '/dashboard/datasets': t('side.datasets', 'Dataset Manager'),
            '/dashboard/settings': t('side.settings', 'Settings'),
          };
          const displayLabel = labelMap[item.href] || item.name;
          const isActive =
            item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(item.href);

          return (
            <motion.div
              key={item.name}
              whileHover={{ x: 4 }}
              transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            >
              <Link
                href={item.href}
                onClick={onClose}
                className={`relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors group overflow-hidden ${
                  isActive
                    ? 'text-white border border-[#28D7FF]/45 shadow-[0_6px_20px_-6px_rgba(40,215,255,0.28)]'
                    : 'text-[#A7B1C8] hover:text-white hover:bg-black/[0.04] border border-transparent'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="sidebarActivePill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 bg-gradient-to-r from-[#28D7FF]/20 via-[#8B5CF6]/15 to-transparent -z-10 rounded-xl"
                  />
                )}
                <div className="flex items-center gap-3 relative z-10">
                  <Icon
                    className={`w-4 h-4 transition-transform duration-200 group-hover:scale-110 ${
                      isActive ? 'text-[#28D7FF]' : 'text-[#A7B1C8] group-hover:text-white'
                    }`}
                  />
                  <span>{displayLabel}</span>
                </div>
                {isActive ? (
                  <span className="w-2 h-2 rounded-full bg-[#28D7FF] shadow-[0_0_8px_#28D7FF] animate-pulse relative z-10" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-60 transition-opacity relative z-10" />
                )}
              </Link>
            </motion.div>
          );
        })}

        <div className="px-3 pt-3">
          <LanguageSwitcher />
        </div>
      </nav>

      {/* User Profile & Logout Section */}
      <div className="p-4 border-t border-white/5 bg-[#0B1026]/40 space-y-3">
        <div className="flex items-center gap-3 px-2 py-1.5">
          <div className="w-9 h-9 rounded-xl overflow-hidden bg-gradient-to-tr from-[#28D7FF]/20 to-[#8B5CF6]/20 border border-[#28D7FF]/30 flex items-center justify-center text-[#28D7FF] font-bold text-xs uppercase shrink-0">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name || 'Avatar'} className="w-full h-full object-cover" />
            ) : user.name ? (
              user.name.slice(0, 2)
            ) : (
              <User className="w-4 h-4" />
            )}
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-xs font-bold text-white truncate leading-none">
              {user.name}
            </span>
            <span className="text-[10px] font-mono text-[#A7B1C8] truncate mt-1">
              {user.email}
            </span>
          </div>
        </div>

        {/* Logout Form */}
        <form action="/api/auth/logout" method="POST" onSubmit={handleLogout}>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 bg-rose-500/10 border border-rose-500/25 hover:bg-rose-500/20 hover:border-rose-500/50 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out Session</span>
          </button>
        </form>
      </div>

    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-over Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div
            onClick={onClose}
            className="fixed inset-0 bg-[#050816]/80 backdrop-blur-sm transition-opacity"
            aria-hidden="true"
          />

          {/* Drawer content */}
          <div className="relative w-72 max-w-[80vw] h-full shadow-2xl z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}

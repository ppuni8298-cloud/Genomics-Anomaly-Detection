'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  User,
  Shield,
  LogOut,
  Sliders,
  CheckCircle2,
  Sun,
  Moon,
  Camera,
  Trash2,
  Save,
  AlertCircle,
  Lock,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

interface SettingsContentProps {
  user: {
    id: string;
    name: string;
    email: string;
    role?: string;
    organization?: string;
    phone?: string | null;
    avatarUrl?: string | null;
  };
  sessionId: string;
}

export default function SettingsContent({ user, sessionId }: SettingsContentProps) {
  const router = useRouter();
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem('genome_reduced_motion') === 'true' : false
  );
  const { theme, setTheme } = useTheme();

  const [name, setName] = useState(user.name || '');
  const [email, setEmail] = useState(user.email || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [organization, setOrganization] = useState(user.organization || 'GenomeAI Research Lab');
  const [avatarUrl, setAvatarUrl] = useState<string>(user.avatarUrl || '');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const toggleReducedMotion = () => {
    const nextVal = !reducedMotion;
    setReducedMotion(nextVal);
    if (typeof window !== 'undefined') {
      localStorage.setItem('genome_reduced_motion', String(nextVal));
    }
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setAvatarUrl(canvas.toDataURL('image/jpeg', 0.82));
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);

    if (newPassword && newPassword !== confirmPassword) {
      setSaveMessage({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email: email.trim() || undefined,
          phone: phone.trim(),
          organization: organization.trim() || undefined,
          avatarUrl: avatarUrl || null,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setSaveMessage({ type: 'error', text: data?.error || 'Failed to save profile.' });
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSaveMessage({ type: 'success', text: 'Profile and security settings updated successfully.' });
      router.refresh();
    } catch {
      setSaveMessage({ type: 'error', text: 'Network error while saving profile.' });
    } finally {
      setSaving(false);
    }
  };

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

  const isAdmin = user.role === 'admin';

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Page Title */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          {isAdmin ? 'Administrator Account Settings' : 'Researcher Account Settings'}
        </h1>
        <p className="text-xs sm:text-sm text-[#A7B1C8]">
          Update your name, profile picture, password, optional email &amp; phone number, and workspace preferences.
        </p>
      </div>

      {/* Editable Profile & Password Form */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-3xl glass-panel p-6 sm:p-8 border border-[#28D7FF]/20 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/5">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-gradient-to-tr from-[#28D7FF]/20 to-[#8B5CF6]/30 flex items-center justify-center text-[#28D7FF] font-bold text-lg uppercase border border-[#28D7FF]/30 shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt={name || 'Avatar'} className="w-full h-full object-cover" />
              ) : name ? (
                name.slice(0, 2)
              ) : (
                <User className="w-6 h-6" />
              )}
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                {isAdmin ? 'Admin Profile & Credentials' : 'Researcher Profile & Credentials'}
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#28D7FF]/15 text-[#28D7FF] border border-[#28D7FF]/30 hover:bg-[#28D7FF]/25 cursor-pointer transition-colors">
                  <Camera className="w-3.5 h-3.5" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </label>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarUrl('')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-[11px] font-mono uppercase ${
              isAdmin
                ? 'text-[#C084FC] bg-[#8B5CF6]/15 border border-[#8B5CF6]/30'
                : 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/30'
            }`}
          >
            {isAdmin ? 'Admin Session' : 'Researcher Session'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
          <div className="space-y-1.5">
            <label className="font-semibold text-[#A7B1C8] block">Full Name</label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your display name"
              className="w-full bg-[#050816]/70 border border-white/15 rounded-xl px-3.5 py-2.5 text-white font-medium focus:outline-none focus:border-[#28D7FF]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-[#A7B1C8]">Email Address</label>
              <span className="text-[10px] font-mono text-[#A7B1C8]/60">Optional</span>
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@organization.org"
              className="w-full bg-[#050816]/70 border border-white/15 rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-[#28D7FF]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-[#A7B1C8]">Phone Number</label>
              <span className="text-[10px] font-mono text-[#A7B1C8]/60">Optional</span>
            </div>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 000-0000"
              className="w-full bg-[#050816]/70 border border-white/15 rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-[#28D7FF]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-[#A7B1C8] block">Organization / Lab</label>
            <input
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="GenomeAI Research Lab"
              className="w-full bg-[#050816]/70 border border-white/15 rounded-xl px-3.5 py-2.5 text-white font-medium focus:outline-none focus:border-[#28D7FF]"
            />
          </div>
        </div>

        {/* Password Change Section */}
        <div className="pt-4 border-t border-white/5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <Lock className="w-4 h-4 text-[#28D7FF]" />
            <span>Change Password (Optional)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current password (optional)"
              className="w-full bg-[#050816]/70 border border-white/15 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#28D7FF]"
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 6 chars)"
              className="w-full bg-[#050816]/70 border border-white/15 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#28D7FF]"
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="w-full bg-[#050816]/70 border border-white/15 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#28D7FF]"
            />
          </div>
        </div>

        {saveMessage && (
          <div
            className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-mono ${
              saveMessage.type === 'success'
                ? 'bg-emerald-500/15 border border-emerald-400/30 text-emerald-300'
                : 'bg-rose-500/15 border border-rose-400/30 text-rose-300'
            }`}
          >
            {saveMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{saveMessage.text}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#28D7FF] to-[#3B82F6] text-slate-950 font-bold text-xs hover:opacity-95 disabled:opacity-50 cursor-pointer transition-opacity"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>

      {/* Security & Active Session Credentials */}
      <div className="rounded-3xl glass-panel p-6 sm:p-8 border border-emerald-500/20 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-white/5">
          <Shield className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-bold text-white tracking-tight">
            Cryptographic &amp; Session Security
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-4 rounded-2xl bg-[#050816]/70 border border-white/5 space-y-1">
            <span className="text-[#A7B1C8] text-[10px] uppercase block">Cookie Transport</span>
            <span className="text-white font-bold block">HTTP-Only JWT</span>
            <p className="text-[11px] text-[#A7B1C8]/80 font-sans mt-1">
              Encrypted JSON Web Token with SameSite Lax protection against CSRF and XSS.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#050816]/70 border border-white/5 space-y-1">
            <span className="text-[#A7B1C8] text-[10px] uppercase block">Database Session</span>
            <span className="text-emerald-400 font-bold block">Active in SQLite</span>
            <p className="text-[11px] text-[#A7B1C8]/80 font-sans mt-1">
              ID: {sessionId.slice(0, 16)}... with automatic 7-day expiration policy.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#050816]/70 border border-white/5 space-y-1">
            <span className="text-[#A7B1C8] text-[10px] uppercase block">Password Protection</span>
            <span className="text-[#28D7FF] font-bold block">Bcrypt / Salted</span>
            <p className="text-[11px] text-[#A7B1C8]/80 font-sans mt-1">
              Work factor 12 salt rounds with zero plaintext storage.
            </p>
          </div>
        </div>

        {/* Terminate Session Button */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/5">
          <span className="text-xs text-[#A7B1C8]">
            Sign out of this computer and invalidate current database session token.
          </span>

          <form action="/api/auth/logout" method="POST" onSubmit={handleLogout}>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-rose-300 bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 hover:border-rose-500/60 transition-all flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Terminate Active Session</span>
            </button>
          </form>
        </div>
      </div>

      {/* Visual & Accessibility Preferences */}
      <div className="rounded-3xl glass-panel p-6 sm:p-8 border border-[#8B5CF6]/20 space-y-6">
        <div className="flex items-center gap-2.5 pb-3 border-b border-white/5">
          <Sliders className="w-5 h-5 text-[#8B5CF6]" />
          <h2 className="text-base font-bold text-white tracking-tight">
            Console Preferences
          </h2>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#050816]/60 border border-white/5">
            <div>
              <span className="text-xs font-bold text-white block">Theme Palette</span>
              <span className="text-[11px] text-[#A7B1C8]">
                Toggle between Dark Biotech theme and Clean Light Laboratory mode across landing, auth, and dashboard.
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-[#28D7FF]/20 border border-[#28D7FF] text-[#28D7FF] shadow-sm font-semibold'
                    : 'bg-white/5 text-[#A7B1C8] hover:text-white border border-transparent'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Dark Mode</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  theme === 'light'
                    ? 'bg-amber-500/20 border border-amber-500 text-amber-500 shadow-sm font-semibold'
                    : 'bg-white/5 text-[#A7B1C8] hover:text-white border border-transparent'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Light Mode</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#050816]/60 border border-white/5">
            <div>
              <span className="text-xs font-bold text-white block">Respect Reduced Motion</span>
              <span className="text-[11px] text-[#A7B1C8]">
                Pause continuous 3D helix animations and dampen motion effects for accessibility.
              </span>
            </div>

            <button
              type="button"
              onClick={toggleReducedMotion}
              className={`px-4 py-2 rounded-xl text-xs font-semibold font-mono transition-all border ${
                reducedMotion
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-white/5 text-[#A7B1C8] border-white/10 hover:text-white'
              }`}
            >
              {reducedMotion ? 'Reduced Motion: ON' : 'Reduced Motion: Standard'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

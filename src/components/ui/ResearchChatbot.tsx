'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bot,
  X,
  Maximize2,
  Minimize2,
  Send,
  Copy,
  Check,
  RotateCcw,
  PlusCircle,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';

interface ChatAction {
  label: string;
  href: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  actions?: ChatAction[];
  error?: boolean;
}

const SUGGESTED_PROMPTS = [
  'Summarize my workspace datasets and experiments',
  'How do I upload a FASTA sequence and run Isolation Forest?',
  'Explain what GC skew and anomaly score mean',
  'Take me to the 3D Genome Knowledge Graph',
];

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hello! I am the GenomeAI Research Assistant. Ask me about your uploaded datasets, anomaly scores, experiment comparisons, or type a DNA sequence to inspect its metrics.',
  timestamp: 'Ready',
  actions: [
    { label: 'New Analysis', href: '/dashboard/new-analysis' },
    { label: '3D Knowledge Graph', href: '/dashboard/knowledge-graph' },
  ],
};

export function ResearchChatbot() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const nextIdRef = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  const sendPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${nextIdRef.current++}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed,
          currentModule: pathname,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: `a-${nextIdRef.current++}`,
        role: 'assistant',
        content: data.reply || 'Analysis completed.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actions: Array.isArray(data.actions) ? data.actions : undefined,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${nextIdRef.current++}`,
          role: 'assistant',
          content:
            'Unable to reach the GenomeAI Copilot service right now. Please verify your session and try again.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id: string, content: string) => {
    navigator.clipboard?.writeText(content).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleRetryLast = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUser) {
      sendPrompt(lastUser.content);
    }
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open GenomeAI Research Assistant"
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-semibold shadow-xl shadow-cyan-500/30 hover:scale-105 transition-transform cursor-pointer border border-white/20"
      >
        <Bot className="w-4 h-4" />
        <span className="hidden sm:inline">AI Research Assistant</span>
      </button>
    );
  }

  return (
    <div
      className={`fixed z-50 flex flex-col bg-slate-950/95 text-slate-100 border border-cyan-400/30 shadow-2xl shadow-cyan-950/60 backdrop-blur-2xl transition-all ${
        fullscreen
          ? 'inset-4 sm:inset-6 rounded-2xl'
          : 'bottom-4 right-4 w-[calc(100vw-2rem)] sm:w-[420px] h-[560px] max-h-[82vh] rounded-2xl'
      }`}
      role="dialog"
      aria-label="GenomeAI Research Assistant"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/[0.03] rounded-t-2xl">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-slate-950">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-white">GenomeAI Research Assistant</p>
            <p className="text-[10px] font-mono text-cyan-300/80 truncate max-w-[190px]">
              Context: {pathname}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleReset}
            title="New conversation"
            aria-label="New conversation"
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setFullscreen((v) => !v)}
            title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
          >
            {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            title="Close assistant"
            aria-label="Close assistant"
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                  : msg.error
                  ? 'bg-rose-500/15 border border-rose-400/30 text-rose-200'
                  : 'bg-white/5 border border-white/10 text-slate-200'
              }`}
            >
              {msg.content}

              {msg.actions && msg.actions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2 border-t border-white/10">
                  {msg.actions.map((act) => (
                    <button
                      key={`${msg.id}-${act.href}`}
                      type="button"
                      onClick={() => {
                        router.push(act.href);
                        if (!fullscreen) setOpen(false);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-200 border border-cyan-400/30 text-[11px] font-mono transition-colors cursor-pointer"
                    >
                      {act.label}
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 mt-1 px-1 text-[10px] font-mono text-slate-500">
              <span>{msg.timestamp}</span>
              {msg.role === 'assistant' && msg.id !== 'welcome' && (
                <>
                  <button
                    type="button"
                    onClick={() => handleCopy(msg.id, msg.content)}
                    className="hover:text-cyan-300 inline-flex items-center gap-0.5 cursor-pointer"
                    title="Copy response"
                  >
                    {copiedId === msg.id ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                  {msg.error && (
                    <button
                      type="button"
                      onClick={handleRetryLast}
                      className="hover:text-cyan-300 inline-flex items-center gap-0.5 cursor-pointer"
                      title="Retry"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-300 bg-white/5 border border-white/10 rounded-xl px-3 py-2 w-fit">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            Querying workspace context...
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Suggested Prompts */}
      <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto no-scrollbar">
        {SUGGESTED_PROMPTS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => sendPrompt(s)}
            className="shrink-0 px-2.5 py-1 rounded-full bg-white/5 hover:bg-cyan-500/20 border border-white/10 text-[11px] text-slate-300 hover:text-cyan-200 transition-colors cursor-pointer"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
        className="p-3 border-t border-white/10 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about datasets, anomalies, or paste DNA..."
          className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send message"
          className="p-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white disabled:opacity-40 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

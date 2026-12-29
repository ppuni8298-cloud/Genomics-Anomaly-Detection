'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, Send, Sparkles, ShieldAlert } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_PROMPTS = [
  'Summarize my workspace experiments, bookmarks, and compute status.',
  'Analyze this sequence: GCGCGCGGCGCCGCGCGGCGGCCGCGCGCGGCGCGCGGCGGCCGCGCGCG',
  'Explain how Isolation Forest and LOF differ for genomic window outliers.',
];

export default function CopilotPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        'Hello! I am the **GenomeAI Research Copilot**. Ask about your saved experiments, compute backend status, or paste a nucleotide sequence (`A/T/G/C`) for grounded compositional analysis.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setMessages((prev) => [...prev, { role: 'user', content: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmed }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply || data.error || 'Unable to generate grounded response.',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Network error reaching `/api/copilot`.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono text-[#28D7FF] bg-[#28D7FF]/10 border border-[#28D7FF]/30 mb-2">
          <Bot className="w-3.5 h-3.5" />
          <span>Retrieval-Grounded Assistant</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          AI Research Copilot
        </h1>
        <p className="text-sm text-[#A7B1C8] mt-1">
          Grounded directly in your Prisma experiments, bookmarks, audit trail, and live PySpark backend telemetry.
        </p>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendPrompt(q)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[#28D7FF]/10 text-[#28D7FF] border border-[#28D7FF]/25 hover:bg-[#28D7FF]/20 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3 h-3 shrink-0" />
            <span className="truncate max-w-xs">{q}</span>
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      <div className="glass-panel rounded-2xl p-5 space-y-4 min-h-[360px] max-h-[520px] overflow-y-auto">
        {messages.map((m, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed ${
              m.role === 'user'
                ? 'bg-[#28D7FF]/15 border border-[#28D7FF]/30 text-white ml-8'
                : 'bg-[#050816]/60 border border-white/10 text-[#F8FAFC] mr-8'
            }`}
          >
            {m.content}
          </motion.div>
        ))}
        {loading && (
          <div className="text-xs font-mono text-[#A7B1C8] animate-pulse">
            Querying workspace records &amp; compute telemetry...
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
        className="flex gap-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your experiments, or paste a DNA sequence..."
          className="flex-1 rounded-xl bg-[#050816]/80 border border-[#1A234A] px-4 py-3 text-sm text-white focus:outline-none focus:border-[#28D7FF]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-[#28D7FF] to-[#8B5CF6] disabled:opacity-50 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>Send</span>
        </button>
      </form>

      <div className="flex items-center gap-2 text-xs text-[#A7B1C8]">
        <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
        <span>
          Statistical anomaly outputs are exploratory research metrics and do not constitute clinical or diagnostic findings.
        </span>
      </div>
    </div>
  );
}

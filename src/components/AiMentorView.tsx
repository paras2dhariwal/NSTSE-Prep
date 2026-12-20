import React, { useState } from 'react';
import {
  BellPlus,
  Bot,
  CalendarClock,
  Check,
  Copy,
  Pencil,
  Send,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import { ALL_SUBJECTS, getMathAndCriticalThinkingSyllabus } from '../data/syllabus';
import { SyllabusOverview } from './SyllabusOverview';
import {
  aggregateMetrics,
  buildOfflineTutorReply,
  generatePatternReminders,
} from '../engine/analyticsEngine';
import {
  ChatMessage,
  CompletedSession,
  StudyReminder,
  SubjectId,
} from '../types/nstse';
import { toPlainEnglish } from '../utils/plainEnglish';

interface AiMentorViewProps {
  sessions: CompletedSession[];
  reminders: StudyReminder[];
  messages: ChatMessage[];
  onUpdateMessages: (updater: (prev: ChatMessage[]) => ChatMessage[]) => void;
  onSaveReminders: (next: StudyReminder[]) => void;
}

export const AiMentorView: React.FC<AiMentorViewProps> = ({
  sessions,
  reminders,
  messages,
  onUpdateMessages,
  onSaveReminders,
}) => {
  const [input, setInput] = useState('');
  const [customSubject, setCustomSubject] = useState<SubjectId | 'General'>('General');
  const [loading, setLoading] = useState(false);

  // Settings & Question action state
  const [showSettings, setShowSettings] = useState(false);
  const [deletePairedReply, setDeletePairedReply] = useState(true);
  const [showExamples, setShowExamples] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  // Manual reminder state
  const [remTitle, setRemTitle] = useState('');
  const [remSubject, setRemSubject] = useState<SubjectId | 'All Subjects'>('Physics');
  const [remTime, setRemTime] = useState('Today · 7:00 PM');

  const fetchAssistantReply = async (
    questionText: string,
    historyContext: ChatMessage[]
  ): Promise<{ text: string; engineLabel: string }> => {
    try {
      if (!navigator.onLine) {
        return {
          text: buildOfflineTutorReply(questionText, sessions),
          engineLabel: 'Offline NSTSE Mentor',
        };
      }

      const summary = aggregateMetrics(sessions, '1m');
      const res = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: questionText,
          persona: 'Gemini 4 Hydrogen',
          history: historyContext.slice(-6).map((m) => ({ role: m.role, text: m.text })),
          context: {
            currentMathAndCriticalThinkingSyllabus: getMathAndCriticalThinkingSyllabus(),
            overallAccuracy: summary.overallAccuracy,
            sessionsCount: summary.sessionsCount,
            weakChapters: summary.weakChapters,
            strongChapters: summary.strongChapters,
            avgSecondsPerQuestion: summary.avgSecondsPerQuestion,
          },
        }),
      });
      const data = await res.json();
      if (res.ok && data.reply) {
        return {
          text: toPlainEnglish(String(data.reply)),
          engineLabel: data.model || 'Gemini 4 Hydrogen',
        };
      }
      return {
        text: buildOfflineTutorReply(questionText, sessions),
        engineLabel: 'Offline NSTSE Mentor',
      };
    } catch {
      return {
        text: buildOfflineTutorReply(questionText, sessions),
        engineLabel: 'Offline NSTSE Mentor',
      };
    }
  };

  const sendPrompt = async (promptText: string, includeSubjectPrefix = false) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const finalQuestion =
      includeSubjectPrefix && customSubject !== 'General' && !trimmed.toLowerCase().includes(customSubject.toLowerCase())
        ? `[Class 9 ${customSubject}] ${trimmed}`
        : trimmed;

    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      text: finalQuestion,
      timestamp: Date.now(),
    };
    const nextHistory = [...messages, userMsg];
    onUpdateMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const reply = await fetchAssistantReply(finalQuestion, nextHistory);
      onUpdateMessages((prev) => [
        ...prev,
        {
          id: `msg-a-${Date.now() + 1}`,
          role: 'assistant',
          text: reply.text,
          timestamp: Date.now(),
          engineLabel: reply.engineLabel,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyMessage = async (id: string, text: string) => {
    const clean = toPlainEnglish(text);
    try {
      await navigator.clipboard.writeText(clean);
    } catch {
      // Fallback copy for restricted clipboard permissions
      const ta = document.createElement('textarea');
      ta.value = clean;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(ta);
      }
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === id ? null : cur));
    }, 1800);
  };

  const handleDeleteMessage = (idx: number) => {
    onUpdateMessages((prev) => {
      const target = prev[idx];
      if (!target) return prev;
      // If deleting a user question and deletePairedReply is on, also remove the assistant reply immediately following it
      if (
        deletePairedReply &&
        target.role === 'user' &&
        prev[idx + 1]?.role === 'assistant'
      ) {
        return prev.filter((_, i) => i !== idx && i !== idx + 1);
      }
      return prev.filter((_, i) => i !== idx);
    });
    if (messages[idx]?.id === editingId) {
      setEditingId(null);
      setEditingText('');
    }
  };

  const handleSaveEditOnly = (id: string) => {
    const trimmed = editingText.trim();
    if (!trimmed) return;
    onUpdateMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, text: trimmed } : m))
    );
    setEditingId(null);
    setEditingText('');
  };

  const handleSaveEditAndReAsk = async (idx: number, id: string) => {
    const trimmed = editingText.trim();
    if (!trimmed || loading) return;

    const historyBefore = messages.slice(0, idx);
    const hasPairedReply = messages[idx + 1]?.role === 'assistant';

    onUpdateMessages((prev) => {
      const updated = prev.map((m) => (m.id === id ? { ...m, text: trimmed } : m));
      if (hasPairedReply) {
        return updated.filter((_, i) => i !== idx + 1);
      }
      return updated;
    });

    setEditingId(null);
    setEditingText('');
    setLoading(true);

    try {
      const updatedUserMsg: ChatMessage = {
        ...messages[idx],
        text: trimmed,
      };
      const reply = await fetchAssistantReply(trimmed, [...historyBefore, updatedUserMsg]);
      const newAssistantMsg: ChatMessage = {
        id: `msg-a-${Date.now() + 1}`,
        role: 'assistant',
        text: reply.text,
        timestamp: Date.now(),
        engineLabel: reply.engineLabel,
      };
      onUpdateMessages((prev) => {
        const userPos = prev.findIndex((m) => m.id === id);
        if (userPos === -1) return [...prev, newAssistantMsg];
        const copy = [...prev];
        copy.splice(userPos + 1, 0, newAssistantMsg);
        return copy;
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePatternReminders = () => {
    const generated = generatePatternReminders(sessions);
    const existingTitles = new Set(reminders.map((r) => r.title));
    const merged = [
      ...generated.filter((g) => !existingTitles.has(g.title)),
      ...reminders,
    ];
    onSaveReminders(merged);
  };

  const handleAddManualReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remTitle.trim()) return;
    const next: StudyReminder = {
      id: `rem-m-${Date.now()}`,
      title: remTitle.trim(),
      subject: remSubject,
      dueTimeLabel: remTime.trim() || 'Daily · 6:00 PM',
      rationale: 'Custom student reminder',
      completed: false,
      createdAt: Date.now(),
      source: 'manual',
    };
    onSaveReminders([next, ...reminders]);
    setRemTitle('');
  };

  const toggleReminder = (id: string) => {
    onSaveReminders(
      reminders.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r))
    );
  };

  const deleteReminder = (id: string) => {
    onSaveReminders(reminders.filter((r) => r.id !== id));
  };

  const quickPrompts = [
    'Analyze my weak chapters and tell me what to study tonight',
    'Explain recoil velocity and Newton second law numericals',
    'Give me NSTSE shortcuts for Mole Concept & Valency',
    'How do I solve the toughest Critical questions in the last 10 Qs?',
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: AI Tutor Conversation */}
      <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white flex flex-col min-h-[600px]">
        {/* Header + Chat Settings button */}
        <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-lg bg-slate-50 border border-slate-200">
              <Bot className="w-5 h-5 text-blue-700" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-lg font-bold text-slate-900">NSTSE AI Study Mentor</h1>
              <p className="text-xs text-slate-500">
                Write your own Class 9 question below · Answers in plain English
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-expanded={showSettings}
            onClick={() => setShowSettings((s) => !s)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
              showSettings
                ? 'border-blue-700 bg-blue-50 text-blue-800'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Settings className="w-3.5 h-3.5" aria-hidden="true" />
            Question Settings
          </button>
        </div>

        {/* Question Management Settings Panel */}
        {showSettings && (
          <div className="border-b border-slate-200 bg-slate-50 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={deletePairedReply}
                  onChange={(e) => setDeletePairedReply(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-blue-700"
                />
                Delete AI answer when deleting its question
              </label>
              <label className="inline-flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showExamples}
                  onChange={(e) => setShowExamples(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-blue-700"
                />
                Show optional example questions
              </label>
            </div>
            <button
              type="button"
              disabled={messages.length === 0}
              onClick={() => {
                onUpdateMessages(() => []);
                setEditingId(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-white px-2.5 py-1 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-40 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Clear All Questions
            </button>
          </div>
        )}

        {/* Primary Custom Question Box right at the top so user NEVER has to use AI suggestions first */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input, true);
          }}
          className="border-b border-slate-200 bg-slate-50/70 px-6 py-4 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="custom-mentor-question" className="text-xs font-bold text-slate-800">
              Ask Your Own Custom Question
            </label>
            <select
              aria-label="Optional subject focus for custom question"
              value={customSubject}
              onChange={(e) => setCustomSubject(e.target.value as SubjectId | 'General')}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700"
            >
              <option value="General">Any Class 9 Subject</option>
              {ALL_SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <textarea
              id="custom-mentor-question"
              rows={2}
              aria-label="Ask the NSTSE AI Mentor"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendPrompt(input, true);
                }
              }}
              placeholder="Type any custom Class 9 question, numerical, derivation, or doubt directly here..."
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 resize-y"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer shrink-0 self-end sm:self-stretch"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              Ask AI
            </button>
          </div>
        </form>

        {/* Optional Quick Examples */}
        {showExamples && (
          <div className="px-6 py-2.5 border-b border-slate-100 space-y-1.5">
            <p className="text-[11px] font-medium text-slate-500">
              Optional examples (or type your own question above):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {quickPrompts.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => sendPrompt(p, false)}
                  className="text-xs text-left rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 hover:border-blue-600 hover:text-blue-800 cursor-pointer transition-colors"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Chat thread with Copy / Edit / Delete actions */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600 leading-relaxed">
              Type your first custom Class 9 question in the box above and click <strong>Ask AI</strong>. After asking, you can <strong>Copy</strong>, <strong>Edit & Re-Ask</strong>, or <strong>Delete</strong> any question right from the conversation.
            </div>
          ) : (
            messages.map((m, idx) => {
              const isUser = m.role === 'user';
              const isEditing = editingId === m.id;
              const isCopied = copiedId === m.id;

              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  {isEditing ? (
                    <div className="w-full max-w-[92%] rounded-xl border border-blue-300 bg-blue-50/60 p-3.5 space-y-2.5">
                      <label
                        htmlFor={`edit-msg-${m.id}`}
                        className="block text-xs font-semibold text-slate-800"
                      >
                        Edit Your Question
                      </label>
                      <textarea
                        id={`edit-msg-${m.id}`}
                        rows={3}
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setEditingText('');
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveEditOnly(m.id)}
                          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                        >
                          Save Text Only
                        </button>
                        <button
                          type="button"
                          disabled={loading || !editingText.trim()}
                          onClick={() => handleSaveEditAndReAsk(idx, m.id)}
                          className="inline-flex items-center gap-1 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50 cursor-pointer"
                        >
                          <Send className="w-3 h-3" aria-hidden="true" />
                          Save & Re-Ask AI
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div
                        className={`max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                          isUser
                            ? 'bg-blue-700 text-white'
                            : 'border border-slate-200 bg-slate-50 text-slate-900'
                        }`}
                      >
                        {isUser ? m.text : toPlainEnglish(m.text)}
                      </div>

                      {/* Question & Answer Settings / Action Strip (Copy, Edit, Delete) */}
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        {m.engineLabel && (
                          <span className="font-mono text-slate-400">{m.engineLabel}</span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(m.id, m.text)}
                          aria-label={`Copy ${isUser ? 'question' : 'answer'}`}
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                              <span className="text-emerald-700 font-medium">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>

                        {isUser && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(m.id);
                              setEditingText(m.text);
                            }}
                            aria-label="Edit question"
                            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(idx)}
                          aria-label={`Delete ${isUser ? 'question' : 'answer'}`}
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
          {loading && (
            <p className="text-xs font-mono text-slate-500">Thinking through your question...</p>
          )}
        </div>
      </section>

      {/* Right: Pattern-Based Reminders */}
      <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <SyllabusOverview />
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Smart Study Reminders</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Generated from your accuracy, question speed, and pause logs
            </p>
          </div>
          <button
            type="button"
            onClick={handleGeneratePatternReminders}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
            Auto-Schedule
          </button>
        </div>

        {/* Add Custom Reminder */}
        <form onSubmit={handleAddManualReminder} className="space-y-3 border-b border-slate-100 pb-5">
          <div>
            <label htmlFor="rem-title" className="block text-xs font-semibold text-slate-700">
              Add Study Reminder
            </label>
            <input
              id="rem-title"
              type="text"
              value={remTitle}
              onChange={(e) => setRemTitle(e.target.value)}
              placeholder="e.g., Solve 25 Heron's Formula Qs"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <select
              aria-label="Reminder subject"
              value={remSubject}
              onChange={(e) => setRemSubject(e.target.value as SubjectId | 'All Subjects')}
              className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-800 bg-white"
            >
              <option value="All Subjects">All Subjects</option>
              {ALL_SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input
              type="text"
              aria-label="Reminder schedule time"
              value={remTime}
              onChange={(e) => setRemTime(e.target.value)}
              placeholder="Today · 7:00 PM"
              className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-800"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <BellPlus className="w-3.5 h-3.5" aria-hidden="true" />
            Save Reminder
          </button>
        </form>

        {/* Reminder List */}
        <div className="space-y-3 max-h-[340px] overflow-y-auto">
          {reminders.length === 0 ? (
            <p className="text-sm text-slate-500">
              No reminders yet. Click <strong>Auto-Schedule</strong> to let the AI generate reminders from your study pattern.
            </p>
          ) : (
            reminders.map((rem) => (
              <div
                key={rem.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-3.5"
              >
                <label className="flex items-start gap-2.5 cursor-pointer flex-1">
                  <input
                    type="checkbox"
                    checked={rem.completed}
                    onChange={() => toggleReminder(rem.id)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-700"
                  />
                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        rem.completed ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {rem.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {rem.subject} · {rem.dueTimeLabel}
                    </p>
                    <p className="text-xs text-slate-600 mt-1">{rem.rationale}</p>
                  </div>
                </label>
                <button
                  type="button"
                  onClick={() => deleteReminder(rem.id)}
                  aria-label={`Delete reminder ${rem.title}`}
                  className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
};

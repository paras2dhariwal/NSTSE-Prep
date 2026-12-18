import React from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  FileSpreadsheet,
  Layers,
  Target,
} from 'lucide-react';
import { CompletedSession, PrepCategory, StudyReminder } from '../types/nstse';
import { aggregateMetrics } from '../engine/analyticsEngine';

interface HomeDashboardProps {
  userId: string;
  sessions: CompletedSession[];
  reminders: StudyReminder[];
  onStartCategory: (category: PrepCategory) => void;
  onOpenAiMentor: () => void;
  onOpenReports: () => void;
  onToggleReminder: (id: string) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  userId,
  sessions,
  reminders,
  onStartCategory,
  onOpenAiMentor,
  onOpenReports,
  onToggleReminder,
}) => {
  const monthMetrics = aggregateMetrics(sessions, '1m');
  const pendingReminders = reminders.filter((r) => !r.completed).slice(0, 3);

  const fourModes: Array<{
    id: PrepCategory;
    index: string;
    title: string;
    subtitle: string;
    meta: string;
    cta: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'subject_wise',
      index: '01',
      title: 'Subject-Wise Practice Quiz & Mocks',
      subtitle:
        'Select one or multiple NSTSE subjects. Choose Live Quiz for instant AI checks or Timed Mock for final scoring.',
      meta: 'Minimum 25 Questions · Progressive Difficulty · Anti-Repeat',
      cta: 'Configure Subject Paper',
      icon: <BookOpen className="w-5 h-5 text-blue-700" aria-hidden="true" />,
    },
    {
      id: 'chapter_wise',
      index: '02',
      title: 'Chapter-Wise Practice Quiz & Mocks',
      subtitle:
        'Target specific Class 9 chapters across any selected subject with escalating conceptual and Olympiad questions.',
      meta: 'Multi-Chapter Filter · 25+ Questions · Fresh Values Every Run',
      cta: 'Select Chapters',
      icon: <Layers className="w-5 h-5 text-blue-700" aria-hidden="true" />,
    },
    {
      id: 'full_length',
      index: '03',
      title: 'Full-Length NSTSE Mocks',
      subtitle:
        'Simulate the real Class 9 NSTSE paper across Maths, Physics, Chemistry, Biology, and Critical Thinking.',
      meta: '25 to 100 Questions · Slide Paper View · Final 5–10 Olympiad Peak',
      cta: 'Launch Full Mock',
      icon: <Target className="w-5 h-5 text-blue-700" aria-hidden="true" />,
    },
    {
      id: 'question_bank_pdf',
      index: '04',
      title: 'Question-Bank PDFs (400–1,000 Qs / Subject)',
      subtitle:
        'Browse, print, or solve Interactive Editable PDFs with 400–1,000 Class 9 questions per subject across Medium, Hard, Complex, Critical & Super Critical levels.',
      meta: '400–1,000 Qs/Subject · Class 9 Medium→Critical · Editable OMR',
      cta: 'Open Editable PDF Bank',
      icon: <FileSpreadsheet className="w-5 h-5 text-blue-700" aria-hidden="true" />,
    },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      {/* Editorial Hero & Quantitative Snapshot */}
      <section className="border-b border-slate-200 pb-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span>Student {userId}</span>
            <span aria-hidden="true">·</span>
            <span>Class 9 NSTSE Olympiad</span>
            <span aria-hidden="true">·</span>
            <span>Offline Ready</span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
            Focused Class 9 NSTSE Practice Workbench
          </h1>
          <p className="mt-2.5 text-base text-slate-600 leading-relaxed">
            Every paper loads as one continuous slide deck—no Previous or Next clutter—with questions that automatically escalate in difficulty and regenerate completely whenever you pause or restart.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-6 sm:gap-8 shrink-0 border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-200">
          <div>
            <p className="text-xs font-medium text-slate-500">Sessions (30d)</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {monthMetrics.sessionsCount}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Accuracy</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {monthMetrics.overallAccuracy}%
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Solved Qs</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {monthMetrics.totalQuestionsAttempted}
            </p>
          </div>
        </div>
      </section>

      {/* Primary 4 Practice Options */}
      <section aria-labelledby="practice-modes-heading">
        <div className="flex items-baseline justify-between gap-4 mb-5">
          <h2 id="practice-modes-heading" className="text-xl font-bold text-slate-900">
            Practice & Question Bank Modes
          </h2>
          <p className="text-xs text-slate-500 hidden sm:block">
            Select any mode to configure subjects, 25+ questions, and timers
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {fourModes.map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => onStartCategory(mode.id)}
              className="group text-left rounded-xl border border-slate-200 bg-white p-6 hover:border-blue-600 hover:shadow-sm transition-all flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums">
                      {mode.index}.
                    </span>
                    <span className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                      {mode.icon}
                    </span>
                  </div>
                  <ArrowRight
                    className="w-4 h-4 text-slate-400 group-hover:text-blue-700 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-blue-800 transition-colors">
                  {mode.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{mode.subtitle}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                <span className="text-xs text-slate-500 truncate">{mode.meta}</span>
                <span className="text-xs font-semibold text-blue-700 whitespace-nowrap shrink-0">
                  {mode.cta}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* AI Mentor & Reports + Active Study Reminders */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                <Bot className="w-5 h-5 text-blue-700" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  05. AI Study Mentor & Pattern Reminders
                </h2>
                <p className="text-xs text-slate-500">
                  Gemini 4 Hydrogen Online · Offline Diagnostic Fallback
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              Ask Class 9 Physics, Chemistry, Maths, Biology, or Critical Thinking questions, request step-by-step derivations, and generate study reminders tuned to your quiz patterns.
            </p>

            {pendingReminders.length > 0 && (
              <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5">
                <p className="text-xs font-semibold text-slate-700">Upcoming Pattern Reminders</p>
                {pendingReminders.map((rem) => (
                  <label
                    key={rem.id}
                    className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={rem.completed}
                      onChange={() => onToggleReminder(rem.id)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                    />
                    <span className="leading-snug">
                      <span className="font-medium text-slate-900">{rem.title}</span>
                      <span className="block text-xs text-slate-500">
                        {rem.subject} · {rem.dueTimeLabel}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={onOpenAiMentor}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Open AI Mentor & Reminders
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                <BarChart3 className="w-5 h-5 text-blue-700" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  06. Deep Reports & Improvements
                </h2>
                <p className="text-xs text-slate-500">
                  Timeline Filters: 1 Day · 1 Week · 2 Weeks · 1 Month
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              Deeply researched AI reports combining accuracy across all 4 modes, time-per-question pacing, Tier 5 Olympiad readiness, and your logged pause/stop reasons.
            </p>

            <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Weakest Focus Area</p>
                <p className="mt-1 font-semibold text-slate-900 truncate">
                  {monthMetrics.weakChapters[0]
                    ? `${monthMetrics.weakChapters[0].chapter} (${monthMetrics.weakChapters[0].accuracy}%)`
                    : 'Not flagged yet'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Strongest Area</p>
                <p className="mt-1 font-semibold text-slate-900 truncate">
                  {monthMetrics.strongChapters[0]
                    ? `${monthMetrics.strongChapters[0].chapter} (${monthMetrics.strongChapters[0].accuracy}%)`
                    : 'Complete a 25-Q set'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={onOpenReports}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Inspect Performance Reports
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

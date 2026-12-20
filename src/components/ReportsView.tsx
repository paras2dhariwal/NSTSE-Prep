import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Brain,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import {
  aggregateMetrics,
  buildOfflineDeepReport,
  TIMELINE_LABELS,
} from '../engine/analyticsEngine';
import { loadCachedReport, saveCachedReport } from '../engine/storage';
import {
  CompletedSession,
  DeepReportData,
  ReportTimeline,
} from '../types/nstse';
import { toPlainEnglish } from '../utils/plainEnglish';
import { SyllabusOverview } from './SyllabusOverview';
import { getMathAndCriticalThinkingSyllabus } from '../data/syllabus';

interface ReportsViewProps {
  sessions: CompletedSession[];
}

const TIMELINES: ReportTimeline[] = ['1d', '1w', '2w', '1m'];

export const ReportsView: React.FC<ReportsViewProps> = ({ sessions }) => {
  const [timeline, setTimeline] = useState<ReportTimeline>('1m');
  const [deepReport, setDeepReport] = useState<DeepReportData | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);

  const metrics = useMemo(
    () => aggregateMetrics(sessions, timeline),
    [sessions, timeline]
  );

  useEffect(() => {
    const cached = loadCachedReport(timeline);
    if (cached && cached.generatedAt >= (sessions[0]?.completedAt ?? 0)) {
      setDeepReport(cached);
    } else {
      setDeepReport(buildOfflineDeepReport(metrics));
    }
  }, [timeline, metrics, sessions]);

  const handleGenerateDeepAiReport = async () => {
    setLoadingReport(true);
    try {
      if (!navigator.onLine) {
        const offline = buildOfflineDeepReport(metrics);
        setDeepReport(offline);
        saveCachedReport(timeline, offline);
        return;
      }

      const res = await fetch('/api/ai/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          timelineLabel: TIMELINE_LABELS[timeline],
          summaryStats: {
            sessionsCount: metrics.sessionsCount,
            completedCount: metrics.completedCount,
            pausedOrStoppedCount: metrics.pausedOrStoppedCount,
            totalQuestionsAttempted: metrics.totalQuestionsAttempted,
            overallAccuracy: metrics.overallAccuracy,
            avgSecondsPerQuestion: metrics.avgSecondsPerQuestion,
            subjectBreakdown: metrics.subjectBreakdown,
            currentMathAndCriticalThinkingSyllabus: getMathAndCriticalThinkingSyllabus(),
            weakChapters: metrics.weakChapters,
            strongChapters: metrics.strongChapters,
            tierAccuracy: metrics.tierAccuracy,
            pauseReasons: metrics.pauseReasons,
          },
        }),
      });
      const data = await res.json();
      if (res.ok && data.report) {
        const full: DeepReportData = {
          ...data.report,
          generatedBy: data.model || 'Gemini 4 Hydrogen',
          generatedAt: Date.now(),
        };
        setDeepReport(full);
        saveCachedReport(timeline, full);
      } else {
        const fallback = buildOfflineDeepReport(metrics);
        setDeepReport(fallback);
        saveCachedReport(timeline, fallback);
      }
    } catch {
      const fallback = buildOfflineDeepReport(metrics);
      setDeepReport(fallback);
      saveCachedReport(timeline, fallback);
    } finally {
      setLoadingReport(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-8">
      {/* Header + Strict 1d / 1w / 2w / 1m Timeline Filter */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Performance Reports & Improvements
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Deeply researched diagnosis across all quizzes, mocks, editable PDFs, and pause logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Report timeline filter"
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
          >
            {TIMELINES.map((tl) => {
              const active = timeline === tl;
              return (
                <button
                  key={tl}
                  type="button"
                  onClick={() => setTimeline(tl)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {TIMELINE_LABELS[tl]}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={loadingReport}
            onClick={handleGenerateDeepAiReport}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingReport ? 'animate-spin' : ''}`} aria-hidden="true" />
            {loadingReport ? 'Analyzing...' : 'Refresh Deep AI Report'}
          </button>
        </div>
      </section>

      {/* Quantitative KPI Row */}
      <SyllabusOverview />
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Sessions ({TIMELINE_LABELS[timeline]})</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {metrics.sessionsCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {metrics.completedCount} completed · {metrics.pausedOrStoppedCount} paused
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Questions Solved</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {metrics.totalQuestionsAttempted}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {metrics.totalCorrect} correct answers
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Overall Accuracy</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-blue-700">
            {metrics.overallAccuracy}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.overallAccuracy >= 75 ? 'Olympiad Competitive' : 'Building Mastery'}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Avg Pace / Question</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {metrics.avgSecondsPerQuestion}s
          </p>
          <p className="mt-1 text-xs text-slate-500">Target ≤ 45s / Q</p>
        </div>
      </section>

      {/* Deeply Researched AI Diagnostic Report */}
      {deepReport && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <span className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                <Brain className="w-5 h-5 text-blue-700" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Deep AI Performance Synthesis ({TIMELINE_LABELS[timeline]})
                </h2>
                <p className="text-xs text-slate-500 font-mono">{deepReport.generatedBy}</p>
              </div>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
            {toPlainEnglish(deepReport.executiveSummary)}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weak Points */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" aria-hidden="true" />
                Weak Points & How to Prepare
              </h3>
              <div className="space-y-3">
                {deepReport.weakPointsAnalysis.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-amber-200 bg-amber-50/50 p-4 space-y-1.5"
                  >
                    <p className="text-sm font-bold text-slate-900">{toPlainEnglish(item.topic)}</p>
                    <p className="text-xs text-slate-700">{toPlainEnglish(item.diagnosis)}</p>
                    <p className="text-xs text-slate-900 font-medium">
                      Preparation Plan: {toPlainEnglish(item.actionPlan)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Strong Points */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                Strong Points & Next Level
              </h3>
              <div className="space-y-3">
                {deepReport.strongPointsAnalysis.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4 space-y-1.5"
                  >
                    <p className="text-sm font-bold text-slate-900">{toPlainEnglish(item.topic)}</p>
                    <p className="text-xs text-slate-700">{toPlainEnglish(item.edge)}</p>
                    <p className="text-xs text-slate-900 font-medium">
                      Next Challenge: {toPlainEnglish(item.nextChallenge)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2 border-t border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Pacing & Pause-Pattern Insights
              </h3>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                {toPlainEnglish(deepReport.behavioralInsights)}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Targeted Prep Action Steps</h3>
              <ol className="mt-2 space-y-1.5 text-sm text-slate-700 list-decimal list-inside">
                {deepReport.sevenDaySprintPlan.map((step, i) => (
                  <li key={i}>{toPlainEnglish(step)}</li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      )}

      {/* Subject Mastery & Difficulty Tier Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Subject-Wise Breakdown</h2>
          <div className="space-y-3.5">
            {metrics.subjectBreakdown.map((sub) => {
              const statusLabel =
                sub.attempted === 0
                  ? 'No Data'
                  : sub.accuracy >= 75
                  ? 'Strong'
                  : sub.accuracy >= 55
                  ? 'Developing'
                  : 'Needs Focus';
              return (
                <div key={sub.subject} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">{sub.subject}</span>
                    <span className="font-mono tabular-nums text-slate-600">
                      {sub.accuracy}% ({sub.correct}/{sub.attempted}) · {sub.avgSeconds}s/Q ·{' '}
                      <strong>{statusLabel}</strong>
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        sub.accuracy >= 75
                          ? 'bg-emerald-600'
                          : sub.accuracy >= 55
                          ? 'bg-blue-600'
                          : 'bg-amber-600'
                      }`}
                      style={{ width: `${sub.attempted > 0 ? Math.max(4, sub.accuracy) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Progressive Difficulty Accuracy
          </h2>
          <p className="text-xs text-slate-500">
            Tracks accuracy as questions escalate from Tier 1 (Q1) to Tier 5 (Final 5–10 Qs).
          </p>
          <div className="space-y-2.5">
            {[1, 2, 3, 4, 5].map((tier) => {
              const t = metrics.tierAccuracy[tier];
              const names: Record<number, string> = {
                1: 'Level 1 · Medium',
                2: 'Level 2 · Hard',
                3: 'Level 3 · Complex',
                4: 'Level 4 · Critical',
                5: 'Level 5 · Super Critical',
              };
              return (
                <div
                  key={tier}
                  className="flex items-center justify-between text-xs border-b border-slate-100 pb-2"
                >
                  <span className="font-medium text-slate-800">{names[tier]}</span>
                  <span className="font-mono tabular-nums text-slate-700">
                    {t.attempted > 0 ? `${t.accuracy}% (${t.correct}/${t.attempted})` : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Logged Pause / Stop Reasons */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          Logged Pause & Early-Stop Reasons ({TIMELINE_LABELS[timeline]})
        </h2>
        {metrics.pauseReasons.length === 0 ? (
          <p className="text-sm text-slate-500">
            No paused or stopped sessions recorded in this timeframe.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {metrics.pauseReasons.map((item, idx) => (
              <div key={idx} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="text-slate-900 font-medium">"{item.reason}"</span>
                <span className="text-xs font-mono text-slate-500">
                  {item.category.replace('_', ' ')} · {new Date(item.date).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

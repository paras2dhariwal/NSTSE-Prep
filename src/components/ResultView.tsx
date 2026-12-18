import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { CompletedSession, Question } from '../types/nstse';

interface ResultViewProps {
  session: CompletedSession;
  questions: Question[];
  onBackHome: () => void;
  onStartFreshRetry: () => void;
}

export const ResultView: React.FC<ResultViewProps> = ({
  session,
  questions,
  onBackHome,
  onStartFreshRetry,
}) => {
  const [filter, setFilter] = useState<'all' | 'incorrect' | 'unanswered'>('all');

  const answerByQ = new Map(session.answers.map((a) => [a.questionId, a]));

  const subjectSummary = new Map<string, { attempted: number; correct: number }>();
  for (const ans of session.answers) {
    if (ans.selectedIndex === null) continue;
    const prev = subjectSummary.get(ans.subject) ?? { attempted: 0, correct: 0 };
    prev.attempted++;
    if (ans.isCorrect) prev.correct++;
    subjectSummary.set(ans.subject, prev);
  }

  const visibleQuestions = questions.filter((q) => {
    const rec = answerByQ.get(q.id);
    if (filter === 'incorrect') return rec && rec.selectedIndex !== null && !rec.isCorrect;
    if (filter === 'unanswered') return !rec || rec.selectedIndex === null;
    return true;
  });

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Dashboard
        </button>

        <button
          type="button"
          onClick={onStartFreshRetry}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          Start New Attempt (Brand-New Questions)
        </button>
      </div>

      {/* Scorecard Header */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-6">
          <div>
            <p className="text-xs font-mono text-slate-500">
              {session.status === 'completed'
                ? 'Paper Completed'
                : `Paused / Stopped Early · Reason: "${session.pauseOrStopReason}"`}
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900">
              Session Scorecard & Solution Review
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Subjects: {session.config.subjects.join(', ')} · Mode:{' '}
              {session.config.mode === 'quiz' ? 'Live Quiz' : 'Timed Mock'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-6 shrink-0">
            <div>
              <p className="text-xs text-slate-500">Score</p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
                {session.correctCount}/{session.totalQuestions}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Accuracy</p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-blue-700">
                {session.accuracyPercent}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Time Taken</p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
                {Math.floor(session.totalTimeSpentSeconds / 60)}m {session.totalTimeSpentSeconds % 60}s
              </p>
            </div>
          </div>
        </div>

        {/* Subject Breakdown */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from(subjectSummary.entries()).map(([subject, stat]) => {
            const pct = stat.attempted > 0 ? Math.round((stat.correct / stat.attempted) * 100) : 0;
            return (
              <div key={subject} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between text-sm font-semibold text-slate-900">
                  <span>{subject}</span>
                  <span className="font-mono tabular-nums">{pct}%</span>
                </div>
                <p className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
                  {stat.correct} correct out of {stat.attempted} attempted
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Question-by-Question Review */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-slate-900">Detailed Solutions</h2>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['all', 'incorrect', 'unanswered'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  filter === tab
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab === 'all' ? 'All Questions' : tab === 'incorrect' ? 'Incorrect' : 'Unanswered'}
              </button>
            ))}
          </div>
        </div>

        {visibleQuestions.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">No questions match this filter.</p>
        ) : (
          <div className="divide-y divide-slate-200">
            {visibleQuestions.map((q) => {
              const rec = answerByQ.get(q.id);
              const sel = rec?.selectedIndex ?? null;
              const isCorrect = rec?.isCorrect ?? false;

              return (
                <div key={q.id} className="py-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-800">
                      Q{q.questionNumber} · {q.subject} · {q.chapter} · {q.difficultyLabel}
                    </span>
                    <span className="flex items-center gap-1.5 font-semibold">
                      {sel === null ? (
                        <span className="text-slate-500">Skipped</span>
                      ) : isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                          <span className="text-emerald-700">Correct</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-red-600" aria-hidden="true" />
                          <span className="text-red-700">Incorrect</span>
                        </>
                      )}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base font-medium text-slate-900 whitespace-pre-line">
                    {q.prompt}
                  </p>

                  <div className="text-xs space-y-1 text-slate-700">
                    <p>
                      <strong>Correct Answer:</strong> ({String.fromCharCode(65 + q.correctIndex)}){' '}
                      {q.options[q.correctIndex]}
                    </p>
                    {sel !== null && !isCorrect && (
                      <p className="text-red-700">
                        <strong>Your Selection:</strong> ({String.fromCharCode(65 + sel)}){' '}
                        {q.options[sel]}
                      </p>
                    )}
                    {rec?.userNote && (
                      <p className="font-mono text-slate-600">
                        <strong>Your PDF Margin Note:</strong> {rec.userNote}
                      </p>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-lg p-3 border border-slate-100">
                    {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Clock,
  PauseCircle,
  Printer,
  Send,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import {
  AnswerRecord,
  CompletedSession,
  Question,
  SessionConfig,
  SessionStatus,
} from '../types/nstse';
import { buildOfflineTutorReply } from '../engine/analyticsEngine';
import { toPlainEnglish } from '../utils/plainEnglish';

interface ExamPaperViewProps {
  sessionId: string;
  config: SessionConfig;
  questions: Question[];
  pastSessions: CompletedSession[];
  onSlideChange?: (index: number, answers: Record<string, number>, notes: Record<string, string>) => void;
  onComplete: (result: CompletedSession) => void;
  onPauseOrStop: (result: CompletedSession) => void;
}

export const ExamPaperView: React.FC<ExamPaperViewProps> = ({
  sessionId,
  config,
  questions,
  pastSessions,
  onSlideChange,
  onComplete,
  onPauseOrStop,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{ active: boolean; startX: number; scrollLeft: number }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [timeSpentMap, setTimeSpentMap] = useState<Record<string, number>>({});
  const [paperSecondsLeft, setPaperSecondsLeft] = useState(config.totalMinutesLimit * 60);
  const [questionSecondsElapsed, setQuestionSecondsElapsed] = useState(0);
  const [totalElapsed, setTotalElapsed] = useState(0);

  // Live Quiz AI follow-up state
  const [aiDoubtMap, setAiDoubtMap] = useState<Record<string, string>>({});
  const [aiDoubtReplyMap, setAiDoubtReplyMap] = useState<Record<string, string>>({});
  const [aiLoadingId, setAiLoadingId] = useState<string | null>(null);

  // Pause / Stop mandatory reason modal
  const [stopModalMode, setStopModalMode] = useState<'paused_with_reason' | 'stopped_with_reason' | null>(
    null
  );
  const [reasonText, setReasonText] = useState('');
  const [reasonError, setReasonError] = useState('');

  const isEditablePdf = config.category === 'question_bank_pdf';
  const isLiveQuiz = config.mode === 'quiz';

  // Dual timer loop
  useEffect(() => {
    if (stopModalMode) return;
    const interval = window.setInterval(() => {
      setTotalElapsed((t) => t + 1);
      setQuestionSecondsElapsed((q) => q + 1);
      const curQ = questions[currentIndex];
      if (curQ) {
        setTimeSpentMap((prev) => ({
          ...prev,
          [curQ.id]: (prev[curQ.id] ?? 0) + 1,
        }));
      }
      setPaperSecondsLeft((left) => {
        if (left <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return left - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [currentIndex, questions, stopModalMode]);

  // Auto-submit when total paper timer hits zero
  useEffect(() => {
    if (paperSecondsLeft === 0) {
      finalizePaper('completed');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paperSecondsLeft]);

  const scrollToSlide = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(questions.length - 1, targetIdx));
    const el = trackRef.current;
    if (el) {
      const slideWidth = el.clientWidth;
      el.scrollTo({ left: clamped * slideWidth, behavior: 'smooth' });
    }
    setCurrentIndex(clamped);
    setQuestionSecondsElapsed(0);
    onSlideChange?.(clamped, answers, notes);
  };

  // Sync horizontal scroll position with currentIndex
  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== currentIndex && idx >= 0 && idx < questions.length) {
      setCurrentIndex(idx);
      setQuestionSecondsElapsed(0);
      onSlideChange?.(idx, answers, notes);
    }
  };

  // Keyboard ArrowLeft / ArrowRight slide support (no Prev/Next buttons rendered)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (stopModalMode) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        scrollToSlide(currentIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        scrollToSlide(currentIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, stopModalMode]);

  // Mouse drag-to-slide on desktop track
  const onPointerDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, input, textarea, label')) return;
    const el = trackRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
    };
  };

  const onPointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || !trackRef.current) return;
    const x = e.pageX - trackRef.current.offsetLeft;
    const walk = (x - dragStateRef.current.startX) * 1.25;
    trackRef.current.scrollLeft = dragStateRef.current.scrollLeft - walk;
  };

  const onPointerUp = () => {
    dragStateRef.current.active = false;
  };

  const handleSelectOption = (question: Question, optIdx: number) => {
    // In Live Quiz mode, once an option is ticked, lock that question so user sees truth immediately
    if (isLiveQuiz && answers[question.id] !== undefined) {
      return;
    }

    const updatedAnswers = { ...answers, [question.id]: optIdx };
    setAnswers(updatedAnswers);
    onSlideChange?.(currentIndex, updatedAnswers, notes);

    // In Mock mode, ticking an option automatically slides smoothly to the next question
    if (!isLiveQuiz && currentIndex < questions.length - 1) {
      window.setTimeout(() => {
        scrollToSlide(currentIndex + 1);
      }, 280);
    }
  };

  const buildCompletedPayload = (
    status: SessionStatus,
    pauseOrStopReason?: string
  ): CompletedSession => {
    const records: AnswerRecord[] = questions.map((q) => {
      const sel = answers[q.id] ?? null;
      const isCorrect = sel !== null && sel === q.correctIndex;
      return {
        questionId: q.id,
        signature: q.signature,
        subject: q.subject,
        chapter: q.chapter,
        difficultyTier: q.difficultyTier,
        selectedIndex: sel,
        correctIndex: q.correctIndex,
        isCorrect,
        timeSpentSeconds: timeSpentMap[q.id] ?? 0,
        userNote: notes[q.id] || undefined,
      };
    });

    const answeredCount = records.filter((r) => r.selectedIndex !== null).length;
    const correctCount = records.filter((r) => r.isCorrect).length;
    const accuracyPercent =
      answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

    return {
      id: sessionId,
      createdAt: Date.now() - totalElapsed * 1000,
      completedAt: Date.now(),
      config,
      status,
      pauseOrStopReason,
      totalQuestions: questions.length,
      answeredCount,
      correctCount,
      accuracyPercent,
      totalTimeSpentSeconds: totalElapsed,
      answers: records,
    };
  };

  const finalizePaper = (status: SessionStatus) => {
    const payload = buildCompletedPayload(status);
    onComplete(payload);
  };

  const handleSubmitPauseOrStop = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = reasonText.trim();
    if (cleaned.length < 5) {
      setReasonError('Please write a clear reason (at least 5 characters) before pausing or stopping.');
      return;
    }
    const payload = buildCompletedPayload(stopModalMode ?? 'paused_with_reason', cleaned);
    setStopModalMode(null);
    onPauseOrStop(payload);
  };

  const handleAskQuestionAi = async (q: Question) => {
    const customPrompt =
      aiDoubtMap[q.id]?.trim() ||
      `Explain step-by-step how to solve this Class 9 NSTSE question: "${q.prompt}"`;
    setAiLoadingId(q.id);
    try {
      if (!navigator.onLine) {
        setAiDoubtReplyMap((prev) => ({
          ...prev,
          [q.id]: `${q.explanation} (Offline AI Note: ${buildOfflineTutorReply(q.prompt, pastSessions)})`,
        }));
        return;
      }
      const res = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `${customPrompt}\nQuestion: ${q.prompt}\nOptions: ${q.options.join(' | ')}\nCorrect Option: ${q.options[q.correctIndex]}`,
          persona: 'Gemini 4 Hydrogen',
        }),
      });
      const data = await res.json();
      if (res.ok && data.reply) {
        setAiDoubtReplyMap((prev) => ({ ...prev, [q.id]: toPlainEnglish(String(data.reply)) }));
      } else {
        setAiDoubtReplyMap((prev) => ({
          ...prev,
          [q.id]: `${q.explanation} · Concept Tip: ${q.conceptHint}`,
        }));
      }
    } catch {
      setAiDoubtReplyMap((prev) => ({
        ...prev,
        [q.id]: `${q.explanation} · Concept Tip: ${q.conceptHint}`,
      }));
    } finally {
      setAiLoadingId(null);
    }
  };

  const formatMMSS = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const answeredTotal = Object.keys(answers).length;
  const activeQ = questions[currentIndex];
  const overQuestionBudget = questionSecondsElapsed > config.secondsPerQuestion;

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 py-5 space-y-5">
      {/* Paper Control & Dual Timer Bar */}
      <section className="rounded-xl border border-slate-200 bg-white px-4 sm:px-5 py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 no-print">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">
              {isEditablePdf ? 'Editable PDF Paper' : isLiveQuiz ? 'Live AI Quiz' : 'Timed Mock Paper'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{config.subjects.join(', ')}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums font-medium text-slate-800">
              Answered {answeredTotal}/{questions.length}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Slide horizontally across the paper or tap any question number below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Question Timer */}
          <div
            className={`px-3 py-1.5 rounded-lg border text-xs font-mono tabular-nums flex items-center gap-1.5 ${
              overQuestionBudget
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Q{currentIndex + 1}: {questionSecondsElapsed}s / {config.secondsPerQuestion}s
            </span>
          </div>

          {/* Paper Timer */}
          <div
            className={`px-3 py-1.5 rounded-lg border text-xs font-mono tabular-nums font-semibold ${
              paperSecondsLeft < 120
                ? 'border-red-300 bg-red-50 text-red-800'
                : 'border-slate-200 bg-slate-900 text-white'
            }`}
          >
            Paper: {formatMMSS(paperSecondsLeft)}
          </div>

          {isEditablePdf && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              Print PDF
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setReasonText('');
              setReasonError('');
              setStopModalMode('paused_with_reason');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <PauseCircle className="w-3.5 h-3.5" aria-hidden="true" />
            Pause / Stop
          </button>

          <button
            type="button"
            onClick={() => finalizePaper('completed')}
            className="rounded-lg bg-blue-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
          >
            View Final Result
          </button>
        </div>
      </section>

      {/* Slide Question Scrubber Rail (Direct jump without Prev/Next buttons) */}
      <nav
        aria-label="Paper Question Rail"
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 no-print"
      >
        {questions.map((q, idx) => {
          const picked = answers[q.id];
          const isCurrent = idx === currentIndex;
          let tone = 'border-slate-200 bg-white text-slate-700 hover:border-slate-400';
          if (picked !== undefined) {
            if (isLiveQuiz) {
              tone =
                picked === q.correctIndex
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                  : 'border-red-600 bg-red-50 text-red-900';
            } else {
              tone = 'border-blue-700 bg-blue-50 text-blue-900';
            }
          }
          if (isCurrent) {
            tone += ' ring-2 ring-blue-600 ring-offset-1';
          }
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => scrollToSlide(idx)}
              aria-label={`Jump to question ${q.questionNumber}`}
              className={`h-8 min-w-8 px-2 rounded-md border text-xs font-mono font-semibold tabular-nums shrink-0 cursor-pointer transition-colors ${tone}`}
            >
              {q.questionNumber}
            </button>
          );
        })}
      </nav>

      {/* Horizontal Slide-All-Together Paper Track (ZERO Previous / Next buttons!) */}
      <section
        ref={trackRef}
        onScroll={handleTrackScroll}
        onMouseDown={onPointerDown}
        onMouseMove={onPointerMove}
        onMouseUp={onPointerUp}
        onMouseLeave={onPointerUp}
        data-testid="question-slide-track"
        aria-label="Interactive Question Paper Slides"
        className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar rounded-xl border border-slate-200 bg-white select-none md:select-text"
      >
        {questions.map((q, idx) => {
          // For large 400-1,000 Q Editable PDF decks, keep slides beyond ±4 lightweight so sliding/jumping stays instant
          if (questions.length > 80 && Math.abs(idx - currentIndex) > 4) {
            return (
              <article
                key={q.id}
                data-testid={`question-slide-${idx + 1}`}
                className="w-full shrink-0 snap-start p-6 sm:p-10 min-h-[360px]"
              />
            );
          }
          const picked = answers[q.id];
          const hasAnswered = picked !== undefined;
          const isCorrect = hasAnswered && picked === q.correctIndex;

          return (
            <article
              key={q.id}
              data-testid={`question-slide-${idx + 1}`}
              className={`w-full shrink-0 snap-start p-6 sm:p-10 ${
                isEditablePdf ? 'bg-[#FCFBF7]' : 'bg-white'
              }`}
            >
              {/* Header metadata line (Zero-Pill clean typography) */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    Question {q.questionNumber} of {questions.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-blue-800">{q.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span>{q.chapter}</span>
                  {q.bankRef && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-slate-500">PDF Ref {q.bankRef}</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs font-mono text-slate-600 tabular-nums">
                  <span>{q.difficultyLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>Intensity {q.difficultyScore}/100</span>
                </div>
              </div>

              {/* Question Stem */}
              <div className="mt-6 max-w-3xl">
                <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed whitespace-pre-line">
                  {q.prompt}
                </h2>
              </div>

              {/* Options (OMR style for Editable PDF, crisp interactive cards for Quiz/Mock) */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-4xl">
                {q.options.map((opt, optIdx) => {
                  const letter = String.fromCharCode(65 + optIdx);
                  const isSelected = picked === optIdx;
                  const isTrueAnswer = optIdx === q.correctIndex;

                  let cardClass =
                    'border-slate-200 bg-white hover:border-blue-600 text-slate-900';
                  let badgeClass = 'border-slate-300 text-slate-700 bg-slate-50';

                  if (isLiveQuiz && hasAnswered) {
                    if (isTrueAnswer) {
                      cardClass = 'border-emerald-600 bg-emerald-50 text-emerald-950';
                      badgeClass = 'border-emerald-700 bg-emerald-700 text-white';
                    } else if (isSelected && !isTrueAnswer) {
                      cardClass = 'border-red-600 bg-red-50 text-red-950';
                      badgeClass = 'border-red-700 bg-red-700 text-white';
                    } else {
                      cardClass = 'border-slate-200 bg-slate-50/50 text-slate-500';
                    }
                  } else if (isSelected) {
                    cardClass = 'border-blue-700 bg-blue-50 text-blue-950';
                    badgeClass = 'border-blue-700 bg-blue-700 text-white';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isLiveQuiz && hasAnswered}
                      onClick={() => handleSelectOption(q, optIdx)}
                      className={`text-left rounded-lg border p-4 transition-colors flex items-start gap-3.5 cursor-pointer disabled:cursor-default ${cardClass}`}
                    >
                      <span
                        className={`h-7 w-7 ${
                          isEditablePdf ? 'rounded-full' : 'rounded-md'
                        } border font-mono text-xs font-bold flex items-center justify-center shrink-0 ${badgeClass}`}
                      >
                        {letter}
                      </span>
                      <span className="text-sm sm:text-base font-medium leading-snug pt-0.5">
                        {opt}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Editable PDF Margin Scratchpad */}
              {isEditablePdf && (
                <div className="mt-6 max-w-4xl">
                  <label
                    htmlFor={`pdf-note-${q.id}`}
                    className="block text-xs font-semibold text-slate-600"
                  >
                    Editable PDF Margin Note / Rough Calculation
                  </label>
                  <input
                    id={`pdf-note-${q.id}`}
                    type="text"
                    value={notes[q.id] ?? ''}
                    onChange={(e) => {
                      const nextNotes = { ...notes, [q.id]: e.target.value };
                      setNotes(nextNotes);
                      onSlideChange?.(currentIndex, answers, nextNotes);
                    }}
                    placeholder="Write formula, unit conversion, or PDF margin note..."
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-mono text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              )}

              {/* Live Quiz Instant AI Evaluation */}
              {isLiveQuiz && hasAnswered && (
                <div
                  role="status"
                  className={`mt-6 max-w-4xl rounded-xl border p-5 ${
                    isCorrect
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-red-200 bg-red-50/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      {isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-700" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-700" aria-hidden="true" />
                      )}
                      <span
                        className={`text-sm font-bold ${
                          isCorrect ? 'text-emerald-900' : 'text-red-900'
                        }`}
                      >
                        {isCorrect
                          ? 'Correct Answer Verified'
                          : `Incorrect · Correct Option: (${String.fromCharCode(65 + q.correctIndex)}) ${q.options[q.correctIndex]}`}
                      </span>
                    </div>
                    <span className="text-xs font-mono text-slate-600">
                      Slide right for Q{Math.min(questions.length, idx + 2)}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-slate-800 leading-relaxed">{q.explanation}</p>
                  <p className="mt-2 text-xs text-slate-600">
                    <strong>Key Concept:</strong> {q.conceptHint}
                  </p>

                  {/* Ask AI Tutor Follow-Up inside Quiz */}
                  <div className="mt-4 pt-3 border-t border-slate-200/80 flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      aria-label={`Ask AI about question ${q.questionNumber}`}
                      value={aiDoubtMap[q.id] ?? ''}
                      onChange={(e) =>
                        setAiDoubtMap((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      placeholder="Ask AI for an alternative shortcut or deeper derivation..."
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={aiLoadingId === q.id}
                      onClick={() => handleAskQuestionAi(q)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                    >
                      <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                      {aiLoadingId === q.id ? 'Thinking...' : 'Ask AI'}
                      <Send className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>

                  {aiDoubtReplyMap[q.id] && (
                    <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3.5 text-xs text-slate-800 leading-relaxed whitespace-pre-line">
                      {aiDoubtReplyMap[q.id]}
                    </div>
                  )}
                </div>
              )}

              {/* End-of-paper summary trigger on last slide */}
              {idx === questions.length - 1 && (
                <div className="mt-8 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-sm text-slate-600">
                    Reached end of paper ({answeredTotal} of {questions.length} answered).
                  </p>
                  <button
                    type="button"
                    onClick={() => finalizePaper('completed')}
                    className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 cursor-pointer"
                  >
                    Submit & View Complete Report
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </section>

      {/* Subtle slide position indicator footer (no Prev/Next buttons) */}
      <div className="flex items-center justify-between text-xs text-slate-500 no-print">
        <span>
          Active Slide: {activeQ?.questionNumber ?? 1} / {questions.length}
        </span>
        <span>
          Swipe, drag, trackpad-scroll, or press Arrow keys to slide across the paper
        </span>
      </div>

      {/* Mandatory Pause / Stop Reason Modal */}
      {stopModalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pause-reason-title"
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <h3 id="pause-reason-title" className="text-lg font-bold text-slate-900">
              Reason Required to Pause or Stop
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Explain why you are stopping or pausing this session. Your reason is logged in Performance Reports, and your next attempt will load completely fresh questions.
            </p>

            <form onSubmit={handleSubmitPauseOrStop} className="mt-4 space-y-4">
              <div>
                <label htmlFor="pause-reason-input" className="block text-xs font-semibold text-slate-800">
                  Your Reason (Required)
                </label>
                <textarea
                  id="pause-reason-input"
                  rows={3}
                  value={reasonText}
                  onChange={(e) => setReasonText(e.target.value)}
                  placeholder="e.g., Need to revise Newton's laws formulas first, or taking a short break..."
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              {reasonError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                >
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" aria-hidden="true" />
                  <span>{reasonError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setStopModalMode(null)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Resume Paper
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                >
                  Save Reason & Exit Paper
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

import React, { useMemo, useState } from 'react';
import { SyllabusOverview } from './SyllabusOverview';
import {
  ArrowLeft,
  Check,
  FileText,
  Play,
  Printer,
  ShieldAlert,
} from 'lucide-react';
import {
  ALL_SUBJECTS,
  getChaptersForSubjects,
  SUBJECT_DESCRIPTIONS,
} from '../data/syllabus';
import {
  generateBankQuestionsForSubject,
  bankSizeForSubject,
  MIN_QUESTIONS_PER_SESSION,
  validateSessionConfig,
} from '../engine/questionGenerator';
import {
  PrepCategory,
  SessionConfig,
  SessionMode,
  SubjectId,
} from '../types/nstse';

interface SessionConfigViewProps {
  category: PrepCategory;
  onBack: () => void;
  onLaunchSession: (config: SessionConfig) => void;
}

const CATEGORY_META: Record<
  PrepCategory,
  { title: string; subtitle: string; defaultSubjects: SubjectId[]; defaultMode: SessionMode; defaultCount: number }
> = {
  subject_wise: {
    title: 'Subject-Wise Practice Quiz & Mocks',
    subtitle:
      'Pick one or multiple subjects. Difficulty escalates automatically from Q1 to the toughest final Olympiad questions.',
    defaultSubjects: ['Physics'],
    defaultMode: 'quiz',
    defaultCount: 50,
  },
  chapter_wise: {
    title: 'Chapter-Wise Practice Quiz & Mocks',
    subtitle:
      'Select your subjects, then choose one or more specific Class 9 chapters to drill with fresh numericals.',
    defaultSubjects: ['Mathematics'],
    defaultMode: 'quiz',
    defaultCount: 50,
  },
  full_length: {
    title: 'Full-Length NSTSE Mock Paper',
    subtitle:
      'Multi-subject Class 9 NSTSE simulation with progressive difficulty and slide-only paper navigation.',
    defaultSubjects: [...ALL_SUBJECTS],
    defaultMode: 'mock',
    defaultCount: 100,
  },
  question_bank_pdf: {
    title: 'Question-Bank PDFs · 1,500 Mathematics Questions',
    subtitle:
      'Open an Interactive Editable PDF (clickable OMR bubbles, margin notes, instant or final check) or browse & print 400–800+ Class 9 questions per subject across Medium, Hard, Complex, Critical, and Super Critical levels.',
    defaultSubjects: ['Physics', 'Mathematics'],
    defaultMode: 'quiz',
    defaultCount: 400,
  },
};

export const SessionConfigView: React.FC<SessionConfigViewProps> = ({
  category,
  onBack,
  onLaunchSession,
}) => {
  const meta = CATEGORY_META[category];

  const [subjects, setSubjects] = useState<SubjectId[]>(meta.defaultSubjects);
  const [chapters, setChapters] = useState<string[]>(() =>
    category === 'chapter_wise'
      ? [getChaptersForSubjects(meta.defaultSubjects)[0]?.name].filter(Boolean) as string[]
      : []
  );
  const [mode, setMode] = useState<SessionMode>(meta.defaultMode);
  const [questionCount, setQuestionCount] = useState<number>(meta.defaultCount);
  const [secondsPerQuestion, setSecondsPerQuestion] = useState<number>(45);
  const [totalMinutesLimit, setTotalMinutesLimit] = useState<number>(
    category === 'question_bank_pdf' ? 120 : 25
  );
  const [error, setError] = useState<string>('');
  const [previewSubject, setPreviewSubject] = useState<SubjectId>('Physics');
  const [previewCount, setPreviewCount] = useState<number>(1500);
  const [previewLevelFilter, setPreviewLevelFilter] = useState<string>('ALL');
  const [previewPage, setPreviewPage] = useState<number>(1);
  const [expandAllPreview, setExpandAllPreview] = useState<boolean>(false);
  const [showPdfPreview, setShowPdfPreview] = useState<boolean>(
    category === 'question_bank_pdf'
  );

  const availableChapters = useMemo(() => getChaptersForSubjects(subjects), [subjects]);

  const previewQuestions = useMemo(
    () =>
      showPdfPreview
        ? generateBankQuestionsForSubject(previewSubject, 0, Math.min(previewCount, bankSizeForSubject(previewSubject)))
        : [],
    [previewSubject, previewCount, showPdfPreview]
  );

  const filteredPreviewQuestions = useMemo(() => {
    if (previewLevelFilter === 'ALL') return previewQuestions;
    return previewQuestions.filter((q) => q.difficultyLabel === previewLevelFilter);
  }, [previewQuestions, previewLevelFilter]);

  const PAGE_SIZE = 50;
  const totalPreviewPages = Math.max(1, Math.ceil(filteredPreviewQuestions.length / PAGE_SIZE));
  const safePage = Math.min(previewPage, totalPreviewPages);
  const visiblePreviewQuestions = expandAllPreview
    ? filteredPreviewQuestions
    : filteredPreviewQuestions.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleSubject = (subject: SubjectId) => {
    setSubjects((prev) => {
      const exists = prev.includes(subject);
      const next = exists ? prev.filter((s) => s !== subject) : [...prev, subject];
      if (category === 'chapter_wise') {
        const validChapterNames = new Set(getChaptersForSubjects(next).map((c) => c.name));
        setChapters((chPrev) => chPrev.filter((ch) => validChapterNames.has(ch)));
      }
      return next;
    });
  };

  const toggleChapter = (chapterName: string) => {
    setChapters((prev) =>
      prev.includes(chapterName)
        ? prev.filter((c) => c !== chapterName)
        : [...prev, chapterName]
    );
  };

  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    const cfg: SessionConfig = {
      category,
      mode,
      subjects,
      chapters: category === 'chapter_wise' ? chapters : [],
      questionCount: Number(questionCount),
      secondsPerQuestion: Number(secondsPerQuestion),
      totalMinutesLimit: Number(totalMinutesLimit),
    };
    const validationError = validateSessionConfig(cfg);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    try {
      onLaunchSession(cfg);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to generate this paper.');
    }
  };

  const countPresets =
    category === 'question_bank_pdf' ? [25, 400, 600, 1000, 1500] : [25, 50, 75, 100, 150, 200];

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4 no-print">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Dashboard
        </button>
        <span className="text-xs font-mono text-slate-500">
          Minimum 25 Questions · Fresh Non-Repeating Set
        </span>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 no-print">
        <h1 className="text-2xl font-bold text-slate-900">{meta.title}</h1>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{meta.subtitle}</p>

        <form onSubmit={handleLaunch} className="mt-7 space-y-7">
          {/* 1. Multi-Subject Selection */}
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <label className="text-sm font-semibold text-slate-900">
                1. Select Subject(s) — Multi-select supported
              </label>
              <button
                type="button"
                onClick={() => setSubjects([...ALL_SUBJECTS])}
                className="text-xs font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
              >
                Select All 5 Subjects
              </button>
            </div>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {ALL_SUBJECTS.map((sub) => {
                const selected = subjects.includes(sub);
                return (
                  <button
                    key={sub}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleSubject(sub)}
                    className={`text-left rounded-lg border p-3.5 transition-colors cursor-pointer ${
                      selected
                        ? 'border-blue-700 bg-blue-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">{sub}</span>
                      {selected && <Check className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />}
                    </div>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                      {category === 'question_bank_pdf'
                        ? `${bankSizeForSubject(sub).toLocaleString()} Offline Questions · ${SUBJECT_DESCRIPTIONS[sub]}`
                        : SUBJECT_DESCRIPTIONS[sub]}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {category !== 'chapter_wise' && <SyllabusOverview subjects={subjects} />}

          {/* 2. Chapter Selector (only for Chapter-Wise) */}
          {category === 'chapter_wise' && (
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <label className="text-sm font-semibold text-slate-900">
                  2. Select Chapter(s) from chosen subjects
                </label>
                {availableChapters.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setChapters(availableChapters.map((c) => c.name))}
                    className="text-xs font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
                  >
                    Select All Listed Chapters
                  </button>
                )}
              </div>
              {availableChapters.length === 0 ? (
                <p className="mt-2 text-sm text-amber-700">
                  Choose at least one subject above to load its chapters.
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {availableChapters.map((ch) => {
                    const checked = chapters.includes(ch.name);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => toggleChapter(ch.name)}
                        className={`text-left rounded-lg border px-3.5 py-2.5 transition-colors cursor-pointer ${
                          checked
                            ? 'border-blue-700 bg-blue-50/70'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-slate-900">{ch.name}</span>
                          <span className="text-xs font-mono text-slate-500 shrink-0">
                            {ch.subject}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 3. Quiz vs Mock Mode */}
          <div>
            <span className="block text-sm font-semibold text-slate-900">
              {category === 'chapter_wise' ? '3.' : '2.'} Choose Session Format
            </span>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={mode === 'quiz'}
                onClick={() => setMode('quiz')}
                className={`text-left rounded-lg border p-4 transition-colors cursor-pointer ${
                  mode === 'quiz'
                    ? 'border-blue-700 bg-blue-50/70'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <p className="text-sm font-bold text-slate-900">
                  Live Quiz {category === 'question_bank_pdf' ? '(Instant Check PDF)' : ''}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Tick an option and get immediate Correct/Incorrect AI verification + step-by-step explanation. Slide horizontally to move onward.
                </p>
              </button>

              <button
                type="button"
                aria-pressed={mode === 'mock'}
                onClick={() => setMode('mock')}
                className={`text-left rounded-lg border p-4 transition-colors cursor-pointer ${
                  mode === 'mock'
                    ? 'border-blue-700 bg-blue-50/70'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <p className="text-sm font-bold text-slate-900">
                  Timed Mock {category === 'question_bank_pdf' ? '(Final Check PDF)' : ''}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Tick an option to automatically slide to the next question. Review your full scorecard and solutions at the end.
                </p>
              </button>
            </div>
          </div>

          {/* 4. Question Count (>= 25) & Dual Timer Settings */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label htmlFor="cfg-question-count" className="block text-sm font-semibold text-slate-900">
                Number of Questions (Min 25)
              </label>
              <input
                id="cfg-question-count"
                type="number"
                min={MIN_QUESTIONS_PER_SESSION}
                max={category === 'question_bank_pdf' ? (subjects.length === 1 ? bankSizeForSubject(subjects[0]) : 1000) : 200}
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {countPresets.map((val) => (
                  (category === 'question_bank_pdf' && val > (subjects.length === 1 ? bankSizeForSubject(subjects[0]) : 1000)) ? null :
                  <button
                    key={val}
                    type="button"
                    onClick={() => setQuestionCount(val)}
                    className={`px-2.5 py-1 text-xs font-mono rounded-md border cursor-pointer ${
                      questionCount === val
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {val} Qs
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="cfg-sec-per-q" className="block text-sm font-semibold text-slate-900">
                Time per Question (Seconds)
              </label>
              <input
                id="cfg-sec-per-q"
                type="number"
                min={10}
                max={300}
                value={secondsPerQuestion}
                onChange={(e) => setSecondsPerQuestion(Number(e.target.value))}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[30, 45, 60, 90].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setSecondsPerQuestion(val)}
                    className={`px-2.5 py-1 text-xs font-mono rounded-md border cursor-pointer ${
                      secondsPerQuestion === val
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {val}s
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="cfg-paper-limit" className="block text-sm font-semibold text-slate-900">
                Final Paper Limit (Minutes)
              </label>
              <input
                id="cfg-paper-limit"
                type="number"
                min={5}
                max={240}
                value={totalMinutesLimit}
                onChange={(e) => setTotalMinutesLimit(Number(e.target.value))}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[20, 25, 45, 60].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setTotalMinutesLimit(val)}
                    className={`px-2.5 py-1 text-xs font-mono rounded-md border cursor-pointer ${
                      totalMinutesLimit === val
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {val}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Progressive Difficulty Info (no difficulty selector per requirement) */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-900">Class 9 Progressive Difficulty (Medium → Super Critical):</strong> Questions start at Class 9 Medium level and escalate through Hard, Complex, Critical, and Super Critical Olympiad questions—with zero elementary filler. If you pause or stop early, a reason is required and all questions regenerate fresh on your next attempt.
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            {category === 'question_bank_pdf' ? (
              <button
                type="button"
                onClick={() => setShowPdfPreview((p) => !p)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                {showPdfPreview
                  ? 'Hide Question-Bank PDF Sheet'
                  : `Browse / Print ${Math.min(previewCount, bankSizeForSubject(previewSubject)).toLocaleString()} Qs PDF`}
              </button>
            ) : (
              <span />
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              {category === 'question_bank_pdf'
                ? `Open Interactive Editable PDF (${questionCount} Qs)`
                : mode === 'quiz'
                ? 'Start Live Quiz Paper'
                : 'Start Timed Mock Paper'}
            </button>
          </div>
        </form>
      </section>

      {/* Printable 400-1,000 Q Question Bank PDF Preview when toggled */}
      {category === 'question_bank_pdf' && showPdfPreview && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4 no-print">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Class 9 Offline Question-Bank PDF ({previewSubject} · {previewCount} Qs Loaded)
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Showing {filteredPreviewQuestions.length} matching questions across Class 9 levels: Medium → Hard → Complex → Critical → Super Critical
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="Select subject for PDF preview"
                value={previewSubject}
                onChange={(e) => {
                  setPreviewSubject(e.target.value as SubjectId);
                  setPreviewPage(1);
                }}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white"
              >
                {ALL_SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s} ({bankSizeForSubject(s).toLocaleString()} Q Bank)
                  </option>
                ))}
              </select>

              <select
                aria-label="Questions count per subject in PDF"
                value={Math.min(previewCount, bankSizeForSubject(previewSubject))}
                onChange={(e) => {
                  setPreviewCount(Number(e.target.value));
                  setPreviewPage(1);
                }}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-mono font-medium text-slate-800 bg-white"
              >
                <option value={400}>400 Questions</option>
                <option value={600}>600 Questions</option>
                <option value={800}>800 Questions</option>
                <option value={1000}>1,000 Questions</option>
                {previewSubject === 'Mathematics' && <option value={1500}>1,500 Questions</option>}
              </select>

              <select
                aria-label="Filter PDF bank by Class 9 difficulty level"
                value={previewLevelFilter}
                onChange={(e) => {
                  setPreviewLevelFilter(e.target.value);
                  setPreviewPage(1);
                }}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white"
              >
                <option value="ALL">All Levels (Medium–Super Critical)</option>
                <option value="Medium">Level 1: Medium</option>
                <option value="Hard">Level 2: Hard</option>
                <option value="Complex">Level 3: Complex</option>
                <option value="Critical">Level 4: Critical</option>
                <option value="Super Critical">Level 5: Super Critical</option>
              </select>

              <button
                type="button"
                onClick={() =>
                  onLaunchSession({
                    category: 'question_bank_pdf',
                    mode,
                    subjects: [previewSubject],
                    chapters: [],
                    questionCount: Math.min(previewCount, bankSizeForSubject(previewSubject)),
                    secondsPerQuestion: Number(secondsPerQuestion),
                    totalMinutesLimit: Math.max(Number(totalMinutesLimit), Math.round(previewCount * 0.5)),
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                Solve {Math.min(previewCount, bankSizeForSubject(previewSubject)).toLocaleString()} Qs as Editable PDF
              </button>

              <button
                type="button"
                onClick={() => {
                  setExpandAllPreview(true);
                  window.setTimeout(() => window.print(), 120);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                Print / Save All {filteredPreviewQuestions.length} Qs
              </button>
            </div>
          </div>

          {/* Pagination bar for fast on-screen browsing */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 no-print">
            <span>
              {expandAllPreview
                ? `Showing all ${filteredPreviewQuestions.length} questions`
                : `Showing Q${(safePage - 1) * PAGE_SIZE + 1}–Q${Math.min(
                    safePage * PAGE_SIZE,
                    filteredPreviewQuestions.length
                  )} of ${filteredPreviewQuestions.length} questions (Page ${safePage} of ${totalPreviewPages})`}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {!expandAllPreview && totalPreviewPages > 1 && (
                <>
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPreviewPage((p) => Math.max(1, p - 1))}
                    className="rounded-md border border-slate-300 px-2.5 py-1 font-medium text-slate-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                  >
                    Prev 50
                  </button>
                  <button
                    type="button"
                    disabled={safePage >= totalPreviewPages}
                    onClick={() => setPreviewPage((p) => Math.min(totalPreviewPages, p + 1))}
                    className="rounded-md border border-slate-300 px-2.5 py-1 font-medium text-slate-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                  >
                    Next 50
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setExpandAllPreview((v) => !v)}
                className="rounded-md border border-slate-300 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {expandAllPreview ? 'Use 50/Page View' : `Show All ${filteredPreviewQuestions.length} Questions`}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {visiblePreviewQuestions.map((q) => (
              <div key={q.id} className="border-b border-slate-100 pb-4 text-sm">
                <p className="font-mono text-xs text-slate-500">
                  {q.bankRef} · {q.chapter} · {q.difficultyLabel}
                </p>
                <p className="mt-1 font-medium text-slate-900 whitespace-pre-line">
                  {q.questionNumber}. {q.prompt}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs text-slate-700">
                  {q.options.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <span className="font-mono font-semibold">
                        ({String.fromCharCode(65 + idx)})
                      </span>
                      <span>{opt}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};

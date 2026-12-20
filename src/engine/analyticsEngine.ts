import { ALL_SUBJECTS, getMathAndCriticalThinkingSyllabus } from '../data/syllabus';
import {
  CompletedSession,
  DeepReportData,
  ReportTimeline,
  StudyReminder,
  SubjectId,
} from '../types/nstse';

export const TIMELINE_DAYS: Record<ReportTimeline, number> = {
  '1d': 1,
  '1w': 7,
  '2w': 14,
  '1m': 30,
};

export const TIMELINE_LABELS: Record<ReportTimeline, string> = {
  '1d': '1 Day',
  '1w': '1 Week',
  '2w': '2 Weeks',
  '1m': '1 Month',
};

export interface SubjectMetric {
  subject: SubjectId;
  attempted: number;
  correct: number;
  accuracy: number;
  avgSeconds: number;
}

export interface ChapterMetric {
  chapter: string;
  subject: SubjectId;
  attempted: number;
  correct: number;
  accuracy: number;
}

export interface AggregatedMetrics {
  timeline: ReportTimeline;
  sessionsCount: number;
  completedCount: number;
  pausedOrStoppedCount: number;
  totalQuestionsAttempted: number;
  totalCorrect: number;
  overallAccuracy: number;
  avgSecondsPerQuestion: number;
  subjectBreakdown: SubjectMetric[];
  chapterBreakdown: ChapterMetric[];
  weakChapters: ChapterMetric[];
  strongChapters: ChapterMetric[];
  pauseReasons: Array<{ reason: string; date: number; category: string }>;
  tierAccuracy: Record<number, { attempted: number; correct: number; accuracy: number }>;
}

export function filterSessionsByTimeline(
  sessions: CompletedSession[],
  timeline: ReportTimeline,
  nowMs: number = Date.now()
): CompletedSession[] {
  const cutoff = nowMs - TIMELINE_DAYS[timeline] * 24 * 60 * 60 * 1000;
  return sessions.filter((s) => s.completedAt >= cutoff);
}

export function aggregateMetrics(
  sessions: CompletedSession[],
  timeline: ReportTimeline,
  nowMs: number = Date.now()
): AggregatedMetrics {
  const filtered = filterSessionsByTimeline(sessions, timeline, nowMs);

  let totalQuestionsAttempted = 0;
  let totalCorrect = 0;
  let totalTime = 0;
  let completedCount = 0;
  let pausedOrStoppedCount = 0;

  const subjectMap = new Map<
    SubjectId,
    { attempted: number; correct: number; totalSec: number }
  >();
  for (const s of ALL_SUBJECTS) {
    subjectMap.set(s, { attempted: 0, correct: 0, totalSec: 0 });
  }

  const chapterMap = new Map<
    string,
    { chapter: string; subject: SubjectId; attempted: number; correct: number }
  >();

  const tierAccuracy: Record<number, { attempted: number; correct: number; accuracy: number }> = {
    1: { attempted: 0, correct: 0, accuracy: 0 },
    2: { attempted: 0, correct: 0, accuracy: 0 },
    3: { attempted: 0, correct: 0, accuracy: 0 },
    4: { attempted: 0, correct: 0, accuracy: 0 },
    5: { attempted: 0, correct: 0, accuracy: 0 },
  };

  const pauseReasons: Array<{ reason: string; date: number; category: string }> = [];

  for (const session of filtered) {
    if (session.status === 'completed') {
      completedCount++;
    } else {
      pausedOrStoppedCount++;
      if (session.pauseOrStopReason) {
        pauseReasons.push({
          reason: session.pauseOrStopReason,
          date: session.completedAt,
          category: session.config.category,
        });
      }
    }

    for (const ans of session.answers) {
      if (ans.selectedIndex === null) continue;
      totalQuestionsAttempted++;
      totalTime += ans.timeSpentSeconds;
      if (ans.isCorrect) totalCorrect++;

      const sub = subjectMap.get(ans.subject) ?? { attempted: 0, correct: 0, totalSec: 0 };
      sub.attempted++;
      sub.totalSec += ans.timeSpentSeconds;
      if (ans.isCorrect) sub.correct++;
      subjectMap.set(ans.subject, sub);

      const chKey = `${ans.subject}::${ans.chapter}`;
      const ch = chapterMap.get(chKey) ?? {
        chapter: ans.chapter,
        subject: ans.subject,
        attempted: 0,
        correct: 0,
      };
      ch.attempted++;
      if (ans.isCorrect) ch.correct++;
      chapterMap.set(chKey, ch);

      const t = tierAccuracy[ans.difficultyTier];
      if (t) {
        t.attempted++;
        if (ans.isCorrect) t.correct++;
      }
    }
  }

  for (const key of Object.keys(tierAccuracy)) {
    const t = tierAccuracy[Number(key)];
    t.accuracy = t.attempted > 0 ? Math.round((t.correct / t.attempted) * 100) : 0;
  }

  const subjectBreakdown: SubjectMetric[] = ALL_SUBJECTS.map((subject) => {
    const v = subjectMap.get(subject)!;
    return {
      subject,
      attempted: v.attempted,
      correct: v.correct,
      accuracy: v.attempted > 0 ? Math.round((v.correct / v.attempted) * 100) : 0,
      avgSeconds: v.attempted > 0 ? Math.round(v.totalSec / v.attempted) : 0,
    };
  });

  const chapterBreakdown: ChapterMetric[] = Array.from(chapterMap.values())
    .map((c) => ({
      ...c,
      accuracy: c.attempted > 0 ? Math.round((c.correct / c.attempted) * 100) : 0,
    }))
    .sort((a, b) => a.accuracy - b.accuracy);

  const weakChapters = chapterBreakdown.filter((c) => c.accuracy < 65).slice(0, 4);
  const strongChapters = [...chapterBreakdown]
    .filter((c) => c.accuracy >= 65)
    .sort((a, b) => b.accuracy - a.accuracy)
    .slice(0, 4);

  return {
    timeline,
    sessionsCount: filtered.length,
    completedCount,
    pausedOrStoppedCount,
    totalQuestionsAttempted,
    totalCorrect,
    overallAccuracy:
      totalQuestionsAttempted > 0
        ? Math.round((totalCorrect / totalQuestionsAttempted) * 100)
        : 0,
    avgSecondsPerQuestion:
      totalQuestionsAttempted > 0 ? Math.round(totalTime / totalQuestionsAttempted) : 0,
    subjectBreakdown,
    chapterBreakdown,
    weakChapters,
    strongChapters,
    pauseReasons,
    tierAccuracy,
  };
}

export function buildOfflineDeepReport(metrics: AggregatedMetrics): DeepReportData {
  if (metrics.totalQuestionsAttempted === 0) {
    return {
      executiveSummary: `You have not completed any practice tests in the last ${TIMELINE_LABELS[metrics.timeline].toLowerCase()} yet. Finish at least one 25-question quiz, mock, or editable PDF set to see your weak and strong chapters here.`,
      weakPointsAnalysis: [
        {
          topic: 'No Practice Data Yet',
          diagnosis: 'You have not answered any questions in this time period.',
          actionPlan: 'Start with a 25-question Subject-Wise Live Quiz in Physics or Mathematics so we can find out which chapters need extra practice.',
        },
      ],
      strongPointsAnalysis: [
        {
          topic: 'Ready to Start Fresh',
          edge: 'Over 5,000 Class 9 NSTSE practice questions are ready offline with brand-new numbers on every attempt.',
          nextChallenge: 'Try to score 75% or higher on the harder final 8 questions of your first 25-question paper.',
        },
      ],
      behavioralInsights:
        'Your question speed, completion rate, and any pause reasons will appear here automatically after your first test.',
      sevenDaySprintPlan: [
        'Day 1: Take a 25-question Physics Live Quiz (45 seconds per question) to check Motion and Force basics.',
        'Day 2: Solve 25 questions from the Mathematics 1,000-question Editable PDF Bank.',
        'Day 3: Check your mistakes with the AI Mentor and try a 50-question Full-Length Mock.',
      ],
      generatedBy: 'Offline NSTSE Study Helper',
      generatedAt: Date.now(),
    };
  }

  const weakTopics =
    metrics.weakChapters.length > 0
      ? metrics.weakChapters.map((c) => ({
          topic: `${c.subject} · ${c.chapter}`,
          diagnosis: `Accuracy is ${c.accuracy}% across ${c.attempted} attempted questions, lowering overall NSTSE score potential.`,
          actionPlan: `Run a focused 25-question Chapter-Wise Live Quiz in ${c.chapter} with instant AI feedback, paying extra attention to Questions 18–25 (Olympiad Peak).`,
        }))
      : [
          {
            topic: 'High-Tier Olympiad Synthesis (Tier 5)',
            diagnosis: `Tier 5 accuracy stands at ${metrics.tierAccuracy[5]?.accuracy ?? 0}% compared to ${metrics.overallAccuracy}% overall.`,
            actionPlan: 'Target multi-step numericals and assertion traps in the final 8 questions of every 25-Q paper.',
          },
        ];

  const strongTopics =
    metrics.strongChapters.length > 0
      ? metrics.strongChapters.map((c) => ({
          topic: `${c.subject} · ${c.chapter}`,
          edge: `Strong command at ${c.accuracy}% accuracy (${c.correct}/${c.attempted} correct).`,
          nextChallenge: `Reduce average solve time below ${Math.max(25, metrics.avgSecondsPerQuestion - 8)}s/question in Timed Mock mode.`,
        }))
      : [
          {
            topic: 'Pacing Discipline',
            edge: `Maintaining ${metrics.avgSecondsPerQuestion}s per question across ${metrics.totalQuestionsAttempted} solved problems.`,
            nextChallenge: 'Push overall accuracy above 75% by verifying units and sign conventions before finalizing answers.',
          },
        ];

  const pauseSummary =
    metrics.pauseReasons.length > 0
      ? `You paused or stopped ${metrics.pausedOrStoppedCount} session(s). Logged reasons include: "${metrics.pauseReasons[0].reason}". Shortening paper limits or breaking study blocks into 25-question sprints can improve completion rate.`
      : `100% session completion rate across ${metrics.sessionsCount} session(s) with zero early stops.`;

  const weakestSubject = [...metrics.subjectBreakdown]
    .filter((s) => s.attempted > 0)
    .sort((a, b) => a.accuracy - b.accuracy)[0];

  const qWord = metrics.totalQuestionsAttempted === 1 ? 'question' : 'questions';
  const sWord = metrics.sessionsCount === 1 ? 'session' : 'sessions';

  return {
    executiveSummary: `Over the last ${TIMELINE_LABELS[metrics.timeline]}, you completed ${metrics.sessionsCount} practice ${sWord} solving ${metrics.totalQuestionsAttempted} ${qWord} at ${metrics.overallAccuracy}% accuracy (${metrics.avgSecondsPerQuestion}s/question average). ${
      weakestSubject && weakestSubject.accuracy < 80
        ? `${weakestSubject.subject} currently needs the most targeted reinforcement (${weakestSubject.accuracy}% accuracy).`
        : 'Your attempted subjects are tracking strongly—push into longer 50-question mocks to test Tier 5 stamina.'
    }`,
    weakPointsAnalysis: weakTopics,
    strongPointsAnalysis: strongTopics,
    behavioralInsights: pauseSummary,
    sevenDaySprintPlan: [
      weakestSubject
        ? `Run two 25-Q Chapter-Wise Live Quizzes in ${weakestSubject.subject} focusing on formula derivation.`
        : 'Attempt a 25-Q Multi-Subject Live Quiz to deepen conceptual recall.',
      'Solve 25–50 questions from the 1,000-Q Editable PDF Bank under a strict 40s/question timer.',
      'Review Tier 4 & Tier 5 mistakes in the final 8 questions of every mock before advancing.',
      'Take one Full-Length Mock at the end of the week without pausing.',
    ],
    generatedBy: 'Offline NSTSE Diagnostic Engine',
    generatedAt: Date.now(),
  };
}

export function generatePatternReminders(sessions: CompletedSession[]): StudyReminder[] {
  const metrics = aggregateMetrics(sessions, '1w');
  const now = Date.now();
  const reminders: StudyReminder[] = [];

  const weakestSubject = [...metrics.subjectBreakdown]
    .filter((s) => s.attempted > 0)
    .sort((a, b) => a.accuracy - b.accuracy)[0];

  if (weakestSubject && weakestSubject.accuracy < 75) {
    reminders.push({
      id: `rem-weak-${now}-1`,
      title: `25-Q Recovery Quiz: ${weakestSubject.subject}`,
      subject: weakestSubject.subject,
      dueTimeLabel: 'Today · 6:00 PM',
      rationale: `Detected ${weakestSubject.accuracy}% accuracy across ${weakestSubject.attempted} questions this week.`,
      completed: false,
      createdAt: now,
      source: 'ai_pattern',
    });
  } else {
    reminders.push({
      id: `rem-daily-${now}-1`,
      title: 'Daily 25-Q NSTSE Mixed Progressive Sprint',
      subject: 'All Subjects',
      dueTimeLabel: 'Today · 6:00 PM',
      rationale: 'Builds stamina for the escalating Tier 5 Olympiad questions at Q18–Q25.',
      completed: false,
      createdAt: now,
      source: 'ai_pattern',
    });
  }

  if (metrics.avgSecondsPerQuestion > 55) {
    reminders.push({
      id: `rem-speed-${now}-2`,
      title: 'Speed Drill: 25-Q Timed Mock at 40s/question',
      subject: 'Mathematics',
      dueTimeLabel: 'Tomorrow · 5:30 PM',
      rationale: `Your recent average is ${metrics.avgSecondsPerQuestion}s/question; NSTSE pace targets ≤ 45s/question.`,
      completed: false,
      createdAt: now,
      source: 'ai_pattern',
    });
  } else {
    reminders.push({
      id: `rem-pdf-${now}-2`,
      title: 'Editable PDF Bank: Solve 30 Physics & Chemistry Qs',
      subject: 'Physics',
      dueTimeLabel: 'Tomorrow · 5:30 PM',
      rationale: 'Maintain multi-subject recall across the 5,000-question offline bank.',
      completed: false,
      createdAt: now,
      source: 'ai_pattern',
    });
  }

  if (metrics.pausedOrStoppedCount > 0) {
    reminders.push({
      id: `rem-focus-${now}-3`,
      title: 'Uninterrupted 25-Q Single-Sitting Mock',
      subject: 'Critical Thinking',
      dueTimeLabel: 'Weekend · 10:00 AM',
      rationale: `Pattern note: ${metrics.pausedOrStoppedCount} early pause(s) logged recently. Practise one distraction-free sitting.`,
      completed: false,
      createdAt: now,
      source: 'ai_pattern',
    });
  }

  return reminders;
}

export function buildOfflineTutorReply(
  question: string,
  sessions: CompletedSession[]
): string {
  const q = question.toLowerCase();
  const metrics = aggregateMetrics(sessions, '1m');

  if ((q.includes('syllabus') || q.includes('list chapters')) &&
      (q.includes('math') || q.includes('critical thinking'))) {
    const syllabus = getMathAndCriticalThinkingSyllabus();
    const subjects = Object.keys(syllabus).filter((subject) => q.includes(subject.toLowerCase()) ||
      (subject === 'Mathematics' && q.includes('math')));
    return subjects.map((subject) =>
      subject + '\n' + syllabus[subject].map((name, i) => (i + 1) + '. ' + name).join('\n')
    ).join('\n\n');
  }

  if (q.includes('weak') || q.includes('report') || q.includes('score') || q.includes('improve') || q.includes('study')) {
    const weak = metrics.weakChapters[0];
    if (metrics.totalQuestionsAttempted === 0) {
      return [
        "You haven't finished any practice quiz or mock yet, so I don't know your weak chapters yet.",
        '',
        'Here is a simple plan to get started tonight:',
        '1. Revise a few core Class 9 topics for 30 minutes: Number Systems and Polynomials in Maths, Motion graphs and F = ma in Physics, and Mole Concept in Chemistry.',
        '2. Take one 25-question Subject-Wise Live Quiz in Physics or Mathematics (aim for 45 to 60 seconds per question).',
        '3. Check every wrong answer right after the test to see whether it was a formula gap or a calculation slip.',
        '',
        'Once you finish even one 25-question quiz, ask me again and I will point out your exact weak chapters and how to improve them.',
      ].join('\n');
    }
    return `Here is how you did over the last month: you solved ${metrics.totalQuestionsAttempted} questions with ${metrics.overallAccuracy}% accuracy, taking about ${metrics.avgSecondsPerQuestion} seconds per question. ${
      weak
        ? `Right now, "${weak.chapter}" in ${weak.subject} needs the most attention (${weak.accuracy}% accuracy). Try a 25-question Chapter-Wise Live Quiz on that topic and spend extra care on the tougher final questions (Questions 18 to 25).`
        : 'All the chapters you practiced so far are above 65%! Next, try a 50-question Full-Length Mock to test your stamina on the harder Olympiad questions.'
    }`;
  }

  if (q.includes('newton') || q.includes('force') || q.includes('momentum') || q.includes('recoil')) {
    return "Here is the easy way to solve Force and Laws of Motion questions:\n\n1. Newton's Second Law: F = m × (v - u) / t. Always check that mass is in kg and time is in seconds before multiplying.\n2. Gun recoil or collision questions: Total momentum before equals total momentum after, so m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂. For a gun and bullet starting at rest, recoil speed is simply V = -(m × v) / M (opposite direction to the bullet).";
  }

  if (q.includes('mole') || q.includes('avogadro') || q.includes('atom') || q.includes('valency')) {
    return 'Here are the quick rules for Mole Concept and Valency:\n\n1. Number of moles: n = given mass / molar mass.\n2. Number of molecules = n × 6.022 × 10²³ (and multiply by atomicity to get total atoms).\n3. Valency shortcut: write the electron shells (2, 8, 8...). If the outer shell has 1, 2, 3, or 4 electrons, that number is the valency. If it has 5, 6, 7, or 8 electrons, subtract it from 8 to get the valency.';
  }

  if (q.includes('osmosis') || q.includes('cell') || q.includes('mitochondria') || q.includes('tissue')) {
    return 'In Cell Biology and Tissues, keep these two facts handy:\n\n1. Osmosis: Water always moves across a semi-permeable membrane from a dilute (hypotonic) solution to a more concentrated (hypertonic) solution.\n2. Plant tissues: Collenchyma gives flexible support so stems can bend without breaking, while dead thick-walled Sclerenchyma gives hard, rigid strength (like coconut husk).';
  }

  if (q.includes('heron') || q.includes('polynomial') || q.includes('remainder') || q.includes('surd')) {
    return "Here are three handy Class 9 Maths shortcuts:\n\n1. Remainder Theorem: Dividing P(x) by (x - a) always leaves remainder P(a).\n2. Heron's Formula: First find half the perimeter s = (a + b + c) / 2, then Area = √(s × (s - a) × (s - b) × (s - c)).\n3. Algebraic identity: If x + 1/x = k, then x² + 1/x² = k² - 2 and x³ + 1/x³ = k³ - 3k.";
  }

  return `Right now your overall accuracy is ${metrics.overallAccuracy}% across ${metrics.sessionsCount} practice session(s). Ask me any Class 9 Maths, Physics, Chemistry, Biology, or Critical Thinking question in plain words, or ask what you should study next!`;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateBankQuestionsForSubject,
  bankSizeForSubject,
  generateSessionQuestions,
  MIN_QUESTIONS_PER_SESSION,
  QUESTIONS_PER_SUBJECT_BANK,
  validateSessionConfig,
} from './questionGenerator';
import { ALL_SUBJECTS, NSTSE_CHAPTERS, resolveChapterNames } from '../data/syllabus';
import { ALL_TEMPLATES } from './questionGenerator';
import { aggregateMetrics, filterSessionsByTimeline } from './analyticsEngine';
import { checkLoginCredentials } from './storage';
import { CompletedSession, SessionConfig } from '../types/nstse';

test('login credentials accept exact PARAS@2012 and reject invalid values', () => {
  assert.equal(checkLoginCredentials('PARAS@2012', '2012#PARAS'), true);
  assert.equal(checkLoginCredentials('PARAS@2012', 'wrong'), false);
  assert.equal(checkLoginCredentials('other', '2012#PARAS'), false);
});

test('validateSessionConfig enforces minimum 25 questions and valid fields', () => {
  const base: SessionConfig = {
    category: 'subject_wise',
    mode: 'quiz',
    subjects: ['Physics'],
    chapters: [],
    questionCount: 24,
    secondsPerQuestion: 45,
    totalMinutesLimit: 20,
  };
  assert.ok(validateSessionConfig(base)?.includes('25'));
  assert.equal(validateSessionConfig({ ...base, questionCount: MIN_QUESTIONS_PER_SESSION }), null);
  assert.ok(validateSessionConfig({ ...base, questionCount: 25, subjects: [] }));
});

test('generated 25-question paper escalates progressively from Foundation to Olympiad Peak', () => {
  const config: SessionConfig = {
    category: 'full_length',
    mode: 'mock',
    subjects: ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Critical Thinking'],
    chapters: [],
    questionCount: 25,
    secondsPerQuestion: 45,
    totalMinutesLimit: 25,
  };
  const questions = generateSessionQuestions(config, new Set(), 101);
  assert.equal(questions.length, 25);

  // Q1 should be lower difficulty than Q25, and last 5 questions should be Tier 5
  assert.ok(questions[0].difficultyScore < questions[12].difficultyScore);
  assert.ok(questions[12].difficultyScore < questions[24].difficultyScore);
  assert.equal(questions[0].difficultyTier, 1);
  for (let i = 20; i < 25; i++) {
    assert.equal(questions[i].difficultyTier, 5);
  }

  // Every question must have 4 unique options and valid correctIndex
  for (const q of questions) {
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4, `Duplicate options in ${q.id}: ${q.options.join(' | ')}`);
    for (const opt of q.options) {
      assert.equal(opt.includes('(variant'), false, `Unexpected variant fallback in ${q.id}: ${opt}`);
    }
    assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
    assert.ok(q.explanation.length > 10);
  }
});

test('stopping or leaving a session changes questions completely instead of shuffling', () => {
  const config: SessionConfig = {
    category: 'subject_wise',
    mode: 'quiz',
    subjects: ['Mathematics', 'Physics'],
    chapters: [],
    questionCount: 25,
    secondsPerQuestion: 45,
    totalMinutesLimit: 20,
  };

  const session1 = generateSessionQuestions(config, new Set(), 1);
  const seen = new Set(session1.map((q) => q.signature));
  const prompts1 = new Set(session1.map((q) => q.prompt));

  const session2 = generateSessionQuestions(config, seen, 2);
  let overlapPrompts = 0;
  for (const q of session2) {
    if (prompts1.has(q.prompt)) overlapPrompts++;
  }
  assert.equal(overlapPrompts, 0, 'Expected brand-new non-repeating questions on next attempt');
});

test('1000-question PDF bank generates 400-800+ Class 9 Medium-to-Critical questions per subject', () => {
  const allowedLabels = new Set(['Medium', 'Hard', 'Complex', 'Critical', 'Super Critical']);
  for (const subject of ALL_SUBJECTS) {
    const size = bankSizeForSubject(subject);
    const bank600 = generateBankQuestionsForSubject(subject, 0, size);
    const tailBatch = generateBankQuestionsForSubject(subject, size - 25, 25);
    assert.equal(bank600.length, size);
    assert.equal(new Set(bank600.map(q => q.prompt.trim().toLowerCase())).size, size);
    assert.equal(tailBatch.length, 25);
    assert.equal(tailBatch[24].questionNumber, size);
    assert.ok(tailBatch[24].bankRef?.endsWith('-' + size));
    assert.deepEqual(tailBatch, bank600.slice(-25), 'Bank slices must be stable');

    const seenLevels = new Set<string>();
    for (const q of [...bank600, ...tailBatch]) {
      assert.equal(new Set(q.options).size, 4, `Duplicate options in ${q.id}`);
      assert.ok(q.prompt.length > 15);
      assert.equal(allowedLabels.has(q.difficultyLabel), true, `Unexpected label: ${q.difficultyLabel}`);
      seenLevels.add(q.difficultyLabel);
    }
    assert.equal(seenLevels.has('Medium'), true);
    assert.equal(seenLevels.has('Hard'), true);
    assert.equal(seenLevels.has('Complex'), true);
    assert.equal(seenLevels.has('Critical'), true);
    assert.equal(seenLevels.has('Super Critical'), true);
  }
});

test('syllabus chapters are unique and every template belongs to the syllabus', () => {
  assert.equal(new Set(NSTSE_CHAPTERS.map(c => c.id)).size, NSTSE_CHAPTERS.length);
  assert.equal(new Set(NSTSE_CHAPTERS.map(c => c.subject + '::' + c.name)).size, NSTSE_CHAPTERS.length);
  assert.equal(new Set(ALL_TEMPLATES.map(t => t.id)).size, ALL_TEMPLATES.length);
  for (const template of ALL_TEMPLATES) {
    assert.ok(NSTSE_CHAPTERS.some(c => c.subject === template.subject && c.name === template.chapter), template.id);
  }
  for (const chapter of NSTSE_CHAPTERS.filter(c => ['Mathematics', 'Critical Thinking'].includes(c.subject))) {
    const tiers = new Set(ALL_TEMPLATES.filter(t => t.subject === chapter.subject && t.chapter === chapter.name).map(t => t.tier));
    assert.deepEqual([...tiers].sort(), [1, 2, 3, 4, 5], chapter.name);
  }
  assert.deepEqual(resolveChapterNames(['Coordinate Geometry & Linear Equations', 'Coordinate Geometry']),
    ['Coordinate Geometry', 'Linear Equations in Two Variables']);
});

test('chapter-wise questions stay within the selected chapters and report their template tier', () => {
  const questions = generateSessionQuestions({
    category: 'chapter_wise', mode: 'quiz', subjects: ['Mathematics', 'Critical Thinking'],
    chapters: ['Triangles', 'Coding & Decoding'], questionCount: 50,
    secondsPerQuestion: 45, totalMinutesLimit: 40,
  }, new Set(), 123);
  assert.equal(questions.length, 50);
  for (const question of questions) {
    assert.ok(['Triangles', 'Coding & Decoding'].includes(question.chapter));
    const template = ALL_TEMPLATES.find(t => t.id === question.templateId);
    if (template) assert.equal(question.difficultyTier, template.tier);
  }
});

test('features have disjoint question text', () => {
  const seen = new Set<string>();
  for (const category of ['subject_wise', 'chapter_wise', 'full_length', 'question_bank_pdf'] as const) {
    const questions = generateSessionQuestions({
      category, mode: 'quiz', subjects: ['Mathematics', 'Critical Thinking'],
      chapters: category === 'chapter_wise' ? ['Triangles', 'Coding & Decoding'] : [],
      questionCount: 100, secondsPerQuestion: 45, totalMinutesLimit: 100,
    }, new Set(), 42);
    for (const q of questions) {
      const key = q.prompt.trim().toLowerCase().replace(/\s+/g, ' ');
      assert.equal(seen.has(key), false, category + ': ' + q.prompt);
      seen.add(key);
    }
  }
});

test('timeline filter accurately scopes 1d, 1w, 2w, and 1m windows', () => {
  const now = 1_800_000_000_000;
  const dayMs = 24 * 60 * 60 * 1000;
  const makeSession = (id: string, daysAgo: number): CompletedSession => ({
    id,
    createdAt: now - daysAgo * dayMs,
    completedAt: now - daysAgo * dayMs,
    config: {
      category: 'subject_wise',
      mode: 'quiz',
      subjects: ['Physics'],
      chapters: [],
      questionCount: 25,
      secondsPerQuestion: 45,
      totalMinutesLimit: 20,
    },
    status: 'completed',
    totalQuestions: 25,
    answeredCount: 25,
    correctCount: 20,
    accuracyPercent: 80,
    totalTimeSpentSeconds: 900,
    answers: [],
  });

  const sessions = [
    makeSession('s-today', 0.2),
    makeSession('s-5d', 5),
    makeSession('s-10d', 10),
    makeSession('s-25d', 25),
    makeSession('s-45d', 45),
  ];

  assert.equal(filterSessionsByTimeline(sessions, '1d', now).length, 1);
  assert.equal(filterSessionsByTimeline(sessions, '1w', now).length, 2);
  assert.equal(filterSessionsByTimeline(sessions, '2w', now).length, 3);
  assert.equal(filterSessionsByTimeline(sessions, '1m', now).length, 4);

  const metrics1w = aggregateMetrics(sessions, '1w', now);
  assert.equal(metrics1w.sessionsCount, 2);
});

import { toPlainEnglish } from '../utils/plainEnglish';

test('toPlainEnglish strips Markdown and LaTeX into readable normal English', () => {
  const sample = [
    '### 1. Performance & Telemetry Analysis',
    'Based on your data, **you have not logged any sessions**, see below:',
    '* **Sessions Completed:** `0`',
    '---',
    '* *Quick check:* Factorize $x^3 + y^3 + z^3 - 3xyz$ and use $s = ut + \\frac{1}{2}at^2$ and $n = \\frac{\\text{given mass}}{\\text{molar mass}}$.',
  ].join('\n');

  const cleaned = toPlainEnglish(sample);
  assert.equal(cleaned.includes('###'), false);
  assert.equal(cleaned.includes('**'), false);
  assert.equal(cleaned.includes('---'), false);
  assert.equal(cleaned.includes('$'), false);
  assert.equal(cleaned.includes('\\frac'), false);
  assert.equal(cleaned.includes('\\text'), false);
  assert.equal(cleaned.includes('x³ + y³ + z³ - 3xyz'), true);
  assert.equal(cleaned.includes('s = ut + 1/2at²'), true);
  assert.equal(cleaned.includes('n = given mass / molar mass'), true);
});

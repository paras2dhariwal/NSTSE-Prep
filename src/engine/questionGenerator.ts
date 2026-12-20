import {
  DifficultyTier,
  Question,
  SessionConfig,
  SubjectId,
} from '../types/nstse';
import { hashString, SeededRNG } from './prng';
import { CHEM_BIO_CT_TEMPLATES } from './templatesChemBioCT';
import { EXTRA_CHAPTER_TEMPLATES } from './templatesExtra';
import { HIGHER_ORDER_TEMPLATES } from './templatesHigherOrder';
import { EXPANDED_TEMPLATES } from './templatesExpanded';
import { buildAdditionalExercise } from './uniqueExercises';
import { MATH_PHYSICS_TEMPLATES, QuestionTemplate } from './templatesMathPhysics';
import { getChaptersForSubjects, resolveChapterNames } from '../data/syllabus';

export const MIN_QUESTIONS_PER_SESSION = 25;
export const QUESTIONS_PER_SUBJECT_BANK = 1000;
export function bankSizeForSubject(subject: SubjectId): number {
  return subject === 'Mathematics' ? 1500 : QUESTIONS_PER_SUBJECT_BANK;
}

const FEATURE_INDEX = { subject_wise: 0, chapter_wise: 1, full_length: 2, question_bank_pdf: 3 } as const;
// A normalized question belongs to exactly one feature, including across retries.
function ownsPrompt(prompt: string, feature: keyof typeof FEATURE_INDEX): boolean {
  return hashString(prompt.trim().toLowerCase().replace(/\s+/g, ' ')) % 4 === FEATURE_INDEX[feature];
}

function promptSignature(prompt: string): string {
  return 'prompt:' + prompt.trim().toLowerCase().replace(/\s+/g, ' ');
}

export const ALL_TEMPLATES: QuestionTemplate[] = [
  ...MATH_PHYSICS_TEMPLATES,
  ...CHEM_BIO_CT_TEMPLATES,
  ...EXTRA_CHAPTER_TEMPLATES,
  ...HIGHER_ORDER_TEMPLATES,
  ...EXPANDED_TEMPLATES,
];

export const TIER_LABELS: Record<DifficultyTier, string> = {
  1: 'Medium',
  2: 'Hard',
  3: 'Complex',
  4: 'Critical',
  5: 'Super Critical',
};

const SUBJECT_PREFIX: Record<SubjectId, string> = {
  Mathematics: 'MAT',
  Physics: 'PHY',
  Chemistry: 'CHE',
  Biology: 'BIO',
  'Critical Thinking': 'CRI',
};

export function targetTierForPosition(index: number, total: number): DifficultyTier {
  if (total <= 1) return 3;
  const toughestTailCount = Math.min(8, Math.max(5, Math.round(total * 0.24)));
  if (index >= total - toughestTailCount) {
    return 5;
  }
  const ratio = index / Math.max(1, total - toughestTailCount);
  if (ratio < 0.25) return 1;
  if (ratio < 0.52) return 2;
  if (ratio < 0.78) return 3;
  return 4;
}

export function validateSessionConfig(config: SessionConfig): string | null {
  if (!config.subjects || config.subjects.length === 0) {
    return 'Select at least one subject.';
  }
  if (config.category === 'chapter_wise' && config.chapters.length === 0) {
    return 'Select at least one chapter for Chapter-Wise practice.';
  }
  if (config.chapters.length > 0 && getPoolForConfig(config).length === 0) {
    return 'No questions are available for the selected chapters and subjects.';
  }
  if (!Number.isFinite(config.questionCount) || config.questionCount < MIN_QUESTIONS_PER_SESSION) {
    return `Minimum ${MIN_QUESTIONS_PER_SESSION} questions required per session.`;
  }
  if (config.category === 'question_bank_pdf' &&
      config.questionCount > [...new Set(config.subjects)].reduce((sum, subject) => sum + bankSizeForSubject(subject), 0)) {
    return 'The requested count exceeds the selected question banks.';
  }
  if (!Number.isFinite(config.secondsPerQuestion) || config.secondsPerQuestion < 10) {
    return 'Time per question must be at least 10 seconds.';
  }
  if (!Number.isFinite(config.totalMinutesLimit) || config.totalMinutesLimit < 5) {
    return 'Final paper time limit must be at least 5 minutes.';
  }
  return null;
}

function getPoolForConfig(config: SessionConfig): QuestionTemplate[] {
  const bySubject = ALL_TEMPLATES.filter((t) => config.subjects.includes(t.subject));
  if (config.chapters && config.chapters.length > 0) {
    const names = new Set(resolveChapterNames(config.chapters));
    return bySubject.filter((t) => names.has(t.chapter));
  }
  return bySubject;
}

function pickTemplateForSlot(
  pool: QuestionTemplate[],
  subjectFilter: SubjectId | null,
  desiredTier: DifficultyTier,
  rng: SeededRNG,
  recentTemplateIds: string[]
): QuestionTemplate {
  const scoped = subjectFilter
    ? pool.filter((t) => t.subject === subjectFilter)
    : pool;
  const activePool = scoped.length > 0 ? scoped : pool;

  const nearestDistance = Math.min(...activePool.map((t) => Math.abs(t.tier - desiredTier)));
  const nearest = activePool.filter((t) => Math.abs(t.tier - desiredTier) === nearestDistance);
  // Choose from the nearest available tier and discourage immediate template repeats.
  const scored = nearest.map((t) => {
    const recentPenalty = recentTemplateIds.slice(-3).includes(t.id) ? 3 : 0;
    return { t, cost: recentPenalty + rng.next() * 0.8 };
  });
  scored.sort((a, b) => a.cost - b.cost);
  const topCandidates = scored.slice(0, Math.min(3, scored.length));
  return rng.pick(topCandidates).t;
}

export function generateSessionQuestions(
  config: SessionConfig,
  seenSignatures: Set<string>,
  sessionNonce: number
): Question[] {
  if (config.category === 'question_bank_pdf') {
    const subjects = [...new Set(config.subjects)];
    const banks = subjects.map(s => generateBankQuestionsForSubject(s, 0, bankSizeForSubject(s)));
    const result: Question[] = [];
    for (let i = 0; result.length < config.questionCount && banks.some(b => i < b.length); i++) {
      for (const bank of banks) {
        if (bank[i] && result.length < config.questionCount) {
          result.push({ ...bank[i], questionNumber: result.length + 1 });
        }
      }
    }
    return result;
  }
  const pool = getPoolForConfig(config);
  if (pool.length === 0) {
    throw new Error('No question templates available for the selected configuration.');
  }

  const total = Math.max(MIN_QUESTIONS_PER_SESSION, Math.floor(config.questionCount));
  const usedInPaper = new Set<string>();
  const recentTemplateIds: string[] = [];
  const questions: Question[] = [];
  const chapterOrder = new Map<SubjectId, string[]>();
  const subjectPositions = new Map<SubjectId, number>();
  const activeSubjects = [...new Set(pool.map((t) => t.subject))];
  for (const subject of activeSubjects) {
    const names = [...new Set(pool.filter((t) => t.subject === subject).map((t) => t.chapter))];
    chapterOrder.set(subject, new SeededRNG('chapters-' + sessionNonce + '-' + subject).shuffle(names));
  }

  for (let i = 0; i < total; i++) {
    const desiredTier = targetTierForPosition(i, total);
    const assignedSubject = activeSubjects[i % activeSubjects.length];
    const position = subjectPositions.get(assignedSubject) ?? 0;
    const chapters = chapterOrder.get(assignedSubject)!;
    const rotated = [...chapters.slice(position % chapters.length), ...chapters.slice(0, position % chapters.length)];
    const chapter = rotated.find((name) => pool.some(
      (t) => t.subject === assignedSubject && t.chapter === name && t.tier === desiredTier
    )) ?? rotated[0];
    subjectPositions.set(assignedSubject, position + 1);
    const chapterPool = pool.filter((t) => t.subject === assignedSubject && t.chapter === chapter);

    let chosen: Question | null = null;

    for (let attempt = 0; attempt < 240; attempt++) {
      const seed = `nstse-${sessionNonce}-slot-${i}-try-${attempt}`;
      const rng = new SeededRNG(seed);
      const fallbackPool = pool.filter(t => t.subject === assignedSubject);
      const template = attempt < 20
        ? pickTemplateForSlot(chapterPool, assignedSubject, desiredTier, rng, recentTemplateIds)
        : attempt < 60
          ? rng.pick(chapterPool)
          : rng.pick(fallbackPool);
      const extra = attempt >= 60 ? buildAdditionalExercise(chapter, desiredTier, rng) : null;
      const built = extra ?? template.build(rng, sessionNonce + i * 31 + attempt);
      const templateId = extra ? 'additional-' + chapter + '-' + desiredTier : template.id;
      const signature = promptSignature(built.prompt);
      const promptKey = built.prompt.trim().toLowerCase();

      if (ownsPrompt(built.prompt, config.category) &&
        !seenSignatures.has(signature) && !usedInPaper.has(signature) && !usedInPaper.has(promptKey)) {
        usedInPaper.add(signature);
        usedInPaper.add(promptKey);
        recentTemplateIds.push(template.id);

        const progressiveScore = Math.min(
          100,
          Math.max(8, Math.round(10 + (i / Math.max(1, total - 1)) * 90))
        );
        const effectiveTier = extra ? desiredTier : template.tier;
        const bankNumber = ((sessionNonce * 17 + i * 37 + attempt * 13) % QUESTIONS_PER_SUBJECT_BANK) + 1;
        const bankRef =
          config.category === 'question_bank_pdf'
            ? `${SUBJECT_PREFIX[template.subject]}-${String(bankNumber).padStart(4, '0')}`
            : undefined;

        chosen = {
          id: `q-${sessionNonce}-${i + 1}`,
          signature,
          templateId,
          subject: template.subject,
          chapter: extra ? chapter : template.chapter,
          topicTag: extra ? chapter : template.topicTag,
          difficultyTier: extra ? desiredTier : effectiveTier,
          difficultyLabel: TIER_LABELS[effectiveTier],
          difficultyScore: scoreForTier(effectiveTier, progressiveScore),
          questionNumber: i + 1,
          prompt: built.prompt,
          options: built.options,
          correctIndex: built.correctIndex,
          explanation: built.explanation,
          conceptHint: built.conceptHint,
          bankRef,
        };
        break;
      }
    }

    if (!chosen) throw new Error('This selection has exhausted its fresh questions. Try fewer questions or more chapters.');
    questions.push(chosen);
  }

  return questions;
}

function scoreForTier(tier: DifficultyTier, positionScore: number): number {
  return Math.max((tier - 1) * 20 + 1, Math.min(tier * 20, positionScore));
}

/** The bank uses five equal, stable ranges, independent of the requested slice. */
function bankTier(index: number, size: number): DifficultyTier {
  return Math.min(5, Math.floor(index / (size / 5)) + 1) as DifficultyTier;
}

/**
 * Generates a deterministic slice of the 1,000-question-per-subject Question Bank
 * for browsing or exporting, while interactive practice sessions still use
 * anti-repeat nonces so stopped/paused sessions never serve identical problems.
 */
const bankCache = new Map<SubjectId, Question[]>();

export function generateBankQuestionsForSubject(
  subject: SubjectId,
  startIndexZeroBased: number,
  count: number
): Question[] {
  const size = bankSizeForSubject(subject);
  const start = Math.max(0, Math.min(size - 1, Math.floor(startIndexZeroBased)));
  let bank = bankCache.get(subject);
  if (!bank) {
    bank = buildSubjectBank(subject);
    bankCache.set(subject, bank);
  }
  return bank.slice(start, start + Math.max(0, Math.floor(count)));
}

function buildSubjectBank(subject: SubjectId): Question[] {
  const pool = ALL_TEMPLATES.filter((t) => t.subject === subject);
  const size = bankSizeForSubject(subject);
  const out: Question[] = [];
  const usedPrompts = new Set<string>();
  const chapters = getChaptersForSubjects([subject]).map((chapter) => chapter.name)
    .filter((name) => pool.some((t) => t.chapter === name));
  if (!chapters.length) return out;

  for (let bankIdx = 0; bankIdx < size; bankIdx++) {
    const desiredTier = bankTier(bankIdx, size);
    const rng = new SeededRNG(`bank-${subject}-${bankIdx}`);
    const chapter = chapters[bankIdx % chapters.length];
    const chapterPool = pool.filter((t) => t.chapter === chapter);
    const distance = Math.min(...chapterPool.map((t) => Math.abs(t.tier - desiredTier)));
    const tierPool = chapterPool.filter((t) => Math.abs(t.tier - desiredTier) === distance);
    let template = rng.pick(tierPool);
    let built = template.build(rng, bankIdx + 100);
    let extra = false;
    const acceptable = (prompt: string) => ownsPrompt(prompt, 'question_bank_pdf') &&
      !usedPrompts.has(prompt.trim().toLowerCase());
    for (let attempt = 0; !acceptable(built.prompt) && attempt < 1000; attempt++) {
      if (attempt >= 5) {
        const additional = buildAdditionalExercise(chapter, desiredTier, rng);
        if (additional && acceptable(additional.prompt)) {
          built = additional;
          extra = true;
          break;
        }
      }
      const candidates = attempt < 30 ? tierPool : attempt < 100 ? chapterPool : pool;
      template = rng.pick(candidates);
      built = template.build(rng, bankIdx + 100 + attempt);
    }
    if (!acceptable(built.prompt)) {
      throw new Error('No PDF questions available for ' + chapter);
    }
    usedPrompts.add(built.prompt.trim().toLowerCase());
    const num = bankIdx + 1;
    const effectiveTier = extra ? desiredTier : template.tier;
    const progressiveScore = Math.min(
      100,
      Math.max(10, Math.round(10 + (bankIdx / (size - 1)) * 90))
    );

    out.push({
      id: `bank-${SUBJECT_PREFIX[subject]}-${num}`,
      signature: promptSignature(built.prompt),
      templateId: extra ? 'additional-' + chapter + '-' + desiredTier : template.id,
      subject,
      chapter: extra ? chapter : template.chapter,
      topicTag: extra ? chapter : template.topicTag,
      difficultyTier: effectiveTier,
      difficultyLabel: TIER_LABELS[effectiveTier],
      difficultyScore: scoreForTier(effectiveTier, progressiveScore),
      questionNumber: num,
      prompt: built.prompt,
      options: built.options,
      correctIndex: built.correctIndex,
      explanation: built.explanation,
      conceptHint: built.conceptHint,
      bankRef: `${SUBJECT_PREFIX[subject]}-${String(num).padStart(4, '0')}`,
    });
  }

  return out;
}

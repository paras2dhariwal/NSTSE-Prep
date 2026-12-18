import {
  DifficultyTier,
  Question,
  SessionConfig,
  SubjectId,
} from '../types/nstse';
import { SeededRNG } from './prng';
import { CHEM_BIO_CT_TEMPLATES } from './templatesChemBioCT';
import { EXTRA_CHAPTER_TEMPLATES } from './templatesExtra';
import { HIGHER_ORDER_TEMPLATES } from './templatesHigherOrder';
import { MATH_PHYSICS_TEMPLATES, QuestionTemplate } from './templatesMathPhysics';

export const MIN_QUESTIONS_PER_SESSION = 25;
export const QUESTIONS_PER_SUBJECT_BANK = 1000;

export const ALL_TEMPLATES: QuestionTemplate[] = [
  ...MATH_PHYSICS_TEMPLATES,
  ...CHEM_BIO_CT_TEMPLATES,
  ...EXTRA_CHAPTER_TEMPLATES,
  ...HIGHER_ORDER_TEMPLATES,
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
  if (!Number.isFinite(config.questionCount) || config.questionCount < MIN_QUESTIONS_PER_SESSION) {
    return `Minimum ${MIN_QUESTIONS_PER_SESSION} questions required per session.`;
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
    const byChapter = bySubject.filter((t) => config.chapters.includes(t.chapter));
    if (byChapter.length > 0) return byChapter;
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

  // Prefer templates closest to desiredTier and avoid repeating the exact same template back-to-back
  const scored = activePool.map((t) => {
    const tierDist = Math.abs(t.tier - desiredTier);
    const recentPenalty = recentTemplateIds.slice(-3).includes(t.id) ? 3 : 0;
    return { t, cost: tierDist * 2 + recentPenalty + rng.next() * 0.8 };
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
  const pool = getPoolForConfig(config);
  if (pool.length === 0) {
    throw new Error('No question templates available for the selected configuration.');
  }

  const total = Math.max(MIN_QUESTIONS_PER_SESSION, Math.floor(config.questionCount));
  const usedInPaper = new Set<string>();
  const recentTemplateIds: string[] = [];
  const questions: Question[] = [];

  for (let i = 0; i < total; i++) {
    const desiredTier = targetTierForPosition(i, total);
    const assignedSubject =
      config.subjects.length > 1
        ? config.subjects[i % config.subjects.length]
        : config.subjects[0];

    let chosen: Question | null = null;

    for (let attempt = 0; attempt < 28; attempt++) {
      const seed = `nstse-${sessionNonce}-slot-${i}-try-${attempt}`;
      const rng = new SeededRNG(seed);
      const template = pickTemplateForSlot(
        pool,
        assignedSubject,
        desiredTier,
        rng,
        attempt > 6 ? [] : recentTemplateIds
      );
      const built = template.build(rng, sessionNonce + i * 31 + attempt);
      const signature = `${template.id}::${built.paramKey}`;
      const promptKey = built.prompt.trim().toLowerCase();

      if (
        (!seenSignatures.has(signature) && !usedInPaper.has(signature) && !usedInPaper.has(promptKey)) ||
        attempt === 27
      ) {
        usedInPaper.add(signature);
        usedInPaper.add(promptKey);
        recentTemplateIds.push(template.id);

        const progressiveScore = Math.min(
          100,
          Math.max(8, Math.round(10 + (i / Math.max(1, total - 1)) * 90))
        );
        const effectiveTier = Math.max(desiredTier, template.tier) as DifficultyTier;
        const bankNumber = ((sessionNonce * 17 + i * 37 + attempt * 13) % QUESTIONS_PER_SUBJECT_BANK) + 1;
        const bankRef =
          config.category === 'question_bank_pdf'
            ? `${SUBJECT_PREFIX[template.subject]}-${String(bankNumber).padStart(4, '0')}`
            : undefined;

        chosen = {
          id: `q-${sessionNonce}-${i + 1}`,
          signature,
          templateId: template.id,
          subject: template.subject,
          chapter: template.chapter,
          topicTag: template.topicTag,
          difficultyTier: effectiveTier,
          difficultyLabel: TIER_LABELS[effectiveTier],
          difficultyScore: progressiveScore,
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

    if (chosen) {
      questions.push(chosen);
    }
  }

  return questions;
}

/**
 * Generates a deterministic slice of the 1,000-question-per-subject Question Bank
 * for browsing or exporting, while interactive practice sessions still use
 * anti-repeat nonces so stopped/paused sessions never serve identical problems.
 */
export function generateBankQuestionsForSubject(
  subject: SubjectId,
  startIndexZeroBased: number,
  count: number
): Question[] {
  const pool = ALL_TEMPLATES.filter((t) => t.subject === subject);
  const clampedStart = Math.max(0, Math.min(QUESTIONS_PER_SUBJECT_BANK - 1, startIndexZeroBased));
  const actualCount = Math.min(count, QUESTIONS_PER_SUBJECT_BANK - clampedStart);
  const out: Question[] = [];
  const tierTotal = clampedStart === 0 && actualCount >= 50 ? actualCount : QUESTIONS_PER_SUBJECT_BANK;

  // Group templates by tier so every level (Medium -> Hard -> Complex -> Critical -> Super Critical) has dedicated slots
  const byTier = new Map<DifficultyTier, QuestionTemplate[]>();
  for (const tier of [1, 2, 3, 4, 5] as DifficultyTier[]) {
    const exact = pool.filter((t) => t.tier === tier);
    const nearest =
      exact.length > 0
        ? exact
        : [...pool].sort((a, b) => Math.abs(a.tier - tier) - Math.abs(b.tier - tier));
    byTier.set(tier, nearest);
  }

  for (let offset = 0; offset < actualCount; offset++) {
    const bankIdx = clampedStart + offset;
    const posForTier = tierTotal === actualCount ? offset : bankIdx;
    const desiredTier = targetTierForPosition(posForTier, tierTotal);
    const tierPool = byTier.get(desiredTier) ?? pool;
    const rng = new SeededRNG(`bank-${subject}-${bankIdx}`);
    const template = tierPool[(bankIdx + offset) % tierPool.length];
    const built = template.build(rng, bankIdx + 100);
    const num = bankIdx + 1;
    const effectiveTier = Math.max(desiredTier, template.tier) as DifficultyTier;
    const progressiveScore = Math.min(
      100,
      Math.max(30, Math.round(30 + (posForTier / Math.max(1, tierTotal - 1)) * 70))
    );

    out.push({
      id: `bank-${SUBJECT_PREFIX[subject]}-${num}`,
      signature: `${template.id}::${built.paramKey}::bank-${num}`,
      templateId: template.id,
      subject,
      chapter: template.chapter,
      topicTag: template.topicTag,
      difficultyTier: effectiveTier,
      difficultyLabel: TIER_LABELS[effectiveTier],
      difficultyScore: progressiveScore,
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

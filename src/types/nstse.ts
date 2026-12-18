export type SubjectId =
  | 'Mathematics'
  | 'Physics'
  | 'Chemistry'
  | 'Biology'
  | 'Critical Thinking';

export type PrepCategory =
  | 'subject_wise'
  | 'chapter_wise'
  | 'full_length'
  | 'question_bank_pdf';

export type SessionMode = 'quiz' | 'mock';

export type DifficultyTier = 1 | 2 | 3 | 4 | 5;

export type ReportTimeline = '1d' | '1w' | '2w' | '1m';

export interface ChapterInfo {
  id: string;
  subject: SubjectId;
  name: string;
  summary: string;
}

export interface Question {
  id: string;
  signature: string;
  templateId: string;
  subject: SubjectId;
  chapter: string;
  topicTag: string;
  difficultyTier: DifficultyTier;
  difficultyLabel: string;
  difficultyScore: number; // 1..100 progressive across paper
  questionNumber: number;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  conceptHint: string;
  bankRef?: string; // e.g. "PHY-0412" for 1000-Q PDF bank
}

export interface SessionConfig {
  category: PrepCategory;
  mode: SessionMode;
  subjects: SubjectId[];
  chapters: string[]; // empty means all chapters of selected subjects
  questionCount: number; // minimum 25
  secondsPerQuestion: number;
  totalMinutesLimit: number;
  pdfStartIndex?: number; // for 1000-Q PDF bank
}

export interface AnswerRecord {
  questionId: string;
  signature: string;
  subject: SubjectId;
  chapter: string;
  difficultyTier: DifficultyTier;
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  timeSpentSeconds: number;
  flagged?: boolean;
  userNote?: string;
}

export type SessionStatus = 'completed' | 'paused_with_reason' | 'stopped_with_reason';

export interface CompletedSession {
  id: string;
  createdAt: number;
  completedAt: number;
  config: SessionConfig;
  status: SessionStatus;
  pauseOrStopReason?: string;
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  accuracyPercent: number;
  totalTimeSpentSeconds: number;
  answers: AnswerRecord[];
}

export interface ActiveDraftSession {
  id: string;
  startedAt: number;
  config: SessionConfig;
  questions: Question[];
  answers: Record<string, number>;
  notes: Record<string, string>;
  timePerQuestionMap: Record<string, number>;
  currentSlideIndex: number;
  elapsedSeconds: number;
}

export interface StudyReminder {
  id: string;
  title: string;
  subject: SubjectId | 'All Subjects';
  dueTimeLabel: string; // e.g. "Today · 6:30 PM" or "Daily · 5:00 PM"
  rationale: string;
  completed: boolean;
  createdAt: number;
  source: 'ai_pattern' | 'manual';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  engineLabel?: string;
}

export interface DeepReportData {
  executiveSummary: string;
  weakPointsAnalysis: Array<{
    topic: string;
    diagnosis: string;
    actionPlan: string;
  }>;
  strongPointsAnalysis: Array<{
    topic: string;
    edge: string;
    nextChallenge: string;
  }>;
  behavioralInsights: string;
  sevenDaySprintPlan: string[];
  generatedBy: string;
  generatedAt: number;
}

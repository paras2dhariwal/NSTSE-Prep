import {
  ActiveDraftSession,
  ChatMessage,
  CompletedSession,
  DeepReportData,
  StudyReminder,
} from '../types/nstse';

const KEYS = {
  AUTH: 'nstse9_auth_user',
  SESSIONS: 'nstse9_completed_sessions',
  SEEN_SIGNATURES: 'nstse9_seen_signatures',
  NONCE: 'nstse9_attempt_nonce',
  ACTIVE_DRAFT: 'nstse9_active_draft',
  REMINDERS: 'nstse9_reminders',
  CHAT: 'nstse9_chat_history',
  REPORT_CACHE: 'nstse9_report_cache',
};

export const VALID_LOGIN_ID = 'PARAS@2012';
export const VALID_LOGIN_PASS = '2012#PARAS';

export function checkLoginCredentials(id: string, pass: string): boolean {
  return id.trim() === VALID_LOGIN_ID && pass === VALID_LOGIN_PASS;
}

export function getAuthUser(): string | null {
  try {
    return localStorage.getItem(KEYS.AUTH);
  } catch {
    return null;
  }
}

export function setAuthUser(id: string | null): void {
  try {
    if (id) localStorage.setItem(KEYS.AUTH, id);
    else localStorage.removeItem(KEYS.AUTH);
  } catch {
    // ignore storage quota
  }
}

export function loadCompletedSessions(): CompletedSession[] {
  try {
    const raw = localStorage.getItem(KEYS.SESSIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCompletedSession(session: CompletedSession): CompletedSession[] {
  const existing = loadCompletedSessions();
  const next = [session, ...existing].slice(0, 120);
  try {
    localStorage.setItem(KEYS.SESSIONS, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function loadSeenSignatures(): Set<string> {
  try {
    const raw = localStorage.getItem(KEYS.SEEN_SIGNATURES);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function appendSeenSignatures(signatures: string[]): Set<string> {
  const current = loadSeenSignatures();
  for (const sig of signatures) {
    current.add(sig);
  }
  // Keep latest 4000 signatures so localStorage stays fast
  const trimmed = Array.from(current).slice(-4000);
  try {
    localStorage.setItem(KEYS.SEEN_SIGNATURES, JSON.stringify(trimmed));
  } catch {
    // ignore
  }
  return new Set(trimmed);
}

export function nextAttemptNonce(): number {
  try {
    const cur = Number(localStorage.getItem(KEYS.NONCE) || '1');
    const next = cur + 1;
    localStorage.setItem(KEYS.NONCE, String(next));
    return next;
  } catch {
    return Math.floor(Date.now() % 1000000);
  }
}

/**
 * Crucial anti-memorization rule:
 * If the user closed the app or left an active quiz/mock without finishing it,
 * mark all of its questions as seen AND clear the draft so opening the app again
 * ALWAYS gives brand-new questions rather than resuming or shuffling the old ones.
 */
export function discardUnfinishedDraftOnBoot(): void {
  try {
    const raw = localStorage.getItem(KEYS.ACTIVE_DRAFT);
    if (!raw) return;
    const draft = JSON.parse(raw) as ActiveDraftSession;
    if (draft?.questions?.length) {
      appendSeenSignatures(draft.questions.map((q) => q.signature));
    }
    localStorage.removeItem(KEYS.ACTIVE_DRAFT);
  } catch {
    localStorage.removeItem(KEYS.ACTIVE_DRAFT);
  }
}

export function saveActiveDraft(draft: ActiveDraftSession | null): void {
  try {
    if (!draft) {
      localStorage.removeItem(KEYS.ACTIVE_DRAFT);
    } else {
      localStorage.setItem(KEYS.ACTIVE_DRAFT, JSON.stringify(draft));
    }
  } catch {
    // ignore
  }
}

export function loadReminders(): StudyReminder[] {
  try {
    const raw = localStorage.getItem(KEYS.REMINDERS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveReminders(reminders: StudyReminder[]): void {
  try {
    localStorage.setItem(KEYS.REMINDERS, JSON.stringify(reminders));
  } catch {
    // ignore
  }
}

export function loadChatHistory(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(KEYS.CHAT);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveChatHistory(messages: ChatMessage[]): void {
  try {
    localStorage.setItem(KEYS.CHAT, JSON.stringify(messages.slice(-50)));
  } catch {
    // ignore
  }
}

export function saveCachedReport(timeline: string, data: DeepReportData): void {
  try {
    const raw = localStorage.getItem(KEYS.REPORT_CACHE);
    const map = raw ? JSON.parse(raw) : {};
    map[timeline] = data;
    localStorage.setItem(KEYS.REPORT_CACHE, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function loadCachedReport(timeline: string): DeepReportData | null {
  try {
    const raw = localStorage.getItem(KEYS.REPORT_CACHE);
    if (!raw) return null;
    const map = JSON.parse(raw);
    return map[timeline] ?? null;
  } catch {
    return null;
  }
}

import React, { useEffect, useState } from 'react';
import { AiMentorView } from './components/AiMentorView';
import { ExamPaperView } from './components/ExamPaperView';
import { HomeDashboard } from './components/HomeDashboard';
import { LoginView } from './components/LoginView';
import { OfflineIndicator } from './components/PWAControls';
import { ReportsView } from './components/ReportsView';
import { ResultView } from './components/ResultView';
import { SessionConfigView } from './components/SessionConfigView';
import { ActiveTab, TopBar } from './components/TopBar';
import { generateSessionQuestions } from './engine/questionGenerator';
import {
  appendSeenSignatures,
  discardUnfinishedDraftOnBoot,
  getAuthUser,
  loadChatHistory,
  loadCompletedSessions,
  loadReminders,
  loadSeenSignatures,
  nextAttemptNonce,
  saveActiveDraft,
  saveChatHistory,
  saveCompletedSession,
  saveReminders,
  setAuthUser,
} from './engine/storage';
import {
  ChatMessage,
  CompletedSession,
  PrepCategory,
  Question,
  SessionConfig,
  StudyReminder,
} from './types/nstse';

type ViewState =
  | { screen: 'home' }
  | { screen: 'configure'; category: PrepCategory }
  | { screen: 'exam'; sessionId: string; config: SessionConfig; questions: Question[] }
  | { screen: 'result'; session: CompletedSession; questions: Question[] }
  | { screen: 'ai_mentor' }
  | { screen: 'reports' };

export default function App() {
  const [userId, setUserId] = useState<string | null>(() => getAuthUser());
  const [sessions, setSessions] = useState<CompletedSession[]>(() => loadCompletedSessions());
  const [reminders, setReminders] = useState<StudyReminder[]>(() => loadReminders());
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadChatHistory());
  const [view, setView] = useState<ViewState>({ screen: 'home' });

  // On app boot, any abandoned/closed quiz/mock questions are marked seen and discarded
  // so reopening NEVER serves or shuffles the previous paper.
  useEffect(() => {
    discardUnfinishedDraftOnBoot();
  }, []);

  // If the user closes or refreshes mid-exam, mark those questions seen immediately
  useEffect(() => {
    const handleUnload = () => {
      if (view.screen === 'exam') {
        appendSeenSignatures(view.questions.map((q) => q.signature));
        saveActiveDraft(null);
      }
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, [view]);

  const handleLoginSuccess = (id: string) => {
    setAuthUser(id);
    setUserId(id);
    setView({ screen: 'home' });
  };

  const handleLogout = () => {
    if (view.screen === 'exam') {
      appendSeenSignatures(view.questions.map((q) => q.signature));
      saveActiveDraft(null);
    }
    setAuthUser(null);
    setUserId(null);
    setView({ screen: 'home' });
  };

  const launchNewSession = (config: SessionConfig) => {
    const seen = loadSeenSignatures();
    const nonce = nextAttemptNonce();
    const questions = generateSessionQuestions(config, seen, nonce);
    const sessionId = `sess-${Date.now()}-${nonce}`;

    // Immediately record generated signatures as seen & persist active draft marker
    appendSeenSignatures(questions.map((q) => q.signature));
    saveActiveDraft({
      id: sessionId,
      startedAt: Date.now(),
      config,
      questions,
      answers: {},
      notes: {},
      timePerQuestionMap: {},
      currentSlideIndex: 0,
      elapsedSeconds: 0,
    });

    setView({ screen: 'exam', sessionId, config, questions });
  };

  const handleCompleteSession = (result: CompletedSession, questions: Question[]) => {
    saveActiveDraft(null);
    appendSeenSignatures(questions.map((q) => q.signature));
    const nextSessions = saveCompletedSession(result);
    setSessions(nextSessions);
    setView({ screen: 'result', session: result, questions });
  };

  const handlePauseOrStopSession = (result: CompletedSession, questions: Question[]) => {
    saveActiveDraft(null);
    appendSeenSignatures(questions.map((q) => q.signature));
    const nextSessions = saveCompletedSession(result);
    setSessions(nextSessions);
    setView({ screen: 'home' });
  };

  const handleNavigateTab = (tab: ActiveTab) => {
    // Leaving an active exam navigates out and ensures next attempt gets fresh questions
    if (view.screen === 'exam') {
      appendSeenSignatures(view.questions.map((q) => q.signature));
      saveActiveDraft(null);
    }
    if (tab === 'home') setView({ screen: 'home' });
    else if (tab === 'pdf_bank') setView({ screen: 'configure', category: 'question_bank_pdf' });
    else if (tab === 'ai_mentor') setView({ screen: 'ai_mentor' });
    else if (tab === 'reports') setView({ screen: 'reports' });
  };

  const handleToggleReminder = (id: string) => {
    const next = reminders.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r));
    setReminders(next);
    saveReminders(next);
  };

  const handleSaveReminders = (next: StudyReminder[]) => {
    setReminders(next);
    saveReminders(next);
  };

  const handleUpdateMessages = (updater: (prev: ChatMessage[]) => ChatMessage[]) => {
    setMessages((prev) => {
      const next = updater(prev);
      saveChatHistory(next);
      return next;
    });
  };

  if (!userId) {
    return (
      <>
        <LoginView onLoginSuccess={handleLoginSuccess} />
        <OfflineIndicator />
      </>
    );
  }

  const activeTab: ActiveTab =
    view.screen === 'ai_mentor'
      ? 'ai_mentor'
      : view.screen === 'reports'
      ? 'reports'
      : view.screen === 'configure' && view.category === 'question_bank_pdf'
      ? 'pdf_bank'
      : 'home';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar activeTab={activeTab} onNavigate={handleNavigateTab} onLogout={handleLogout} />

      {view.screen === 'home' && (
        <HomeDashboard
          userId={userId}
          sessions={sessions}
          reminders={reminders}
          onStartCategory={(category) => setView({ screen: 'configure', category })}
          onOpenAiMentor={() => setView({ screen: 'ai_mentor' })}
          onOpenReports={() => setView({ screen: 'reports' })}
          onToggleReminder={handleToggleReminder}
        />
      )}

      {view.screen === 'configure' && (
        <SessionConfigView
          category={view.category}
          onBack={() => setView({ screen: 'home' })}
          onLaunchSession={launchNewSession}
        />
      )}

      {view.screen === 'exam' && (
        <ExamPaperView
          sessionId={view.sessionId}
          config={view.config}
          questions={view.questions}
          pastSessions={sessions}
          onComplete={(result) => handleCompleteSession(result, view.questions)}
          onPauseOrStop={(result) => handlePauseOrStopSession(result, view.questions)}
        />
      )}

      {view.screen === 'result' && (
        <ResultView
          session={view.session}
          questions={view.questions}
          onBackHome={() => setView({ screen: 'home' })}
          onStartFreshRetry={() => launchNewSession(view.session.config)}
        />
      )}

      {view.screen === 'ai_mentor' && (
        <AiMentorView
          sessions={sessions}
          reminders={reminders}
          messages={messages}
          onUpdateMessages={handleUpdateMessages}
          onSaveReminders={handleSaveReminders}
        />
      )}

      {view.screen === 'reports' && <ReportsView sessions={sessions} />}

      <OfflineIndicator />
    </div>
  );
}

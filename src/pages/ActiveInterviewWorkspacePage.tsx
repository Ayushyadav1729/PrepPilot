import { useEffect, useRef, useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import type { InterviewReport } from '../types';


function formatTimer(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ActiveInterviewWorkspacePage() {
  const { navigate, activeInterview, setActiveInterview, addInterviewReport } = useAppState();
  const [showEndModal, setShowEndModal] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [evalError, setEvalError] = useState('');

const mediaRecorderRef = useRef<MediaRecorder | null>(null);
const audioChunksRef = useRef<Blob[]>([]);

const [isSpeaking, setIsSpeaking] = useState(false);
const [isListening, setIsListening] = useState(false);
const [isTranscribing, setIsTranscribing] = useState(false);
const [speechError, setSpeechError] = useState('');
  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveInterview((prev) => ({
        ...prev,
        elapsedSeconds: prev.elapsedSeconds + 1,
      }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [setActiveInterview]);

  const currentQuestion = activeInterview.questions[activeInterview.currentIndex] ?? activeInterview.questions[0];
  const totalQuestions = activeInterview.questions.length;
  const currentAnswer = activeInterview.answers[currentQuestion.id] ?? '';
  const wordCount = currentAnswer.trim() ? currentAnswer.trim().split(/\s+/).length : 0;

const speakQuestion = () => {
  if (!('speechSynthesis' in window)) {
    setSpeechError('Your browser does not support text-to-speech.');
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(
    currentQuestion.prompt
  );

  utterance.lang = 'en-IN';
  utterance.rate = 0.95;
  utterance.pitch = 1;

  utterance.onstart = () => {
    setIsSpeaking(true);
    setSpeechError('');
  };

  utterance.onend = () => {
    setIsSpeaking(false);
  };

  utterance.onerror = () => {
    setIsSpeaking(false);
    setSpeechError('Unable to play the interviewer voice.');
  };

  window.speechSynthesis.speak(utterance);
};

useEffect(() => {
  if (activeInterview.config.mode !== 'Voice') {
    return;
  }

  // Automatically speak the current question.
  speakQuestion();

  // Stop ongoing speech when question changes or page unmounts.
  return () => {
    window.speechSynthesis?.cancel();
    mediaRecorderRef.current?.stop();
    mediaRecorderRef.current = null;
  };
}, [activeInterview.config.mode, currentQuestion.id]);

const startListening = async () => {
  try {
    setSpeechError('');

    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Microphone access requires HTTPS or localhost.');
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
    });

    audioChunksRef.current = [];

    const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
      ? 'audio/webm;codecs=opus'
      : 'audio/webm';

    const recorder = new MediaRecorder(stream, { mimeType });

    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunksRef.current.push(event.data);
      }
    };

    recorder.onstop = async () => {
      setIsListening(false);
      setIsTranscribing(true);

      try {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType,
        });

        if (!audioBlob.size) {
          throw new Error('No audio was recorded.');
        }

        const buffer = await audioBlob.arrayBuffer();
        const bytes = new Uint8Array(buffer);

        let binary = '';
        for (const byte of bytes) {
          binary += String.fromCharCode(byte);
        }

        const audioBase64 = btoa(binary);

        const response = await fetch('/api/interview/transcribe', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            audioBase64,
            mimeType: recorder.mimeType.split(';')[0],
          }),
        });

        const responseText = await response.text();

let data: { text?: string; error?: string };

try {
  data = JSON.parse(responseText);
} catch {
  console.error('Invalid backend response:', {
    status: response.status,
    body: responseText,
  });

  throw new Error(
    `Server returned an invalid response (HTTP ${response.status}).`
  );
}

if (!response.ok) {
  throw new Error(data.error || 'Transcription failed.');
}

        if (!data.text?.trim()) {
          throw new Error('No speech was detected.');
        }

        updateAnswer(
          [currentAnswer, data.text.trim()]
            .filter(Boolean)
            .join(' ')
        );
      } catch (error) {
        setSpeechError(
          error instanceof Error ? error.message : 'Transcription failed.'
        );
      } finally {
        stream.getTracks().forEach((track) => track.stop());
        setIsTranscribing(false);
        mediaRecorderRef.current = null;
      }
    };

    recorder.start();
    setIsListening(true);
  } catch (error) {
    setSpeechError(
      error instanceof Error ? error.message : 'Unable to access microphone.'
    );
  }
};

const stopListening = () => {
  if (mediaRecorderRef.current?.state === 'recording') {
    mediaRecorderRef.current.stop();
  }
};

  const updateAnswer = (text: string) => {
    setActiveInterview((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [currentQuestion.id]: text,
      },
    }));
  };

  const selectQuestion = (index: number) => {
    setActiveInterview((prev) => ({
      ...prev,
      currentIndex: index,
    }));
  };

  const handleSubmitCurrent = () => {
    const updatedSubmitted = activeInterview.submittedIds.includes(currentQuestion.id)
      ? activeInterview.submittedIds
      : [...activeInterview.submittedIds, currentQuestion.id];

    if (activeInterview.currentIndex < totalQuestions - 1) {
      setActiveInterview((prev) => ({
        ...prev,
        submittedIds: updatedSubmitted,
        currentIndex: prev.currentIndex + 1,
      }));
    } else {
      setActiveInterview((prev) => ({
        ...prev,
        submittedIds: updatedSubmitted,
      }));
      void finishAndEvaluate();
    }
  };

  const finishAndEvaluate = async () => {
    setEvaluating(true);
    setEvalError('');
    setShowEndModal(false);

    try {
      const res = await fetch('/api/interview/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: activeInterview.config.role,
          category: activeInterview.config.category,
          difficulty: activeInterview.config.difficulty,
          experienceLevel: activeInterview.config.experienceLevel,
          questions: activeInterview.questions,
          answers: activeInterview.answers,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to evaluate interview responses.');
      }

      const now = new Date();
      const dateStr = now.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      });
      const mins = Math.floor(activeInterview.elapsedSeconds / 60);
      const secs = activeInterview.elapsedSeconds % 60;

      const report: InterviewReport = {
        id: `session-${Date.now()}`,
        sessionId: activeInterview.sessionId,
        role: activeInterview.config.role,
        category: activeInterview.config.category,
        difficulty: activeInterview.config.difficulty,
        date: dateStr,
        duration: `${mins}m ${String(secs).padStart(2, '0')}s`,
        overallScore: data.overallScore,
        passed: data.passed,
        percentileRank: data.percentileRank,
        summaryCritique: data.summaryCritique,
        competencies: data.competencies,
        strengths: data.strengths ?? [],
        improvements: data.improvements ?? [],
        nextSteps: data.nextSteps ?? [],
        questionBreakdown: data.questionBreakdown ?? [],
      };

      addInterviewReport(report);
      navigate('interview-report', { reportId: report.id });
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : 'Unable to evaluate interview.');
    } finally {
      setEvaluating(false);
    }
  };

  const isLastQuestion = activeInterview.currentIndex === totalQuestions - 1;
  const answeredCount = activeInterview.questions.filter(
    (q) => (activeInterview.answers[q.id] ?? '').trim().length > 0 || activeInterview.submittedIds.includes(q.id),
  ).length;

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Focused Task-Flow Header */}
      <header className="sticky top-0 z-20 bg-surface-secondary border-b border-outline px-gutter-lg py-gutter-sm flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <button
            type="button"
            onClick={() => navigate('interview-setup')}
            className="inline-flex items-center gap-gutter-xs text-on-surface-muted hover:text-on-surface font-label text-label-md whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
            <span>Exit Setup</span>
          </button>
          <div className="h-4 w-px bg-outline hidden sm:block" />
          <div className="hidden sm:flex items-center gap-gutter-sm min-w-0">
            <span className="font-headline text-title-md text-on-surface truncate">{activeInterview.config.role}</span>
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container font-mono text-mono-sm whitespace-nowrap shrink-0">
              {activeInterview.config.category} · {activeInterview.config.difficulty}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <span className="hidden md:inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container font-mono text-mono-sm">
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">auto_awesome</span>
            <span>AI Interviewer Active</span>
          </span>
          <button
            type="button"
            disabled={evaluating}
            onClick={() => setShowEndModal(true)}
            className="px-gutter-md py-gutter-xs rounded bg-error-container text-on-error-container border border-error font-label text-label-md hover:opacity-90 whitespace-nowrap"
          >
            End Interview
          </button>
        </div>
      </header>

      {evalError && (
        <div className="max-w-7xl w-full mx-auto px-gutter-lg pt-gutter-md">
          <div className="bg-error-container border border-error rounded-md p-gutter-md flex items-center gap-gutter-sm text-on-error-container font-body text-body-sm">
            <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">error</span>
            <span>{evalError}</span>
          </div>
        </div>
      )}

      {/* 3-Panel Focused Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left Panel: Interview Info & Question Progress */}
        <aside className="lg:col-span-3 bg-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-md text-on-surface">Question Progress</h2>
            <span className="font-mono text-mono-sm text-primary tabular-nums">
              {activeInterview.currentIndex + 1} / {totalQuestions}
            </span>
          </div>

          <ol className="flex flex-col gap-gutter-xs">
            {activeInterview.questions.map((q, idx) => {
              const isCurrent = idx === activeInterview.currentIndex;
              const isSubmitted = activeInterview.submittedIds.includes(q.id);
              return (
                <li key={q.id}>
                  <button
                    type="button"
                    onClick={() => selectQuestion(idx)}
                    className={
                      isCurrent
                        ? 'w-full flex items-center justify-between gap-2 px-gutter-sm py-gutter-sm rounded bg-surface-elevated border border-primary text-left'
                        : 'w-full flex items-center justify-between gap-2 px-gutter-sm py-gutter-sm rounded bg-surface-secondary border border-outline hover:bg-surface-elevated text-left transition-colors'
                    }
                  >
                    <span
                      className={`font-mono text-mono-sm truncate ${
                        isCurrent ? 'text-primary' : isSubmitted ? 'text-on-surface' : 'text-on-surface-muted'
                      }`}
                    >
                      Q{idx + 1} · {q.shortLabel}
                    </span>
                    {isCurrent ? (
                      <span className="font-mono text-mono-sm text-primary shrink-0">Active</span>
                    ) : isSubmitted ? (
                      <span className="material-symbols-outlined text-success text-body-md shrink-0" aria-hidden="true">
                        check_circle
                      </span>
                    ) : (
                      <span className="font-mono text-mono-sm text-on-surface-muted shrink-0">Pending</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="pt-gutter-sm border-t border-outline flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-on-surface-muted">Session Tips</span>
            <p className="font-body text-body-sm text-on-surface-muted">
              Structure your answer around trade-offs, failure modes, and data consistency guarantees.
            </p>
          </div>
        </aside>

        {/* Main Panel: Current Question & Answer Editor */}
        <section className="lg:col-span-6 flex flex-col gap-gutter-md">
          <article className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-secondary uppercase">
                QUESTION {String(activeInterview.currentIndex + 1).padStart(2, '0')} OF{' '}
                {String(totalQuestions).padStart(2, '0')} · {currentQuestion.topic}
              </span>
              <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums shrink-0">
                Weight: {currentQuestion.weight}%
              </span>
            </div>
            <h1 className="font-headline text-headline-md text-on-surface">{currentQuestion.prompt}</h1>
            <p className="font-body text-body-sm text-on-surface-muted">{currentQuestion.guidance}</p>
            {activeInterview.config.mode === 'Voice' && (
  <div className="flex flex-wrap items-center gap-gutter-sm mt-gutter-sm">
    <button
      type="button"
      onClick={speakQuestion}
      disabled={isSpeaking}
      className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-secondary-container text-on-secondary-container font-label text-label-md disabled:opacity-50"
    >
      <span className="material-symbols-outlined">
        {isSpeaking ? 'volume_up' : 'play_circle'}
      </span>
      {isSpeaking ? 'AI Interviewer Speaking...' : 'Play Question'}
    </button>

    {speechError && (
      <span className="text-error font-body text-body-sm">
        {speechError}
      </span>
    )}
  </div>
)}
          </article>

          <div className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <label htmlFor="answer-editor" className="font-label text-label-md text-on-surface">
                Your Response
              </label>
              <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                {wordCount} words · Auto-saved
              </span>
            </div>
            <textarea
              id="answer-editor"
              rows={12}
              value={currentAnswer}
              onChange={(e) => updateAnswer(e.target.value)}
              className="w-full rounded bg-surface-secondary border border-outline p-gutter-md font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary leading-relaxed"
              placeholder="Write your technical response here..."
            />

{activeInterview.config.mode === 'Voice' && (
  <div className="flex flex-wrap items-center gap-gutter-sm">
    {!isListening ? (
      <button
        type="button"
        onClick={startListening}
        disabled={isSpeaking || isTranscribing || evaluating}
        className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-secondary-container text-on-secondary-container font-label text-label-md disabled:opacity-50"
      >
        <span className="material-symbols-outlined">
          mic
        </span>
        Start Speaking
      </button>
    ) : (
      <button
        type="button"
        onClick={stopListening}
        className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-error-container text-on-error-container font-label text-label-md"
      >
        <span className="material-symbols-outlined">
          stop_circle
        </span>
        Stop Recording
      </button>
    )}

    {isListening && (
      <span className="text-success font-body text-body-sm">
        Listening... Speak your answer
      </span>
    )}

    {isTranscribing && (
  <span className="text-secondary font-body text-body-sm">
    Transcribing your answer...
  </span>
)}
  </div>
)}

            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline">
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  disabled={activeInterview.currentIndex === 0}
                  onClick={() => selectQuestion(activeInterview.currentIndex - 1)}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-elevated border border-outline font-label text-label-md text-on-surface hover:bg-surface-secondary disabled:opacity-40"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">chevron_left</span>
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  disabled={isLastQuestion}
                  onClick={() => selectQuestion(activeInterview.currentIndex + 1)}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-elevated border border-outline font-label text-label-md text-on-surface hover:bg-surface-secondary disabled:opacity-40"
                >
                  <span>Next</span>
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">chevron_right</span>
                </button>
              </div>

              <button
                type="button"
                disabled={evaluating}
                onClick={handleSubmitCurrent}
                className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 disabled:opacity-60"
              >
                <span>{evaluating ? 'Evaluating Session...' : isLastQuestion ? 'Submit & Evaluate' : 'Submit Answer'}</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {evaluating ? 'hourglass_top' : 'send'}
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Right Panel: Timer & Session Information */}
        <aside className="lg:col-span-3 bg-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <div className="bg-surface-secondary border border-outline rounded p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-on-surface-muted">Elapsed Time</span>
            <p className="font-mono text-headline-lg text-primary tabular-nums">
              {formatTimer(activeInterview.elapsedSeconds)}
            </p>
            <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
              Target: {totalQuestions * 5}:00 total
            </span>
          </div>

          <dl className="flex flex-col gap-gutter-sm divide-y divide-outline">
            <div className="flex items-center justify-between pt-gutter-xs">
              <dt className="font-body text-body-sm text-on-surface-muted">Session ID</dt>
              <dd className="font-mono text-mono-sm text-on-surface">{activeInterview.sessionId}</dd>
            </div>
            <div className="flex items-center justify-between pt-gutter-sm">
              <dt className="font-body text-body-sm text-on-surface-muted">Mode</dt>
<dd className="font-mono text-mono-sm text-secondary">
  {activeInterview.config.mode} {activeInterview.config.category}
</dd>            </div>
            <div className="flex items-center justify-between pt-gutter-sm">
              <dt className="font-body text-body-sm text-on-surface-muted">Submitted</dt>
              <dd className="font-mono text-mono-sm text-on-surface tabular-nums">
                {activeInterview.submittedIds.length} of {totalQuestions}
              </dd>
            </div>
          </dl>

          <div className="bg-surface-secondary border border-outline rounded p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-secondary">AI Rubric Focus</span>
            <p className="font-body text-body-sm text-on-surface-muted">{currentQuestion.rubricFocus}</p>
          </div>
        </aside>
      </main>

      {/* End Interview Confirmation Dialog */}
      {showEndModal && (
        <div
          className="fixed inset-0 z-50 bg-surface/80 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="end-modal-title"
        >
          <div className="bg-surface-card border border-outline rounded-md max-w-md w-full p-gutter-lg flex flex-col gap-gutter-md">
            <h2 id="end-modal-title" className="font-headline text-headline-sm text-on-surface">
              End Interview Session?
            </h2>
            <p className="font-body text-body-md text-on-surface-muted">
              You have drafted or submitted {answeredCount} of {totalQuestions} questions. Ending now will generate a 6-axis AI evaluation report based on your responses.
            </p>
            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm">
              <button
                type="button"
                onClick={() => setShowEndModal(false)}
                className="px-gutter-md py-gutter-sm rounded bg-surface-elevated border border-outline font-label text-label-md text-on-surface"
              >
                Continue Session
              </button>
              <button
                type="button"
                onClick={() => void finishAndEvaluate()}
                className="px-gutter-md py-gutter-sm rounded bg-error-container text-on-error-container border border-error font-label text-label-md"
              >
                End &amp; Evaluate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

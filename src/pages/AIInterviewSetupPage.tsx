import React, { useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { useAppState } from '../context/AppStateContext';
import type {
  InterviewCategory,
  InterviewDifficulty,
  InterviewQuestion,
  InterviewMode,
} from '../types';
export function AIInterviewSetupPage() {
  const { navigate, interviewConfig, setInterviewConfig, setActiveInterview, interviewHistory } = useAppState();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const categories: Array<{ id: InterviewCategory; desc: string }> = [
    { id: 'Technical', desc: 'Algorithms, APIs, system design' },
    { id: 'HR', desc: 'Culture fit, motivation, logistics' },
    { id: 'Behavioral', desc: 'STAR scenarios & ownership' },
  ];

  const difficulties: InterviewDifficulty[] = ['Beginner', 'Intermediate', 'Advanced'];
  const questionCounts: Array<3 | 5 | 8> = [3, 5, 8];
  const modes: InterviewMode[] = ['Written', 'Voice'];

  const shortRoleDisplay =
    interviewConfig.role
      .replace(/Software Engineer/i, 'SWE')
      .trim() || 'Full Stack SWE';

  const handleStartInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interviewConfig.role.trim()) {
      setErrorMsg('Please enter a target job role before starting.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/interview/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(interviewConfig),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate interview questions.');
      }

      const rawQuestions = (data.questions ?? []) as Array<{
        shortLabel: string;
        topic: string;
        prompt: string;
        guidance: string;
        rubricFocus: string;
        weight: number;
      }>;

      if (rawQuestions.length === 0) {
        throw new Error('No questions were returned by the AI interviewer.');
      }

      const questions: InterviewQuestion[] = rawQuestions.map((q, idx) => ({
        id: `q-${idx + 1}`,
        shortLabel: q.shortLabel,
        topic: q.topic,
        prompt: q.prompt,
        guidance: q.guidance,
        rubricFocus: q.rubricFocus,
        weight: q.weight,
      }));

      const nextNum = 105 + Math.max(0, interviewHistory.length - 5);

      setActiveInterview({
        sessionId: `#PP-${nextNum}`,
        config: { ...interviewConfig },
        questions,
        answers: {},
        submittedIds: [],
        currentIndex: 0,
        elapsedSeconds: 0,
      });

      navigate('interview-active');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to start interview session.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <WorkspaceShell activeNav="interview-setup" breadcrumbs={[{ label: 'AI Mock Interview' }]}>
      <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-6xl w-full mx-auto flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <div className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container font-mono text-mono-sm mb-gutter-xs">
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">auto_awesome</span>
              <span>AI Session Configurator</span>
            </div>
            <h1 className="font-headline text-headline-lg text-on-surface">Configure Mock Interview</h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Tailor question depth, role context, and evaluation criteria before entering the workspace.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-error-container border border-error rounded-md p-gutter-md flex items-center gap-gutter-sm text-on-error-container font-body text-body-sm">
            <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Configuration Form */}
          <form
            onSubmit={handleStartInterview}
            className="lg:col-span-8 bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-lg"
          >
            {/* Target Job Role */}
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Target Job Role</span>
              <input
                type="text"
                value={interviewConfig.role}
                onChange={(e) => setInterviewConfig((prev) => ({ ...prev, role: e.target.value }))}
                placeholder="e.g., Backend Engineer, ML Engineer"
                className="w-full rounded bg-surface-secondary border border-outline px-gutter-md py-gutter-sm font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              <span className="font-body text-body-sm text-on-surface-muted">
                AI questions will adapt to this role&apos;s core stack and architecture expectations.
              </span>
            </label>

{/* Interview Mode */}
<div className="flex flex-col gap-gutter-xs">
  <span className="font-label text-label-md text-on-surface">
    Interview Mode
  </span>

  <div className="grid grid-cols-2 gap-gutter-sm">
    {modes.map((mode) => {
      const selected = interviewConfig.mode === mode;

      return (
        <button
          key={mode}
          type="button"
          onClick={() =>
            setInterviewConfig((prev) => ({ ...prev, mode }))
          }
          className={
            selected
              ? 'p-gutter-md rounded bg-secondary-container border border-secondary text-left'
              : 'p-gutter-md rounded bg-surface-secondary border border-outline text-left hover:bg-surface-elevated'
          }
        >
          <span className="font-headline text-title-md text-on-surface">
            {mode === 'Written' ? '⌨️ Written' : '🎙️ Voice'}
          </span>

          <p className="font-body text-body-sm text-on-surface-muted mt-1">
            {mode === 'Written'
              ? 'Type your answers'
              : 'Speak your answers'}
          </p>
        </button>
      );
    })}
  </div>
</div>

            {/* Interview Category */}
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Interview Category</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm" role="radiogroup" aria-label="Interview Category">
                {categories.map((cat) => {
                  const selected = interviewConfig.category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setInterviewConfig((prev) => ({ ...prev, category: cat.id }))}
                      className={
                        selected
                          ? 'px-gutter-md py-gutter-md rounded bg-secondary-container border border-secondary text-left flex flex-col gap-gutter-xs'
                          : 'px-gutter-md py-gutter-md rounded bg-surface-secondary border border-outline text-left flex flex-col gap-gutter-xs hover:bg-surface-elevated transition-colors'
                      }
                    >
                      <span
                        className={`font-headline text-title-md ${
                          selected ? 'text-on-secondary-container' : 'text-on-surface'
                        }`}
                      >
                        {cat.id}
                      </span>
                      <span
                        className={`font-body text-body-sm ${
                          selected ? 'text-on-secondary-container' : 'text-on-surface-muted'
                        }`}
                      >
                        {cat.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Difficulty & Experience Level */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Difficulty</span>
                <div className="grid grid-cols-3 gap-gutter-xs bg-surface-secondary p-1 rounded border border-outline">
                  {difficulties.map((diff) => {
                    const selected = interviewConfig.difficulty === diff;
                    return (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => setInterviewConfig((prev) => ({ ...prev, difficulty: diff }))}
                        className={
                          selected
                            ? 'py-gutter-xs rounded bg-surface-elevated text-primary font-label text-label-md border border-outline'
                            : 'py-gutter-xs rounded font-label text-label-md text-on-surface-muted hover:text-on-surface'
                        }
                      >
                        {diff}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Experience Level</span>
                <select
                  value={interviewConfig.experienceLevel}
                  onChange={(e) => setInterviewConfig((prev) => ({ ...prev, experienceLevel: e.target.value }))}
                  className="w-full rounded bg-surface-secondary border border-outline px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option>Student / Internship (0–1 yrs)</option>
                  <option>New Grad / Junior (0–2 yrs)</option>
                  <option>Mid-Level Engineer (2–5 yrs)</option>
                </select>
              </label>
            </div>

            {/* Number of Questions */}
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface">Number of Questions</span>
                <span className="font-mono text-mono-md text-primary tabular-nums">
                  {interviewConfig.questionCount} Questions (~{interviewConfig.questionCount * 5} min)
                </span>
              </div>
              <div className="grid grid-cols-3 gap-gutter-sm">
                {questionCounts.map((n) => {
                  const selected = interviewConfig.questionCount === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setInterviewConfig((prev) => ({ ...prev, questionCount: n }))}
                      className={
                        selected
                          ? 'py-gutter-sm rounded bg-surface-elevated border border-primary font-mono text-mono-sm text-primary'
                          : 'py-gutter-sm rounded bg-surface-secondary border border-outline font-mono text-mono-sm text-on-surface-muted hover:text-on-surface'
                      }
                    >
                      {n} Questions
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-gutter-md border-t border-outline flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="px-gutter-md py-gutter-sm rounded text-on-surface-muted font-label text-label-lg hover:text-on-surface hover:bg-surface-elevated"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {loading ? 'hourglass_top' : 'play_arrow'}
                </span>
                <span>{loading ? 'Generating Questions...' : 'Start Interview'}</span>
              </button>
            </div>
          </form>

          {/* Session Summary Panel */}
          <aside className="lg:col-span-4 bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-on-surface">Session Blueprint</h2>
            <dl className="flex flex-col gap-gutter-sm divide-y divide-outline">
              <div className="flex items-center justify-between pt-gutter-xs gap-2">
                <dt className="font-body text-body-sm text-on-surface-muted">Role</dt>
                <dd className="font-mono text-mono-sm text-on-surface truncate max-w-[180px]">{shortRoleDisplay}</dd>
              </div>
              <div className="flex items-center justify-between pt-gutter-sm">
                <dt className="font-body text-body-sm text-on-surface-muted">Category</dt>
                <dd className="font-mono text-mono-sm text-secondary">{interviewConfig.category}</dd>
              </div>
              <div className="flex items-center justify-between pt-gutter-sm">
                <dt className="font-body text-body-sm text-on-surface-muted">Difficulty</dt>
                <dd className="font-mono text-mono-sm text-on-surface">{interviewConfig.difficulty}</dd>
              </div>
              <div className="flex items-center justify-between pt-gutter-sm">
                <dt className="font-body text-body-sm text-on-surface-muted">Estimated Time</dt>
                <dd className="font-mono text-mono-sm text-on-surface tabular-nums">
                  {interviewConfig.questionCount * 5} minutes
                </dd>
              </div>
            </dl>
            <div className="bg-surface-secondary border border-outline rounded p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-secondary">Evaluation Criteria</span>
              <p className="font-body text-body-sm text-on-surface-muted">
                Responses are scored on Correctness, Relevance, Clarity, Communication, Technical Depth, and Problem-Solving.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </WorkspaceShell>
  );
}

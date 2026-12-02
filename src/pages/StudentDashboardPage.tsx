import { useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { useAppState } from '../context/AppStateContext';


export function StudentDashboardPage() {
const {
  navigate,
  user,
  interviewHistory,
  resumeReport,
  resumeHistory,
  setSelectedResumeReport,
  roadmapPhases,
  overallRoadmapPct,
  roadmapTitle,
} = useAppState();


  const firstName = user.name.split(' ')[0] || 'Alex';
  const totalInterviews = interviewHistory.length;
  const avgScore =
    totalInterviews > 0
      ? (interviewHistory.reduce((acc, r) => acc + r.overallScore, 0) / totalInterviews).toFixed(1)
      : '0.0';

const currentPhase =
  roadmapPhases.find((p) => p.status === 'in_progress') ??
  roadmapPhases.find((p) => p.status === 'upcoming') ??
  roadmapPhases[roadmapPhases.length - 1] ??
  null;

  const upcomingPhases = roadmapPhases.filter((p) => p.status === 'upcoming').slice(0, 2);

  


  return (
    <WorkspaceShell activeNav="dashboard" breadcrumbs={[{ label: 'Overview' }]}>
      <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface">Welcome back, {firstName}</h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Track your interview preparation, resume score, and career progress.
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('interview-setup')}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">play_arrow</span>
              <span>Start Mock Interview</span>
            </button>
          </div>
        </div>

        {/* Performance Overview KPI Row */}
        <section aria-label="Performance Overview" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch">
          <article className="h-full bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-body text-body-sm text-on-surface-muted">Total Interviews Completed</h2>
              <span className="material-symbols-outlined text-on-surface-muted text-title-md" aria-hidden="true">mic</span>
            </header>
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <p className="font-headline text-headline-lg text-on-surface-card tabular-nums">{totalInterviews}</p>
              <span className="font-mono text-mono-sm text-on-surface-muted">
  {totalInterviews === 0 ? 'No activity yet' : 'Total history'}
</span>
            </div>
          </article>

          <article className="h-full bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-body text-body-sm text-on-surface-muted">Avg Interview Score</h2>
              <span className="font-mono text-mono-sm text-secondary">AI RATED</span>
            </header>
            <div className="flex items-center justify-between gap-gutter-sm">
              <p className="font-headline text-headline-lg text-on-surface-card tabular-nums">{avgScore}%</p>
              <span className="font-mono text-mono-sm text-on-surface-muted">
  {totalInterviews === 0 ? 'No scores yet' : 'Based on history'}
</span>
            </div>
          </article>

          <article className="h-full bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-body text-body-sm text-on-surface-muted">Latest ATS Score</h2>
              <span className="material-symbols-outlined text-secondary text-title-md" aria-hidden="true">verified</span>
            </header>
            <div className="flex items-center justify-between gap-gutter-sm">
              <p className="font-headline text-headline-lg text-on-surface-card tabular-nums">
                {resumeReport?.atsScore ?? 0} / 100
              </p>
              <span className="font-mono text-mono-sm text-on-surface-muted truncate max-w-[100px]">
                {resumeReport?.targetRole
  ? resumeReport.targetRole.split(' ').slice(0, 2).join(' ')
  : 'No resume analyzed yet'}
              </span>
            </div>
          </article>

          <article className="h-full bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-body text-body-sm text-on-surface-muted">Roadmap Progress</h2>
              <span className="font-mono text-mono-sm text-primary uppercase">{currentPhase?.number ?? 'NO ROADMAP'}</span>
            </header>
            <div className="flex flex-col gap-gutter-xs">
              <p className="font-headline text-headline-lg text-on-surface-card tabular-nums">{roadmapPhases.length > 0 ? `${overallRoadmapPct}%` : '0%'}</p>
              <div className="w-full h-1.5 rounded-full bg-surface-elevated overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all duration-200" style={{ width: `${roadmapPhases.length > 0 ? `${overallRoadmapPct}%` : '0%'}` }} />
              </div>
            </div>
          </article>
        </section>

        {/* Main Grid: Roadmap Progress + Weekly Activity Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          {/* Current Career Roadmap Progress */}
          
{/* Current Career Roadmap Progress */}
<section className="lg:col-span-12 bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
  {roadmapPhases.length === 0 ? (
    <div className="py-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
      <span className="material-symbols-outlined text-headline-lg text-on-surface-muted">
        map
      </span>
      <h2 className="font-headline text-headline-md text-on-surface">
        No Active Roadmap
      </h2>
      <p className="font-body text-body-sm text-on-surface-muted">
        Generate your career roadmap to start tracking your learning progress.
      </p>
      <button
        type="button"
        onClick={() => navigate('career-roadmap')}
        className="mt-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90"
      >
        Generate Roadmap
      </button>
    </div>
  ) : (
    <>
      <div className="flex items-start justify-between gap-gutter-sm">
        <div>
          <span className="font-mono text-mono-sm text-secondary">
            ACTIVE ROADMAP
          </span>
          <h2 className="font-headline text-headline-md text-on-surface">
            {roadmapTitle || 'Career Roadmap'}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => navigate('career-roadmap')}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90"
        >
          Continue Learning →
        </button>
      </div>

      {currentPhase && (
        <div className="bg-surface-secondary border border-outline rounded p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
            <span className="font-headline text-title-md text-on-surface">
              {currentPhase.number} — {currentPhase.title}
            </span>
            <span className="font-mono text-mono-sm text-on-surface-muted">
              {currentPhase.status === 'completed'
                ? 'Completed · 100%'
                : currentPhase.status === 'in_progress'
                  ? `In Progress · ${currentPhase.progressPct}%`
                  : 'Upcoming · 0%'}
            </span>
          </div>

          <p className="font-body text-body-sm text-on-surface-muted">
            Next milestone: {currentPhase.projectDescription}
          </p>

          <div className="w-full h-2 rounded-full bg-surface-elevated overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-200"
              style={{ width: `${currentPhase.progressPct}%` }}
            />
          </div>
        </div>
      )}

      {upcomingPhases.length > 0 && (
        <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline">
          <h3 className="font-label text-label-md text-on-surface-muted">
            Upcoming Learning Milestones
          </h3>
          <ul className="flex flex-col gap-gutter-sm">
            {upcomingPhases.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => navigate('career-roadmap')}
                  className="flex items-center gap-gutter-sm text-left hover:text-primary"
                >
                  <span className="material-symbols-outlined text-secondary">
                    radio_button_unchecked
                  </span>
                  <span className="font-body text-body-md text-on-surface">
                    {p.topics.slice(0, 2).map((topic) => topic.title).join(' & ')}
                  </span>
                </button>
                <span className="font-mono text-mono-sm text-on-surface-muted shrink-0">
                  {p.number} · {p.duration}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )}
</section>


          
        </div>

        {/* Quick Actions Row */}
        <section aria-label="Quick Actions" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
          <button
            type="button"
            onClick={() => navigate('interview-setup')}
            className="h-full bg-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-xs hover:bg-surface-elevated transition-colors duration-state-change text-left"
          >
            <header className="flex items-center justify-between w-full">
              <h3 className="font-headline text-title-md text-on-surface-card">Start Mock Interview</h3>
              <span className="material-symbols-outlined text-primary" aria-hidden="true">arrow_forward</span>
            </header>
            <p className="font-body text-body-sm text-on-surface-muted">Launch a timed AI technical or behavioral session.</p>
          </button>

          <button
            type="button"
            onClick={() => navigate('resume-upload')}
            className="h-full bg-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-xs hover:bg-surface-elevated transition-colors duration-state-change text-left"
          >
            <header className="flex items-center justify-between w-full">
              <h3 className="font-headline text-title-md text-on-surface-card">Analyze Resume</h3>
              <span className="material-symbols-outlined text-secondary" aria-hidden="true">arrow_forward</span>
            </header>
            <p className="font-body text-body-sm text-on-surface-muted">Run an ATS score and keyword match audit.</p>
          </button>

          <button
            type="button"
            onClick={() => navigate('career-roadmap')}
            className="h-full bg-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-xs hover:bg-surface-elevated transition-colors duration-state-change text-left"
          >
            <header className="flex items-center justify-between w-full">
              <h3 className="font-headline text-title-md text-on-surface-card">Career Roadmap</h3>
              <span className="material-symbols-outlined text-on-surface-muted" aria-hidden="true">arrow_forward</span>
            </header>
            <p className="font-body text-body-sm text-on-surface-muted">Generate and track your personalized career roadmap.</p>
          </button>

          <button
            type="button"
            onClick={() => navigate('preparation-hub')}
            className="h-full bg-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-xs hover:bg-surface-elevated transition-colors duration-state-change text-left"
          >
            <header className="flex items-center justify-between w-full">
              <h3 className="font-headline text-title-md text-on-surface-card">Browse Resources</h3>
              <span className="material-symbols-outlined text-on-surface-muted" aria-hidden="true">arrow_forward</span>
            </header>
            <p className="font-body text-body-sm text-on-surface-muted">Curated docs, DSA guides, and architecture reads.</p>
          </button>
        </section>

        {/* Bottom Row: Recent Interview Activity & Recent Resume Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          
<section className="lg:col-span-12 bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
  <div className="flex items-center justify-between gap-gutter-sm">
    <div>
      <h2 className="font-headline text-headline-sm text-on-surface">
        Resume Analysis History
      </h2>
      <p className="font-body text-body-sm text-on-surface-muted">
        {resumeHistory.length} analyses completed
      </p>
    </div>
    <button
      type="button"
      onClick={() => navigate('resume-upload')}
      className="font-label text-label-md text-secondary hover:underline whitespace-nowrap"
    >
      + New Analysis
    </button>
  </div>

  {resumeHistory.length > 0 ? (
    <div className="flex flex-col gap-gutter-sm">
      {resumeHistory.slice(0, 5).map((report, index) => (
        <button
          key={`${report.fileName}-${report.analyzedAt}-${index}`}
          type="button"
          onClick={() => {
            setSelectedResumeReport(report);
            navigate('resume-report');
          }}
          className="w-full text-left bg-surface-secondary border border-outline rounded p-gutter-md flex flex-col gap-gutter-sm hover:bg-surface-elevated transition-colors"
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-mono text-mono-sm text-on-surface truncate">
              {report.fileName}
            </span>
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-mono text-mono-sm shrink-0">
              {report.atsScore}/100
            </span>
          </div>

          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-sm text-secondary truncate">
              {report.targetRole}
            </span>
            <span className="font-mono text-mono-sm text-on-surface-muted shrink-0">
              {report.analyzedAt}
            </span>
          </div>

          <span className="font-label text-label-sm text-secondary">
            View analysis →
          </span>
        </button>
      ))}
    </div>
  ) : (
    <div className="bg-surface-secondary border border-outline rounded p-gutter-lg text-center flex flex-col items-center gap-gutter-sm">
      <span className="material-symbols-outlined text-headline-lg text-on-surface-muted">
        description
      </span>
      <p className="font-body text-body-md text-on-surface">
        No resume analyses yet
      </p>
      <p className="font-body text-body-sm text-on-surface-muted">
        Upload your resume to get your first ATS analysis.
      </p>
      <button
        type="button"
        onClick={() => navigate('resume-upload')}
        className="font-label text-label-md text-secondary hover:underline"
      >
        Analyze Resume →
      </button>
    </div>
  )}
</section>
        </div>
      </main>
    </WorkspaceShell>
  );
}

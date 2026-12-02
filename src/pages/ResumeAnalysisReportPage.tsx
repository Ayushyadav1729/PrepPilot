import { WorkspaceShell } from '../components/WorkspaceShell';
import { useAppState } from '../context/AppStateContext';

export function ResumeAnalysisReportPage() {
  const { navigate, selectedResumeReport : resumeReport } = useAppState();

  return (
    <WorkspaceShell
      activeNav="resume-upload"
      breadcrumbs={[
        { label: 'Resume Analyzer', route: 'resume-upload' },
        { label: 'Analysis Report' },
      ]}
    >
      <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <div className="flex items-center gap-gutter-sm mb-gutter-xs flex-wrap">
              <span className="font-mono text-mono-sm text-secondary">{resumeReport.fileName}</span>
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container font-mono text-mono-sm">
                {resumeReport.targetRole}
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-on-surface">Resume Audit Report</h1>
          </div>
          <button
            type="button"
            onClick={() => navigate('resume-upload')}
            className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 self-start sm:self-auto whitespace-nowrap"
          >
            Re-upload Resume
          </button>
        </div>

        {/* Top Score + Quality Indicators */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          <section className="lg:col-span-4 bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <span className="font-mono text-mono-sm text-secondary">OVERALL ATS COMPATIBILITY</span>
            <div className="flex items-baseline gap-gutter-sm">
              <p className="font-display text-display-lg text-primary tabular-nums">{resumeReport.atsScore}</p>
              <span className="font-mono text-headline-sm text-on-surface-muted">/ 100</span>
            </div>
            <div className="w-full h-2 rounded-full bg-surface-elevated overflow-hidden">
              <div className="h-full bg-primary rounded-full" style={{ width: `${resumeReport.atsScore}%` }} />
            </div>
            <p className="font-body text-body-sm text-on-surface-muted">{resumeReport.summary}</p>
          </section>

          <section className="lg:col-span-8 bg-surface-card border border-outline rounded-md p-gutter-lg grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
            <div className="bg-surface-secondary border border-outline rounded p-gutter-md flex flex-col justify-between gap-gutter-xs">
              <span className="font-body text-body-sm text-on-surface-muted">Keyword Match</span>
              <p className="font-headline text-headline-md text-primary tabular-nums">{resumeReport.keywordMatchPct}%</p>
              <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                {resumeReport.keywordsMatchedCount} / {resumeReport.keywordsTotalCount} found
              </span>
            </div>
            <div className="bg-surface-secondary border border-outline rounded p-gutter-md flex flex-col justify-between gap-gutter-xs">
              <span className="font-body text-body-sm text-on-surface-muted">Impact Metrics</span>
              <p className="font-headline text-headline-md text-secondary tabular-nums">{resumeReport.impactMetricsPct}%</p>
              <span className="font-mono text-mono-sm text-success">Quantified</span>
            </div>
            <div className="bg-surface-secondary border border-outline rounded p-gutter-md flex flex-col justify-between gap-gutter-xs">
              <span className="font-body text-body-sm text-on-surface-muted">Formatting</span>
              <p className="font-headline text-headline-md text-success tabular-nums">{resumeReport.formattingPct}%</p>
              <span className="font-mono text-mono-sm text-on-surface-muted">ATS Parseable</span>
            </div>
            <div className="bg-surface-secondary border border-outline rounded p-gutter-md flex flex-col justify-between gap-gutter-xs">
              <span className="font-body text-body-sm text-on-surface-muted">Action Verbs</span>
              <p className="font-headline text-headline-md text-warning tabular-nums">{resumeReport.actionVerbsPct}%</p>
              <span className="font-mono text-mono-sm text-warning tabular-nums">
                {resumeReport.weakBulletsCount} weak bullets
              </span>
            </div>
          </section>
        </div>

        {/* Keyword Match & Missing Keywords */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
          <section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Matched Skills &amp; Keywords ({resumeReport.matchedKeywords.length})
            </h2>
            <div className="flex flex-wrap gap-gutter-sm">
              {resumeReport.matchedKeywords.map((kw) => (
                <span
                  key={kw}
                  className="px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-mono text-mono-sm"
                >
                  {kw}
                </span>
              ))}
            </div>
          </section>

          <section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Missing Role Keywords ({resumeReport.missingKeywords.length})
            </h2>
            <div className="flex flex-wrap gap-gutter-sm">
              {resumeReport.missingKeywords.map((kw) => (
                <span
                  key={kw}
                  className="px-gutter-sm py-gutter-xs rounded-sm bg-error-container text-on-error-container font-mono text-mono-sm"
                >
                  {kw}
                </span>
              ))}
            </div>
            <p className="font-body text-body-sm text-on-surface-muted">
              Include these keywords in your Capstone Project or Backend Internship bullets if you have hands-on experience with them.
            </p>
          </section>
        </div>

        {/* Experience Feedback, Formatting & Actionable AI Suggestions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          <section className="lg:col-span-7 bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-on-surface">Actionable AI Suggestions</h2>
            <div className="flex flex-col gap-gutter-sm">
              {resumeReport.suggestions.map((sug, idx) => (
                <div key={idx} className="bg-surface-secondary border border-outline rounded p-gutter-md flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-sm text-secondary">{sug.label}</span>
                  {sug.before && sug.after ? (
                    <p className="font-body text-body-sm text-on-surface-muted">
                      Replace <span className="text-on-surface">&ldquo;{sug.before}&rdquo;</span> with{' '}
                      <span className="text-primary">&ldquo;{sug.after}&rdquo;</span>
                    </p>
                  ) : (
                    <p className="font-body text-body-sm text-on-surface-muted">{sug.advice}</p>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-on-surface">Formatting &amp; Structure Audit</h2>
            <ul className="flex flex-col gap-gutter-sm">
              {resumeReport.formattingAudit.map((item, idx) => (
                <li key={idx} className="flex items-start gap-gutter-sm">
                  <span
                    className={`material-symbols-outlined text-title-md shrink-0 ${
                      item.status === 'pass' ? 'text-success' : 'text-warning'
                    }`}
                    aria-hidden="true"
                  >
                    {item.status === 'pass' ? 'check_circle' : 'warning'}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-muted">{item.message}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </WorkspaceShell>
  );
}

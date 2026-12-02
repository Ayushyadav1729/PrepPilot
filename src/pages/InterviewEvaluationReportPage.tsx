import { WorkspaceShell } from '../components/WorkspaceShell';
import { useAppState } from '../context/AppStateContext';

export function InterviewEvaluationReportPage() {
  const { navigate, selectedReport } = useAppState();

  const axes = [
    { label: 'Correctness', value: selectedReport.competencies.correctness, highlight: true },
    { label: 'Relevance', value: selectedReport.competencies.relevance, highlight: false },
    { label: 'Clarity', value: selectedReport.competencies.clarity, highlight: false },
    { label: 'Communication', value: selectedReport.competencies.communication, highlight: false },
    { label: 'Technical Depth', value: selectedReport.competencies.technicalDepth, highlight: true },
    { label: 'Problem-Solving', value: selectedReport.competencies.problemSolving, highlight: false },
  ];

  return (
    <WorkspaceShell
      activeNav="interview-setup"
      breadcrumbs={[
        { label: 'AI Mock Interview', route: 'interview-setup' },
        { label: 'Evaluation Report' },
      ]}
    >
      <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <div className="flex items-center gap-gutter-sm mb-gutter-xs flex-wrap">
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container font-mono text-mono-sm">
                Session {selectedReport.sessionId}
              </span>
              <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                {selectedReport.date} · {selectedReport.duration}
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-on-surface">Interview Evaluation Report</h1>
            <p className="font-body text-body-md text-on-surface-muted">
              {selectedReport.role} · {selectedReport.category} · {selectedReport.difficulty}
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => navigate('interview-history')}
              className="px-gutter-md py-gutter-sm rounded bg-surface-elevated border border-outline text-on-surface font-label text-label-lg hover:bg-surface-card"
            >
              History
            </button>
            <button
              type="button"
              onClick={() => navigate('interview-setup')}
              className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90"
            >
              Retake Interview
            </button>
          </div>
        </div>

        {/* Top Score + 6-Axis Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          <section className="lg:col-span-4 bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-mono text-mono-sm text-secondary">OVERALL SCORE</span>
              <span
                className={`px-gutter-sm py-gutter-xs rounded-full font-mono text-mono-sm ${
                  selectedReport.passed
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-error-container text-on-error-container'
                }`}
              >
                {selectedReport.passed ? 'Passed' : 'Needs Review'}
              </span>
            </div>
            <div className="flex items-baseline gap-gutter-sm">
              <p className="font-display text-display-lg text-primary tabular-nums">{selectedReport.overallScore}</p>
              <span className="font-mono text-headline-sm text-on-surface-muted">/ 100</span>
            </div>
            <p className="font-body text-body-sm text-on-surface-muted">{selectedReport.summaryCritique}</p>
            <div className="pt-gutter-sm border-t border-outline flex items-center justify-between font-mono text-mono-sm">
              <span className="text-on-surface-muted">Percentile Rank</span>
              <span className="text-on-surface tabular-nums">{selectedReport.percentileRank}</span>
            </div>
          </section>

          <section className="lg:col-span-8 bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-on-surface">Competency Breakdown</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              {axes.map((axis) => (
                <div key={axis.label} className="flex flex-col gap-gutter-xs">
                  <div className="flex justify-between font-body text-body-sm">
                    <span className="text-on-surface">{axis.label}</span>
                    <span className={`font-mono tabular-nums ${axis.highlight ? 'text-primary' : 'text-secondary'}`}>
                      {axis.value}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-elevated overflow-hidden">
                    <div
                      className={`h-full rounded-full ${axis.highlight ? 'bg-primary' : 'bg-secondary'}`}
                      style={{ width: `${axis.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Strengths, Weaknesses & Personalized Suggestions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
          <section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs text-success">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">check_circle</span>
              <h2 className="font-headline text-title-md text-on-surface">Key Strengths</h2>
            </div>
            <ul className="flex flex-col gap-gutter-sm font-body text-body-sm text-on-surface-muted list-disc pl-gutter-md">
              {selectedReport.strengths.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </section>

          <section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs text-warning">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">warning</span>
              <h2 className="font-headline text-title-md text-on-surface">Areas to Improve</h2>
            </div>
            <ul className="flex flex-col gap-gutter-sm font-body text-body-sm text-on-surface-muted list-disc pl-gutter-md">
              {selectedReport.improvements.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs text-secondary">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">auto_awesome</span>
              <h2 className="font-headline text-title-md text-on-surface">AI Next Steps</h2>
            </div>
            <ul className="flex flex-col gap-gutter-sm font-body text-body-sm text-on-surface-muted list-disc pl-gutter-md">
              {selectedReport.nextSteps.map((step, i) => (
                <li key={i}>
                  {step}{' '}
                  {i === 0 && (
                    <button
                      type="button"
                      onClick={() => navigate('preparation-hub')}
                      className="text-secondary hover:underline font-medium"
                    >
                      Open Hub
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Question-Wise Scores */}
        <section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-on-surface">Question-Wise Breakdown</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline">
                  <th scope="col" className="pb-gutter-sm font-label text-label-md text-on-surface-muted">Question</th>
                  <th scope="col" className="pb-gutter-sm font-label text-label-md text-on-surface-muted">Topic</th>
                  <th scope="col" className="pb-gutter-sm font-label text-label-md text-on-surface-muted">
                    AI Feedback Summary
                  </th>
                  <th scope="col" className="pb-gutter-sm font-label text-label-md text-on-surface-muted text-right">
                    Score
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {selectedReport.questionBreakdown.map((row) => (
                  <tr key={row.code}>
                    <td className="py-gutter-md font-mono text-mono-sm text-on-surface">{row.code}</td>
                    <td className="py-gutter-md font-body text-body-md text-on-surface">{row.topic}</td>
                    <td className="py-gutter-md font-body text-body-sm text-on-surface-muted">{row.feedback}</td>
                    <td
                      className={`py-gutter-md font-mono text-mono-md text-right tabular-nums ${
                        row.score >= 88 ? 'text-primary' : row.score >= 75 ? 'text-on-surface' : 'text-warning'
                      }`}
                    >
                      {row.score} / 100
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </WorkspaceShell>
  );
}

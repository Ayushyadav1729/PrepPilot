import { useMemo, useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { useAppState } from '../context/AppStateContext';

export function InterviewHistoryPage() {
  const { navigate, interviewHistory } = useAppState();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [sortOrder, setSortOrder] = useState('Newest First');

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = interviewHistory.filter((item) => {
      const matchesQuery =
        !q ||
        item.role.toLowerCase().includes(q) ||
        item.sessionId.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'All Categories' || item.category === categoryFilter;
      return matchesQuery && matchesCat;
    });

    if (sortOrder === 'Highest Score') {
      list = [...list].sort((a, b) => b.overallScore - a.overallScore);
    } else if (sortOrder === 'Lowest Score') {
      list = [...list].sort((a, b) => a.overallScore - b.overallScore);
    }

    return list;
  }, [interviewHistory, searchQuery, categoryFilter, sortOrder]);

  return (
    <WorkspaceShell activeNav="interview-history" breadcrumbs={[{ label: 'Interview History' }]}>
      <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface">Interview History</h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Review past AI mock interview sessions, scores, and detailed evaluation reports.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('interview-setup')}
            className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 self-start sm:self-auto whitespace-nowrap"
          >
            New Interview
          </button>
        </div>

        {/* Search, Filter & Sort Controls */}
        <section className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-gutter-md">
          <div className="relative flex-1 max-w-md">
            <span
              className="material-symbols-outlined absolute left-gutter-md top-1/2 -translate-y-1/2 text-on-surface-muted text-title-md pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by job role or session ID..."
              aria-label="Search interview history"
              className="w-full rounded bg-surface-secondary border border-outline pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded bg-surface-secondary border border-outline px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option>All Categories</option>
              <option>Technical</option>
              <option>Behavioral</option>
              <option>HR</option>
            </select>
            <select
              aria-label="Sort sessions"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="rounded bg-surface-secondary border border-outline px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option>Newest First</option>
              <option>Highest Score</option>
              <option>Lowest Score</option>
            </select>
          </div>
        </section>

        {/* Sessions Table */}
        <div className="bg-surface-card border border-outline rounded-md overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline bg-surface-secondary">
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-muted">
                  Job Role
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-muted">
                  Category
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-muted">
                  Date
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-muted">
                  Score
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-muted">
                  Status
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-muted text-right"
                >
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {filteredSessions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-gutter-md py-gutter-xl text-center font-body text-body-md text-on-surface-muted">
                    No matching interview sessions found. Try clearing your filter or start a new mock interview.
                  </td>
                </tr>
              ) : (
                filteredSessions.map((session, idx) => (
                  <tr key={session.id} className="hover:bg-surface-elevated transition-colors duration-state-change">
                    <td className="px-gutter-md py-gutter-md font-body text-body-md text-on-surface">
                      <span>{session.role}</span>
                      <span className="ml-2 font-mono text-mono-sm text-on-surface-muted">{session.sessionId}</span>
                    </td>
                    <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-secondary">
                      {session.category}
                    </td>
                    <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-on-surface-muted tabular-nums">
                      {session.date}
                    </td>
                    <td
                      className={`px-gutter-md py-gutter-md font-mono text-mono-md tabular-nums ${
                        idx === 0 && session.passed
                          ? 'text-primary'
                          : session.passed
                            ? 'text-on-surface'
                            : 'text-warning'
                      }`}
                    >
                      {session.overallScore} / 100
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <span
                        className={`px-gutter-sm py-gutter-xs rounded-full font-mono text-mono-sm whitespace-nowrap ${
                          session.passed
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-error-container text-on-error-container'
                        }`}
                      >
                        {session.passed ? 'Passed' : 'Needs Review'}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-md text-right">
                      <button
                        type="button"
                        onClick={() => navigate('interview-report', { reportId: session.id })}
                        className="font-label text-label-md text-secondary hover:underline whitespace-nowrap"
                      >
                        View Detailed Report
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </WorkspaceShell>
  );
}

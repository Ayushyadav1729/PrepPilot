import { useMemo, useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { useAppState } from '../context/AppStateContext';
import type { PreparationResource } from '../types';

const CATEGORIES = [
  'All',
  'Programming Languages',
  'Frontend Development',
  'Backend Development',
  'Databases',
  'Data Structures & Algorithms',
  'CS Fundamentals',
  'Interview Preparation',
];

export function PreparationHubPage() {
  const {
    resources,
    savedResourceIds,
    toggleBookmark,
    hubCategoryFilter,
    setHubCategoryFilter,
    hubSavedOnly,
    setHubSavedOnly,
  } = useAppState();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeResource, setActiveResource] = useState<PreparationResource | null>(null);

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resources.filter((r) => {
      if (hubSavedOnly && !savedResourceIds.includes(r.id)) return false;
      if (hubCategoryFilter !== 'All' && r.category !== hubCategoryFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.format.toLowerCase().includes(q)
      );
    });
  }, [resources, searchQuery, hubCategoryFilter, hubSavedOnly, savedResourceIds]);

  return (
    <WorkspaceShell
      activeNav={hubSavedOnly ? 'saved-resources' : 'preparation-hub'}
      breadcrumbs={[{ label: hubSavedOnly ? 'Saved Resources' : 'Preparation Hub' }]}
    >
      <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface">
              {hubSavedOnly ? 'Saved Resources' : 'Preparation Hub'}
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Curated documentation, guides, and technical videos mapped to your roadmap.
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => setHubSavedOnly(!hubSavedOnly)}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border font-label text-label-md transition-colors ${
                hubSavedOnly
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-card border-outline text-on-surface hover:bg-surface-elevated'
              }`}
            >
              <span
                className={`material-symbols-outlined text-title-md ${hubSavedOnly ? 'text-on-primary' : 'text-primary'}`}
                aria-hidden="true"
              >
                bookmark
              </span>
              <span>Saved ({savedResourceIds.length})</span>
            </button>
          </div>
        </div>

        {/* Search & Category Filters */}
        <section className="flex flex-col gap-gutter-md">
          <div className="relative max-w-xl">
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
              placeholder="Search resources by title, topic, or format..."
              aria-label="Search preparation resources"
              className="w-full rounded bg-surface-secondary border border-outline pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>

          <div className="flex flex-wrap gap-gutter-xs" role="tablist" aria-label="Resource Categories">
            {CATEGORIES.map((cat) => {
              const selected = hubCategoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setHubCategoryFilter(cat)}
                  className={
                    selected
                      ? 'px-gutter-md py-gutter-xs rounded-full bg-primary text-on-primary font-label text-label-md whitespace-nowrap shrink-0'
                      : 'px-gutter-md py-gutter-xs rounded-full bg-surface-card border border-outline text-on-surface-muted hover:text-on-surface font-label text-label-md whitespace-nowrap shrink-0'
                  }
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </section>

        {/* Resource Cards Grid */}
        {filteredResources.length === 0 ? (
          <div className="bg-surface-card border border-outline rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <p className="font-headline text-title-md text-on-surface">No resources match your current filter</p>
            <p className="font-body text-body-sm text-on-surface-muted">
              Try clearing your search query or switching back to All categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setHubCategoryFilter('All');
                setHubSavedOnly(false);
              }}
              className="mt-2 px-gutter-md py-gutter-sm rounded bg-surface-elevated border border-outline font-label text-label-md text-on-surface"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <section aria-label="Recommended Resources" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
            {filteredResources.map((res) => {
              const isBookmarked = savedResourceIds.includes(res.id);
              const shortCat =
                res.category === 'Data Structures & Algorithms'
                  ? 'DSA'
                  : res.category === 'Interview Preparation'
                    ? 'Interview Prep'
                    : res.category;

              return (
                <article
                  key={res.id}
                  className="h-full bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <header className="flex items-start justify-between gap-gutter-sm">
                      <span className="font-mono text-mono-sm text-secondary">{shortCat}</span>
                      <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-sm bg-surface-elevated text-on-surface-muted border border-outline shrink-0">
                        {res.format}
                      </span>
                    </header>
                    <h2 className="font-headline text-title-md text-on-surface-card">{res.title}</h2>
                    <p className="font-body text-body-sm text-on-surface-muted">{res.description}</p>
                  </div>
                  <footer className="flex items-center justify-between pt-gutter-sm border-t border-outline">
                    <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">{res.durationLabel}</span>
                    <div className="flex items-center gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => toggleBookmark(res.id)}
                        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark resource'}
                        className={isBookmarked ? 'text-primary hover:opacity-80' : 'text-on-surface-muted hover:text-primary'}
                      >
                        <span
                          className="material-symbols-outlined text-title-md"
                          style={isBookmarked ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        >
                          bookmark
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveResource(res)}
                        className="inline-flex items-center gap-gutter-xs font-label text-label-md text-secondary hover:underline"
                      >
                        Open <span className="material-symbols-outlined text-body-md" aria-hidden="true">arrow_outward</span>
                      </button>
                    </div>
                  </footer>
                </article>
              );
            })}
          </section>
        )}
      </main>

      {/* Resource Study Modal */}
      {activeResource && (
        <div
          className="fixed inset-0 z-50 bg-surface/80 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resource-modal-title"
        >
          <div className="bg-surface-card border border-outline rounded-md max-w-xl w-full p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-gutter-md border-b border-outline pb-gutter-sm">
              <div>
                <span className="font-mono text-mono-sm text-secondary">
                  {activeResource.category} · {activeResource.format} · {activeResource.phaseTag}
                </span>
                <h2 id="resource-modal-title" className="font-headline text-headline-sm text-on-surface mt-1">
                  {activeResource.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveResource(null)}
                aria-label="Close resource"
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated"
              >
                <span className="material-symbols-outlined text-title-md">close</span>
              </button>
            </div>

            <p className="font-body text-body-md text-on-surface-muted">{activeResource.studyOutline}</p>

            <div className="bg-surface-secondary border border-outline rounded p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-primary">Key Engineering Takeaways</span>
              <ul className="list-disc pl-gutter-md flex flex-col gap-gutter-xs font-body text-body-sm text-on-surface-muted">
                {activeResource.keyTakeaways.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline">
              <button
                type="button"
                onClick={() => toggleBookmark(activeResource.id)}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-elevated border border-outline font-label text-label-md text-on-surface"
              >
                <span className="material-symbols-outlined text-title-md text-primary">bookmark</span>
                <span>{savedResourceIds.includes(activeResource.id) ? 'Saved' : 'Save Resource'}</span>
              </button>
              <a
                href={activeResource.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90"
              >
                <span>Open Official Reference</span>
                <span className="material-symbols-outlined text-body-md">open_in_new</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}

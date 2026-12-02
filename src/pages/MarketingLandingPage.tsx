import { BrandLogo } from '../components/BrandLogo';
import { useAppState } from '../context/AppStateContext';

export function MarketingLandingPage() {
const { navigate, isAuthenticated, authLoading } = useAppState();

const handleProtectedNavigation = (
  destination:
    | 'dashboard'
    | 'interview-setup'
    | 'resume-upload'
    | 'career-roadmap'
    | 'preparation-hub'
) => {
  if (authLoading) return;

  if (!isAuthenticated) {
    sessionStorage.setItem('preppilot_auth_redirect', destination);
    navigate('auth');
    return;
  }

  navigate(destination);
};

const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Top Site Navigation */}
      <header className="sticky top-0 z-20 bg-surface-secondary border-b border-outline">
        <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="flex items-center gap-gutter-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded whitespace-nowrap shrink-0"
          >
            <BrandLogo size={32} />
            <span className="font-headline text-headline-sm text-on-surface">PrepPilot AI</span>
          </button>

          <nav className="hidden md:flex items-center gap-gutter-lg" aria-label="Primary">
            <button
              type="button"
              onClick={() => scrollToSection('modules')}
              className="font-label text-label-lg text-on-surface-muted hover:text-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Modules
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('workflow')}
              className="font-label text-label-lg text-on-surface-muted hover:text-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Workflow
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('architecture')}
              className="font-label text-label-lg text-on-surface-muted hover:text-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Evaluation Engine
            </button>
          </nav>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="px-gutter-md py-gutter-sm rounded bg-surface-elevated text-on-surface-elevated border border-outline font-label text-label-lg hover:bg-surface-card transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleProtectedNavigation('dashboard')}
              className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap shrink-0"
            >
              Open Workspace
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-gutter-lg py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
            <div className="inline-flex items-center gap-gutter-xs self-start px-gutter-sm py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container font-mono text-mono-sm">
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">auto_awesome</span>
              <span>AI-Powered Career Engineering</span>
            </div>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
              Prepare Smarter. Perform Better. Get Hired.
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted max-w-prose text-pretty">
              A unified workspace for Computer Science students and software engineers to run AI mock interviews, audit resumes against ATS criteria, and follow structured technical roadmaps.
            </p>
            <div className="flex flex-wrap items-center gap-gutter-md">
              <button
                type="button"
                onClick={() => handleProtectedNavigation('interview-setup')}
                className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">play_arrow</span>
                <span>Start Mock Interview</span>
              </button>
              <button
                type="button"
                onClick={() => handleProtectedNavigation('resume-upload')}
                className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-surface-elevated text-on-surface-elevated border border-outline font-label text-label-lg hover:bg-surface-card transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                <span>Analyze Resume</span>
              </button>
            </div>
            <div className="grid grid-cols-3 gap-gutter-md pt-gutter-md border-t border-outline">
              <div>
                <p className="font-mono text-mono-md text-on-surface tabular-nums">6-Axis</p>
                <p className="font-body text-body-sm text-on-surface-muted">Interview Scoring</p>
              </div>
              <div>
                <p className="font-mono text-mono-md text-on-surface tabular-nums">ATS + Role</p>
                <p className="font-body text-body-sm text-on-surface-muted">Resume Keyword Audit</p>
              </div>
              <div>
                <p className="font-mono text-mono-md text-on-surface tabular-nums">7-Phase</p>
                <p className="font-body text-body-sm text-on-surface-muted">Technical Roadmaps</p>
              </div>
            </div>
          </div>

          {/* Product Workspace Preview */}
          <div className="lg:col-span-6 bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-outline gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm min-w-0">
                <span className="material-symbols-outlined text-secondary text-title-md shrink-0" aria-hidden="true">terminal</span>
                <span className="font-mono text-mono-sm text-on-surface truncate">Session #104 — Backend Engineering</span>
              </div>
              
            </div>

            <div className="bg-surface-secondary border border-outline rounded p-gutter-md flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-on-surface-muted">Question 03 / 05 — Distributed Systems</span>
              <p className="font-body text-body-md text-on-surface">
                How would you design an idempotent payment webhook processor that handles out-of-order delivery and transient database failures?
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm">
              <div className="bg-surface-elevated border border-outline rounded p-gutter-md">
                <p className="font-body text-body-sm text-on-surface-muted">Overall Score</p>
                <p className="font-headline text-headline-md text-primary tabular-nums">88 / 100</p>
              </div>
              <div className="bg-surface-elevated border border-outline rounded p-gutter-md">
                <p className="font-body text-body-sm text-on-surface-muted">Technical Depth</p>
                <p className="font-headline text-headline-md text-secondary tabular-nums">91%</p>
              </div>
              <div className="bg-surface-elevated border border-outline rounded p-gutter-md col-span-2 sm:col-span-1">
                <p className="font-body text-body-sm text-on-surface-muted">ATS Readiness</p>
                <p className="font-headline text-headline-md text-on-surface tabular-nums">82%</p>
              </div>
            </div>

            <div className="bg-surface-secondary border border-outline rounded p-gutter-md flex items-start gap-gutter-sm">
              <span className="material-symbols-outlined text-success text-title-md shrink-0" aria-hidden="true">check_circle</span>
              <p className="font-body text-body-sm text-on-surface-muted">
                Strong use of idempotency keys and exponential backoff. Next step: quantify database lock contention under peak webhook bursts.
              </p>
            </div>
          </div>
        </section>

        {/* Core Modules Section */}
        <section id="modules" className="border-t border-outline bg-surface-secondary">
          <div className="max-w-7xl mx-auto px-gutter-lg py-section flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <span className="font-mono text-mono-sm text-secondary">PLATFORM MODULES</span>
              <h2 className="font-headline text-headline-lg text-on-surface">Four interconnected preparation engines</h2>
              <p className="font-body text-body-md text-on-surface-muted">
                Every module shares your target role context so interview feedback, resume keyword gaps, and roadmap milestones stay aligned.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              <button
                type="button"
                onClick={() => handleProtectedNavigation('interview-setup')}
                className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm text-left hover:bg-surface-elevated transition-colors duration-state-change"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">mic</span>
                  <span className="font-mono text-mono-sm text-on-surface-muted">MODULE 01</span>
                </div>
                <h3 className="font-headline text-headline-sm text-on-surface">AI Mock Interview</h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  Configure technical, HR, or behavioral sessions by difficulty and experience level. Receive structured 6-axis scoring and question-by-question critique.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleProtectedNavigation('resume-upload')}
                className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm text-left hover:bg-surface-elevated transition-colors duration-state-change"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="material-symbols-outlined text-secondary text-headline-md" aria-hidden="true">description</span>
                  <span className="font-mono text-mono-sm text-on-surface-muted">MODULE 02</span>
                </div>
                <h3 className="font-headline text-headline-sm text-on-surface">Resume Analyzer</h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  Upload PDF resumes to audit ATS compatibility, detect missing role-specific keywords, and inspect bullet-level impact and formatting feedback.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleProtectedNavigation('career-roadmap')}
                className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm text-left hover:bg-surface-elevated transition-colors duration-state-change"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">route</span>
                  <span className="font-mono text-mono-sm text-on-surface-muted">MODULE 03</span>
                </div>
                <h3 className="font-headline text-headline-sm text-on-surface">Career Roadmap</h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  Follow a phase-by-phase engineering curriculum with estimated durations, required skills, and hands-on capstone project milestones.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleProtectedNavigation('preparation-hub')}
                className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm text-left hover:bg-surface-elevated transition-colors duration-state-change"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="material-symbols-outlined text-secondary text-headline-md" aria-hidden="true">menu_book</span>
                  <span className="font-mono text-mono-sm text-on-surface-muted">MODULE 04</span>
                </div>
                <h3 className="font-headline text-headline-sm text-on-surface">Preparation Hub</h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  Discover curated documentation, system design guides, DSA references, and technical videos mapped directly to your active roadmap phase.
                </p>
              </button>
            </div>
          </div>
        </section>

        {/* Workflow Section */}
        <section id="workflow" className="max-w-7xl mx-auto px-gutter-lg py-section flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <span className="font-mono text-mono-sm text-primary">STRUCTURED WORKFLOW</span>
            <h2 className="font-headline text-headline-lg text-on-surface">From skill gap detection to interview readiness</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            <div className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-md text-secondary">Step 1 — Audit</span>
              <h3 className="font-headline text-title-md text-on-surface">Benchmark your resume</h3>
              <p className="font-body text-body-sm text-on-surface-muted">
                Run an ATS compatibility scan against your target engineering role to surface missing skills and weak project descriptions.
              </p>
            </div>
            <div className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-md text-secondary">Step 2 — Practice</span>
              <h3 className="font-headline text-title-md text-on-surface">Simulate technical interviews</h3>
              <p className="font-body text-body-sm text-on-surface-muted">
                Answer timed, role-calibrated questions in a distraction-free workspace and review detailed AI evaluation reports.
              </p>
            </div>
            <div className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-md text-secondary">Step 3 — Close Gaps</span>
              <h3 className="font-headline text-title-md text-on-surface">Execute your roadmap</h3>
              <p className="font-body text-body-sm text-on-surface-muted">
                Track progress through 7 structured engineering phases and bookmark targeted resources from the Preparation Hub.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="architecture" className="border-t border-outline bg-surface-secondary">
        <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <BrandLogo size={24} />
            <span className="font-body text-body-sm text-on-surface-muted">
              PrepPilot AI — Computer Science Engineering Career Platform
            </span>
          </div>
          <div className="flex items-center gap-gutter-lg">
            <button
              type="button"
              onClick={() => handleProtectedNavigation('dashboard')}
              className="font-label text-label-md text-on-surface-muted hover:text-on-surface"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => handleProtectedNavigation('career-roadmap')}
              className="font-label text-label-md text-on-surface-muted hover:text-on-surface"
            >
              Roadmap
            </button>
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="font-label text-label-md text-on-surface-muted hover:text-on-surface"
            >
              Sign In
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { useAppState } from '../context/AppStateContext';
import type { RoadmapPhase, RoadmapLevel} from '../types';
import {
  createRoadmap,
  getRoadmaps,
  updateRoadmap,
  setActiveRoadmap,
  deleteRoadmap,
} from '../lib/roadmaps';

export function CareerRoadmapPage() {
const {
  navigate,
  roadmapPhases,
    setRoadmapPhases,

  toggleRoadmapPhaseStatus,
  overallRoadmapPct,
  user,
  authLoading,
  isAuthenticated,
  setRoadmapTitle,
} = useAppState();
const [expandedIds, setExpandedIds] = useState<string[]>(['p4']);

  const [generatedRoadmap, setGeneratedRoadmap] = useState<{
  title: string;
  description: string;
  config: {
    topic: string;
    currentLevel: RoadmapLevel;
    durationWeeks: number;
    dailyHours: number;
    additionalContext: string;
  };
  phases: RoadmapPhase[];
} | null>(null);

const [savedRoadmapId, setSavedRoadmapId] = useState<string | null>(null);
const [savedRoadmaps, setSavedRoadmaps] = useState<
  Awaited<ReturnType<typeof getRoadmaps>>
>([]);
const [topic, setTopic] = useState('');
const [currentLevel, setCurrentLevel] = useState<RoadmapLevel>('Beginner');
const [durationWeeks, setDurationWeeks] = useState(8);
const [dailyHours, setDailyHours] = useState(2);
const [additionalContext, setAdditionalContext] = useState('');

const [isGenerating, setIsGenerating] = useState(false);
const [generationError, setGenerationError] = useState('');
useEffect(() => {
  if (authLoading || !isAuthenticated) return;

  let isMounted = true;

  const loadActiveRoadmap = async () => {
    try {
const roadmaps = await getRoadmaps();

if (!isMounted) return;

setSavedRoadmaps(roadmaps);

const activeRoadmap = roadmaps.find(
  (roadmap) => roadmap.isActive
);

if (!activeRoadmap) {
  setSavedRoadmapId(null);
  setGeneratedRoadmap(null);
  setRoadmapPhases([]);
  setRoadmapTitle('');
  return;
}

      setSavedRoadmapId(activeRoadmap.id);
      setRoadmapTitle(activeRoadmap.title);
      setRoadmapPhases(activeRoadmap.phases);

      setGeneratedRoadmap({
        title: activeRoadmap.title,
        description: activeRoadmap.description,
        config: {
          topic: activeRoadmap.config.topic,
          currentLevel: activeRoadmap.config.currentLevel,
          durationWeeks: activeRoadmap.config.durationWeeks,
          dailyHours: activeRoadmap.config.dailyHours,
          additionalContext:
            activeRoadmap.config.additionalContext ?? '',
        },
        phases: activeRoadmap.phases,
      });

      setExpandedIds(
        activeRoadmap.phases.length > 0
          ? [activeRoadmap.phases[0].id]
          : []
      );
    } catch (error) {
      console.error('Failed to load saved roadmap:', error);
    }
  };

  void loadActiveRoadmap();

  return () => {
    isMounted = false;
  };
}, [authLoading, isAuthenticated]);
  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

const handleGenerateRoadmap = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  if (!topic.trim()) {
    setGenerationError('Please enter a skill or topic.');
    return;
  }

  try {
    setIsGenerating(true);
    setGenerationError('');

    const response = await fetch('/api/roadmap/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        topic,
        currentLevel,
        durationWeeks,
        dailyHours,
        additionalContext,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to generate roadmap.');
    }

// Show the generated roadmap immediately
setGeneratedRoadmap(data);
setRoadmapTitle(data.title);
setRoadmapPhases(data.phases);

setExpandedIds(
  data.phases.length > 0 ? [data.phases[0].id] : []
);

// Save roadmap to Supabase and activate it
const savedRoadmap = await createRoadmap({
  title: data.title,
  description: data.description,
  config: {
    topic,
    currentLevel,
    durationWeeks,
    dailyHours,
    additionalContext,
  },
  phases: data.phases,
});

setSavedRoadmapId(savedRoadmap.id);
const updatedRoadmaps = await getRoadmaps();
setSavedRoadmaps(updatedRoadmaps);
// Clear form after successful generation and database save
setTopic('');
setCurrentLevel('Beginner');
setDurationWeeks(8);
setDailyHours(2);
setAdditionalContext('');
  } catch (error) {
  console.error('Roadmap generation/save error:', error);

  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
        ? String(error.message)
        : JSON.stringify(error);

  setGenerationError(message || 'Something went wrong.');
} finally {
  setIsGenerating(false);
}
};


const toggleTopicCompletion = async (
  phaseId: string,
  topicId: string
) => {
  if (!generatedRoadmap || !savedRoadmapId) return;

  const updatedPhases = generatedRoadmap.phases.map((phase) => {
    if (phase.id !== phaseId) return phase;

    const updatedTopics = phase.topics.map((topic) =>
      topic.id === topicId
        ? { ...topic, completed: !topic.completed }
        : topic
    );

    const completedCount = updatedTopics.filter(
      (topic) => topic.completed
    ).length;

    const progressPct = updatedTopics.length
      ? Math.round((completedCount / updatedTopics.length) * 100)
      : 0;

    const status =
      progressPct === 100
        ? 'completed' as const
        : progressPct > 0
          ? 'in_progress' as const
          : 'upcoming' as const;

    return {
      ...phase,
      topics: updatedTopics,
      progressPct,
      status,
    };
  });

  // Update UI immediately
  setGeneratedRoadmap((prev) =>
    prev ? { ...prev, phases: updatedPhases } : prev
  );
  setRoadmapPhases(updatedPhases);

  try {
    // Save updated progress to Supabase
    await updateRoadmap(savedRoadmapId, updatedPhases);
    setGenerationError('');
  } catch (error) {
    console.error('Failed to save roadmap progress:', error);
    setGenerationError('Progress could not be saved. Please try again.');
  }
};

const handlePhaseStatusChange = async (phaseId: string) => {
  // Keep existing default roadmap functionality
  if (!generatedRoadmap || !savedRoadmapId) {
    toggleRoadmapPhaseStatus(phaseId);
    return;
  }

  const previousPhases = generatedRoadmap.phases;

  const updatedPhases = previousPhases.map((phase) => {
    if (phase.id !== phaseId) {
      // Only one phase should be in progress at a time
      return phase.status === 'in_progress'
        ? { ...phase, status: 'upcoming' as const }
        : phase;
    }

    if (phase.status === 'in_progress') {
      // Mark phase completed
      return {
        ...phase,
        status: 'completed' as const,
        progressPct: 100,
        topics: phase.topics.map((topic) => ({
          ...topic,
          completed: true,
        })),
      };
    }

    // Start phase or reopen completed phase
    return {
      ...phase,
      status: 'in_progress' as const,
    };
  });

  // Update UI immediately
  setGeneratedRoadmap({
    ...generatedRoadmap,
    phases: updatedPhases,
  });
  setRoadmapPhases(updatedPhases);

  try {
    await updateRoadmap(savedRoadmapId, updatedPhases);
    setGenerationError('');
  } catch (error) {
    console.error('Failed to update phase status:', error);

    // Restore previous UI state if saving fails
    setGeneratedRoadmap({
      ...generatedRoadmap,
      phases: previousPhases,
    });
    setRoadmapPhases(previousPhases);

    setGenerationError('Phase status could not be saved. Please try again.');
  }
};

const handleSwitchRoadmap = async (roadmapId: string) => {
  try {
    setGenerationError('');

    await setActiveRoadmap(roadmapId);

    // Refresh saved roadmaps
    const roadmaps = await getRoadmaps();
    setSavedRoadmaps(roadmaps);

    const activeRoadmap = roadmaps.find(
      (roadmap) => roadmap.isActive
    );

    if (!activeRoadmap) {
      throw new Error('Active roadmap not found.');
    }

    setSavedRoadmapId(activeRoadmap.id);
    setRoadmapTitle(activeRoadmap.title);
    setRoadmapPhases(activeRoadmap.phases);

    setGeneratedRoadmap({
      title: activeRoadmap.title,
      description: activeRoadmap.description,
      config: {
        topic: activeRoadmap.config.topic,
        currentLevel: activeRoadmap.config.currentLevel,
        durationWeeks: activeRoadmap.config.durationWeeks,
        dailyHours: activeRoadmap.config.dailyHours,
        additionalContext:
          activeRoadmap.config.additionalContext ?? '',
      },
      phases: activeRoadmap.phases,
    });

    setExpandedIds(
      activeRoadmap.phases.length > 0
        ? [activeRoadmap.phases[0].id]
        : []
    );
  } catch (error) {
    console.error('Failed to switch roadmap:', error);
    setGenerationError(
      error instanceof Error
        ? error.message
        : 'Could not switch roadmap.'
    );
  }
};

const handleDeleteRoadmap = async (roadmapId: string) => {
  const confirmed = window.confirm(
    'Are you sure you want to delete this roadmap? This action cannot be undone.'
  );

  if (!confirmed) return;

  try {
    setGenerationError('');

    await deleteRoadmap(roadmapId);

    const roadmaps = await getRoadmaps();
    setSavedRoadmaps(roadmaps);

    // If the deleted roadmap was active, clear the current view
    if (savedRoadmapId === roadmapId) {
      setSavedRoadmapId(null);
      setGeneratedRoadmap(null);
      setExpandedIds([]);
      setRoadmapTitle('');
      setRoadmapPhases([]);
    }
  } catch (error) {
    console.error('Failed to delete roadmap:', error);

    setGenerationError(
      error instanceof Error
        ? error.message
        : 'Could not delete roadmap.'
    );
  }
};

const displayPhases = generatedRoadmap?.phases ?? roadmapPhases;

const displayTitle = generatedRoadmap?.title ?? 'Full Stack Developer Roadmap';

const displayDuration = generatedRoadmap
  ? `${generatedRoadmap.config.durationWeeks} Weeks`
  : '16 Weeks';

const displayLevel = generatedRoadmap?.config.currentLevel ?? user.skillLevel;

const totalTopics = displayPhases.reduce(
  (total, phase) => total + phase.topics.length,
  0
);

const completedTopics = displayPhases.reduce(
  (total, phase) =>
    total + phase.topics.filter((topic) => topic.completed).length,
  0
);

const displayProgress = totalTopics
  ? Math.round((completedTopics / totalTopics) * 100)
  : 0;

const currentPhase =
  displayPhases.find((p) => p.status === 'in_progress') ??
  displayPhases.find((p) => p.status === 'upcoming') ??
  displayPhases[displayPhases.length - 1];

  return (
    <WorkspaceShell activeNav="career-roadmap" breadcrumbs={[{ label: 'Career Roadmap' }]}>
      <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-6xl w-full mx-auto flex flex-col gap-gutter-lg">
        
{/* Saved Roadmaps Library */}
<section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
  <div>
    <h2 className="font-headline text-headline-md text-on-surface">
      My Saved Roadmaps
    </h2>
    <p className="font-body text-body-sm text-on-surface-muted mt-1">
      Manage your personalized learning plans.
    </p>
  </div>

  {savedRoadmaps.length > 0 ? (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
      {savedRoadmaps.map((roadmap) => (
        <article
          key={roadmap.id}
          className="border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-label text-label-md text-on-surface">
              {roadmap.title}
            </h3>

            {roadmap.isActive && (
              <span className="text-xs px-2 py-1 rounded-full bg-primary-container text-on-primary-container">
                Active
              </span>
            )}
          </div>

          <p className="font-body text-body-sm text-on-surface-muted">
            {roadmap.config.topic} · {roadmap.config.durationWeeks} Weeks
          </p>

          <p className="font-body text-body-sm text-on-surface-muted">
            {roadmap.config.currentLevel}
          </p>

          <p className="font-mono text-mono-sm text-on-surface-muted">
            {roadmap.phases.reduce(
              (total, phase) =>
                total + phase.topics.filter((topic) => topic.completed).length,
              0
            )} / {roadmap.phases.reduce(
              (total, phase) => total + phase.topics.length,
              0
            )} topics completed
          </p>
          {!roadmap.isActive && (
  <button
    type="button"
    onClick={() => handleSwitchRoadmap(roadmap.id)}
    className="mt-2 px-gutter-md py-gutter-sm rounded-md bg-primary text-on-primary font-label text-label-sm hover:opacity-90"
  >
    Switch to this Roadmap
  </button>
)}
<button
  type="button"
  onClick={() => handleDeleteRoadmap(roadmap.id)}
  className="mt-2 px-gutter-md py-gutter-sm rounded-md border border-error text-error font-label text-label-sm hover:bg-error-container"
>
  Delete Roadmap
</button>
        </article>
      ))}
    </div>
  ) : (
    <p className="font-body text-body-sm text-on-surface-muted">
      No saved roadmaps yet. Generate your first roadmap below.
    </p>
  )}
</section>
{/* Roadmap Generator Form */}
<section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
  <div>
    <span className="font-mono text-mono-sm text-primary">
      AI POWERED LEARNING
    </span>
    <h2 className="font-headline text-headline-md text-on-surface">
      Generate Your Personalized Roadmap
    </h2>
    <p className="font-body text-body-sm text-on-surface-muted mt-1">
      Tell us what you want to learn. AI will create a structured learning plan for you.
    </p>
  </div>

  <form onSubmit={handleGenerateRoadmap} className="flex flex-col gap-gutter-md">
    <div>
      <label htmlFor="roadmap-topic" className="font-label text-label-md text-on-surface">
        What do you want to learn?
      </label>
      <input
        id="roadmap-topic"
        type="text"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        placeholder="e.g. React Development, Data Structures, Python"
        required
        className="w-full mt-1 p-gutter-md rounded-md border border-outline bg-surface text-on-surface"
      />
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
      <div>
        <label htmlFor="roadmap-level" className="font-label text-label-md text-on-surface">
          Current Skill Level
        </label>
        <select
          id="roadmap-level"
          value={currentLevel}
          onChange={(e) => setCurrentLevel(e.target.value as RoadmapLevel)}
          className="w-full mt-1 p-gutter-md rounded-md border border-outline bg-surface text-on-surface"
        >
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      <div>
        <label htmlFor="roadmap-duration" className="font-label text-label-md text-on-surface">
          Duration (Weeks)
        </label>
        <input
          id="roadmap-duration"
          type="number"
          min="1"
          max="52"
          value={durationWeeks}
          onChange={(e) => setDurationWeeks(Number(e.target.value))}
          required
          className="w-full mt-1 p-gutter-md rounded-md border border-outline bg-surface text-on-surface"
        />
      </div>

      <div>
        <label htmlFor="roadmap-hours" className="font-label text-label-md text-on-surface">
          Daily Study Hours
        </label>
        <input
          id="roadmap-hours"
          type="number"
          min="1"
          max="12"
          value={dailyHours}
          onChange={(e) => setDailyHours(Number(e.target.value))}
          required
          className="w-full mt-1 p-gutter-md rounded-md border border-outline bg-surface text-on-surface"
        />
      </div>
    </div>

    <div>
      <label htmlFor="roadmap-context" className="font-label text-label-md text-on-surface">
        Additional Context (Optional)
      </label>
      <textarea
        id="roadmap-context"
        value={additionalContext}
        onChange={(e) => setAdditionalContext(e.target.value)}
        placeholder="Tell AI about your existing knowledge or learning goals..."
        rows={3}
        className="w-full mt-1 p-gutter-md rounded-md border border-outline bg-surface text-on-surface"
      />
    </div>

    {generationError && (
      <p role="alert" className="text-sm text-error">
        {generationError}
      </p>
    )}

    <button
      type="submit"
      disabled={isGenerating}
      className="w-full sm:w-fit px-gutter-lg py-gutter-md rounded-md bg-primary text-on-primary font-label hover:opacity-90 disabled:opacity-50 transition-opacity"
    >
      {isGenerating ? 'Generating Roadmap...' : 'Generate Roadmap →'}
    </button>
  </form>
</section>

        
        {/* Roadmap Overview Header */}
        <section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <span className="font-mono text-mono-sm text-secondary">PERSONALIZED CURRICULUM</span>
              <h1 className="font-headline text-headline-lg text-on-surface">{displayTitle}</h1>
            </div>
            <span className="self-start sm:self-auto px-gutter-md py-gutter-xs rounded-full bg-primary-container text-on-primary-container font-mono text-mono-sm tabular-nums">
              {generatedRoadmap ? displayProgress : overallRoadmapPct}% Completed
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md pt-gutter-sm border-t border-outline">
            <div>
              <p className="font-body text-body-sm text-on-surface-muted">Target Role</p>
              <p className="font-headline text-title-md text-on-surface">{generatedRoadmap?.config.topic ?? 'Full Stack Engineer'}</p>
            </div>
            <div>
              <p className="font-body text-body-sm text-on-surface-muted">Current Skill Level</p>
              <p className="font-headline text-title-md text-on-surface">{displayLevel}</p>
            </div>
            <div>
              <p className="font-body text-body-sm text-on-surface-muted">Estimated Duration</p>
              <p className="font-mono text-mono-md text-on-surface tabular-nums">{displayDuration}</p>
            </div>
            <div>
              <p className="font-body text-body-sm text-on-surface-muted">Current Phase</p>
              <p className="font-mono text-mono-md text-primary">
                {currentPhase
  ? `${currentPhase.number} · ${currentPhase.title.split(' ')[0]}`
  : 'Not started'}
              </p>
            </div>
          </div>
        </section>

        {/* Vertical Timeline Phases 01-07 */}
        <section aria-label="Roadmap Phases" className="flex flex-col gap-gutter-md">
          {displayPhases.map((phase) => {
            const isExpanded = expandedIds.includes(phase.id);
            const isActive = phase.status === 'in_progress';
            const isCompleted = phase.status === 'completed';

            return (
              <article
                key={phase.id}
                className={`bg-surface-card border rounded-md ${
                  isActive ? 'border-primary' : 'border-outline'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleExpand(phase.id)}
                  aria-expanded={isExpanded}
                  className={`w-full p-gutter-lg flex items-center justify-between gap-gutter-md text-left hover:bg-surface-elevated transition-colors duration-state-change ${
                    isExpanded ? 'rounded-t-md' : 'rounded-md'
                  }`}
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <span
                      className={`material-symbols-outlined text-headline-sm shrink-0 ${
                        isCompleted ? 'text-success' : isActive ? 'text-primary' : 'text-on-surface-muted'
                      }`}
                      aria-hidden="true"
                    >
                      {isCompleted ? 'check_circle' : isActive ? 'pending' : 'radio_button_unchecked'}
                    </span>
                    <div className="min-w-0">
                      <span
                        className={`font-mono text-mono-sm ${
                          isActive ? 'text-primary' : 'text-on-surface-muted'
                        }`}
                      >
                        {phase.number} · {phase.duration}
                        {isActive ? ' · Current' : ''}
                      </span>
                      <h2 className="font-headline text-title-md text-on-surface truncate">{phase.title}</h2>
                    </div>
                  </div>
                  <div className="flex items-center gap-gutter-sm shrink-0">
                    <span
                      className={`px-gutter-sm py-gutter-xs rounded-full font-mono text-mono-sm whitespace-nowrap ${
                        isCompleted
                          ? 'bg-success-container text-on-success-container'
                          : isActive
                            ? 'bg-warning-container text-on-warning-container tabular-nums'
                            : 'bg-surface-elevated text-on-surface-muted'
                      }`}
                    >
                      {isCompleted
                        ? 'Completed'
                        : isActive
                          ? `In Progress · ${phase.progressPct}%`
                          : 'Upcoming'}
                    </span>
                    <span className="material-symbols-outlined text-on-surface-muted" aria-hidden="true">
                      {isExpanded ? 'expand_less' : 'expand_more'}
                    </span>
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-gutter-lg pb-gutter-lg pt-gutter-md border-t border-outline flex flex-col gap-gutter-md">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                  
<div>
  <h3 className="font-label text-label-md text-on-surface mb-gutter-xs">
    {isActive ? 'Learning Topics' : 'Topics'}
  </h3>

  <ul className="font-body text-body-sm text-on-surface-muted flex flex-col gap-gutter-sm">
    {phase.topics.map((topic) => (
      <li key={topic.id} className="flex items-start gap-2">
        <input
          type="checkbox"
          checked={topic.completed}
          disabled={!savedRoadmapId}
          onChange={() => toggleTopicCompletion(phase.id, topic.id)}
          className="mt-1 accent-lime-500 cursor-pointer"
          aria-label={`Mark ${topic.title} as completed`}
        />

        <span className={topic.completed ? 'line-through opacity-60' : ''}>
          {topic.title}
        </span>
      </li>
    ))}
  </ul>
</div>


                      <div>
                        <h3 className="font-label text-label-md text-on-surface mb-gutter-xs">
                          {isActive ? 'Skills to Acquire' : 'Skills'}
                        </h3>
                        {isActive ? (
                          <ul className="font-body text-body-sm text-on-surface-muted flex flex-col gap-gutter-xs list-disc pl-gutter-md">
                            {phase.skills.map((s) => (
                              <li key={s}>{s}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="font-body text-body-sm text-on-surface-muted">{phase.skills.join(', ')}</p>
                        )}
                      </div>

                      <div>
                        <h3 className="font-label text-label-md text-on-surface mb-gutter-xs">
                          {isActive ? 'Recommended Project' : 'Project'}
                        </h3>
                        <p className="font-body text-body-sm text-on-surface-muted mb-gutter-sm">{phase.project}</p>
 
<div className="flex flex-col gap-gutter-md">

  {/* AI Generated Learning Resources */}
  <div>
    <h4 className="font-label text-label-md text-on-surface mb-gutter-sm">
      Learning Resources
    </h4>

    {phase.resources?.length > 0 ? (
      <ul className="flex flex-col gap-gutter-sm">
        {phase.resources.map((resource) => (
          <li
            key={resource.id}
            className="flex flex-col gap-1"
          >
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs uppercase font-mono text-primary">
                {resource.type}
              </span>

              {resource.url && (
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-label text-label-md text-secondary hover:underline"
                >
                  {resource.title} ↗
                </a>
              )}
            </div>

            <p className="font-body text-body-sm text-on-surface-muted">
              {resource.description}
            </p>
          </li>
        ))}
      </ul>
    ) : (
      <p className="font-body text-body-sm text-on-surface-muted">
        No learning resources available for this phase.
      </p>
    )}
  </div>

  <div className="flex flex-wrap items-center gap-gutter-md">
    <button
      type="button"
      onClick={() =>
        navigate('preparation-hub', {
          hubCategory: phase.resourceCategory,
        })
      }
      className="font-label text-label-md text-secondary hover:underline"
    >
      Explore Preparation Hub →
    </button>

    <button
      type="button"
      onClick={() => handlePhaseStatusChange(phase.id)}
      className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded bg-surface-elevated border border-outline text-on-surface hover:border-primary"
    >
      {isCompleted
        ? 'Mark In Progress'
        : isActive
          ? 'Mark Completed'
          : 'Start Phase'}
    </button>
  </div>
</div>

                       </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      </main>
    </WorkspaceShell>
  );
}

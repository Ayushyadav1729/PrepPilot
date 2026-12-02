export type ScreenRoute =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'interview-setup'
  | 'interview-active'
  | 'interview-report'
  | 'interview-history'
  | 'resume-upload'
  | 'resume-report'
  | 'career-roadmap'
  | 'preparation-hub';

export type InterviewCategory = 'Technical' | 'HR' | 'Behavioral';
export type InterviewDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type InterviewMode = 'Written' | 'Voice';

export interface UserProfile {
  name: string;
  email: string;
  initials: string;
  targetRole: string;
  skillLevel: string;
  university: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
  targetRoute: ScreenRoute;
}

export interface InterviewConfig {
  role: string;
  category: InterviewCategory;
  difficulty: InterviewDifficulty;
  experienceLevel: string;
  questionCount: 3 | 5 | 8;
  mode: InterviewMode;
}

export interface InterviewQuestion {
  id: string;
  shortLabel: string;
  topic: string;
  prompt: string;
  guidance: string;
  rubricFocus: string;
  weight: number;
}

export interface ActiveInterviewSession {
  sessionId: string;
  config: InterviewConfig;
  questions: InterviewQuestion[];
  answers: Record<string, string>;
  submittedIds: string[];
  currentIndex: number;
  elapsedSeconds: number;
}

export interface CompetencyScores {
  correctness: number;
  relevance: number;
  clarity: number;
  communication: number;
  technicalDepth: number;
  problemSolving: number;
}

export interface QuestionBreakdownItem {
  code: string;
  topic: string;
  feedback: string;
  score: number;
}

export interface InterviewReport {
  id: string;
  sessionId: string;
  role: string;
  category: InterviewCategory;
  difficulty: InterviewDifficulty;
  date: string;
  duration: string;
  overallScore: number;
  passed: boolean;
  percentileRank: string;
  summaryCritique: string;
  competencies: CompetencyScores;
  strengths: string[];
  improvements: string[];
  nextSteps: string[];
  questionBreakdown: QuestionBreakdownItem[];
}

export interface ResumeSuggestion {
  label: string;
  before?: string;
  after?: string;
  advice: string;
}

export interface ResumeFormattingCheck {
  status: 'pass' | 'warn';
  message: string;
}

export interface ResumeReport {
  fileName: string;
  fileSizeLabel: string;
  targetRole: string;
  analyzedAt: string;
  atsScore: number;
  summary: string;
  keywordMatchPct: number;
  keywordsMatchedCount: number;
  keywordsTotalCount: number;
  impactMetricsPct: number;
  formattingPct: number;
  actionVerbsPct: number;
  weakBulletsCount: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: ResumeSuggestion[];
  formattingAudit: ResumeFormattingCheck[];
}

export type RoadmapPhaseStatus = 'completed' | 'in_progress' | 'upcoming';

export interface RoadmapPhase {
  id: string;
  number: string;
  title: string;
  duration: string;
  status: RoadmapPhaseStatus;
  progressPct: number;
  topics: RoadmapTopic[];
  skills: string[];
  project: string;
  projectDescription: string;
  resourceCategory: string;
  resources:RoadmapResource[]
}

export interface PreparationResource {
  id: string;
  category: string;
  format: 'DOCUMENTATION' | 'PDF' | 'WEBSITE' | 'YOUTUBE';
  title: string;
  description: string;
  durationLabel: string;
  phaseTag: string;
  keyTakeaways: string[];
  studyOutline: string;
  externalUrl: string;
}

export interface WeeklyActivityPoint {
  day: string;
  hours: number;
  type: 'interview' | 'study';
}



export type RoadmapLevel =
    | 'Beginner'
    | 'Intermediate'
    | 'Advanced';

export interface RoadmapConfig {
  topic: string;
  currentLevel: RoadmapLevel;
  durationWeeks: number;
  dailyHours: number;
  additionalContext?: string;
}

export interface RoadmapTopic {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

export interface RoadmapResource {
  id: string;
  title: string;
  type: 'documentation' | 'website' | 'video' | 'article';
  url?: string;
  description: string;
}

export interface Roadmap {
  id: string;
  userId: string;
  title: string;
  description: string;
  config: RoadmapConfig;
  phases: RoadmapPhase[];
  createdAt: string;
  updatedAt: string;
}

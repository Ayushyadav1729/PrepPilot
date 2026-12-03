import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import {
  DEFAULT_ACTIVE_INTERVIEW,
  INITIAL_INTERVIEW_REPORTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_RESOURCES,
  INITIAL_RESUME_REPORT,
  INITIAL_ROADMAP_PHASES,
  INITIAL_USER,
} from '../data/seedData';
import type {
  ActiveInterviewSession,
  InterviewConfig,
  InterviewReport,
  NotificationItem,
  PreparationResource,
  ResumeReport,
  RoadmapPhase,
  ScreenRoute,
  UserProfile,
} from '../types';
import { supabase } from '../lib/supabase';

const STORAGE_KEY_PREFIX = 'preppilot_ai_state_v1';

interface PersistedState {
  user: UserProfile;
  interviewHistory: InterviewReport[];
  resumeReport: ResumeReport;
  resumeHistory: ResumeReport[];
  roadmapPhases: RoadmapPhase[];
  savedResourceIds: string[];
  notifications: NotificationItem[];
  roadmapTitle: string;
}

function storageKeyForUser(userId: string) {
  return `${STORAGE_KEY_PREFIX}:${userId}`;
}

function defaultPersistedState(): PersistedState {
  return {
    user: INITIAL_USER,
    interviewHistory: [],
    resumeReport: {} as ResumeReport,
    resumeHistory: [],
    roadmapPhases: [],
    savedResourceIds: [],
    notifications: [],
    roadmapTitle: '',
  };
}

function loadPersistedState(userId?: string): PersistedState {
  const fallback = defaultPersistedState();
  if (!userId) return fallback;
  try {
    const raw = localStorage.getItem(storageKeyForUser(userId));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        user: parsed.user ?? fallback.user,
        interviewHistory: (parsed.interviewHistory ?? fallback.interviewHistory)
  .filter((report) => !['pp-100', 'pp-101', 'pp-102', 'pp-103', 'pp-104'].includes(report.id)),
        resumeReport:
  parsed.resumeReport?.fileName === 'Alex_Chen_SWE_2026.pdf'
    ? fallback.resumeReport
    : parsed.resumeReport ?? fallback.resumeReport,
resumeHistory: (
  parsed.resumeHistory ?? (parsed.resumeReport ? [parsed.resumeReport] : [])
).filter(
  (report) => report.fileName !== 'Alex_Chen_SWE_2026.pdf'
),
        roadmapPhases: parsed.roadmapPhases ?? fallback.roadmapPhases,
        savedResourceIds: parsed.savedResourceIds ?? [],
        notifications: parsed.notifications ?? fallback.notifications,
        roadmapTitle: parsed.roadmapTitle ?? fallback.roadmapTitle,
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return fallback;
}

function initialsForName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.length >= 2
    ? `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase()
    : (parts[0]?.slice(0, 2) || 'PP').toUpperCase();
}

function profileForAuthUser(authUser: User, savedProfile: UserProfile): UserProfile {
  const metadataName = typeof authUser.user_metadata.full_name === 'string' ? authUser.user_metadata.full_name.trim() : '';
  const name = metadataName || savedProfile.name || authUser.email?.split('@')[0] || 'PrepPilot User';
  return {
    ...savedProfile,
    name,
    email: authUser.email ?? savedProfile.email,
    initials: initialsForName(name),
  };
}

function parseHashRoute(): ScreenRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  const valid: ScreenRoute[] = [
    'landing',
    'auth',
    'dashboard',
    'interview-setup',
    'interview-active',
    'interview-report',
    'interview-history',
    'resume-upload',
    'resume-report',
    'career-roadmap',
    'preparation-hub',
  ];
  if (valid.includes(hash as ScreenRoute)) {
    return hash as ScreenRoute;
  }
  return 'landing';
}

interface AppStateContextValue {
  route: ScreenRoute;
  navigate: (nextRoute: ScreenRoute, options?: { hubCategory?: string; hubSavedOnly?: boolean; reportId?: string }) => void;
  user: UserProfile;
  updateProfile: (patch: Partial<UserProfile>) => void;
  session: Session | null;
  authUser: User | null;
  isAuthenticated: boolean;
  authLoading: boolean;
  isPasswordRecovery: boolean;
  signOutUser: () => Promise<void>;
  resetWorkspaceData: () => void;
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  interviewConfig: InterviewConfig;
  setInterviewConfig: React.Dispatch<React.SetStateAction<InterviewConfig>>;
  activeInterview: ActiveInterviewSession;
  setActiveInterview: React.Dispatch<React.SetStateAction<ActiveInterviewSession>>;
  interviewHistory: InterviewReport[];
  selectedReport: InterviewReport;
  setSelectedReportId: (id: string) => void;
  addInterviewReport: (report: InterviewReport) => void;
  resumeReport: ResumeReport;
  resumeHistory: ResumeReport[];
  selectedResumeReport: ResumeReport;
setSelectedResumeReport: (report: ResumeReport) => void;
  setResumeReport: (report: ResumeReport) => void;
  roadmapPhases: RoadmapPhase[];
  setRoadmapPhases: React.Dispatch<React.SetStateAction<RoadmapPhase[]>>;
  toggleRoadmapPhaseStatus: (phaseId: string) => void;
  overallRoadmapPct: number;
  resources: PreparationResource[];
  savedResourceIds: string[];
  toggleBookmark: (resourceId: string) => void;
  hubCategoryFilter: string;
  setHubCategoryFilter: (cat: string) => void;
  hubSavedOnly: boolean;
  setHubSavedOnly: (val: boolean) => void;
  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;
  accountModal: 'profile' | 'settings' | null;
  setAccountModal: (m: 'profile' | 'settings' | null) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  roadmapTitle: string;
setRoadmapTitle: React.Dispatch<React.SetStateAction<string>>;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => loadPersistedState(), []);

  const [route, setRoute] = useState<ScreenRoute>(() => parseHashRoute());
  const [user, setUser] = useState<UserProfile>(initial.user);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initial.notifications);
  const [interviewConfig, setInterviewConfig] = useState<InterviewConfig>(DEFAULT_ACTIVE_INTERVIEW.config);
  const [activeInterview, setActiveInterview] = useState<ActiveInterviewSession>(DEFAULT_ACTIVE_INTERVIEW);
  const [interviewHistory, setInterviewHistory] = useState<InterviewReport[]>(initial.interviewHistory);
 const [selectedReportId, setSelectedReportId] = useState<string>(
  initial.interviewHistory[0]?.id ?? ''
);
  const [resumeReport, setResumeReportState] = useState<ResumeReport>(initial.resumeReport);
  const [resumeHistory, setResumeHistory] = useState<ResumeReport[]>(initial.resumeHistory);
  const [roadmapPhases, setRoadmapPhases] = useState<RoadmapPhase[]>(initial.roadmapPhases);
  const [savedResourceIds, setSavedResourceIds] = useState<string[]>(initial.savedResourceIds);
  const [hubCategoryFilter, setHubCategoryFilter] = useState<string>('All');
  const [hubSavedOnly, setHubSavedOnly] = useState<boolean>(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [accountModal, setAccountModal] = useState<'profile' | 'settings' | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [roadmapTitle, setRoadmapTitle] = useState<string>(initial.roadmapTitle ?? '');
  const [session, setSession] = useState<Session | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const activeUserIdRef = useRef<string | null>(null);
  const [selectedResumeReport, setSelectedResumeReportState] =
  useState<ResumeReport>(initial.resumeReport);


  const restoreUserState = (nextAuthUser: User) => {
    const saved = loadPersistedState(nextAuthUser.id);
    const profile = profileForAuthUser(nextAuthUser, saved.user);
    activeUserIdRef.current = nextAuthUser.id;
    setUser(profile);
    setNotifications(saved.notifications);
    setInterviewHistory(saved.interviewHistory);
    setSelectedReportId(saved.interviewHistory[0]?.id ?? '');
    setResumeReportState(saved.resumeReport);
    setSelectedResumeReportState(saved.resumeReport);
    setResumeHistory(saved.resumeHistory);
    setRoadmapPhases(saved.roadmapPhases);
    setSavedResourceIds(saved.savedResourceIds);
    setRoadmapTitle(saved.roadmapTitle);
  };

  const clearUserState = () => {
    activeUserIdRef.current = null;
    const defaults = defaultPersistedState();
    setUser(defaults.user);
    setNotifications(defaults.notifications);
    setInterviewHistory(defaults.interviewHistory);
    setSelectedReportId(defaults.interviewHistory[0]?.id ?? '');
    setResumeReportState(defaults.resumeReport);
    setSelectedResumeReportState(defaults.resumeReport);
    setResumeHistory(defaults.resumeHistory);
    setRoadmapPhases(defaults.roadmapPhases);
    setSavedResourceIds(defaults.savedResourceIds);
    setRoadmapTitle(defaults.roadmapTitle);
    setAccountModal(null);
  };

  useEffect(() => {
    const applySession = (nextSession: Session | null, passwordRecovery = false) => {
      setSession((current) => (current?.access_token === nextSession?.access_token ? current : nextSession));
      const nextAuthUser = nextSession?.user ?? null;
      setAuthUser((current) => (current?.id === nextAuthUser?.id ? current : nextAuthUser));
      setIsPasswordRecovery(passwordRecovery);

      if (nextAuthUser && activeUserIdRef.current !== nextAuthUser.id) {
        restoreUserState(nextAuthUser);
      }
      if (!nextAuthUser && activeUserIdRef.current) {
        clearUserState();
      }
      setAuthLoading(false);
    };

    void supabase.auth.getSession().then(({ data: { session: nextSession } }) => applySession(nextSession));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      applySession(nextSession, event === 'PASSWORD_RECOVERY');
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        user,
        interviewHistory,
        resumeReport,
        resumeHistory,
        roadmapPhases,
        roadmapTitle,
        savedResourceIds,
        notifications,
      };
      if (authUser?.id && activeUserIdRef.current === authUser.id) {
        localStorage.setItem(storageKeyForUser(authUser.id), JSON.stringify(payload));
      }
    } catch {
      // Ignore storage write errors
    }
  }, [authUser?.id, user, interviewHistory, resumeReport,resumeHistory, roadmapPhases,roadmapTitle, savedResourceIds, notifications]);

  const navigate = (
    nextRoute: ScreenRoute,
    options?: { hubCategory?: string; hubSavedOnly?: boolean; reportId?: string },
  ) => {
    if (options?.hubCategory !== undefined) {
      setHubCategoryFilter(options.hubCategory);
    }
    if (options?.hubSavedOnly !== undefined) {
      setHubSavedOnly(options.hubSavedOnly);
    } else if (nextRoute === 'preparation-hub') {
      setHubSavedOnly(false);
    }
    if (options?.reportId) {
      setSelectedReportId(options.reportId);
    }
    window.location.hash = nextRoute === 'landing' ? '' : `#/${nextRoute}`;
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    setUser((prev) => {
      const nextName = patch.name ?? prev.name;
      return {
        ...prev,
        ...patch,
        initials: initialsForName(nextName),
      };
    });
  };

  const signOutUser = async () => {
    const userId = authUser?.id;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    clearUserState();
    navigate('auth');
  };

  const resetWorkspaceData = () => {
    if (authUser?.id) localStorage.removeItem(storageKeyForUser(authUser.id));
    const defaults = defaultPersistedState();
    setUser(authUser ? profileForAuthUser(authUser, defaults.user) : defaults.user);
    setNotifications(defaults.notifications);
    setInterviewHistory(defaults.interviewHistory);
    setSelectedReportId(defaults.interviewHistory[0]?.id ?? '');
    setResumeReportState(defaults.resumeReport);
    setResumeHistory(defaults.resumeHistory);
setSelectedResumeReportState(defaults.resumeReport);
    setRoadmapPhases(defaults.roadmapPhases);
    setSavedResourceIds(defaults.savedResourceIds);
    setRoadmapTitle(defaults.roadmapTitle);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const addInterviewReport = (report: InterviewReport) => {
    setInterviewHistory((prev) => [report, ...prev]);
    setSelectedReportId(report.id);
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: `Evaluation Ready · ${report.sessionId}`,
        detail: `${report.role} (${report.category}) scored ${report.overallScore} / 100.`,
        time: 'Just now',
        read: false,
        targetRoute: 'interview-report',
      },
      ...prev,
    ]);
  };

  const setResumeReport = (report: ResumeReport) => {
    setResumeReportState(report);
    setSelectedResumeReportState(report);
    setResumeHistory((prev) => [report, ...prev]);
    setNotifications((prev) => [
      {
        id: `n-res-${Date.now()}`,
        title: `Resume Audit Complete`,
        detail: `${report.fileName} scored ${report.atsScore} / 100 ATS for ${report.targetRole}.`,
        time: 'Just now',
        read: false,
        targetRoute: 'resume-report',
      },
      ...prev,
    ]);
  };

  const toggleRoadmapPhaseStatus = (phaseId: string) => {
    setRoadmapPhases((prev) =>
      prev.map((p) => {
        if (p.id !== phaseId) return p;
        if (p.status === 'completed') {
          return { ...p, status: 'in_progress', progressPct: 50 };
        }
        if (p.status === 'in_progress') {
          return { ...p, status: 'completed', progressPct: 100 };
        }
        return { ...p, status: 'in_progress', progressPct: 25 };
      }),
    );
  };

  const overallRoadmapPct = useMemo(() => {
    if (roadmapPhases.length === 0) return 0;
    const sum = roadmapPhases.reduce((acc, p) => acc + p.progressPct, 0);
    return Math.round(sum / roadmapPhases.length);
  }, [roadmapPhases]);

  const toggleBookmark = (resourceId: string) => {
    setSavedResourceIds((prev) =>
      prev.includes(resourceId) ? prev.filter((id) => id !== resourceId) : [...prev, resourceId],
    );
  };

  const selectedReport = useMemo(() => {
    return interviewHistory.find((r) => r.id === selectedReportId) ?? interviewHistory[0];
  }, [interviewHistory, selectedReportId]);

  const value: AppStateContextValue = {
    route,
    navigate,
    user,
    updateProfile,
    session,
    authUser,
    isAuthenticated: Boolean(session && authUser),
    authLoading,
    isPasswordRecovery,
    signOutUser,
    resetWorkspaceData,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    interviewConfig,
    setInterviewConfig,
    activeInterview,
    setActiveInterview,
    interviewHistory,
    selectedReport,
    setSelectedReportId,
    addInterviewReport,
    resumeReport,
    setResumeReport,
    resumeHistory,
    selectedResumeReport,
setSelectedResumeReport: setSelectedResumeReportState,
    
    roadmapPhases,
    setRoadmapPhases,

    toggleRoadmapPhaseStatus,
    overallRoadmapPct,
    resources: INITIAL_RESOURCES,
    savedResourceIds,
    toggleBookmark,
    hubCategoryFilter,
    setHubCategoryFilter,
    hubSavedOnly,
    setHubSavedOnly,
    globalSearchQuery,
    setGlobalSearchQuery,
    accountModal,
    setAccountModal,
    sidebarCollapsed,
    setSidebarCollapsed,
    roadmapTitle,
setRoadmapTitle,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { ActiveInterviewWorkspacePage } from './pages/ActiveInterviewWorkspacePage';
import { AIInterviewSetupPage } from './pages/AIInterviewSetupPage';
import { AuthenticationPage } from './pages/AuthenticationPage';
import { CareerRoadmapPage } from './pages/CareerRoadmapPage';
import { InterviewEvaluationReportPage } from './pages/InterviewEvaluationReportPage';
import { InterviewHistoryPage } from './pages/InterviewHistoryPage';
import { MarketingLandingPage } from './pages/MarketingLandingPage';
import { PreparationHubPage } from './pages/PreparationHubPage';
import { ResumeAnalysisReportPage } from './pages/ResumeAnalysisReportPage';
import { ResumeUploadPage } from './pages/ResumeUploadPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';

const protectedRoutes = new Set([
  'dashboard',
  'interview-setup',
  'interview-active',
  'interview-report',
  'interview-history',
  'resume-upload',
  'resume-report',
  'career-roadmap',
  'preparation-hub',
]);

function ScreenRouter() {
  const { route, navigate, isAuthenticated, authLoading, isPasswordRecovery } = useAppState();
  const routeNeedsAuth = protectedRoutes.has(route);
  const shouldRedirectToAuth = !authLoading && routeNeedsAuth && !isAuthenticated;
  const shouldRedirectToDashboard = !authLoading && route === 'auth' && isAuthenticated && !isPasswordRecovery;

  useEffect(() => {
    if (shouldRedirectToAuth) navigate('auth');
    if (shouldRedirectToDashboard) navigate('dashboard');
  }, [navigate, shouldRedirectToAuth, shouldRedirectToDashboard]);

  if (authLoading || shouldRedirectToAuth || shouldRedirectToDashboard) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface text-on-surface-muted font-body">
        Loading your workspace…
      </div>
    );
  }

  switch (route) {
    case 'landing':
      return <MarketingLandingPage />;
    case 'auth':
      return <AuthenticationPage />;
    case 'dashboard':
      return <StudentDashboardPage />;
    case 'interview-setup':
      return <AIInterviewSetupPage />;
    case 'interview-active':
      return <ActiveInterviewWorkspacePage />;
    case 'interview-report':
      return <InterviewEvaluationReportPage />;
    case 'interview-history':
      return <InterviewHistoryPage />;
    case 'resume-upload':
      return <ResumeUploadPage />;
    case 'resume-report':
      return <ResumeAnalysisReportPage />;
    case 'career-roadmap':
      return <CareerRoadmapPage />;
    case 'preparation-hub':
      return <PreparationHubPage />;
    default:
      return <MarketingLandingPage />;
  }
}

export default function App() {
  return (
    <AppStateProvider>
      <ScreenRouter />
    </AppStateProvider>
  );
}

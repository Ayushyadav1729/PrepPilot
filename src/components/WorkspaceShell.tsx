import React, { useMemo, useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import type { ScreenRoute } from '../types';
import { BrandLogo } from './BrandLogo';
import { AccountModals } from './AccountModals';

interface WorkspaceShellProps {
  activeNav:
    | 'dashboard'
    | 'interview-setup'
    | 'resume-upload'
    | 'career-roadmap'
    | 'preparation-hub'
    | 'interview-history'
    | 'saved-resources';
  breadcrumbs: Array<{ label: string; route?: ScreenRoute }>;
  children: React.ReactNode;
}

export function WorkspaceShell({ activeNav, breadcrumbs, children }: WorkspaceShellProps) {
  const {
    navigate,
    user,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    sidebarCollapsed,
    setSidebarCollapsed,
    globalSearchQuery,
    setGlobalSearchQuery,
    setAccountModal,
    signOutUser,
    resources,
    interviewHistory,
  } = useAppState();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    if (!q) return [];
    const items: Array<{ label: string; meta: string; route: ScreenRoute; hubCat?: string; reportId?: string }> = [];

    const navMatches: Array<{ label: string; meta: string; route: ScreenRoute }> = [
      { label: 'Overview Dashboard', meta: 'Workspace', route: 'dashboard' },
      { label: 'AI Mock Interview Setup', meta: 'Module', route: 'interview-setup' },
      { label: 'Resume Analyzer & Upload', meta: 'Module', route: 'resume-upload' },
      { label: 'Resume Audit Report', meta: 'Report', route: 'resume-report' },
      { label: 'Career Roadmap (Phases 01–07)', meta: 'Curriculum', route: 'career-roadmap' },
      { label: 'Preparation Hub', meta: 'Resources', route: 'preparation-hub' },
      { label: 'Interview History', meta: 'Activity', route: 'interview-history' },
    ];

    for (const item of navMatches) {
      if (item.label.toLowerCase().includes(q) || item.meta.toLowerCase().includes(q)) {
        items.push(item);
      }
    }

    for (const res of resources) {
      if (res.title.toLowerCase().includes(q) || res.category.toLowerCase().includes(q)) {
        items.push({
          label: res.title,
          meta: `Hub · ${res.category}`,
          route: 'preparation-hub',
          hubCat: res.category,
        });
      }
    }

    for (const rep of interviewHistory) {
      if (rep.role.toLowerCase().includes(q) || rep.sessionId.toLowerCase().includes(q)) {
        items.push({
          label: `${rep.sessionId} — ${rep.role}`,
          meta: `${rep.overallScore}/100 · ${rep.category}`,
          route: 'interview-report',
          reportId: rep.id,
        });
      }
    }

    return items.slice(0, 6);
  }, [globalSearchQuery, resources, interviewHistory]);

  const navButtonClass = (isActive: boolean) =>
    isActive
      ? 'flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded bg-surface-elevated text-primary font-label text-label-md border border-outline w-full text-left'
      : 'flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-on-surface-muted hover:text-on-surface hover:bg-surface-card font-label text-label-md transition-colors duration-state-change w-full text-left';

  const handleNav = (route: ScreenRoute, opts?: { hubSavedOnly?: boolean }) => {
    setMobileOpen(false);
    navigate(route, opts);
  };

  const SidebarNavContent = (collapsed: boolean) => (
    <nav className="flex-1 px-gutter-sm py-gutter-md flex flex-col gap-gutter-lg overflow-y-auto" aria-label="Workspace Navigation">
      <div className="flex flex-col gap-gutter-xs">
        {!collapsed && <span className="px-gutter-sm font-mono text-mono-sm text-on-surface-muted">Main</span>}
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          aria-current={activeNav === 'dashboard' ? 'page' : undefined}
          title="Overview"
          className={navButtonClass(activeNav === 'dashboard')}
        >
          <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">dashboard</span>
          {!collapsed && <span className="truncate">Overview</span>}
        </button>
        <button
          type="button"
          onClick={() => handleNav('interview-setup')}
          aria-current={activeNav === 'interview-setup' ? 'page' : undefined}
          title="AI Mock Interview"
          className={navButtonClass(activeNav === 'interview-setup')}
        >
          <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">mic</span>
          {!collapsed && <span className="truncate">AI Mock Interview</span>}
        </button>
        <button
          type="button"
          onClick={() => handleNav('resume-upload')}
          aria-current={activeNav === 'resume-upload' ? 'page' : undefined}
          title="Resume Analyzer"
          className={navButtonClass(activeNav === 'resume-upload')}
        >
          <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">description</span>
          {!collapsed && <span className="truncate">Resume Analyzer</span>}
        </button>
        <button
          type="button"
          onClick={() => handleNav('career-roadmap')}
          aria-current={activeNav === 'career-roadmap' ? 'page' : undefined}
          title="Career Roadmap"
          className={navButtonClass(activeNav === 'career-roadmap')}
        >
          <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">route</span>
          {!collapsed && <span className="truncate">Career Roadmap</span>}
        </button>
        <button
          type="button"
          onClick={() => handleNav('preparation-hub', { hubSavedOnly: false })}
          aria-current={activeNav === 'preparation-hub' ? 'page' : undefined}
          title="Preparation Hub"
          className={navButtonClass(activeNav === 'preparation-hub')}
        >
          <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">menu_book</span>
          {!collapsed && <span className="truncate">Preparation Hub</span>}
        </button>
      </div>

      <div className="flex flex-col gap-gutter-xs">
        {!collapsed && <span className="px-gutter-sm font-mono text-mono-sm text-on-surface-muted">Activity</span>}
        <button
          type="button"
          onClick={() => handleNav('interview-history')}
          aria-current={activeNav === 'interview-history' ? 'page' : undefined}
          title="Interview History"
          className={navButtonClass(activeNav === 'interview-history')}
        >
          <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">history</span>
          {!collapsed && <span className="truncate">Interview History</span>}
        </button>
        <button
          type="button"
          onClick={() => handleNav('preparation-hub', { hubSavedOnly: true })}
          aria-current={activeNav === 'saved-resources' ? 'page' : undefined}
          title="Saved Resources"
          className={navButtonClass(activeNav === 'saved-resources')}
        >
          <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">bookmark</span>
          {!collapsed && <span className="truncate">Saved Resources</span>}
        </button>
      </div>

      <div className="flex flex-col gap-gutter-xs mt-auto pt-gutter-md border-t border-outline">
        {!collapsed && <span className="px-gutter-sm font-mono text-mono-sm text-on-surface-muted">Account</span>}
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            setAccountModal('profile');
          }}
          title="Profile"
          className={navButtonClass(false)}
        >
          <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">person</span>
          {!collapsed && <span className="truncate">Profile</span>}
        </button>
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            setAccountModal('settings');
          }}
          title="Settings"
          className={navButtonClass(false)}
        >
          <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">settings</span>
          {!collapsed && <span className="truncate">Settings</span>}
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-surface text-on-surface">
      {/* Persistent Collapsible Sidebar */}
      <aside
        id="app-sidebar"
        className={`hidden lg:flex flex-col shrink-0 bg-surface-secondary border-r border-outline min-h-screen sticky top-0 h-screen transition-all duration-150 ${
          sidebarCollapsed ? 'w-16' : 'w-60'
        }`}
      >

<div
  className={`border-b border-outline flex ${
    sidebarCollapsed
      ? 'flex-col items-center gap-3 px-2 py-4'
      : 'items-center justify-between gap-gutter-sm px-gutter-md py-gutter-md'
  }`}
>
  <button
    type="button"
    onClick={() => handleNav('landing')}
    className={`flex items-center min-w-0 text-left ${
      sidebarCollapsed ? 'justify-center' : 'gap-gutter-sm'
    }`}
  >
    <BrandLogo size={sidebarCollapsed ? 36 : 44} />

    {!sidebarCollapsed && (
      <div className="flex flex-col min-w-0">
        <span className="font-headline text-title-md text-on-surface leading-tight truncate">
          PrepPilot AI
        </span>
        <span className="font-mono text-mono-sm text-on-surface-muted truncate">
          CS Workspace
        </span>
      </div>
    )}
  </button>

  <button
    type="button"
    onClick={() => setSidebarCollapsed((c) => !c)}
    aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
    title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
    className="w-9 h-9 rounded-md border border-outline bg-surface-card flex items-center justify-center text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated transition-colors shrink-0"
  >
    <span className="material-symbols-outlined text-title-md">
      {sidebarCollapsed ? 'chevron_right' : 'chevron_left'}
    </span>
  </button>
</div>


        {SidebarNavContent(sidebarCollapsed)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-surface/80" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 max-w-[80vw] bg-surface-secondary border-r border-outline flex flex-col min-h-screen z-10">
            <div className="px-gutter-md py-gutter-md border-b border-outline flex items-center justify-between">
              <button
                type="button"
                onClick={() => handleNav('landing')}
                className="flex items-center gap-gutter-sm text-left"
              >
                <BrandLogo size={60} />
                <div className="flex flex-col">
                  <span className="font-headline text-title-md text-on-surface leading-tight">PrepPilot AI</span>
                  <span className="font-mono text-mono-sm text-on-surface-muted">CS Workspace</span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated"
              >
                <span className="material-symbols-outlined text-title-md">close</span>
              </button>
            </div>
            {SidebarNavContent(false)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-20 bg-surface-secondary border-b border-outline px-gutter-lg py-gutter-sm flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden w-9 h-9 rounded bg-surface-card border border-outline flex items-center justify-center text-on-surface-muted hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-title-md">menu</span>
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-xs font-label text-label-md text-on-surface-muted truncate">
              <button type="button" onClick={() => handleNav('dashboard')} className="hover:text-on-surface whitespace-nowrap">
                PrepPilot AI
              </button>
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={`${crumb.label}-${idx}`}>
                  <span className="material-symbols-outlined text-body-sm shrink-0" aria-hidden="true">chevron_right</span>
                  {crumb.route ? (
                    <button
                      type="button"
                      onClick={() => handleNav(crumb.route!)}
                      className="hover:text-on-surface whitespace-nowrap"
                    >
                      {crumb.label}
                    </button>
                  ) : (
                    <span className="text-on-surface truncate">{crumb.label}</span>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-gutter-sm">
            {/* Search Input */}
            <div className="hidden sm:flex items-center relative">
              <span className="material-symbols-outlined absolute left-gutter-sm text-on-surface-muted text-title-md pointer-events-none" aria-hidden="true">
                search
              </span>
              <input
                type="search"
                value={globalSearchQuery}
                onChange={(e) => setGlobalSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                placeholder="Search modules, topics..."
                aria-label="Search workspace"
                className="w-56 lg:w-64 rounded bg-surface border border-outline pl-9 pr-gutter-sm py-1.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              {searchFocused && searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-surface-card border border-outline rounded-md shadow-xl overflow-hidden z-30">
                  {searchResults.map((item, i) => (
                    <button
                      key={`${item.label}-${i}`}
                      type="button"
                      onMouseDown={() => {
                        setGlobalSearchQuery('');
                        navigate(item.route, {
                          hubCategory: item.hubCat,
                          reportId: item.reportId,
                        });
                      }}
                      className="w-full px-gutter-md py-gutter-sm text-left hover:bg-surface-elevated flex flex-col gap-0.5 border-b border-outline last:border-b-0"
                    >
                      <span className="font-label text-label-md text-on-surface truncate">{item.label}</span>
                      <span className="font-mono text-mono-sm text-on-surface-muted truncate">{item.meta}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label={`Notifications (${unreadCount} unread)`}
                className="relative w-9 h-9 rounded bg-surface-card border border-outline flex items-center justify-center text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md">notifications</span>
                {unreadCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-primary text-on-primary font-mono text-mono-sm tabular-nums"
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-surface-card border border-outline rounded-md shadow-xl z-40 overflow-hidden">
                  <div className="px-gutter-md py-gutter-sm border-b border-outline flex items-center justify-between bg-surface-secondary">
                    <span className="font-headline text-title-md text-on-surface">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="font-mono text-mono-sm text-secondary hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-outline">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          navigate(n.targetRoute);
                        }}
                        className={`w-full text-left px-gutter-md py-gutter-sm hover:bg-surface-elevated transition-colors flex flex-col gap-1 ${
                          n.read ? 'opacity-70' : 'bg-surface-card'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-label text-label-md text-on-surface truncate">{n.title}</span>
                          <span className="font-mono text-mono-sm text-on-surface-muted shrink-0">{n.time}</span>
                        </div>
                        <p className="font-body text-body-sm text-on-surface-muted">{n.detail}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                aria-label={`${user.name} profile menu`}
                className="flex items-center gap-gutter-sm pl-gutter-xs pr-gutter-sm py-1 rounded bg-surface-card border border-outline hover:bg-surface-elevated transition-colors duration-state-change"
              >
                <span className="w-7 h-7 rounded-full bg-secondary-container text-on-secondary-container font-mono text-mono-sm flex items-center justify-center">
                  {user.initials}
                </span>
                <span className="hidden md:inline font-label text-label-md text-on-surface whitespace-nowrap">{user.name}</span>
                <span className="material-symbols-outlined text-body-md text-on-surface-muted" aria-hidden="true">expand_more</span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-surface-card border border-outline rounded-md shadow-xl z-40 overflow-hidden">
                  <div className="px-gutter-md py-gutter-sm border-b border-outline bg-surface-secondary">
                    <p className="font-label text-label-md text-on-surface truncate">{user.name}</p>
                    <p className="font-mono text-mono-sm text-on-surface-muted truncate">{user.email}</p>
                  </div>
                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        setAccountModal('profile');
                      }}
                      className="w-full px-gutter-md py-gutter-sm text-left font-label text-label-md text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-title-md">person</span>
                      <span>Profile</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        setAccountModal('settings');
                      }}
                      className="w-full px-gutter-md py-gutter-sm text-left font-label text-label-md text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-title-md">settings</span>
                      <span>Settings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        void signOutUser();
                      }}
                      className="w-full px-gutter-md py-gutter-sm text-left font-label text-label-md text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated flex items-center gap-2 border-t border-outline"
                    >
                      <span className="material-symbols-outlined text-title-md">logout</span>
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Workspace Main Content */}
        {children}
      </div>

      <AccountModals />
    </div>
  );
}

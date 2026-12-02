import React, { useEffect, useState } from 'react';
import { useAppState } from '../context/AppStateContext';

export function AccountModals() {
  const { accountModal, setAccountModal, user, updateProfile, resetWorkspaceData } = useAppState();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [targetRole, setTargetRole] = useState(user.targetRole);
  const [skillLevel, setSkillLevel] = useState(user.skillLevel);
  const [university, setUniversity] = useState(user.university);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
    setTargetRole(user.targetRole);
    setSkillLevel(user.skillLevel);
    setUniversity(user.university);
    setSavedToast(false);
  }, [accountModal, user]);

  if (!accountModal) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, email, targetRole, skillLevel, university });
    setSavedToast(true);
    setTimeout(() => {
      setAccountModal(null);
    }, 550);
  };

  const handleResetWorkspace = () => {
    resetWorkspaceData();
    setAccountModal(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-surface/80 flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
    >
      <div className="bg-surface-card border border-outline rounded-md max-w-md w-full p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between border-b border-outline pb-gutter-sm">
          <h2 id="account-modal-title" className="font-headline text-headline-sm text-on-surface">
            {accountModal === 'profile' ? 'Student Profile' : 'Workspace Settings'}
          </h2>
          <button
            type="button"
            onClick={() => setAccountModal(null)}
            aria-label="Close modal"
            className="w-8 h-8 rounded flex items-center justify-center text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated"
          >
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        </div>

        {accountModal === 'profile' ? (
          <form onSubmit={handleSave} className="flex flex-col gap-gutter-md">
             <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Full Name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded bg-surface-secondary border border-outline px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-secondary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded bg-surface-secondary border border-outline px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-secondary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Academic / Role Track</span>
              <input
                type="text"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full rounded bg-surface-secondary border border-outline px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-secondary focus:outline-none"
              />
            </label>
            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline">
              <button
                type="button"
                onClick={() => setAccountModal(null)}
                className="px-gutter-md py-gutter-sm rounded bg-surface-elevated border border-outline font-label text-label-md text-on-surface"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90"
              >
                {savedToast ? 'Saved' : 'Save Profile'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSave} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Default Target Role</span>
              <input
                type="text"
                required
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full rounded bg-surface-secondary border border-outline px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-secondary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Current Skill Level</span>
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value)}
                className="w-full rounded bg-surface-secondary border border-outline px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-secondary focus:outline-none"
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </label>
            <div className="bg-surface-secondary border border-outline rounded p-gutter-md flex items-center justify-between gap-gutter-sm">
              <div>
                <p className="font-label text-label-md text-on-surface">Reset Workspace Data</p>
                <p className="font-body text-body-sm text-on-surface-muted">Restore default sample interviews and roadmap.</p>
              </div>
              <button
                type="button"
                onClick={handleResetWorkspace}
                className="px-gutter-sm py-gutter-xs rounded bg-error-container text-on-error-container border border-error font-label text-label-md shrink-0"
              >
                Reset
              </button>
            </div>
            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline">
              <button
                type="button"
                onClick={() => setAccountModal(null)}
                className="px-gutter-md py-gutter-sm rounded bg-surface-elevated border border-outline font-label text-label-md text-on-surface"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90"
              >
                {savedToast ? 'Saved' : 'Save Settings'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

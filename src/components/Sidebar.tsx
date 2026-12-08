import React, { useState } from 'react';
import { usePopcorn } from '../context/PopcornContext';
import { useAuth } from '../context/AuthContext';
import { AppView } from '../types';
import { ServicesModal } from './ServicesModal';

export const Sidebar: React.FC = () => {
  const {
    activeView,
    setActiveView,
    score,
    levelInfo,
    watchlistIds,
    watchedMap,
    linkedServices,
    username,
    friends,
    incomingRequests,
    darkMode,
    toggleDarkMode,
  } = usePopcorn();

  const { user } = useAuth();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const totalLibraryCount = watchlistIds.length + Object.keys(watchedMap).length;
  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Popcorn Member';
  const initials = displayName
    .split(/[\s&]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'PM';

  const navItems: Array<{
    id: AppView;
    label: string;
    icon: string;
    badge?: number;
  }> = [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'library', label: 'Library', icon: 'bookmarks', badge: totalLibraryCount },
    {
      id: 'friends',
      label: 'Friends',
      icon: 'group',
      badge: incomingRequests.length > 0 ? incomingRequests.length : friends.length,
    },
    { id: 'agent', label: 'Search Agent', icon: 'smart_toy' },
  ];

  return (
    <>
      {/* Mobile / Tablet Top Bar */}
      <div className="lg:hidden w-full rounded-xl bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/80 backdrop-blur-xl border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-gutter-md flex items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={() => setActiveView('home')}
          className="flex items-center gap-gutter-sm"
        >
          <img
            src="/popcorn-logo.png"
            alt="Popcorn logo"
            className="w-9 h-9 object-contain drop-shadow-sm"
          />
          <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tracking-tight">
            Popcorn
          </span>
        </button>

        <nav aria-label="Mobile navigation" className="flex items-center gap-gutter-xs">
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-lowest/80 dark:hover:bg-dark-surface-container-high'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[16px] ${active ? 'icon-filled' : ''}`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Linked services and settings"
            className="w-8 h-8 rounded-full flex items-center justify-center border border-light-outline-variant/50 dark:border-dark-outline-variant/50 text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              tune
            </span>
          </button>
        </nav>
      </div>

      {/* Desktop Persistent Floating Glass Sidebar Rail */}
      <aside className="hidden lg:flex w-60 shrink-0 min-h-[calc(100vh-32px)] sticky top-gutter-lg self-start rounded-xl bg-light-surface-container-lowest/70 dark:bg-dark-surface-container-low/75 backdrop-blur-xl border border-light-outline-variant/50 dark:border-dark-outline-variant/50 shadow-[0_8px_32px_rgba(25,28,26,0.04)] flex-col justify-between p-gutter-lg">
        <div className="flex flex-col gap-gutter-xl">
          {/* Brand Mark */}
          <div className="flex items-center justify-between px-gutter-sm py-gutter-xs">
            <button
              type="button"
              onClick={() => setActiveView('home')}
              className="flex items-center gap-gutter-sm text-left"
            >
              <img
                src="/popcorn-logo.png"
                alt="Popcorn logo"
                className="w-9 h-9 object-contain drop-shadow-sm"
              />
              <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tracking-tight">
                Popcorn
              </span>
            </button>

            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Light mode' : 'Cinema dark mode'}
              className="w-7 h-7 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high/70 dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>

          {/* Vertical Navigation */}
          <nav aria-label="Primary navigation" className="flex flex-col gap-gutter-xs">
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full flex items-center justify-between px-gutter-md py-gutter-sm rounded-full transition-colors duration-state-change ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-lowest/80 dark:hover:bg-dark-surface-container-high/80 hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-gutter-md">
                    <span
                      className={`material-symbols-outlined text-[18px] ${active ? 'icon-filled' : ''}`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="font-label text-label-lg">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`font-mono text-mono-sm tabular-nums ${
                        active
                          ? 'text-light-on-primary dark:text-dark-on-primary'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Pinned Glass Popcorn Score Card + Profile */}
        <div className="flex flex-col gap-gutter-md">
          <div className="rounded-lg bg-light-surface-container-lowest/60 dark:bg-dark-surface-container/60 backdrop-blur-md border border-light-outline-variant/40 dark:border-dark-outline-variant/40 p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Popcorn Score
              </span>
              <span
                className="material-symbols-outlined icon-filled text-[18px] text-marigold dark:text-dark-secondary"
                aria-hidden="true"
              >
                local_activity
              </span>
            </div>
            <div className="flex items-baseline gap-gutter-xs">
              <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {score.toLocaleString()}
              </span>
              <span className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary">
                pts
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-light-surface-container-high/70 dark:bg-dark-surface-container-high overflow-hidden">
              <div
                className="h-full bg-marigold dark:bg-dark-secondary rounded-full transition-all duration-surface-enter"
                style={{ width: `${levelInfo.progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Level {levelInfo.level}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {levelInfo.ptsToNext} to L{levelInfo.level + 1}
              </span>
            </div>
          </div>

          {/* Planner Profile */}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="w-full flex items-center justify-between gap-gutter-sm px-gutter-xs py-gutter-xs rounded-lg hover:bg-light-surface-container-lowest/60 dark:hover:bg-dark-surface-container/60 transition-colors duration-state-change text-left"
          >
            <div className="flex items-center gap-gutter-sm min-w-0">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover border border-light-outline-variant/50 dark:border-dark-outline-variant/50 shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-light-surface-variant/80 dark:bg-dark-surface-variant border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                  <span className="font-label text-label-md">{initials}</span>
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                  {username ? `@${username}` : displayName}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {linkedServices.length} services linked
                </span>
              </div>
            </div>
            <span
              className="material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            >
              tune
            </span>
          </button>
        </div>
      </aside>

      <ServicesModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
};

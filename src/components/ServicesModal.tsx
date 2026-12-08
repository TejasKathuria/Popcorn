import React, { useEffect, useState } from 'react';
import { ALL_GENRES, ALL_SERVICES } from '../data/catalog';
import { usePopcorn } from '../context/PopcornContext';
import { useAuth } from '../context/AuthContext';
import { ServiceLogo } from './ServiceLogo';

interface ServicesModalProps {
  open: boolean;
  onClose: () => void;
}

export const ServicesModal: React.FC<ServicesModalProps> = ({ open, onClose }) => {
  const {
    username,
    linkedServices,
    favoriteGenres,
    toggleService,
    toggleGenre,
    updateUsername,
    darkMode,
    toggleDarkMode,
    resetDemoData,
  } = usePopcorn();
  const { user, signOut } = useAuth();

  const [usernameInput, setUsernameInput] = useState(username || '');
  const [savingUsername, setSavingUsername] = useState(false);
  const [usernameFeedback, setUsernameFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (open) {
      setUsernameInput(username || '');
      setUsernameFeedback(null);
    }
  }, [open, username]);

  if (!open) return null;

  const handleSaveUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingUsername(true);
    setUsernameFeedback(null);
    try {
      const res = await updateUsername(usernameInput);
      if (res.ok) {
        setUsernameFeedback({ type: 'success', text: 'Username saved!' });
      } else {
        setUsernameFeedback({
          type: 'error',
          text: res.error || 'Could not update username.',
        });
      }
    } finally {
      setSavingUsername(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg bg-light-on-surface/30 dark:bg-black/60 backdrop-blur-sm animate-surface-enter"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="services-modal-title"
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-xl bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-xl border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-2xl p-gutter-xl flex flex-col gap-gutter-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2
              id="services-modal-title"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              Linked Services &amp; Settings
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Choose the streaming subscriptions Popcorn prioritizes in your feed and Search Agent.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="w-8 h-8 rounded-full flex items-center justify-center border border-light-outline-variant/50 dark:border-dark-outline-variant/60 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Username Setting */}
        <form onSubmit={handleSaveUsername} className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Popcorn Username
          </span>
          <div className="flex items-center gap-gutter-xs">
            <div className="flex-1 flex items-center gap-gutter-xs rounded-full bg-light-surface-container-low/80 dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 focus-within:border-light-primary dark:focus-within:border-dark-primary px-gutter-md py-gutter-xs">
              <span className="font-mono text-body-md text-light-primary dark:text-dark-primary select-none">
                @
              </span>
              <input
                type="text"
                value={usernameInput}
                onChange={(e) => {
                  setUsernameInput(
                    e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '')
                  );
                  setUsernameFeedback(null);
                }}
                placeholder="your_username"
                maxLength={20}
                className="flex-1 bg-transparent border-0 outline-none focus:ring-0 font-mono text-body-sm text-light-on-surface dark:text-dark-on-surface"
              />
            </div>
            <button
              type="submit"
              disabled={savingUsername || usernameInput.length < 3}
              className="px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors duration-state-change disabled:opacity-50"
            >
              {savingUsername ? 'Saving...' : 'Save'}
            </button>
          </div>
          {usernameFeedback && (
            <span
              className={`font-body text-body-sm ${
                usernameFeedback.type === 'error'
                  ? 'text-light-error dark:text-dark-error'
                  : 'text-light-primary dark:text-dark-primary'
              }`}
            >
              {usernameFeedback.text}
            </span>
          )}
        </form>

        <div className="flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Your Streaming Services ({linkedServices.length} active)
          </span>
          <div className="flex flex-wrap gap-gutter-sm">
            {ALL_SERVICES.map((srv) => {
              const active = linkedServices.includes(srv);
              return (
                <button
                  key={srv}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleService(srv)}
                  className={`inline-flex items-center gap-gutter-xs pl-gutter-xs pr-gutter-md py-gutter-xs rounded-full font-label text-label-md border transition-colors duration-state-change ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent'
                      : 'bg-light-surface-container-lowest/70 dark:bg-dark-surface-container/70 text-light-on-surface dark:text-dark-on-surface border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:border-light-primary'
                  }`}
                >
                  <ServiceLogo service={srv} className="w-5 h-5" />
                  <span>{srv}</span>
                  {active && (
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                      check
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Username Setting */}
        <form onSubmit={handleSaveUsername} className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Popcorn Username
          </span>
          <div className="flex items-center gap-gutter-xs">
            <div className="flex-1 flex items-center gap-gutter-xs rounded-full bg-light-surface-container-low/80 dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 focus-within:border-light-primary dark:focus-within:border-dark-primary px-gutter-md py-gutter-xs">
              <span className="font-mono text-body-md text-light-primary dark:text-dark-primary select-none">
                @
              </span>
              <input
                type="text"
                value={usernameInput}
                onChange={(e) => {
                  setUsernameInput(
                    e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '')
                  );
                  setUsernameFeedback(null);
                }}
                placeholder="your_username"
                maxLength={20}
                className="flex-1 bg-transparent border-0 outline-none focus:ring-0 font-mono text-body-sm text-light-on-surface dark:text-dark-on-surface"
              />
            </div>
            <button
              type="submit"
              disabled={savingUsername || usernameInput.length < 3}
              className="px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors duration-state-change disabled:opacity-50"
            >
              {savingUsername ? 'Saving...' : 'Save'}
            </button>
          </div>
          {usernameFeedback && (
            <span
              className={`font-body text-body-sm ${
                usernameFeedback.type === 'error'
                  ? 'text-light-error dark:text-dark-error'
                  : 'text-light-primary dark:text-dark-primary'
              }`}
            >
              {usernameFeedback.text}
            </span>
          )}
        </form>

        <div className="flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Favorite Genres ({favoriteGenres.length} selected)
          </span>
          <div className="flex flex-wrap gap-gutter-xs">
            {ALL_GENRES.map((genre) => {
              const active = favoriteGenres.includes(genre);
              return (
                <button
                  key={genre}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleGenre(genre)}
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm border transition-colors duration-state-change ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent'
                      : 'bg-light-surface-container-lowest/70 dark:bg-dark-surface-container/70 text-light-on-surface dark:text-dark-on-surface border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:border-light-primary'
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between py-gutter-md border-y border-light-outline-variant/40 dark:border-dark-outline-variant/40">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
              Cinema Dark Mode
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Switch between sunlit sage and evening theater tones
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={darkMode}
            onClick={toggleDarkMode}
            className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-md border transition-colors duration-state-change ${
              darkMode
                ? 'bg-dark-primary text-dark-on-primary border-transparent'
                : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant/60'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              {darkMode ? 'dark_mode' : 'light_mode'}
            </span>
            <span>{darkMode ? 'Dark' : 'Light'}</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                onClose();
              }}
              className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-colors duration-state-change"
            >
              Reset library
            </button>
            {user && (
              <button
                type="button"
                onClick={async () => {
                  onClose();
                  await signOut();
                }}
                className="font-label text-label-md text-light-error dark:text-dark-error hover:underline transition-colors duration-state-change"
              >
                Sign out
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-lg py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

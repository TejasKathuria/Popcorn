import React, { useState } from 'react';
import { ALL_GENRES, ALL_SERVICES } from '../data/catalog';
import { StreamingService } from '../types';
import { usePopcorn } from '../context/PopcornContext';
import { useAuth } from '../context/AuthContext';
import { isUsernameAvailable } from '../utils/userFirestore';
import { ServiceLogo } from './ServiceLogo';

export const ServiceOnboarding: React.FC = () => {
  const { user } = useAuth();
  const { completeServiceOnboarding } = usePopcorn();

  const suggestedBase = (
    user?.displayName ||
    user?.email?.split('@')[0] ||
    'cinema_buff'
  )
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 16);

  const [step, setStep] = useState<'username' | 'services' | 'genres'>('username');
  const [username, setUsername] = useState(suggestedBase.length >= 3 ? suggestedBase : '');
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [checkingUsername, setCheckingUsername] = useState(false);

  const [selectedServices, setSelectedServices] = useState<StreamingService[]>([
    'Netflix',
    'Max',
    'Apple TV+',
    'Prime Video',
  ]);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([
    'Sci-Fi',
    'Thriller',
    'Drama',
  ]);

  const handleUsernameNext = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = username.trim().toLowerCase().replace(/^@/, '');
    if (!/^[a-z0-9_]{3,20}$/.test(clean)) {
      setUsernameError(
        'Username must be 3–20 characters using only letters, numbers, or underscores.'
      );
      return;
    }
    setCheckingUsername(true);
    setUsernameError(null);
    try {
      const available = await isUsernameAvailable(clean, user?.uid || '');
      if (!available) {
        setUsernameError(`@${clean} is already taken. Please try another username.`);
        return;
      }
      setUsername(clean);
      setStep('services');
    } finally {
      setCheckingUsername(false);
    }
  };

  const toggleService = (service: StreamingService) => {
    setSelectedServices((prev) =>
      prev.includes(service)
        ? prev.filter((s) => s !== service)
        : [...prev, service]
    );
  };

  const toggleGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const handleFinish = () => {
    const services = selectedServices.length > 0 ? selectedServices : ALL_SERVICES;
    const genres = selectedGenres.length > 0 ? selectedGenres : ['Sci-Fi', 'Drama'];
    completeServiceOnboarding(services, genres, username);
  };

  const stepsOrder: Array<'username' | 'services' | 'genres'> = [
    'username',
    'services',
    'genres',
  ];
  const currentIdx = stepsOrder.indexOf(step);

  return (
    <div className="min-h-screen flex items-center justify-center p-gutter-lg">
      <div className="w-full max-w-xl rounded-xl bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-low/85 backdrop-blur-xl border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-[0_20px_60px_rgba(25,28,26,0.10)] p-gutter-xl flex flex-col gap-gutter-xl animate-surface-enter">
        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-gutter-sm">
          {stepsOrder.map((s, idx) => (
            <span
              key={s}
              className={`h-1.5 w-10 rounded-full transition-colors duration-state-change ${
                idx === currentIdx
                  ? 'bg-light-primary dark:bg-dark-primary'
                  : idx < currentIdx
                    ? 'bg-light-primary/40 dark:bg-dark-primary/40'
                    : 'bg-light-outline-variant/50 dark:bg-dark-outline-variant/50'
              }`}
            />
          ))}
        </div>

        {/* Header */}
        <div className="flex flex-col items-center text-center gap-gutter-sm">
          <img
            src="/popcorn-logo.png"
            alt="Popcorn logo"
            className="w-14 h-14 object-contain drop-shadow-sm"
          />
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              {step === 'username'
                ? 'Choose your Popcorn username'
                : step === 'services'
                  ? 'Which streaming services do you use?'
                  : 'What are your favorite genres?'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
              {step === 'username'
                ? 'Your friends can search this handle to follow your Popcorn Score and movie shelf.'
                : step === 'services'
                  ? "Select your active subscriptions so Popcorn can highlight what's included tonight."
                  : 'Pick the genres you love most so we can tailor Tonight’s Pick and suggestions just for you.'}
            </p>
          </div>
        </div>

        {step === 'username' && (
          <form onSubmit={handleUsernameNext} className="flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-sm rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant/70 focus-within:border-light-primary dark:focus-within:border-dark-primary px-gutter-lg py-gutter-sm">
              <span className="font-mono text-title-md text-light-primary dark:text-dark-primary select-none">
                @
              </span>
              <input
                type="text"
                required
                autoFocus
                value={username}
                onChange={(e) => {
                  setUsername(
                    e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '')
                  );
                  setUsernameError(null);
                }}
                placeholder="your_username"
                maxLength={20}
                className="flex-1 bg-transparent border-0 outline-none focus:ring-0 font-mono text-title-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/60"
              />
            </div>

            {usernameError && (
              <div
                role="alert"
                className="rounded-DEFAULT bg-light-error-container/90 dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container px-gutter-md py-gutter-sm font-body text-body-sm"
              >
                {usernameError}
              </div>
            )}

            <div className="flex items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Letters, numbers &amp; underscores
              </span>
              <button
                type="submit"
                disabled={checkingUsername || username.length < 3}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors duration-state-change disabled:opacity-50"
              >
                <span>{checkingUsername ? 'Checking...' : 'Next: Services'}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          </form>
        )}

        {step === 'services' && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-md">
              {ALL_SERVICES.map((service) => {
                const active = selectedServices.includes(service);
                return (
                  <button
                    key={service}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleService(service)}
                    className={`relative flex items-center gap-gutter-md p-gutter-md rounded-lg border text-left transition-all duration-state-change ${
                      active
                        ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high border-light-primary dark:border-dark-primary shadow-sm'
                        : 'bg-light-surface-container-lowest/50 dark:bg-dark-surface-container/50 border-light-outline-variant/50 dark:border-dark-outline-variant/50 hover:border-light-primary/60'
                    }`}
                  >
                    <ServiceLogo service={service} className="w-9 h-9" />
                    <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                      {service}
                    </span>
                    {active && (
                      <span
                        className="material-symbols-outlined icon-filled text-[18px] text-light-primary dark:text-dark-primary ml-auto shrink-0"
                        aria-hidden="true"
                      >
                        check_circle
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
              <button
                type="button"
                onClick={() => setStep('username')}
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  arrow_back
                </span>
                <span>@{username}</span>
              </button>
              <button
                type="button"
                onClick={() => setStep('genres')}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors duration-state-change"
              >
                <span>Next: Favorite Genres</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          </>
        )}

        {step === 'genres' && (
          <>
            <div className="flex flex-wrap justify-center gap-gutter-sm">
              {ALL_GENRES.map((genre) => {
                const active = selectedGenres.includes(genre);
                return (
                  <button
                    key={genre}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleGenre(genre)}
                    className={`inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full font-label text-label-lg border transition-all duration-state-change ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent shadow-sm'
                        : 'bg-light-surface-container-lowest/70 dark:bg-dark-surface-container/70 text-light-on-surface dark:text-dark-on-surface border-light-outline-variant/50 dark:border-dark-outline-variant/50 hover:border-light-primary'
                    }`}
                  >
                    {active && (
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        check
                      </span>
                    )}
                    <span>{genre}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
              <button
                type="button"
                onClick={() => setStep('services')}
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  arrow_back
                </span>
                <span>Back to Services</span>
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors duration-state-change"
              >
                <span>Continue to Popcorn</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

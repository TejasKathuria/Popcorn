import React, { useState } from 'react';
import { formatFirebaseAuthError, useAuth } from '../context/AuthContext';

export const AuthScreen: React.FC = () => {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'signup') {
        await signUpWithEmail(name, email, password);
      } else {
        await signInWithEmail(email, password);
      }
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-gutter-lg">
      <div className="w-full max-w-md rounded-xl bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-low/85 backdrop-blur-xl border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-[0_20px_60px_rgba(25,28,26,0.10)] p-gutter-xl flex flex-col gap-gutter-lg animate-surface-enter">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center gap-gutter-sm">
          <img
            src="/popcorn-logo.png"
            alt="Popcorn logo"
            className="w-16 h-16 object-contain drop-shadow-sm"
          />
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Welcome to Popcorn
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Track your watchlist, earn Popcorn Score, and find where to stream tonight.
            </p>
          </div>
        </div>

        {/* Mode Toggle */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 p-gutter-xs rounded-full bg-light-surface-container-low/90 dark:bg-dark-surface-container border border-light-outline-variant/50 dark:border-dark-outline-variant/50"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            onClick={() => {
              setMode('signin');
              setError(null);
            }}
            className={`py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change ${
              mode === 'signin'
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
            className={`py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change ${
              mode === 'signup'
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            Create account
          </button>
        </div>

        {/* Continue with Google */}
        <button
          type="button"
          disabled={submitting}
          onClick={handleGoogle}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant/70 hover:border-light-primary dark:hover:border-dark-primary text-light-on-surface dark:text-dark-on-surface font-label text-label-lg transition-colors duration-state-change disabled:opacity-60"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        <div className="flex items-center gap-gutter-md">
          <div className="h-px flex-1 bg-light-outline-variant/40 dark:bg-dark-outline-variant/40" />
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            or with email
          </span>
          <div className="h-px flex-1 bg-light-outline-variant/40 dark:bg-dark-outline-variant/40" />
        </div>

        {/* Email & Password Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {mode === 'signup' && (
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Display name
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex & Maya"
                className="w-full rounded-DEFAULT bg-light-surface-container-lowest/90 dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 focus:border-light-primary dark:focus:border-dark-primary outline-none px-gutter-md py-gutter-sm text-body-md text-light-on-surface dark:text-dark-on-surface"
              />
            </label>
          )}

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Email
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-DEFAULT bg-light-surface-container-lowest/90 dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 focus:border-light-primary dark:focus:border-dark-primary outline-none px-gutter-md py-gutter-sm text-body-md text-light-on-surface dark:text-dark-on-surface"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Password
            </span>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-DEFAULT bg-light-surface-container-lowest/90 dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 focus:border-light-primary dark:focus:border-dark-primary outline-none px-gutter-md py-gutter-sm text-body-md text-light-on-surface dark:text-dark-on-surface"
            />
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-DEFAULT bg-light-error-container/90 dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container px-gutter-md py-gutter-sm font-body text-body-sm"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-gutter-xs inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors duration-state-change disabled:opacity-60"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'signup'
                ? 'Create Popcorn Account'
                : 'Sign In to Popcorn'}
          </button>
        </form>
      </div>
    </div>
  );
};

import React, { useRef, useState } from 'react';
import { formatRuntime } from '../data/catalog';
import { usePopcorn } from '../context/PopcornContext';
import { PosterImage } from '../components/PosterImage';

const SUGGESTION_PROMPTS = [
  'Where can I watch Silo and Severance?',
  'Best sci-fi movies under 2h on my services',
  'Interstellar',
];

export const SearchAgentView: React.FC = () => {
  const {
    linkedServices,
    agentThread,
    agentLoading,
    askAgent,
    watchlistIds,
    watchedMap,
    toggleWatchlist,
    markWatched,
    setSelectedMedia,
    getMediaById,
  } = usePopcorn();

  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    askAgent(input);
    setInput('');
  };

  const fillPrompt = (text: string) => {
    setInput(text);
    inputRef.current?.focus();
  };

  return (
    <div className="max-w-[1040px] flex flex-col gap-gutter-xl animate-surface-enter">
      {/* Page Header */}
      <header className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-sm">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Where-to-Watch Agent
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Instant streaming availability across your subscriptions.
          </p>
        </div>

        {/* Linked Services */}
        <div className="flex flex-wrap items-center gap-gutter-xs">
          {linkedServices.map((srv) => (
            <span
              key={srv}
              className="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest/70 dark:bg-dark-surface-container-low/75 backdrop-blur-md text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant/50 dark:border-dark-outline-variant/50 font-label text-label-md"
            >
              {srv}
            </span>
          ))}
        </div>
      </header>

      {/* Agent Prompt Input */}
      <section className="flex flex-col gap-gutter-sm">
        <form
          role="search"
          onSubmit={handleSubmit}
          className="w-full flex items-center gap-gutter-sm bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/75 backdrop-blur-xl border border-light-outline-variant/60 dark:border-dark-outline-variant/60 focus-within:border-light-primary dark:focus-within:border-dark-primary rounded-full px-gutter-lg py-gutter-sm shadow-[0_8px_32px_rgba(25,28,26,0.04)]"
        >
          <span
            className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary"
            aria-hidden="true"
          >
            smart_toy
          </span>
          <input
            ref={inputRef}
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label="Ask Popcorn Search Agent where to watch"
            placeholder="Ask e.g. 'Where can I stream Dune: Part Two in 4K?' or 'Sci-fi under 2h on Max'"
            className="flex-1 bg-transparent border-0 outline-none focus:ring-0 text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant py-gutter-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container transition-colors duration-state-change font-label text-label-lg"
          >
            Ask Agent
          </button>
        </form>

        {/* Quick Suggestion Chips */}
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Try:
          </span>
          {SUGGESTION_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => fillPrompt(prompt)}
              className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest/70 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant/50 dark:border-dark-outline-variant/50 hover:border-light-primary dark:hover:border-dark-primary font-body text-body-sm text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change"
            >
              &ldquo;{prompt}&rdquo;
            </button>
          ))}
        </div>
      </section>

      {/* Conversational Agent Thread */}
      <section className="flex flex-col gap-gutter-lg">
        {agentThread.length === 0 && !agentLoading && (
          <div className="rounded-xl bg-light-surface-container-lowest/70 dark:bg-dark-surface-container-low/75 backdrop-blur-xl border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-gutter-xl text-center flex flex-col items-center gap-gutter-xs">
            <span
              className="material-symbols-outlined text-[28px] text-light-primary dark:text-dark-primary"
              aria-hidden="true"
            >
              smart_toy
            </span>
            <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Ask where to watch any movie or TV show
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
              Try a quick suggestion above or type any title to fetch availability and IMDb details.
            </p>
          </div>
        )}

        {agentThread.map((msg) => {
          if (msg.role === 'user') {
            return (
              <div key={msg.id} className="flex justify-end animate-surface-enter">
                <div className="rounded-full bg-light-surface-variant/80 dark:bg-dark-surface-variant/80 backdrop-blur-md border border-light-outline-variant/40 dark:border-dark-outline-variant/40 px-gutter-lg py-gutter-sm max-w-xl">
                  <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    {msg.text}
                  </p>
                </div>
              </div>
            );
          }

          const resultItems = (msg.resultIds || [])
            .map((id) => getMediaById(id))
            .filter((m): m is NonNullable<typeof m> => Boolean(m));

          return (
            <div
              key={msg.id}
              className="flex flex-col gap-gutter-md rounded-xl bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/75 backdrop-blur-xl border border-light-outline-variant/50 dark:border-dark-outline-variant/50 shadow-[0_8px_32px_rgba(25,28,26,0.04)] p-gutter-xl animate-surface-enter"
            >
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
                  aria-hidden="true"
                >
                  smart_toy
                </span>
                <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                  {msg.reportTitle || 'Popcorn Agent'}
                </span>
              </div>

              {msg.text && (
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
                  {msg.text}
                </p>
              )}

              {msg.layout === 'compact' ? (
                <div className="flex flex-col gap-gutter-md">
                  {resultItems.map((item) => {
                    const isWatched = Boolean(watchedMap[item.id]);
                    const inWatchlist = watchlistIds.includes(item.id);
                    const isIncluded = linkedServices.includes(item.service);

                    return (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-gutter-md rounded-lg bg-light-surface-container-lowest/60 dark:bg-dark-surface-container/60 backdrop-blur-md border border-light-outline-variant/40 dark:border-dark-outline-variant/40 p-gutter-md"
                      >
                        <div
                          className="flex items-center gap-gutter-md min-w-0 cursor-pointer"
                          onClick={() => setSelectedMedia(item)}
                        >
                          <PosterImage
                            src={item.posterUrl}
                            alt={item.title}
                            title={item.title}
                            className="w-14 h-20 object-cover rounded-sm shrink-0"
                          />
                          <div className="flex flex-col gap-gutter-xs min-w-0">
                            <div className="flex items-center gap-gutter-sm flex-wrap">
                              <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                                {item.title}
                              </h3>
                              <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container/90 text-light-on-secondary-container tabular-nums">
                                {item.matchScore}% Match
                              </span>
                            </div>
                            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                              {item.year} ·{' '}
                              {item.type === 'series'
                                ? `${item.seasons} Seasons`
                                : formatRuntime(item.runtimeMinutes)}{' '}
                              · {isIncluded ? `Included on ${item.service}` : item.service} ({item.quality})
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-gutter-sm">
                          <button
                            type="button"
                            disabled={isWatched}
                            onClick={() => markWatched(item.id)}
                            className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change ${
                              isWatched
                                ? 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface-variant'
                                : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container'
                            }`}
                          >
                            {isWatched ? 'Watched ✓' : 'Mark Watched (+50 pts)'}
                          </button>
                          {!isWatched && (
                            <button
                              type="button"
                              onClick={() => toggleWatchlist(item.id)}
                              className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest/80 dark:bg-dark-surface-container/80 border border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:border-light-primary font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                            >
                              {inWatchlist ? '✓ Listed' : '+ Watchlist'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  {resultItems.map((item) => {
                    const isWatched = Boolean(watchedMap[item.id]);
                    const inWatchlist = watchlistIds.includes(item.id);
                    const isIncluded = linkedServices.includes(item.service);

                    return (
                      <article
                        key={item.id}
                        className="rounded-lg bg-light-surface-container-lowest/60 dark:bg-dark-surface-container/60 backdrop-blur-md border border-light-outline-variant/40 dark:border-dark-outline-variant/40 p-gutter-md flex flex-col justify-between gap-gutter-md"
                      >
                        <div
                          className="flex gap-gutter-md cursor-pointer"
                          onClick={() => setSelectedMedia(item)}
                        >
                          <PosterImage
                            src={item.posterUrl}
                            alt={item.title}
                            title={item.title}
                            className="w-20 h-24 object-cover rounded-sm shrink-0"
                          />
                          <div className="flex flex-col gap-gutter-xs min-w-0">
                            <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                              {item.title}
                            </h3>
                            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                              {item.year} · {item.type === 'series' ? 'Series' : 'Movie'} ·{' '}
                              {item.type === 'series'
                                ? `${item.seasons} ${item.seasons === 1 ? 'Season' : 'Seasons'}`
                                : formatRuntime(item.runtimeMinutes)}
                            </span>
                            <div className="flex flex-wrap items-center gap-gutter-xs mt-gutter-xs">
                              <span
                                className={`font-label text-label-md px-gutter-sm py-gutter-xs rounded-full ${
                                  isIncluded
                                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                                    : 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                                }`}
                              >
                                {item.service} · {isIncluded ? 'Included' : 'Available'} ({item.quality})
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40 gap-gutter-sm">
                          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                            {item.alsoAvailable}
                          </span>
                          <div className="flex items-center gap-gutter-xs shrink-0">
                            {!isWatched && (
                              <button
                                type="button"
                                onClick={() => toggleWatchlist(item.id)}
                                className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest/80 dark:bg-dark-surface-container/80 border border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:border-light-primary font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                              >
                                {inWatchlist ? '✓ Listed' : '+ Watchlist'}
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {agentLoading && (
          <div className="flex items-center gap-gutter-sm rounded-xl bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/75 backdrop-blur-xl border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-gutter-lg animate-pulse">
            <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary">
              smart_toy
            </span>
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Fetching movie &amp; cast details from IMDb...
            </span>
          </div>
        )}
      </section>
    </div>
  );
};

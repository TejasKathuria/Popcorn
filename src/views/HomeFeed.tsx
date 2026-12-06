import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { MEDIA_CATALOG, formatRuntime } from '../data/catalog';
import { usePopcorn } from '../context/PopcornContext';
import { PosterImage } from '../components/PosterImage';
import { MediaItem } from '../types';
import { fetchGenreSuggestions, searchImdbLive } from '../utils/imdbClient';

export const HomeFeed: React.FC = () => {
  const {
    score,
    streakWeeks,
    linkedServices,
    favoriteGenres,
    watchlistIds,
    watchedMap,
    episodeProgress,
    pointsHistory,
    markWatched,
    markEpisodeWatched,
    toggleWatchlist,
    setActiveView,
    setSelectedMedia,
    getMediaById,
    registerDynamicMedia,
  } = usePopcorn();

  const [onlyMyServices, setOnlyMyServices] = useState(true);
  const [favGenresOnly, setFavGenresOnly] = useState(true);
  const [under2hOnly, setUnder2hOnly] = useState(false);

  const [livePicks, setLivePicks] = useState<MediaItem[]>([]);
  const [loadingPicks, setLoadingPicks] = useState(false);
  const [pickOffset, setPickOffset] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<MediaItem[] | null>(null);

  const loadLivePicks = useCallback(
    async (offsetVal: number) => {
      setLoadingPicks(true);
      try {
        const items = await fetchGenreSuggestions(
          favoriteGenres,
          linkedServices,
          offsetVal
        );
        if (items.length > 0) {
          registerDynamicMedia(items);
          setLivePicks(items);
        }
      } finally {
        setLoadingPicks(false);
      }
    },
    [favoriteGenres, linkedServices, registerDynamicMedia]
  );

  useEffect(() => {
    loadLivePicks(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [favoriteGenres.join(','), linkedServices.join(',')]);

  const watchedCount = Object.keys(watchedMap).length;

  // Merge live genre-matched IMDb picks + local catalog, ranked by favoriteGenres + linkedServices
  const rankedCatalog = useMemo(() => {
    const combinedMap = new Map<string, MediaItem>();
    for (const item of livePicks) {
      combinedMap.set(item.imdbId, item);
    }
    for (const item of MEDIA_CATALOG) {
      if (!combinedMap.has(item.imdbId)) {
        combinedMap.set(item.imdbId, item);
      } else {
        // Prefer rich local entry if it exists, keeping genre boost
        const live = combinedMap.get(item.imdbId)!;
        combinedMap.set(item.imdbId, {
          ...item,
          genres: Array.from(new Set([...item.genres, ...live.genres])).slice(0, 3),
        });
      }
    }

    return Array.from(combinedMap.values())
      .map((item) => {
        const onMyService = linkedServices.includes(item.service);
        const matchingGenres = item.genres.filter((g) =>
          favoriteGenres.includes(g)
        );
        const genreOverlap = matchingGenres.length;
        const computedMatch = Math.min(
          99,
          Math.max(
            76,
            Math.round(
              70 +
                (onMyService ? 10 : 0) +
                genreOverlap * 9 +
                (item.imdbRating - 7) * 3
            )
          )
        );
        return {
          item: { ...item, matchScore: computedMatch },
          onMyService,
          genreOverlap,
          matchingGenres,
          isWatched: Boolean(watchedMap[item.id]),
        };
      })
      .sort((a, b) => {
        if (a.isWatched !== b.isWatched) return a.isWatched ? 1 : -1;
        if (a.genreOverlap !== b.genreOverlap)
          return b.genreOverlap - a.genreOverlap;
        if (a.onMyService !== b.onMyService) return a.onMyService ? -1 : 1;
        return b.item.matchScore - a.item.matchScore;
      });
  }, [livePicks, linkedServices, favoriteGenres, watchedMap]);

  const heroEntry = rankedCatalog[0];
  const heroItem = heroEntry.item;
  const heroIsWatched = Boolean(watchedMap[heroItem.id]);
  const heroInWatchlist = watchlistIds.includes(heroItem.id);

  // Personalized suggestions filtered by active chips
  const suggestions = useMemo(() => {
    return rankedCatalog
      .filter(({ item, onMyService, genreOverlap }) => {
        if (item.id === heroItem.id) return false;
        if (onlyMyServices && linkedServices.length > 0 && !onMyService) {
          return false;
        }
        if (favGenresOnly && favoriteGenres.length > 0 && genreOverlap === 0) {
          return false;
        }
        if (under2hOnly && item.runtimeMinutes >= 120) return false;
        return true;
      })
      .map((entry) => entry.item)
      .slice(0, 3);
  }, [
    rankedCatalog,
    heroItem.id,
    onlyMyServices,
    favGenresOnly,
    under2hOnly,
    linkedServices.length,
    favoriteGenres.length,
  ]);

  // Up Next from Watchlist strip (first 3 watchlist items)
  const upNextItems = useMemo(() => {
    return watchlistIds
      .map((id) => getMediaById(id))
      .filter((m): m is NonNullable<typeof m> => Boolean(m))
      .slice(0, 3);
  }, [watchlistIds, getMediaById]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults(null);
      return;
    }
    setSearching(true);
    try {
      const lower = q.toLowerCase();
      const localMatches = MEDIA_CATALOG.filter(
        (m) =>
          m.title.toLowerCase().includes(lower) ||
          m.genres.some((g) => g.toLowerCase().includes(lower)) ||
          m.cast.some((c) => c.name.toLowerCase().includes(lower))
      );
      const liveMatches = await searchImdbLive(q);
      registerDynamicMedia(liveMatches);

      // Deduplicate by IMDb ID
      const seen = new Set(localMatches.map((m) => m.imdbId));
      const merged = [
        ...localMatches,
        ...liveMatches.filter((m) => !seen.has(m.imdbId)),
      ].slice(0, 6);
      setSearchResults(merged);
    } finally {
      setSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults(null);
  };

  const genreSummary =
    favoriteGenres.length > 0
      ? favoriteGenres.slice(0, 2).join(', ')
      : 'your taste';

  return (
    <div className="flex flex-col gap-section animate-surface-enter">
      {/* Page Header & Search Bar */}
      <header className="flex flex-col gap-gutter-md pb-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Tonight&apos;s Queue
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {watchedCount === 0
                ? `Tailored for ${genreSummary} across your ${linkedServices.length} linked services.`
                : `Curated picks from your ${watchedCount} watched titles & ${genreSummary}.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              aria-pressed={onlyMyServices}
              onClick={() => setOnlyMyServices((v) => !v)}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change border ${
                onlyMyServices
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent'
                  : 'bg-light-surface-container-lowest/70 dark:bg-dark-surface-container/70 backdrop-blur-md text-light-on-surface dark:text-dark-on-surface border-light-outline-variant/50 dark:border-dark-outline-variant/50 hover:border-light-primary'
              }`}
            >
              My Services
            </button>
            <button
              type="button"
              aria-pressed={favGenresOnly}
              onClick={() => setFavGenresOnly((v) => !v)}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change border ${
                favGenresOnly
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent'
                  : 'bg-light-surface-container-lowest/70 dark:bg-dark-surface-container/70 backdrop-blur-md text-light-on-surface dark:text-dark-on-surface border-light-outline-variant/50 dark:border-dark-outline-variant/50 hover:border-light-primary'
              }`}
            >
              My Genres
            </button>
            <button
              type="button"
              aria-pressed={under2hOnly}
              onClick={() => setUnder2hOnly((v) => !v)}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change border ${
                under2hOnly
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent'
                  : 'bg-light-surface-container-lowest/70 dark:bg-dark-surface-container/70 backdrop-blur-md text-light-on-surface dark:text-dark-on-surface border-light-outline-variant/50 dark:border-dark-outline-variant/50 hover:border-light-primary'
              }`}
            >
              Under 2h
            </button>
          </div>
        </div>

        {/* Dedicated Movie / TV Show Search Bar + Search Button */}
        <form
          role="search"
          onSubmit={handleSearch}
          className="w-full flex items-center gap-gutter-sm bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/75 backdrop-blur-xl border border-light-outline-variant/60 dark:border-dark-outline-variant/60 focus-within:border-light-primary dark:focus-within:border-dark-primary rounded-full pl-gutter-lg pr-gutter-xs py-gutter-xs shadow-[0_8px_32px_rgba(25,28,26,0.04)]"
        >
          <span
            className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (!e.target.value.trim()) setSearchResults(null);
            }}
            aria-label="Search movies or TV shows on IMDb"
            placeholder="Search any movie or TV show (e.g. Interstellar, Breaking Bad, Inception)..."
            className="flex-1 bg-transparent border-0 outline-none focus:ring-0 text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant py-gutter-xs"
          />
          {searchResults !== null && (
            <button
              type="button"
              onClick={clearSearch}
              className="px-gutter-sm py-gutter-xs font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface"
            >
              Clear
            </button>
          )}
          <button
            type="submit"
            disabled={searching}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors duration-state-change disabled:opacity-60"
          >
            <span>{searching ? 'Searching...' : 'Search'}</span>
          </button>
        </form>
      </header>

      {/* Live Search Results Panel */}
      {searchResults !== null && (
        <section className="flex flex-col gap-gutter-md rounded-xl bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/75 backdrop-blur-xl border border-light-primary/30 dark:border-dark-primary/30 p-gutter-xl animate-surface-enter">
          <div className="flex items-center justify-between gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Search Results for &ldquo;{searchQuery}&rdquo;
            </h2>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {searchResults.length} {searchResults.length === 1 ? 'match' : 'matches'} · Click for IMDb details
            </span>
          </div>

          {searchResults.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No movies or TV shows found. Try another title.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
              {searchResults.map((item) => {
                const isWatched = Boolean(watchedMap[item.id]);
                const inWatchlist = watchlistIds.includes(item.id);
                return (
                  <article
                    key={item.id}
                    className="rounded-lg bg-light-surface-container-lowest/70 dark:bg-dark-surface-container/70 border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-gutter-md flex flex-col justify-between gap-gutter-md"
                  >
                    <div
                      className="flex gap-gutter-md cursor-pointer"
                      onClick={() => setSelectedMedia(item)}
                    >
                      <PosterImage
                        src={item.posterUrl}
                        alt={item.title}
                        title={item.title}
                        className="w-16 h-24 object-cover rounded-sm shrink-0"
                      />
                      <div className="flex flex-col gap-gutter-xs min-w-0">
                        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary truncate">
                          {item.title}
                        </h3>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {item.year} · {item.type === 'series' ? 'TV Series' : 'Movie'}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                          {item.description}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
                      <button
                        type="button"
                        onClick={() => setSelectedMedia(item)}
                        className="px-gutter-sm py-gutter-xs rounded-full bg-[#F5C518]/90 text-[#111111] font-label text-label-sm font-bold"
                      >
                        About &amp; Cast
                      </button>
                      {!isWatched && (
                        <button
                          type="button"
                          onClick={() => toggleWatchlist(item.id)}
                          className="ml-auto px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:border-light-primary font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                        >
                          {inWatchlist ? '✓ Listed' : '+ Watchlist'}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isWatched}
                        onClick={() => markWatched(item.id)}
                        className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm ${
                          isWatched
                            ? 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface-variant'
                            : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        }`}
                      >
                        {isWatched ? 'Watched ✓' : '+50 pts'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Hero Split: Tonight's Pick + Popcorn Score Breakdown */}
      <section className="grid grid-cols-12 gap-gutter-xl items-stretch">
        {/* Tonight's Pick Hero (7 cols) */}
        <article className="col-span-12 lg:col-span-7 rounded-xl bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/75 backdrop-blur-xl border border-light-outline-variant/50 dark:border-dark-outline-variant/50 shadow-[0_8px_32px_rgba(25,28,26,0.05)] overflow-hidden flex flex-col justify-between">
          <div
            className="relative h-60 w-full bg-light-surface-container dark:bg-dark-surface-container cursor-pointer group"
            onClick={() => setSelectedMedia(heroItem)}
          >
            <PosterImage
              src={heroItem.bannerUrl || heroItem.heroUrl || heroItem.posterUrl}
              alt={`${heroItem.title} scene`}
              title={heroItem.title}
              className="w-full h-full object-cover transition-transform duration-surface-enter group-hover:scale-[1.02]"
            />
            <div className="absolute top-gutter-md left-gutter-md flex items-center gap-gutter-sm">
              <span className="font-label text-label-md px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
                {heroItem.matchScore}% Match · Tonight&apos;s Pick
              </span>
              {!heroItem.isLiveImdbResult && (
                <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full bg-[#F5C518] text-[#111111] font-bold">
                  IMDb {heroItem.imdbRating.toFixed(1)}
                </span>
              )}
            </div>
            <div className="absolute top-gutter-md right-gutter-md">
              <span className="font-mono text-mono-sm px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest/85 dark:bg-dark-surface-container-low/85 backdrop-blur-md text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant/40 dark:border-dark-outline-variant/40">
                {heroItem.service} · {heroItem.quality}
              </span>
            </div>
          </div>

          <div className="p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <button
                type="button"
                onClick={() => setSelectedMedia(heroItem)}
                className="text-left font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors duration-state-change"
              >
                {heroItem.title}
              </button>
              <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {heroItem.year} · {heroItem.genres.slice(0, 2).join(' · ')} ·{' '}
                {heroItem.type === 'series'
                  ? `${heroItem.seasons} ${heroItem.seasons === 1 ? 'Season' : 'Seasons'}`
                  : formatRuntime(heroItem.runtimeMinutes)}
              </p>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
              {heroEntry.matchingGenres.length > 0
                ? `Matched to your favorite ${heroEntry.matchingGenres.join(' & ')} genres on ${heroItem.service}.`
                : heroItem.matchReason}
            </p>
            <footer className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm">
              <button
                type="button"
                disabled={heroIsWatched}
                onClick={() => markWatched(heroItem.id)}
                className={`inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full font-label text-label-lg transition-all duration-state-change ${
                  heroIsWatched
                    ? 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-default'
                    : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  check_circle
                </span>
                <span>{heroIsWatched ? 'Watched ✓' : 'Mark Watched (+50 pts)'}</span>
              </button>

              {!heroIsWatched && (
                <button
                  type="button"
                  onClick={() => toggleWatchlist(heroItem.id)}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-lowest/70 dark:bg-dark-surface-container/70 text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:border-light-primary font-label text-label-lg transition-all duration-state-change"
                >
                  <span>{heroInWatchlist ? '✓ In Watchlist' : '+ Watchlist'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveView('agent')}
                className="ml-auto inline-flex items-center gap-gutter-xs text-light-primary dark:text-dark-primary hover:underline font-label text-label-md"
              >
                <span>Ask Agent</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </footer>
          </div>
        </article>

        {/* Popcorn Score Breakdown Card (5 cols) */}
        <article className="col-span-12 lg:col-span-5 rounded-xl bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/75 backdrop-blur-xl border border-light-outline-variant/50 dark:border-dark-outline-variant/50 shadow-[0_8px_32px_rgba(25,28,26,0.05)] p-gutter-xl flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-lg">
            <header className="flex items-center justify-between">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Popcorn Score
                </span>
                <div className="flex items-center gap-gutter-sm">
                  <span className="font-display text-display-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {score.toLocaleString()}
                  </span>
                  <span className="font-label text-label-lg text-light-secondary dark:text-dark-secondary">
                    pts
                  </span>
                </div>
              </div>
              <div className="w-12 h-12 rounded-full bg-light-secondary-container/90 text-light-on-secondary-container flex items-center justify-center">
                <span
                  className="material-symbols-outlined icon-filled text-[24px]"
                  aria-hidden="true"
                >
                  emoji_events
                </span>
              </div>
            </header>

            {/* Minimal Open Stats Row */}
            <div className="grid grid-cols-3 gap-gutter-md py-gutter-md border-y border-light-outline-variant/40 dark:border-dark-outline-variant/40">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {watchedCount}
                </span>
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Watched
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {watchlistIds.length}
                </span>
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Watchlist
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-headline-md text-light-primary dark:text-dark-primary tabular-nums">
                  {streakWeeks} wk
                </span>
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Streak
                </span>
              </div>
            </div>

            {/* Recent Points Activity */}
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Recent Points
              </span>
              {pointsHistory.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Mark a movie or episode watched to earn your first Popcorn Score points.
                </p>
              ) : (
                <div className="flex flex-col gap-gutter-sm">
                  {pointsHistory.slice(0, 3).map((act) => (
                    <div key={act.id} className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface truncate">
                        {act.label}
                      </span>
                      <span
                        className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                          act.type === 'bonus'
                            ? 'text-light-secondary dark:text-dark-secondary'
                            : 'text-light-primary dark:text-dark-primary'
                        }`}
                      >
                        +{act.points} pts
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Movie +50 · Episode +20
            </span>
            <button
              type="button"
              onClick={() => setActiveView('library')}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
            >
              View History
            </button>
          </div>
        </article>
      </section>

      {/* Personalized Suggestions Grid */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between flex-wrap gap-gutter-sm">
          <div className="flex items-center gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Suggested for You
            </h2>
            <button
              type="button"
              disabled={loadingPicks}
              onClick={() => {
                const next = pickOffset + 1;
                setPickOffset(next);
                loadLivePicks(next);
              }}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/75 border border-light-outline-variant/50 dark:border-dark-outline-variant/50 hover:border-light-primary font-label text-label-sm text-light-primary dark:text-dark-primary transition-colors duration-state-change disabled:opacity-50"
            >
              <span
                className={`material-symbols-outlined text-[15px] ${loadingPicks ? 'animate-spin' : ''}`}
                aria-hidden="true"
              >
                refresh
              </span>
              <span>{loadingPicks ? 'Refreshing...' : 'Refresh Picks'}</span>
            </button>
          </div>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Based on {genreSummary} &amp; your connected services
          </span>
        </div>

        {suggestions.length === 0 ? (
          <div className="rounded-xl bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/75 backdrop-blur-xl border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No titles match all active filter chips right now.
            </p>
            <button
              type="button"
              onClick={() => {
                setOnlyMyServices(false);
                setFavGenresOnly(false);
                setUnder2hOnly(false);
              }}
              className="px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {suggestions.map((item) => {
              const isWatched = Boolean(watchedMap[item.id]);
              const inWatchlist = watchlistIds.includes(item.id);

              return (
                <article
                  key={item.id}
                  className="h-full rounded-xl bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/75 backdrop-blur-xl border border-light-outline-variant/50 dark:border-dark-outline-variant/50 shadow-[0_8px_32px_rgba(25,28,26,0.04)] hover:border-light-primary/40 dark:hover:border-dark-primary/40 p-gutter-lg flex flex-col justify-between gap-gutter-md transition-colors duration-state-change"
                >
                  <div
                    className="flex flex-col gap-gutter-md cursor-pointer"
                    onClick={() => setSelectedMedia(item)}
                  >
                    <div className="flex gap-gutter-md">
                      <PosterImage
                        src={item.posterUrl}
                        alt={`${item.title} poster`}
                        title={item.title}
                        className="w-20 h-28 object-cover rounded-lg shrink-0"
                      />
                      <div className="flex flex-col gap-gutter-xs min-w-0">
                        <div className="flex items-center gap-gutter-xs flex-wrap">
                          <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container/90 text-light-on-secondary-container tabular-nums">
                            {item.matchScore}% Match
                          </span>
                          {!item.isLiveImdbResult && (
                            <span className="font-mono text-mono-sm px-gutter-xs py-0.5 rounded bg-[#F5C518]/90 text-[#111111] font-bold tabular-nums">
                              ★ {item.imdbRating.toFixed(1)}
                            </span>
                          )}
                        </div>
                        <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface truncate hover:text-light-primary dark:hover:text-dark-primary">
                          {item.title}
                        </h3>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {item.year} ·{' '}
                          {item.type === 'series'
                            ? `${item.seasons} ${item.seasons === 1 ? 'Season' : 'Seasons'}`
                            : formatRuntime(item.runtimeMinutes)}
                        </p>
                        <span className="font-label text-label-md text-light-primary dark:text-dark-primary">
                          {item.service}
                        </span>
                      </div>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                      {item.description}
                    </p>
                  </div>

                  <footer className="flex items-center gap-gutter-sm pt-gutter-xs">
                    <button
                      type="button"
                      disabled={isWatched}
                      onClick={() => markWatched(item.id)}
                      className={`flex-1 inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change ${
                        isWatched
                          ? 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container'
                      }`}
                    >
                      {isWatched ? 'Watched ✓' : 'Watched (+50)'}
                    </button>
                    {!isWatched && (
                      <button
                        type="button"
                        onClick={() => toggleWatchlist(item.id)}
                        className="inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest/70 dark:bg-dark-surface-container/70 text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:border-light-primary font-label text-label-md transition-colors duration-state-change"
                      >
                        {inWatchlist ? '✓ Listed' : '+ Watchlist'}
                      </button>
                    )}
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Up Next from Watchlist Strip */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Up Next on Watchlist
          </h2>
          <button
            type="button"
            onClick={() => setActiveView('library')}
            className="font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline"
          >
            View all ({watchlistIds.length})
          </button>
        </div>

        {upNextItems.length === 0 ? (
          <div className="rounded-xl bg-light-surface-container-lowest/70 dark:bg-dark-surface-container-low/75 backdrop-blur-xl border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
            <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Your Watchlist is empty. Add a pick above or search IMDb to queue something for tonight.
            </span>
            <button
              type="button"
              onClick={() => setActiveView('agent')}
              className="px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
            >
              Ask Search Agent
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {upNextItems.map((item) => {
              const ep = episodeProgress[item.id];
              const isSeries = item.type === 'series' && ep;
              return (
                <div
                  key={item.id}
                  className="rounded-xl bg-light-surface-container-lowest/70 dark:bg-dark-surface-container-low/75 backdrop-blur-xl border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-gutter-md flex items-center justify-between gap-gutter-md"
                >
                  <div
                    className="flex items-center gap-gutter-md min-w-0 cursor-pointer"
                    onClick={() => setSelectedMedia(item)}
                  >
                    <PosterImage
                      src={item.posterUrl}
                      alt={item.title}
                      title={item.title}
                      className="w-12 h-16 object-cover rounded-sm shrink-0"
                    />
                    <div className="flex flex-col gap-gutter-xs min-w-0">
                      <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {item.title}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">
                        {item.service} ·{' '}
                        {isSeries
                          ? `S${ep.season} E${ep.episode}`
                          : formatRuntime(item.runtimeMinutes)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      isSeries ? markEpisodeWatched(item.id) : markWatched(item.id)
                    }
                    aria-label={`Mark ${item.title} ${isSeries ? 'episode ' : ''}watched`}
                    className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest/80 dark:bg-dark-surface-container/80 border border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:border-light-primary text-light-primary dark:text-dark-primary font-mono text-mono-sm tabular-nums shrink-0 transition-colors duration-state-change"
                  >
                    {isSeries ? '+20' : '+50'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { usePopcorn } from '../context/PopcornContext';
import { PosterImage } from '../components/PosterImage';
import { MediaItem, StreamingService } from '../types';

type LibraryTab = 'watchlist' | 'watched';
type FilterChip = 'all' | 'series' | 'movie' | 'Apple TV+' | 'Max' | 'Prime Video' | 'Netflix';

const SERVICE_SPINE_COLORS: Record<StreamingService, { bg: string; accent: string; text: string }> = {
  Netflix: { bg: '#181415', accent: '#E50914', text: '#FFFFFF' },
  Max: { bg: '#0B1A5C', accent: '#3B6CFF', text: '#FFFFFF' },
  'Apple TV+': { bg: '#1E1E22', accent: '#A1A1AA', text: '#FFFFFF' },
  'Prime Video': { bg: '#0E2A3D', accent: '#00A8E1', text: '#FFFFFF' },
  'Disney+': { bg: '#0B1E5B', accent: '#38BDF8', text: '#FFFFFF' },
  Hulu: { bg: '#0B1F17', accent: '#1CE783', text: '#FFFFFF' },
  'Paramount+': { bg: '#0A2768', accent: '#2563EB', text: '#FFFFFF' },
};

function chunkIntoShelves<T>(items: T[], size: number): T[][] {
  const shelves: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    shelves.push(items.slice(i, i + size));
  }
  return shelves;
}

export const LibraryView: React.FC = () => {
  const {
    score,
    watchlistIds,
    watchedMap,
    episodeProgress,
    markWatched,
    markEpisodeWatched,
    toggleWatchlist,
    selectedMedia,
    setSelectedMedia,
    getMediaById,
  } = usePopcorn();

  const [tab, setTab] = useState<LibraryTab>('watchlist');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterChip>('all');

  const watchedIds = Object.keys(watchedMap);

  const filterItems = (ids: string[]) => {
    const q = searchQuery.trim().toLowerCase();
    return ids
      .map((id) => getMediaById(id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .filter((item) => {
        if (q) {
          const matchesTitle = item.title.toLowerCase().includes(q);
          const matchesService = item.service.toLowerCase().includes(q);
          if (!matchesTitle && !matchesService) return false;
        }
        if (activeFilter === 'series') return item.type === 'series';
        if (activeFilter === 'movie') return item.type === 'movie';
        if (
          activeFilter === 'Apple TV+' ||
          activeFilter === 'Max' ||
          activeFilter === 'Prime Video' ||
          activeFilter === 'Netflix'
        ) {
          return item.service === activeFilter;
        }
        return true;
      });
  };

  const filteredWatchlist = useMemo(
    () => filterItems(watchlistIds),
    [watchlistIds, searchQuery, activeFilter, getMediaById]
  );

  const filteredWatched = useMemo(
    () => filterItems(watchedIds),
    [watchedIds, searchQuery, activeFilter, getMediaById]
  );

  const activeItems: MediaItem[] =
    tab === 'watchlist' ? filteredWatchlist : filteredWatched;
  const shelves = useMemo(() => chunkIntoShelves(activeItems, 10), [activeItems]);

  const filterChips: Array<{ id: FilterChip; label: string }> = [
    {
      id: 'all',
      label: `All (${tab === 'watchlist' ? watchlistIds.length : watchedIds.length})`,
    },
    { id: 'series', label: 'Series' },
    { id: 'movie', label: 'Movies' },
    { id: 'Apple TV+', label: 'Apple TV+' },
    { id: 'Max', label: 'Max' },
    { id: 'Prime Video', label: 'Prime Video' },
    { id: 'Netflix', label: 'Netflix' },
  ];

  return (
    <div className="flex flex-col gap-gutter-xl animate-surface-enter">
      {/* Page Header */}
      <header className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-sm">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Your Cinema Bookshelf
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            DVD cases stacked on your shelf—click any spine to pull it out for details.
          </p>
        </div>

        {/* Summary Pill */}
        <div className="flex items-center gap-gutter-sm">
          <span className="font-mono text-mono-md px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container/90 text-light-on-secondary-container tabular-nums">
            {score.toLocaleString()} Popcorn pts
          </span>
        </div>
      </header>

      {/* Tabs + Search + Filter Toolbar */}
      <div className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Library views"
            className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container-lowest/70 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant/50 dark:border-dark-outline-variant/50"
          >
            <button
              role="tab"
              type="button"
              id="tab-watchlist"
              aria-selected={tab === 'watchlist'}
              aria-controls="panel-library-shelf"
              onClick={() => setTab('watchlist')}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-lg transition-colors duration-state-change ${
                tab === 'watchlist'
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant/50 dark:border-dark-outline-variant/50 shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                bookmark
              </span>
              <span>Watchlist ({watchlistIds.length})</span>
            </button>

            <button
              role="tab"
              type="button"
              id="tab-watched"
              aria-selected={tab === 'watched'}
              aria-controls="panel-library-shelf"
              onClick={() => setTab('watched')}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-lg transition-colors duration-state-change ${
                tab === 'watched'
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant/50 dark:border-dark-outline-variant/50 shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                check_circle
              </span>
              <span>Watched ({watchedIds.length})</span>
            </button>
          </div>

          {/* Searchbar */}
          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="w-full md:w-80 flex items-center gap-gutter-sm bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant/50 dark:border-dark-outline-variant/50 focus-within:border-light-primary dark:focus-within:border-dark-primary rounded-full px-gutter-md py-gutter-xs"
          >
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Filter your shelf"
              placeholder="Filter by title or service..."
              className="flex-1 bg-transparent border-0 outline-none focus:ring-0 text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant py-gutter-xs"
            />
          </form>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-gutter-sm">
          {filterChips.map((chip) => {
            const active = activeFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveFilter(chip.id)}
                className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-md border transition-colors duration-state-change ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent'
                    : 'bg-light-surface-container-lowest/70 dark:bg-dark-surface-container-low/75 backdrop-blur-md text-light-on-surface dark:text-dark-on-surface border-light-outline-variant/50 dark:border-dark-outline-variant/50 hover:border-light-primary'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* DVD Bookcase Container */}
      <section
        role="tabpanel"
        id="panel-library-shelf"
        aria-labelledby={tab === 'watchlist' ? 'tab-watchlist' : 'tab-watched'}
        className="rounded-xl bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/80 backdrop-blur-xl border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-[0_12px_40px_rgba(25,28,26,0.06)] p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-xl"
      >
        {shelves.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-gutter-xl pb-gutter-sm gap-gutter-md">
            <span
              className="material-symbols-outlined text-[36px] text-light-on-surface-variant/60 dark:text-dark-on-surface-variant/60"
              aria-hidden="true"
            >
              shelves
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
              {tab === 'watchlist'
                ? 'This shelf is empty. Add movies or series from Tonight’s Queue or Search.'
                : 'No watched DVD cases on this shelf yet. Mark a title watched to rack it here!'}
            </p>
            <div
              className="w-full h-4 rounded-md mt-gutter-sm"
              style={{
                background:
                  'linear-gradient(180deg, #B57A52 0%, #844F2E 45%, #58311A 100%)',
                boxShadow: '0 8px 18px rgba(45, 22, 10, 0.25)',
                borderTop: '1px solid rgba(255, 214, 178, 0.35)',
              }}
            />
          </div>
        ) : (
          shelves.map((shelfItems, shelfIdx) => (
            <div key={shelfIdx} className="flex flex-col">
              {/* Row of Upright DVD Case Spines */}
              <div className="flex flex-wrap items-end gap-1.5 sm:gap-2 px-gutter-sm pt-gutter-md">
                {shelfItems.map((item, idx) => {
                  const ep = episodeProgress[item.id];
                  const isSeries = item.type === 'series' && ep;
                  const rec = watchedMap[item.id];
                  const spine = SERVICE_SPINE_COLORS[item.service];
                  // Slight natural height variation like real DVD/Blu-ray cases
                  const heightClass =
                    idx % 3 === 0
                      ? 'h-60 sm:h-64'
                      : idx % 3 === 1
                        ? 'h-[232px] sm:h-[248px]'
                        : 'h-60 sm:h-[252px]';

                  return (
                    <div
                      key={item.id}
                      className="group relative flex flex-col items-center"
                    >
                      {/* Upright DVD Case Spine */}
                      <button
                        type="button"
                        onClick={(e) => setSelectedMedia(item, e.currentTarget)}
                        title={`${item.title} (${item.year}) · ${item.service}`}
                        className={`relative w-12 sm:w-14 ${heightClass} rounded-t-[4px] rounded-b-[2px] flex flex-col items-center justify-between py-2 px-1 overflow-hidden border-x border-t border-white/15 shadow-[3px_0_10px_rgba(0,0,0,0.32)] group-hover:-translate-y-4 group-hover:scale-[1.04] group-hover:z-20 group-hover:shadow-[0_14px_26px_rgba(0,0,0,0.45)] transition-all duration-surface-enter cursor-pointer ${
                          selectedMedia?.id === item.id ? 'opacity-20 scale-95' : ''
                        }`}
                        style={{
                          background: `linear-gradient(90deg, rgba(255,255,255,0.14) 0%, ${spine.bg} 18%, ${spine.bg} 82%, rgba(0,0,0,0.45) 100%)`,
                          color: spine.text,
                        }}
                      >
                        {/* Top Plastic DVD Case Cap & Service Accent */}
                        <div className="w-full flex flex-col items-center gap-1 shrink-0">
                          <div
                            className="w-full h-1.5 rounded-full"
                            style={{ backgroundColor: spine.accent }}
                          />
                          <span className="font-mono text-[8px] uppercase tracking-wider opacity-80">
                            {item.quality.includes('4K') ? '4K' : 'DVD'}
                          </span>
                        </div>

                        {/* Vertical Spine Title */}
                        <div className="flex-1 flex items-center justify-center min-h-0 py-1 overflow-hidden">
                          <span
                            className="font-title font-semibold text-[11px] sm:text-xs tracking-wide whitespace-nowrap truncate max-h-full"
                            style={{
                              writingMode: 'vertical-rl',
                              transform: 'rotate(180deg)',
                            }}
                          >
                            {item.title}
                          </span>
                        </div>

                        {/* Bottom Mini Cover Thumbnail & Year / Rating */}
                        <div className="w-full flex flex-col items-center gap-1 shrink-0">
                          <PosterImage
                            src={item.posterUrl}
                            alt={item.title}
                            title={item.title}
                            className="w-8 h-10 object-cover rounded-[2px] border border-white/25"
                          />
                          <span className="font-mono text-[9px] tabular-nums opacity-80">
                            {tab === 'watched' && rec
                              ? `★${rec.rating.toFixed(0)}`
                              : isSeries
                                ? `E${ep.episode}`
                                : item.year}
                          </span>
                        </div>
                      </button>

                      {/* Quick Action Pill on Hover */}
                      <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 pointer-events-none group-hover:pointer-events-auto absolute -top-9 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 bg-light-inverse-surface dark:bg-dark-inverse-surface text-light-inverse-on-surface dark:text-dark-inverse-on-surface px-2 py-1 rounded-full shadow-lg whitespace-nowrap transition-opacity duration-state-change">
                        {tab === 'watchlist' ? (
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                isSeries
                                  ? markEpisodeWatched(item.id)
                                  : markWatched(item.id);
                              }}
                              className="font-label text-[10px] hover:text-light-secondary-container"
                            >
                              {isSeries ? `+E${ep.episode}` : 'Watched'}
                            </button>
                            <span className="opacity-40">·</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleWatchlist(item.id);
                              }}
                              aria-label={`Remove ${item.title}`}
                              className="font-label text-[10px] hover:text-dark-error"
                            >
                              ✕
                            </button>
                          </>
                        ) : (
                          <span className="font-mono text-[10px]">
                            ★ {(rec?.rating || 5).toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Warm Walnut Wooden Shelf Plank */}
              <div
                className="w-full h-4 rounded-md"
                style={{
                  background:
                    'linear-gradient(180deg, #B57A52 0%, #844F2E 45%, #58311A 100%)',
                  boxShadow: '0 8px 18px rgba(45, 22, 10, 0.25)',
                  borderTop: '1px solid rgba(255, 214, 178, 0.35)',
                }}
              />
            </div>
          ))
        )}
      </section>
    </div>
  );
};

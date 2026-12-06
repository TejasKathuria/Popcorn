import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AgentMessage,
  AppView,
  EpisodeProgress,
  MediaItem,
  PointsActivity,
  StreamingService,
  WatchedRecord,
} from '../types';
import { MEDIA_CATALOG } from '../data/catalog';
import { runPopcornAgent } from '../utils/agentEngine';
import { searchImdbLive, findSimilarLive } from '../utils/imdbClient';

interface PersistedState {
  score: number;
  streakWeeks: number;
  linkedServices: StreamingService[];
  favoriteGenres: string[];
  watchlistIds: string[];
  watchedMap: Record<string, WatchedRecord>;
  episodeProgress: Record<string, EpisodeProgress>;
  pointsHistory: PointsActivity[];
  darkMode: boolean;
  needsServiceOnboarding?: boolean;
}

const STORAGE_KEY = 'popcorn_tracker_state_v1';

const FRESH_USER_STATE: PersistedState = {
  score: 0,
  streakWeeks: 0,
  linkedServices: [],
  favoriteGenres: [],
  watchlistIds: [],
  watchedMap: {},
  episodeProgress: {},
  pointsHistory: [],
  darkMode: false,
  needsServiceOnboarding: true,
};

const INITIAL_AGENT_THREAD: AgentMessage[] = [];

export interface OriginRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface PopcornContextValue extends PersistedState {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  selectedMedia: MediaItem | null;
  selectedMediaOrigin: OriginRect | null;
  setSelectedMedia: (item: MediaItem | null, originEl?: HTMLElement | null) => void;
  getMediaById: (id: string) => MediaItem | undefined;
  registerDynamicMedia: (items: MediaItem[]) => void;
  agentThread: AgentMessage[];
  agentLoading: boolean;
  askAgent: (query: string) => Promise<void>;
  markWatched: (mediaId: string) => void;
  markEpisodeWatched: (mediaId: string) => void;
  toggleWatchlist: (mediaId: string) => void;
  rateWatched: (mediaId: string, rating: number) => void;
  toggleService: (service: StreamingService) => void;
  toggleGenre: (genre: string) => void;
  completeServiceOnboarding: (services: StreamingService[], genres: string[]) => void;
  toggleDarkMode: () => void;
  resetDemoData: () => void;
  levelInfo: {
    level: number;
    ptsToNext: number;
    progressPct: number;
  };
  toastMessage: string | null;
}

const PopcornContext = createContext<PopcornContextValue | null>(null);

function computeLevelInfo(score: number) {
  const thresholds = [0, 300, 700, 1150, 1800, 2500, 3500];
  let level = 1;
  for (let i = 1; i < thresholds.length; i++) {
    if (score >= thresholds[i]) {
      level = i + 1;
    }
  }
  const currentFloor = thresholds[Math.min(level - 1, thresholds.length - 1)];
  const nextCeil = thresholds[Math.min(level, thresholds.length - 1)] || currentFloor + 1000;
  const ptsToNext = Math.max(0, nextCeil - score);
  const progressPct = Math.min(
    100,
    Math.max(8, Math.round((score / nextCeil) * 100))
  );
  return { level, ptsToNext, progressPct };
}

export const PopcornProvider: React.FC<{
  userId: string;
  isNewUser?: boolean;
  onOnboardingComplete?: () => void;
  children: React.ReactNode;
}> = ({ userId, isNewUser = false, onOnboardingComplete, children }) => {
  const storageKey = `${STORAGE_KEY}_${userId}`;
  const [state, setState] = useState<PersistedState>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        return { ...FRESH_USER_STATE, ...JSON.parse(raw) };
      }
    } catch {
      // ignore storage errors
    }
    return {
      ...FRESH_USER_STATE,
      needsServiceOnboarding: isNewUser || true,
    };
  });

  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedMedia, setSelectedMediaState] = useState<MediaItem | null>(null);
  const [selectedMediaOrigin, setSelectedMediaOrigin] = useState<OriginRect | null>(null);

  const setSelectedMedia = (item: MediaItem | null, originEl?: HTMLElement | null) => {
    if (item && originEl) {
      const r = originEl.getBoundingClientRect();
      setSelectedMediaOrigin({
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
      });
    } else {
      setSelectedMediaOrigin(null);
    }
    setSelectedMediaState(item);
  };
  const [dynamicCatalog, setDynamicCatalog] = useState<Record<string, MediaItem>>({});
  const [agentThread, setAgentThread] = useState<AgentMessage[]>(INITIAL_AGENT_THREAD);
  const [agentLoading, setAgentLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const getMediaById = (id: string): MediaItem | undefined => {
    return MEDIA_CATALOG.find((m) => m.id === id) || dynamicCatalog[id];
  };

  const registerDynamicMedia = (items: MediaItem[]) => {
    if (items.length === 0) return;
    setDynamicCatalog((prev) => {
      const next = { ...prev };
      for (const item of items) {
        next[item.id] = item;
      }
      return next;
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state, storageKey]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const formatToday = () =>
    new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const markWatched = (mediaId: string) => {
    const item = getMediaById(mediaId);
    if (!item) return;

    setState((prev) => {
      if (prev.watchedMap[mediaId]) return prev;
      const pts = 50;
      const nextWatchlist = prev.watchlistIds.filter((id) => id !== mediaId);
      return {
        ...prev,
        score: prev.score + pts,
        watchlistIds: nextWatchlist,
        watchedMap: {
          ...prev.watchedMap,
          [mediaId]: {
            watchedAt: formatToday(),
            rating: 5.0,
            pointsEarned: pts,
          },
        },
        pointsHistory: [
          {
            id: `act-${Date.now()}`,
            label: item.title,
            points: pts,
            type: 'movie' as const,
            timestamp: formatToday(),
          },
          ...prev.pointsHistory,
        ].slice(0, 12),
      };
    });
    showToast(`Marked "${item.title}" watched (+50 pts)`);
  };

  const markEpisodeWatched = (mediaId: string) => {
    const item = getMediaById(mediaId);
    if (!item) return;

    setState((prev) => {
      const progress = prev.episodeProgress[mediaId] || {
        season: 1,
        episode: 1,
        totalInSeason: item.episodesPerSeason || 10,
      };
      const pts = 20;
      const label = `${item.title} · S${progress.season} E${progress.episode}`;
      const isSeasonComplete = progress.episode >= progress.totalInSeason;

      const nextProgress = { ...prev.episodeProgress };
      let nextWatchlist = prev.watchlistIds;
      const nextWatchedMap = { ...prev.watchedMap };

      if (isSeasonComplete) {
        nextWatchlist = prev.watchlistIds.filter((id) => id !== mediaId);
        nextWatchedMap[mediaId] = {
          watchedAt: formatToday(),
          rating: 5.0,
          pointsEarned: (prev.watchedMap[mediaId]?.pointsEarned || 0) + pts,
        };
      } else {
        nextProgress[mediaId] = {
          ...progress,
          episode: progress.episode + 1,
        };
      }

      return {
        ...prev,
        score: prev.score + pts,
        watchlistIds: nextWatchlist,
        watchedMap: nextWatchedMap,
        episodeProgress: nextProgress,
        pointsHistory: [
          {
            id: `act-${Date.now()}`,
            label,
            points: pts,
            type: 'episode' as const,
            timestamp: formatToday(),
          },
          ...prev.pointsHistory,
        ].slice(0, 12),
      };
    });
    showToast(`Logged episode of ${item.title} (+20 pts)`);
  };

  const toggleWatchlist = (mediaId: string) => {
    const item = getMediaById(mediaId);
    if (!item) return;
    const isRemoving = state.watchlistIds.includes(mediaId);
    setState((prev) => ({
      ...prev,
      watchlistIds: isRemoving
        ? prev.watchlistIds.filter((id) => id !== mediaId)
        : [mediaId, ...prev.watchlistIds],
    }));
    showToast(
      isRemoving
        ? `Removed "${item.title}" from Watchlist`
        : `Added "${item.title}" to Watchlist`
    );
  };

  const rateWatched = (mediaId: string, rating: number) => {
    setState((prev) => {
      const existing = prev.watchedMap[mediaId];
      if (!existing) return prev;
      return {
        ...prev,
        watchedMap: {
          ...prev.watchedMap,
          [mediaId]: { ...existing, rating },
        },
      };
    });
  };

  const toggleService = (service: StreamingService) => {
    setState((prev) => {
      const exists = prev.linkedServices.includes(service);
      if (exists && prev.linkedServices.length === 1) return prev;
      return {
        ...prev,
        linkedServices: exists
          ? prev.linkedServices.filter((s) => s !== service)
          : [...prev.linkedServices, service],
      };
    });
  };

  const toggleGenre = (genre: string) => {
    setState((prev) => {
      const exists = prev.favoriteGenres.includes(genre);
      return {
        ...prev,
        favoriteGenres: exists
          ? prev.favoriteGenres.filter((g) => g !== genre)
          : [...prev.favoriteGenres, genre],
      };
    });
  };

  const completeServiceOnboarding = (services: StreamingService[], genres: string[]) => {
    setState((prev) => ({
      ...prev,
      linkedServices: services,
      favoriteGenres: genres,
      needsServiceOnboarding: false,
    }));
    onOnboardingComplete?.();
    showToast(
      `Saved ${services.length} ${services.length === 1 ? 'service' : 'services'} & ${genres.length} ${genres.length === 1 ? 'genre' : 'genres'}`
    );
  };

  const toggleDarkMode = () => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const resetDemoData = () => {
    setState(FRESH_USER_STATE);
    setAgentThread(INITIAL_AGENT_THREAD);
    showToast('Reset your Popcorn library');
  };

  const askAgent = async (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    const userMsg: AgentMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setAgentThread((prev) => [...prev, userMsg]);
    setAgentLoading(true);

    try {
      const q = trimmed.toLowerCase();
      const hasLocalTitle = MEDIA_CATALOG.some(
        (m) => q.includes(m.title.toLowerCase()) || (m.id === 'dune-part-two' && q.includes('dune'))
      );

      // 1. Handle "similar to <X>" or "movies like <X>" for titles outside starter catalog
      const similarMatch = trimmed.match(
        /(?:similar to|movies? like|shows? like|series like|like)\s+(.+?)(?:[?!.]|$)/i
      );
      if (similarMatch && !hasLocalTitle) {
        const refTitle = similarMatch[1]
          .replace(/\b(on my services|under \d+h|in 4k)\b/gi, '')
          .trim();
        if (refTitle) {
          const { reference, recommendations, summary } = await findSimilarLive(
            refTitle,
            state.linkedServices
          );
          if (reference && recommendations.length > 0) {
            registerDynamicMedia([reference, ...recommendations]);
            const simReply: AgentMessage = {
              id: `agent-${Date.now()}`,
              role: 'agent',
              reportTitle: `Popcorn Agent · Similar to ${reference.title}`,
              text: summary,
              layout: 'grid',
              resultIds: recommendations.map((m) => m.id),
            };
            setAgentThread((prev) => [...prev, simReply]);
            return;
          }
        }
      }

      const isFilterQuery =
        q.includes('under 2h') ||
        q.includes('my service') ||
        q.includes('sci-fi') ||
        q.includes('movies on') ||
        q.includes('similar to');

      if (!hasLocalTitle && !isFilterQuery) {
        const cleanQuery = trimmed
          .replace(
            /^(where can i (watch|stream)|find|search|tell me about|about|cast of|who is in|imdb)\s+/i,
            ''
          )
          .replace(/[?!.]+$/, '')
          .trim();
        const liveItems = await searchImdbLive(
          cleanQuery || trimmed,
          state.linkedServices
        );
        if (liveItems.length > 0) {
          registerDynamicMedia(liveItems);
          const liveReply: AgentMessage = {
            id: `agent-${Date.now()}`,
            role: 'agent',
            reportTitle: 'Popcorn Agent · Live IMDb Results',
            text: `Found ${liveItems.length} ${liveItems.length === 1 ? 'title' : 'titles'} on IMDb for "${cleanQuery || trimmed}". Click any card for banner, cast, and synopsis.`,
            layout: liveItems.length <= 2 ? 'compact' : 'grid',
            resultIds: liveItems.map((m) => m.id),
          };
          setAgentThread((prev) => [...prev, liveReply]);
          return;
        }
      }

      const agentReply = runPopcornAgent({
        query: trimmed,
        linkedServices: state.linkedServices,
      });
      setAgentThread((prev) => [...prev, agentReply]);
    } finally {
      setAgentLoading(false);
    }
  };

  const levelInfo = computeLevelInfo(state.score);

  return (
    <PopcornContext.Provider
      value={{
        ...state,
        activeView,
        setActiveView,
        selectedMedia,
        selectedMediaOrigin,
        setSelectedMedia,
        getMediaById,
        registerDynamicMedia,
        agentThread,
        agentLoading,
        askAgent,
        markWatched,
        markEpisodeWatched,
        toggleWatchlist,
        rateWatched,
        toggleService,
        toggleGenre,
        completeServiceOnboarding,
        toggleDarkMode,
        resetDemoData,
        levelInfo,
        toastMessage,
      }}
    >
      {children}
    </PopcornContext.Provider>
  );
};

export function usePopcorn() {
  const ctx = useContext(PopcornContext);
  if (!ctx) throw new Error('usePopcorn must be used within PopcornProvider');
  return ctx;
}

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AgentMessage,
  AppView,
  EpisodeProgress,
  FriendProfile,
  FriendRequest,
  MediaItem,
  PointsActivity,
  StreamingService,
  WatchedRecord,
} from '../types';
import { MEDIA_CATALOG } from '../data/catalog';
import { runPopcornAgent } from '../utils/agentEngine';
import { findSimilarLive, searchImdbLive } from '../utils/imdbClient';
import {
  claimUsername,
  fetchFriendsProfiles,
  fetchUserFriendRequests,
  isUsernameAvailable,
  loadUserDoc,
  respondFriendRequestDoc,
  saveUserDoc,
  searchPopcornUsers,
  sendFriendRequestDoc,
} from '../utils/userFirestore';

interface PersistedState {
  username: string;
  score: number;
  streakWeeks: number;
  linkedServices: StreamingService[];
  favoriteGenres: string[];
  watchlistIds: string[];
  watchedMap: Record<string, WatchedRecord>;
  episodeProgress: Record<string, EpisodeProgress>;
  pointsHistory: PointsActivity[];
  dynamicCatalog: Record<string, MediaItem>;
  friendUids: string[];
  darkMode: boolean;
  needsServiceOnboarding?: boolean;
}

const STORAGE_KEY = 'popcorn_tracker_state_v1';

const FRESH_USER_STATE: PersistedState = {
  username: '',
  score: 0,
  streakWeeks: 0,
  linkedServices: [],
  favoriteGenres: [],
  watchlistIds: [],
  watchedMap: {},
  episodeProgress: {},
  pointsHistory: [],
  dynamicCatalog: {},
  friendUids: [],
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
  updateUsername: (newUsername: string) => Promise<{ ok: boolean; error?: string }>;
  completeServiceOnboarding: (
    services: StreamingService[],
    genres: string[],
    username: string
  ) => void;
  toggleDarkMode: () => void;
  resetDemoData: () => void;
  friends: FriendProfile[];
  friendsLoading: boolean;
  incomingRequests: FriendRequest[];
  sentRequests: FriendRequest[];
  searchUsers: (query: string) => Promise<FriendProfile[]>;
  sendFriendRequest: (friend: FriendProfile) => Promise<void>;
  acceptFriendRequest: (req: FriendRequest) => Promise<void>;
  declineFriendRequest: (req: FriendRequest) => Promise<void>;
  removeFriend: (friendUid: string) => void;
  refreshFriends: () => Promise<void>;
  levelInfo: {
    level: number;
    ptsToNext: number;
    progressPct: number;
  };
  toastMessage: string | null;
}

const PopcornContext = createContext<PopcornContextValue | null>(null);

export function computeLevelInfo(score: number) {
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
  user: User;
  isNewUser?: boolean;
  onOnboardingComplete?: () => void;
  children: React.ReactNode;
}> = ({ user, isNewUser = false, onOnboardingComplete, children }) => {
  const userId = user.uid;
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

  const [cloudLoaded, setCloudLoaded] = useState(false);
  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedMedia, setSelectedMediaState] = useState<MediaItem | null>(null);
  const [selectedMediaOrigin, setSelectedMediaOrigin] = useState<OriginRect | null>(null);
  const [agentThread, setAgentThread] = useState<AgentMessage[]>(INITIAL_AGENT_THREAD);
  const [agentLoading, setAgentLoading] = useState(false);
  const [friends, setFriends] = useState<FriendProfile[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<FriendRequest[]>([]);
  const [sentRequests, setSentRequests] = useState<FriendRequest[]>([]);
  const [friendsLoading, setFriendsLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load user's cloud profile from Firestore on sign-in
  useEffect(() => {
    let cancelled = false;
    loadUserDoc(userId).then((cloudData) => {
      if (cancelled) return;
      if (cloudData) {
        setState((prev) => ({
          ...prev,
          username:
            typeof cloudData.username === 'string' ? cloudData.username : prev.username,
          score: typeof cloudData.score === 'number' ? cloudData.score : prev.score,
          streakWeeks:
            typeof cloudData.streakWeeks === 'number'
              ? cloudData.streakWeeks
              : prev.streakWeeks,
          linkedServices: Array.isArray(cloudData.linkedServices)
            ? (cloudData.linkedServices as StreamingService[])
            : prev.linkedServices,
          favoriteGenres: Array.isArray(cloudData.favoriteGenres)
            ? (cloudData.favoriteGenres as string[])
            : prev.favoriteGenres,
          watchlistIds: Array.isArray(cloudData.watchlistIds)
            ? (cloudData.watchlistIds as string[])
            : prev.watchlistIds,
          watchedMap:
            (cloudData.watchedMap as Record<string, WatchedRecord>) || prev.watchedMap,
          episodeProgress:
            (cloudData.episodeProgress as Record<string, EpisodeProgress>) ||
            prev.episodeProgress,
          pointsHistory: Array.isArray(cloudData.pointsHistory)
            ? (cloudData.pointsHistory as PointsActivity[])
            : prev.pointsHistory,
          dynamicCatalog:
            (cloudData.dynamicCatalog as Record<string, MediaItem>) ||
            prev.dynamicCatalog,
          friendUids: Array.isArray(cloudData.friendUids)
            ? (cloudData.friendUids as string[])
            : prev.friendUids,
          needsServiceOnboarding:
            typeof cloudData.needsServiceOnboarding === 'boolean'
              ? cloudData.needsServiceOnboarding
              : prev.needsServiceOnboarding,
        }));
      }
      setCloudLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Persist to localStorage + Firestore whenever state changes
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }

    if (!cloudLoaded) return;

    const displayName =
      user.displayName || user.email?.split('@')[0] || 'Popcorn Member';
    saveUserDoc(userId, {
      uid: userId,
      username: state.username,
      displayName,
      email: user.email || '',
      photoURL: user.photoURL || null,
      score: state.score,
      streakWeeks: state.streakWeeks,
      linkedServices: state.linkedServices,
      favoriteGenres: state.favoriteGenres,
      watchlistIds: state.watchlistIds,
      watchedMap: state.watchedMap,
      episodeProgress: state.episodeProgress,
      pointsHistory: state.pointsHistory,
      dynamicCatalog: state.dynamicCatalog,
      friendUids: state.friendUids,
      needsServiceOnboarding: Boolean(state.needsServiceOnboarding),
      updatedAt: Date.now(),
    });
  }, [state, storageKey, cloudLoaded, userId, user.displayName, user.email, user.photoURL]);

  // Sync dark mode class
  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  // Load friend requests & profiles
  const refreshFriends = useCallback(async () => {
    setFriendsLoading(true);
    try {
      const { incoming, sent, acceptedFriendUids } = await fetchUserFriendRequests(userId);
      setIncomingRequests(incoming);
      setSentRequests(sent);

      const allFriendUids = Array.from(
        new Set([...state.friendUids, ...acceptedFriendUids])
      );
      if (allFriendUids.length === 0) {
        setFriends([]);
        return;
      }
      const list = await fetchFriendsProfiles(allFriendUids);
      setFriends(list);
    } finally {
      setFriendsLoading(false);
    }
  }, [state.friendUids, userId]);

  useEffect(() => {
    refreshFriends();
  }, [refreshFriends]);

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

  const getMediaById = useCallback(
    (id: string): MediaItem | undefined => {
      if (MEDIA_CATALOG.find((m) => m.id === id)) {
        return MEDIA_CATALOG.find((m) => m.id === id);
      }
      if (state.dynamicCatalog[id]) {
        return state.dynamicCatalog[id];
      }
      for (const f of friends) {
        if (f.dynamicCatalog?.[id]) return f.dynamicCatalog[id];
      }
      return undefined;
    },
    [state.dynamicCatalog, friends]
  );

  const registerDynamicMedia = useCallback((items: MediaItem[]) => {
    if (items.length === 0) return;
    setState((prev) => {
      let changed = false;
      const nextDynamic = { ...prev.dynamicCatalog };
      for (const item of items) {
        if (!nextDynamic[item.id]) {
          nextDynamic[item.id] = item;
          changed = true;
        }
      }
      return changed ? { ...prev, dynamicCatalog: nextDynamic } : prev;
    });
  }, []);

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
      const nextDynamic = prev.dynamicCatalog[mediaId]
        ? prev.dynamicCatalog
        : { ...prev.dynamicCatalog, [mediaId]: item };

      return {
        ...prev,
        score: prev.score + pts,
        streakWeeks: Math.max(1, prev.streakWeeks),
        watchlistIds: nextWatchlist,
        dynamicCatalog: nextDynamic,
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
        streakWeeks: Math.max(1, prev.streakWeeks),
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
      dynamicCatalog: prev.dynamicCatalog[mediaId]
        ? prev.dynamicCatalog
        : { ...prev.dynamicCatalog, [mediaId]: item },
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

  const updateUsername = async (
    newUsername: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const clean = newUsername.trim().toLowerCase().replace(/^@/, '');
    if (!/^[a-z0-9_]{3,20}$/.test(clean)) {
      return {
        ok: false,
        error: 'Username must be 3–20 letters, numbers, or underscores.',
      };
    }
    if (clean === state.username) {
      return { ok: true };
    }
    const available = await isUsernameAvailable(clean, userId);
    if (!available) {
      return {
        ok: false,
        error: `@${clean} is already taken. Try another username.`,
      };
    }
    await claimUsername(clean, userId);
    setState((prev) => ({
      ...prev,
      username: clean,
    }));
    showToast(`Username updated to @${clean}`);
    return { ok: true };
  };

  const completeServiceOnboarding = (
    services: StreamingService[],
    genres: string[],
    username: string
  ) => {
    const cleanUsername = username.trim().toLowerCase().replace(/^@/, '');
    claimUsername(cleanUsername, userId);
    setState((prev) => ({
      ...prev,
      username: cleanUsername,
      linkedServices: services,
      favoriteGenres: genres,
      needsServiceOnboarding: false,
    }));
    onOnboardingComplete?.();
    showToast(`Welcome @${cleanUsername}!`);
  };

  const toggleDarkMode = () => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const resetDemoData = () => {
    setState(FRESH_USER_STATE);
    setAgentThread(INITIAL_AGENT_THREAD);
    showToast('Reset your Popcorn library');
  };

  const searchUsers = async (queryText: string): Promise<FriendProfile[]> => {
    return searchPopcornUsers(queryText, userId);
  };

  const sendFriendRequest = async (target: FriendProfile) => {
    if (target.uid === userId) return;
    const displayName =
      user.displayName || user.email?.split('@')[0] || 'Popcorn Member';
    const created = await sendFriendRequestDoc({
      fromUid: userId,
      fromUsername: state.username,
      fromDisplayName: displayName,
      fromPhotoURL: user.photoURL || null,
      to: target,
    });
    if (created) {
      setSentRequests((prev) =>
        prev.some((r) => r.id === created.id) ? prev : [created, ...prev]
      );
      showToast(
        `Friend request sent to ${target.username ? `@${target.username}` : target.displayName}`
      );
    } else {
      showToast('Could not send request. Check Firestore rules.');
    }
  };

  const acceptFriendRequest = async (req: FriendRequest) => {
    const ok = await respondFriendRequestDoc(req.id, 'accepted');
    if (ok) {
      setIncomingRequests((prev) => prev.filter((r) => r.id !== req.id));
      setState((prev) => ({
        ...prev,
        friendUids: prev.friendUids.includes(req.fromUid)
          ? prev.friendUids
          : [...prev.friendUids, req.fromUid],
      }));
      await refreshFriends();
      showToast(
        `Accepted ${req.fromUsername ? `@${req.fromUsername}` : req.fromDisplayName}!`
      );
    }
  };

  const declineFriendRequest = async (req: FriendRequest) => {
    const ok = await respondFriendRequestDoc(req.id, 'declined');
    if (ok) {
      setIncomingRequests((prev) => prev.filter((r) => r.id !== req.id));
      showToast('Declined friend request');
    }
  };

  const removeFriend = (friendUid: string) => {
    setState((prev) => ({
      ...prev,
      friendUids: prev.friendUids.filter((id) => id !== friendUid),
    }));
    setFriends((prev) => prev.filter((f) => f.uid !== friendUid));
    showToast('Removed friend');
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
        updateUsername,
        completeServiceOnboarding,
        toggleDarkMode,
        resetDemoData,
        friends,
        friendsLoading,
        incomingRequests,
        sentRequests,
        searchUsers,
        sendFriendRequest,
        acceptFriendRequest,
        declineFriendRequest,
        removeFriend,
        refreshFriends,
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

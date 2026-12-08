export type StreamingService =
  | 'Max'
  | 'Apple TV+'
  | 'Prime Video'
  | 'Netflix'
  | 'Paramount+'
  | 'Hulu'
  | 'Disney+';

export type MediaType = 'movie' | 'series';

export interface CastMember {
  name: string;
  role?: string;
}

export interface MediaItem {
  id: string;
  imdbId: string;
  imdbRating: number;
  title: string;
  type: MediaType;
  year: number;
  genres: string[];
  runtimeMinutes: number;
  seasons?: number;
  totalEpisodes?: number;
  episodesPerSeason?: number;
  service: StreamingService;
  quality: string;
  alsoAvailable: string;
  matchScore: number;
  description: string;
  about: string;
  directorOrCreator: string;
  cast: CastMember[];
  matchReason: string;
  posterUrl: string;
  bannerUrl: string;
  heroUrl?: string;
  isLiveImdbResult?: boolean;
}

export interface EpisodeProgress {
  season: number;
  episode: number;
  totalInSeason: number;
}

export interface WatchedRecord {
  watchedAt: string;
  rating: number;
  pointsEarned: number;
}

export interface PointsActivity {
  id: string;
  label: string;
  points: number;
  type: 'movie' | 'episode' | 'bonus';
  timestamp: string;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'agent';
  text: string;
  reportTitle?: string;
  layout?: 'grid' | 'compact';
  resultIds?: string[];
}

export type AppView = 'home' | 'library' | 'friends' | 'agent';

export interface FriendProfile {
  uid: string;
  username?: string;
  displayName: string;
  email: string;
  photoURL?: string | null;
  score: number;
  streakWeeks: number;
  linkedServices: StreamingService[];
  favoriteGenres: string[];
  watchlistIds: string[];
  watchedMap: Record<string, WatchedRecord>;
  dynamicCatalog?: Record<string, MediaItem>;
}

export interface FriendRequest {
  id: string;
  fromUid: string;
  fromUsername?: string;
  fromDisplayName: string;
  fromPhotoURL?: string | null;
  toUid: string;
  toUsername?: string;
  toDisplayName: string;
  toPhotoURL?: string | null;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: number;
}

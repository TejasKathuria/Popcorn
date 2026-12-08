import React, { useState } from 'react';
import { FriendProfile, MediaItem } from '../types';
import { computeLevelInfo, usePopcorn } from '../context/PopcornContext';
import { useAuth } from '../context/AuthContext';
import { MEDIA_CATALOG, formatRuntime } from '../data/catalog';
import { ServiceLogo } from '../components/ServiceLogo';
import { PosterImage } from '../components/PosterImage';

export const FriendsView: React.FC = () => {
  const { user } = useAuth();
  const {
    username,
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
    setSelectedMedia,
    registerDynamicMedia,
    watchlistIds,
    toggleWatchlist,
  } = usePopcorn();

  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<FriendProfile[] | null>(null);
  const [selectedFriend, setSelectedFriend] = useState<FriendProfile | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setSearchResults(null);
      return;
    }
    setSearching(true);
    try {
      const results = await searchUsers(query);
      setSearchResults(results);
    } finally {
      setSearching(false);
    }
  };

  const resolveFriendMedia = (friend: FriendProfile, id: string): MediaItem | undefined => {
    return MEDIA_CATALOG.find((m) => m.id === id) || friend.dynamicCatalog?.[id];
  };

  const openFriendMedia = (item: MediaItem, el: HTMLElement) => {
    registerDynamicMedia([item]);
    setSelectedMedia(item, el);
  };

  const copyMyIdentifier = () => {
    const val = username ? `@${username}` : user?.email || user?.uid || '';
    if (!val) return;
    navigator.clipboard?.writeText(val);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  // Friend Profile Detail View
  if (selectedFriend) {
    const liveFriend =
      friends.find((f) => f.uid === selectedFriend.uid) || selectedFriend;
    const levelInfo = computeLevelInfo(liveFriend.score);
    const watchedIds = Object.keys(liveFriend.watchedMap || {});
    const watchedItems = watchedIds
      .map((id) => ({
        item: resolveFriendMedia(liveFriend, id),
        rec: liveFriend.watchedMap[id],
      }))
      .filter((entry): entry is { item: MediaItem; rec: typeof entry.rec } =>
        Boolean(entry.item)
      );

    const watchlistItems = liveFriend.watchlistIds
      .map((id) => resolveFriendMedia(liveFriend, id))
      .filter((m): m is MediaItem => Boolean(m));

    const initials = liveFriend.displayName
      .split(/[\s&]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'PM';

    return (
      <div className="flex flex-col gap-gutter-xl animate-surface-enter">
        {/* Back Bar */}
        <div className="flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => setSelectedFriend(null)}
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Friends</span>
          </button>

          <button
            type="button"
            onClick={() => {
              removeFriend(liveFriend.uid);
              setSelectedFriend(null);
            }}
            className="px-gutter-md py-gutter-xs rounded-full border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-light-error hover:text-light-error font-label text-label-md transition-colors duration-state-change"
          >
            Remove Friend
          </button>
        </div>

        {/* FIRST ON THEIR PROFILE: Popcorn Score Hero Card */}
        <section className="rounded-xl bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-low/85 backdrop-blur-xl border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-[0_12px_40px_rgba(25,28,26,0.06)] p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-lg">
            <div className="flex items-center gap-gutter-md">
              {liveFriend.photoURL ? (
                <img
                  src={liveFriend.photoURL}
                  alt={liveFriend.displayName}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover border-2 border-light-primary/40 dark:border-dark-primary/40"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant border-2 border-light-primary/30 flex items-center justify-center font-headline text-headline-md text-light-primary dark:text-dark-primary">
                  {initials}
                </div>
              )}
              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                  {liveFriend.displayName}
                </h1>
                <span className="font-mono text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {liveFriend.username ? `@${liveFriend.username}` : liveFriend.email}
                </span>
              </div>
            </div>

            {/* Prominent Popcorn Score Badge */}
            <div className="rounded-xl bg-light-surface-container-low/90 dark:bg-dark-surface-container/90 border border-light-outline-variant/50 dark:border-dark-outline-variant/50 px-gutter-xl py-gutter-md flex items-center gap-gutter-lg">
              <div className="w-12 h-12 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined icon-filled text-[24px]" aria-hidden="true">
                  local_activity
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Popcorn Score
                </span>
                <div className="flex items-baseline gap-gutter-xs">
                  <span className="font-display text-display-lg text-light-on-surface dark:text-dark-on-surface tabular-nums leading-none">
                    {liveFriend.score.toLocaleString()}
                  </span>
                  <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary">
                    pts · Level {levelInfo.level}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Progress Bar & Stats Row */}
          <div className="flex flex-col gap-gutter-sm">
            <div className="w-full h-2 rounded-full bg-light-surface-container-high/80 dark:bg-dark-surface-container-high overflow-hidden">
              <div
                className="h-full bg-marigold dark:bg-dark-secondary rounded-full transition-all duration-surface-enter"
                style={{ width: `${levelInfo.progressPct}%` }}
              />
            </div>
            <div className="grid grid-cols-3 gap-gutter-md pt-gutter-sm">
              <div className="flex flex-col">
                <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {watchedIds.length}
                </span>
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Watched
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {liveFriend.watchlistIds.length}
                </span>
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Watchlist
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-headline-md text-light-primary dark:text-dark-primary tabular-nums">
                  {liveFriend.streakWeeks} wk
                </span>
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Streak
                </span>
              </div>
            </div>
          </div>

          {/* Friend's Subscriptions & Favorite Genres */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg pt-gutter-md border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Their Subscriptions
              </span>
              {liveFriend.linkedServices.length === 0 ? (
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  No services linked yet.
                </span>
              ) : (
                <div className="flex flex-wrap gap-gutter-sm">
                  {liveFriend.linkedServices.map((srv) => (
                    <div
                      key={srv}
                      className="inline-flex items-center gap-gutter-xs pl-gutter-xs pr-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/50 dark:border-dark-outline-variant/50 font-label text-label-md"
                    >
                      <ServiceLogo service={srv} className="w-5 h-5" />
                      <span>{srv}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Favorite Genres
              </span>
              {liveFriend.favoriteGenres.length === 0 ? (
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  No genres picked yet.
                </span>
              ) : (
                <div className="flex flex-wrap gap-gutter-xs">
                  {liveFriend.favoriteGenres.map((genre) => (
                    <span
                      key={genre}
                      className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-variant/80 dark:bg-dark-surface-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-sm"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Friend's Watched Movies & Shows */}
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Watched by {liveFriend.displayName} ({watchedItems.length})
          </h2>
          {watchedItems.length === 0 ? (
            <div className="rounded-xl bg-light-surface-container-lowest/70 dark:bg-dark-surface-container-low/75 border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-gutter-lg font-body text-body-md text-light-on-surface-variant">
              {liveFriend.displayName} hasn&apos;t marked any titles watched yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
              {watchedItems.map(({ item, rec }) => {
                const inMyList = watchlistIds.includes(item.id);
                return (
                  <article
                    key={item.id}
                    className="rounded-xl bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/75 backdrop-blur-xl border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-gutter-md flex flex-col justify-between gap-gutter-sm"
                  >
                    <div
                      className="flex gap-gutter-md cursor-pointer"
                      onClick={(e) => openFriendMedia(item, e.currentTarget)}
                    >
                      <PosterImage
                        src={item.posterUrl}
                        alt={item.title}
                        title={item.title}
                        className="w-16 h-24 object-cover rounded-sm shrink-0"
                      />
                      <div className="flex flex-col gap-1 min-w-0">
                        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary truncate">
                          {item.title}
                        </h3>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {item.year} · {item.service}
                        </span>
                        <span className="font-mono text-mono-sm text-marigold dark:text-dark-secondary tabular-nums">
                          Rated {rec.rating.toFixed(1)} ★ · +{rec.pointsEarned} pts
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-gutter-xs border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Watched {rec.watchedAt}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          registerDynamicMedia([item]);
                          toggleWatchlist(item.id);
                        }}
                        className="px-gutter-md py-1 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:border-light-primary font-label text-label-sm"
                      >
                        {inMyList ? '✓ On My List' : '+ My Watchlist'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Friend's Watchlist */}
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            {liveFriend.displayName}&apos;s Watchlist ({watchlistItems.length})
          </h2>
          {watchlistItems.length === 0 ? (
            <div className="rounded-xl bg-light-surface-container-lowest/70 dark:bg-dark-surface-container-low/75 border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-gutter-lg font-body text-body-md text-light-on-surface-variant">
              Nothing on {liveFriend.displayName}&apos;s Watchlist right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              {watchlistItems.map((item) => (
                <div
                  key={item.id}
                  onClick={(e) => openFriendMedia(item, e.currentTarget)}
                  className="rounded-xl bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/75 border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-gutter-md flex items-center gap-gutter-md cursor-pointer hover:border-light-primary/50 transition-colors duration-state-change"
                >
                  <PosterImage
                    src={item.posterUrl}
                    alt={item.title}
                    title={item.title}
                    className="w-12 h-16 object-cover rounded-sm shrink-0"
                  />
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {item.title}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">
                      {item.service} ·{' '}
                      {item.type === 'series'
                        ? `${item.seasons || 1} Seasons`
                        : formatRuntime(item.runtimeMinutes)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // Friends Home / Add Friend View
  return (
    <div className="flex flex-col gap-gutter-xl animate-surface-enter">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-sm">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Friends &amp; Watch Circles
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Add friends to compare Popcorn Scores and explore what they&apos;re watching.
          </p>
        </div>

        <button
          type="button"
          onClick={copyMyIdentifier}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-low/80 border border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:border-light-primary font-label text-label-md transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            {copiedId ? 'check' : 'content_copy'}
          </span>
          <span>
            {copiedId
              ? 'Copied!'
              : `Share: ${username ? `@${username}` : user?.email || 'My ID'}`}
          </span>
        </button>
      </header>

      {/* Add Friend Search Bar */}
      <section className="flex flex-col gap-gutter-md">
        <form
          role="search"
          onSubmit={handleSearch}
          className="w-full flex items-center gap-gutter-sm bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/75 backdrop-blur-xl border border-light-outline-variant/60 dark:border-dark-outline-variant/60 focus-within:border-light-primary dark:focus-within:border-dark-primary rounded-full pl-gutter-lg pr-gutter-xs py-gutter-xs shadow-[0_8px_32px_rgba(25,28,26,0.04)]"
        >
          <span
            className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
            aria-hidden="true"
          >
            person_add
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (!e.target.value.trim()) setSearchResults(null);
            }}
            aria-label="Find a friend by username, name, or email"
            placeholder="Find a friend by @username, name, or email..."
            className="flex-1 bg-transparent border-0 outline-none focus:ring-0 text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant py-gutter-xs"
          />
          <button
            type="submit"
            disabled={searching}
            className="inline-flex items-center justify-center px-gutter-lg py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors duration-state-change disabled:opacity-60"
          >
            {searching ? 'Searching...' : 'Find Friend'}
          </button>
        </form>

        {/* Search Results */}
        {searchResults !== null && (
          <div className="rounded-xl bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-low/80 backdrop-blur-xl border border-light-primary/30 dark:border-dark-primary/30 p-gutter-lg flex flex-col gap-gutter-md animate-surface-enter">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Search Results ({searchResults.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSearchResults(null);
                }}
                className="font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface"
              >
                Close
              </button>
            </div>

            {searchResults.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No Popcorn users found matching &ldquo;{query}&rdquo;. Make sure your friend has signed in to Popcorn at least once!
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                {searchResults.map((person) => {
                  const alreadyFriend = friends.some((f) => f.uid === person.uid);
                  const isPending = sentRequests.some((r) => r.toUid === person.uid);
                  return (
                    <div
                      key={person.uid}
                      className="rounded-lg bg-light-surface-container-low/80 dark:bg-dark-surface-container/80 border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-gutter-md flex items-center justify-between gap-gutter-md"
                    >
                      <div className="flex items-center gap-gutter-md min-w-0">
                        <div className="w-10 h-10 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant flex items-center justify-center font-label text-label-md text-light-primary dark:text-dark-primary shrink-0">
                          {person.displayName[0]?.toUpperCase() || 'P'}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                            {person.displayName}
                          </span>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                            {person.score.toLocaleString()} pts ·{' '}
                            {person.username ? `@${person.username}` : person.email}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={alreadyFriend || isPending}
                        onClick={() => sendFriendRequest(person)}
                        className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-md shrink-0 ${
                          alreadyFriend || isPending
                            ? 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface-variant'
                            : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container'
                        }`}
                      >
                        {alreadyFriend
                          ? 'Friends ✓'
                          : isPending
                            ? 'Request Sent'
                            : 'Send Request'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Incoming Friend Requests */}
      {incomingRequests.length > 0 && (
        <section className="rounded-xl bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-low/80 backdrop-blur-xl border border-light-secondary/40 dark:border-dark-secondary/40 p-gutter-lg flex flex-col gap-gutter-md animate-surface-enter">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Friend Requests ({incomingRequests.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {incomingRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-lg bg-light-surface-container-low/80 dark:bg-dark-surface-container/80 border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-gutter-md flex items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  {req.fromPhotoURL ? (
                    <img
                      src={req.fromPhotoURL}
                      alt={req.fromDisplayName}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant flex items-center justify-center font-label text-label-md text-light-primary dark:text-dark-primary shrink-0">
                      {req.fromDisplayName[0]?.toUpperCase() || 'P'}
                    </div>
                  )}
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {req.fromDisplayName}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {req.fromUsername ? `@${req.fromUsername}` : 'Wants to be friends'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-gutter-xs shrink-0">
                  <button
                    type="button"
                    onClick={() => acceptFriendRequest(req)}
                    className="px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container font-label text-label-md"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => declineFriendRequest(req)}
                    className="px-gutter-md py-gutter-xs rounded-full border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-light-error hover:text-light-error font-label text-label-md"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Friends List */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Your Friends ({friends.length})
          </h2>
          {friends.length > 0 && (
            <button
              type="button"
              disabled={friendsLoading}
              onClick={refreshFriends}
              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
            >
              <span
                className={`material-symbols-outlined text-[16px] ${friendsLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              >
                refresh
              </span>
              <span>Refresh</span>
            </button>
          )}
        </div>

        {friends.length === 0 ? (
          <div className="rounded-xl bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/75 backdrop-blur-xl border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-[36px] text-light-on-surface-variant/60 dark:text-dark-on-surface-variant/60"
              aria-hidden="true"
            >
              group
            </span>
            <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              No friends added yet
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
              Search for a friend&apos;s name or email above to see their Popcorn Score, subscriptions, and watched movies.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            {friends
              .slice()
              .sort((a, b) => b.score - a.score)
              .map((friend) => {
                const lvl = computeLevelInfo(friend.score);
                const watchedCount = Object.keys(friend.watchedMap || {}).length;
                const initials = friend.displayName
                  .split(/[\s&]+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase() || '')
                  .join('') || 'PM';

                return (
                  <button
                    key={friend.uid}
                    type="button"
                    onClick={() => setSelectedFriend(friend)}
                    className="text-left rounded-xl bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/75 backdrop-blur-xl border border-light-outline-variant/50 dark:border-dark-outline-variant/50 hover:border-light-primary dark:hover:border-dark-primary shadow-[0_8px_32px_rgba(25,28,26,0.04)] p-gutter-lg flex flex-col gap-gutter-md transition-all duration-state-change"
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-md min-w-0">
                        {friend.photoURL ? (
                          <img
                            src={friend.photoURL}
                            alt={friend.displayName}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-full object-cover border border-light-outline-variant/50 shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant flex items-center justify-center font-label text-label-lg text-light-primary dark:text-dark-primary shrink-0">
                            {initials}
                          </div>
                        )}
                        <div className="flex flex-col min-w-0">
                          <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                            {friend.displayName}
                          </span>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Level {lvl.level} · {watchedCount} watched
                          </span>
                        </div>
                      </div>

                      <div className="px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container/90 text-light-on-secondary-container font-mono text-mono-sm font-bold tabular-nums shrink-0">
                        {friend.score.toLocaleString()} pts
                      </div>
                    </div>

                    {friend.favoriteGenres.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {friend.favoriteGenres.slice(0, 3).map((g) => (
                          <span
                            key={g}
                            className="px-2 py-0.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-[11px]"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-gutter-xs border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40 text-light-primary dark:text-dark-primary font-label text-label-md">
                      <span>View profile &amp; movies</span>
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        arrow_forward
                      </span>
                    </div>
                  </button>
                );
              })}
          </div>
        )}
      </section>
    </div>
  );
};

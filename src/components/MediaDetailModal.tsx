import React, { useEffect, useMemo, useState } from 'react';
import { MediaItem } from '../types';
import { formatRuntime } from '../data/catalog';
import { OriginRect, usePopcorn } from '../context/PopcornContext';
import { fetchActorPhoto } from '../utils/imdbClient';
import { PosterImage } from './PosterImage';
import { ServiceLogo } from './ServiceLogo';

interface MediaDetailModalProps {
  item: MediaItem | null;
  originRect?: OriginRect | null;
  onClose: () => void;
}

export const MediaDetailModal: React.FC<MediaDetailModalProps> = ({
  item,
  originRect,
  onClose,
}) => {
  const {
    watchlistIds,
    watchedMap,
    episodeProgress,
    linkedServices,
    markWatched,
    markEpisodeWatched,
    toggleWatchlist,
    rateWatched,
  } = usePopcorn();

  const [actorPhotos, setActorPhotos] = useState<Record<string, string | null>>({});
  const [discSpinning, setDiscSpinning] = useState(true);
  const [stage, setStage] = useState<
    'lift' | 'center' | 'open' | 'closing-book' | 'putting-back'
  >('lift');

  useEffect(() => {
    if (!item) return;
    setStage('lift');
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setStage('center');
      });
    });
    const openTimer = setTimeout(() => {
      setStage('open');
    }, 340);

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      clearTimeout(openTimer);
    };
  }, [item]);

  const handleClose = () => {
    if (stage === 'closing-book' || stage === 'putting-back') return;
    setStage('closing-book');
    setTimeout(() => {
      setStage('putting-back');
    }, 340);
    setTimeout(() => {
      onClose();
    }, 760);
  };

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item, stage]);

  const liftTransform = useMemo(() => {
    if (!originRect || typeof window === 'undefined') {
      return 'translate3d(0, 64px, -120px) scale(0.62) rotateX(12deg) rotateY(-18deg)';
    }
    const originCx = originRect.left + originRect.width / 2;
    const originCy = originRect.top + originRect.height / 2;
    const vpCx = window.innerWidth / 2;
    const vpCy = window.innerHeight / 2;
    const dx = Math.round(originCx - vpCx);
    const dy = Math.round(originCy - vpCy);
    return `translate3d(${dx}px, ${dy}px, -160px) scale(0.22) rotateX(10deg) rotateY(-58deg)`;
  }, [originRect]);

  useEffect(() => {
    if (!item || item.cast.length === 0) return;
    let cancelled = false;
    setActorPhotos({});

    Promise.all(
      item.cast.map(async (actor) => {
        const url = await fetchActorPhoto(actor.name);
        return [actor.name, url] as const;
      })
    ).then((entries) => {
      if (cancelled) return;
      const map: Record<string, string | null> = {};
      for (const [name, url] of entries) {
        map[name] = url;
      }
      setActorPhotos(map);
    });

    return () => {
      cancelled = true;
    };
  }, [item]);

  if (!item) return null;

  const isWatched = Boolean(watchedMap[item.id]);
  const watchedRecord = watchedMap[item.id];
  const inWatchlist = watchlistIds.includes(item.id);
  const isIncluded = linkedServices.includes(item.service);
  const ep = episodeProgress[item.id];
  const isSeries = item.type === 'series' && ep;

  const isOpen = stage === 'open';
  const isAtOrigin = stage === 'lift' || stage === 'putting-back';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-gutter-md sm:p-gutter-xl dvd-perspective transition-all duration-500 ${
        isAtOrigin ? 'bg-black/0 backdrop-blur-0' : 'bg-black/70 backdrop-blur-sm'
      }`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      {/* Close Button Floating Top-Right */}
      <button
        type="button"
        onClick={handleClose}
        aria-label="Close DVD case"
        className={`fixed top-gutter-lg right-gutter-lg z-50 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white border border-white/25 flex items-center justify-center transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          close
        </span>
      </button>

      {/* Open Two-Panel Blu-ray / DVD Case in True 3D Book V-Angle */}
      <div
        className="relative w-full max-w-5xl max-h-[88vh] flex flex-col md:flex-row items-stretch dvd-preserve-3d transition-all duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: isAtOrigin
            ? liftTransform
            : 'translate3d(0px, 0px, 0px) scale(1) rotateX(4deg) rotateY(0deg)',
          opacity: stage === 'putting-back' ? 0.15 : 1,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* LEFT HALF: 3D Hinged Flap (50% width so closed front cover aligns 1:1 with right tray) */}
        <div
          className={`w-full md:w-1/2 max-h-[85vh] relative flex flex-col transition-transform duration-[720ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isOpen ? 'z-20' : 'z-30'
          }`}
          style={{
            transformOrigin: 'right center',
            transformStyle: 'preserve-3d',
            transform: isOpen
              ? 'translateZ(0px) rotateY(16deg)'
              : 'translateZ(4px) rotateY(180deg)',
          }}
        >
          {/* OUTER FRONT COVER (Visible when closed / lifting / putting back) */}
          <div
            className="hidden md:flex absolute inset-0 rounded-r-xl border-2 border-[#1F3A70] bg-[#0B1733] overflow-hidden flex-col shadow-2xl"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <div className="h-8 bg-gradient-to-r from-[#0B2259] via-[#133A8A] to-[#0B2259] border-b border-white/20 px-gutter-md flex items-center justify-between text-white shrink-0">
              <span className="font-mono text-[10px] font-bold tracking-[0.2em] uppercase text-[#93C5FD]">
                Blu-ray · {item.quality}
              </span>
              <span className="font-mono text-[10px] text-white/80">{item.service}</span>
            </div>
            <div className="relative flex-1 bg-black">
              <PosterImage
                src={item.posterUrl}
                alt={`${item.title} cover`}
                title={item.title}
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-x-0 bottom-0 p-gutter-lg"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(8,12,24,0.92) 100%)',
                }}
              >
                <h3 className="font-headline text-headline-lg text-white">{item.title}</h3>
                <p className="font-mono text-mono-sm text-white/80">{item.year}</p>
              </div>
            </div>
          </div>

          {/* INNER BOOKLET PAGE (Visible when opened like a book) */}
          <div
            className="w-full h-full max-h-[85vh] bg-light-surface-container-lowest dark:bg-dark-surface-container-low relative flex flex-col border-2 border-[#1F3A70] md:border-r-[3px] rounded-t-xl md:rounded-tr-none md:rounded-l-xl shadow-[-18px_28px_60px_rgba(0,0,0,0.65)] overflow-hidden"
            style={{ backfaceVisibility: 'hidden' }}
          >
          {/* Top Blu-ray Case Lip on Left Half */}
          <div className="h-7 bg-gradient-to-r from-[#0B2259] to-[#133A8A] border-b border-white/15 px-gutter-md flex items-center justify-between text-white shrink-0">
            <span className="font-mono text-[10px] font-bold tracking-[0.2em] uppercase text-[#93C5FD]">
              Booklet · {item.title}
            </span>
            <span className="font-mono text-[10px] text-white/75">{item.year}</span>
          </div>

          {/* 3D Book Spine Crease Shadow on Right Edge */}
          <div
            className="hidden md:block pointer-events-none absolute inset-y-0 right-0 w-9 z-20"
            style={{
              background:
                'linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.32) 100%)',
            }}
          />

          <div className="flex-1 overflow-y-auto">
          {/* Widescreen Banner */}
          <div className="relative h-48 sm:h-52 w-full bg-light-surface-container dark:bg-dark-surface-container shrink-0 overflow-hidden">
            <PosterImage
              src={item.bannerUrl || item.posterUrl}
              alt={`${item.title} banner`}
              title={item.title}
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(16, 10, 12, 0.2) 0%, rgba(16, 10, 12, 0.1) 40%, rgba(16, 10, 12, 0.88) 100%)',
              }}
            />

            {/* IMDb Pill */}
            <div className="absolute top-gutter-md left-gutter-md flex items-center gap-gutter-xs">
              <a
                href={`https://www.imdb.com/title/${item.imdbId}/`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-[#F5C518] text-[#111111] font-label text-label-md shadow-sm hover:brightness-95 transition-all duration-state-change"
              >
                <span className="font-bold">IMDb</span>
                {!item.isLiveImdbResult && (
                  <span className="font-mono tabular-nums">{item.imdbRating.toFixed(1)} ★</span>
                )}
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  open_in_new
                </span>
              </a>
            </div>

            {/* Poster + Title */}
            <div className="absolute bottom-gutter-md left-gutter-lg right-gutter-lg flex items-end gap-gutter-md">
              <PosterImage
                src={item.posterUrl}
                alt={`${item.title} poster`}
                title={item.title}
                className="w-16 h-24 object-cover rounded-md border border-white/30 shadow-xl shrink-0"
              />
              <div className="flex flex-col gap-0.5 min-w-0 text-white pb-0.5">
                <h2
                  id="detail-modal-title"
                  className="font-headline text-headline-md leading-tight truncate"
                >
                  {item.title}
                </h2>
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-mono-sm text-white/85 tabular-nums">
                  <span>{item.year}</span>
                  <span>·</span>
                  <span>
                    {item.type === 'series'
                      ? `${item.seasons || 1} ${(item.seasons || 1) === 1 ? 'Season' : 'Seasons'}`
                      : formatRuntime(item.runtimeMinutes)}
                  </span>
                  <span>·</span>
                  <span className="truncate">{item.genres.join(', ')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Booklet Content: About + Cast + Streaming */}
          <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
            {/* About */}
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-md flex-wrap">
                <span className="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  About
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.type === 'series' ? 'Created by' : 'Directed by'}{' '}
                  <strong className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {item.directorOrCreator}
                  </strong>
                </span>
              </div>
              <p className="font-body text-body-sm sm:text-body-md text-light-on-surface dark:text-dark-on-surface leading-relaxed">
                {item.about}
              </p>
            </div>

            {/* Cast with IMDb Headshots */}
            {item.cast.length > 0 && (
              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Cast
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  {item.cast.map((actor) => {
                    const photoUrl = actorPhotos[actor.name];
                    const initials = actor.name
                      .split(' ')
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join('');
                    return (
                      <div
                        key={actor.name}
                        className="flex items-center gap-gutter-sm rounded-lg bg-light-surface-container-low/75 dark:bg-dark-surface-container/75 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 px-gutter-md py-gutter-xs"
                      >
                        {photoUrl ? (
                          <img
                            src={photoUrl}
                            alt={actor.name}
                            className="w-9 h-9 rounded-full object-cover object-top border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant flex items-center justify-center font-label text-label-sm text-light-primary dark:text-dark-primary shrink-0">
                            {initials}
                          </div>
                        )}
                        <div className="flex flex-col min-w-0">
                          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                            {actor.name}
                          </span>
                          {actor.role && (
                            <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                              as {actor.role}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Where to Watch */}
            <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-md border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
              <div className="flex items-center gap-gutter-sm">
                <ServiceLogo service={item.service} className="w-8 h-8" />
                <div className="flex flex-col">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    {isIncluded ? `Included on ${item.service}` : item.service} · {item.quality}
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {item.alsoAvailable}
                  </span>
                </div>
              </div>

              {isWatched && (
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => rateWatched(item.id, star)}
                      aria-label={`Rate ${star} stars`}
                      className={`text-[18px] leading-none transition-transform duration-state-change hover:scale-110 ${
                        star <= Math.round(watchedRecord?.rating || 5)
                          ? 'text-marigold dark:text-dark-secondary'
                          : 'text-light-outline-variant dark:text-dark-outline-variant'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          </div>
          </div>
        </div>

        {/* CENTER 3D HINGE SPINE */}
        <div className="hidden md:block w-3 shrink-0 bg-gradient-to-r from-[#071129] via-[#1B3A82] to-[#071129] border-y-2 border-[#1F3A70] shadow-[inset_0_0_10px_rgba(0,0,0,0.85)] z-30" />

        {/* RIGHT HALF: Molded Blu-ray Disc Tray (50% width, flat behind cover when closed, -16deg when open) */}
        <div
          className="w-full md:w-1/2 p-gutter-xl flex flex-col items-center justify-between gap-gutter-lg relative overflow-hidden border-2 border-[#1F3A70] md:border-l-[3px] rounded-b-xl md:rounded-bl-none md:rounded-r-xl shadow-[18px_28px_60px_rgba(0,0,0,0.65)] transition-transform duration-[720ms] ease-[cubic-bezier(0.22,1,0.36,1)] z-10"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, #162B5C 0%, #0D1A38 62%, #081024 100%)',
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
            transform: isOpen ? 'rotateY(-16deg)' : 'rotateY(0deg)',
          }}
        >
          {/* 3D Book Spine Crease Shadow on Left Edge */}
          <div
            className="hidden md:block pointer-events-none absolute inset-y-0 left-0 w-9 z-20"
            style={{
              background:
                'linear-gradient(270deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.45) 100%)',
            }}
          />
          {/* Molded Plastic Tray Ring Recess */}
          <div className="w-full flex items-center justify-between text-white/60 font-mono text-[10px] uppercase tracking-widest">
            <span>Disc 1 · Feature</span>
            <button
              type="button"
              onClick={() => setDiscSpinning((s) => !s)}
              className="px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-white/85 transition-colors duration-state-change"
            >
              {discSpinning ? 'Pause Disc' : 'Spin Disc'}
            </button>
          </div>

          {/* Physical Blu-ray Disc */}
          <div className="relative flex items-center justify-center my-auto py-gutter-md">
            {/* Tray Recess Shadow */}
            <div className="w-60 h-60 sm:w-64 sm:h-64 rounded-full bg-black/55 p-2 shadow-[inset_0_8px_24px_rgba(0,0,0,0.85)] border border-white/10 flex items-center justify-center">
              {/* Spinning Blu-ray Disc */}
              <div
                onClick={() => setDiscSpinning((s) => !s)}
                title="Click to toggle disc spin"
                className={`relative w-full h-full rounded-full overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.6)] border-2 border-white/30 cursor-pointer select-none ${
                  discSpinning ? 'animate-disc-spin' : ''
                }`}
              >
                {/* Printed Poster Art on Disc */}
                <PosterImage
                  src={item.posterUrl}
                  alt={`${item.title} Blu-ray disc`}
                  title={item.title}
                  className="w-full h-full object-cover opacity-85"
                />

                {/* Iridescent Blu-ray Optical Sheen */}
                <div
                  className="absolute inset-0 pointer-events-none mix-blend-screen opacity-55"
                  style={{
                    background:
                      'conic-gradient(from 0deg, rgba(59,130,246,0.45), rgba(236,72,153,0.35), rgba(250,204,21,0.35), rgba(34,211,238,0.45), rgba(59,130,246,0.45))',
                  }}
                />

                {/* Dark Vignette & Disc Label */}
                <div
                  className="absolute inset-0 flex flex-col items-center justify-between py-5 px-4 text-center"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(0,0,0,0.15) 35%, rgba(6,12,28,0.72) 100%)',
                  }}
                >
                  <span className="font-mono text-[9px] font-bold tracking-[0.25em] uppercase text-[#93C5FD] drop-shadow">
                    Blu-ray · {item.quality}
                  </span>
                  <span className="font-headline text-xs font-bold text-white drop-shadow px-4 truncate max-w-[170px] mt-24">
                    {item.title}
                  </span>
                </div>

                {/* Inner Clear Plastic Ring + Center Spindle Hub */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-16 h-16 rounded-full bg-white/25 backdrop-blur-sm border-2 border-white/40 flex items-center justify-center shadow-inner">
                    <div className="w-7 h-7 rounded-full bg-[#0B1733] border-2 border-[#3B6CFF]/60 shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)]" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel Action Controls */}
          <div className="w-full flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              {!isWatched && (
                <button
                  type="button"
                  onClick={() => toggleWatchlist(item.id)}
                  className="flex-1 px-gutter-md py-gutter-sm rounded-full bg-white/10 hover:bg-white/20 border border-white/20 font-label text-label-md text-white transition-colors duration-state-change"
                >
                  {inWatchlist ? '✓ In Watchlist' : '+ Watchlist'}
                </button>
              )}
              <button
                type="button"
                disabled={isWatched && !isSeries}
                onClick={() =>
                  isSeries && !isWatched
                    ? markEpisodeWatched(item.id)
                    : markWatched(item.id)
                }
                className={`flex-1 px-gutter-md py-gutter-sm rounded-full font-label text-label-md transition-colors duration-state-change ${
                  isWatched
                    ? 'bg-white/15 text-white/75 cursor-default'
                    : 'bg-light-primary hover:bg-light-primary-container text-white shadow-lg'
                }`}
              >
                {isWatched
                  ? 'Watched ✓'
                  : isSeries
                    ? `Mark E${ep.episode} (+20)`
                    : 'Mark Watched (+50)'}
              </button>
            </div>
            <span className="text-center font-mono text-[10px] text-white/55">
              Region Free · Dolby Atmos · Popcorn Collector&apos;s Edition
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

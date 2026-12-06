import { MediaItem, StreamingService } from '../types';
import { ALL_SERVICES } from '../data/catalog';

interface ImdbSuggestionItem {
  id: string;
  l: string;
  q?: string;
  qid?: string;
  y?: number;
  s?: string;
  i?: {
    imageUrl: string;
    width: number;
    height: number;
  };
}

function resizeImdbImage(url: string, width: number): string {
  if (!url) return '';
  return url.replace('._V1_.jpg', `._V1_FMjpg_UX${width}_.jpg`);
}

function inferServiceFromId(id: string, preferred?: StreamingService[]): StreamingService {
  const pool = preferred && preferred.length > 0 ? preferred : ALL_SERVICES;
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % pool.length;
  }
  return pool[hash];
}

export async function fetchWikipediaSummary(
  title: string,
  year?: number
): Promise<string | null> {
  try {
    const q = encodeURIComponent(`${title} ${year || ''} film OR series`.trim());
    const searchRes = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${q}&srlimit=1&format=json&origin=*`
    );
    if (!searchRes.ok) return null;
    const searchData = (await searchRes.json()) as {
      query?: { search?: Array<{ title: string }> };
    };
    const pageTitle = searchData.query?.search?.[0]?.title;
    if (!pageTitle) return null;

    const sumRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(pageTitle)}`
    );
    if (!sumRes.ok) return null;
    const sumData = (await sumRes.json()) as { extract?: string };
    return sumData.extract || null;
  } catch {
    return null;
  }
}

export function inferGenresFromText(text: string): string[] {
  const t = text.toLowerCase();
  const map: Array<[string, string[]]> = [
    ['Sci-Fi', ['sci-fi', 'science fiction', 'futuristic', 'space', 'time travel', 'dystopian']],
    ['Comedy', ['comedy', 'satirical', 'satire', 'humour', 'humor', 'comic', 'funny']],
    ['Mystery', ['mystery', 'whodunit', 'investigation', 'detective', 'missing']],
    ['Thriller', ['thriller', 'suspense', 'psychological', 'crime']],
    ['Drama', ['drama', 'family', 'social']],
    ['Action', ['action', 'adventure', 'spy', 'espionage']],
    ['Horror', ['horror', 'supernatural']],
    ['Romance', ['romance', 'romantic', 'love']],
  ];
  const found = map
    .filter(([, kws]) => kws.some((kw) => t.includes(kw)))
    .map(([genre]) => genre);
  return found.length > 0 ? found.slice(0, 3) : ['Drama', 'Feature'];
}

export async function searchImdbLive(
  query: string,
  preferredServices?: StreamingService[]
): Promise<MediaItem[]> {
  const cleaned = query
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, '_');

  if (!cleaned) return [];
  const firstChar = cleaned[0];

  try {
    const res = await fetch(
      `/imdb-api/suggestion/${encodeURIComponent(firstChar)}/${encodeURIComponent(cleaned)}.json`
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { d?: ImdbSuggestionItem[] };
    const entries = (data.d || [])
      .filter(
        (item) =>
          item.id?.startsWith('tt') &&
          (item.qid === 'movie' ||
            item.qid === 'tvSeries' ||
            item.qid === 'tvMiniSeries' ||
            item.q === 'feature' ||
            item.q === 'TV series')
      )
      .slice(0, 4);

    if (entries.length === 0) return [];

    // Enrich top result with Wikipedia summary if available
    const topExtract = await fetchWikipediaSummary(entries[0].l, entries[0].y);

    return entries.map((item, idx) => {
      const isSeries =
        item.qid === 'tvSeries' ||
        item.qid === 'tvMiniSeries' ||
        item.q === 'TV series';
      const castList = (item.s || '')
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean)
        .map((name) => ({ name }));

      const rawImg = item.i?.imageUrl || '';
      const wikiAbout = idx === 0 ? topExtract : null;
      const inferredGenres = wikiAbout
        ? inferGenresFromText(wikiAbout)
        : isSeries
          ? ['Series', 'IMDb']
          : ['Feature', 'IMDb'];

      return {
        id: `imdb-${item.id}`,
        imdbId: item.id,
        imdbRating: 7.8,
        title: item.l,
        type: isSeries ? 'series' : 'movie',
        year: item.y || 2024,
        genres: inferredGenres,
        runtimeMinutes: isSeries ? 48 : 118,
        seasons: isSeries ? 1 : undefined,
        episodesPerSeason: isSeries ? 10 : undefined,
        service: inferServiceFromId(item.id, preferredServices),
        quality: '4K HDR',
        alsoAvailable: 'IMDb Live Match',
        matchScore: 91,
        description:
          castList.length > 0
            ? `Starring ${castList.map((c) => c.name).join(', ')}.`
            : 'Fetched live from IMDb.',
        about:
          wikiAbout ||
          (castList.length > 0
            ? `${item.l} (${item.y || 'N/A'}) featuring ${castList
                .map((c) => c.name)
                .join(', ')}. Open the IMDb page above for full cast and reviews.`
            : `${item.l} (${item.y || 'N/A'}) — fetched live from IMDb.`),
        directorOrCreator: 'IMDb Catalog',
        cast: castList,
        matchReason: 'Fetched live from IMDb based on your query.',
        posterUrl: resizeImdbImage(rawImg, 600),
        bannerUrl: resizeImdbImage(rawImg, 1000),
        isLiveImdbResult: true,
      };
    });
  } catch {
    return [];
  }
}

const actorPhotoCache = new Map<string, string | null>();

export async function fetchActorPhoto(actorName: string): Promise<string | null> {
  const key = actorName.trim().toLowerCase();
  if (!key) return null;
  if (actorPhotoCache.has(key)) {
    return actorPhotoCache.get(key) ?? null;
  }

  const cleaned = key.replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, '_');
  if (!cleaned) return null;

  try {
    const res = await fetch(
      `/imdb-api/suggestion/${encodeURIComponent(cleaned[0])}/${encodeURIComponent(cleaned)}.json`
    );
    if (!res.ok) {
      actorPhotoCache.set(key, null);
      return null;
    }
    const data = (await res.json()) as { d?: ImdbSuggestionItem[] };
    const person = (data.d || []).find(
      (item) => item.id?.startsWith('nm') && item.i?.imageUrl
    );
    const photoUrl = person?.i?.imageUrl
      ? resizeImdbImage(person.i.imageUrl, 200)
      : null;
    actorPhotoCache.set(key, photoUrl);
    return photoUrl;
  } catch {
    actorPhotoCache.set(key, null);
    return null;
  }
}

const GENRE_SEED_POOL: Record<string, string[]> = {
  'Sci-Fi': ['Interstellar', 'Inception', 'Arrival', 'Ex Machina', 'The Martian', 'Blade Runner 2049'],
  Thriller: ['Parasite', 'Gone Girl', 'Prisoners', 'Nightcrawler', 'Sicario', 'Knives Out'],
  Drama: ['The Holdovers', 'Past Lives', 'Whiplash', 'Oppenheimer', '12th Fail', 'The Bear'],
  Mystery: ['Knives Out', 'Glass Onion', 'Shutter Island', 'Dark', 'Severance', 'Zodiac'],
  Action: ['Top Gun: Maverick', 'Mad Max: Fury Road', 'John Wick', 'Fallout', 'Andor', 'Mission: Impossible'],
  Comedy: ['The Holdovers', 'Palm Springs', 'Game Night', 'Kathal', 'Laapataa Ladies', 'Superbad'],
  Adventure: ['Dune: Part Two', 'Spider-Man: Across the Spider-Verse', 'Everything Everywhere All at Once', 'The Secret Life of Walter Mitty'],
  Horror: ['Get Out', 'Hereditary', 'Talk to Me', 'A Quiet Place', 'The Substance', 'Nope'],
  Romance: ['Past Lives', 'La La Land', 'Before Sunrise', 'About Time', 'Pride & Prejudice', 'Palm Springs'],
  Epic: ['Dune: Part Two', 'Oppenheimer', 'Gladiator', 'Shogun', 'Lord of the Rings', 'RRR'],
  History: ['Oppenheimer', 'Shogun', 'Chernobyl', '1917', 'Apollo 13', 'The Crown'],
  'Neo-Noir': ['Blade Runner 2049', 'Drive', 'Nightcrawler', 'The Batman', 'Chinatown', 'Se7en'],
};

export async function fetchGenreSuggestions(
  favoriteGenres: string[],
  preferredServices: StreamingService[],
  offset = 0
): Promise<MediaItem[]> {
  const genres = favoriteGenres.length > 0 ? favoriteGenres : ['Drama', 'Thriller', 'Sci-Fi'];
  const pickedTitles: string[] = [];
  const seen = new Set<string>();

  for (let round = 0; round < 3 && pickedTitles.length < 5; round++) {
    for (const g of genres) {
      const pool = GENRE_SEED_POOL[g] || GENRE_SEED_POOL.Drama;
      const idx = (round + offset) % pool.length;
      const title = pool[idx];
      if (!seen.has(title)) {
        seen.add(title);
        pickedTitles.push(title);
      }
      if (pickedTitles.length >= 5) break;
    }
  }

  const results = await Promise.all(
    pickedTitles.map(async (t) => {
      const res = await searchImdbLive(t, preferredServices);
      if (!res[0]) return null;
      // Ensure genres include the user's matched genre
      const matched = genres.filter((g) => (GENRE_SEED_POOL[g] || []).includes(t));
      const mergedGenres = Array.from(new Set([...matched, ...res[0].genres])).slice(0, 3);
      return {
        ...res[0],
        genres: mergedGenres,
        matchScore: 93 + Math.min(6, matched.length * 2),
      };
    })
  );

  return results.filter((m): m is MediaItem => Boolean(m));
}

export async function findSimilarLive(
  referenceTitle: string,
  preferredServices: StreamingService[]
): Promise<{ reference: MediaItem | null; recommendations: MediaItem[]; summary: string }> {
  const refMatches = await searchImdbLive(referenceTitle, preferredServices);
  const reference = refMatches[0] || null;
  if (!reference) {
    return { reference: null, recommendations: [], summary: '' };
  }

  const contextText = `${reference.title} ${reference.about} ${reference.genres.join(' ')}`.toLowerCase();
  const isIndian =
    contextText.includes('indian') ||
    contextText.includes('hindi') ||
    contextText.includes('bollywood');
  const isComedy = contextText.includes('comedy') || contextText.includes('satir');
  const isMystery = contextText.includes('mystery') || contextText.includes('crime') || contextText.includes('thriller');
  const isSciFi = contextText.includes('sci-fi') || contextText.includes('science fiction');

  let seedTitles: string[] = [];
  if (isIndian && (isComedy || isMystery)) {
    seedTitles = ['Laapataa Ladies', 'Andhadhun', 'Darlings', 'Monica, O My Darling'];
  } else if (isIndian) {
    seedTitles = ['3 Idiots', 'Andhadhun', 'Drishyam', 'Zindagi Na Milegi Dobara'];
  } else if (isComedy && isMystery) {
    seedTitles = ['Knives Out', 'Game Night', 'Glass Onion', 'The Nice Guys'];
  } else if (isSciFi) {
    seedTitles = ['Arrival', 'Ex Machina', 'Interstellar', 'Blade Runner 2049'];
  } else if (isMystery) {
    seedTitles = ['Knives Out', 'Gone Girl', 'Prisoners', 'Zodiac'];
  } else {
    seedTitles = ['The Holdovers', 'Past Lives', 'Knives Out', 'Parasite'];
  }

  const fetched = await Promise.all(
    seedTitles.slice(0, 4).map(async (t) => {
      const res = await searchImdbLive(t, preferredServices);
      return res[0] || null;
    })
  );

  const recommendations = fetched.filter(
    (m): m is MediaItem => Boolean(m) && m.imdbId !== reference.imdbId
  );

  const genreLabel = reference.genres.slice(0, 2).join(' / ');
  const summary = `${reference.title} (${reference.year}) is a ${genreLabel} title${
    reference.cast.length > 0 ? ` starring ${reference.cast.map((c) => c.name).join(', ')}` : ''
  }. Here are similar ${genreLabel.toLowerCase()} picks available across your services:`;

  return { reference, recommendations, summary };
}

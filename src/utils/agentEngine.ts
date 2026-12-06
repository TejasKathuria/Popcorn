import { AgentMessage, MediaItem, StreamingService } from '../types';
import { ALL_SERVICES, MEDIA_CATALOG } from '../data/catalog';

interface QueryParams {
  query: string;
  linkedServices: StreamingService[];
}

export function runPopcornAgent({ query, linkedServices }: QueryParams): AgentMessage {
  const q = query.toLowerCase().trim();

  // Check if specific titles are mentioned
  const mentionedTitles = MEDIA_CATALOG.filter(
    (item) =>
      q.includes(item.title.toLowerCase()) ||
      (item.id === 'dune-part-two' && q.includes('dune'))
  );

  // Check if specific services are mentioned
  const mentionedServices = ALL_SERVICES.filter(
    (srv) =>
      q.includes(srv.toLowerCase()) ||
      (srv === 'Prime Video' && q.includes('prime')) ||
      (srv === 'Apple TV+' && q.includes('apple'))
  );

  // Check constraints
  const wantsUnder2h =
    q.includes('under 2h') ||
    q.includes('under 2 hour') ||
    q.includes('< 2h') ||
    q.includes('short') ||
    q.includes('90 min') ||
    q.includes('quick');

  const wantsMovies = q.includes('movie') || q.includes('film');
  const wantsSeries = q.includes('series') || q.includes('show') || q.includes('tv');
  const wantsMyServices =
    q.includes('my service') || q.includes('included') || q.includes('subscription');
  const wants4K = q.includes('4k') || q.includes('hdr') || q.includes('dolby');

  const genreKeywords = [
    'sci-fi',
    'scifi',
    'thriller',
    'mystery',
    'drama',
    'comedy',
    'epic',
    'action',
    'horror',
  ];
  const requestedGenres = genreKeywords.filter((g) => q.includes(g));

  // If specific titles were mentioned, return availability report for them
  if (mentionedTitles.length > 0 && !q.includes('similar to') && !q.includes('like ')) {
    const allIncluded = mentionedTitles.every((m) => linkedServices.includes(m.service));
    const names = mentionedTitles.map((m) => m.title).join(' and ');
    return {
      id: `agent-${Date.now()}`,
      role: 'agent',
      reportTitle: 'Popcorn Agent · Availability Report (US)',
      text: allIncluded
        ? `${names} ${mentionedTitles.length > 1 ? 'are both' : 'is'} included in your linked subscriptions${wants4K ? ' in 4K' : ''}—no extra rental fee required.`
        : `Here is where you can stream ${names} right now, including options on your linked services and rentals.`,
      layout: 'grid',
      resultIds: mentionedTitles.map((m) => m.id),
    };
  }

  let candidates: MediaItem[] = [...MEDIA_CATALOG];

  // If "similar to X" is asked, exclude X and prioritize matching genres
  if (mentionedTitles.length > 0 && (q.includes('similar to') || q.includes('like '))) {
    const ref = mentionedTitles[0];
    candidates = candidates.filter((m) => m.id !== ref.id);
    candidates.sort((a, b) => {
      const aOverlap = a.genres.filter((g) => ref.genres.includes(g)).length;
      const bOverlap = b.genres.filter((g) => ref.genres.includes(g)).length;
      const aLinked = linkedServices.includes(a.service) ? 1 : 0;
      const bLinked = linkedServices.includes(b.service) ? 1 : 0;
      return bOverlap - aOverlap || bLinked - aLinked || b.matchScore - a.matchScore;
    });
  } else {
    // Always prioritize user's linked services
    candidates.sort((a, b) => {
      const aLinked = linkedServices.includes(a.service) ? 1 : 0;
      const bLinked = linkedServices.includes(b.service) ? 1 : 0;
      return bLinked - aLinked || b.imdbRating - a.imdbRating;
    });
  }

  if (wantsMovies && !wantsSeries) {
    candidates = candidates.filter((m) => m.type === 'movie');
  } else if (wantsSeries && !wantsMovies) {
    candidates = candidates.filter((m) => m.type === 'series');
  }

  if (wantsUnder2h) {
    candidates = candidates.filter((m) => m.runtimeMinutes < 120);
  }

  if (mentionedServices.length > 0) {
    candidates = candidates.filter((m) => mentionedServices.includes(m.service));
  } else if (wantsMyServices && linkedServices.length > 0) {
    candidates = candidates.filter((m) => linkedServices.includes(m.service));
  }

  if (requestedGenres.length > 0) {
    candidates = candidates.filter((m) =>
      m.genres.some((g) =>
        requestedGenres.some(
          (rg) =>
            g.toLowerCase().includes(rg) ||
            (rg === 'scifi' && g.toLowerCase() === 'sci-fi')
        )
      )
    );
  }

  if (wants4K) {
    candidates = candidates.filter((m) => m.quality.includes('4K'));
  }

  if (candidates.length === 0) {
    const fallback = MEDIA_CATALOG.filter((m) => linkedServices.includes(m.service)).slice(0, 3);
    return {
      id: `agent-${Date.now()}`,
      role: 'agent',
      reportTitle: 'Popcorn Agent · Smart Match',
      text: `I couldn't find an exact match for all those filters on your ${linkedServices.length} linked services, but here are your highest-match picks tonight.`,
      layout: 'compact',
      resultIds: (fallback.length > 0 ? fallback : MEDIA_CATALOG.slice(0, 3)).map((m) => m.id),
    };
  }

  const topResults = candidates.slice(0, 4);
  const includedCount = topResults.filter((m) => linkedServices.includes(m.service)).length;

  return {
    id: `agent-${Date.now()}`,
    role: 'agent',
    reportTitle: 'Popcorn Agent · Smart Match',
    text: `Found ${topResults.length} ${topResults.length === 1 ? 'pick' : 'picks'} matching your request (${includedCount} included on your linked services).`,
    layout: topResults.length <= 2 ? 'compact' : 'grid',
    resultIds: topResults.map((m) => m.id),
  };
}

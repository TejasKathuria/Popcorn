import { MediaItem, StreamingService } from '../types';

export const ALL_SERVICES: StreamingService[] = [
  'Max',
  'Apple TV+',
  'Prime Video',
  'Netflix',
  'Paramount+',
  'Hulu',
  'Disney+',
];

export const ALL_GENRES: string[] = [
  'Sci-Fi',
  'Thriller',
  'Drama',
  'Mystery',
  'Action',
  'Comedy',
  'Adventure',
  'Horror',
  'Romance',
  'Epic',
  'History',
  'Neo-Noir',
];

export const MEDIA_CATALOG: MediaItem[] = [
  {
    id: 'dune-part-two',
    imdbId: 'tt15239678',
    imdbRating: 8.5,
    title: 'Dune: Part Two',
    type: 'movie',
    year: 2024,
    genres: ['Sci-Fi', 'Epic', 'Adventure'],
    runtimeMinutes: 166,
    service: 'Max',
    quality: '4K DV',
    alsoAvailable: 'Apple TV $5.99 rent',
    matchScore: 96,
    description:
      'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.',
    about:
      'Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the known universe, he endeavors to prevent a terrible future only he can foresee.',
    directorOrCreator: 'Denis Villeneuve',
    cast: [
      { name: 'Timothée Chalamet', role: 'Paul Atreides' },
      { name: 'Zendaya', role: 'Chani' },
      { name: 'Rebecca Ferguson', role: 'Lady Jessica' },
      { name: 'Javier Bardem', role: 'Stilgar' },
      { name: 'Austin Butler', role: 'Feyd-Rautha' },
    ],
    matchReason:
      'Matched to your 5-star ratings for Arrival and Blade Runner 2049. Included on Max.',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BNTc0YmQxMjEtODI5MC00NjFiLTlkMWUtOGQ5NjFmYWUyZGJhXkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    bannerUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrBKgsd-mAb21FrEXhm9I4GdgIHcmpGgRgQRtyo8ZTr_xToNTxvhfhuOfVD5ofeFG7hJHk3tjkardzoLqLW5KE7_FSY072_nPeU5UzLTE8GXEpaVaFOCQPJGs_V36VwQZ0mz0CxFhbakpKjJsrz4BXcPfM8NrQony3FK1KEyHBfFFojgHm2bbDrE1lxG8OB6l9xqB8SPhXMaGWa0Rwft59jkqxsPrSgGbLukEHDi-G9qXwfb',
    heroUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrBKgsd-mAb21FrEXhm9I4GdgIHcmpGgRgQRtyo8ZTr_xToNTxvhfhuOfVD5ofeFG7hJHk3tjkardzoLqLW5KE7_FSY072_nPeU5UzLTE8GXEpaVaFOCQPJGs_V36VwQZ0mz0CxFhbakpKjJsrz4BXcPfM8NrQony3FK1KEyHBfFFojgHm2bbDrE1lxG8OB6l9xqB8SPhXMaGWa0Rwft59jkqxsPrSgGbLukEHDi-G9qXwfb',
  },
  {
    id: 'silo',
    imdbId: 'tt14688458',
    imdbRating: 8.1,
    title: 'Silo',
    type: 'series',
    year: 2023,
    genres: ['Sci-Fi', 'Mystery', 'Drama'],
    runtimeMinutes: 50,
    seasons: 2,
    totalEpisodes: 20,
    episodesPerSeason: 10,
    service: 'Apple TV+',
    quality: '4K HDR',
    alsoAvailable: 'Exclusive to Apple TV+',
    matchScore: 94,
    description: 'Dystopian mystery inside a subterranean bunker.',
    about:
      'Men and women live in a giant silo underground with several regulations which they believe are in place to protect them from the toxic and ruined world on the surface.',
    directorOrCreator: 'Graham Yost',
    cast: [
      { name: 'Rebecca Ferguson', role: 'Juliette Nichols' },
      { name: 'Common', role: 'Robert Sims' },
      { name: 'Tim Robbins', role: 'Bernard Holland' },
      { name: 'Harriet Walter', role: 'Martha Walker' },
    ],
    matchReason: 'Fans of Severance and Dark rate Silo 4.8 stars for slow-burn tension.',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BN2E5ODJmOTUtYTk0NS00NmFiLTk0MTgtZDRlNzE1YmExMjk4XkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    bannerUrl:
      'https://m.media-amazon.com/images/M/MV5BN2E5ODJmOTUtYTk0NS00NmFiLTk0MTgtZDRlNzE1YmExMjk4XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
  },
  {
    id: 'fallout',
    imdbId: 'tt12637874',
    imdbRating: 8.3,
    title: 'Fallout',
    type: 'series',
    year: 2024,
    genres: ['Sci-Fi', 'Action', 'Adventure'],
    runtimeMinutes: 58,
    seasons: 1,
    totalEpisodes: 8,
    episodesPerSeason: 8,
    service: 'Prime Video',
    quality: '4K HDR',
    alsoAvailable: 'Exclusive to Prime Video',
    matchScore: 92,
    description: 'Retro-futuristic survival series after the apocalypse.',
    about:
      'In a future, post-apocalyptic Los Angeles brought about by nuclear decimation, citizens must live in underground bunkers to protect themselves from radiation, mutants and bandits.',
    directorOrCreator: 'Geneva Robertson-Dworet & Graham Wagner',
    cast: [
      { name: 'Ella Purnell', role: 'Lucy MacLean' },
      { name: 'Aaron Moten', role: 'Maximus' },
      { name: 'Walton Goggins', role: 'The Ghoul' },
      { name: 'Kyle MacLachlan', role: 'Hank MacLean' },
    ],
    matchReason: 'High-craft world-building matching your recent Sci-Fi Epic streak.',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BYzE1MTZmY2ItMTgxNi00OGU5LTk4NTItMmY2ODFhYzhjZjRkXkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    bannerUrl:
      'https://m.media-amazon.com/images/M/MV5BYzE1MTZmY2ItMTgxNi00OGU5LTk4NTItMmY2ODFhYzhjZjRkXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
  },
  {
    id: 'dark',
    imdbId: 'tt5753856',
    imdbRating: 8.7,
    title: 'Dark',
    type: 'series',
    year: 2017,
    genres: ['Sci-Fi', 'Mystery', 'Thriller'],
    runtimeMinutes: 55,
    seasons: 3,
    totalEpisodes: 26,
    episodesPerSeason: 8,
    service: 'Netflix',
    quality: '4K',
    alsoAvailable: 'Exclusive to Netflix',
    matchScore: 91,
    description: 'German time-travel mystery across four families.',
    about:
      'A family saga with a supernatural twist, set in a German town where the disappearance of two young children exposes the relationships among four families across generations.',
    directorOrCreator: 'Baran bo Odar & Jantje Friese',
    cast: [
      { name: 'Louis Hofmann', role: 'Jonas Kahnwald' },
      { name: 'Karoline Eichhorn', role: 'Charlotte Doppler' },
      { name: 'Lisa Vicari', role: 'Martha Nielsen' },
      { name: 'Oliver Masucci', role: 'Ulrich Nielsen' },
    ],
    matchReason: 'Intricate puzzle-box storytelling you consistently rate 5.0 stars.',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BMTUzNjQ2MTY5NV5BMl5BanBnXkFtZTgwOTAzNTQxNDM@._V1_FMjpg_UX600_.jpg',
    bannerUrl:
      'https://m.media-amazon.com/images/M/MV5BMTUzNjQ2MTY5NV5BMl5BanBnXkFtZTgwOTAzNTQxNDM@._V1_FMjpg_UX1000_.jpg',
  },
  {
    id: 'severance',
    imdbId: 'tt11280740',
    imdbRating: 8.7,
    title: 'Severance',
    type: 'series',
    year: 2022,
    genres: ['Sci-Fi', 'Thriller', 'Drama'],
    runtimeMinutes: 48,
    seasons: 2,
    totalEpisodes: 19,
    episodesPerSeason: 10,
    service: 'Apple TV+',
    quality: '4K DV',
    alsoAvailable: 'Exclusive to Apple TV+',
    matchScore: 98,
    description:
      'Employees at Lumon Industries undergo a surgical procedure to separate their work memories from their personal memories.',
    about:
      'Mark leads a team of office workers whose memories have been surgically divided between their work and personal lives. When a mysterious colleague appears outside of work, it begins a journey to discover the truth about their jobs.',
    directorOrCreator: 'Dan Erickson',
    cast: [
      { name: 'Adam Scott', role: 'Mark Scout' },
      { name: 'Britt Lower', role: 'Helly R.' },
      { name: 'Zach Cherry', role: 'Dylan George' },
      { name: 'John Turturro', role: 'Irving Bailiff' },
      { name: 'Patricia Arquette', role: 'Harmony Cobel' },
    ],
    matchReason: 'Your top-ranked active series—next up is Season 2, Episode 4.',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BZDI5YzJhODQtMzQyNy00YWNmLWIxMjUtNDBjNjA5YWRjMzExXkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    bannerUrl:
      'https://m.media-amazon.com/images/M/MV5BZDI5YzJhODQtMzQyNy00YWNmLWIxMjUtNDBjNjA5YWRjMzExXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
  },
  {
    id: 'arrival',
    imdbId: 'tt2543164',
    imdbRating: 7.9,
    title: 'Arrival',
    type: 'movie',
    year: 2016,
    genres: ['Sci-Fi', 'Drama', 'Mystery'],
    runtimeMinutes: 116,
    service: 'Paramount+',
    quality: '4K HDR',
    alsoAvailable: 'Prime Video $3.99 rent',
    matchScore: 97,
    description:
      'A linguist works with the military to communicate with alien lifeforms after twelve mysterious spacecraft appear around the world.',
    about:
      'Linguist Louise Banks leads an elite team of investigators when gigantic spaceships touch down in 12 locations around the world. As nations teeter on the verge of global war, Banks and her crew must find a way to communicate with the extraterrestrial visitors.',
    directorOrCreator: 'Denis Villeneuve',
    cast: [
      { name: 'Amy Adams', role: 'Louise Banks' },
      { name: 'Jeremy Renner', role: 'Ian Donnelly' },
      { name: 'Forest Whitaker', role: 'Colonel Weber' },
      { name: 'Michael Stuhlbarg', role: 'Agent Halpern' },
    ],
    matchReason: 'Denis Villeneuve classic under 2 hours—re-watchable cerebral sci-fi.',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BMTExMzU0ODcxNDheQTJeQWpwZ15BbWU4MDE1OTI4MzAy._V1_FMjpg_UX600_.jpg',
    bannerUrl:
      'https://m.media-amazon.com/images/M/MV5BMTExMzU0ODcxNDheQTJeQWpwZ15BbWU4MDE1OTI4MzAy._V1_FMjpg_UX1000_.jpg',
  },
  {
    id: 'ex-machina',
    imdbId: 'tt0470752',
    imdbRating: 7.7,
    title: 'Ex Machina',
    type: 'movie',
    year: 2014,
    genres: ['Sci-Fi', 'Thriller'],
    runtimeMinutes: 108,
    service: 'Max',
    quality: '4K',
    alsoAvailable: 'Apple TV $3.99 rent',
    matchScore: 93,
    description:
      'A young programmer is selected to participate in a ground-breaking experiment in synthetic intelligence by evaluating the human qualities of a highly advanced humanoid A.I.',
    about:
      'Caleb, a 26-year-old programmer at the world’s largest internet company, wins a competition to spend a week at a private mountain retreat belonging to Nathan, the reclusive CEO. There, Caleb participates in a strange and fascinating experiment interacting with the world’s first true artificial intelligence, housed in the body of a beautiful robot girl.',
    directorOrCreator: 'Alex Garland',
    cast: [
      { name: 'Alicia Vikander', role: 'Ava' },
      { name: 'Domhnall Gleeson', role: 'Caleb Smith' },
      { name: 'Oscar Isaac', role: 'Nathan Bateman' },
      { name: 'Sonoya Mizuno', role: 'Kyoko' },
    ],
    matchReason: 'Tight 1h 48m psychological sci-fi thriller included on Max.',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BMTUxNzc0OTIxMV5BMl5BanBnXkFtZTgwNDI3NzU2NDE@._V1_FMjpg_UX600_.jpg',
    bannerUrl:
      'https://m.media-amazon.com/images/M/MV5BMTUxNzc0OTIxMV5BMl5BanBnXkFtZTgwNDI3NzU2NDE@._V1_FMjpg_UX1000_.jpg',
  },
  {
    id: 'blade-runner-2049',
    imdbId: 'tt1856101',
    imdbRating: 8.0,
    title: 'Blade Runner 2049',
    type: 'movie',
    year: 2017,
    genres: ['Sci-Fi', 'Thriller', 'Neo-Noir'],
    runtimeMinutes: 164,
    service: 'Max',
    quality: '4K DV',
    alsoAvailable: 'Prime Video $3.99 rent',
    matchScore: 95,
    description:
      'Young Blade Runner K’s discovery of a long-buried secret leads him to track down former Blade Runner Rick Deckard.',
    about:
      'Thirty years after the events of the first film, a new blade runner, LAPD Officer K, unearths a long-buried secret that has the potential to plunge what’s left of society into chaos. K’s discovery leads him on a quest to find Rick Deckard, a former LAPD blade runner who has been missing for 30 years.',
    directorOrCreator: 'Denis Villeneuve',
    cast: [
      { name: 'Ryan Gosling', role: 'K' },
      { name: 'Harrison Ford', role: 'Rick Deckard' },
      { name: 'Ana de Armas', role: 'Joi' },
      { name: 'Sylvia Hoeks', role: 'Luv' },
    ],
    matchReason: 'Rated 5.0 stars in your watched history.',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BNzA1Njg4NzYxOV5BMl5BanBnXkFtZTgwODk5NjU3MzI@._V1_FMjpg_UX600_.jpg',
    bannerUrl:
      'https://m.media-amazon.com/images/M/MV5BNzA1Njg4NzYxOV5BMl5BanBnXkFtZTgwODk5NjU3MzI@._V1_FMjpg_UX1000_.jpg',
  },
  {
    id: 'the-bear',
    imdbId: 'tt14452776',
    imdbRating: 8.6,
    title: 'The Bear',
    type: 'series',
    year: 2022,
    genres: ['Drama', 'Comedy'],
    runtimeMinutes: 34,
    seasons: 3,
    totalEpisodes: 28,
    episodesPerSeason: 10,
    service: 'Hulu',
    quality: '4K HDR',
    alsoAvailable: 'Disney+ Bundle',
    matchScore: 89,
    description:
      'A young chef from the fine dining world returns to Chicago to run his family’s sandwich shop.',
    about:
      'Carmen "Carmy" Berzatto, a brilliant young chef from the fine dining world, is forced to return home to Chicago to run his late brother’s Italian beef sandwich shop—fighting to transform both the shop and himself alongside a rough-around-the-edges kitchen crew.',
    directorOrCreator: 'Christopher Storer',
    cast: [
      { name: 'Jeremy Allen White', role: 'Carmen Berzatto' },
      { name: 'Ebon Moss-Bachrach', role: 'Richie Jerimovich' },
      { name: 'Ayo Edebiri', role: 'Sydney Adamu' },
      { name: 'Abby Elliott', role: 'Natalie Berzatto' },
    ],
    matchReason: 'Fast-paced 34-minute episodes great for weeknights.',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BMjk2NWI5OTctODcwYy00NGRmLWFmN2YtOTZiNzFiYjVlODBkXkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    bannerUrl:
      'https://m.media-amazon.com/images/M/MV5BMjk2NWI5OTctODcwYy00NGRmLWFmN2YtOTZiNzFiYjVlODBkXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
  },
  {
    id: 'past-lives',
    imdbId: 'tt13238346',
    imdbRating: 7.8,
    title: 'Past Lives',
    type: 'movie',
    year: 2023,
    genres: ['Drama', 'Romance'],
    runtimeMinutes: 106,
    service: 'Paramount+',
    quality: '4K',
    alsoAvailable: 'Prime Video $5.99 rent',
    matchScore: 90,
    description:
      'Nora and Hae Sung, two deeply connected childhood friends, are wrested apart after Nora’s family emigrates from South Korea.',
    about:
      'Nora and Hae Sung, two deeply connected childhood friends, are wrested apart after Nora’s family emigrates from South Korea. Two decades later, they are reunited in New York for one fateful week as they confront notions of destiny, love, and the choices that make a life.',
    directorOrCreator: 'Celine Song',
    cast: [
      { name: 'Greta Lee', role: 'Nora' },
      { name: 'Teo Yoo', role: 'Hae Sung' },
      { name: 'John Magaro', role: 'Arthur' },
    ],
    matchReason: 'Intimate, critically acclaimed drama under 2 hours.',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BYjQyMTNhNjUtN2VmYy00NWRhLTkwOTctMGVmNTBmNDIxYjZhXkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    bannerUrl:
      'https://m.media-amazon.com/images/M/MV5BYjQyMTNhNjUtN2VmYy00NWRhLTkwOTctMGVmNTBmNDIxYjZhXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
  },
  {
    id: 'annihilation',
    imdbId: 'tt2798920',
    imdbRating: 6.8,
    title: 'Annihilation',
    type: 'movie',
    year: 2018,
    genres: ['Sci-Fi', 'Thriller', 'Horror'],
    runtimeMinutes: 115,
    service: 'Netflix',
    quality: '4K HDR',
    alsoAvailable: 'Paramount+ Included',
    matchScore: 91,
    description:
      'A biologist signs up for a dangerous, secret expedition into a mysterious zone where the laws of nature don’t apply.',
    about:
      'A biologist’s husband disappears. She puts her name forward for an expedition into an environmental disaster zone, but doesn’t find what she’s expecting. The expedition team is made up of the biologist, an anthropologist, a psychologist, a surveyor, and a linguist.',
    directorOrCreator: 'Alex Garland',
    cast: [
      { name: 'Natalie Portman', role: 'Lena' },
      { name: 'Jennifer Jason Leigh', role: 'Dr. Ventress' },
      { name: 'Gina Rodriguez', role: 'Anya Thorensen' },
      { name: 'Tessa Thompson', role: 'Josie Radek' },
    ],
    matchReason: 'From Alex Garland (Ex Machina) — under 2 hours and on Netflix.',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BMTk2Mjc2NzYxNl5BMl5BanBnXkFtZTgwMTA2OTA1NDM@._V1_FMjpg_UX600_.jpg',
    bannerUrl:
      'https://m.media-amazon.com/images/M/MV5BMTk2Mjc2NzYxNl5BMl5BanBnXkFtZTgwMTA2OTA1NDM@._V1_FMjpg_UX1000_.jpg',
  },
  {
    id: 'andor',
    imdbId: 'tt9253284',
    imdbRating: 8.4,
    title: 'Andor',
    type: 'series',
    year: 2022,
    genres: ['Sci-Fi', 'Thriller', 'Action'],
    runtimeMinutes: 45,
    seasons: 1,
    totalEpisodes: 12,
    episodesPerSeason: 12,
    service: 'Disney+',
    quality: '4K DV',
    alsoAvailable: 'Exclusive to Disney+',
    matchScore: 92,
    description:
      'In an era filled with danger, deception and intrigue, Cassian Andor embarks on a path that is destined to turn him into a rebel hero.',
    about:
      'Prequel series to Rogue One: A Star Wars Story, following thief-turned-rebel spy Cassian Andor during the five formative years leading up to the Rebellion against the Galactic Empire.',
    directorOrCreator: 'Tony Gilroy',
    cast: [
      { name: 'Diego Luna', role: 'Cassian Andor' },
      { name: 'Stellan Skarsgård', role: 'Luthen Rael' },
      { name: 'Genevieve O’Reilly', role: 'Mon Mothma' },
      { name: 'Denise Gough', role: 'Dedra Meero' },
    ],
    matchReason: 'Grounded espionage thriller with prestige cinema craft.',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BNGI2MTJjMjUtMTJhOC00YTY2LTg1NjUtMTdmMjg4YTk2YjM5XkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    bannerUrl:
      'https://m.media-amazon.com/images/M/MV5BNGI2MTJjMjUtMTJhOC00YTY2LTg1NjUtMTdmMjg4YTk2YjM5XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
  },
  {
    id: 'shogun',
    imdbId: 'tt2788316',
    imdbRating: 8.6,
    title: 'Shōgun',
    type: 'series',
    year: 2024,
    genres: ['Drama', 'History', 'Epic'],
    runtimeMinutes: 60,
    seasons: 1,
    totalEpisodes: 10,
    episodesPerSeason: 10,
    service: 'Hulu',
    quality: '4K HDR',
    alsoAvailable: 'Disney+ Bundle',
    matchScore: 94,
    description:
      'When a mysterious European ship is found marooned in a nearby fishing village, Lord Yoshii Toranaga discovers secrets that could tip the scales of power.',
    about:
      'Set in Japan in the year 1600 at the dawn of a century-defining civil war, Lord Yoshii Toranaga is fighting for his life as his enemies on the Council of Regents unite against him, when a mysterious European ship is found marooned in a nearby fishing village.',
    directorOrCreator: 'Rachel Kondo & Justin Marks',
    cast: [
      { name: 'Hiroyuki Sanada', role: 'Lord Yoshii Toranaga' },
      { name: 'Cosmo Jarvis', role: 'John Blackthorne' },
      { name: 'Anna Sawai', role: 'Toda Mariko' },
      { name: 'Tadanobu Asano', role: 'Kashigi Yabushige' },
    ],
    matchReason: 'Sweeping historical epic with prestige production value.',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BZmJkMDRjYzEtMWI3Ny00OWE3LWJlNTItMGQ1MTQzMzc3NDY5XkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    bannerUrl:
      'https://m.media-amazon.com/images/M/MV5BZmJkMDRjYzEtMWI3Ny00OWE3LWJlNTItMGQ1MTQzMzc3NDY5XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
  },
  {
    id: 'coherence',
    imdbId: 'tt2866360',
    imdbRating: 7.2,
    title: 'Coherence',
    type: 'movie',
    year: 2013,
    genres: ['Sci-Fi', 'Thriller', 'Mystery'],
    runtimeMinutes: 89,
    service: 'Prime Video',
    quality: 'HD',
    alsoAvailable: 'Hulu Included',
    matchScore: 89,
    description:
      'Strange things begin to happen when a group of friends gather for a dinner party on an evening when a comet is passing overhead.',
    about:
      'On the night of an astronomical anomaly, eight friends at a dinner party experience a troubling chain of reality-bending events. Part cerebral sci-fi and part relationship drama, the film unfolds in one tense evening.',
    directorOrCreator: 'James Ward Byrkit',
    cast: [
      { name: 'Emily Baldoni', role: 'Emily' },
      { name: 'Maury Sterling', role: 'Kevin' },
      { name: 'Nicholas Brendon', role: 'Mike' },
      { name: 'Lorene Scafaria', role: 'Lee' },
    ],
    matchReason: 'Mind-bending 89-minute indie sci-fi puzzle.',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BNzQ3ODUzNDY2M15BMl5BanBnXkFtZTgwNzg0ODY2MTE@._V1_FMjpg_UX600_.jpg',
    bannerUrl:
      'https://m.media-amazon.com/images/M/MV5BNzQ3ODUzNDY2M15BMl5BanBnXkFtZTgwNzg0ODY2MTE@._V1_FMjpg_UX1000_.jpg',
  },
];

export function formatRuntime(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

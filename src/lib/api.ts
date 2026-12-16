// Keyless data layer: Apple iTunes (movies) + TVmaze (series, people).
// Both APIs are public, need no key, and allow browser requests (CORS).

export type Kind = 'movie' | 'tv';

export interface Title {
  kind: Kind;
  id: string;
  name: string;
  year: string;
  date?: string;
  poster: string;
  posterLg?: string;
  rating?: number;
  genres: string[];
  overview?: string;
  // movie extras
  director?: string;
  preview?: string;
  link?: string;
  price?: string;
  rent?: string;
  // tv extras
  network?: string;
  lang?: string;
  status?: string;
  weight?: number;
}

/* ---------- helpers ---------- */

const cache = new Map<string, Promise<unknown>>();
function getJSON<T>(url: string): Promise<T> {
  const hit = cache.get(url);
  if (hit) return hit as Promise<T>;
  const p = fetch(url)
    .then((r) => {
      if (r.status === 404) throw new Error('not-found');
      if (!r.ok) throw new Error(`http-${r.status}`);
      return r.json() as Promise<T>;
    })
    .catch((e) => {
      cache.delete(url);
      throw e;
    });
  cache.set(url, p);
  return p;
}

const AR = /[؀-ۿ]/;
/** Prefer the English/Latin form of a title (e.g. "أيامنا الحلوة (Our Beautiful Days)" → "Our Beautiful Days"). */
export function englishName(s: string): string {
  const clean = s.replace(/\s+/g, ' ').trim();
  if (!AR.test(clean)) return clean;
  const paren = clean.match(/\(([^()]*[A-Za-z][^()]*)\)/);
  if (paren) return paren[1].trim();
  const latin = clean.replace(/[؀-ۿ]+/g, '').replace(/[\s\-–—:|/]+$/g, '').replace(/^[\s\-–—:|/]+/g, '').trim();
  return /[A-Za-z]{2}/.test(latin) ? latin : clean;
}

const art = (u: string | undefined, size: string) => (u ? u.replace(/\/[^/]+bb\.(png|jpg|jpeg|webp)$/i, `/${size}bb.jpg`) : '');
const stripHtml = (s?: string | null) => (s ? s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim() : '');

/* ---------- movies: iTunes ---------- */

export const MOVIE_GENRES: { id: number; ar: string; en: string }[] = [
  { id: 4401, ar: 'أكشن ومغامرة', en: 'Action & Adventure' },
  { id: 4404, ar: 'كوميدي', en: 'Comedy' },
  { id: 4406, ar: 'دراما', en: 'Drama' },
  { id: 4416, ar: 'إثارة', en: 'Thriller' },
  { id: 4413, ar: 'خيال علمي وفانتازيا', en: 'Sci-Fi & Fantasy' },
  { id: 4408, ar: 'رعب', en: 'Horror' },
  { id: 4412, ar: 'رومانسي', en: 'Romance' },
  { id: 4410, ar: 'أطفال وعيلة', en: 'Kids & Family' },
  { id: 4402, ar: 'أنمي', en: 'Anime' },
  { id: 4433, ar: 'عربي وشرق أوسط', en: 'Middle Eastern' },
  { id: 4405, ar: 'وثائقي', en: 'Documentary' },
  { id: 4403, ar: 'كلاسيكي', en: 'Classics' },
  { id: 4428, ar: 'كوري', en: 'Korean' },
  { id: 4431, ar: 'هندي', en: 'Bollywood' },
  { id: 4430, ar: 'تركي', en: 'Turkish' },
  { id: 4417, ar: 'رياضة', en: 'Sports' },
];

/* eslint-disable @typescript-eslint/no-explicit-any */
function fromFeed(e: any): Title {
  const imgs = e['im:image'] ?? [];
  const raw = imgs[imgs.length - 1]?.label as string | undefined;
  const date = e['im:releaseDate']?.label as string | undefined;
  const enc = (e.link ?? []).find?.((l: any) => l.attributes?.rel === 'enclosure');
  const alt = (Array.isArray(e.link) ? e.link : [e.link]).find((l: any) => l?.attributes?.rel === 'alternate');
  return {
    kind: 'movie',
    id: String(e.id?.attributes?.['im:id'] ?? ''),
    name: englishName(e['im:name']?.label ?? ''),
    year: date ? date.slice(0, 4) : '',
    date,
    poster: art(raw, '400x600'),
    posterLg: art(raw, '1000x1500'),
    genres: e.category?.attributes?.term ? [e.category.attributes.term] : [],
    overview: e.summary?.label,
    director: e['im:artist']?.label,
    preview: enc?.attributes?.href,
    link: alt?.attributes?.href,
    price: e['im:price']?.label,
    rent: e['im:rentalPrice']?.label,
  };
}

function fromLookup(x: any): Title {
  return {
    kind: 'movie',
    id: String(x.trackId),
    name: englishName(x.trackName ?? ''),
    year: (x.releaseDate ?? '').slice(0, 4),
    date: x.releaseDate,
    poster: art(x.artworkUrl100, '400x600'),
    posterLg: art(x.artworkUrl100, '1000x1500'),
    genres: x.primaryGenreName ? [x.primaryGenreName] : [],
    overview: x.longDescription || x.shortDescription,
    director: x.artistName,
    preview: x.previewUrl,
    link: x.trackViewUrl,
    price: x.trackHdPrice ? `${x.currency} ${x.trackHdPrice}` : x.trackPrice ? `${x.currency} ${x.trackPrice}` : undefined,
    rent: x.trackHdRentalPrice ? `${x.currency} ${x.trackHdRentalPrice}` : x.trackRentalPrice ? `${x.currency} ${x.trackRentalPrice}` : undefined,
    status: x.contentAdvisoryRating,
    weight: x.trackTimeMillis ? Math.round(x.trackTimeMillis / 60000) : undefined,
  };
}

const known = new Map<string, Title>();
function remember(list: Title[]) {
  for (const t of list) if (!known.has(`${t.kind}-${t.id}`)) known.set(`${t.kind}-${t.id}`, t);
  return list;
}
export const peek = (kind: Kind, id: string) => known.get(`${kind}-${id}`);

/** Top movies chart for a store (optionally one genre). Up to 100 items. */
export async function movieFeed(store: string, genre?: number, limit = 100): Promise<Title[]> {
  const url = (s: string) => `https://itunes.apple.com/${s}/rss/topmovies/limit=${limit}${genre ? `/genre=${genre}` : ''}/json`;
  let j = await getJSON<any>(url(store.toLowerCase())).catch(() => null);
  let entries = j?.feed?.entry;
  if (!entries || (Array.isArray(entries) && entries.length < 4)) {
    // Some stores carry few films in a genre: fall back to the US store.
    const us = await getJSON<any>(url('us')).catch(() => null);
    const more = us?.feed?.entry;
    if (more) entries = [...(Array.isArray(entries) ? entries : entries ? [entries] : []), ...(Array.isArray(more) ? more : [more])];
    j = us;
  }
  if (!entries) return [];
  const list = (Array.isArray(entries) ? entries : [entries]).map(fromFeed).filter((t: Title) => t.id && t.poster);
  const seen = new Set<string>();
  return remember(list.filter((t: Title) => !seen.has(t.id) && !!seen.add(t.id)));
}

/** Arabic movies: the iTunes "Middle Eastern" chart across Gulf stores, newest first. */
export async function arabicMovies(): Promise<Title[]> {
  const lists = await Promise.all(['ae', 'sa', 'eg', 'us'].map((s) => movieFeed(s, 4433).catch(() => [] as Title[])));
  const seen = new Set<string>();
  return lists.flat().filter((t) => !seen.has(t.id) && !!seen.add(t.id)).sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
}

export async function movie(id: string, store: string): Promise<Title> {
  for (const s of [store.toLowerCase(), 'us']) {
    const j = await getJSON<any>(`https://itunes.apple.com/lookup?id=${encodeURIComponent(id)}&country=${s}`).catch(() => null);
    const x = j?.results?.[0];
    if (x) {
      const t = fromLookup(x);
      const p = peek('movie', id);
      return { ...p, ...Object.fromEntries(Object.entries(t).filter(([, v]) => v !== undefined && v !== '')) } as Title;
    }
  }
  const p = peek('movie', id);
  if (p) return p;
  throw new Error('not-found');
}

/** Movie search over the store's charts (iTunes search has no movie results for browsers). */
export async function searchMovies(q: string, store: string): Promise<Title[]> {
  const needle = q.trim().toLowerCase();
  if (needle.length < 2) return [];
  const feeds = await Promise.all([movieFeed(store), ...MOVIE_GENRES.map((g) => movieFeed(store, g.id).catch(() => [] as Title[]))]);
  const seen = new Set<string>();
  return feeds
    .flat()
    .filter((t) => !seen.has(t.id) && !!seen.add(t.id))
    .filter((t) => `${t.name} ${t.director ?? ''}`.toLowerCase().includes(needle));
}

/* ---------- series: TVmaze ---------- */

function fromShow(s: any): Title {
  return {
    kind: 'tv',
    id: String(s.id),
    name: englishName(s.name ?? ''),
    year: (s.premiered ?? '').slice(0, 4),
    date: s.premiered ?? undefined,
    poster: s.image?.medium ?? '',
    posterLg: s.image?.original ?? s.image?.medium ?? '',
    rating: s.rating?.average ?? undefined,
    genres: s.genres ?? [],
    overview: stripHtml(s.summary),
    network: s.webChannel?.name ?? s.network?.name,
    lang: s.language ?? undefined,
    status: s.status,
    weight: s.weight,
    link: s.officialSite ?? s.url,
  };
}

/** Compact record produced by scripts/build-catalog.mjs. */
interface Slim { i: number; n: string; y: string; d?: string; p: string; g?: string[]; l?: string; w: number; r?: number; s?: string; net?: string }
const fromSlim = (x: Slim): Title => ({
  kind: 'tv',
  id: String(x.i),
  name: englishName(x.n),
  year: x.y,
  date: x.d,
  poster: x.p.startsWith('http') ? x.p : `https://static.tvmaze.com/uploads/images/medium_portrait/${x.p}`,
  rating: x.r,
  genres: x.g ?? [],
  lang: x.l,
  weight: x.w,
  status: x.s,
  network: x.net,
});

let catalogP: Promise<Title[]> | null = null;
/** Series catalogue built daily on GitHub Actions from the full TVmaze index. Falls back to live schedules. */
export function seriesCatalog(): Promise<Title[]> {
  if (!catalogP) {
    catalogP = fetch(`${import.meta.env.BASE_URL}data/catalog.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('no-catalog'))))
      .then((j: { shows: Slim[] }) => remember(j.shows.map(fromSlim)))
      .catch(async () => {
        const lists = await Promise.all([airingToday(), ...[0, 1].map((k) => airingToday(-k - 1))]);
        const seen = new Set<string>();
        return lists.flat().filter((t) => !seen.has(t.id) && !!seen.add(t.id));
      });
  }
  return catalogP;
}

const dayISO = (offset = 0) => {
  const d = new Date(Date.now() + offset * 864e5);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Shows with new episodes on streaming services today (newest first by popularity). */
export async function airingToday(offset = 0): Promise<Title[]> {
  const date = dayISO(offset);
  const [web, us] = await Promise.all([
    getJSON<any[]>(`https://api.tvmaze.com/schedule/web?date=${date}`).catch(() => []),
    getJSON<any[]>(`https://api.tvmaze.com/schedule?country=US&date=${date}`).catch(() => []),
  ]);
  const seen = new Set<number>();
  const shows = [...web, ...us]
    .map((e) => e._embedded?.show ?? e.show)
    .filter((s) => s && s.image && !seen.has(s.id) && !!seen.add(s.id))
    .filter((s) => ['English', 'Arabic', 'Korean', 'Japanese', 'Spanish', 'Turkish'].includes(s.language))
    .sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0));
  return remember(shows.map(fromShow));
}

export interface Episode { id: number; season: number; number: number | null; name: string; airdate?: string; runtime?: number; image?: string; summary?: string }
export interface CastMember { id: number; name: string; character?: string; image?: string }
export interface ShowDetails extends Title { seasons: { id: number; number: number; name?: string; episodeOrder?: number }[]; episodes: Episode[]; cast: CastMember[]; imdb?: string; officialSite?: string; runtime?: number; ended?: string }

export async function show(id: string): Promise<ShowDetails> {
  const s = await getJSON<any>(`https://api.tvmaze.com/shows/${encodeURIComponent(id)}?embed[]=cast&embed[]=seasons&embed[]=episodes`);
  const e = s._embedded ?? {};
  return {
    ...fromShow(s),
    seasons: (e.seasons ?? []).map((x: any) => ({ id: x.id, number: x.number, name: x.name, episodeOrder: x.episodeOrder })),
    episodes: (e.episodes ?? []).map((x: any) => ({ id: x.id, season: x.season, number: x.number, name: x.name, airdate: x.airdate, runtime: x.runtime, image: x.image?.medium, summary: stripHtml(x.summary) })),
    cast: (e.cast ?? []).slice(0, 24).map((c: any) => ({ id: c.person.id, name: c.person.name, character: c.character?.name, image: c.person.image?.medium })),
    imdb: s.externals?.imdb,
    officialSite: s.officialSite ?? undefined,
    runtime: s.averageRuntime ?? s.runtime ?? undefined,
    ended: s.ended ?? undefined,
  };
}

export async function searchShows(q: string): Promise<Title[]> {
  if (q.trim().length < 2) return [];
  const j = await getJSON<any[]>(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q.trim())}`);
  return remember(j.map((x) => fromShow(x.show)));
}

export interface PersonInfo { id: number; name: string; image?: string; birthday?: string; country?: string; credits: Title[] }
export async function person(id: string): Promise<PersonInfo> {
  const [p, credits] = await Promise.all([
    getJSON<any>(`https://api.tvmaze.com/people/${encodeURIComponent(id)}`),
    getJSON<any[]>(`https://api.tvmaze.com/people/${encodeURIComponent(id)}/castcredits?embed=show`).catch(() => []),
  ]);
  const seen = new Set<number>();
  const shows = credits.map((c) => c._embedded?.show).filter((s) => s && !seen.has(s.id) && !!seen.add(s.id));
  return {
    id: p.id,
    name: p.name,
    image: p.image?.original ?? p.image?.medium,
    birthday: p.birthday ?? undefined,
    country: p.country?.name,
    credits: remember(shows.map(fromShow)).sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0)),
  };
}

export async function searchPeople(q: string): Promise<{ id: number; name: string; image?: string }[]> {
  if (q.trim().length < 2) return [];
  const j = await getJSON<any[]>(`https://api.tvmaze.com/search/people?q=${encodeURIComponent(q.trim())}`);
  return j.map((x) => ({ id: x.person.id, name: x.person.name, image: x.person.image?.medium }));
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/* ---------- series filters ---------- */

export const SERIES_FILTERS: { key: string; ar: string; en: string; test: (t: Title) => boolean }[] = [
  { key: 'all', ar: 'الكل', en: 'All', test: () => true },
  { key: 'new', ar: 'جديد', en: 'New', test: (t) => !!t.date && Date.now() - Date.parse(t.date) < 400 * 864e5 },
  { key: 'arabic', ar: 'عربي', en: 'Arabic', test: (t) => t.lang === 'Arabic' },
  { key: 'Drama', ar: 'دراما', en: 'Drama', test: (t) => t.genres.includes('Drama') },
  { key: 'Comedy', ar: 'كوميدي', en: 'Comedy', test: (t) => t.genres.includes('Comedy') },
  { key: 'Crime', ar: 'جريمة', en: 'Crime', test: (t) => t.genres.includes('Crime') },
  { key: 'Action', ar: 'أكشن', en: 'Action', test: (t) => t.genres.includes('Action') },
  { key: 'Thriller', ar: 'إثارة', en: 'Thriller', test: (t) => t.genres.includes('Thriller') || t.genres.includes('Mystery') },
  { key: 'Science-Fiction', ar: 'خيال علمي', en: 'Sci-Fi', test: (t) => t.genres.includes('Science-Fiction') || t.genres.includes('Fantasy') },
  { key: 'Romance', ar: 'رومانسي', en: 'Romance', test: (t) => t.genres.includes('Romance') },
  { key: 'Horror', ar: 'رعب', en: 'Horror', test: (t) => t.genres.includes('Horror') },
  { key: 'kids', ar: 'أطفال', en: 'Kids', test: (t) => t.genres.includes('Children') || t.genres.includes('Family') },
  { key: 'Anime', ar: 'أنمي', en: 'Anime', test: (t) => t.genres.includes('Anime') },
  { key: 'korean', ar: 'كوري', en: 'Korean', test: (t) => t.lang === 'Korean' },
  { key: 'turkish', ar: 'تركي', en: 'Turkish', test: (t) => t.lang === 'Turkish' },
];

export const byWeight = (a: Title, b: Title) => (b.weight ?? 0) - (a.weight ?? 0);
export const byDate = (a: Title, b: Title) => (b.date ?? '').localeCompare(a.date ?? '');
export const byRating = (a: Title, b: Title) => (b.rating ?? 0) - (a.rating ?? 0);

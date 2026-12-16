// TMDB v3 client. Works with a v4 "API Read Access Token" (Bearer) or a v3 api_key.
import { mockFetch } from './mock';

export type MediaType = 'movie' | 'tv';

export interface Item {
  id: number;
  media_type?: MediaType | 'person';
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  original_language?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  profile_path?: string | null;
  vote_average?: number;
  vote_count?: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
  popularity?: number;
  known_for_department?: string;
  character?: string;
  job?: string;
}

export interface Page<T = Item> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface Video { key: string; site: string; type: string; name: string; iso_639_1: string; official?: boolean }
export interface Provider { provider_id: number; provider_name: string; logo_path: string }
export interface ProviderRegion { link?: string; flatrate?: Provider[]; free?: Provider[]; ads?: Provider[]; rent?: Provider[]; buy?: Provider[] }
export interface Genre { id: number; name: string }
export interface Person { id: number; name: string; profile_path: string | null; character?: string; roles?: { character: string }[]; known_for_department?: string }

export interface Details extends Item {
  genres?: Genre[];
  runtime?: number;
  episode_run_time?: number[];
  number_of_seasons?: number;
  number_of_episodes?: number;
  seasons?: { id: number; season_number: number; name: string; episode_count: number; air_date?: string; poster_path?: string | null }[];
  tagline?: string;
  status?: string;
  spoken_languages?: { iso_639_1: string; english_name: string; name: string }[];
  production_countries?: { iso_3166_1: string; name: string }[];
  origin_country?: string[];
  videos?: { results: Video[] };
  credits?: { cast: Person[]; crew: (Person & { job: string })[] };
  aggregate_credits?: { cast: Person[] };
  recommendations?: Page;
  similar?: Page;
  'watch/providers'?: { results: Record<string, ProviderRegion> };
  translations?: { translations: { iso_639_1: string; data: { title?: string; name?: string; overview?: string } }[] };
  release_dates?: { results: { iso_3166_1: string; release_dates: { certification: string }[] }[] };
  content_ratings?: { results: { iso_3166_1: string; rating: string }[] };
  external_ids?: { imdb_id?: string };
  created_by?: { name: string }[];
}

export interface Episode { id: number; episode_number: number; name: string; overview: string; still_path: string | null; air_date?: string; runtime?: number; vote_average?: number }
export interface Season { id: number; name: string; overview: string; season_number: number; episodes: Episode[]; poster_path?: string | null }

export interface PersonDetails {
  id: number;
  name: string;
  biography: string;
  birthday?: string | null;
  place_of_birth?: string | null;
  profile_path: string | null;
  known_for_department?: string;
  combined_credits?: { cast: Item[]; crew: Item[] };
}

const BUILD_TOKEN = (import.meta.env.VITE_TMDB_TOKEN as string | undefined)?.trim() || '';
const TOKEN_KEY = 'vero:tmdb-token';

export function getToken(): string {
  try {
    return localStorage.getItem(TOKEN_KEY)?.trim() || BUILD_TOKEN;
  } catch {
    return BUILD_TOKEN;
  }
}
export function setToken(t: string) {
  try {
    if (t.trim()) localStorage.setItem(TOKEN_KEY, t.trim());
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}
export const hasBuildToken = !!BUILD_TOKEN;
export const isMock = import.meta.env.VITE_MOCK === '1';

const cache = new Map<string, Promise<unknown>>();

export class TmdbError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function tmdb<T>(path: string, params: Record<string, string | number | boolean | undefined> = {}): Promise<T> {
  const token = getToken();
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') q.set(k, String(v));
  const isBearer = token.startsWith('eyJ');
  if (token && !isBearer) q.set('api_key', token);
  const url = `https://api.themoviedb.org/3/${path}?${q.toString()}`;
  if (isMock) return mockFetch(path, params) as Promise<T>;
  if (!token) throw new TmdbError(401, 'missing-token');
  if (cache.has(url)) return cache.get(url) as Promise<T>;
  const p = fetch(url, { headers: isBearer ? { Authorization: `Bearer ${token}`, accept: 'application/json' } : { accept: 'application/json' } }).then(async (r) => {
    if (!r.ok) {
      cache.delete(url);
      throw new TmdbError(r.status, r.status === 401 ? 'invalid-token' : `http-${r.status}`);
    }
    return r.json();
  });
  cache.set(url, p);
  return p as Promise<T>;
}

const IMG = 'https://image.tmdb.org/t/p';
export const img = (path: string | null | undefined, size: 'w92' | 'w154' | 'w185' | 'w300' | 'w342' | 'w500' | 'w780' | 'w1280' | 'original' | 'h632' | 'w45') =>
  path ? (isMock ? '' : `${IMG}/${size}${path}`) : '';

export const titleOf = (i: Item) => i.title || i.name || i.original_title || i.original_name || '';
export const dateOf = (i: Item) => i.release_date || i.first_air_date || '';
export const yearOf = (i: Item) => dateOf(i).slice(0, 4);
export const typeOf = (i: Item, fallback: MediaType = 'movie'): MediaType => (i.media_type === 'tv' || i.media_type === 'movie' ? i.media_type : i.first_air_date !== undefined && i.release_date === undefined ? 'tv' : fallback);

export function pickTrailer(videos: Video[] = [], lang: string): Video | undefined {
  const yt = videos.filter((v) => v.site === 'YouTube');
  const score = (v: Video) => (v.iso_639_1 === lang ? 4 : v.iso_639_1 === 'en' ? 2 : 0) + (v.type === 'Trailer' ? 3 : v.type === 'Teaser' ? 1 : 0) + (v.official ? 1 : 0);
  return yt.sort((a, b) => score(b) - score(a))[0];
}

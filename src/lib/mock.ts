// Offline fixture used only when VITE_MOCK=1 (local UI testing without a TMDB token).
const names = ['The Long Night', 'Al Ghareeb', 'Star Harbor', 'Sandcastle', 'Nile Story', 'Paper Moons', 'Blue Lantern', 'Iron Garden'];
const gen = (n: number, tv = false) =>
  Array.from({ length: n }, (_, i) => ({
    id: 1000 + i + (tv ? 500 : 0),
    media_type: tv ? 'tv' : 'movie',
    [tv ? 'name' : 'title']: `${names[i % names.length]} ${i + 1}`,
    overview: 'A test overview used only in offline mock mode so the layout can be checked without network access.',
    poster_path: '/x.jpg',
    backdrop_path: '/y.jpg',
    vote_average: 6 + (i % 4),
    vote_count: 100 + i,
    [tv ? 'first_air_date' : 'release_date']: `20${10 + (i % 15)}-0${(i % 9) + 1}-10`,
    genre_ids: [18, 16],
    original_language: i % 3 ? 'en' : 'ar',
  }));

export async function mockFetch(path: string, params: Record<string, unknown>): Promise<unknown> {
  await new Promise((r) => setTimeout(r, 60));
  const tv = path.includes('tv');
  if (path.startsWith('watch/providers/')) return { results: [{ provider_id: 8, provider_name: 'Netflix', logo_path: '/n.jpg', display_priorities: { EG: 1 } }, { provider_id: 1715, provider_name: 'Shahid VIP', logo_path: '/s.jpg', display_priorities: { EG: 2 } }] };
  if (path.startsWith('genre/')) return { genres: [{ id: 28, name: 'Action' }, { id: 16, name: 'Animation' }, { id: 18, name: 'Drama' }, { id: 35, name: 'Comedy' }] };
  if (path.startsWith('person/')) return { id: 1, name: 'Test Person', biography: 'Bio.', profile_path: null, combined_credits: { cast: gen(12), crew: [] } };
  if (/^(movie|tv)\/\d+\/season\//.test(path)) return { id: 9, name: 'Season 1', overview: '', season_number: 1, episodes: Array.from({ length: 8 }, (_, i) => ({ id: i, episode_number: i + 1, name: `Episode ${i + 1}`, overview: 'Episode overview.', still_path: null, runtime: 45 })) };
  if (/^(movie|tv)\/\d+$/.test(path)) {
    const base = gen(1, tv)[0];
    return {
      ...base,
      id: Number(path.split('/')[1]),
      genres: [{ id: 18, name: 'Drama' }],
      runtime: 118,
      tagline: 'A tagline.',
      number_of_seasons: 2,
      seasons: [{ id: 1, season_number: 1, name: 'Season 1', episode_count: 8 }, { id: 2, season_number: 2, name: 'Season 2', episode_count: 10 }],
      videos: { results: [{ key: 'dQw4w9WgXcQ', site: 'YouTube', type: 'Trailer', name: 'Trailer', iso_639_1: 'en' }] },
      credits: { cast: Array.from({ length: 10 }, (_, i) => ({ id: i, name: `Actor ${i}`, character: 'Role', profile_path: null })), crew: [{ id: 1, name: 'Director X', job: 'Director', profile_path: null }] },
      aggregate_credits: { cast: Array.from({ length: 10 }, (_, i) => ({ id: i, name: `Actor ${i}`, roles: [{ character: 'Role' }], profile_path: null })) },
      recommendations: { page: 1, results: gen(10, tv), total_pages: 1, total_results: 10 },
      'watch/providers': { results: { EG: { link: 'https://www.themoviedb.org', flatrate: [{ provider_id: 8, provider_name: 'Netflix', logo_path: '/n.jpg' }] } } },
      translations: { translations: [{ iso_639_1: 'ar', data: { title: 'عنوان', overview: 'قصة' } }] },
      spoken_languages: [{ iso_639_1: 'en', english_name: 'English', name: 'English' }],
    };
  }
  void params;
  return { page: 1, results: gen(20, tv), total_pages: 3, total_results: 60 };
}

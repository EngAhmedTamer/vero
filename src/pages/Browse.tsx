import { useEffect, useMemo, useState } from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { Card, KeyNotice } from '../components/ui';
import { useT } from '../lib/i18n';
import { useStore } from '../lib/store';
import { useTmdb } from '../lib/useTmdb';
import { tmdb, img, type Genre, type Item, type Page } from '../lib/tmdb';

type Cat = 'movies' | 'series' | 'kids' | 'arabic' | 'free-legal';
const CATS: Cat[] = ['movies', 'series', 'kids', 'arabic', 'free-legal'];

interface ProviderInfo { provider_id: number; provider_name: string; logo_path: string; display_priorities?: Record<string, number> }

export default function Browse() {
  const { cat = 'movies' } = useParams();
  const [sp, setSp] = useSearchParams();
  const { t, tmdbLang, lang } = useT();
  const { region } = useStore();
  const c = cat as Cat;
  const type: 'movie' | 'tv' = sp.get('type') === 'tv' || (c === 'series' && sp.get('type') !== 'movie') ? 'tv' : 'movie';
  const genre = sp.get('genre') ?? '';
  const sort = sp.get('sort') ?? 'popularity.desc';
  const year = sp.get('year') ?? '';
  const provider = sp.get('provider') ?? '';
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [total, setTotal] = useState(1);
  const [err, setErr] = useState<string | null>(null);

  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v);
    else n.delete(k);
    setSp(n, { replace: true });
  };

  const genres = useTmdb<{ genres: Genre[] }>(`genre/${type}/list`, { language: tmdbLang });
  const providers = useTmdb<{ results: ProviderInfo[] }>(`watch/providers/${type}`, { watch_region: region, language: tmdbLang });
  const topProviders = useMemo(
    () => [...(providers.data?.results ?? [])].sort((a, b) => (a.display_priorities?.[region] ?? 99) - (b.display_priorities?.[region] ?? 99)).slice(0, 10),
    [providers.data, region],
  );

  const params = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const dateKey = type === 'movie' ? 'primary_release_date' : 'first_air_date';
    const p: Record<string, string | number> = { language: tmdbLang, sort_by: sort === 'date.desc' ? `${dateKey}.desc` : sort, include_adult: 'false', [`${dateKey}.lte`]: today };
    if (sort === 'vote_average.desc') p['vote_count.gte'] = 300;
    if (sort === 'date.desc') p['vote_count.gte'] = 5;
    if (year) p[type === 'movie' ? 'primary_release_year' : 'first_air_date_year'] = year;
    const g: string[] = genre ? [genre] : [];
    if (c === 'kids') g.push(type === 'movie' ? '16' : '16|10762');
    if (g.length) p.with_genres = g.join(',');
    if (c === 'kids') p.without_genres = '27,53,80';
    if (c === 'arabic') p.with_original_language = 'ar';
    if (c === 'free-legal') {
      p.watch_region = region;
      p.with_watch_monetization_types = 'free|ads';
    }
    if (provider) {
      p.watch_region = region;
      p.with_watch_providers = provider;
    }
    return p;
  }, [type, sort, year, genre, c, region, provider, tmdbLang]);

  const key = JSON.stringify([type, params]);
  useEffect(() => {
    setItems([]);
    setPage(1);
  }, [key]);
  useEffect(() => {
    let live = true;
    setBusy(true);
    setErr(null);
    tmdb<Page>(`discover/${type}`, { ...params, page })
      .then((r) => {
        if (!live) return;
        setTotal(r.total_pages);
        setItems((prev) => {
          const seen = new Set(prev.map((x) => x.id));
          return [...(page === 1 ? [] : prev), ...r.results.filter((x) => !seen.has(x.id) || page === 1)];
        });
      })
      .catch((e: Error) => live && setErr(e.message))
      .finally(() => live && setBusy(false));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, page]);

  if (!CATS.includes(c)) return <Navigate to="/browse/movies" replace />;
  const heading: Record<Cat, string> = {
    movies: t('movies'),
    series: t('series'),
    kids: t('kids'),
    arabic: t('arabic'),
    'free-legal': lang === 'ar' ? 'ببلاش بشكل قانوني' : 'Free & legal',
  };
  const years = Array.from({ length: 30 }, (_, i) => String(new Date().getFullYear() - i));

  return (
    <div className="mx-auto max-w-site px-4 pb-10 pt-28 sm:px-8 lg:px-12">
      <h1 className="text-[clamp(2rem,4vw,3rem)] font-bold">{heading[c]}</h1>
      {c === 'free-legal' && <p className="mt-2 max-w-2xl text-mist-400">{lang === 'ar' ? 'أفلام ومسلسلات متاحة ببلاش بإعلانات على منصات رسمية في بلدك. دوس على أي عمل عشان تشوف المنصة.' : 'Titles you can watch free with ads on official services in your region. Open any title to see where.'}</p>}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {c !== 'series' && c !== 'movies' && (
          <div className="flex rounded-full bg-white/5 p-1">
            {(['movie', 'tv'] as const).map((x) => (
              <button key={x} type="button" onClick={() => set('type', x)} aria-pressed={type === x} className={`rounded-full px-4 py-1.5 text-[14px] ${type === x ? 'bg-white text-ink' : 'text-mist-300'}`}>
                {x === 'movie' ? t('movies') : t('series')}
              </button>
            ))}
          </div>
        )}
        <select value={genre} onChange={(e) => set('genre', e.target.value)} className="field" aria-label={t('genres')}>
          <option value="">{t('genres')}: {t('all')}</option>
          {genres.data?.genres.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
        <select value={sort} onChange={(e) => set('sort', e.target.value)} className="field" aria-label="sort">
          <option value="popularity.desc">{t('sortPopular')}</option>
          <option value="date.desc">{t('sortNew')}</option>
          <option value="vote_average.desc">{t('sortRated')}</option>
        </select>
        <select value={year} onChange={(e) => set('year', e.target.value)} className="field" aria-label="year">
          <option value="">{t('anyYear')}</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
      {topProviders.length > 0 && (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
          {topProviders.map((p) => (
            <button key={p.provider_id} type="button" onClick={() => set('provider', provider === String(p.provider_id) ? '' : String(p.provider_id))} aria-pressed={provider === String(p.provider_id)} className={`chip !ps-1.5 ${provider === String(p.provider_id) ? 'chip-on' : ''}`}>
              <img src={img(p.logo_path, 'w45')} alt="" className="h-6 w-6 rounded-md" />
              {p.provider_name}
            </button>
          ))}
        </div>
      )}

      {err ? (
        <div className="mt-10 -mx-4 sm:-mx-8 lg:-mx-12"><KeyNotice error={err} retry={() => setPage(1)} /></div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {items.map((it) => (
              <div key={it.id} className="[&>a]:w-full"><Card item={it} fallbackType={type} /></div>
            ))}
            {busy && Array.from({ length: 12 }, (_, i) => <div key={`s${i}`} className="aspect-[2/3] animate-pulse rounded-xl bg-ink-700" />)}
          </div>
          {!busy && !items.length && <p className="mt-10 text-center text-mist-400">{t('noResults')}</p>}
          {!busy && page < total && items.length > 0 && (
            <div className="mt-10 text-center">
              <button type="button" onClick={() => setPage((p) => p + 1)} className="btn bg-white/10 text-white hover:bg-white/20">{t('loadMore')}</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

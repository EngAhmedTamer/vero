import { useMemo, useState } from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { ErrorNotice, Grid } from '../components/ui';
import { useT } from '../lib/i18n';
import { useStore } from '../lib/store';
import { useAsync } from '../lib/useAsync';
import { MOVIE_GENRES, SERIES_FILTERS, arabicMovies, byDate, byRating, byWeight, movieFeed, seriesCatalog, type Title } from '../lib/api';

type Cat = 'movies' | 'series' | 'kids' | 'arabic';
const CATS: Cat[] = ['movies', 'series', 'kids', 'arabic'];
const PAGE = 48;

function Chips<T extends string | number>({ value, options, onPick }: { value: T; options: { v: T; label: string }[]; onPick: (v: T) => void }) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {options.map((o) => (
        <button key={String(o.v)} type="button" onClick={() => onPick(o.v)} aria-pressed={value === o.v} className={`chip ${value === o.v ? 'chip-on' : ''}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function Browse() {
  const { cat = 'movies' } = useParams();
  const [sp, setSp] = useSearchParams();
  const { t, lang } = useT();
  const { region } = useStore();
  const c = cat as Cat;
  const defaultType = c === 'series' ? 'tv' : 'movie';
  const type: 'movie' | 'tv' = c === 'movies' ? 'movie' : c === 'series' ? 'tv' : sp.get('type') === 'tv' ? 'tv' : sp.get('type') === 'movie' ? 'movie' : defaultType;
  const sort = sp.get('sort') ?? 'popular';
  const g = Number(sp.get('g') ?? (c === 'kids' ? 4410 : 0));
  const f = sp.get('f') ?? 'all';
  const [shown, setShown] = useState(PAGE);

  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v);
    else n.delete(k);
    setSp(n, { replace: true });
    setShown(PAGE);
  };

  const movies = useAsync(type === 'movie' ? `browse-${c}-${region}-${g}` : null, () => (c === 'arabic' ? arabicMovies() : movieFeed(region, g || undefined)));
  const series = useAsync(type === 'tv' ? 'catalog' : null, () => seriesCatalog());

  const items = useMemo<Title[]>(() => {
    if (type === 'movie') {
      const list = [...(movies.data ?? [])];
      if (sort === 'new') list.sort(byDate);
      if (sort === 'az') list.sort((a, b) => a.name.localeCompare(b.name));
      return list;
    }
    let list = series.data ?? [];
    if (c === 'arabic') list = list.filter((x) => x.lang === 'Arabic');
    if (c === 'kids') list = list.filter((x) => x.genres.some((gg) => ['Children', 'Family', 'Anime'].includes(gg)));
    const filt = SERIES_FILTERS.find((x) => x.key === f);
    if (filt) list = list.filter(filt.test);
    return [...list].sort(sort === 'new' ? byDate : sort === 'rated' ? byRating : sort === 'az' ? (a, b) => a.name.localeCompare(b.name) : byWeight);
  }, [type, movies.data, series.data, sort, c, f]);

  if (!CATS.includes(c)) return <Navigate to="/browse/movies" replace />;
  const heading: Record<Cat, string> = { movies: t('movies'), series: t('series'), kids: t('kids'), arabic: t('arabic') };
  const state = type === 'movie' ? movies : series;
  const genreOpts = (c === 'kids' ? MOVIE_GENRES.filter((x) => x.id === 4410 || x.id === 4402) : [{ id: 0, ar: 'الأكثر طلباً', en: 'Top charts' }, ...MOVIE_GENRES]).map((x) => ({ v: x.id, label: lang === 'ar' ? x.ar : x.en }));
  const seriesOpts = SERIES_FILTERS.filter((x) => (c === 'series' ? true : c === 'arabic' ? ['all', 'new', 'Drama', 'Comedy', 'Crime', 'Romance'].includes(x.key) : ['all', 'new', 'Anime'].includes(x.key))).map((x) => ({ v: x.key, label: lang === 'ar' ? x.ar : x.en }));

  return (
    <div className="mx-auto max-w-site px-4 pb-10 pt-28 sm:px-8 lg:px-12">
      <h1 className="text-[clamp(2rem,4vw,3rem)] font-bold">{heading[c]}</h1>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {(c === 'kids' || c === 'arabic') && (
          <div className="flex rounded-full bg-white/5 p-1">
            {(['movie', 'tv'] as const).map((x) => (
              <button key={x} type="button" onClick={() => set('type', x)} aria-pressed={type === x} className={`rounded-full px-4 py-1.5 text-[14px] ${type === x ? 'bg-white text-ink' : 'text-mist-300'}`}>
                {x === 'movie' ? t('movies') : t('series')}
              </button>
            ))}
          </div>
        )}
        <select value={sort} onChange={(e) => set('sort', e.target.value === 'popular' ? '' : e.target.value)} className="field" aria-label="sort">
          <option value="popular">{t('sortPopular')}</option>
          <option value="new">{t('sortNew')}</option>
          {type === 'tv' && <option value="rated">{t('sortRated')}</option>}
          <option value="az">{t('sortAZ')}</option>
        </select>
      </div>
      <div className="mt-3">
        {type === 'movie' && c !== 'arabic' && <Chips value={g} options={genreOpts} onPick={(v) => set('g', v ? String(v) : '')} />}
        {type === 'tv' && <Chips value={f} options={seriesOpts} onPick={(v) => set('f', v === 'all' ? '' : v)} />}
      </div>

      {state.error ? (
        <div className="-mx-4 mt-10 sm:-mx-8 lg:-mx-12"><ErrorNotice error={state.error} retry={state.retry} /></div>
      ) : state.loading && !items.length ? (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }, (_, i) => <div key={i} className="aspect-[2/3] animate-pulse rounded-xl bg-ink-700" />)}
        </div>
      ) : (
        <>
          <p className="mt-6 text-[13px] text-mist-500">{items.length} {type === 'movie' ? t('movies') : t('series')}</p>
          <div className="mt-3"><Grid items={items.slice(0, shown)} /></div>
          {!items.length && <p className="mt-10 text-center text-mist-400">{t('noResults')}</p>}
          {shown < items.length && (
            <div className="mt-10 text-center">
              <button type="button" onClick={() => setShown((n) => n + PAGE)} className="btn bg-white/10 text-white hover:bg-white/20">{t('loadMore')}</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

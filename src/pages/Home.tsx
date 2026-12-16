import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Info, Play, PlayCircle } from 'lucide-react';
import { Card, KeyNotice, ListButton, Rating, RowSkeleton, Scroller, SectionTitle, TrailerModal } from '../components/ui';
import { FreeCard } from './Free';
import { SavedCard } from './Misc';
import { useTmdb } from '../lib/useTmdb';
import { img, pickTrailer, titleOf, typeOf, yearOf, tmdb, type Details, type Item, type Page } from '../lib/tmdb';
import { useT } from '../lib/i18n';
import { useStore } from '../lib/store';
import { FREE, thumb } from '../lib/free';

const today = () => new Date().toISOString().slice(0, 10);

function Hero() {
  const { t, tmdbLang, lang } = useT();
  const { data, error } = useTmdb<Page>('trending/all/week', { language: tmdbLang });
  const items = useMemo(() => (data?.results ?? []).filter((x) => x.backdrop_path && x.media_type !== 'person').slice(0, 6), [data]);
  const [i, setI] = useState(0);
  const [trailer, setTrailer] = useState<string | null>(null);
  useEffect(() => {
    if (items.length < 2) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % items.length), 9000);
    return () => window.clearInterval(id);
  }, [items.length]);

  if (error || !items.length) {
    const f = FREE[0];
    return (
      <section className="relative isolate flex min-h-[78vh] items-end overflow-hidden pb-16 pt-28">
        <img src={thumb(f.id)} alt="" className="absolute inset-0 -z-10 h-full w-full scale-110 object-cover opacity-40 blur-sm" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-ink/30" />
        <div className="mx-auto w-full max-w-site px-4 sm:px-8 lg:px-12">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-ember/15 px-3 py-1 text-[13px] font-semibold text-ember"><PlayCircle size={15} /> {t('heroFree')}</p>
          <h1 className="max-w-3xl text-[clamp(2.4rem,6vw,4.6rem)] font-bold leading-[1.02]">{f.title[lang]}</h1>
          <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-mist-300">{f.about[lang]}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to={`/watch/${f.id}`} className="btn bg-white text-ink hover:bg-mist"><Play size={18} fill="currentColor" /> {t('watchNow')}</Link>
            <Link to="/free" className="btn bg-white/10 text-white hover:bg-white/20">{t('free')}</Link>
          </div>
        </div>
      </section>
    );
  }

  const it = items[i];
  const type = typeOf(it);
  const openTrailer = async () => {
    try {
      const d = await tmdb<Details>(`${type}/${it.id}`, { language: tmdbLang, append_to_response: 'videos', include_video_language: `${lang},en,null` });
      const v = pickTrailer(d.videos?.results, lang);
      if (v) setTrailer(v.key);
    } catch {
      /* ignore */
    }
  };
  return (
    <section className="relative isolate flex min-h-[86vh] items-end overflow-hidden pb-14 pt-28">
      <AnimatePresence initial={false}>
        <motion.img key={it.id} src={img(it.backdrop_path, 'original')} alt="" initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }} className="absolute inset-0 -z-10 h-full w-full object-cover" />
      </AnimatePresence>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-l from-transparent via-transparent to-ink/70 rtl:bg-gradient-to-r" />
      <div className="mx-auto w-full max-w-site px-4 sm:px-8 lg:px-12">
        <motion.div key={it.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-2xl">
          <p className="mb-3 flex items-center gap-3 text-[13px] font-medium text-mist-300">
            <span className="rounded bg-ember px-2 py-0.5 font-bold text-white">{t('hot')}</span>
            <span>{type === 'tv' ? t('tv') : t('movie')}</span>
            <span dir="ltr">{yearOf(it)}</span>
            <Rating v={it.vote_average} />
          </p>
          <h1 className="text-[clamp(2.4rem,6vw,4.8rem)] font-bold leading-[1.02]">{titleOf(it)}</h1>
          {it.overview && <p className="mt-4 line-clamp-3 text-[17px] leading-relaxed text-mist-300">{it.overview}</p>}
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" onClick={openTrailer} className="btn bg-white text-ink hover:bg-mist"><Play size={18} fill="currentColor" /> {t('trailer')}</button>
            <Link to={`/title/${type}/${it.id}`} className="btn bg-white/10 text-white hover:bg-white/20"><Info size={18} /> {t('moreInfo')}</Link>
            <ListButton item={{ key: `${type}-${it.id}`, kind: type, id: it.id, title: titleOf(it), poster: img(it.poster_path, 'w342'), year: yearOf(it) }} />
          </div>
        </motion.div>
        <div className="mt-10 flex gap-2">
          {items.map((x, k) => (
            <button key={x.id} type="button" onClick={() => setI(k)} aria-label={titleOf(x)} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-10 bg-ember' : 'w-5 bg-white/30 hover:bg-white/60'}`} />
          ))}
        </div>
      </div>
      <TrailerModal ytKey={trailer} onClose={() => setTrailer(null)} title={titleOf(it)} />
    </section>
  );
}

export function TmdbRow({ title, path, params = {}, type = 'movie', to, wide, sub }: { title: string; path: string; params?: Record<string, string | number | boolean | undefined>; type?: 'movie' | 'tv'; to?: string; wide?: boolean; sub?: string }) {
  const { tmdbLang } = useT();
  const { data, loading, error, retry } = useTmdb<Page>(path, { language: tmdbLang, ...params });
  if (error) return null;
  const items = (data?.results ?? []).filter((x: Item) => x.poster_path || x.backdrop_path);
  if (!loading && !items.length) return null;
  return (
    <section className="mt-10">
      <SectionTitle to={to} sub={sub}>{title}</SectionTitle>
      {loading && !data ? <RowSkeleton wide={wide} /> : (
        <Scroller>
          {items.map((it) => <Card key={`${it.id}`} item={it} fallbackType={type} wide={wide} />)}
        </Scroller>
      )}
      {error && <KeyNotice error={error} retry={retry} />}
    </section>
  );
}

export default function Home() {
  const { t, lang } = useT();
  const { history, region } = useStore();
  const { error } = useTmdb<Page>('trending/all/week', { language: lang === 'ar' ? 'ar-SA' : 'en-US' });
  const d = today();
  const free = [...FREE].sort((a, b) => b.year - a.year);
  return (
    <>
      <Hero />
      <div className="relative z-10 -mt-6 mx-auto max-w-site">
        {history.length > 0 && (
          <section className="mt-6">
            <SectionTitle>{t('continue')}</SectionTitle>
            <Scroller>
              {history.map((h) => <SavedCard key={h.key} s={h} />)}
            </Scroller>
          </section>
        )}
        {error && <div className="mt-8"><KeyNotice error={error} /></div>}
        <TmdbRow title={t('trending')} path="trending/all/week" to="/browse/movies" />
        <TmdbRow title={t('nowPlaying')} path="movie/now_playing" params={{ region }} to="/browse/movies" wide />
        <section className="mt-12">
          <SectionTitle to="/free" sub={t('freeDek')}>{t('freeTitle')}</SectionTitle>
          <Scroller>{free.map((f) => <FreeCard key={f.id} id={f.id} />)}</Scroller>
        </section>
        <TmdbRow title={lang === 'ar' ? 'ببلاش بشكل قانوني على منصات رسمية' : 'Free and legal on official services'} sub={lang === 'ar' ? 'أفلام متاحة مجاناً بإعلانات في بلدك' : 'Films available free with ads in your region'} path="discover/movie" params={{ watch_region: region, with_watch_monetization_types: 'free|ads', sort_by: 'primary_release_date.desc', 'primary_release_date.lte': d, 'vote_count.gte': 20 }} to="/browse/free-legal" />
        <TmdbRow title={t('arabicMovies')} path="discover/movie" params={{ with_original_language: 'ar', sort_by: 'primary_release_date.desc', 'primary_release_date.lte': d, 'vote_count.gte': 2 }} to="/browse/arabic" />
        <TmdbRow title={t('egyptianSeries')} type="tv" path="discover/tv" params={{ with_origin_country: 'EG', sort_by: 'first_air_date.desc', 'first_air_date.lte': d, 'vote_count.gte': 1 }} to="/browse/arabic?type=tv" />
        <TmdbRow title={t('popularSeries')} type="tv" path="tv/popular" to="/browse/series" />
        <TmdbRow title={t('animationMovies')} path="discover/movie" params={{ with_genres: 16, sort_by: 'primary_release_date.desc', 'primary_release_date.lte': d, 'vote_count.gte': 30 }} to="/browse/kids" />
        <TmdbRow title={t('kidsSeries')} type="tv" path="discover/tv" params={{ with_genres: '16|10762', sort_by: 'popularity.desc', without_genres: 18 }} to="/browse/kids?type=tv" />
        <TmdbRow title={t('upcoming')} path="movie/upcoming" params={{ region }} wide />
        <TmdbRow title={t('topRated')} path="movie/top_rated" to="/browse/movies?sort=vote_average.desc" />
      </div>
    </>
  );
}

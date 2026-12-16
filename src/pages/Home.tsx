import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Info, Play, PlayCircle } from 'lucide-react';
import { Card, ListButton, RowSkeleton, Scroller, SectionTitle, TrailerModal, saved } from '../components/ui';
import { FreeCard } from './Free';
import { SavedCard } from './Misc';
import { useAsync } from '../lib/useAsync';
import { airingToday, arabicMovies, byDate, byWeight, movieFeed, seriesCatalog, type Title } from '../lib/api';
import { useT } from '../lib/i18n';
import { useStore } from '../lib/store';
import { FREE, thumb } from '../lib/free';

function Hero({ items }: { items: Title[] }) {
  const { t, lang } = useT();
  const [i, setI] = useState(0);
  const [trailer, setTrailer] = useState<string | null>(null);
  useEffect(() => {
    if (items.length < 2 || trailer) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % items.length), 9000);
    return () => window.clearInterval(id);
  }, [items.length, trailer]);

  if (!items.length) {
    const f = FREE[0];
    return (
      <section className="relative isolate flex min-h-[78vh] items-end overflow-hidden pb-16 pt-28">
        <img src={thumb(f.id)} alt="" className="absolute inset-0 -z-10 h-full w-full scale-110 object-cover opacity-30 blur-md" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-ink/30" />
        <div className="mx-auto w-full max-w-site px-4 sm:px-8 lg:px-12">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-ember/15 px-3 py-1 text-[13px] font-semibold text-ember"><PlayCircle size={15} /> {t('heroFree')}</p>
          <h1 className="max-w-3xl text-[clamp(2.4rem,6vw,4.6rem)] font-bold leading-[1.02]" dir="ltr">{f.title.en}</h1>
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
  return (
    <section className="relative isolate overflow-hidden pb-12 pt-24 sm:pt-28">
      <AnimatePresence initial={false}>
        <motion.img key={it.id} src={it.posterLg || it.poster} alt="" initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} transition={{ duration: 1 }} className="absolute inset-0 -z-10 h-full w-full scale-125 object-cover blur-3xl" />
      </AnimatePresence>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/50 to-ink/30" />
      <div className="mx-auto grid w-full max-w-site items-center gap-8 px-4 sm:px-8 md:grid-cols-[1fr_auto] lg:px-12">
        <motion.div key={it.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="order-2 max-w-2xl md:order-1">
          <p className="mb-3 flex flex-wrap items-center gap-3 text-[13px] font-medium text-mist-300">
            <span className="rounded bg-ember px-2 py-0.5 font-bold text-white">{t('hot')} #{i + 1}</span>
            <span>{t('movie')}</span>
            <span dir="ltr">{it.year}</span>
            {it.genres[0] && <span dir="ltr">{it.genres[0]}</span>}
          </p>
          <h1 className="text-[clamp(2.2rem,5.4vw,4.6rem)] font-bold leading-[1.02]" dir="ltr" style={{ textAlign: 'start' }}>{it.name}</h1>
          {it.director && <p className="mt-2 text-mist-400" dir="ltr" style={{ textAlign: 'start' }}>{it.director}</p>}
          {it.overview && <p className="mt-4 line-clamp-3 text-[16.5px] leading-relaxed text-mist-300" dir="ltr" style={{ textAlign: 'start' }}>{it.overview}</p>}
          <div className="mt-7 flex flex-wrap gap-3">
            {it.preview && <button type="button" onClick={() => setTrailer(it.preview!)} className="btn bg-white text-ink hover:bg-mist"><Play size={18} fill="currentColor" /> {t('trailer')}</button>}
            <Link to={`/title/movie/${it.id}`} className="btn bg-white/10 text-white hover:bg-white/20"><Info size={18} /> {t('moreInfo')}</Link>
            <ListButton item={saved(it)} />
          </div>
          <div className="mt-8 flex gap-2">
            {items.map((x, k) => (
              <button key={x.id} type="button" onClick={() => setI(k)} aria-label={x.name} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-10 bg-ember' : 'w-5 bg-white/30 hover:bg-white/60'}`} />
            ))}
          </div>
        </motion.div>
        <Link to={`/title/movie/${it.id}`} className="order-1 mx-auto block w-48 sm:w-60 md:order-2 lg:w-72">
          <motion.img key={it.id} src={it.posterLg || it.poster} alt={it.name} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} className="aspect-[2/3] w-full rounded-2xl object-cover shadow-2xl shadow-black/60 ring-1 ring-white/10" />
        </Link>
      </div>
      <TrailerModal src={trailer} onClose={() => setTrailer(null)} title={it.name} />
    </section>
  );
}

export function Row({ title, sub, to, items, loading }: { title: string; sub?: string; to?: string; items: Title[] | null; loading?: boolean }) {
  if (!loading && (!items || !items.length)) return null;
  return (
    <section className="mt-10">
      <SectionTitle to={to} sub={sub}>{title}</SectionTitle>
      {!items ? <RowSkeleton /> : <Scroller>{items.map((it) => <Card key={`${it.kind}${it.id}`} item={it} />)}</Scroller>}
    </section>
  );
}

function FeedRow({ title, genre, to }: { title: string; genre?: number; to?: string }) {
  const { region } = useStore();
  const { data, loading } = useAsync(`feed-${region}-${genre ?? ''}`, () => movieFeed(region, genre));
  return <Row title={title} to={to} items={data ? data.slice(0, 30) : null} loading={loading} />;
}

export default function Home() {
  const { t, lang } = useT();
  const { history, region } = useStore();
  const top = useAsync(`feed-${region}-`, () => movieFeed(region));
  const series = useAsync('catalog', () => seriesCatalog());
  const today = useAsync('today', () => airingToday());
  const arabic = useAsync('arabic-movies', () => arabicMovies());

  const hero = (top.data ?? []).filter((x) => x.overview).slice(0, 6);
  const fresh = useMemo(() => {
    const cut = Date.now() - 200 * 864e5;
    return (top.data ?? []).filter((x) => x.date && Date.parse(x.date) > cut).sort(byDate);
  }, [top.data]);
  const s = series.data ?? null;
  const pick = (f: (x: Title) => boolean, sort = byWeight, n = 30) => (s ? s.filter(f).sort(sort).slice(0, n) : null);
  const yearAgo = Date.now() - 365 * 864e5;
  const free = [...FREE].sort((a, b) => b.year - a.year);

  return (
    <>
      <Hero items={hero} />
      <div className="relative z-10 mx-auto max-w-site">
        {history.length > 0 && (
          <section className="mt-6">
            <SectionTitle>{t('continue')}</SectionTitle>
            <Scroller>{history.map((h) => <SavedCard key={h.key} s={h} />)}</Scroller>
          </section>
        )}
        <Row title={t('newReleases')} items={top.data ? fresh : null} loading={top.loading} to="/browse/movies?sort=new" />
        <Row title={t('newEpisodes')} items={today.data?.slice(0, 30) ?? null} loading={today.loading} to="/browse/series" />
        <Row title={t('topMovies')} items={top.data?.slice(0, 30) ?? null} loading={top.loading} to="/browse/movies" />
        <section className="mt-12">
          <SectionTitle to="/free" sub={t('freeDek')}>{t('freeTitle')}</SectionTitle>
          <Scroller>{free.map((f) => <FreeCard key={f.id} id={f.id} />)}</Scroller>
        </section>
        <Row title={t('trendingSeries')} items={pick((x) => x.status === 'Running' && x.lang !== 'Arabic')} loading={series.loading} to="/browse/series" />
        <Row title={t('arabicSeries')} items={pick((x) => x.lang === 'Arabic', byDate)} loading={series.loading} to="/browse/arabic?type=tv" />
        <Row title={t('arabicMovies')} items={arabic.data?.slice(0, 30) ?? null} loading={arabic.loading} to="/browse/arabic" />
        <Row title={t('newSeries')} items={pick((x) => !!x.date && Date.parse(x.date) > yearAgo && x.lang !== 'Arabic')} loading={series.loading} to="/browse/series?f=new" />
        <FeedRow title={t('animationMovies')} genre={4410} to="/browse/kids" />
        <Row title={t('kidsSeries')} items={pick((x) => x.genres.includes('Children') || x.genres.includes('Family'))} loading={series.loading} to="/browse/kids?type=tv" />
        <FeedRow title={lang === 'ar' ? 'أكشن ومغامرة' : 'Action & Adventure'} genre={4401} to="/browse/movies?g=4401" />
        <Row title={t('anime')} items={pick((x) => x.genres.includes('Anime'))} loading={series.loading} to="/browse/series?f=Anime" />
        <FeedRow title={lang === 'ar' ? 'كوميدي' : 'Comedy'} genre={4404} to="/browse/movies?g=4404" />
        <FeedRow title={lang === 'ar' ? 'رعب' : 'Horror'} genre={4408} to="/browse/movies?g=4408" />
      </div>
    </>
  );
}

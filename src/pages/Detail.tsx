import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ExternalLink, Play, Search, Youtube } from 'lucide-react';
import { ErrorNotice, ListButton, PosterImg, Rating, Scroller, SectionTitle, TrailerModal, saved, Card } from '../components/ui';
import { FreeCard } from './Free';
import { useAsync } from '../lib/useAsync';
import { MOVIE_GENRES, movie, movieFeed, show, seriesCatalog, byWeight, type ShowDetails, type Title } from '../lib/api';
import { fmtDate, runtime, useT } from '../lib/i18n';
import { useStore } from '../lib/store';
import { FREE } from '../lib/free';

const jw = (name: string, region: string) => `https://www.justwatch.com/${region.toLowerCase()}/search?q=${encodeURIComponent(name)}`;
const yt = (name: string, year: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} ${year} official trailer`)}`;

function WhereToWatch({ d }: { d: Title | ShowDetails }) {
  const { t, lang } = useT();
  const { region } = useStore();
  const free = FREE.find((f) => f.search.toLowerCase() === d.name.toLowerCase() && Math.abs(f.year - Number(d.year)) <= 1);
  const tv = d.kind === 'tv';
  return (
    <section className="rounded-2xl bg-ink-800 p-5">
      <h2 className="text-[18px] font-bold">{t('whereWatch')}</h2>
      {free && (
        <Link to={`/watch/${free.id}`} className="btn mt-4 w-full bg-mint text-ink hover:brightness-110"><Play size={18} fill="currentColor" /> {t('watchNow')} · {lang === 'ar' ? 'ببلاش على Vero' : 'free on Vero'}</Link>
      )}
      {tv && d.network && (
        <div className="mt-4 rounded-xl bg-white/5 p-3">
          <p className="text-[12px] text-mist-400">{t('onNetwork')}</p>
          <p className="mt-0.5 text-[16px] font-semibold text-white" dir="ltr" style={{ textAlign: 'start' }}>{d.network}</p>
        </div>
      )}
      {!tv && (d.price || d.rent) && (
        <div className="mt-4 grid grid-cols-2 gap-2 text-center">
          {d.rent && <div className="rounded-xl bg-white/5 p-3"><p className="text-[12px] text-mist-400">{t('rent')}</p><p className="font-semibold text-white" dir="ltr">{d.rent}</p></div>}
          {d.price && <div className="rounded-xl bg-white/5 p-3"><p className="text-[12px] text-mist-400">{t('buy')}</p><p className="font-semibold text-white" dir="ltr">{d.price}</p></div>}
        </div>
      )}
      <div className="mt-4 grid gap-2">
        {!tv && d.link && <a href={d.link} target="_blank" rel="noreferrer" className="btn w-full bg-ember text-white hover:bg-ember-600"><ExternalLink size={17} /> {t('appleTv')}</a>}
        {tv && (d as ShowDetails).officialSite && <a href={(d as ShowDetails).officialSite} target="_blank" rel="noreferrer" className="btn w-full bg-ember text-white hover:bg-ember-600"><ExternalLink size={17} /> {t('officialSite')}</a>}
        <a href={jw(d.name, region)} target="_blank" rel="noreferrer" className="btn w-full bg-white/10 text-white hover:bg-white/20"><Search size={17} /> {t('justWatch')}</a>
      </div>
      <p className="mt-4 text-[12px] leading-relaxed text-mist-500">{t('providersNote')}</p>
    </section>
  );
}

function Episodes({ d }: { d: ShowDetails }) {
  const { t, lang } = useT();
  const seasons = d.seasons.filter((s) => d.episodes.some((e) => e.season === s.number));
  const [n, setN] = useState<number>(seasons[seasons.length - 1]?.number ?? 1);
  const eps = d.episodes.filter((e) => e.season === n);
  if (!seasons.length) return null;
  return (
    <section className="mt-12 px-4 sm:px-8 lg:px-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[22px] font-bold">{t('episodes')}</h2>
        {seasons.length > 1 && (
          <select value={n} onChange={(e) => setN(Number(e.target.value))} className="field" aria-label={t('seasons')}>
            {seasons.map((s) => <option key={s.id} value={s.number}>{t('season')} {s.number}</option>)}
          </select>
        )}
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {eps.map((e) => (
          <article key={e.id} className="flex gap-4 rounded-2xl bg-ink-800 p-3">
            <div className="aspect-video w-36 flex-none overflow-hidden rounded-xl bg-ink-700 sm:w-48">
              {e.image ? <img src={e.image} alt="" loading="lazy" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-[22px] font-bold text-mist-500">{e.number ?? '•'}</span>}
            </div>
            <div className="min-w-0">
              <p className="text-[12px] text-mist-400">{t('episode')} {e.number ?? ''}{e.airdate ? ` · ${fmtDate(e.airdate, lang)}` : ''}{e.runtime ? ` · ${runtime(e.runtime, lang)}` : ''}</p>
              <h3 className="mt-1 line-clamp-1 text-[15px] font-semibold" dir="auto">{e.name}</h3>
              {e.summary && <p className="mt-1 line-clamp-3 text-[13px] leading-relaxed text-mist-400" dir="ltr" style={{ textAlign: 'start' }}>{e.summary}</p>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Similar({ d }: { d: Title }) {
  const { t } = useT();
  const { region } = useStore();
  const genreId = MOVIE_GENRES.find((g) => g.en === d.genres[0] || d.genres[0]?.startsWith(g.en.split(' ')[0]))?.id;
  const { data } = useAsync(d.kind === 'movie' ? `sim-${region}-${genreId ?? ''}` : 'catalog', () =>
    d.kind === 'movie' ? movieFeed(region, genreId) : seriesCatalog(),
  );
  const items = useMemo(() => {
    if (!data) return [];
    if (d.kind === 'movie') return data.filter((x) => x.id !== d.id).slice(0, 24);
    const g = new Set(d.genres);
    return data.filter((x) => x.id !== d.id && x.lang === d.lang && x.genres.some((y) => g.has(y))).sort(byWeight).slice(0, 24);
  }, [data, d]);
  if (!items.length) {
    return (
      <section className="mt-12">
        <SectionTitle to="/free">{t('freeTitle')}</SectionTitle>
        <Scroller>{FREE.slice(0, 12).map((f) => <FreeCard key={f.id} id={f.id} />)}</Scroller>
      </section>
    );
  }
  return (
    <section className="mt-12">
      <SectionTitle>{t('similar')}</SectionTitle>
      <Scroller>{items.map((it) => <Card key={it.id} item={it} />)}</Scroller>
    </section>
  );
}

export default function Detail() {
  const { type = 'movie', id = '' } = useParams();
  const { t, lang } = useT();
  const { pushHistory, region } = useStore();
  const kind = type === 'tv' ? 'tv' : 'movie';
  const { data: d, error, loading, retry } = useAsync<Title | ShowDetails>(`${kind}-${id}-${region}`, () => (kind === 'tv' ? show(id) : movie(id, region)));
  const [trailer, setTrailer] = useState<string | null>(null);

  useEffect(() => {
    if (d) {
      document.title = `${d.name} — Vero`;
      pushHistory(saved(d));
    }
  }, [d, pushHistory]);

  if (type !== 'movie' && type !== 'tv') return <Navigate to="/" replace />;
  if (error) return <div className="pt-28"><ErrorNotice error={error} retry={retry} /></div>;
  if (loading || !d) return <div className="h-[80vh] animate-pulse bg-ink-800" />;

  const tv = d.kind === 'tv';
  const sd = d as ShowDetails;
  const mins = tv ? sd.runtime : d.weight;
  return (
    <>
      <section className="relative isolate overflow-hidden pb-10 pt-24">
        <img src={d.posterLg || d.poster} alt="" className="absolute inset-0 -z-10 h-full w-full scale-125 object-cover opacity-40 blur-3xl" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-ink/40" />
        <div className="mx-auto grid max-w-site gap-8 px-4 sm:px-8 md:grid-cols-[260px_1fr] lg:grid-cols-[300px_1fr_340px] lg:px-12">
          <PosterImg src={d.posterLg || d.poster} alt={d.name} className="mx-auto aspect-[2/3] w-52 rounded-2xl shadow-2xl shadow-black/60 md:w-full" />
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-mist-300">
              <span className="rounded bg-white/10 px-2 py-0.5 text-[12px] font-semibold">{tv ? t('tv') : t('movie')}</span>
              <span dir="ltr">{d.year}</span>
              {mins ? <span>{runtime(mins, lang)}</span> : null}
              {tv && sd.seasons.length ? <span>{sd.seasons.length} {t('seasons')}</span> : null}
              {!tv && d.status && <span className="rounded border border-white/20 px-1.5 text-[12px]" dir="ltr">{d.status}</span>}
              <Rating v={d.rating} />
            </p>
            <h1 className="mt-3 text-[clamp(2rem,4.6vw,3.8rem)] font-bold leading-[1.05]" dir="ltr" style={{ textAlign: 'start' }}>{d.name}</h1>
            {d.genres.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {d.genres.map((g) => <span key={g} className="chip" dir="ltr">{g}</span>)}
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              {d.preview ? (
                <button type="button" onClick={() => setTrailer(d.preview!)} className="btn bg-white text-ink hover:bg-mist"><Play size={18} fill="currentColor" /> {t('trailer')}</button>
              ) : (
                <a href={yt(d.name, d.year)} target="_blank" rel="noreferrer" className="btn bg-white text-ink hover:bg-mist"><Youtube size={18} /> {t('ytTrailer')}</a>
              )}
              <ListButton item={saved(d)} />
            </div>
            {d.overview && (
              <>
                <h2 className="mt-8 text-[18px] font-bold">{t('overview')}</h2>
                <p className="mt-2 max-w-3xl text-[16.5px] leading-[1.8] text-mist" dir="ltr" style={{ textAlign: 'start' }}>{d.overview}</p>
              </>
            )}
            <dl className="mt-6 grid max-w-3xl grid-cols-2 gap-4 text-[14px] sm:grid-cols-3">
              {!tv && d.director && <div><dt className="text-mist-500">{t('director')}</dt><dd className="font-semibold text-white" dir="ltr" style={{ textAlign: 'start' }}>{d.director}</dd></div>}
              {d.date && <div><dt className="text-mist-500">{tv ? t('firstAired') : t('released')}</dt><dd className="font-semibold text-white">{fmtDate(d.date, lang)}</dd></div>}
              {tv && d.status && <div><dt className="text-mist-500">{t('status')}</dt><dd className="font-semibold text-white" dir="ltr" style={{ textAlign: 'start' }}>{d.status}</dd></div>}
              {tv && d.lang && <div><dt className="text-mist-500">{t('language')}</dt><dd className="font-semibold text-white" dir="ltr" style={{ textAlign: 'start' }}>{d.lang}</dd></div>}
            </dl>
          </div>
          <div className="md:col-span-2 lg:col-span-1"><WhereToWatch d={d} /></div>
        </div>
      </section>

      <div className="mx-auto max-w-site">
        {tv && sd.cast.length > 0 && (
          <section className="mt-6">
            <SectionTitle>{t('cast')}</SectionTitle>
            <Scroller>
              {sd.cast.map((p) => (
                <Link key={`${p.id}${p.character}`} to={`/person/${p.id}`} className="w-[110px] flex-none text-center sm:w-[130px]">
                  <div className="mx-auto aspect-square w-full overflow-hidden rounded-full bg-ink-700">
                    {p.image ? <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-[28px] font-bold text-mist-500">{p.name[0]}</span>}
                  </div>
                  <p className="mt-2 line-clamp-1 text-[14px] font-medium text-white" dir="ltr">{p.name}</p>
                  <p className="line-clamp-1 text-[12px] text-mist-400" dir="ltr">{p.character}</p>
                </Link>
              ))}
            </Scroller>
          </section>
        )}
        {tv && <Episodes d={sd} />}
        <Similar d={d} />
      </div>
      <TrailerModal src={trailer} onClose={() => setTrailer(null)} title={d.name} />
    </>
  );
}

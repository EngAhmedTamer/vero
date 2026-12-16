import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ExternalLink, Play } from 'lucide-react';
import { Card, KeyNotice, ListButton, PosterImg, Rating, Scroller, SectionTitle, TrailerModal } from '../components/ui';
import { FreeCard } from './Free';
import { useTmdb } from '../lib/useTmdb';
import { img, pickTrailer, titleOf, yearOf, type Details, type Provider, type Season } from '../lib/tmdb';
import { fmtDate, runtime, useT, type K } from '../lib/i18n';
import { useStore } from '../lib/store';
import { FREE } from '../lib/free';

function Providers({ d }: { d: Details }) {
  const { t, lang } = useT();
  const { region } = useStore();
  const r = d['watch/providers']?.results?.[region];
  const groups: [K, Provider[] | undefined][] = [
    ['stream', r?.flatrate],
    ['freeAds', [...(r?.free ?? []), ...(r?.ads ?? [])]],
    ['rent', r?.rent],
    ['buy', r?.buy],
  ];
  const any = groups.some(([, l]) => l && l.length);
  const free = FREE.find((f) => f.search.toLowerCase() === (d.original_title || d.original_name || '').toLowerCase() && Math.abs(f.year - Number(yearOf(d))) <= 1);
  return (
    <section className="rounded-2xl bg-ink-800 p-5">
      <h2 className="text-[18px] font-bold">{t('whereWatch')}</h2>
      {free && (
        <Link to={`/watch/${free.id}`} className="btn mt-4 w-full bg-mint text-ink hover:brightness-110"><Play size={18} fill="currentColor" /> {t('watchNow')} · {lang === 'ar' ? 'ببلاش على Vero' : 'free on Vero'}</Link>
      )}
      {!any && !free && <p className="mt-3 text-[14px] text-mist-400">{t('noProviders')}</p>}
      {groups.map(([k, list]) =>
        list && list.length ? (
          <div key={k} className="mt-4">
            <p className={`mb-2 text-[13px] font-semibold ${k === 'freeAds' ? 'text-mint' : 'text-mist-400'}`}>{t(k)}</p>
            <div className="flex flex-wrap gap-2">
              {list.map((p) => (
                <a key={`${k}${p.provider_id}`} href={r?.link} target="_blank" rel="noreferrer" title={p.provider_name} className="flex items-center gap-2 rounded-xl bg-white/5 py-1.5 pe-3 ps-1.5 text-[13px] text-white hover:bg-white/10">
                  <img src={img(p.logo_path, 'w92')} alt="" className="h-8 w-8 rounded-lg" loading="lazy" />
                  {p.provider_name}
                </a>
              ))}
            </div>
          </div>
        ) : null,
      )}
      {any && r?.link && (
        <a href={r.link} target="_blank" rel="noreferrer" className="btn mt-5 w-full bg-ember text-white hover:bg-ember-600"><ExternalLink size={17} /> {t('watchNow')}</a>
      )}
      <p className="mt-4 text-[12px] leading-relaxed text-mist-500">{t('providersNote')}</p>
    </section>
  );
}

function Seasons({ id, d }: { id: string; d: Details }) {
  const { t, tmdbLang, lang } = useT();
  const seasons = (d.seasons ?? []).filter((s) => s.season_number > 0 || (d.seasons ?? []).length === 1);
  const [n, setN] = useState<number>(seasons[seasons.length - 1]?.season_number ?? 1);
  const { data, loading } = useTmdb<Season>(`tv/${id}/season/${n}`, { language: tmdbLang });
  if (!seasons.length) return null;
  return (
    <section className="mt-12 px-4 sm:px-8 lg:px-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[22px] font-bold">{t('episodes')}</h2>
        <select value={n} onChange={(e) => setN(Number(e.target.value))} className="field" aria-label={t('seasons')}>
          {seasons.map((s) => <option key={s.id} value={s.season_number}>{s.name}</option>)}
        </select>
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {loading && !data && Array.from({ length: 4 }, (_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-ink-800" />)}
        {data?.episodes.map((e) => (
          <article key={e.id} className="flex gap-4 rounded-2xl bg-ink-800 p-3">
            <div className="aspect-video w-40 flex-none overflow-hidden rounded-xl bg-ink-700 sm:w-48">
              {e.still_path ? <img src={img(e.still_path, 'w300')} alt="" loading="lazy" className="h-full w-full object-cover" /> : null}
            </div>
            <div className="min-w-0">
              <p className="text-[12px] text-mist-400">{t('episode')} {e.episode_number}{e.air_date ? ` · ${fmtDate(e.air_date, lang)}` : ''}{e.runtime ? ` · ${runtime(e.runtime, lang)}` : ''}</p>
              <h3 className="mt-1 line-clamp-1 text-[15px] font-semibold">{e.name}</h3>
              {e.overview && <p className="mt-1 line-clamp-3 text-[13px] leading-relaxed text-mist-400">{e.overview}</p>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function Detail() {
  const { type = 'movie', id = '' } = useParams();
  const { t, tmdbLang, lang } = useT();
  const { pushHistory } = useStore();
  const kind = type === 'tv' ? 'tv' : 'movie';
  const { data: d, error, loading, retry } = useTmdb<Details>(`${kind}/${id}`, {
    language: tmdbLang,
    append_to_response: `videos,${kind === 'tv' ? 'aggregate_credits' : 'credits'},recommendations,similar,watch/providers,translations`,
    include_video_language: `${lang},en,null`,
  });
  const [trailer, setTrailer] = useState<string | null>(null);

  const overview = useMemo(() => {
    if (!d) return '';
    if (d.overview) return d.overview;
    const en = d.translations?.translations?.find((x) => x.iso_639_1 === 'en');
    return en?.data?.overview ?? '';
  }, [d]);
  const tv = kind === 'tv';
  const cast = (tv ? d?.aggregate_credits?.cast : d?.credits?.cast)?.slice(0, 20) ?? [];
  const director = d?.credits?.crew?.find((c) => c.job === 'Director');
  const vid = pickTrailer(d?.videos?.results, lang);
  const recs = (d?.recommendations?.results?.length ? d.recommendations.results : d?.similar?.results) ?? [];

  useEffect(() => {
    if (d) {
      document.title = `${titleOf(d)} — Vero`;
      pushHistory({ key: `${kind}-${d.id}`, kind, id: d.id, title: titleOf(d), poster: img(d.poster_path, 'w342'), year: yearOf(d) });
    }
  }, [d, kind, pushHistory]);

  if (type !== 'movie' && type !== 'tv') return <Navigate to="/" replace />;
  if (error) return <div className="pt-28"><KeyNotice error={error} retry={retry} /></div>;
  if (loading || !d) return <div className="h-[80vh] animate-pulse bg-ink-800" />;

  const listItem = { key: `${kind}-${d.id}`, kind, id: d.id, title: titleOf(d), poster: img(d.poster_path, 'w342'), year: yearOf(d) } as const;
  const orig = d.original_title || d.original_name;
  return (
    <>
      <section className="relative isolate overflow-hidden pb-10 pt-24">
        {d.backdrop_path && <img src={img(d.backdrop_path, 'original')} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-45" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/75 to-ink/40" />
        <div className="mx-auto grid max-w-site gap-8 px-4 sm:px-8 md:grid-cols-[260px_1fr] lg:grid-cols-[300px_1fr_340px] lg:px-12">
          <PosterImg src={img(d.poster_path, 'w500')} alt={titleOf(d)} className="mx-auto hidden aspect-[2/3] w-full max-w-[300px] rounded-2xl shadow-2xl shadow-black/60 md:block" />
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-mist-300">
              <span className="rounded bg-white/10 px-2 py-0.5 text-[12px] font-semibold">{tv ? t('tv') : t('movie')}</span>
              <span dir="ltr">{yearOf(d)}</span>
              {d.runtime ? <span>{runtime(d.runtime, lang)}</span> : null}
              {tv && d.number_of_seasons ? <span>{d.number_of_seasons} {t('seasons')}</span> : null}
              <Rating v={d.vote_average} />
            </p>
            <h1 className="mt-3 text-[clamp(2rem,4.6vw,3.8rem)] font-bold leading-[1.05]">{titleOf(d)}</h1>
            {orig && orig !== titleOf(d) && <p className="mt-1 text-mist-400">{orig}</p>}
            {d.tagline && <p className="mt-3 text-[17px] italic text-mist-300">{d.tagline}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {d.genres?.map((g) => <Link key={g.id} to={`/browse/${tv ? 'series' : 'movies'}?genre=${g.id}`} className="chip">{g.name}</Link>)}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              {vid && <button type="button" onClick={() => setTrailer(vid.key)} className="btn bg-white text-ink hover:bg-mist"><Play size={18} fill="currentColor" /> {t('trailer')}</button>}
              <ListButton item={listItem} />
            </div>
            {overview && (
              <>
                <h2 className="mt-8 text-[18px] font-bold">{t('overview')}</h2>
                <p className="mt-2 max-w-3xl text-[16.5px] leading-[1.85] text-mist">{overview}</p>
              </>
            )}
            <dl className="mt-6 grid max-w-3xl grid-cols-2 gap-4 text-[14px] sm:grid-cols-3">
              {director && <div><dt className="text-mist-500">{t('director')}</dt><dd className="font-semibold text-white">{director.name}</dd></div>}
              {tv && d.created_by?.length ? <div><dt className="text-mist-500">{t('createdBy')}</dt><dd className="font-semibold text-white">{d.created_by.map((c) => c.name).join('، ')}</dd></div> : null}
              {(d.release_date || d.first_air_date) && <div><dt className="text-mist-500">{tv ? t('firstAired') : t('released')}</dt><dd className="font-semibold text-white">{fmtDate(d.release_date || d.first_air_date, lang)}</dd></div>}
              {d.original_language && <div><dt className="text-mist-500">{t('language')}</dt><dd className="font-semibold uppercase text-white">{d.original_language}</dd></div>}
            </dl>
          </div>
          <div className="md:col-span-2 lg:col-span-1"><Providers d={d} /></div>
        </div>
      </section>

      <div className="mx-auto max-w-site">
        {cast.length > 0 && (
          <section className="mt-6">
            <SectionTitle>{t('cast')}</SectionTitle>
            <Scroller>
              {cast.map((p) => (
                <Link key={p.id} to={`/person/${p.id}`} className="w-[110px] flex-none text-center sm:w-[130px]">
                  <div className="mx-auto aspect-square w-full overflow-hidden rounded-full bg-ink-700">
                    {p.profile_path ? <img src={img(p.profile_path, 'w185')} alt="" loading="lazy" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-[28px] font-bold text-mist-500">{p.name[0]}</span>}
                  </div>
                  <p className="mt-2 line-clamp-1 text-[14px] font-medium text-white">{p.name}</p>
                  <p className="line-clamp-1 text-[12px] text-mist-400">{p.character || p.roles?.[0]?.character}</p>
                </Link>
              ))}
            </Scroller>
          </section>
        )}
        {tv && <Seasons id={id} d={d} />}
        {recs.length > 0 && (
          <section className="mt-12">
            <SectionTitle>{t('similar')}</SectionTitle>
            <Scroller>{recs.filter((x) => x.poster_path).map((it) => <Card key={it.id} item={it} fallbackType={kind} />)}</Scroller>
          </section>
        )}
        {!tv && recs.length === 0 && (
          <section className="mt-12">
            <SectionTitle to="/free">{t('freeTitle')}</SectionTitle>
            <Scroller>{FREE.slice(0, 12).map((f) => <FreeCard key={f.id} id={f.id} />)}</Scroller>
          </section>
        )}
      </div>
      <TrailerModal ytKey={trailer} onClose={() => setTrailer(null)} title={titleOf(d)} />
    </>
  );
}

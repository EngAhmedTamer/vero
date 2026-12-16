import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { Captions, ExternalLink, Play, VolumeX } from 'lucide-react';
import { FREE, FREE_BY_ID, embed, page, thumb, type FreeKind } from '../lib/free';
import { useT, runtime, type K } from '../lib/i18n';
import { useStore } from '../lib/store';
import { ListButton, Scroller, SectionTitle } from '../components/ui';
import { tmdb, img, getToken, type Page } from '../lib/tmdb';

/** Poster for a free film: TMDB poster when a key is available, Archive frame otherwise. */
function useFreePoster(id: string) {
  const f = FREE_BY_ID[id];
  const [poster, setPoster] = useState<string>('');
  useEffect(() => {
    if (!f || !getToken()) return;
    let live = true;
    tmdb<Page>(`search/${f.tmdbType ?? 'movie'}`, { query: f.search, year: f.year })
      .then((r) => {
        const hit = r.results.find((x) => x.poster_path) ?? null;
        if (live && hit?.poster_path) setPoster(img(hit.poster_path, 'w342'));
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [f]);
  return poster;
}

export function FreeCard({ id, grid }: { id: string; grid?: boolean }) {
  const f = FREE_BY_ID[id];
  const { lang, t } = useT();
  const poster = useFreePoster(id);
  if (!f) return null;
  return (
    <Link to={`/watch/${f.id}`} className={`group relative block flex-none ${grid ? '' : 'w-[140px] sm:w-[170px] lg:w-[185px]'}`}>
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-ink-700 ring-1 ring-white/5">
        <img src={poster || thumb(f.id)} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} className={`h-full w-full transition duration-500 group-hover:scale-[1.04] ${poster ? 'object-cover' : 'object-cover object-center'}`} />
        {!poster && <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/10" />}
        {!poster && <p className="absolute inset-x-3 bottom-3 line-clamp-3 text-[15px] font-semibold leading-snug text-white">{f.title[lang]}</p>}
        <span className="absolute start-2 top-2 rounded-md bg-mint px-1.5 py-0.5 text-[11px] font-bold text-ink">{t('freeAds')}</span>
        <span className="absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-ember text-white shadow-xl"><Play size={24} fill="currentColor" /></span>
        </span>
      </div>
      <div className="mt-2 px-0.5">
        <p className="line-clamp-1 text-[14px] font-medium text-mist">{f.title[lang]}</p>
        <p className="text-[12px] text-mist-400"><span dir="ltr">{f.year}</span> · {runtime(f.minutes, lang)}</p>
      </div>
    </Link>
  );
}

const KINDS: (FreeKind | 'all')[] = ['all', 'open', 'cartoon', 'classic'];

export default function FreeLibrary() {
  const { t } = useT();
  const [kind, setKind] = useState<FreeKind | 'all'>('all');
  const list = useMemo(() => [...FREE].filter((f) => kind === 'all' || f.kind === kind).sort((a, b) => b.year - a.year), [kind]);
  return (
    <div className="mx-auto max-w-site px-4 pb-10 pt-28 sm:px-8 lg:px-12">
      <h1 className="text-[clamp(2rem,4vw,3rem)] font-bold">{t('freeTitle')}</h1>
      <p className="mt-3 max-w-2xl text-[16px] text-mist-400">{t('freeDek')}</p>
      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto">
        {KINDS.map((k) => (
          <button key={k} type="button" onClick={() => setKind(k)} aria-pressed={kind === k} className={`chip ${kind === k ? 'chip-on' : ''}`}>
            {k === 'all' ? t('all') : t(k as K)}
          </button>
        ))}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {list.map((f) => <FreeCard key={f.id} id={f.id} grid />)}
      </div>
    </div>
  );
}

export function Watch() {
  const { id = '' } = useParams();
  const f = FREE_BY_ID[id];
  const { t, lang } = useT();
  const { pushHistory } = useStore();
  useEffect(() => {
    if (f) {
      pushHistory({ key: `free-${f.id}`, kind: 'free', id: f.id, title: f.title[lang], poster: thumb(f.id), year: String(f.year) });
      document.title = `${f.title[lang]} — Vero`;
    }
  }, [f, lang, pushHistory]);
  if (!f) return <Navigate to="/free" replace />;
  const more = FREE.filter((x) => x.id !== f.id && x.kind === f.kind).slice(0, 14);
  return (
    <div className="mx-auto max-w-site px-0 pb-10 pt-20 sm:px-8 lg:px-12">
      <div className="aspect-video w-full overflow-hidden bg-black sm:rounded-2xl">
        <iframe src={embed(f.id)} title={f.title[lang]} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen className="h-full w-full" />
      </div>
      <div className="mt-6 grid gap-8 px-4 sm:px-0 lg:grid-cols-[1fr_320px]">
        <div>
          <h1 className="text-[clamp(1.8rem,3.4vw,2.6rem)] font-bold">{f.title[lang]}</h1>
          {lang === 'ar' && <p className="mt-1 text-mist-400" dir="ltr">{f.title.en}</p>}
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-mist-300">
            <span dir="ltr">{f.year}</span>
            <span>{runtime(f.minutes, lang)}</span>
            <span>{f.genres[lang]}</span>
            {f.silent && <span className="inline-flex items-center gap-1"><VolumeX size={15} /> {t('silent')}</span>}
            {f.enSubs && <span className="inline-flex items-center gap-1"><Captions size={15} /> {t('ccEn')}</span>}
          </p>
          <p className="mt-5 max-w-3xl text-[17px] leading-relaxed text-mist">{f.about[lang]}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ListButton item={{ key: `free-${f.id}`, kind: 'free', id: f.id, title: f.title[lang], poster: thumb(f.id), year: String(f.year) }} />
            <a href={page(f.id)} target="_blank" rel="noreferrer" className="btn bg-white/10 text-white hover:bg-white/20"><ExternalLink size={17} /> {t('watchOnArchive')}</a>
          </div>
        </div>
        <aside className="rounded-2xl bg-ink-800 p-5 text-[14px]">
          <dl className="space-y-3">
            <div><dt className="text-mist-500">{t('license')}</dt><dd className="font-semibold text-white">{f.license}</dd></div>
            <div><dt className="text-mist-500">{t('source')}</dt><dd className="font-semibold text-white">Internet Archive</dd></div>
          </dl>
          <p className="mt-4 text-[13px] leading-relaxed text-mist-400">
            {lang === 'ar'
              ? 'الفيلم ده ملكية عامة أو برخصة مفتوحة، فمسموح تتفرج عليه وتشاركه. لو الفيلم برخصة CC BY، الحقوق محفوظة لصناعه.'
              : 'This film is public domain or openly licensed, so you are free to watch and share it. CC BY titles credit their creators.'}
          </p>
        </aside>
      </div>
      {more.length > 0 && (
        <section className="mt-12">
          <SectionTitle to="/free">{t('similar')}</SectionTitle>
          <Scroller>{more.map((x) => <FreeCard key={x.id} id={x.id} />)}</Scroller>
        </section>
      )}
    </div>
  );
}

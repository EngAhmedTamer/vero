import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Bookmark, Search as SearchIcon } from 'lucide-react';
import { ErrorNotice, Grid, PosterImg, ListButton } from '../components/ui';
import { FreeCard } from './Free';
import { useAsync } from '../lib/useAsync';
import { person, searchMovies, searchPeople, searchShows } from '../lib/api';
import { fmtDate, useT } from '../lib/i18n';
import { useStore, type SavedItem } from '../lib/store';
import { FREE } from '../lib/free';

export function SavedCard({ s }: { s: SavedItem }) {
  if (s.kind === 'free') return <FreeCard id={String(s.id)} />;
  return (
    <Link to={`/title/${s.kind}/${s.id}`} className="group block w-[140px] flex-none sm:w-[170px] lg:w-[185px]">
      <PosterImg src={s.poster} alt={s.title} className="aspect-[2/3] w-full rounded-xl ring-1 ring-white/5 transition group-hover:ring-ember" />
      <p className="mt-2 line-clamp-1 px-0.5 text-[14px] font-medium text-mist" dir="ltr" style={{ textAlign: 'start' }}>{s.title}</p>
      <p className="px-0.5 text-[12px] text-mist-400">{s.year}</p>
    </Link>
  );
}

export function Person() {
  const { id = '' } = useParams();
  const { t, lang } = useT();
  const { data: p, error, retry, loading } = useAsync(`person-${id}`, () => person(id));
  if (error) return <div className="pt-28"><ErrorNotice error={error} retry={retry} /></div>;
  if (loading || !p) return <div className="h-[70vh] animate-pulse bg-ink-800" />;
  return (
    <div className="mx-auto max-w-site px-4 pb-10 pt-28 sm:px-8 lg:px-12">
      <div className="grid items-end gap-8 md:grid-cols-[220px_1fr]">
        <PosterImg src={p.image ?? ''} alt={p.name} className="mx-auto aspect-[2/3] w-48 rounded-2xl md:w-full" />
        <div>
          <h1 className="text-[clamp(2rem,4vw,3.2rem)] font-bold" dir="ltr" style={{ textAlign: 'start' }}>{p.name}</h1>
          <p className="mt-2 text-mist-400">
            {p.birthday ? `${t('born')} ${fmtDate(p.birthday, lang)}` : ''}
            {p.country ? `${p.birthday ? ' · ' : ''}${p.country}` : ''}
          </p>
        </div>
      </div>
      <h2 className="mt-12 text-[22px] font-bold">{t('knownFor')}</h2>
      <div className="mt-5"><Grid items={p.credits.filter((c) => c.poster)} /></div>
    </div>
  );
}

export function Search() {
  const [sp, setSp] = useSearchParams();
  const q = sp.get('q') ?? '';
  const [v, setV] = useState(q);
  const { t, lang } = useT();
  const { region } = useStore();
  useEffect(() => {
    setV(q);
  }, [q]);
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (v !== q) setSp(v ? { q: v } : {}, { replace: true });
    }, 350);
    return () => window.clearTimeout(id);
  }, [v, q, setSp]);
  const qq = q.trim().toLowerCase();
  const key = qq.length > 1 ? qq : null;
  const shows = useAsync(key && `s-tv-${key}`, () => searchShows(qq));
  const movies = useAsync(key && `s-mv-${region}-${key}`, () => searchMovies(qq, region));
  const people = useAsync(key && `s-pp-${key}`, () => searchPeople(qq));
  const free = key ? FREE.filter((f) => `${f.title.ar} ${f.title.en} ${f.search}`.toLowerCase().includes(qq)) : [];
  const busy = shows.loading || movies.loading;
  const none = key && !busy && !shows.data?.length && !movies.data?.length && !people.data?.length && !free.length;
  return (
    <div className="mx-auto max-w-site px-4 pb-10 pt-28 sm:px-8 lg:px-12">
      <label className="flex items-center gap-3 rounded-2xl bg-ink-700 px-5 focus-within:ring-2 focus-within:ring-ember">
        <SearchIcon size={22} className="text-mist-400" />
        <input autoFocus value={v} onChange={(e) => setV(e.target.value)} placeholder={t('searchPh')} className="h-16 w-full bg-transparent text-[20px] text-white outline-none placeholder:text-mist-500" aria-label={t('search')} />
      </label>
      {!key && <p className="mt-8 text-mist-500">{lang === 'ar' ? 'اكتب اسم الفيلم أو المسلسل أو الممثل بالإنجليزي، مثلاً: Dune أو Grand Hotel.' : 'Type a movie, series or actor name, e.g. Dune or Grand Hotel.'}</p>}
      {busy && <p className="mt-8 text-mist-400">{t('loading')}</p>}
      {shows.error && <div className="-mx-4 mt-8 sm:-mx-8 lg:-mx-12"><ErrorNotice error={shows.error} retry={shows.retry} /></div>}
      {none && <p className="mt-10 text-mist-400">{t('noResults')}</p>}
      {!!movies.data?.length && (<><h2 className="mt-10 text-[20px] font-bold">{t('movies')}</h2><div className="mt-4"><Grid items={movies.data} /></div></>)}
      {!!shows.data?.length && (<><h2 className="mt-10 text-[20px] font-bold">{t('series')}</h2><div className="mt-4"><Grid items={shows.data.filter((x) => x.poster)} /></div></>)}
      {free.length > 0 && (
        <>
          <h2 className="mt-10 text-[20px] font-bold">{t('freeTitle')}</h2>
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">{free.map((f) => <FreeCard key={f.id} id={f.id} grid />)}</div>
        </>
      )}
      {!!people.data?.length && (
        <>
          <h2 className="mt-10 text-[20px] font-bold">{t('people')}</h2>
          <div className="mt-4 grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
            {people.data.slice(0, 16).map((p) => (
              <Link key={p.id} to={`/person/${p.id}`} className="block text-center">
                <div className="mx-auto aspect-square w-full overflow-hidden rounded-full bg-ink-700">
                  {p.image ? <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-[26px] font-bold text-mist-500">{p.name[0]}</span>}
                </div>
                <p className="mt-2 line-clamp-1 text-[13px] font-medium text-white" dir="ltr">{p.name}</p>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function MyList() {
  const { t } = useT();
  const { list } = useStore();
  return (
    <div className="mx-auto max-w-site px-4 pb-10 pt-28 sm:px-8 lg:px-12">
      <h1 className="text-[clamp(2rem,4vw,3rem)] font-bold">{t('myList')}</h1>
      {list.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-ink-800 p-10 text-center">
          <Bookmark className="mx-auto text-mist-500" size={36} />
          <p className="mt-4 text-mist-300">{t('emptyList')}</p>
          <Link to="/" className="btn mt-6 bg-ember text-white">{t('home')}</Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {list.map((s) => (
            <div key={s.key} className="relative [&>a]:w-full">
              <SavedCard s={s} />
              <div className="absolute end-2 top-2"><ListButton item={s} compact /></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const REGIONS: [string, string, string][] = [
  ['EG', 'مصر', 'Egypt'], ['SA', 'السعودية', 'Saudi Arabia'], ['AE', 'الإمارات', 'UAE'], ['KW', 'الكويت', 'Kuwait'], ['QA', 'قطر', 'Qatar'],
  ['JO', 'الأردن', 'Jordan'], ['LB', 'لبنان', 'Lebanon'],
  ['US', 'أمريكا', 'United States'], ['GB', 'بريطانيا', 'United Kingdom'], ['DE', 'ألمانيا', 'Germany'], ['FR', 'فرنسا', 'France'], ['CA', 'كندا', 'Canada'],
];

export function Settings() {
  const { t, lang } = useT();
  const { setLang, region, setRegion } = useStore();
  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-28 sm:px-8">
      <h1 className="text-[clamp(2rem,4vw,3rem)] font-bold">{t('settings')}</h1>
      <section className="mt-8 rounded-2xl bg-ink-800 p-6">
        <h2 className="text-[18px] font-bold">{t('language')}</h2>
        <div className="mt-3 flex gap-2">
          {(['ar', 'en'] as const).map((l) => (
            <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l} className={`chip ${lang === l ? 'chip-on' : ''}`}>{l === 'ar' ? 'العربية' : 'English'}</button>
          ))}
        </div>
        <h2 className="mt-8 text-[18px] font-bold">{t('storeRegion')}</h2>
        <p className="mt-1 text-[14px] text-mist-400">{lang === 'ar' ? 'بيحدد قائمة الأفلام الأكثر طلباً والأسعار وروابط المشاهدة.' : 'Sets the movie charts, prices and where-to-watch links.'}</p>
        <select value={region} onChange={(e) => setRegion(e.target.value)} className="field mt-3 w-full sm:w-72" aria-label={t('storeRegion')}>
          {REGIONS.map(([c, ar, en]) => <option key={c} value={c}>{lang === 'ar' ? ar : en}</option>)}
        </select>
      </section>
      <p className="mt-6 text-[13px] leading-relaxed text-mist-500">{t('credits')}</p>
    </div>
  );
}

export function About() {
  const { t, lang } = useT();
  const ar = lang === 'ar';
  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-28 sm:px-8">
      <h1 className="text-[clamp(2rem,4vw,3rem)] font-bold">{t('about')}</h1>
      <div className="mt-6 space-y-5 text-[16.5px] leading-[1.9] text-mist">
        <p>{ar ? 'Vero دليلك لأحدث الأفلام والمسلسلات والكرتون، عربي وأجنبي، مدبلج ومترجم. بتلاقي القصة والتريلر والممثلين، وكمان فين تتفرج على كل عمل بشكل رسمي في بلدك.' : 'Vero is your guide to the newest movies, series and cartoons, Arabic and international, dubbed and subtitled. Each title has its story, trailer, cast, and where to watch it officially in your country.'}</p>
        <p>{ar ? 'قسم "اتفرج ببلاش" فيه أفلام تقدر تشغلها هنا على طول: أفلام Blender المفتوحة المصدر، وكرتون وأفلام كلاسيكية دخلت الملكية العامة. كلها جاية من Internet Archive وقانونية 100%.' : 'The "Watch free" section has films you can play right here: Blender open movies, plus cartoons and classics in the public domain. All come from the Internet Archive and are fully legal.'}</p>
        <p>{ar ? 'Vero مش بيرفع ولا بيعرض أفلام محمية بحقوق نشر. أحدث الأفلام بتتفرج عليها على المنصات الرسمية زي Netflix وShahid وWatch It وPrime Video.' : 'Vero does not host or stream copyrighted films. New releases are watched on official services such as Netflix, Shahid, Watch It and Prime Video.'}</p>
        <p className="text-[14px] text-mist-400">{t('credits')}</p>
      </div>
    </div>
  );
}

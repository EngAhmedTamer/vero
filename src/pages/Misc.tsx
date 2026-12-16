import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Bookmark, Check, KeyRound, Search as SearchIcon, Trash2 } from 'lucide-react';
import { Card, KeyNotice, PosterImg, ListButton } from '../components/ui';
import { FreeCard } from './Free';
import { useTmdb } from '../lib/useTmdb';
import { getToken, hasBuildToken, img, setToken, tmdb, type Item, type Page, type PersonDetails } from '../lib/tmdb';
import { fmtDate, useT } from '../lib/i18n';
import { useStore, type SavedItem } from '../lib/store';
import { FREE } from '../lib/free';

export function SavedCard({ s }: { s: SavedItem }) {
  const { lang } = useT();
  if (s.kind === 'free') return <FreeCard id={String(s.id)} />;
  return (
    <Link to={`/title/${s.kind}/${s.id}`} className="group block w-[140px] flex-none sm:w-[170px] lg:w-[185px]">
      <PosterImg src={s.poster} alt={s.title} className="aspect-[2/3] w-full rounded-xl ring-1 ring-white/5 transition group-hover:ring-ember" />
      <p className="mt-2 line-clamp-1 px-0.5 text-[14px] font-medium text-mist">{s.title}</p>
      <p className="px-0.5 text-[12px] text-mist-400" dir={lang === 'ar' ? 'rtl' : 'ltr'}>{s.year}</p>
    </Link>
  );
}

export function Person() {
  const { id = '' } = useParams();
  const { t, tmdbLang, lang } = useT();
  const { data: p, error, retry, loading } = useTmdb<PersonDetails>(`person/${id}`, { language: tmdbLang, append_to_response: 'combined_credits' });
  const [bioEn, setBioEn] = useState('');
  useEffect(() => {
    if (p && !p.biography && lang === 'ar') {
      tmdb<PersonDetails>(`person/${id}`, { language: 'en-US' }).then((x) => setBioEn(x.biography)).catch(() => undefined);
    }
  }, [p, id, lang]);
  const credits = useMemo(() => {
    const seen = new Set<string>();
    return [...(p?.combined_credits?.cast ?? []), ...(p?.combined_credits?.crew ?? [])]
      .filter((c) => c.poster_path && !seen.has(`${c.media_type}${c.id}`) && seen.add(`${c.media_type}${c.id}`))
      .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
      .slice(0, 36);
  }, [p]);
  if (error) return <div className="pt-28"><KeyNotice error={error} retry={retry} /></div>;
  if (loading || !p) return <div className="h-[70vh] animate-pulse bg-ink-800" />;
  const bio = p.biography || bioEn;
  return (
    <div className="mx-auto max-w-site px-4 pb-10 pt-28 sm:px-8 lg:px-12">
      <div className="grid gap-8 md:grid-cols-[240px_1fr]">
        <PosterImg src={img(p.profile_path, 'h632')} alt={p.name} className="mx-auto aspect-[2/3] w-52 rounded-2xl md:w-full" />
        <div>
          <h1 className="text-[clamp(2rem,4vw,3.2rem)] font-bold">{p.name}</h1>
          <p className="mt-2 text-mist-400">
            {p.known_for_department}
            {p.birthday ? ` · ${t('born')} ${fmtDate(p.birthday, lang)}` : ''}
            {p.place_of_birth ? ` · ${p.place_of_birth}` : ''}
          </p>
          {bio && (
            <>
              <h2 className="mt-6 text-[18px] font-bold">{t('biography')}</h2>
              <p className="mt-2 max-w-3xl whitespace-pre-line text-[15.5px] leading-[1.85] text-mist" dir="auto">{bio}</p>
            </>
          )}
        </div>
      </div>
      <h2 className="mt-12 text-[22px] font-bold">{t('knownFor')}</h2>
      <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {credits.map((c) => <div key={`${c.media_type}${c.id}`} className="[&>a]:w-full"><Card item={c} /></div>)}
      </div>
    </div>
  );
}

export function Search() {
  const [sp, setSp] = useSearchParams();
  const q = sp.get('q') ?? '';
  const [v, setV] = useState(q);
  const { t, tmdbLang, lang } = useT();
  useEffect(() => {
    setV(q);
  }, [q]);
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (v !== q) setSp(v ? { q: v } : {}, { replace: true });
    }, 350);
    return () => window.clearTimeout(id);
  }, [v, q, setSp]);
  const { data, error, loading, retry } = useTmdb<Page>(q.trim().length > 1 ? 'search/multi' : null, { query: q, language: tmdbLang, include_adult: false });
  const results = (data?.results ?? []).filter((x: Item) => x.media_type !== 'person' ? x.poster_path : x.profile_path);
  const qq = q.trim().toLowerCase();
  const free = qq.length > 1 ? FREE.filter((f) => `${f.title.ar} ${f.title.en} ${f.search}`.toLowerCase().includes(qq)) : [];
  return (
    <div className="mx-auto max-w-site px-4 pb-10 pt-28 sm:px-8 lg:px-12">
      <label className="flex items-center gap-3 rounded-2xl bg-ink-700 px-5 focus-within:ring-2 focus-within:ring-ember">
        <SearchIcon size={22} className="text-mist-400" />
        <input autoFocus value={v} onChange={(e) => setV(e.target.value)} placeholder={t('searchPh')} className="h-16 w-full bg-transparent text-[20px] text-white outline-none placeholder:text-mist-500" aria-label={t('search')} />
      </label>
      {free.length > 0 && (
        <>
          <h2 className="mt-10 text-[20px] font-bold">{t('freeTitle')}</h2>
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">{free.map((f) => <FreeCard key={f.id} id={f.id} grid />)}</div>
        </>
      )}
      {error && <div className="mt-8 -mx-4 sm:-mx-8 lg:-mx-12"><KeyNotice error={error} retry={retry} /></div>}
      {loading && <p className="mt-10 text-mist-400">{t('loading')}</p>}
      {!loading && qq.length > 1 && !error && !results.length && !free.length && <p className="mt-10 text-mist-400">{t('noResults')}</p>}
      {results.length > 0 && (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {results.map((it) =>
            it.media_type === 'person' ? (
              <Link key={`p${it.id}`} to={`/person/${it.id}`} className="block text-center">
                <img src={img(it.profile_path, 'w342')} alt="" loading="lazy" className="aspect-[2/3] w-full rounded-xl object-cover" />
                <p className="mt-2 text-[14px] font-medium text-white">{it.name}</p>
                <p className="text-[12px] text-mist-400">{t('person')}</p>
              </Link>
            ) : (
              <div key={`${it.media_type}${it.id}`} className="[&>a]:w-full"><Card item={it} /></div>
            ),
          )}
        </div>
      )}
      {!q && <p className="mt-8 text-mist-500">{lang === 'ar' ? 'ابحث بالعربي أو بالإنجليزي: اسم فيلم، مسلسل، أو ممثل.' : 'Search in Arabic or English: a movie, a series or an actor.'}</p>}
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
  ['JO', 'الأردن', 'Jordan'], ['MA', 'المغرب', 'Morocco'], ['DZ', 'الجزائر', 'Algeria'], ['TN', 'تونس', 'Tunisia'], ['LB', 'لبنان', 'Lebanon'],
  ['US', 'أمريكا', 'United States'], ['GB', 'بريطانيا', 'United Kingdom'], ['DE', 'ألمانيا', 'Germany'], ['FR', 'فرنسا', 'France'], ['CA', 'كندا', 'Canada'],
];

export function Settings() {
  const { t, lang } = useT();
  const { setLang, region, setRegion, notify } = useStore();
  const [key, setKey] = useState(() => (getToken() && !hasBuildToken ? getToken() : ''));
  const [state, setState] = useState<'idle' | 'checking' | 'ok' | 'bad'>('idle');
  const save = async () => {
    setToken(key);
    setState('checking');
    try {
      await tmdb('configuration', { _: Date.now() });
      setState('ok');
      notify(t('saved'));
    } catch {
      setState('bad');
    }
  };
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
        <h2 className="mt-8 text-[18px] font-bold">{t('region')}</h2>
        <p className="mt-1 text-[14px] text-mist-400">{lang === 'ar' ? 'بيحدد المنصات اللي تظهرلك وأفلام السينما المعروضة.' : 'Sets which streaming services and cinema releases you see.'}</p>
        <select value={region} onChange={(e) => setRegion(e.target.value)} className="field mt-3 w-full sm:w-72" aria-label={t('region')}>
          {REGIONS.map(([c, ar, en]) => <option key={c} value={c}>{lang === 'ar' ? ar : en}</option>)}
        </select>
      </section>
      <section className="mt-6 rounded-2xl bg-ink-800 p-6">
        <h2 className="flex items-center gap-2 text-[18px] font-bold"><KeyRound size={19} /> {t('tmdbKey')}</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-mist-400">
          {hasBuildToken
            ? (lang === 'ar' ? 'الموقع شغال بمفتاح مدمج. تقدر تحط مفتاحك الخاص لو حابب، وهيتحفظ على جهازك بس.' : 'The site ships with a built-in key. You can use your own; it stays on this device only.')
            : (lang === 'ar' ? 'Vero بيجيب الأفلام من TMDB. اعمل حساب مجاني على themoviedb.org، وخد "API Read Access Token" من إعدادات الـAPI، وحطه هنا. المفتاح بيتحفظ على جهازك بس.' : 'Vero gets its catalogue from TMDB. Create a free account at themoviedb.org, copy the "API Read Access Token" from the API settings and paste it here. It is stored on this device only.')}
        </p>
        <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noreferrer" className="mt-2 inline-block text-[14px] font-semibold text-ember hover:underline">themoviedb.org/settings/api</a>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input value={key} onChange={(e) => { setKey(e.target.value); setState('idle'); }} dir="ltr" placeholder="eyJhbGciOi…" className="field flex-1 !rounded-xl font-mono text-[13px]" aria-label={t('tmdbKey')} autoComplete="off" spellCheck={false} />
          <button type="button" onClick={save} className="btn bg-ember text-white hover:bg-ember-600">{state === 'checking' ? t('loading') : t('save')}</button>
          {key && <button type="button" onClick={() => { setKey(''); setToken(''); setState('idle'); }} className="btn bg-white/10 text-white" aria-label={t('clear')}><Trash2 size={17} /></button>}
        </div>
        {state === 'ok' && <p className="mt-3 flex items-center gap-1.5 text-[14px] text-mint"><Check size={16} /> {lang === 'ar' ? 'المفتاح شغال' : 'Key works'}</p>}
        {state === 'bad' && <p className="mt-3 text-[14px] text-ember">{t('badKey')}</p>}
      </section>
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
        <p className="text-[14px] text-mist-400">{t('tmdbCredit')}</p>
      </div>
    </div>
  );
}

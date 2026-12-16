import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bookmark, Clapperboard, Home, Menu, PlayCircle, Search, Settings, Tv, X, Baby } from 'lucide-react';
import { useT, type K } from '../lib/i18n';
import { useStore } from '../lib/store';

const NAV: { to: string; k: K; I: typeof Home }[] = [
  { to: '/', k: 'home', I: Home },
  { to: '/browse/movies', k: 'movies', I: Clapperboard },
  { to: '/browse/series', k: 'series', I: Tv },
  { to: '/browse/kids', k: 'kids', I: Baby },
  { to: '/browse/arabic', k: 'arabic', I: Clapperboard },
  { to: '/free', k: 'free', I: PlayCircle },
];

export function Logo() {
  return (
    <span className="flex items-center gap-2" dir="ltr">
      <svg viewBox="0 0 40 40" className="h-8 w-8" aria-hidden>
        <rect width="40" height="40" rx="11" fill="#FF6B4A" />
        <path d="M11 12l9 17 9-17" stroke="#0A0C10" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-[22px] font-bold tracking-tight text-white">Vero</span>
    </span>
  );
}

function Navbar() {
  const { t, lang } = useT();
  const { setLang } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) nav(`/search?q=${encodeURIComponent(q.trim())}`);
  };
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition ${scrolled || open ? 'bg-ink/95 shadow-lg shadow-black/30 backdrop-blur' : 'bg-gradient-to-b from-black/80 to-transparent'}`}>
      <div className="mx-auto flex h-16 max-w-site items-center gap-4 px-4 sm:px-8 lg:px-12">
        <button type="button" onClick={() => setOpen((v) => !v)} className="grid h-10 w-10 place-items-center rounded-full text-white hover:bg-white/10 lg:hidden" aria-label={t('menu')} aria-expanded={open}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <Link to="/" aria-label="Vero"><Logo /></Link>
        <nav className="ms-4 hidden items-center gap-1 lg:flex" aria-label="main">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => `whitespace-nowrap rounded-full px-3 py-1.5 text-[14px] transition ${isActive ? 'bg-white/10 font-semibold text-white' : 'text-mist-300 hover:text-white'} ${n.to === '/free' ? '!text-ember' : ''}`}>
              {t(n.k)}
            </NavLink>
          ))}
        </nav>
        <form onSubmit={submit} className="ms-auto hidden items-center rounded-full bg-white/10 ps-3 focus-within:ring-2 focus-within:ring-ember md:flex" role="search">
          <Search size={16} className="text-mist-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('searchPh')} className="h-10 w-56 bg-transparent px-2 text-[14px] text-white outline-none placeholder:text-mist-500 xl:w-72" aria-label={t('search')} />
        </form>
        <Link to="/search" className="ms-auto grid h-10 w-10 place-items-center rounded-full text-white hover:bg-white/10 md:hidden" aria-label={t('search')}><Search size={20} /></Link>
        <Link to="/my-list" className="grid h-10 w-10 place-items-center rounded-full text-white hover:bg-white/10" aria-label={t('myList')} title={t('myList')}><Bookmark size={20} /></Link>
        <button type="button" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="h-10 rounded-full px-3 text-[13px] font-semibold text-white hover:bg-white/10">{t('langSwitch')}</button>
        <Link to="/settings" className="hidden h-10 w-10 place-items-center rounded-full text-white hover:bg-white/10 sm:grid" aria-label={t('settings')}><Settings size={20} /></Link>
      </div>
      {open && (
        <nav className="border-t border-white/10 bg-ink px-4 pb-6 pt-2 lg:hidden" aria-label="mobile">
          {[...NAV, { to: '/my-list', k: 'myList' as K, I: Bookmark }, { to: '/settings', k: 'settings' as K, I: Settings }, { to: '/about', k: 'about' as K, I: Clapperboard }].map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => `flex items-center gap-3 border-b border-white/5 py-3.5 text-[17px] ${isActive ? 'font-semibold text-ember' : 'text-white'}`}>
              <n.I size={19} /> {t(n.k)}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}

function Footer() {
  const { t, lang } = useT();
  return (
    <footer className="mt-20 border-t border-white/10 bg-ink-900">
      <div className="mx-auto grid max-w-site gap-8 px-4 py-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr] lg:px-12">
        <div>
          <Logo />
          <p className="mt-4 max-w-md text-[14px] leading-relaxed text-mist-400">
            {lang === 'ar'
              ? 'Vero بيجمعلك أحدث الأفلام والمسلسلات والكرتون العربي والأجنبي، بالتريلرات وأماكن المشاهدة الرسمية، ومكتبة أفلام قانونية تتفرج عليها هنا ببلاش.'
              : 'Vero brings together the newest Arabic and international movies, series and cartoons, with trailers, official places to watch, and a library of legal films you can stream here for free.'}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[14px]">
          {NAV.slice(1).map((n) => <Link key={n.to} to={n.to} className="text-mist-300 hover:text-white">{t(n.k)}</Link>)}
          <Link to="/my-list" className="text-mist-300 hover:text-white">{t('myList')}</Link>
          <Link to="/about" className="text-mist-300 hover:text-white">{t('about')}</Link>
        </div>
        <div className="text-[13px] leading-relaxed text-mist-500">
          <p>{t('credits')}</p>
          <p className="mt-2" dir="ltr" style={{ textAlign: 'start' }}>
            <a href="https://www.tvmaze.com" target="_blank" rel="noreferrer" className="text-mist-300 hover:text-white">TVmaze</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer" className="text-mist-300 hover:text-white">CC BY-SA 4.0</a>
          </p>
          <p className="mt-2">{lang === 'ar' ? 'الأفلام المجانية من Internet Archive، ملكية عامة أو برخص Creative Commons.' : 'Free films via the Internet Archive, public domain or Creative Commons licensed.'}</p>
        </div>
      </div>
    </footer>
  );
}

export default function Layout() {
  const { toast } = useStore();
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <Navbar />
      <main className="min-h-[70vh]">
        <Outlet />
      </main>
      <Footer />
      {toast && (
        <div className="fixed inset-x-0 bottom-6 z-[90] flex justify-center px-4" aria-live="polite">
          <div className="rounded-full bg-white px-5 py-2.5 text-[14px] font-semibold text-ink shadow-2xl">{toast}</div>
        </div>
      )}
    </>
  );
}

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Film, WifiOff, Plus, Check, Star, X } from 'lucide-react';
import type { Title } from '../lib/api';
import { useT } from '../lib/i18n';
import { useStore, type SavedItem } from '../lib/store';

export function Rating({ v, className = '' }: { v?: number; className?: string }) {
  if (!v) return null;
  return (
    <span className={`inline-flex items-center gap-1 font-semibold text-gold ${className}`} dir="ltr">
      <Star size={13} fill="currentColor" /> {v.toFixed(1)}
    </span>
  );
}

export function PosterImg({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const [ok, setOk] = useState(!!src);
  return (
    <div className={`relative overflow-hidden bg-ink-700 ${className}`}>
      {ok && src ? (
        <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setOk(false)} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
      ) : (
        <div className="absolute inset-0 grid place-items-center p-3 text-center">
          <div>
            <Film className="mx-auto mb-2 text-mist-500" size={26} />
            <p className="line-clamp-3 text-[13px] font-medium text-mist-300">{alt}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function ListButton({ item, compact }: { item: SavedItem; compact?: boolean }) {
  const { inList, toggleList, notify } = useStore();
  const { t } = useT();
  const on = inList(item.key);
  const click = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    notify(toggleList(item) ? t('added') : t('removed'));
  };
  if (compact)
    return (
      <button type="button" onClick={click} aria-pressed={on} aria-label={on ? t('inList') : t('addList')} className={`grid h-9 w-9 place-items-center rounded-full border backdrop-blur transition ${on ? 'border-ember bg-ember text-white' : 'border-white/25 bg-black/45 text-white hover:bg-white hover:text-ink'}`}>
        {on ? <Check size={17} /> : <Plus size={17} />}
      </button>
    );
  return (
    <button type="button" onClick={click} aria-pressed={on} className={`btn ${on ? 'bg-ember/15 text-ember ring-1 ring-ember/40' : 'bg-white/10 text-white hover:bg-white/20'}`}>
      {on ? <Check size={18} /> : <Plus size={18} />} {on ? t('inList') : t('addList')}
    </button>
  );
}

export const saved = (t: Title): SavedItem => ({ key: `${t.kind}-${t.id}`, kind: t.kind, id: t.id, title: t.name, poster: t.poster, year: t.year });

export function Card({ item, grid }: { item: Title; grid?: boolean }) {
  return (
    <Link to={`/title/${item.kind}/${item.id}`} className={`group relative block flex-none ${grid ? 'w-full' : 'w-[140px] sm:w-[170px] lg:w-[185px]'}`}>
      <PosterImg src={item.poster} alt={item.name} className="aspect-[2/3] rounded-xl ring-1 ring-white/5" />
      <div className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-t from-black/80 via-black/0 opacity-0 transition group-hover:opacity-100" />
      <div className="absolute end-2 top-2 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
        <ListButton item={saved(item)} compact />
      </div>
      <div className="mt-2 px-0.5" dir="ltr">
        <p className="line-clamp-1 text-start text-[14px] font-medium text-mist" dir="auto">{item.name}</p>
        <p className="flex items-center gap-2 text-[12px] text-mist-400" dir="auto">
          {item.year && <span>{item.year}</span>}
          <Rating v={item.rating} />
          {!item.rating && item.genres[0] && <span className="line-clamp-1">{item.genres[0]}</span>}
        </p>
      </div>
    </Link>
  );
}

export function Grid({ items }: { items: Title[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {items.map((it) => <Card key={`${it.kind}${it.id}`} item={it} grid />)}
    </div>
  );
}

/** Horizontal native scroller with arrow buttons (RTL-aware). */
export function Scroller({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { dir } = useT();
  const go = (d: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const step = el.clientWidth * 0.85 * d * (dir === 'rtl' ? -1 : 1);
    el.scrollBy({ left: step, behavior: 'smooth' });
  };
  const Prev = dir === 'rtl' ? ChevronRight : ChevronLeft;
  const Next = dir === 'rtl' ? ChevronLeft : ChevronRight;
  return (
    <div className="group/row relative">
      <div ref={ref} className="no-scrollbar flex snap-x gap-3 overflow-x-auto scroll-smooth px-4 pb-2 sm:gap-4 sm:px-8 lg:px-12 [&>*]:snap-start">
        {children}
      </div>
      <button type="button" onClick={() => go(-1)} aria-label="previous" className="absolute start-1 top-[38%] hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/70 text-white opacity-0 transition hover:bg-ember group-hover/row:opacity-100 md:grid">
        <Prev size={22} />
      </button>
      <button type="button" onClick={() => go(1)} aria-label="next" className="absolute end-1 top-[38%] hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/70 text-white opacity-0 transition hover:bg-ember group-hover/row:opacity-100 md:grid">
        <Next size={22} />
      </button>
    </div>
  );
}

export function RowSkeleton({ wide }: { wide?: boolean }) {
  return (
    <div className="flex gap-3 overflow-hidden px-4 sm:gap-4 sm:px-8 lg:px-12">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className={`flex-none animate-pulse rounded-xl bg-ink-700 ${wide ? 'aspect-video w-[300px]' : 'aspect-[2/3] w-[140px] sm:w-[170px] lg:w-[185px]'}`} />
      ))}
    </div>
  );
}

export function SectionTitle({ children, to, sub }: { children: ReactNode; to?: string; sub?: ReactNode }) {
  const { t } = useT();
  return (
    <div className="mb-3 flex items-end justify-between gap-4 px-4 sm:px-8 lg:px-12">
      <div>
        <h2 className="text-[19px] font-semibold text-white sm:text-[22px]">{children}</h2>
        {sub && <p className="mt-0.5 text-[13px] text-mist-400">{sub}</p>}
      </div>
      {to && (
        <Link to={to} className="flex-none text-[13px] font-medium text-ember hover:text-ember-300">
          {t('seeAll')}
        </Link>
      )}
    </div>
  );
}

export function ErrorNotice({ error, retry }: { error: string | null; retry?: () => void }) {
  const { t } = useT();
  if (!error) return null;
  return (
    <div className="mx-4 rounded-2xl border border-white/10 bg-ink-800 p-5 sm:mx-8 lg:mx-12">
      <div className="flex flex-wrap items-center gap-4">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-ember/15 text-ember"><WifiOff size={20} /></span>
        <p className="min-w-0 flex-1 font-semibold text-white">{error === 'not-found' ? t('notFound') : t('netErr')}</p>
        {retry && error !== 'not-found' && <button type="button" onClick={retry} className="btn bg-white/10 text-white hover:bg-white/20">{t('retry')}</button>}
      </div>
    </div>
  );
}

export function Modal({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: ReactNode; label: string }) {
  const { t } = useT();
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', k);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-black/85 p-3 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={label} onClick={onClose}>
      <div className="relative w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} aria-label={t('close')} className="absolute -top-12 end-0 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
          <X size={20} />
        </button>
        {children}
      </div>
    </div>
  );
}

export function TrailerModal({ src, onClose, title }: { src: string | null; onClose: () => void; title: string }) {
  return (
    <Modal open={!!src} onClose={onClose} label={title}>
      <div className="aspect-video overflow-hidden rounded-2xl bg-black shadow-2xl">
        {src && <video src={src} controls autoPlay playsInline className="h-full w-full" />}
      </div>
    </Modal>
  );
}

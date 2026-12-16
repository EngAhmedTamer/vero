import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

const P = 'vero:';
function read<T>(k: string, f: T): T {
  try {
    const v = localStorage.getItem(P + k);
    return v ? (JSON.parse(v) as T) : f;
  } catch {
    return f;
  }
}
function write(k: string, v: unknown) {
  try {
    localStorage.setItem(P + k, JSON.stringify(v));
  } catch {
    /* ignore */
  }
}

export type Lang = 'ar' | 'en';
export interface SavedItem { key: string; kind: 'movie' | 'tv' | 'free'; id: string | number; title: string; poster: string; year?: string }

function detectLang(): Lang {
  try {
    const l = (navigator.languages?.length ? navigator.languages : [navigator.language]).map((x) => x.toLowerCase());
    if (l.some((x) => x.startsWith('ar'))) return 'ar';
    if (l[0]?.startsWith('en')) return 'en';
  } catch {
    /* ignore */
  }
  return 'ar';
}

interface Store {
  lang: Lang;
  setLang: (l: Lang) => void;
  region: string;
  setRegion: (r: string) => void;
  list: SavedItem[];
  inList: (key: string) => boolean;
  toggleList: (item: SavedItem) => boolean;
  history: SavedItem[];
  pushHistory: (item: SavedItem) => void;
  toast: string | null;
  notify: (t: string) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lang, setLangS] = useState<Lang>(() => read('lang', detectLang()));
  const [region, setRegionS] = useState<string>(() => read('region', 'EG'));
  const [list, setList] = useState<SavedItem[]>(() => read('list2', []));
  const [history, setHistory] = useState<SavedItem[]>(() => read('history2', []));
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const setLang = useCallback((l: Lang) => { setLangS(l); write('lang', l); }, []);
  const setRegion = useCallback((r: string) => { setRegionS(r); write('region', r); }, []);
  const notify = useCallback((t: string) => {
    setToast(t);
    window.setTimeout(() => setToast((x) => (x === t ? null : x)), 2600);
  }, []);
  const toggleList = useCallback(
    (item: SavedItem) => {
      const exists = list.some((x) => x.key === item.key);
      const next = exists ? list.filter((x) => x.key !== item.key) : [item, ...list];
      setList(next);
      write('list2', next);
      return !exists;
    },
    [list],
  );
  const pushHistory = useCallback((item: SavedItem) => {
    setHistory((h) => {
      const next = [item, ...h.filter((x) => x.key !== item.key)].slice(0, 20);
      write('history2', next);
      return next;
    });
  }, []);

  const v = useMemo<Store>(
    () => ({ lang, setLang, region, setRegion, list, inList: (k) => list.some((x) => x.key === k), toggleList, history, pushHistory, toast, notify }),
    [lang, setLang, region, setRegion, list, toggleList, history, pushHistory, toast, notify],
  );
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error('store');
  return v;
}

import { useStore } from './store';

const D = {
  home: ['الرئيسية', 'Home'],
  movies: ['أفلام', 'Movies'],
  series: ['مسلسلات', 'Series'],
  kids: ['كرتون وأطفال', 'Cartoons & Kids'],
  arabic: ['عربي', 'Arabic'],
  free: ['اتفرج ببلاش', 'Watch free'],
  myList: ['قائمتي', 'My List'],
  search: ['بحث', 'Search'],
  settings: ['الإعدادات', 'Settings'],
  about: ['عن Vero', 'About Vero'],
  watchNow: ['شغّل دلوقتي', 'Play now'],
  trailer: ['التريلر', 'Trailer'],
  moreInfo: ['التفاصيل', 'More info'],
  addList: ['أضف لقائمتي', 'Add to My List'],
  inList: ['في قائمتي', 'In My List'],
  added: ['اتضاف لقائمتك', 'Added to My List'],
  removed: ['اتشال من قائمتك', 'Removed from My List'],
  trending: ['الأكثر رواجاً الأسبوع ده', 'Trending this week'],
  popularMovies: ['أفلام شائعة', 'Popular movies'],
  popularSeries: ['مسلسلات شائعة', 'Popular series'],
  topRated: ['الأعلى تقييماً', 'Top rated'],
  nowPlaying: ['في السينما دلوقتي', 'In cinemas now'],
  upcoming: ['قريباً', 'Coming soon'],
  arabicMovies: ['أفلام عربي', 'Arabic movies'],
  egyptianSeries: ['مسلسلات مصرية', 'Egyptian series'],
  arabicSeries: ['مسلسلات عربي', 'Arabic series'],
  animationMovies: ['أفلام كرتون', 'Animated movies'],
  kidsSeries: ['كرتون للأطفال', "Kids' cartoons"],
  anime: ['أنمي', 'Anime'],
  freeTitle: ['اتفرج ببلاش — أفلام بتشتغل هنا', 'Watch free — films that play right here'],
  freeDek: ['أفلام وكرتون ملكية عامة أو برخصة مفتوحة، قانونية ١٠٠٪، من Internet Archive.', 'Public-domain and openly licensed films and cartoons, fully legal, streamed from the Internet Archive.'],
  open: ['أفلام مفتوحة المصدر', 'Open movies'],
  classic: ['كلاسيكيات السينما', 'Cinema classics'],
  cartoon: ['كرتون كلاسيكي', 'Classic cartoons'],
  continue: ['كمّل اللي كنت بتتفرج عليه', 'Continue watching'],
  overview: ['القصة', 'Overview'],
  cast: ['الأبطال', 'Cast'],
  seasons: ['المواسم', 'Seasons'],
  season: ['الموسم', 'Season'],
  episodes: ['الحلقات', 'Episodes'],
  episode: ['حلقة', 'Episode'],
  whereWatch: ['تتفرج فين؟', 'Where to watch'],
  stream: ['اشتراك', 'Stream'],
  freeAds: ['ببلاش', 'Free'],
  rent: ['إيجار', 'Rent'],
  buy: ['شراء', 'Buy'],
  noProviders: ['مفيش أماكن مشاهدة رسمية مسجلة للبلد ده حالياً.', 'No official streaming options listed for this region yet.'],
  providersNote: ['بيانات أماكن المشاهدة من JustWatch عبر TMDB. الدبلجة والترجمة بتختلف حسب المنصة.', 'Streaming data by JustWatch via TMDB. Dubbing and subtitles vary by service.'],
  similar: ['ممكن يعجبك كمان', 'More like this'],
  min: ['د', 'min'],
  rating: ['التقييم', 'Rating'],
  director: ['إخراج', 'Director'],
  createdBy: ['تأليف', 'Created by'],
  genres: ['التصنيف', 'Genres'],
  all: ['الكل', 'All'],
  sortPopular: ['الأكثر شهرة', 'Most popular'],
  sortRated: ['الأعلى تقييماً', 'Highest rated'],
  sortNew: ['الأحدث', 'Newest'],
  anyYear: ['أي سنة', 'Any year'],
  language: ['اللغة', 'Language'],
  anyLang: ['أي لغة', 'Any language'],
  loadMore: ['عرض المزيد', 'Load more'],
  loading: ['بيحمّل…', 'Loading…'],
  noResults: ['مفيش نتائج.', 'No results.'],
  searchPh: ['دوّر على فيلم، مسلسل، أو ممثل…', 'Search movies, series or people…'],
  emptyList: ['قائمتك فاضية. دوس على + في أي فيلم أو مسلسل.', 'Your list is empty. Tap + on any title.'],
  needKey: ['فعّل الكتالوج الكامل', 'Unlock the full catalogue'],
  needKeyDek: ['الأفلام والمسلسلات الجديدة والعربي والتريلرات بتيجي من TMDB. حط مفتاح TMDB المجاني في الإعدادات عشان تشتغل.', 'New releases, Arabic titles, series and trailers come from TMDB. Add a free TMDB key in Settings to switch them on.'],
  goSettings: ['افتح الإعدادات', 'Open settings'],
  badKey: ['مفتاح TMDB مش شغال. راجعه في الإعدادات.', 'The TMDB key was rejected. Check it in Settings.'],
  netErr: ['حصلت مشكلة في الاتصال. جرّب تاني.', 'Connection problem. Please try again.'],
  retry: ['حاول تاني', 'Try again'],
  silent: ['فيلم صامت', 'Silent film'],
  ccEn: ['ترجمة إنجليزي (CC)', 'English captions (CC)'],
  license: ['الرخصة', 'Licence'],
  source: ['المصدر', 'Source'],
  watchOnArchive: ['افتح في Internet Archive', 'Open on the Internet Archive'],
  knownFor: ['اشتهر بـ', 'Known for'],
  born: ['اتولد', 'Born'],
  biography: ['السيرة', 'Biography'],
  close: ['قفل', 'Close'],
  menu: ['القائمة', 'Menu'],
  langSwitch: ['English', 'عربي'],
  region: ['بلد أماكن المشاهدة', 'Streaming region'],
  tmdbKey: ['مفتاح TMDB', 'TMDB key'],
  save: ['احفظ', 'Save'],
  clear: ['امسح', 'Clear'],
  saved: ['اتحفظ', 'Saved'],
  tmdbCredit: ['المنتج ده بيستخدم TMDB API لكن مش معتمد أو مصدّق من TMDB.', 'This product uses the TMDB API but is not endorsed or certified by TMDB.'],
  movie: ['فيلم', 'Movie'],
  tv: ['مسلسل', 'Series'],
  person: ['شخص', 'Person'],
  seeAll: ['شوف الكل', 'See all'],
  released: ['تاريخ العرض', 'Release date'],
  firstAired: ['أول عرض', 'First aired'],
  hot: ['تريند', 'Trending'],
  heroFree: ['من مكتبة اتفرج ببلاش', 'From the Watch-free library'],
} satisfies Record<string, [string, string]>;

export type K = keyof typeof D;

export function useT() {
  const { lang } = useStore();
  const t = (k: K) => D[k][lang === 'ar' ? 0 : 1];
  const tmdbLang = lang === 'ar' ? 'ar-SA' : 'en-US';
  return { t, lang, tmdbLang, dir: lang === 'ar' ? 'rtl' : 'ltr' } as const;
}

export const num = (n: number, lang: string) => n.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US');
export const fmtDate = (d: string | undefined | null, lang: string) => {
  if (!d) return '';
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, (m || 1) - 1, day || 1).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
};
export const runtime = (mins: number | undefined, lang: string) => {
  if (!mins) return '';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return lang === 'ar' ? `${h ? `${h} س ` : ''}${m} د` : `${h ? `${h}h ` : ''}${m}m`;
};

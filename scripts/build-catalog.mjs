// Builds public/data/catalog.json from the full TVmaze show index.
// Runs on GitHub Actions (daily). TVmaze data is CC BY-SA 4.0 — credited in the site footer.
// Rate limit is 20 requests / 10 s, so we pace at ~1.8 req/s.
import { mkdir, writeFile } from 'node:fs/promises';

const OUT = new URL('../public/data/catalog.json', import.meta.url);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const year = new Date().getFullYear();
const KIDS = ['Children', 'Family', 'Anime'];

function keep(s) {
  if (!s.image?.medium || !s.premiered) return false;
  const y = Number(s.premiered.slice(0, 4));
  const w = s.weight ?? 0;
  if (s.language === 'Arabic') return true;
  if (s.genres?.some((g) => KIDS.includes(g)) && w >= 40 && y >= year - 15) return true;
  if (y >= year - 2 && w >= 45) return true;
  if (s.status === 'Running' && w >= 60) return true;
  return w >= 92;
}

const slim = (s) => ({
  i: s.id,
  n: s.name,
  y: s.premiered.slice(0, 4),
  d: s.premiered,
  // Store only the path after the common TVmaze prefix to keep the file small.
  p: s.image.medium.replace(/^https?:\/\/static\.tvmaze\.com\/uploads\/images\/medium_portrait\//, ''),
  g: s.genres ?? [],
  l: s.language ?? undefined,
  w: s.weight ?? 0,
  r: s.rating?.average ?? undefined,
  s: s.status,
  net: s.webChannel?.name ?? s.network?.name ?? undefined,
});

async function page(n) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const r = await fetch(`https://api.tvmaze.com/shows?page=${n}`, { headers: { 'User-Agent': 'Vero catalog builder (github.com/EngAhmedTamer/vero)' } });
    if (r.status === 404) return null;
    if (r.status === 429) {
      await sleep(4000 * (attempt + 1));
      continue;
    }
    if (!r.ok) throw new Error(`page ${n}: HTTP ${r.status}`);
    return r.json();
  }
  throw new Error(`page ${n}: rate limited`);
}

const shows = [];
let n = 0;
for (;;) {
  const list = await page(n);
  if (!list) break;
  for (const s of list) if (keep(s)) shows.push(slim(s));
  if (n % 25 === 0) console.log(`page ${n}: kept ${shows.length}`);
  n++;
  await sleep(550);
}
shows.sort((a, b) => b.w - a.w);
// Keep every Arabic show plus the strongest of the rest, so the file stays light on phones.
const LIMIT = 3000;
const arabic = shows.filter((s) => s.l === 'Arabic');
const rest = shows.filter((s) => s.l !== 'Arabic').slice(0, LIMIT);
shows.length = 0;
shows.push(...[...arabic, ...rest].sort((a, b) => b.w - a.w));
// Drop empty fields.
for (const s of shows) for (const k of Object.keys(s)) if (s[k] === undefined || s[k] === null || (Array.isArray(s[k]) && !s[k].length)) delete s[k];
if (shows.length < 200) throw new Error(`Only ${shows.length} shows — refusing to write a thin catalogue`);
await mkdir(new URL('.', OUT), { recursive: true });
await writeFile(OUT, JSON.stringify({ updated: new Date().toISOString(), source: 'TVmaze (CC BY-SA 4.0)', shows }));
console.log(`Wrote ${shows.length} shows from ${n} pages (${shows.filter((s) => s.l === 'Arabic').length} Arabic).`);

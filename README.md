# Vero — أفلام ومسلسلات وكرتون

Vero is a bilingual (Arabic RTL / English) guide to the newest movies, series and cartoons.

**Live:** https://engahmedtamer.github.io/vero/

- Newest and top movies from the **Apple iTunes** charts for your country, with posters, story, prices and trailers that play on the site.
- Series from **TVmaze**: new episodes today, trending, Arabic and Egyptian series, kids and anime, with cast, seasons and episodes.
- Where to watch: Apple TV, the show's official site or network, and a JustWatch link listing every service (Netflix, Shahid, Watch It…).
- **اتفرج ببلاش / Watch free**: films that play right on the site. These are Blender open movies (CC BY / CC BY-ND) and public-domain cartoons and classics, all streamed from the Internet Archive.
- My List, continue watching, search, and a store-region setting.

Vero does not host or stream copyrighted films.

## Data (no API keys needed)

- Movies: iTunes RSS charts and lookup API, called from the browser.
- Series: TVmaze API. `scripts/build-catalog.mjs` scans the full TVmaze index on GitHub Actions every day and writes `public/data/catalog.json`. If that file is missing, the site falls back to TVmaze's live schedules.

## Develop

```bash
npm install
npm run dev
node scripts/build-catalog.mjs   # optional: build the series catalogue locally (~4 min)
npm run build
```

Stack: React, TypeScript, Vite, Tailwind CSS, React Router, Framer Motion, Lucide.

Movie data © Apple. Series data from TVmaze, CC BY-SA 4.0. Vero is not affiliated with either.

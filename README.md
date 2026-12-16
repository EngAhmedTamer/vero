# Vero — أفلام ومسلسلات وكرتون

Vero is a bilingual (Arabic RTL / English) guide to the newest movies, series and cartoons.

**Live:** https://engahmedtamer.github.io/vero/

- Newest titles, posters, Arabic overviews, cast and in-site trailers from **TMDB**.
- "Where to watch" buttons for official services in your country (Netflix, Shahid, Watch It, Prime Video…), including a **free with ads** filter.
- **اتفرج ببلاش / Watch free**: films that play right on the site. These are Blender open movies (CC BY / CC BY-ND) and public-domain cartoons and classics, all streamed from the Internet Archive.
- My List, continue watching, search in Arabic or English, and a region setting.

Vero does not host or stream copyrighted films.

## TMDB key

The catalogue needs a free TMDB API Read Access Token (https://www.themoviedb.org/settings/api). Use either option:

1. Paste it in the site under **الإعدادات / Settings**. It is stored in that browser only.
2. Add it as a repository secret named `TMDB_TOKEN`. The deploy workflow will build it into the site for everyone.

The "Watch free" library works without a key.

## Develop

```bash
npm install
npm run dev            # needs a TMDB key in Settings, or VITE_TMDB_TOKEN in .env.local
VITE_MOCK=1 npm run dev  # offline fixtures for UI work
npm run build
```

Stack: React, TypeScript, Vite, Tailwind CSS, React Router, Framer Motion, Lucide.

This product uses the TMDB API but is not endorsed or certified by TMDB.

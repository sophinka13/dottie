# Dottie MVP

A minimalist, responsive “year in dots” habit tracker built with React, TypeScript and Vite.

## Included in this MVP

- Multiple habits with a horizontal switcher
- Habit creation with emoji, color, unit and four custom intensity levels
- A 12 × 31 yearly grid with generated color shades
- One value per habit and day; saving again overwrites the existing value
- Logging today and editing entries from the last seven days
- Live intensity preview and a matching legend
- Year browsing, responsive desktop/mobile layouts and local persistence
- Basic installable/offline PWA shell

Data is stored in the browser (`localStorage`) in this MVP. Authentication, cloud sync, device limits, advanced stats, notifications and export belong to the next stages.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

The production files are emitted to `dist/` and can be deployed to any static host (Vercel, Netlify, Cloudflare Pages, or similar). Configure the host to serve `index.html` as the SPA fallback.

## Design reference

The generated and approved implementation reference is stored at [`design/mvp-concept.png`](design/mvp-concept.png).

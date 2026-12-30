# Working in this repo

Luke Friestedt's one-page personal site. Astro, no UI framework, deployed to GitHub Pages at
https://aijuicer.github.io/lfriestedt/

## Commands

- `npm install`, then `npm run dev` for a local server
- `npm run build` must pass before you push; it writes to `dist/`
- Pushing to `main` publishes the live site through `.github/workflows/deploy.yml`

## Where things are

- `src/data/site.ts`: all the words and links. Most content requests only touch this file.
- `src/pages/index.astro`: the page, its metadata and structured data
- `src/pages/llms.txt.ts`: plain-text version for AI agents, generated from `site.ts`
- `src/scripts/contours.ts`: the animated contour lines
- `src/styles/global.css`: colors and layout

## Rules

- Never invent facts about Luke. Unknown copy stays in `[brackets]` until Luke supplies it.
- The repo and the site are public. Don't add an email, phone number or address unless Luke asks.
- The site is served from `/lfriestedt/`, so prefix internal URLs with `import.meta.env.BASE_URL`.
- Keep Lighthouse at 100 on mobile and desktop. Avoid third-party scripts and web fonts from other hosts.
- Check layouts from 320px wide upward, and with reduced motion turned on.

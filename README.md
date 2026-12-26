# ashukj.netlify.app

The personal site of **Ashu Kumar Jha**, software engineer: backend systems and
generative AI. Live at **https://ashukj.netlify.app**.

## What is on the page

- **Hero with a WebGL dot field.** A raw WebGL2 fragment shader: a jittered dot
  grid drifting on a noise field, bending away from the pointer and lit by click
  ripples. It starts on the first interaction, pauses off-screen, and falls back
  to a CSS dot grid without WebGL or with reduced motion.
- **Selected work.** A bento grid of FlashCart, CiteWise, ShelfSense and an MCP
  server. Each card opens a case study (accessible dialog, deep link
  `#case/<id>`) with an SVG architecture diagram, measured results, design
  trade-offs and honest limits.
- **Lab: the flash-sale race.** A canvas visualisation of FlashCart's benchmark:
  2,000 buyers against 100 units under a naive read-then-write and a conditional
  `UPDATE`, ending on the measured numbers, with the real SQL beside it.
- **Lab: retrieval results.** CiteWise's nDCG@10 on BEIR SciFact and NFCorpus as
  a zero-based bar chart with a readout and a table view.
- **Experience, skills, earlier work and contact.** Skills show where each one is
  used on the page.
- **Command palette.** Press `⌘K`, `Ctrl+K` or `/` to jump anywhere, open a case
  study, copy the email address, download the résumé or switch theme.

Every number on the site comes from the committed results in the project
repositories ([flashcart](https://github.com/ashukumarjha108/flashcart),
[citewise](https://github.com/ashukumarjha108/citewise),
[shelfsense](https://github.com/ashukumarjha108/shelfsense)). The content lives in
[`src/data/profile.ts`](src/data/profile.ts) and [`src/data/projects.ts`](src/data/projects.ts).

## Stack

Vite 8, React 19, TypeScript 7, Tailwind CSS 4, Motion and Lenis, with Inter
Tight and JetBrains Mono self-hosted. The page is prerendered to static HTML at
build time ([`scripts/prerender.mjs`](scripts/prerender.mjs)) and hydrated in the
browser. The build also writes a Content-Security-Policy whose script hash
matches the inline theme script exactly.

## Quality

Lighthouse 13.9 scores 100 for performance, accessibility, best practices and SEO
on both mobile and desktop, with 0 ms total blocking time
([details](docs/lighthouse.md)). Colour pairs meet WCAG AA contrast in both
themes, and the chart colours pass a colour-blindness check. The site works by
keyboard alone (skip link, visible focus, focus-trapped dialogs, a combobox
palette) and respects `prefers-reduced-motion`.

## Develop

```bash
npm install
npm run dev          # local dev server
npm run build        # type-check, build, prerender
npm run preview      # serve the production build on :4173
npm run images       # re-encode images in assets-src/ to AVIF/WebP
node scripts/make-og.mjs   # re-render public/og.png
```

Requires Node 22.12 or newer.

## Deploy

Netlify builds from this repository using [`netlify.toml`](netlify.toml):
`npm run build` on Node 22, publishing `dist/`, with security headers, long-lived
caching for hashed assets, and redirects from the old résumé file names.

© 2026 Ashu Kumar Jha

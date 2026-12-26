# Lighthouse results

Measured on 2026-12-26 against the production build served by `vite preview`
(gzip on), with Lighthouse 13.9.1 in headless Chrome 159 on an Apple M4 laptop.
The build was made with Node 22.24, the version Netlify uses.

| Run | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS | Speed index |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Mobile (default throttling), run 1 | 100 | 100 | 100 | 100 | 0.8 s | 0.8 s | 0 ms | 0 | 0.9 s |
| Mobile (default throttling), run 2 | 100 | 100 | 100 | 100 | 0.8 s | 0.8 s | 0 ms | 0 | 0.9 s |
| Desktop preset | 100 | 100 | 100 | 100 | 0.2 s | 0.2 s | 0 ms | 0 | 0.3 s |

## What it took

The first measurement scored 72 on mobile performance: 1,950 ms of total
blocking time, almost all of it the WebGL shader compiling and rendering on a
machine with no GPU. Starting the shader on the first pointer, touch, scroll or
key event (with a CSS dot grid until then) and splitting the case-study dialog
and command palette into their own chunks brought blocking time to 0 ms.

## Bundle sizes (gzip -9)

| File | Loaded | gzip |
|---|---|---:|
| `index-*.js` (React, Motion, the page) | on load | 131.2 KB |
| `index-*.css` | on load | 12.6 KB |
| `lenis-*.js` (smooth scrolling) | after hydration | 6.9 KB |
| `CaseStudy-*.js` | when idle, or on first open | 5.0 KB |
| `CommandPalette-*.js` | when idle, or on first open | 2.7 KB |
| `field-*.js` (WebGL hero) | on first interaction | 2.7 KB |

The page is prerendered to static HTML at build time, so text and layout arrive
before any JavaScript runs.

## Reproduce

```bash
npm ci && npm run build && npm run preview
npx lighthouse http://localhost:4173/ --only-categories=performance,accessibility,best-practices,seo
npx lighthouse http://localhost:4173/ --preset=desktop --only-categories=performance,accessibility,best-practices,seo
```

Scores on the live Netlify site can differ a little (network, CDN, brotli instead
of gzip) and vary from run to run.

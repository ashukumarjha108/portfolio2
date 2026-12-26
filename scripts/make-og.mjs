// Render public/og.png (1200x630) with headless Chrome, using the site's own fonts.
// Run with `node scripts/make-og.mjs` after changing the headline or numbers.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const font = (pkg, file) => pathToFileURL(resolve(`node_modules/@fontsource-variable/${pkg}/files/${file}`)).href
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Inter Tight; src: url(${font('inter-tight', 'inter-tight-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; }
@font-face { font-family: JetBrains Mono; src: url(${font('jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 800; }
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; background: #0b0b0c; color: #ecebe6; font-family: Inter Tight; position: relative; overflow: hidden;
  background-image: radial-gradient(#2c2c33 1.2px, transparent 1.8px); background-size: 26px 26px; }
.glow { position: absolute; right: -120px; top: -160px; width: 620px; height: 620px; border-radius: 50%;
  background: radial-gradient(circle, rgba(255,90,31,.20), rgba(255,90,31,0) 65%); }
.wrap { position: absolute; inset: 64px 72px 56px; display: flex; flex-direction: column; }
.eyebrow { font: 500 20px/1 JetBrains Mono; letter-spacing: .08em; text-transform: uppercase; color: #a3a3aa; display: flex; gap: 18px; align-items: center; }
.eyebrow b { color: #ecebe6; font-weight: 600; }
.dot { width: 10px; height: 10px; border-radius: 50%; background: #ff5a1f; }
h1 { margin-top: 34px; font-weight: 650; font-size: 92px; line-height: .95; letter-spacing: -0.045em; max-width: 960px; }
h1 span { color: #ff5a1f; }
.row { margin-top: auto; display: grid; grid-template-columns: repeat(3, 1fr); border: 1px solid #26262b; border-radius: 18px; overflow: hidden; }
.row div { padding: 18px 22px; border-right: 1px solid #26262b; display: flex; align-items: baseline; gap: 12px; background: rgba(11,11,12,.85); }
.row div:last-child { border-right: 0; }
.row b { font-size: 34px; font-weight: 650; letter-spacing: -0.03em; }
.row span { font-size: 18px; color: #a3a3aa; }
.url { position: absolute; right: 72px; top: 64px; font: 500 20px/1 JetBrains Mono; color: #ff5a1f; }
</style></head><body><div class="glow"></div><div class="url">ashukj.netlify.app</div><div class="wrap">
<div class="eyebrow"><b>Ashu Kumar Jha</b><span class="dot"></span>Software engineer</div>
<h1>Backend systems and AI that hold up <span>under load.</span></h1>
<div class="row"><div><b>0</b><span>units oversold, 2,000 buyers</span></div><div><b>0.745</b><span>nDCG@10, BEIR SciFact</span></div><div><b>+20%</b><span>NDCG@10 vs best model</span></div></div>
</div></body></html>`

const dir = mkdtempSync(join(tmpdir(), 'og-'))
const page = join(dir, 'og.html')
writeFileSync(page, html)
execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', `--user-data-dir=${join(dir, 'profile')}`,
  '--window-size=1200,630', '--virtual-time-budget=3000', `--screenshot=${resolve('public/og.png')}`, pathToFileURL(page).href], { stdio: 'ignore' })
rmSync(dir, { recursive: true, force: true })
console.log('wrote public/og.png')

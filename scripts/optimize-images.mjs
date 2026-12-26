// Build the optimised images and favicons committed to the repo.
// Run with `npm run images` after changing anything in assets-src/.
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

const out = 'src/assets/img'
await mkdir(out, { recursive: true })

const portrait = sharp('assets-src/ashu.jpg').extract({ left: 1419, top: 600, width: 1700, height: 2125 })
for (const w of [480, 800]) {
  await portrait.clone().resize(w).avif({ quality: 52, effort: 6 }).toFile(`${out}/ashu-${w}.avif`)
  await portrait.clone().resize(w).webp({ quality: 74 }).toFile(`${out}/ashu-${w}.webp`)
}
await portrait.clone().resize(800).jpeg({ quality: 76, mozjpeg: true }).toFile(`${out}/ashu-800.jpg`)

const shots = [
  ['shop', 960],
  ['django', 960],
  ['weather', 420],
]
for (const [name, w] of shots) {
  const img = sharp(`assets-src/${name}.png`).resize(w)
  await img.clone().avif({ quality: 55, effort: 6 }).toFile(`${out}/${name}.avif`)
  await img.clone().webp({ quality: 78 }).toFile(`${out}/${name}.webp`)
}

await sharp('public/favicon.svg', { density: 384 }).resize(32).png().toFile('public/favicon-32.png')
await sharp('public/favicon.svg', { density: 384 }).resize(180).flatten({ background: '#0b0b0c' }).png().toFile('public/apple-touch-icon.png')
console.log('images written')

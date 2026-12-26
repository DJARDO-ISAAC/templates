// Draws one 1200x630 share image per page into assets/og/<page>.jpg, from _build/pages.json (written by gen.mjs):
// the page's hero photo with the page title over it, or the brand panel when the page has no photo.
// Run after gen.mjs whenever page titles or hero photos change:
//   SHARP=/path/to/node_modules/sharp node templates/bank-5/_build/og.mjs
import { mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const T = join(dirname(fileURLToPath(import.meta.url)), '..')
const sharp = (await import(process.env.SHARP ? pathToFileURL(join(process.env.SHARP, 'dist/index.mjs')).href : 'sharp')).default
const pages = JSON.parse(readFileSync(join(T, '_build/pages.json'), 'utf8'))
const OUT = join(T, 'assets/og')
rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })
const W = 1200, H = 630
const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Break the title into lines of about `max` characters
const lines = (t, max) => { const out = []; let cur = ''; for (const w of t.split(/\s+/)) { if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w } else cur = (cur + ' ' + w).trim() } if (cur) out.push(cur); return out }
const logo = readFileSync(join(T, 'assets/images/logo.svg'))

for (const p of pages) {
  const title = p.title.replace(/…$/, '')
  const big = title.length > 42 ? 54 : 66
  const ls = lines(title, big > 60 ? 24 : 30).slice(0, 4)
  const y0 = H - 92 - (ls.length - 1) * big * 1.08
  const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#021610" stop-opacity="${p.img ? .15 : 0}"/><stop offset=".55" stop-color="#021610" stop-opacity="${p.img ? .55 : 0}"/><stop offset="1" stop-color="#021610" stop-opacity="${p.img ? .92 : 0}"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <rect x="64" y="56" width="420" height="92" rx="46" fill="#ffffff"/>
  <text x="168" y="98" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="24" font-weight="800" fill="#0a7a3f" letter-spacing="1">MANYA KROBO</text>
  <text x="168" y="126" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="24" font-weight="800" fill="#0a7a3f" letter-spacing="1">COMMUNITY BANK</text>
  ${ls.map((l, i) => `<text x="64" y="${Math.round(y0 + i * big * 1.08)}" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="${big}" font-weight="700" fill="#ffffff" letter-spacing="-1">${x(l)}</text>`).join('')}
  <rect x="64" y="${H - 52}" width="120" height="6" rx="3" fill="#f5c542"/>
</svg>`)
  const bg = p.img
    ? sharp(join(T, 'assets/images', p.img)).resize(W, H, { fit: 'cover', position: 'attention' })
    : sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><radialGradient id="r" cx=".85" cy=".1" r="1"><stop offset="0" stop-color="#119a52"/><stop offset=".55" stop-color="#04231a"/><stop offset="1" stop-color="#021610"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#r)"/><g fill="none" stroke="#3fe08e" stroke-opacity=".18">${Array.from({ length: 9 }, (_, k) => `<circle cx="1040" cy="150" r="${60 + k * 46}"/>`).join('')}</g></svg>`))
  const mark = await sharp(logo).resize(80, 81).png().toBuffer()
  await bg.composite([{ input: overlay }, { input: mark, left: 76, top: 62 }]).jpeg({ quality: 72, mozjpeg: true }).toFile(join(OUT, `${p.file}.jpg`))
}
console.log(`og: ${readdirSync(OUT).length} share images`)

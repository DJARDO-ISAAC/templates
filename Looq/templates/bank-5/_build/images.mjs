// Writes WebP copies of every photo at several widths, plus _build/images.json, which img() in lib.mjs reads
// to build srcset. Run it after adding or replacing a photo, then run gen.mjs:
//   SHARP=/path/to/node_modules/sharp node templates/bank-5/_build/images.mjs
// sharp is only needed on the machine that prepares the photos. The site build itself never runs this.
import { readdirSync, statSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const T = join(dirname(fileURLToPath(import.meta.url)), '..')

const sharp = (await import(process.env.SHARP ? pathToFileURL(join(process.env.SHARP, 'dist/index.mjs')).href : 'sharp')).default
const ROOT = join(T, 'assets/images')
const WIDTHS = [400, 640, 800, 1200]
const SKIP = /^(favicon|logo|manya-krobo-rural-bank-logo|share)\b|^og\//

const files = []
const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(jpe?g|png)$/i.test(e.name)) files.push(p) } }
walk(ROOT)

const manifest = {}
let made = 0
for (const f of files) {
  const rel = relative(ROOT, f)
  if (SKIP.test(rel)) continue
  const { width, height } = await sharp(f).metadata()
  const widths = [...new Set([...WIDTHS.filter((w) => w < width * 0.9), Math.min(width, 1600)])]
  for (const w of widths) {
    const out = f.replace(/\.(jpe?g|png)$/i, `-${w}.webp`)
    if (existsSync(out) && statSync(out).mtimeMs > statSync(f).mtimeMs) continue
    await sharp(f).resize({ width: w }).webp({ quality: 70, effort: 5 }).toFile(out)
    made++
  }
  manifest[rel] = [width, height, widths]
}
writeFileSync(join(T, '_build/images.json'), JSON.stringify(manifest))
console.log(`images: ${Object.keys(manifest).length} photos, ${made} WebP files written`)

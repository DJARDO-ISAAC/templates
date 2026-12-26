// Lighthouse mobile + desktop for every page, one at a time. usage: node lh-all.mjs BASE DIST OUTDIR [--only a,b] [--full]
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
const [BASE, DIST, OUTDIR] = process.argv.slice(2)
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null }
const ONLY = arg('--only')?.split(','), FULL = process.argv.includes('--full'), PRESETS = (arg('--presets') || 'mobile,desktop').split(',')
mkdirSync(OUTDIR, { recursive: true })
const pages = readdirSync(DIST).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5)).filter((p) => !ONLY || ONLY.includes(p)).sort()
const sumFile = join(OUTDIR, 'summary.json')
const summary = existsSync(sumFile) ? JSON.parse(readFileSync(sumFile, 'utf8')) : {}
const env = { ...process.env, CHROME_PATH: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }
for (const p of pages) for (const preset of PRESETS) {
  const out = join(OUTDIR, `${p}-${preset}`)
  const args = ['lighthouse', BASE + (p === 'index' ? '' : p), '--quiet', '--chrome-flags=--headless=new', '--output=json', ...(FULL ? ['--output=html'] : []), `--output-path=${out}`, '--only-categories=performance,accessibility,best-practices,seo', ...(preset === 'desktop' ? ['--preset=desktop'] : [])]
  let d
  for (let attempt = 0; attempt < 2 && !d; attempt++) {
    try { execFileSync('npx', args, { env, stdio: 'ignore', timeout: 180000 }) ; d = JSON.parse(readFileSync(FULL ? out + '.report.json' : out, 'utf8')) } catch (e) { }
  }
  if (!d) { summary[`${p}|${preset}`] = { error: true }; continue }
  const a = d.audits, g = (k) => a[k]?.numericValue
  const fails = (cat) => d.categories[cat].auditRefs.filter((r) => r.weight > 0 && a[r.id].score !== null && a[r.id].score < 1).map((r) => r.id)
  summary[`${p}|${preset}`] = { perf: Math.round(d.categories.performance.score * 100), a11y: Math.round(d.categories.accessibility.score * 100), bp: Math.round(d.categories['best-practices'].score * 100), seo: Math.round(d.categories.seo.score * 100), lcp: Math.round(g('largest-contentful-paint')), fcp: Math.round(g('first-contentful-paint')), si: Math.round(g('speed-index')), tbt: Math.round(g('total-blocking-time')), cls: +g('cumulative-layout-shift').toFixed(3), kb: Math.round(g('total-byte-weight') / 1024), a11yFails: fails('accessibility'), seoFails: fails('seo'), bpFails: fails('best-practices'), lcpEl: a['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.nodeLabel?.slice(0, 50), renderBlocking: a['render-blocking-insight']?.details?.items?.length ?? a['render-blocking-resources']?.details?.items?.length ?? 0 }
  if (!FULL) { try { execFileSync('rm', ['-f', out]) } catch {} }
  writeFileSync(sumFile, JSON.stringify(summary, null, 1))
  process.stdout.write(`${p}|${preset} ${summary[`${p}|${preset}`].perf}\n`)
}

// Build step for bank-5, run by the Looq build after the pages are copied to dist/bank-5 (see scripts/lib.mjs).
// Node built-ins only, so it runs on the hosting build machine with nothing extra installed.
//  1. Inlines the compiled CSS into every page, so no stylesheet blocks the first paint.
//  2. Writes robots.txt and sitemap.xml for the template, from _build/pages.json.
//  3. Writes 404.html (a copy of error-404.html) for hosts that serve a 404 page.
//  4. Writes the security headers for /bank-5/* into dist/_headers, inside a marked block that only this file edits.
//  5. Writes dist/robots.txt and dist/sitemap.xml only if no other template has written them.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const MARK = 'bank-5'
const BEGIN = `# >>> ${MARK} (written by templates/${MARK}/prerender.mjs)`
const END = `# <<< ${MARK}`

export default async function run({ src, out }) {
  const pages = JSON.parse(readFileSync(join(src, '_build/pages.json'), 'utf8'))
  const site = readFileSync(join(src, '_build/bank.mjs'), 'utf8').match(/SITE_URL = '([^']+)'/)[1]
  const base = new URL(site).pathname // "/bank-5/"
  const dev = /dev\.mjs$/.test(process.argv[1] || '')

  // 1. Inline CSS. Skipped in `npm run dev`, where Tailwind keeps rewriting css/styles.css after this runs.
  const cssFile = join(out, 'css/styles.css')
  if (!dev && existsSync(cssFile)) {
    const css = readFileSync(cssFile, 'utf8').replace(/url\((["']?)\.\.\/assets\//g, 'url($1./assets/').replace(/<\/style/gi, '<\\/style')
    for (const f of readdirSync(out).filter((f) => f.endsWith('.html'))) {
      const p = join(out, f)
      const html = readFileSync(p, 'utf8')
      if (html.includes('<link rel="stylesheet" href="./css/styles.css">')) writeFileSync(p, html.replace('<link rel="stylesheet" href="./css/styles.css">', () => `<style>${css}</style>`))
    }
  }

  // 2. robots.txt and sitemap.xml
  const listed = pages.filter((p) => p.index)
  const today = new Date().toISOString().slice(0, 10)
  writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map((p) => `  <url><loc>${site}${p.file === 'index' ? '' : p.file}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`)
  writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: ${base}\n\nSitemap: ${site}sitemap.xml\n`)

  // 3. 404.html: relative links resolve from the template folder, wherever the missing URL was
  const notFound = join(out, 'error-404.html')
  if (existsSync(notFound)) writeFileSync(join(out, '404.html'), readFileSync(notFound, 'utf8').replace('<head>', `<head>\n  <base href="${base}">`))

  // 4. Security headers for this template (Cloudflare Workers static assets read dist/_headers)
  const dist = join(out, '..')
  const block = `${BEGIN}
${base}*
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; media-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
  Referrer-Policy: strict-origin-when-cross-origin
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Cross-Origin-Opener-Policy: same-origin
  Permissions-Policy: accelerometer=(), autoplay=(), bluetooth=(), browsing-topics=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), hid=(), magnetometer=(), microphone=(), midi=(), payment=(), serial=(), usb=(), xr-spatial-tracking=()
${base}assets/*
  Cache-Control: public, max-age=604800
${END}`
  const hf = join(dist, '_headers')
  const prev = existsSync(hf) ? readFileSync(hf, 'utf8') : ''
  const cleaned = prev.replace(new RegExp(`${BEGIN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${END}\\n?`), '').trim()
  writeFileSync(hf, (cleaned ? cleaned + '\n\n' : '') + block + '\n')

  // 5. Root robots.txt and sitemap.xml, only when nobody else owns them (they carry this template's mark)
  const origin = new URL(site).origin
  const own = (f) => !existsSync(f) || readFileSync(f, 'utf8').includes(`(${MARK})`)
  const rootRobots = join(dist, 'robots.txt'), rootMap = join(dist, 'sitemap.xml')
  if (own(rootRobots)) writeFileSync(rootRobots, `# Written by templates/${MARK}/prerender.mjs (${MARK})\nUser-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`)
  if (own(rootMap)) writeFileSync(rootMap, `<?xml version="1.0" encoding="UTF-8"?>
<!-- Written by templates/${MARK}/prerender.mjs (${MARK}) -->
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${site}sitemap.xml</loc><lastmod>${today}</lastmod></sitemap>
</sitemapindex>
`)
}

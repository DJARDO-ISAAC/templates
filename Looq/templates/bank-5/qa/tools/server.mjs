// QA static server for Looq/dist, close to Cloudflare Workers static assets:
// clean URLs (auto-trailing-slash), gzip/brotli, _headers from the dist root, plain 404.
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize, sep } from 'node:path'
import zlib from 'node:zlib'

const DIST = process.argv[2]
const PORT = Number(process.argv[3] || 8765)
const BR = new Map() // compressed once per file version, as a CDN would
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.ico': 'image/x-icon' }
const COMPRESS = /^(text\/|application\/(json|xml)|image\/svg)/

function headerRules() {
  const f = join(DIST, '_headers')
  if (!existsSync(f)) return []
  const rules = []
  let cur = null
  for (const line of readFileSync(f, 'utf8').split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue
    if (!/^\s/.test(line)) { cur = { pat: line.trim(), h: [] }; rules.push(cur); continue }
    const i = line.indexOf(':'); if (cur && i > 0) cur.h.push([line.slice(0, i).trim(), line.slice(i + 1).trim()])
  }
  return rules.map((r) => ({ re: new RegExp('^' + r.pat.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$'), h: r.h }))
}

createServer((req, res) => {
  const u = new URL(req.url, 'http://localhost')
  const pathname = decodeURIComponent(u.pathname)
  const extra = {}
  for (const r of headerRules()) if (r.re.test(pathname)) for (const [k, v] of r.h) extra[k] = v
  let file = normalize(join(DIST, pathname))
  if (file !== DIST && !file.startsWith(DIST + sep)) return res.writeHead(403).end()
  if (pathname.endsWith('.html') && existsSync(file)) {
    const clean = pathname.endsWith('/index.html') ? pathname.slice(0, -10) : pathname.slice(0, -5)
    return res.writeHead(307, { Location: clean + u.search }).end()
  }
  if (!extname(file) && !existsSync(file) && existsSync(file + '.html')) file += '.html'
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!pathname.endsWith('/')) return res.writeHead(307, { Location: pathname + '/' + u.search }).end()
    file = join(file, 'index.html')
  }
  if (!existsSync(file)) {
    // Cloudflare "404-page" handling: nearest 404.html up the tree, if the template ships one
    let dir = pathname.split('/').slice(0, -1)
    while (dir.length) { const c = join(DIST, ...dir, '404.html'); if (existsSync(c)) { res.writeHead(404, { 'Content-Type': TYPES['.html'], ...extra }); return res.end(readFileSync(c)) } dir.pop() }
    return res.writeHead(404, extra).end('Not found')
  }
  const type = TYPES[extname(file)] || 'application/octet-stream'
  let body = readFileSync(file)
  const h = { 'Content-Type': type, 'Cache-Control': 'no-store', ...extra }
  const ae = req.headers['accept-encoding'] || ''
  if (COMPRESS.test(type)) {
    if (/\bbr\b/.test(ae)) { const k = file + statSync(file).mtimeMs; body = BR.get(k) || BR.set(k, zlib.brotliCompressSync(body)).get(k); h['Content-Encoding'] = 'br' }
    else if (/gzip/.test(ae)) { body = zlib.gzipSync(body); h['Content-Encoding'] = 'gzip' }
    h['Vary'] = 'Accept-Encoding'
  }
  h['Content-Length'] = body.length
  res.writeHead(200, h)
  res.end(req.method === 'HEAD' ? undefined : body)
}).listen(PORT, () => console.log(`QA server: http://localhost:${PORT}/  (dist: ${DIST})`))

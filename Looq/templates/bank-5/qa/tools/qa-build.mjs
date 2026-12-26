// Same steps as Looq's `npm run build bank-5` (scripts/build.mjs + lib.mjs), into a private folder, so the
// user's own `npm run dev` watcher on dist/ cannot interfere with the tests.
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
const LOOQ = '/Users/d-ike/Documents/dev/LOOQS /Looq'
const src = join(LOOQ, 'templates/bank-5'), DIST = process.argv[2], out = join(DIST, 'bank-5')
rmSync(DIST, { recursive: true, force: true }); mkdirSync(join(out, 'js'), { recursive: true })
const r = spawnSync(join(LOOQ, 'node_modules/.bin/tailwindcss'), ['-i', join(src, 'theme.css'), '-o', join(out, 'css/styles.css'), '--cwd', src, '--minify'], { stdio: 'inherit' })
if (r.status) process.exit(1)
const copyHtml = (dir) => { for (const e of readdirSync(dir, { withFileTypes: true })) { const f = join(dir, e.name); if (e.isDirectory()) { if (e.name !== 'qa') copyHtml(f) } else if (e.name.endsWith('.html')) { const o = join(out, f.slice(src.length + 1)); mkdirSync(join(o, '..'), { recursive: true }); cpSync(f, o) } } }
copyHtml(src)
cpSync(join(src, 'main.js'), join(out, 'js/main.js'))
cpSync(join(src, 'assets'), join(out, 'assets'), { recursive: true, filter: (p) => !p.endsWith('.gitkeep') })
const { default: run } = await import(pathToFileURL(join(src, 'prerender.mjs')).href + '?v=' + Date.now())
await run({ src, out })
console.log('built', out)

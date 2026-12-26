// Bank-5 QA checks that Lighthouse does not cover, for every page.
// usage: node checks.mjs BASE_URL DIST_DIR OUT_JSON [--screens DIR] [--only page1,page2]
import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const [BASE, DIST, OUT] = process.argv.slice(2)
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null }
const SCREENS = arg('--screens')
const ONLY = arg('--only')?.split(',')
const CONC = Number(arg('--conc') || 4)
const pages = readdirSync(DIST).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5)).filter((p) => !ONLY || ONLY.includes(p)).sort()
const urlOf = (p) => BASE + (p === 'index' ? '' : p)
const GENERIC = /^(learn more|click here|read more|more|here|details|find out more|see more|continue|go)$/i

// ---------- raw HTML (no JavaScript) ----------
function rawChecks(p) {
  const h = readFileSync(join(DIST, p + '.html'), 'utf8')
  const m = (re) => (h.match(re) || [])[1]
  const metaC = (attr, name) => m(new RegExp(`<meta[^>]*${attr}="${name}"[^>]*content="([^"]*)"`, 'i')) ?? m(new RegExp(`<meta[^>]*content="([^"]*)"[^>]*${attr}="${name}"`, 'i'))
  const dec = (s) => s == null ? s : s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&#39;/g, "'")
  const ld = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((x) => { try { return JSON.parse(x[1]) } catch (e) { return { __error: e.message } } })
  const types = []
  const walk = (o) => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(walk); if (o['@type']) types.push(...[].concat(o['@type'])); if (o['@graph']) walk(o['@graph']); for (const v of Object.values(o)) if (v && typeof v === 'object') walk(v) }
  ld.forEach(walk)
  const mainHtml = m(/<main\b[^>]*>([\s\S]*)<\/main>/i) || ''
  const text = mainHtml.replace(/<(script|style|template|noscript)[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ')
  const imgs = [...h.matchAll(/<img\b[^>]*>/gi)].map((x) => x[0])
  const pictures = [...h.matchAll(/<picture\b[\s\S]*?<\/picture>/gi)].map((x) => x[0])
  const raster = imgs.filter((i) => /src="[^"]*\.(jpe?g|png|webp|avif)"/i.test(i) && !/favicon/.test(i))
  const inPicture = (i) => pictures.some((pc) => pc.includes(i))
  const modern = (i) => /\.(webp|avif)"/i.test(i) || (inPicture(i) && /type="image\/(webp|avif)"/.test(pictures.find((pc) => pc.includes(i))))
  const hasSrcset = (i) => /srcset=/.test(i) || (inPicture(i) && /srcset=/.test(pictures.find((pc) => pc.includes(i))))
  const scripts = [...h.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  const exec = scripts.filter((s) => !/type="application\/ld\+json"/.test(s[1]))
  const links = [...h.matchAll(/<a\b[^>]*\shref="([^"]*)"/gi)].map((x) => dec(x[1]))
  return {
    title: dec(m(/<title>([^<]*)<\/title>/i)), description: dec(metaC('name', 'description')), keywords: /<meta[^>]*name="keywords"/i.test(h),
    canonical: m(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"/i) || null,
    og: { title: metaC('property', 'og:title'), description: metaC('property', 'og:description'), image: metaC('property', 'og:image'), url: metaC('property', 'og:url'), w: metaC('property', 'og:image:width'), h: metaC('property', 'og:image:height') },
    twitter: metaC('name', 'twitter:card'), lang: m(/<html[^>]*lang="([^"]*)"/i), notranslate: /notranslate|translate="no"/i.test(h),
    ld: { blocks: ld.length, errors: ld.filter((x) => x.__error).length, types: [...new Set(types)] },
    h1: (h.match(/<h1\b/gi) || []).length, mainWords: text.split(/\s+/).filter(Boolean).length, mainCount: (h.match(/<main\b/gi) || []).length,
    imgs: { total: raster.length, modern: raster.filter(modern).length, srcset: raster.filter(hasSrcset).length, noDims: imgs.filter((i) => /\ssrc=/.test(i) && (!/width=/.test(i) || !/height=/.test(i))).length, lazy: imgs.filter((i) => /loading="lazy"/.test(i)).length, high: imgs.filter((i) => /fetchpriority="high"/.test(i)).map((i) => (i.match(/src="([^"]*)"/) || [])[1]), noAlt: imgs.filter((i) => !/\salt=/.test(i)).length },
    scripts: { exec: exec.length, inline: exec.filter((s) => !/\ssrc=/.test(s[1])).length, noDefer: exec.filter((s) => /\ssrc=/.test(s[1]) && !/\s(defer|async)\b/.test(s[1]) && !/type="module"/.test(s[1])).length },
    css: { linked: [...h.matchAll(/<link[^>]*rel="stylesheet"[^>]*>/gi)].filter((x) => !/media="print"/.test(x[0]) && !/onload=/.test(x[0])).length, inlineStyle: (h.match(/<style\b/gi) || []).length },
    fontsPreloaded: [...h.matchAll(/<link[^>]*rel="preload"[^>]*as="font"[^>]*href="([^"]*)"|<link[^>]*rel="preload"[^>]*href="([^"]*)"[^>]*as="font"/gi)].map((x) => x[1] || x[2]),
    links, oldName: (h.match(/Manya Krobo Rural Bank/g) || []).length, placeholderPhone: /\+?233\s?30\s?000\s?0000|233300000000/.test(h),
    ctaLabels: [...h.matchAll(/<a\b[^>]*href="open-account[^"]*"[^>]*>([\s\S]*?)<\/a>/gi)].map((x) => x[1].replace(/<[^>]+>/g, '').trim()).filter(Boolean),
  }
}

// ---------- in the browser ----------
const inPage = () => {
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !el.closest('[hidden],[inert],dialog:not([open])') && +s.opacity !== 0 }
  const name = (el) => (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim()
  const out = {}
  // landmarks
  out.landmarks = { main: document.querySelectorAll('main').length, header: document.querySelectorAll('body > header, body > * > header').length || document.querySelectorAll('header').length, nav: document.querySelectorAll('nav').length, footer: document.querySelectorAll('footer').length }
  // headings in document order, visible or not (a hidden heading can still be reached)
  const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter((h) => !h.closest('template'))
  out.h1 = hs.filter((h) => h.tagName === 'H1').length
  const skips = []; let prev = 0
  for (const h of hs) { const l = +h.tagName[1]; if (prev && l > prev + 1) skips.push(`${'h' + prev}->${h.tagName.toLowerCase()} "${name(h).slice(0, 40)}"`); prev = l }
  out.headingSkips = skips
  // generic link text
  out.genericLinks = [...document.querySelectorAll('a[href]')].filter((a) => GENERIC_RE.test(name(a))).map((a) => name(a) + ' -> ' + a.getAttribute('href'))
  // alt that repeats the caption beside it
  out.altRepeatsCaption = [...document.querySelectorAll('figure img, a img, .card img')].filter((img) => { const alt = (img.getAttribute('alt') || '').trim().toLowerCase(); if (!alt) return false; const cap = img.closest('figure')?.querySelector('figcaption'); return cap && cap.textContent.trim().toLowerCase() === alt }).length
  out.altGeneric = [...document.querySelectorAll('img')].filter((i) => /^(image|photo|picture|img|logo)$|\.(jpe?g|png|webp)$/i.test((i.getAttribute('alt') || '').trim())).map((i) => i.getAttribute('alt'))
  // forms
  const fields = [...document.querySelectorAll('input, select, textarea')].filter((i) => i.type !== 'hidden' && !i.closest('.hp'))
  out.smallInputs = fields.filter((i) => vis(i) && ['text', 'tel', 'email', 'search', 'number', 'select-one', 'textarea', 'date', 'url', 'password'].includes(i.type) && parseFloat(getComputedStyle(i).fontSize) < 16).map((i) => i.name || i.id || i.type)
  out.unlabelled = fields.filter((i) => !(i.labels && i.labels.length) && !i.getAttribute('aria-label') && !i.getAttribute('aria-labelledby')).map((i) => i.name || i.id || i.type)
  out.autocompleteMissing = fields.filter((i) => (/^(name|first|last|full.?name)$/i.test(i.name) && !i.autocomplete) || (i.type === 'email' && i.autocomplete !== 'email') || (i.type === 'tel' && i.autocomplete !== 'tel')).map((i) => i.name)
  out.inputmodeMissing = fields.filter((i) => (i.type === 'tel' && i.inputMode !== 'tel') || (/^(amount|months)$/.test(i.name) && !i.inputMode)).map((i) => i.name)
  out.forms = [...document.querySelectorAll('form[data-form]')].map((f) => ({ id: f.id, fields: [...f.elements].filter((e) => /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && e.type !== 'hidden' && e.type !== 'checkbox' && e.type !== 'radio' && !e.closest('.hp')).length + new Set([...f.elements].filter((e) => e.type === 'radio' || (e.type === 'checkbox' && e.name !== 'consent')).map((e) => e.name)).size, consent: !!f.querySelector('input[type=checkbox][name=consent]'), thanks: !!document.querySelector(`[data-form-ok="${f.id}"]`) }))
  out.autoplay = document.querySelectorAll('video[autoplay], audio[autoplay]').length
  out.notranslate = !!document.querySelector('.notranslate,[translate="no"]')
  out.lang = document.documentElement.lang
  // body text size: text-bearing paragraphs, list items and cells in <main>
  const textEls = [...document.querySelectorAll('main p, main li, main dd, main td, main th, footer p, footer li')].filter((el) => vis(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 2))
  out.smallText = textEls.filter((el) => el.textContent.trim().replace(/\s+/g, ' ').length >= 40 && parseFloat(getComputedStyle(el).fontSize) < 16).map((el) => `${parseFloat(getComputedStyle(el).fontSize).toFixed(1)}px ${el.tagName.toLowerCase()}.${(el.className || '').toString().split(' ')[0]} "${el.textContent.trim().slice(0, 30)}"`)
  out.textEls = textEls.length
  out.bodyFont = parseFloat(getComputedStyle(document.body).fontSize)
  // tables scroll inside their own box
  out.tablesUnwrapped = [...document.querySelectorAll('main table')].filter((t) => { let p = t.parentElement; while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll') return false; p = p.parentElement } return true }).length
  // data attributes on CTAs for analytics
  out.ctaTracked = [...document.querySelectorAll('a.btn, button.btn, .action-bar a, a[href^="tel:"], a[href*="wa.me"]')].filter(vis).reduce((a, el) => { a.total++; if (el.hasAttribute('data-track')) a.tracked++; return a }, { total: 0, tracked: 0 })
  out.waLinks = [...document.querySelectorAll('a[href*="wa.me"]')].map((a) => a.getAttribute('href')).filter((h, i, s) => s.indexOf(h) === i)
  out.telLinks = [...document.querySelectorAll('a[href^="tel:"]')].map((a) => a.getAttribute('href')).filter((h, i, s) => s.indexOf(h) === i)
  return out
}
const GENERIC_SRC = GENERIC.source

// tap targets: ≥44×44 and 8px apart, for controls that are not inline links inside running text
const tapCheck = () => {
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && !el.closest('[hidden],[inert],dialog:not([open]),[aria-hidden="true"]') && +s.opacity > 0.05 }
  const inlineInText = (el) => { if (getComputedStyle(el).display !== 'inline') return false; const p = el.parentElement; if (!p) return false; const txt = [...p.childNodes].filter((n) => n !== el).map((n) => n.textContent).join('').trim(); return txt.length > 0 }
  const els = [...document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=tab], [tabindex="0"]')].filter((el) => vis(el) && !el.closest('.hp') && !el.classList.contains('skip') && !inlineInText(el))
  const fixedEl = (el) => { for (let p = el; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') return true; return false }
  const rectOf = (el) => { if (el.classList.contains('stretched')) { let p = el.parentElement; while (p && getComputedStyle(p).position === 'static') p = p.parentElement; if (p) return p.getBoundingClientRect() } if (/^(INPUT)$/.test(el.tagName) && /checkbox|radio/.test(el.type)) { const l = el.closest('label'); if (l) return l.getBoundingClientRect() } if (el.tagName === 'INPUT' && el.type === 'range') { const r = el.getBoundingClientRect(); return r } return el.getBoundingClientRect() }
  const desc = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.split(' ').filter(Boolean).slice(0, 2).join('.') : ''} "${(el.getAttribute('aria-label') || el.textContent || el.name || '').replace(/\s+/g, ' ').trim().slice(0, 28)}"`
  const rs = els.map((el) => ({ el, r: rectOf(el), fixed: fixedEl(el) }))
  const small = rs.filter(({ el, r }) => (r.width < 43.5 || r.height < 43.5) && !(el.type === 'range' && r.width >= 44)).map(({ el, r }) => `${Math.round(r.width)}x${Math.round(r.height)} ${desc(el)}`)
  const close = []
  for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
    const a = rs[i], b = rs[j]
    if (a.el.contains(b.el) || b.el.contains(a.el)) continue
    if (a.fixed !== b.fixed) continue
    if (a.el.classList.contains('stretched') || b.el.classList.contains('stretched')) { const s = a.el.classList.contains('stretched') ? a : b, o = s === a ? b : a; const card = s.r; if (o.r.left >= card.left && o.r.right <= card.right && o.r.top >= card.top && o.r.bottom <= card.bottom) continue }
    if (a.el.closest('label') && a.el.closest('label') === b.el.closest('label')) continue
    const dx = Math.max(0, Math.max(a.r.left, b.r.left) - Math.min(a.r.right, b.r.right)), dy = Math.max(0, Math.max(a.r.top, b.r.top) - Math.min(a.r.bottom, b.r.bottom))
    const gap = Math.max(dx, dy)
    if (gap < 7.5 && !(a.r.left === b.r.left && a.r.top === b.r.top)) close.push(`${gap.toFixed(0)}px ${desc(a.el)} / ${desc(b.el)}`)
  }
  return { count: rs.length, small, close }
}

async function checkPage(browser, p) {
  const res = { page: p, raw: rawChecks(p) }
  const errors = []
  // 375 px: axe, page checks, tap targets, keyboard
  for (const width of [375, 1280]) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 800 ? 812 : 800 }, isMobile: width < 800, hasTouch: width < 800 })
    const page = await ctx.newPage()
    page.on('pageerror', (e) => errors.push(`${width}: ${e.message}`))
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${width} console: ${m.text().slice(0, 140)}`) })
    await page.goto(urlOf(p), { waitUntil: 'load' })
    // scroll through so every reveal animation has played
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)) } scrollTo(0, 0) })
    await page.waitForTimeout(1200)
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
    res['axe' + width] = axe.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, sample: v.nodes.slice(0, 3).map((n) => n.target.join(' ') + ' :: ' + (n.failureSummary || '').split('\n').slice(1, 2).join('').trim().slice(0, 160)) }))
    if (width === 375) {
      res.dom = await page.evaluate(`(() => { const GENERIC_RE = new RegExp(${JSON.stringify(GENERIC_SRC)}, 'i'); return (${inPage.toString()})() })()`)
      await page.addStyleTag({ content: '[data-reveal],[data-reveal] *{transform:none!important;transition:none!important;animation:none!important;opacity:1!important}' }); await page.waitForTimeout(50)
      res.tap = await page.evaluate(tapCheck)
      // skip link first, and visible when focused
      await page.keyboard.press('Tab')
      res.skip = await page.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); return { first: a.classList.contains('skip'), visible: r.width > 1 && r.height > 1 && r.top >= -1 && getComputedStyle(a).clip !== 'rect(0px, 0px, 0px, 0px)' } })
      // focus indicator on the first 40 tab stops
      const noFocus = []
      for (let k = 0; k < 40; k++) {
        await page.keyboard.press('Tab')
        const f = await page.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null; const s = getComputedStyle(a); const ring = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none'); return ring ? null : `${a.tagName.toLowerCase()} "${(a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 30)}"` })
        if (f) noFocus.push(f)
      }
      res.noFocusRing = [...new Set(noFocus)]
      // sticky bar never covers the end of the page
      res.actionBar = await page.evaluate(async () => {
        const bar = document.querySelector('[data-action-bar]'); if (!bar || getComputedStyle(bar).display === 'none') return { present: false }
        document.documentElement.style.scrollBehavior = 'auto'; for (let i = 0; i < 3; i++) { scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 400)) }
        const b = bar.getBoundingClientRect(); const last = [...document.querySelectorAll('footer a, footer p')].filter((e) => e.getBoundingClientRect().height > 0).pop()
        const l = last.getBoundingClientRect()
        const cs = [...document.styleSheets].flatMap((s) => { try { return [...s.cssRules].map((r) => r.cssText) } catch { return [] } }).join('\n')
        return { present: true, barTop: Math.round(b.top), lastBottom: Math.round(l.bottom), covers: l.bottom > b.top + 1 && !bar.classList.contains('is-hidden'), safeArea: /safe-area-inset-bottom/.test(cs) }
      })
    }
    await ctx.close()
  }
  // sideways scroll at every width
  res.hscroll = {}
  const ctx = await browser.newContext({ viewport: { width: 320, height: 800 } })
  const page = await ctx.newPage()
  await page.goto(urlOf(p), { waitUntil: 'load' })
  for (const w of [320, 360, 390, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width: w, height: 800 }); await page.waitForTimeout(120)
    const o = await page.evaluate(() => { const d = document.documentElement; const wide = [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > d.clientWidth + 1 && r.width > 0 && !e.closest('[aria-hidden="true"], .marquee, [data-scroller], .table-wrap, .scroller') && getComputedStyle(e).position !== 'fixed' }).slice(0, 3).map((e) => e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0]); return { over: d.scrollWidth - d.clientWidth, wide } })
    if (o.over > 0) res.hscroll[w] = o
  }
  // 200% zoom ≈ 640 css px on a 1280 screen: no sideways scroll
  await ctx.close()
  // reduced motion: no running infinite animations
  const rctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
  const rp = await rctx.newPage()
  await rp.goto(urlOf(p), { waitUntil: 'load' }); await rp.waitForTimeout(600)
  res.reducedMotionRunning = await rp.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getTiming().iterations === Infinity).length)
  await rctx.close()
  if (SCREENS) {
    mkdirSync(SCREENS, { recursive: true })
    for (const [w, h] of [[360, 800], [390, 844], [768, 1024], [1280, 800]]) {
      const c = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800, deviceScaleFactor: 1 })
      const pg = await c.newPage(); await pg.goto(urlOf(p), { waitUntil: 'load' }); await pg.waitForTimeout(1500)
      await pg.screenshot({ path: join(SCREENS, `${p}-${w}x${h}.png`) })
      await c.close()
    }
  }
  res.errors = errors
  return res
}

const browser = await chromium.launch({ channel: 'chrome' })
const results = []
let next = 0
await Promise.all(Array.from({ length: CONC }, async () => {
  while (next < pages.length) {
    const p = pages[next++]
    try { results.push(await checkPage(browser, p)); process.stdout.write('.') } catch (e) { results.push({ page: p, fatal: e.message }); process.stdout.write('x') }
  }
}))
await browser.close()
results.sort((a, b) => a.page.localeCompare(b.page))

// ---------- cross-page: unique titles, links, orphans ----------
const all = new Set(pages)
const assetExists = (u) => existsSync(join(DIST, u.split(/[?#]/)[0]))
const inbound = Object.fromEntries(pages.map((p) => [p, new Set()]))
const broken = []
for (const r of results) {
  if (!r.raw) continue
  for (const href of r.raw.links) {
    if (/^(https?:|mailto:|tel:|#|javascript:)/.test(href) || !href) continue
    const path = href.split(/[?#]/)[0].replace(/^\.\//, '')
    const target = path === '' ? 'index' : path
    if (all.has(target)) { if (target !== r.page) inbound[target].add(r.page) } else if (!assetExists(path)) broken.push(`${r.page} -> ${href}`)
  }
}
const dup = (k) => { const m = {}; for (const r of results) if (r.raw) (m[r.raw[k]] ||= []).push(r.page); return Object.entries(m).filter(([, v]) => v.length > 1).map(([t, v]) => `${t} :: ${v.join(', ')}`) }
const summary = {
  pages: pages.length, brokenLinks: [...new Set(broken)],
  orphans: pages.filter((p) => p !== 'index' && inbound[p].size === 0),
  orphansIgnoringSitemap: pages.filter((p) => p !== 'index' && p !== 'sitemap' && [...inbound[p]].filter((s) => s !== 'sitemap').length === 0),
  dupTitles: dup('title'), dupDescriptions: dup('description'),
}
writeFileSync(OUT, JSON.stringify({ summary, results }, null, 1))
console.log('\nwrote', OUT)

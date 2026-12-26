import { chromium } from 'playwright'
const [url, runs = 3] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome' })
for (let r = 0; r < +runs; r++) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true })
  const p = await ctx.newPage()
  await p.addInitScript(() => { window.__s = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__s.push({ v: +e.value.toFixed(4), t: Math.round(e.startTime), src: e.sources.map((s) => { const n = s.node; return n ? (n.nodeName + '.' + String(n.className || '').slice(0, 30) + ' y ' + Math.round(s.previousRect.y) + '→' + Math.round(s.currentRect.y) + ' h ' + Math.round(s.previousRect.height) + '→' + Math.round(s.currentRect.height)) : '?' }) }) }).observe({ type: 'layout-shift', buffered: true }) })
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(2500)
  console.log(r, JSON.stringify(await p.evaluate(() => window.__s)))
  await ctx.close()
}
await b.close()

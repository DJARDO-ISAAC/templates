import { chromium } from 'playwright'
const b = await chromium.launch({ channel: 'chrome' }); const ctx = await b.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
for (const p of process.argv.slice(2)) {
  const pg = await ctx.newPage(); await pg.goto('http://localhost:8765/bank-5/' + p, { waitUntil: 'load' })
  const r = await pg.evaluate(() => { const main = document.querySelector('main'); const all = [...main.querySelectorAll('h1,h2,h3,p,li,img,a')]; const hidden = all.filter((e) => { const s = getComputedStyle(e); return +s.opacity < 0.1 || s.visibility === 'hidden' }).filter((e) => !e.closest('[aria-hidden="true"],dialog,[hidden],.offer-media,.sr-only') && !e.classList.contains('sr-only')); return { words: main.innerText.split(/\s+/).length, els: all.length, hidden: hidden.length, sample: hidden.slice(0, 4).map((e) => e.tagName + '.' + e.className.toString().slice(0, 30)) } })
  console.log(p, JSON.stringify(r)); await pg.close()
}
await b.close()

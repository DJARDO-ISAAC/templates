import { chromium } from 'playwright'
const b = await chromium.launch({ channel: 'chrome' })
for (const js of [true, false]) {
  const p = await (await b.newContext({ javaScriptEnabled: js, viewport: { width: 390, height: 844 } })).newPage()
  const r = await p.goto('http://localhost:8765/bank-5/no-such-page', { waitUntil: 'load' })
  await p.fill('#q404', 'salary loan'); await p.press('#q404', 'Enter'); await p.waitForTimeout(1200)
  const out = js ? await p.evaluate(() => ({ dialogOpen: !!document.querySelector('[data-search-dialog]')?.open, results: [...document.querySelectorAll('[data-search-results] a')].slice(0, 3).map((a) => a.getAttribute('href')) })) : { url: p.url(), h1: await p.textContent('h1') }
  console.log(js ? 'with JS' : 'no JS', 'status', r.status(), JSON.stringify(out))
  await p.context().close()
}
await b.close()

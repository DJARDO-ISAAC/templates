import { chromium } from 'playwright'
const [w, out, js = '1'] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome' }); const ctx = await b.newContext({ viewport: { width: +w, height: 800 }, javaScriptEnabled: js === '1' }); const p = await ctx.newPage()
await p.goto('http://localhost:8765/bank-5/', { waitUntil: 'load' })
const g = p.locator('.globe'); await g.scrollIntoViewIfNeeded(); await p.waitForTimeout(js === '1' ? 6500 : 300)
await g.locator('xpath=ancestor::section[1]').screenshot({ path: out }); await b.close()

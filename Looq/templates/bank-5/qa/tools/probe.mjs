import { chromium } from 'playwright'
const [url, expr, w = 375] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: +w, height: 800 } })
await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(600)
console.log(JSON.stringify(await p.evaluate(expr), null, 1)); await b.close()

// Keyboard-only checks: mega menus, mobile menu, product tabs, accordions, loan calculator.
// usage: node kbd.mjs BASE_URL
import { chromium } from 'playwright'
const BASE = process.argv[2]
const b = await chromium.launch({ channel: 'chrome' })
const out = []
const ok = (name, pass, detail = '') => out.push(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`)
const focusOn = async (p, sel) => { await p.evaluate((s) => document.querySelector(s).focus(), sel) }
const attr = (p, sel, a) => p.evaluate(([s, a]) => document.querySelector(s)?.getAttribute(a), [sel, a])
const vis = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.5 && !e.closest('[hidden]') }, sel)

// Desktop: every mega menu opens with Enter, says so in aria-expanded, closes with Escape and returns focus
{
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage()
  await p.goto(BASE, { waitUntil: 'load' })
  const ids = await p.$$eval('.bar button.nav-item[aria-expanded]', (bs) => bs.map((x) => x.getAttribute('aria-controls')))
  for (const id of ids) {
    const btn = `.bar button.nav-item[aria-controls="${id}"]`
    await focusOn(p, btn); await p.keyboard.press('Enter'); await p.waitForTimeout(350)
    const open = (await attr(p, btn, 'aria-expanded')) === 'true' && await vis(p, '#' + id)
    await p.keyboard.press('Tab'); await p.waitForTimeout(100)
    const inside = await p.evaluate((id) => document.getElementById(id).contains(document.activeElement), id)
    await p.keyboard.press('Escape'); await p.waitForTimeout(350)
    const closed = (await attr(p, btn, 'aria-expanded')) === 'false' && !(await vis(p, '#' + id))
    const back = await p.evaluate((s) => document.activeElement === document.querySelector(s), btn)
    ok(`mega menu ${id}: Enter opens, Tab moves into it, Escape closes and returns focus`, open && inside && closed && back, `open=${open} tabInside=${inside} closed=${closed} focusBack=${back}`)
  }
  // product tabs on the home page: arrow keys move selection and show the panel
  await p.evaluate(() => document.querySelector('[role=tablist]').scrollIntoView())
  await focusOn(p, '[role=tab][aria-selected="true"]')
  const first = await p.evaluate(() => document.activeElement.id)
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300)
  const r = await p.evaluate(() => { const t = document.activeElement; const panel = document.getElementById(t.getAttribute('aria-controls')); return { id: t.id, sel: t.getAttribute('aria-selected'), tabindex: t.getAttribute('tabindex'), panelShown: panel && !panel.hidden && panel.getBoundingClientRect().height > 0, others: [...document.querySelectorAll('[role=tab]')].filter((x) => x !== t && x.getAttribute('aria-selected') === 'true').length } })
  await p.keyboard.press('End'); await p.waitForTimeout(200); const end = await p.evaluate(() => document.activeElement.id)
  await p.keyboard.press('Home'); await p.waitForTimeout(200); const home = await p.evaluate(() => document.activeElement.id)
  ok('home product tabs: ArrowRight / End / Home move focus and selection, panel follows', r.id !== first && r.sel === 'true' && r.tabindex === '0' && r.panelShown && r.others === 0 && home === first && end !== first, JSON.stringify({ ...r, end, home }))
  await p.context().close()
}

// Mobile: menu button opens and closes the menu with the keyboard; accordions inside it
{
  const p = await (await b.newContext({ viewport: { width: 375, height: 800 }, isMobile: true, hasTouch: true })).newPage()
  await p.goto(BASE, { waitUntil: 'load' })
  const btn = await p.evaluate(() => { const x = [...document.querySelectorAll('button[aria-expanded]')].find((e) => e.getBoundingClientRect().width > 0 && /menu/i.test(e.getAttribute('aria-label') || e.textContent)); if (!x) return null; x.setAttribute('data-kbd', 'menu'); return x.outerHTML.slice(0, 120) })
  if (!btn) ok('mobile menu button found', false)
  else {
    const sel = '[data-kbd=menu]', ctl = await attr(p, sel, 'aria-controls')
    await focusOn(p, sel); await p.keyboard.press('Enter'); await p.waitForTimeout(400)
    const open = (await attr(p, sel, 'aria-expanded')) === 'true' && (ctl ? await vis(p, '#' + ctl) : true)
    // first accordion in the menu
    const acc = await p.evaluate(() => { const s = [...document.querySelectorAll('details.m-acc > summary')].find((e) => e.getBoundingClientRect().height > 0); if (!s) return null; s.setAttribute('data-kbd', 'acc'); return true })
    let accOk = null
    if (acc) { await focusOn(p, '[data-kbd=acc]'); const before = await p.evaluate(() => document.querySelector('[data-kbd=acc]').parentElement.open); await p.keyboard.press('Enter'); await p.waitForTimeout(300); const after = await p.evaluate(() => document.querySelector('[data-kbd=acc]').parentElement.open); await p.keyboard.press('Enter'); await p.waitForTimeout(300); const again = await p.evaluate(() => document.querySelector('[data-kbd=acc]').parentElement.open); accOk = before === again && after !== before }
    await p.keyboard.press('Escape'); await p.waitForTimeout(400)
    const closed = (await attr(p, sel, 'aria-expanded')) === 'false'
    ok('mobile menu: Enter opens (aria-expanded true), section accordions toggle with Enter, Escape closes (aria-expanded false)', open && closed && accOk !== false, `open=${open} accordion=${accOk} closed=${closed}`)
  }
  await p.context().close()
}

// FAQ accordions (native details/summary: the browser keeps the open state; no aria-expanded needed)
{
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage()
  await p.goto(BASE + 'faq', { waitUntil: 'load' })
  const n = await p.evaluate(() => { const s = [...document.querySelectorAll('main details > summary')]; s.forEach((e, i) => e.setAttribute('data-q', i)); return s.length })
  let good = 0
  for (let i = 0; i < n; i++) { await focusOn(p, `[data-q="${i}"]`); const a = await p.evaluate((i) => document.querySelector(`[data-q="${i}"]`).parentElement.open, i); await p.keyboard.press('Space'); await p.waitForTimeout(150); const c = await p.evaluate((i) => document.querySelector(`[data-q="${i}"]`).parentElement.open, i); if (a !== c) good++ }
  const ariaBtns = await p.$$eval('main button[aria-expanded]', (bs) => bs.length)
  ok(`FAQ: all ${n} questions open and close with the keyboard`, n > 0 && good === n, `${good}/${n}; custom aria-expanded buttons in main: ${ariaBtns}`)
  await p.context().close()
}

// Loan calculator: keyboard on the sliders and the rate field changes the result
{
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage()
  await p.goto(BASE + 'loan-calculator', { waitUntil: 'load' })
  const res = () => p.evaluate(() => [...document.querySelectorAll('[data-pay-out], [data-amount-out], [data-months-out]')].filter((e) => e.getBoundingClientRect().height > 0).map((e) => e.textContent.trim()).join(' | '))
  const r0 = await res()
  await focusOn(p, 'input[type=range][data-amount]'); for (let i = 0; i < 5; i++) await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200)
  const r1 = await res()
  await focusOn(p, 'input[type=range][data-months]'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(200)
  const r2 = await res()
  await focusOn(p, 'input[data-rate]'); await p.fill('input[data-rate]', '25'); await p.keyboard.press('Tab'); await p.waitForTimeout(200)
  const r3 = await res()
  const label = await p.evaluate(() => !!document.querySelector('.calc-flag') && /Indicative estimate only\. Rates are subject to approval\./.test(document.body.innerText))
  ok('loan calculator: amount and months sliders and the rate field work from the keyboard; result says it is indicative', r0 !== r1 && r1 !== r2 && r2 !== r3 && label, [r0, r1, r2, r3].join('  →  '))
  await p.context().close()
}
await b.close()
console.log(out.join('\n'))

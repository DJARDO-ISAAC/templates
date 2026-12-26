// Forms: empty submit shows errors linked to their fields; a valid submit shows the thank-you state.
// usage: node forms.mjs BASE_URL page1 page2 ...
import { chromium } from 'playwright'
const [BASE, ...pages] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome' })
for (const pg of pages) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage()
  await p.goto(BASE + pg, { waitUntil: 'load' })
  const forms = await p.$$eval('form[data-form]', (fs) => fs.filter((f) => f.getBoundingClientRect().height > 0).map((f) => f.id))
  for (const id of forms) {
    const f = `form#${id}`
    // 1. submit empty
    await p.evaluate((f) => { const s = document.querySelector(f).querySelector('[type=submit]'); s.scrollIntoView(); s.focus() }, f)
    await p.keyboard.press('Enter'); await p.waitForTimeout(400)
    const e = await p.evaluate((f) => {
      const form = document.querySelector(f)
      const bad = [...form.querySelectorAll('[aria-invalid="true"]')]
      const linked = bad.filter((el) => (el.getAttribute('aria-describedby') || '').split(/\s+/).some((id) => { const x = document.getElementById(id); return x && x.textContent.trim() && x.getBoundingClientRect().height > 0 && /err/.test(x.className + x.id) }))
      const focusFirst = document.activeElement === bad[0] || (bad[0] && bad[0].contains(document.activeElement))
      return { invalid: bad.length, linked: linked.length, focusFirst, names: bad.map((x) => x.name).slice(0, 6) }
    }, f)
    // 2. fill with valid test values and submit
    await p.evaluate((f) => {
      const form = document.querySelector(f)
      for (const el of form.elements) {
        if (el.closest('.hp') || el.type === 'hidden' || el.type === 'submit' || el.type === 'button') continue
        if (el.type === 'checkbox') { el.checked = true; continue }
        if (el.type === 'radio') { const first = form.querySelector(`input[name="${el.name}"]`); first.checked = true; continue }
        if (el.tagName === 'SELECT') { const o = [...el.options].find((o) => o.value); if (o) el.value = o.value; el.dispatchEvent(new Event('change', { bubbles: true })); continue }
        const v = el.type === 'email' ? 'test@example.com' : el.type === 'tel' || el.inputMode === 'tel' ? '0241234567' : el.type === 'number' || el.inputMode === 'numeric' ? '5000' : el.type === 'date' ? '2027-01-15' : el.tagName === 'TEXTAREA' ? 'This is a test message from QA.' : 'Test Name'
        el.value = v; el.dispatchEvent(new Event('input', { bubbles: true }))
      }
    }, f)
    // multi-step forms: press "next" until submit is visible
    for (let i = 0; i < 6; i++) { const next = await p.$(`${f} [data-next]:visible`); if (!next) break; await next.click(); await p.waitForTimeout(250) }
    await p.evaluate((f) => document.querySelector(f).querySelector('[type=submit]').click(), f); await p.waitForTimeout(900)
    const t = await p.evaluate((id) => { const ok = document.querySelector(`[data-form-ok="${id}"]`); return { thanks: !!ok && ok.getBoundingClientRect().height > 0 && !ok.hidden, text: ok ? ok.innerText.replace(/\s+/g, ' ').trim().slice(0, 110) : '', focusInThanks: !!ok && ok.contains(document.activeElement) } }, id)
    const pass = e.invalid > 0 && e.linked === e.invalid && e.focusFirst && t.thanks
    console.log(`${pass ? 'PASS' : 'FAIL'}  ${pg} #${id}: empty submit -> ${e.invalid} invalid fields, ${e.linked} with a linked visible error, focus on first=${e.focusFirst} [${e.names.join(',')}] | valid submit -> thank-you shown=${t.thanks}, focus moved there=${t.focusInThanks}: "${t.text}"`)
  }
  await p.context().close()
}
await b.close()

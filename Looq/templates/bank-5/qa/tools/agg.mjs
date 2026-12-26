// Summarise a checks JSON: counts per check across pages
import { readFileSync } from 'node:fs'
const { summary, results } = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const V = process.argv.includes('-v')
console.log('pages', summary.pages, '| broken', summary.brokenLinks.length, summary.brokenLinks.slice(0, 8), '| orphans', summary.orphans, '| orphans ignoring sitemap', summary.orphansIgnoringSitemap.length, summary.orphansIgnoringSitemap.slice(0, 12))
console.log('dup titles', summary.dupTitles.length, summary.dupTitles.slice(0, 3), '| dup desc', summary.dupDescriptions.length, summary.dupDescriptions.slice(0, 3))
const fatal = results.filter((r) => r.fatal); if (fatal.length) console.log('FATAL', fatal.map((r) => r.page + ': ' + r.fatal.slice(0, 100)))
const ok = results.filter((r) => !r.fatal)
const axe = {}; for (const r of ok) for (const w of [375, 1280]) for (const v of r['axe' + w]) { const k = `${v.impact} ${v.id}`; (axe[k] ||= { pages: new Set(), n: 0, sample: v.sample[0] }); axe[k].pages.add(r.page); axe[k].n += v.n }
console.log('\nAXE'); for (const [k, v] of Object.entries(axe).sort()) console.log(' ', k, 'pages', v.pages.size, 'nodes', v.n, '|', v.sample?.slice(0, 150))
const count = (f) => ok.filter(f).length
const R = (r) => r.raw
console.log('\nRAW')
console.log(' title>60', count((r) => R(r).title.length > 60), ' desc not 120-155', count((r) => !R(r).description || R(r).description.length < 120 || R(r).description.length > 155), ' keywords', count((r) => R(r).keywords), ' no canonical', count((r) => !R(r).canonical))
console.log(' og missing', count((r) => !R(r).og.title || !R(r).og.description || !R(r).og.image), ' og image same as others', new Set(ok.map((r) => R(r).og.image)).size, 'unique', ' twitter', count((r) => !R(r).twitter))
console.log(' lang!=en-GH', count((r) => R(r).lang !== 'en-GH'), ' notranslate', count((r) => R(r).notranslate), ' h1!=1', count((r) => R(r).h1 !== 1), ' main!=1', count((r) => R(r).mainCount !== 1), ' mainWords<40', ok.filter((r) => R(r).mainWords < 40).map((r) => r.page))
console.log(' ld: none', count((r) => !R(r).ld.blocks), ' parse errors', count((r) => R(r).ld.errors), ' types', [...new Set(ok.flatMap((r) => R(r).ld.types))])
const im = ok.reduce((a, r) => { for (const k of ['total', 'modern', 'srcset', 'noDims', 'noAlt']) a[k] = (a[k] || 0) + R(r).imgs[k]; return a }, {}); console.log(' images', im, ' pages with !=1 fetchpriority', count((r) => R(r).imgs.high.length > 1))
console.log(' scripts noDefer', count((r) => R(r).scripts.noDefer), ' inline exec scripts', count((r) => R(r).scripts.inline), ' linked css', count((r) => R(r).css.linked), ' fonts preloaded', [...new Set(ok.flatMap((r) => R(r).fontsPreloaded))])
console.log(' old name pages', ok.filter((r) => R(r).oldName).map((r) => r.page + ':' + R(r).oldName).join(' '), ' placeholder phone', count((r) => R(r).placeholderPhone))
console.log(' cta labels', [...new Set(ok.flatMap((r) => R(r).ctaLabels))])
console.log('\nDOM')
console.log(' landmarks bad', ok.filter((r) => r.dom.landmarks.main !== 1 || !r.dom.landmarks.header || !r.dom.landmarks.nav || !r.dom.landmarks.footer).map((r) => r.page), ' heading skips', ok.filter((r) => r.dom.headingSkips.length).map((r) => r.page + ' ' + r.dom.headingSkips[0]))
console.log(' generic links', [...new Set(ok.flatMap((r) => r.dom.genericLinks))].slice(0, 10), ' altRepeatsCaption', ok.reduce((a, r) => a + r.dom.altRepeatsCaption, 0), ' altGeneric', [...new Set(ok.flatMap((r) => r.dom.altGeneric))])
console.log(' small inputs', [...new Set(ok.flatMap((r) => r.dom.smallInputs))], ' unlabelled', [...new Set(ok.flatMap((r) => r.dom.unlabelled.map((u) => r.page + ':' + u)))].slice(0, 10), ' autocomplete', [...new Set(ok.flatMap((r) => r.dom.autocompleteMissing))], ' inputmode', [...new Set(ok.flatMap((r) => r.dom.inputmodeMissing))])
console.log(' forms >5 fields', [...new Set(ok.flatMap((r) => r.dom.forms.filter((f) => f.fields > 5).map((f) => `${r.page}#${f.id}:${f.fields}`)))].slice(0, 40), ' no consent', [...new Set(ok.flatMap((r) => r.dom.forms.filter((f) => !f.consent).map((f) => r.page + '#' + f.id)))], ' no thanks', [...new Set(ok.flatMap((r) => r.dom.forms.filter((f) => !f.thanks).map((f) => r.page + '#' + f.id)))])
console.log(' small text pages', count((r) => r.dom.smallText.length), ' sample', [...new Set(ok.flatMap((r) => r.dom.smallText.map((s) => s.replace(/ ".*/, ''))))].slice(0, 30))
console.log(' tables unwrapped', count((r) => r.dom.tablesUnwrapped), ' cta tracked', ok.reduce((a, r) => [a[0] + r.dom.ctaTracked.tracked, a[1] + r.dom.ctaTracked.total], [0, 0]), ' wa links', [...new Set(ok.flatMap((r) => r.dom.waLinks))].slice(0, 6))
console.log('\nOTHER')
console.log(' skip first', count((r) => !r.skip.first), 'skip invisible', count((r) => !r.skip.visible), ' no focus ring', [...new Set(ok.flatMap((r) => r.noFocusRing))].slice(0, 10))
console.log(' bar covers', ok.filter((r) => r.actionBar.covers).map((r) => r.page), ' no safe area', count((r) => r.actionBar.present && !r.actionBar.safeArea))
console.log(' hscroll', ok.filter((r) => Object.keys(r.hscroll).length).map((r) => r.page + ' ' + JSON.stringify(r.hscroll)).slice(0, 10))
console.log(' reduced motion running', ok.filter((r) => r.reducedMotionRunning).map((r) => r.page + ':' + r.reducedMotionRunning))
console.log(' errors', [...new Set(ok.flatMap((r) => r.errors))].slice(0, 10))
const small = {}; for (const r of ok) for (const s of r.tap.small) { const k = s.replace(/^\d+x\d+ /, '').replace(/ ".*/, ''); const sz = s.split(' ')[0]; (small[k] ||= { n: 0, sz: new Set(), ex: s }); small[k].n++; small[k].sz.add(sz) }
console.log('\nTAP small (pages with any):', count((r) => r.tap.small.length), ' close:', count((r) => r.tap.close.length))
for (const [k, v] of Object.entries(small).sort((a, b) => b[1].n - a[1].n).slice(0, V ? 80 : 40)) console.log(' ', v.n, k, [...v.sz].slice(0, 4).join(','), '|', v.ex.slice(0, 70))
const close = {}; for (const r of ok) for (const s of r.tap.close) { const k = s.replace(/^\d+px /, '').replace(/"[^"]*"/g, '""'); (close[k] ||= { n: 0, ex: s }); close[k].n++ }
for (const [k, v] of Object.entries(close).sort((a, b) => b[1].n - a[1].n).slice(0, 25)) console.log('  close', v.n, v.ex.slice(0, 110))

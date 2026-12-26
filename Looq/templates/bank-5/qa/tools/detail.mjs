import { readFileSync } from 'node:fs'
const d = JSON.parse(readFileSync(process.argv[2]))
const st = {}, tp = {}, cl = {}
for (const v of d.results) { const k = v.page
  for (const s of v.dom?.smallText || []) { const key = s.replace(/ ".*/, ''); (st[key] ??= []).push(k + ': ' + (s.match(/".*"/)?.[0] || '')) }
  for (const s of v.tap?.small || []) { const key = s.replace(/^\d+x\d+ /, '').slice(0, 70); (tp[key] ??= []).push(k + ' ' + s.split(' ')[0]) }
  for (const s of v.tap?.close || []) (cl[s] ??= []).push(k) }
console.log('SMALL TEXT'); for (const [k, v] of Object.entries(st).sort((a, b) => b[1].length - a[1].length)) console.log(' ', v.length, k, '|', v.slice(0, 2).join(' | '))
console.log('TAP'); for (const [k, v] of Object.entries(tp).sort((a, b) => b[1].length - a[1].length)) console.log(' ', v.length, k, '|', v.slice(0, 3).join(','))
console.log('CLOSE'); for (const [k, v] of Object.entries(cl).sort((a, b) => b[1].length - a[1].length)) console.log(' ', v.length, k, '|', v.slice(0, 3).join(','))

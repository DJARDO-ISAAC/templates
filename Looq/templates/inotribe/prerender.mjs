// Build step for this template. The Looq build and dev server run it after copying the pages into dist/.
// It writes the Work case studies (assets/data/case-studies.json) and the About testimonials
// (assets/data/testimonials.json) into the built pages, so they show on first paint and without JavaScript
// instead of appearing after main.js has fetched them. Edit the JSON files: adding an object adds a study or a
// testimonial. In the source pages each filled spot is marked <!--json:NAME--><!--/json:NAME-->.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// Drawn graphics a study can show over its photo ("graphic": "network" in the JSON)
const GRAPHICS = {
  network: `<svg viewBox="0 0 800 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="g-dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#303030"/></pattern></defs><rect width="800" height="320" fill="url(#g-dots)"/><g stroke="#303030" stroke-width="1.5" fill="none"><path d="M120 160 L300 70 L500 70 L680 160 L500 250 L300 250 Z"/><path d="M300 70 L300 250M500 70 L500 250M120 160 L680 160"/></g><g fill="#1c1c1c" stroke="#6cbccc" stroke-width="2"><circle cx="300" cy="70" r="14"/><circle cx="300" cy="250" r="14"/><circle cx="500" cy="70" r="14"/><circle cx="500" cy="250" r="14"/></g><circle cx="120" cy="160" r="22" fill="#1f7a8c"/><circle cx="680" cy="160" r="22" fill="#e3a857"/><circle r="5" fill="#e3a857" class="packet" style="offset-path:path('M120 160 L300 70 L500 70 L680 160')"/><circle r="5" fill="#6cbccc" class="packet" style="offset-path:path('M120 160 L300 250 L500 250 L680 160');animation-delay:-2s"/><circle r="4" fill="#e3a857" class="packet" style="offset-path:path('M120 160 L680 160');animation-duration:3s"/></svg>`,
}

const fill = (html, name, value, page) => {
  const re = new RegExp(`<!--json:${name}-->[\\s\\S]*?<!--/json:${name}-->`)
  if (!re.test(html)) throw new Error(`${page}: missing <!--json:${name}--> marker`)
  return html.replace(re, () => value)
}
const readJson = (src, file) => {
  const data = JSON.parse(readFileSync(join(src, 'assets', 'data', file), 'utf8'))
  if (!Array.isArray(data) || !data.length) throw new Error(`assets/data/${file} must be a non-empty array`)
  return data
}

// Pixel width of a JPEG, read from its frame header
function jpegWidth(file) {
  const b = readFileSync(file)
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xff) { i++; continue }
    const m = b[i + 1]
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return b.readUInt16BE(i + 7)
    i += 2 + b.readUInt16BE(i + 2)
  }
  throw new Error(`${file}: not a JPEG`)
}
// srcset from the photo and its smaller copies (name-800.jpg, name-1200.jpg) when they exist
function srcset(src, image) {
  const m = image.match(/^(\.\/assets\/images\/.+)\.jpg$/)
  if (!m) return ''
  const copies = [800, 1200].filter((w) => existsSync(join(src, `${m[1]}-${w}.jpg`))).map((w) => `${m[1]}-${w}.jpg ${w}w`)
  return copies.length ? ` srcset="${esc([...copies, `${image} ${jpegWidth(join(src, image))}w`].join(', '))}" sizes="(min-width: 1340px) 1240px, calc(100vw - 40px)"` : ''
}

function studyHtml(s, src) {
  const art = s.graphic ? GRAPHICS[s.graphic] : ''
  if (s.graphic && !art) throw new Error(`case-studies.json: unknown graphic "${s.graphic}" (known: ${Object.keys(GRAPHICS).join(', ')})`)
  const img = s.image ? `<img src="${esc(s.image)}"${srcset(src, s.image)} alt="${esc(s.imageAlt)}" loading="lazy" decoding="async"${art ? ' style="opacity:.3"' : ''}>` : ''
  const stack = s.systems?.length ? `<div class="stack" aria-label="Systems involved">${s.systems.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : ''
  return `
        <article class="cs" id="${esc(s.id)}" aria-labelledby="${esc(s.id)}-title">
          <div class="cs-head" data-reveal>
            <div class="grid gap-4">
              <div class="case-meta"><span class="tag">${esc(s.sector)}</span></div>
              <h2 class="h-section" id="${esc(s.id)}-title" style="font-size:clamp(1.9rem,3.6vw,2.9rem)">${esc(s.title)}</h2>
            </div>
            <p class="lede lg:text-right">${esc(s.summary)}</p>
          </div>
          <div class="cs-media" data-reveal>${img}${art}${stack}</div>
          <div class="flow" data-reveal>
            <div class="flow-step"><p class="flow-label"><i class="ti ti-alert-triangle" aria-hidden="true"></i>The challenge</p><p>${esc(s.challenge)}</p></div>
            <span class="flow-arrow" aria-hidden="true"><i class="ti ti-arrow-right"></i></span>
            <div class="flow-step is-built"><p class="flow-label"><i class="ti ti-code" aria-hidden="true"></i>What we built</p><p>${esc(s.built)}</p></div>
            <span class="flow-arrow" aria-hidden="true"><i class="ti ti-arrow-right"></i></span>
            <div class="flow-step is-impact"><p class="flow-label"><i class="ti ti-target-arrow" aria-hidden="true"></i>Why it matters</p><p>${esc(s.impact)}</p></div>
          </div>
        </article>`
}

export default function prerender({ src, out }) {
  // Work: chapter bar links and one study per entry
  const studies = readJson(src, 'case-studies.json')
  let work = readFileSync(join(out, 'work.html'), 'utf8')
  work = fill(work, 'cs-index', studies.map((s, n) => `<li><a href="#${esc(s.id)}"><span class="cs-n">${String(n + 1).padStart(2, '0')}</span><span class="cs-t">${esc(s.title)}</span></a></li>`).join(''), 'work.html')
  work = fill(work, 'cs-studies', studies.map((s) => studyHtml(s, src)).join('') + '\n', 'work.html')
  writeFileSync(join(out, 'work.html'), work)

  // About: the first testimonial in the slider, the rest in <template data-t-more> for main.js to cycle through
  const [first, ...rest] = readJson(src, 'testimonials.json')
  let about = readFileSync(join(out, 'about.html'), 'utf8')
  about = fill(about, 't-quote', esc(first.quote), 'about.html')
  about = fill(about, 't-name', esc(first.name), 'about.html')
  about = fill(about, 't-title', esc(first.title), 'about.html')
  about = fill(about, 't-bars', [first, ...rest].map((_, k) => `<span${k ? '' : ' aria-current="true"'}></span>`).join(''), 'about.html')
  about = fill(about, 't-photo', `<img src="${esc(first.image)}" alt="${esc(first.alt || `Portrait of ${first.name}`)}" data-t-photo width="800" height="1000" loading="lazy" decoding="async">`, 'about.html')
  about = fill(about, 't-more', `<template data-t-more>${rest.map((t) => `<figure data-name="${esc(t.name)}" data-title="${esc(t.title)}" data-image="${esc(t.image)}" data-alt="${esc(t.alt)}">${esc(t.quote)}</figure>`).join('')}</template>`, 'about.html')
  writeFileSync(join(out, 'about.html'), about)
}

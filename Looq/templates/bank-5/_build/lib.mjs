// Page shell and shared components for the bank-5 template generator
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { logoMark, ic } from './art.mjs'
import { BANK, PRODUCTS, BRANCHES, REGIONS } from './bank.mjs'

export const T = join(dirname(fileURLToPath(import.meta.url)), '..')
export { ic }
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
// A value that may be wrapped in confirm(): returns the raw value
export const val = (x) => (x && typeof x === 'object' && 'confirm' in x ? x.v : x)
// Wraps text so review mode can highlight figures the bank still has to sign off
export const cf = (x, fallback = '') => { const v = val(x); const out = v == null ? fallback : v; return x && typeof x === 'object' && x.confirm ? `<span data-confirm>${out}</span>` : out }
export const tel = (p) => 'tel:' + String(p).replace(/[^+\d]/g, '')
export const wa = (p) => 'https://wa.me/' + String(p).replace(/[^\d]/g, '')
export const NAME = BANK.rename.show ? BANK.rename.to : BANK.name
export const RING = BANK.rename.show ? BANK.rename.ringTop : BANK.ringTop
export const mark = (cls) => logoMark(RING, 'BANK', cls)
// Short name split for the logo lockup: "Manya Krobo" / "Community Bank"
const SHORT = NAME.replace(/ PLC$/, '')
const words = SHORT.split(' ')
export const LOGO_TOP = words.slice(0, 2).join(' ')
export const LOGO_BOTTOM = words.slice(2).join(' ')
// The bank's official mark (assets/images/logo.svg) with the name and tagline beside it, as on the bank's own lockup.
// favicon.png is rendered from logo.svg
export const logoLockup = (lazy = false) => `<img class="logo-mark" src="./assets/images/logo.svg" alt="" width="80" height="81"${lazy ? ' loading="lazy"' : ''}><span class="logo-text"><span class="logo-name">${esc(LOGO_TOP)}<br>${esc(LOGO_BOTTOM)}</span><span class="logo-tag">${esc(BANK.tagline)}</span></span>`

const sizes = {}
export function dims(f) {
  if (sizes[f]) return sizes[f]
  const p = join(T, 'assets/images', f)
  if (!existsSync(p) || f.endsWith('.svg')) return (sizes[f] = [1200, 800])
  const b = readFileSync(p)
  let i = 2
  while (i < b.length) {
    const m = b[i + 1], len = b.readUInt16BE(i + 2)
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return (sizes[f] = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)])
    i += 2 + len
  }
  return (sizes[f] = [1200, 800])
}
export const img = (f, alt, attrs = '') => { const [w, h] = dims(f); return `<img src="./assets/images/${f}" alt="${esc(alt)}" width="${w}" height="${h}"${attrs.includes('loading=') ? '' : ' loading="lazy"'} decoding="async"${attrs ? ' ' + attrs : ''}>` }
export const btn = (label, href, cls = 'btn-brand', icon = ic.arrow) => `<a href="${href}" class="btn ${cls}"${cls.includes('btn-brand') || cls.includes('btn-sun') ? ' data-magnetic' : ''}><span>${label}</span>${icon || ''}</a>`
export const link = (t, h) => `<a class="link" href="${h}"><span>${t}</span>${ic.arrow}</a>`
export const crumbs = (list) => `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="./">Home</a></li>${list.map(([t, h]) => `<li>${h ? `<a href="${h}">${t}</a>` : `<span aria-current="page">${t}</span>`}</li>`).join('')}</ol></nav>`
// Section heading. The h2 words rise in when the block scrolls into view
export const head = (eb, title, intro = '', cls = '') => `<div class="${cls}" data-reveal>${eb ? `<p class="eyebrow">${eb}</p>` : ''}<h2 class="h-lg ${eb ? 'mt-5' : ''}" data-split-scroll>${title}</h2>${intro ? `<p class="lede mt-4 max-w-[58ch] text-muted">${intro}</p>` : ''}</div>`

const byGroup = (g) => PRODUCTS.filter((p) => p.group === g || p.also === g)
const pick = (slugs) => slugs.map((s) => PRODUCTS.find((p) => p.slug === s))
const megaCol = (title, items) => `<div class="mega-col"><h2>${title}</h2><ul class="mt-3 grid gap-0.5">${items.map(([t, s, h]) => `<li><a class="mega-link" href="${h}"><span class="min-w-0"><strong>${t}</strong>${s ? `<span>${s}</span>` : ''}</span></a></li>`).join('')}</ul></div>`
const NAV = [
  { k: 'save', t: 'Save & invest', cols: [['Accounts', byGroup('save').map((p) => [p.name, p.short, p.slug])], ['Invest and insure', [['Shares', 'Own part of your community bank', 'shares'], ...byGroup('insure').map((p) => [p.name, '', p.slug])]]], feat: { eb: 'Get started', t: 'Open an account in about three minutes', d: 'Start online, then finish at your branch with your Ghana Card.', links: [['Open an account', 'open-account'], ['Compare accounts', 'accounts']] } },
  { k: 'borrow', t: 'Loans', cols: [['Personal', pick(['salary-loans', 'personal-loans', 'school-fees-loans', 'auto-loans', 'christmas-easter-loans', 'salary-overdrafts']).map((p) => [p.name, p.short, p.slug])], ['Business and groups', pick(['business-loans', 'micro-loans', 'group-loans', 'business-overdrafts']).map((p) => [p.name, p.short, p.slug])]], feat: { eb: 'Not sure?', t: 'Find the right loan in three questions', d: 'See which loan fits you and what to bring, then estimate your repayments.', links: [['Loan finder', 'loan-finder'], ['Loan calculator', 'loan-calculator']] } },
  { k: 'digital', t: 'Digital banking', h: 'digital-banking' },
  { k: 'branches', t: 'Branches', h: 'branches' },
  { k: 'about', t: 'About', cols: [['The bank', [['Our story', 'Founded by the Krobo Women Association in 1978', 'about'], ['Board of directors', '', 'board'], ['Management team', '', 'management'], ['In the community', 'Scholarships, health and festivals', 'community']]], ['News and investors', [['News and notices', '', 'news'], ['Gallery', '', 'gallery'], ['Investor relations', 'AGMs, dividends and governance', 'investors'], ['Reports and statements', '', 'reports']]]], feat: { eb: 'Shareholders', t: 'Notice of the 45th Annual General Meeting', d: 'Saturday 29 August 2026, Agormanya.', links: [['Read the notice', 'news-notice-of-45th-annual-general-meeting'], ['Investor relations', 'investors']] } },
  { k: 'help', t: 'Help', cols: [['Get in touch', [['Contact us', 'Call, WhatsApp, email or visit', 'contact'], ['MD Direct', 'Write to the Managing Director', 'md-direct'], ['Make a complaint', '', 'complaints']]], ['Information', [['Rates and fees', '', 'rates'], ['Questions and answers', '', 'faq'], ['Forms and checklists', '', 'forms'], ['Dormant accounts', '', 'dormant-accounts'], ['Security and fraud', 'We will never ask for your PIN', 'security']]]], feat: { eb: 'Hotline', t: BANK.phone, d: 'Monday to Friday during banking hours. For lost cards or fraud, call straight away.', links: [['Call now', tel(BANK.phone)], ['WhatsApp us', wa(val(BANK.whatsapp))]] } },
]
const feature = (f) => `<div class="mega-feature"><p class="text-[.72rem] font-semibold uppercase tracking-[.14em] text-glow">${f.eb}</p><p class="mt-3 font-display text-[1.22rem] font-bold leading-snug tracking-[-.02em] text-white">${f.t}</p><p class="mt-2 flex-1 text-[.9rem]">${f.d}</p><ul class="mt-5 grid gap-2">${f.links.map(([t, h]) => `<li><a class="inline-flex items-center gap-2 hover:underline" href="${h}">${t}<span class="block size-4">${ic.arrow}</span></a></li>`).join('')}</ul></div>`

// Links that leave the site (socials, WhatsApp, app stores, documents on other domains) open in a new tab.
const newTab = (html) => html.replace(/<a\b([^>]*?)\shref="(https?:\/\/[^"]*)"([^>]*)>/g, (m, a, href, b) => {
  const rest = a + b
  if (/\starget=/.test(rest)) return m
  const rel = /\srel="/.test(rest) ? '' : ' rel="noopener"'
  return `<a${a} href="${href}"${b} target="_blank"${rel}>`
})

export const INDEX = []
export function page({ file, title, description, current = '', body, kind = 'Page', index = true, short }) {
  const desk = NAV.map((n) => n.cols
    ? `<li data-mega><button type="button" class="nav-item${n.k === current ? ' is-current' : ''}" aria-expanded="false" aria-controls="mega-${n.k}">${n.t}${ic.chev}</button><div class="mega" id="mega-${n.k}"><div class="grid gap-8 p-7 lg:grid-cols-[1fr_1fr_.9fr]">${n.cols.map(([t, l]) => megaCol(t, l)).join('')}${feature(n.feat)}</div></div></li>`
    : `<li><a class="nav-item${n.k === current ? ' is-current' : ''}" href="${n.h}"${n.k === current ? ' aria-current="page"' : ''}>${n.t}</a></li>`).join('')
  const mob = NAV.map((n) => n.cols
    ? `<details class="m-acc"><summary>${n.t}${ic.chev}</summary><div class="pb-4">${n.cols.map(([t, l]) => `<p class="mt-3 text-[.72rem] font-semibold uppercase tracking-[.14em] text-muted">${t}</p><ul>${l.map(([lt, , h]) => `<li><a href="${h}">${lt}</a></li>`).join('')}</ul>`).join('')}<ul class="mt-2">${n.feat.links.map(([t, h]) => `<li><a href="${h}" class="!font-semibold !text-brand-2">${t}</a></li>`).join('')}</ul></div></details>`
    : `<a class="m-link" href="${n.h}">${n.t}</a>`).join('')
  if (index) INDEX.push({ u: file === 'index' ? './' : file, t: short || title.split(' | ')[0], d: description, k: kind })
  const fb = val(BANK.social.facebook), li = val(BANK.social.linkedin), x = val(BANK.social.x)
  writeFileSync(join(T, file + '.html'), newTab(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#021610">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(NAME)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="./assets/images/share.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="./assets/images/favicon.png" type="image/png">
  <link rel="apple-touch-icon" href="./assets/images/favicon.png">
  <link rel="preload" href="./assets/fonts/satoshi-700.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="./assets/fonts/inter-variable.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="./css/styles.css">
  <script src="./js/main.js" defer></script>
</head>
<body${file === 'index' ? ' class="is-home"' : ''}>
  <a href="#main" class="skip">Skip to content</a>
  <div class="progress" data-progress aria-hidden="true"></div>
  <header class="site-header" data-header>
    <div class="hdr">
      <div class="bar">
        <a href="./" class="logo" aria-label="${esc(NAME.replace(/ PLC$/, ''))}, home">${logoLockup()}</a>
        <nav class="hidden xl:block" aria-label="Main"><ul class="nav" data-nav><li class="nav-pill" data-nav-pill aria-hidden="true"></li>${desk}</ul></nav>
        <div class="flex items-center gap-2">
          <button type="button" class="round-btn" data-open-search aria-label="Search the site">${ic.search}</button>
          <a href="open-account" class="btn btn-deep btn-sm hidden md:inline-flex"><span>Open an account</span>${ic.arrow}</a>
          <button type="button" class="round-btn xl:hidden" data-menu-button aria-controls="mobile-menu" aria-expanded="false" aria-label="Open menu"><span class="burger"><i></i><i></i></span></button>
        </div>
      </div>
    </div>
    <nav class="mobile-menu xl:hidden" id="mobile-menu" aria-label="Mobile">
      ${mob}
      <div class="mt-8 grid gap-2"><a class="btn btn-brand" href="open-account"><span>Open an account</span>${ic.arrow}</a><a class="btn btn-line" href="${tel(BANK.phone)}">${ic.phone}<span>Call ${BANK.phone}</span></a></div>
      <p class="mt-6 text-center text-[.88rem] text-muted">${BANK.email}</p>
    </nav>
  </header>
  <main id="main">
${body}
  </main>
  <footer class="footer on-dark">
    <div class="wrap pt-16 md:pt-24">
      <div class="grid gap-8 border-b border-white/10 pb-12 lg:grid-cols-[1fr_1.4fr] lg:items-end" data-reveal>
        <div>
          <p class="eyebrow">We are here to help</p>
          <h2 class="h-lg mt-5 max-w-[16ch]">Talk to people who know <em class="serif text-sun">your town.</em></h2>
        </div>
        <div class="grid gap-3 sm:grid-cols-3">
          ${[['phone', 'Call', BANK.phone, tel(BANK.phone)], ['wa', 'WhatsApp', 'Chat with us', wa(val(BANK.whatsapp))], ['mail', 'Email', 'Write to us', 'mailto:' + BANK.email]].map(([i, t, v, h]) => `<a href="${h}" class="group flex items-center gap-3 rounded-2xl bg-white/[.05] p-4 ring-1 ring-white/10 transition hover:bg-white/[.09] hover:ring-glow/50"><span class="grid size-10 flex-none place-items-center rounded-xl bg-glow/15 text-glow transition group-hover:bg-glow group-hover:text-night"><span class="block size-[18px]">${ic[i]}</span></span><span class="min-w-0"><span class="block text-[.78rem] text-white/50">${t}</span><span class="block text-[.95rem] font-semibold leading-snug text-white">${v}</span></span></a>`).join('')}
        </div>
      </div>
      <div class="grid grid-cols-2 gap-x-6 gap-y-10 py-14 sm:grid-cols-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div class="col-span-2 sm:col-span-3 lg:col-span-1">
          <a href="./" class="logo rounded-2xl bg-white px-4 py-3 transition hover:-translate-y-0.5" aria-label="${esc(NAME.replace(/ PLC$/, ''))}, home">${logoLockup(true)}</a>
          <address class="mt-6 not-italic leading-relaxed">${BANK.address}<br>${BANK.postal}<br>GhanaPost GPS: ${BANK.gps}</address>
          <ul class="mt-6 flex gap-2">${fb ? `<li><a class="social" href="${fb}" aria-label="Facebook">${ic.fb}</a></li>` : ''}${li ? `<li><a class="social" href="${li}" aria-label="LinkedIn">${ic.li}</a></li>` : ''}${x ? `<li><a class="social" href="${x}" aria-label="X">${ic.x}</a></li>` : ''}<li><a class="social" href="${wa(val(BANK.whatsapp))}" aria-label="WhatsApp">${ic.wa}</a></li></ul>
        </div>
        ${[['Banking', [['Accounts', 'accounts'], ['Loans', 'loans'], ['Insurance', 'insurance'], ['Shares', 'shares'], ['Digital banking', 'digital-banking'], ['Rates and fees', 'rates']]], ['The bank', [['Our story', 'about'], ['Leadership', 'board'], ['In the community', 'community'], ['News', 'news'], ['Investors', 'investors'], ['Reports', 'reports']]], ['Help', [['Contact us', 'contact'], ['Branches', 'branches'], ['Complaints', 'complaints'], ['Security and fraud', 'security'], ['Forms', 'forms'], ['Questions', 'faq']]]].map(([h, l]) => `<div><h2>${h}</h2><ul class="mt-5 grid gap-2.5">${l.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul></div>`).join('')}
      </div>
      <div class="grid gap-6 border-t border-white/10 pt-8 md:grid-cols-[1fr_auto] md:items-center">
        <p class="max-w-[70ch] text-[.88rem] text-white/55">${cf(BANK.licence)} We will never ask for your PIN or password.</p>
        <div class="flex flex-wrap gap-2">${appBadges()}</div>
      </div>
      <div class="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 py-6 text-[.86rem] text-white/50">
        <p>© ${BANK.founded}–2026 ${esc(NAME)}</p>
        <p class="flex flex-wrap gap-x-5 gap-y-2"><a href="privacy">Privacy</a><a href="terms">Terms of use</a><a href="cookies">Cookies</a><a href="complaints">Complaints</a><a href="sitemap">Sitemap</a></p>
      </div>
    </div>
    <p class="wordmark -mb-[.12em] select-none" aria-hidden="true">${esc(LOGO_TOP)}</p>
  </footer>
  <nav class="action-bar" aria-label="Quick actions" data-action-bar>
    <a href="${tel(BANK.phone)}">${ic.phone}Call</a>
    <a href="${wa(val(BANK.whatsapp))}">${ic.wa}WhatsApp</a>
    <a href="branches">${ic.pin}Branches</a>
    <a href="open-account">${ic.user}Open account</a>
  </nav>
  <dialog class="dlg" data-search-dialog aria-label="Search">
    <div class="p-4 md:p-5">
      <form class="flex items-center gap-2" role="search" data-search-form><label class="sr-only" for="site-search">Search the site</label><span class="pointer-events-none -mr-11 ml-4 block size-5 text-muted">${ic.search}</span><input id="site-search" class="input flex-1 !pl-12" type="search" placeholder="Search accounts, loans, branches, forms..." autocomplete="off" data-search-input><button type="button" class="round-btn" data-close-dialog aria-label="Close search">${ic.close}</button></form>
      <div class="mt-3 max-h-[60svh] overflow-y-auto" data-search-results aria-live="polite"></div>
    </div>
  </dialog>
</body>
</html>
`))
}

export function appBadges() {
  const a = BANK.app
  // Official badges: Apple App Store and Google Play marketing artwork (assets/images/badge-*.svg)
  return `<a class="store" href="${val(a.ios)}"${val(a.ios) ? '' : ' aria-disabled="true"'}><img src="./assets/images/badge-app-store.svg" alt="Download on the App Store" width="135" height="40" loading="lazy"></a><a class="store" href="${val(a.android)}"><img src="./assets/images/badge-google-play.svg" alt="Get it on Google Play" width="180" height="53" loading="lazy"></a>`
}

// Inner-page hero, in the homepage hero's language on a cream band: a pill, the title with one word in italic
// serif, the intro and actions on the left; on the right a rounded visual with floating cards that carry the
// page's real facts; and a row of quick links under both. The visual is one of:
//  - photo (img, alt), with extra photos (imgs: [[file, alt], ...]) as small prints over it;
//  - the branch map (map: true, or pin: a branch slug), for pages about where to bank. Pin positions are
//    schematic (the two areas are drawn closer together than they are). The head office pin is gold; with
//    pin, that branch's pin is gold instead;
//  - a soft panel (panel: true, or an icon name), for pages whose floating cards are the visual;
//  - nothing: with no visual and no cards the copy runs full width (forms, tools, legal pages and the like).
// Floating cards are built with the F helpers below and placed in four fixed slots, in order.
// The map's contour lines are one shared file, assets/images/hero-map.svg, written by pages.mjs.
const MAP = { w: 760, h: 640 }
const PIN_AT = { 'head-office': [330, 250], abanse: [380, 300], somanya: [420, 190], kpong: [540, 230], akuse: [570, 330], agormanya: [260, 180], madina: [160, 472], 'ashale-botwe': [250, 522], ashiyie: [310, 472], ashaiman: [400, 547], kakasunaka: [480, 502], zenu: [560, 563] }
const PIN_LABEL = { kakasunaka: 'Kakasunaka', agormanya: 'Agormanya', zenu: 'Zenu' }
const contour = (cx, cy, r, k, seed) => {
  const pts = []
  for (let i = 0; i < 120; i++) {
    const t = i / 120 * Math.PI * 2
    const rr = r * (1 + .16 * Math.sin(3 * t + seed) + .09 * Math.sin(5 * t - seed * 1.7) + .05 * Math.sin(8 * t + k))
    pts.push(`${Math.round(cx + rr * Math.cos(t) * 1.25)} ${Math.round(cy + rr * Math.sin(t))}`)
  }
  return `<path d="M${pts.join('L')}Z" stroke-width="${k % 5 === 4 ? 1.3 : .7}" opacity="${k % 5 === 4 ? .38 : .2}"/>`
}
const hill = (cx, cy, n, step, seed) => Array.from({ length: n }, (_, k) => contour(cx, cy, 30 + k * step, k, seed + k * .18)).join('')
export const heroMapSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP.w} ${MAP.h}"><g fill="none" stroke="#0f9447">${hill(410, 250, 16, 17, 1)}${hill(330, 520, 12, 15, 4)}</g></svg>`
const pinName = (b) => PIN_LABEL[b.slug] || b.name.replace(/ Branch$/, '')
const heroPins = (on) => `<svg class="tp-pins" viewBox="0 0 ${MAP.w} ${MAP.h}" preserveAspectRatio="xMidYMid slice" focusable="false">
  <text x="500" y="118" class="tp-region">${REGIONS.krobo.split(',')[0].toUpperCase()}</text><text x="590" y="622" class="tp-region" text-anchor="end">${REGIONS.accra.toUpperCase()}</text>
  ${BRANCHES.filter((b) => PIN_AT[b.slug]).map((b) => { const [x, y] = PIN_AT[b.slug], hi = on ? b.slug === on : b.type === 'head'; return `<a class="tp-pin${hi ? ' is-on' : ''}" href="branch-${b.slug}" tabindex="-1" transform="translate(${x} ${y})"><circle class="tp-ring" r="${hi ? 18 : 13}"/><circle class="tp-dot" r="${hi ? 9 : 6}"/><text x="${hi ? 16 : 12}" y="4">${esc(pinName(b))}</text></a>` }).join('')}
</svg>`
const pad2 = (n) => String(n).padStart(2, '0')
// Floating cards for the hero visual
export const F = {
  // white card with a small heading and any body
  card: (head, body, cls = '') => `<div class="lx-card ${cls}"><p class="lx-k">${head}</p>${body}</div>`,
  // a list of short points with ticks
  ticks: (head, items) => F.card(head, `<ul class="lx-ticks">${items.map((t) => `<li>${ic.check}<span>${t}</span></li>`).join('')}</ul>`, 'lx-pad'),
  // small labelled tags, e.g. who can apply
  tags: (head, items, note = '') => F.card(head, `<div class="lx-tags">${items.map((t) => `<span>${t}</span>`).join('')}</div>${note ? `<p class="lx-sub lx-note">${note}</p>` : ''}`, 'lx-pad'),
  // one line with an icon, like the homepage's MoMo toast
  toast: (icon, sub, main, tick = false) => `<div class="lx-card toast"><i>${ic[icon] || ''}</i><span><span class="lx-sub">${sub}</span><span class="lx-main">${main}</span></span>${tick ? `<span class="tick">${ic.check}</span>` : ''}</div>`,
  // the green card, with a label and a big value
  bank: (label, big, small = '') => `<div class="bank-card -rotate-[4deg]"><div class="relative flex h-full flex-col"><div class="flex items-center justify-between"><span class="chip-ic"></span><span class="lx-bank-l">${label}</span></div><p class="lx-bank-v">${big}${small ? ` <span>${small}</span>` : ''}</p></div></div>`,
  // a round chip, e.g. the open/closed dot
  chip: (html) => `<div class="lx-chip">${html}</div>`,
  // a question and an answer, as chat bubbles
  q: (text) => `<p class="lx-q">${text}</p>`,
  a: (text) => `<div class="lx-card lx-a"><b>Answer</b>${text}</div>`,
  // a small photo print
  shot: (file) => `<div class="lx-shot">${img(file, '', 'loading="eager"')}</div>`,
  // hours table
  hours: (rows) => F.card('Opening hours', `<table class="lx-hours">${rows.map(([d, h]) => `<tr><td>${d}</td><td>${h}</td></tr>`).join('')}</table>`, 'lx-pad lx-w'),
}
const BOBS = ['bob', 'bob-2', 'bob-3', 'bob']
// Wraps the last word of a plain-text title (or the given word) in the italic serif accent
const accentize = (title, word) => {
  if (word === false || /</.test(title)) return title
  const w = word || title.trim().split(/\s+/).pop()
  const i = title.lastIndexOf(w)
  return i < 0 ? title : `${title.slice(0, i)}<em class="serif">${w}</em>${title.slice(i + w.length)}`
}
export const titleBand = ({ title, intro = '', trail = [], aside = '', eb = '', no = null, pill = null, accent, img: image = '', alt = '', imgs = null, map = false, pin = '', panel = false, floats = [], quick = [], wide = false }) => {
  const kind = map || pin ? 'map' : image ? 'photo' : panel ? 'panel' : floats.length ? 'panel' : ''
  const visual = kind === 'photo' ? `<div class="hx-photo float-in" style="--i:0">${img(image, alt, 'fetchpriority="high" loading="eager"')}</div>`
    : kind === 'map' ? `<div class="lx-panel lx-map float-in" style="--i:0" aria-hidden="true"><img src="./assets/images/hero-map.svg" alt="" width="${MAP.w}" height="${MAP.h}">${heroPins(pin)}</div>`
    : kind === 'panel' ? `<div class="lx-panel float-in" style="--i:0" aria-hidden="true"></div>` : ''
  const cards = [...(imgs || []).slice(0, 2).map(([f]) => F.shot(f)), ...floats].slice(0, 4)
  const tag = pill?.[0] || (no ? `${pad2(no[0])} of ${no[1]}` : eb)
  // Only a linked pill is shown: a bare eyebrow tag repeats what the breadcrumb already says.
  const pillHtml = pill?.[2] ? `<a class="announce hero-in" href="${pill[2]}"><b>${tag}</b><span>${pill[1]}</span>${ic.arrow}</a>` : ''
  return `<section class="page-hero${visual ? ' has-visual' : ''}">
  <span class="lx-grid" aria-hidden="true"></span>
  <div class="wrap lx-wrap">
    <div class="lx-copy">
      ${pillHtml}
      <div class="hero-in${pillHtml ? ' mt-6' : ''}">${crumbs(trail)}</div>
      <h1 class="h-xl mt-3" data-split>${accentize(title, accent)}</h1>
      ${intro ? `<p class="lede mt-6 hero-in" style="--i:3">${intro}</p>` : ''}
      ${aside ? `<div class="mt-8 hero-in" style="--i:4">${aside}</div>` : ''}
    </div>
    ${visual ? `<div class="hx-visual lx-visual lx-v-${kind}${wide ? ' lx-wide' : ''}${cards.some((c) => c.includes('lx-q')) ? ' lx-chat' : ''}">${visual}${cards.map((c, i) => `<div class="float lx-f${i + 1} float-in" style="--i:${i + 2}" aria-hidden="true"><div class="${BOBS[i]}">${c}</div></div>`).join('')}</div>` : ''}
  </div>
  ${quick.length ? `<div class="wrap lx-quick-wrap"><nav class="quick lx-quick" aria-label="Quick links" style="--n:${quick.length}">${quick.map(([i, t, sub, h], k) => `<a href="${h}" class="hero-in" style="--i:${6 + k}"><span class="quick-ic">${ic[i] || ic.arrow}</span><span>${t}<small>${sub}</small></span></a>`).join('')}</nav></div>` : ''}
</section>`
}

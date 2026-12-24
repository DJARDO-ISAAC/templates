// Shared markup for every Folde page: page shell, header, menu, drawers, footer and components.
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { BRAND, CURRENCIES, CATS, PRODUCTS, ANNOUNCEMENTS, SHIPPING } from './data.mjs'

export const T = join(dirname(fileURLToPath(import.meta.url)), '..')

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
export const usd = (n) => `$${Number(n).toLocaleString('en-US')}`
export const price = (n, cls = '') => `<span class="${cls}" data-usd="${n}">${usd(n)}</span>`
export const telHref = (n) => 'tel:' + n.replace(/[^\d+]/g, '')
export const waHref = (n) => 'https://wa.me/' + n.replace(/\D/g, '')

// Image size from the JPEG header, so every <img> gets width/height and no layout shift.
const sizes = {}
export function dims(f) {
  if (sizes[f]) return sizes[f]
  const p = join(T, 'assets/images', f)
  if (!existsSync(p)) return (sizes[f] = [1200, 1500])
  const b = readFileSync(p)
  let i = 2
  while (i < b.length) {
    const m = b[i + 1], len = b.readUInt16BE(i + 2)
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return (sizes[f] = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)])
    i += 2 + len
  }
  return (sizes[f] = [1200, 1500])
}
export const img = (f, alt, attrs = '') => { const [w, h] = dims(f); return `<img src="./assets/images/${f}" alt="${esc(alt)}" width="${w}" height="${h}"${attrs.includes('loading=') ? '' : ' loading="lazy"'} decoding="async"${attrs ? ' ' + attrs : ''}>` }

// ---------- Icons ----------
const S = (d, extra = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"${extra}>${d}</svg>`
const st = (d) => S(`<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</g>`)
export const ic = {
  arrow: st('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  ne: st('<path d="M7 17 17 7M8 7h9v9"/>'),
  back: st('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  up: st('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  bag: st('<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
  search: st('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
  heart: st('<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z"/>'),
  user: st('<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4"/>'),
  close: st('<path d="M6 6l12 12M18 6 6 18"/>'),
  plus: st('<path d="M12 5v14M5 12h14"/>'),
  minus: st('<path d="M5 12h14"/>'),
  chev: st('<path d="m6 9 6 6 6-6"/>'),
  check: st('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  globe: st('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.6 3.5 5.4 3.5 8.5s-1.1 5.9-3.5 8.5c-2.4-2.6-3.5-5.4-3.5-8.5s1.1-5.9 3.5-8.5Z"/>'),
  truck: st('<path d="M3 6.5h10.5v9H3zM13.5 9.5h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'),
  ret: st('<path d="M4 9h11a5 5 0 0 1 0 10H8"/><path d="m8 5-4 4 4 4"/>'),
  leaf: st('<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z"/><path d="M5 19 13 11"/>'),
  pin: st('<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>'),
  needle: st('<path d="M4 20 17.5 6.5a2.1 2.1 0 0 1 3 3L7 23"/><path d="M15 9c-3-1-6 0-8 3"/>'),
  box: st('<path d="M4 8 12 4l8 4v8l-8 4-8-4V8Z"/><path d="m4 8 8 4 8-4M12 12v8"/>'),
  ruler: st('<path d="M3.5 15.5 15.5 3.5l5 5-12 12z"/><path d="m7 12 2 2M10 9l2 2M13 6l2 2"/>'),
  filter: st('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
  mail: st('<path d="M3.5 6.5h17v11h-17z"/><path d="m4 7 8 6 8-6"/>'),
  phone: st('<path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2Z"/>'),
  chat: st('<path d="M4 18.5V6.5h16v10H8.5L4 18.5Z"/><path d="M8.5 10.5h7M8.5 13.5h4"/>'),
  lock: st('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
  star: S('<path fill="currentColor" d="m12 3.6 2.5 5.3 5.8.7-4.3 4 1.1 5.8L12 16.6l-5.1 2.8L8 13.6l-4.3-4 5.8-.7L12 3.6Z"/>'),
  ig: st('<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.9" cy="7.1" r=".6" fill="currentColor"/>'),
  pinterest: st('<circle cx="12" cy="12" r="8.5"/><path d="m10.5 20.3 2-8M9.3 13.6c-.5-1-.4-2.6.6-3.7 1.4-1.4 4.5-1.2 4.9 1 .4 2-1 4.4-2.6 4.2-1-.1-1.3-.9-1.1-1.6"/>'),
  tiktok: st('<path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 4c.6 2.6 2.3 4 5 4.2"/>'),
}

// ---------- Text effects ----------
// Rolling button label: each character rises on hover and a copy rolls up from below (pure CSS).
export const roll = (text) => {
  const chars = [...text]
  return `<span class="roll" aria-hidden="true" style="--n:${chars.length}">${chars.map((c, i) => `<span class="rc" style="--i:${i}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('')}</span><span class="sr-only">${esc(text)}</span>`
}
// Characters that fade in one by one (hero title, eyebrows, footer wordmark). Words never break mid-word.
export const split = (text, cls = 'split') => {
  let i = 0
  const n = [...text.replace(/\s/g, '')].length
  const words = text.split(' ').map((w) => `<span class="sw">${[...w].map((c) => `<span class="sc" style="--i:${i++}">${esc(c)}</span>`).join('')}</span>`).join(' ')
  return `<span class="${cls}" aria-hidden="true" style="--n:${n}">${words}</span><span class="sr-only">${esc(text)}</span>`
}

// Pill button with its separate round arrow, as one link.
export const btn = (label, href, { tone = 'accent', icon = 'ne', cls = '', attrs = '', type } = {}) => {
  const inner = `<span class="btn btn-${tone}">${roll(label)}</span><span class="btn-arrow btn-arrow-${tone}${icon === 'ne' ? ' is-ne' : ''}">${ic[icon]}</span>`
  return type ? `<button type="${type}" class="btn-pair ${cls}" ${attrs}>${inner}</button>` : `<a class="btn-pair ${cls}" href="${href}" ${attrs}>${inner}</a>`
}
export const eyebrow = (t, cls = '') => `<p class="eyebrow ${cls}" data-chars>${split(t)}</p>`
export const head = (eb, title, { center = false, lede = '', cls = '', tag = 'h2', action = '' } = {}) => `<div class="sec-head ${center ? 'sec-head-center' : ''} ${action ? 'sec-head-split' : ''} ${cls}">
  <div class="grid gap-4 ${center ? 'justify-items-center' : ''}">${eb ? eyebrow(eb) : ''}<${tag} class="d-xl">${title}</${tag}>${lede ? `<p class="lede">${lede}</p>` : ''}</div>${action ? `<div class="lg:justify-self-end">${action}</div>` : ''}
</div>`
export const stars = (r, label = true) => `<span class="stars" style="--r:${r}" ${label ? `role="img" aria-label="Rated ${r} out of 5"` : 'aria-hidden="true"'}><span>${ic.star.repeat(5)}</span><span class="stars-on">${ic.star.repeat(5)}</span></span>`
export const crumbs = (trail) => `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="./">Home</a></li>${trail.map(([t, h], i) => `<li>${h && i < trail.length - 1 ? `<a href="${h}">${t}</a>` : `<span aria-current="page">${t}</span>`}</li>`).join('')}</ol></nav>`

// ---------- Product card ----------
export const swatch = ([name, hex]) => `<span class="sw-dot" style="--c:${hex}" title="${esc(name)}"></span>`
export const badge = (p) => p.compareAt ? `<span class="badge badge-sale">Sale</span>` : p.badge ? `<span class="badge${p.badge === 'Low stock' ? ' badge-low' : ''}">${p.badge}</span>` : ''
export const card = (p, { flip = false, eager = false, i = 0 } = {}) => {
  const alt2 = p.img2 ? img(p.img2, '', `class="pcard-img2" style="object-position:${p.pos2 || '50% 50%'}"`) : img(p.img, '', `class="pcard-img2 pcard-zoom" style="object-position:${p.pos}"`)
  const avail = p.sizes.filter((s) => !(p.soldOut || []).includes(s))
  return `<article class="pcard" data-card data-slug="${p.slug}" data-cat="${p.cat}" data-type="${esc(p.type)}" data-price="${p.price}" data-sizes="${esc(p.sizes.join('|'))}" data-colours="${esc(p.colours.map((c) => c[0]).join('|'))}" data-new="${p.badge === 'New' ? 1 : 0}" data-sale="${p.compareAt ? 1 : 0}" data-order="${i}"${flip ? ' data-flip' : ''}>
  <div class="pcard-media">
    <a class="pcard-imgs" href="${p.slug}" tabindex="-1" aria-hidden="true">${img(p.img, '', `class="pcard-img" style="object-position:${p.pos}"${eager ? ' loading="eager"' : ''}`)}${alt2}</a>
    <div class="pcard-badges">${badge(p)}</div>
    <button type="button" class="wish-btn" data-wish="${p.slug}" aria-pressed="false" aria-label="Save ${esc(p.name)} to your wishlist">${ic.heart}</button>
    <div class="quick" data-quick>
      <p class="quick-t">${p.sizes.length > 1 ? 'Quick add, choose a size' : 'Quick add'}</p>
      <div class="quick-sizes">${p.sizes.map((s) => `<button type="button" class="quick-size" data-quick-add="${p.slug}" data-size="${esc(s)}"${(p.soldOut || []).includes(s) ? ' disabled aria-label="' + esc(s) + ', sold out"' : ` aria-label="Add ${esc(p.name)} in size ${esc(s)} to your bag"`}>${esc(s)}</button>`).join('')}</div>
    </div>
    <button type="button" class="quick-toggle" data-quick-toggle aria-label="Quick add ${esc(p.name)}" aria-expanded="false">${ic.plus}</button>
  </div>
  <div class="pcard-body">
    <h3 class="pcard-name"><a href="${p.slug}">${esc(p.name)}</a></h3>
    <p class="pcard-price">${p.compareAt ? `<s class="was">${price(p.compareAt)}</s> ` : ''}${price(p.price, p.compareAt ? 'now' : '')}${p.compareAt ? '<span class="sr-only"> (reduced)</span>' : ''}</p>
    <p class="pcard-colours"><span class="sw-dots">${p.colours.map(swatch).join('')}</span><span class="sr-only">Colours: ${p.colours.map((c) => c[0]).join(', ')}.</span>${p.colours.length > 1 ? `<span aria-hidden="true">${p.colours.length} colours</span>` : ''}${avail.length < p.sizes.length && avail.length ? '' : ''}</p>
  </div>
</article>`
}

// ---------- Shell ----------
const NAV = [['New in', 'new-in'], ['Women', 'women'], ['Men', 'men'], ['Accessories', 'accessories'], ['Journal', 'journal'], ['Our story', 'about']]
const MENU = [['Shop all', 'shop'], ['Women', 'women'], ['Men', 'men'], ['Accessories', 'accessories'], ['Our story', 'about'], ['Journal', 'journal'], ['Help', 'help']]
const FOOT = [
  ['Shop', [['New in', 'new-in'], ['Women', 'women'], ['Men', 'men'], ['Accessories', 'accessories'], ['Sale', 'sale'], ['Shop all', 'shop']]],
  ['Help', [['Help centre', 'help'], ['Shipping and duties', 'shipping'], ['Returns and exchanges', 'returns'], ['Size guide', 'size-guide'], ['Track an order', 'track-order'], ['Contact us', 'contact']]],
  ['Folde', [['Our story', 'about'], ['Journal', 'journal'], ['Care guide', 'how-to-wash-wool'], ['Your account', 'account'], ['Wishlist', 'wishlist']]],
]

const currencySelect = (id) => `<label class="cur" for="${id}"><span class="sr-only">Country and currency</span>${ic.globe}<select id="${id}" data-currency>${CURRENCIES.map((c) => `<option value="${c.code}">${esc(c.label)}</option>`).join('')}</select>${ic.chev}</label>`

export const catalog = () => JSON.stringify({
  free: BRAND.freeShipping,
  zones: SHIPPING.map(({ zone, standard, express, cost, expressCost, countries }) => ({ zone, standard, express, cost, expressCost, countries })),
  currencies: CURRENCIES.map(({ code, locale, rate }) => ({ code, locale, rate })),
  products: Object.fromEntries(PRODUCTS.map((p) => [p.slug, { n: p.name, p: p.price, c: p.compareAt || 0, i: p.img, o: p.pos, cat: CATS[p.cat].name, t: p.type, col: p.colours, s: p.sizes, x: p.soldOut || [], b: p.badge || '', f: p.fabric.split(',')[0] }])),
}).replace(/</g, '\\u003c')

export function page({ file, title, description, body, hero = false, current = '', bodyClass = '' }) {
  const fullTitle = file === 'index' ? `${BRAND.name} | ${BRAND.tagline}` : `${title} | ${BRAND.name}`
  const nav = NAV.map(([t, h]) => `<li><a class="nav-link${h === current ? ' is-current' : ''}" href="${h}"${h === current ? ' aria-current="page"' : ''}>${roll(t)}</a></li>`).join('')
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(fullTitle)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#1d211c">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${BRAND.name}">
  <meta property="og:title" content="${esc(fullTitle)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="./assets/images/hero-field.jpg">
  <link rel="icon" href="./assets/images/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="./assets/fonts/fraunces-variable.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="./assets/fonts/hanken-grotesk-variable.woff2" as="font" type="font/woff2" crossorigin>
  <script>document.documentElement.classList.add('js')</script>
  <link rel="stylesheet" href="./css/styles.css">
  <script src="./js/main.js" defer></script>
</head>
<body class="${hero ? 'has-hero' : ''} ${bodyClass}">
  <a href="#main" class="skip">Skip to content</a>
  <header class="site-header" data-header>
    <div class="announce">
      <div class="wrap announce-in">
        <div class="announce-msgs" data-rotate aria-live="off">${ANNOUNCEMENTS.map((a, i) => `<p class="announce-msg${i ? '' : ' is-on'}">${a.replace(`$${BRAND.freeShipping}`, price(BRAND.freeShipping))}</p>`).join('')}</div>
        <div class="announce-tools"><a href="help">Help</a>${currencySelect('cur-top')}</div>
      </div>
    </div>
    <div class="bar">
      <div class="wrap bar-in">
        <a href="./" class="logo" aria-label="${BRAND.name}, home">${BRAND.name}</a>
        <nav class="nav" aria-label="Main"><ul>${nav}</ul></nav>
        <div class="tools">
          <button type="button" class="tool" data-open-search aria-label="Search">${ic.search}</button>
          <a class="tool hide-sm" href="account" aria-label="Your account">${ic.user}</a>
          <a class="tool hide-sm" href="wishlist" aria-label="Wishlist">${ic.heart}<span class="tool-count" data-wish-count hidden>0</span></a>
          <button type="button" class="tool" data-open-cart aria-label="Your bag" aria-haspopup="dialog">${ic.bag}<span class="tool-count" data-cart-count hidden>0</span></button>
          <button type="button" class="menu-btn" data-menu-button aria-controls="menu" aria-expanded="false" aria-label="Open menu"><span class="menu-lines"><i></i><i></i></span></button>
        </div>
      </div>
    </div>
  </header>

  <div class="menu" id="menu" data-menu-panel>
    <div class="wrap menu-in">
      <nav class="menu-nav" aria-label="Menu"><ul>${MENU.map(([t, h], i) => `<li><a class="menu-link" href="${h}" style="--i:${i}"><span class="menu-mask"><span>${t}</span></span></a></li>`).join('')}</ul></nav>
      <div class="menu-side">
        <a class="menu-feature" href="new-in">${img('hero-trench.jpg', '', 'class="menu-feature-img"')}<span class="menu-feature-t">New in<small>Autumn and winter pieces</small></span></a>
        <div class="menu-meta">
          <p><a href="mailto:${BRAND.email}">${BRAND.email}</a></p>
          <p><a href="${telHref(BRAND.phone)}">${BRAND.phone}</a></p>
          ${currencySelect('cur-menu')}
        </div>
      </div>
    </div>
  </div>

  <main id="main" tabindex="-1">
${body}
  </main>

  <footer class="site-footer on-dark" data-footer>
    <div class="wrap">
      <div class="foot-top">
        <div class="foot-news">
          <h2 class="d-md">Letters from the studio</h2>
          <p>New pieces, care guides and the odd story from the workshops, about twice a month. Get 10% off your first order when you join.</p>
          <form class="news-form" data-inline-form data-success="Thank you. Check your inbox for your 10% code." novalidate>
            <label for="news-foot" class="sr-only">Email address</label>
            <input id="news-foot" class="input" type="email" name="email" autocomplete="email" placeholder="Your email address" required>
            <button class="news-btn" type="submit" aria-label="Sign up">${ic.arrow}</button>
            <p class="news-msg" data-inline-msg role="status"></p>
          </form>
          <p class="foot-contact"><a href="mailto:${BRAND.email}">${BRAND.email}</a><a href="${telHref(BRAND.phone)}">${BRAND.phone}</a></p>
          <ul class="socials">
            <li><a class="social" href="${BRAND.social.instagram}" aria-label="Instagram">${ic.ig}${ic.ig}</a></li>
            <li><a class="social" href="${BRAND.social.pinterest}" aria-label="Pinterest">${ic.pinterest}${ic.pinterest}</a></li>
            <li><a class="social" href="${BRAND.social.tiktok}" aria-label="TikTok">${ic.tiktok}${ic.tiktok}</a></li>
          </ul>
        </div>
        <div class="foot-cols">${FOOT.map(([t, links], c) => `<nav class="foot-col" aria-label="${t}"><h2 class="foot-h">${t}</h2><ul>${links.map(([lt, h], i) => `<li><a class="foot-link" href="${h}"><span><em>${String(c * 6 + i + 1).padStart(2, '0')}</em> / ${lt}</span>${ic.arrow}</a></li>`).join('')}</ul></nav>`).join('')}</div>
      </div>
    </div>
    <p class="wordmark" aria-hidden="true" data-wordmark>${[...BRAND.name.toUpperCase()].map((c, i, a) => `<span style="--d:${Math.abs(i - (a.length - 1) / 2)}">${c}</span>`).join('')}</p>
    <div class="wrap foot-bottom">
      <p>© <span data-year>2026</span> ${BRAND.legal} · ${BRAND.address.join(', ')}</p>
      <ul class="pay" aria-label="Payment methods we accept">${['Visa', 'Mastercard', 'Amex', 'PayPal', 'Apple Pay', 'Google Pay'].map((m) => `<li>${m}</li>`).join('')}</ul>
      <p class="foot-legal"><a href="privacy">Privacy</a><a href="terms">Terms</a><a href="cookies">Cookies</a>${currencySelect('cur-foot')}<a href="#main" class="to-top" data-top>${roll('Back to top')}${ic.up}</a></p>
    </div>
  </footer>

  <dialog class="drawer" id="cart-drawer" aria-labelledby="cart-title" data-drawer>
    <div class="drawer-head"><h2 id="cart-title" class="d-sm">Your bag <span class="drawer-count" data-cart-count-text></span></h2><button type="button" class="round" data-close-dialog aria-label="Close your bag">${ic.close}</button></div>
    <div class="ship-bar" data-ship-bar><p data-ship-text></p><span class="ship-track"><span data-ship-fill></span></span></div>
    <div class="drawer-body" data-cart-items></div>
    <div class="drawer-foot" data-cart-foot>
      <p class="row"><span>Subtotal</span><strong data-cart-subtotal></strong></p>
      <p class="fine">Shipping and any duties are worked out at checkout.</p>
      ${btn('Go to checkout', 'checkout', { tone: 'brand', icon: 'arrow', cls: 'w-full' })}
      <a class="text-link center" href="cart">View your bag</a>
    </div>
  </dialog>

  <dialog class="search" id="search" aria-label="Search the shop" data-search>
    <div class="wrap">
      <form class="search-form" role="search" action="shop">
        ${ic.search}<label for="q" class="sr-only">Search for clothes and accessories</label>
        <input id="q" name="q" type="search" placeholder="Search linen, knitwear, coats…" autocomplete="off" data-search-input>
        <button type="button" class="round" data-close-dialog aria-label="Close search">${ic.close}</button>
      </form>
      <p class="search-hint" data-search-hint>Popular: <a href="shop?q=linen">linen</a> <a href="shop?q=knit">knitwear</a> <a href="shop?q=coat">coats</a> <a href="shop?q=tee">tees</a></p>
      <div class="search-results" data-search-results aria-live="polite"></div>
    </div>
  </dialog>

  <div class="toast" data-toast role="status" aria-live="polite"></div>
  <script type="application/json" id="catalog">${catalog()}</script>
</body>
</html>
`
  writeFileSync(join(T, file + '.html'), html)
}

// Writes every Folde page. Run from the Looq folder:  node templates/folde/_build/gen.mjs
import { BRAND, CATS, PRODUCTS, productBy, REVIEWS, HOME_REVIEWS, MAKERS, POSTS, FAQS, VALUES, SHIPPING, COUNTRIES, CURRENCIES } from './data.mjs'
import { page, esc, img, ic, btn, eyebrow, head, split, roll, card, price, stars, crumbs, swatch, telHref, waHref, usd } from './ui.mjs'

const money = (t) => String(t).replace(/\$(\d+)/g, (_, n) => price(Number(n)))
const fmtDate = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
const by = (...slugs) => slugs.map(productBy)
let pages = 0
const write = (o) => { page(o); pages++ }

// ---------- Shared sections ----------
const acc = (q, a, open = false) => `<details class="acc"${open ? ' open' : ''}><summary><span>${q}</span><span class="acc-ic" aria-hidden="true">${ic.plus}</span></summary><div class="acc-body"><div>${a}</div></div></details>`
const valueIcon = (k) => ic[k] || ic.leaf

const marquee = (items, cls = '') => {
  const row = items.map((t) => `<span class="mq-item">${t}</span><span class="mq-dot" aria-hidden="true"></span>`).join('')
  return `<div class="marquee ${cls}" data-marquee><div class="mq-track"><div class="mq-row">${row}</div><div class="mq-row" aria-hidden="true">${row}</div></div></div>`
}

const postCard = (p, i = 0) => `<article class="post-card" data-slide-item style="--i:${i}">
  <a class="post-img" href="${p.slug}" tabindex="-1" aria-hidden="true">${img(p.img, '')}</a>
  <div class="post-body">
    <p class="post-meta">${p.cat} · ${p.mins} min read</p>
    <h3 class="d-sm"><a href="${p.slug}">${p.title}</a></h3>
    <p>${p.excerpt}</p>
    ${btn('Read the story', p.slug, { cls: 'mt-auto', attrs: `aria-label="Read the story: ${esc(p.title)}"` })}
  </div>
</article>`

const ctaBand = (title = 'Dress for the next ten years', text = 'Start with one piece you will reach for every week. If it is not right, send it back within 30 days, free.', label = 'Shop new in', href = 'new-in') => `<section class="cta" data-cta>
  <div class="cta-img cta-img-l">${img('p-straw-hat.jpg', 'A woven straw hat on the grass')}</div>
  <div class="cta-img cta-img-r">${img('p-scarf.jpg', 'A moss-green wool scarf on a hook', 'style="object-position:30% 40%"')}</div>
  <div class="wrap cta-in">
    <div class="cta-badge" aria-hidden="true">${ic.leaf}</div>
    <h2 class="d-xl">${title}</h2>
    <p class="lede">${text}</p>
    ${btn(label, href, { tone: 'night' })}
  </div>
</section>`

const faqBlock = (items, aside = true) => `<section class="sec sec-alt">
  <div class="wrap faq-grid">
    <div>
      ${head('Help', 'Questions, <em>answered</em>')}
      ${aside ? `<div class="help-card" data-reveal>
        <h3 class="d-sm">Still have a question?</h3>
        <p>Our customer care team answers every email within one working day, in English, Portuguese, Spanish or French.</p>
        <p>${BRAND.serviceHours}.</p>
        ${btn('Contact us', 'contact')}
      </div>` : ''}
    </div>
    <div class="acc-list" data-faq-group>${items.map(([q, a], i) => acc(q, `<p>${money(a)}</p>`, i === 0)).join('')}</div>
  </div>
</section>`

// ---------- Home ----------
const HERO = [
  ['hero-field.jpg', 'Three models in relaxed beige suits standing in a wheat field under a pale sky', '50% 40%'],
  ['hero-dunes.jpg', 'Three people in stone-coloured overcoats standing among sandy hills', '50% 45%'],
  ['hero-trench.jpg', 'A woman in a brown trench coat in low autumn sun, her shadow on a warm wall', '60% 35%'],
]
const best = { women: by('relaxed-linen-shirt', 'tie-back-linen-dress', 'pleated-wide-leg-trouser', 'fine-merino-crew'), men: by('heavyweight-cotton-tee', 'canvas-chore-jacket', 'band-collar-linen-shirt', 'cable-knit-jumper'), accessories: by('canvas-market-tote', 'brushed-wool-scarf', 'woven-straw-hat', 'linen-vest-top') }

write({ file: 'index', hero: true, title: 'Home', description: `${BRAND.name}: ${BRAND.tagline.toLowerCase()}, made in small workshops in Portugal and shipped worldwide with duties included.`, body: `
<section class="hero on-photo" data-hero>
  <div class="hero-media" data-hero-media>${HERO.map(([f, a, pos], i) => `<figure class="hero-slide${i ? '' : ' is-on'}" data-hero-slide id="hero-slide-${i}" role="tabpanel" aria-label="${i + 1} of ${HERO.length}">${img(f, a, `style="object-position:${pos}"${i ? '' : ' loading="eager" fetchpriority="high"'}`)}</figure>`).join('')}</div>
  <div class="wrap hero-in">
    <div class="hero-left">
      <h1 class="hero-title" data-chars-load>${split('Worn well')}<span class="sr-only">: ${BRAND.tagline.toLowerCase()}</span></h1>
      <div class="hero-thumbs" role="tablist" aria-label="Choose a photo">${HERO.map(([f], i) => `<button type="button" class="hero-thumb${i ? '' : ' is-on'}" role="tab" aria-selected="${i ? 'false' : 'true'}" aria-controls="hero-slide-${i}" data-hero-thumb="${i}">${img(f, '', 'width="120" height="80"')}<span class="sr-only">Photo ${i + 1}</span><i class="hero-prog"></i></button>`).join('')}</div>
    </div>
    <div class="hero-right" data-rise>
      <p class="hero-kicker">Linen, cotton and wool, made to last</p>
      <p class="hero-copy">${BRAND.intro}</p>
      ${btn('Shop new in', 'new-in')}
    </div>
  </div>
</section>

${marquee([`Free worldwide shipping over ${price(BRAND.freeShipping)}`, 'Duties included in the EU, UK, US, Canada and Australia', 'Free 30-day returns', 'Linen, organic cotton and wool', 'Made in Portugal', 'Free repairs for two years'], 'mq-dark')}

<section class="sec">
  <div class="wrap about-grid">
    <div>
      ${head('Our approach', 'Fewer, better <em>clothes</em>', { lede: 'We make around twenty pieces a season, in fabrics that soften with wear, and we keep making the ones you love instead of replacing them every few months.' })}
      <div class="fact-grid" data-flip-in>${[['Since 2016', 'Designing from our studio in Lisbon'], ['2 workshops', 'Family-run, in Guimarães and Barcelos'], ['80 to 200', 'Pieces in each batch, so little is wasted'], ['60+ countries', 'Delivered with tracking, in plastic-free parcels']].map(([t, d], i) => `<div class="fact" style="--i:${i}"><p class="fact-t">${t}</p><p>${d}</p></div>`).join('')}</div>
    </div>
    <div class="about-imgs">
      <figure class="ph ph-tall" data-parallax>${img('about-forest.jpg', 'A woman in a pale linen dress standing beside a tree in a sunlit forest', 'style="object-position:55% 50%"')}</figure>
      <figure class="ph" data-parallax>${img('make-sewing.jpg', 'Hands guiding fabric through an overlocker in a sewing workshop')}</figure>
      <figure class="ph" data-parallax>${img('make-cutting.jpg', 'A hand cutting cloth with tailor’s shears on a cutting table')}</figure>
    </div>
  </div>
</section>

<section class="sec on-dark">
  <div class="wrap">
    ${head('Best-loved', 'Pieces our customers <em>reorder</em>', { center: true })}
    <div class="tabs" data-tabs>
      <div class="tab-list" role="tablist" aria-label="Best-loved pieces">${Object.keys(best).map((k, i) => `<button type="button" role="tab" class="tab${i ? '' : ' is-on'}" id="tab-${k}" aria-controls="panel-${k}" aria-selected="${i ? 'false' : 'true'}"${i ? ' tabindex="-1"' : ''}>${CATS[k].name}</button>`).join('')}</div>
      ${Object.entries(best).map(([k, list], i) => `<div class="tab-panel grid-4" role="tabpanel" id="panel-${k}" aria-labelledby="tab-${k}"${i ? ' hidden' : ''}>${list.map((p) => card(p, { flip: true })).join('')}</div>`).join('')}
    </div>
    <div class="center mt-14">${btn('Shop all clothing', 'shop')}</div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    ${head('Shop by category', 'Find your <em>everyday</em>', { center: true })}
    <div class="cat-grid">${Object.entries(CATS).map(([k, c], i) => `<article class="cat-card" data-slide-item style="--i:${i}">
      <div class="cat-top">${btn(`Shop ${c.name.toLowerCase()}`, k, { attrs: `aria-label="Shop ${c.name.toLowerCase()}"` })}<h3 class="d-sm"><a href="${k}" tabindex="-1">${c.title}</a></h3><p>${c.intro}</p></div>
      <a class="cat-img" href="${k}" tabindex="-1" aria-hidden="true">${img(c.img, '')}</a>
    </article>`).join('')}</div>
  </div>
</section>

<section class="sec sec-cream">
  <div class="wrap">
    ${head('Reviews', 'What our customers <em>say</em>')}
    <div class="rev-grid">
      ${HOME_REVIEWS.slice(0, 2).map((r, i) => `<figure class="rev" data-slide-item style="--i:${i}">${stars(5)}<blockquote>“${r.text}”</blockquote><figcaption><strong>${r.name}</strong><span>${r.where} · ${r.item}</span></figcaption></figure>`).join('')}
      <div class="rev-stat" data-slide-item style="--i:2">${img('journal-rail.jpg', '')}<p class="rev-stat-t">Free returns</p><p class="rev-stat-n">30 days</p><p>to return or exchange, from most countries</p></div>
      <div class="rev-stat" data-slide-item style="--i:3">${img('make-rolls.jpg', '')}<p class="rev-stat-t">Free repairs</p><p class="rev-stat-n">2 years</p><p>of mending for every piece we make</p></div>
      ${HOME_REVIEWS.slice(2).map((r, i) => `<figure class="rev" data-slide-item style="--i:${i + 4}">${stars(5)}<blockquote>“${r.text}”</blockquote><figcaption><strong>${r.name}</strong><span>${r.where} · ${r.item}</span></figcaption></figure>`).join('')}
    </div>
  </div>
</section>

<section class="sec on-dark">
  <div class="wrap">
    ${head('Why Folde', 'Made for every day, for <em>years</em>')}
    <div class="bento" data-move>
      <div class="bento-card bento-a" data-move-from="right">${valueIcon(VALUES[0].ic)}<h3 class="d-sm">${VALUES[0].t}</h3><p>${VALUES[0].d}</p></div>
      <div class="bento-card bento-b" data-move-from="left">${valueIcon(VALUES[1].ic)}<h3 class="d-sm">${VALUES[1].t}</h3><p>${VALUES[1].d}</p></div>
      <div class="bento-card bento-c bento-photo" data-move-from="left">${img('make-workshop.jpg', 'A tailor laying out dark cloth on a cutting table in a bright workshop', 'style="object-position:40% 50%"')}<div><h3 class="d-sm">${VALUES[2].t}</h3><p>${VALUES[2].d}</p></div></div>
      <div class="bento-card bento-d bento-photo" data-move-from="right">${img('make-rolls.jpg', 'Rolls of undyed linen and cotton fabric on a wooden table')}<div><h3 class="d-sm">${VALUES[3].t}</h3><p>${VALUES[3].d}</p></div></div>
    </div>
  </div>
</section>

<section class="sec sec-cream">
  <div class="wrap">
    ${head('Worn well', 'How you wear <em>Folde</em>', { center: true, lede: 'Photos from customers in Lisbon, Seoul, Accra and Brooklyn. Tag <a class="text-link" href="' + BRAND.social.instagram + '">@folde</a> to be featured.' })}
    <div class="gal" data-gallery>
      <div class="gal-col gal-c1"><figure class="gal-box" data-gal style="--d:2">${img('worn-3.jpg', 'A woman in a beige coat walking with her eyes closed in the sun')}</figure></div>
      <div class="gal-col gal-c2"><figure class="gal-box h-a" data-gal style="--d:1">${img('worn-1.jpg', 'A woman in a black blazer and cream trousers walking down a city street')}</figure><div class="gal-box gal-tile tile-night" data-gal style="--d:1">${ic.ig}<p class="gal-n">@folde</p><p>Tag us to be featured</p></div></div>
      <div class="gal-col gal-c3"><div class="gal-pair"><figure class="gal-box h-b" data-gal style="--d:0">${img('worn-4.jpg', 'A woman in a white shirt and plaid trousers stretching against a stone wall')}</figure><figure class="gal-box h-b" data-gal style="--d:0">${img('worn-6.jpg', 'A person in a cream knit and beige trousers against a concrete wall')}</figure></div><figure class="gal-box h-c" data-gal style="--d:0">${img('worn-7.jpg', 'Three men in beige trench coats on a windy beach', 'style="object-position:50% 40%"')}</figure></div>
      <div class="gal-col gal-c4"><div class="gal-box gal-tile tile-accent" data-gal style="--d:1"><p class="gal-n">60+</p><p>countries we deliver to</p></div><figure class="gal-box h-a" data-gal style="--d:1">${img('worn-2.jpg', 'A woman in a white dress and black blazer on a tree-lined street')}</figure></div>
      <div class="gal-col gal-c5"><figure class="gal-box" data-gal style="--d:2">${img('worn-5.jpg', 'Two friends in dark, relaxed clothes leaning on a grey wall in the sun')}</figure></div>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    ${head('The makers', 'The people who <em>make it</em>', { center: true })}
    <div class="team-grid">${MAKERS.map((m, i) => `<article class="maker" tabindex="0" data-slide-item style="--i:${i}">${img(m.img, m.alt)}<div class="maker-info"><h3 class="d-sm">${m.name}</h3><p class="maker-role">${m.role} · ${m.where}</p><p>${m.note}</p></div></article>`).join('')}</div>
  </div>
</section>

${faqBlock([...FAQS['Orders and delivery'].slice(0, 3), ...FAQS['Returns and exchanges'].slice(0, 2), FAQS['Products and care'][2]])}

<section class="sec">
  <div class="wrap">
    ${head('Journal', 'Notes from the <em>studio</em>', { action: btn('Read the journal', 'journal') })}
    <div class="post-grid">${POSTS.slice(0, 3).map(postCard).join('')}</div>
  </div>
</section>

${ctaBand()}
` })

// ---------- Collections ----------
const filterDrawer = (list) => {
  const types = [...new Set(list.map((p) => p.type))]
  const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XS/S', 'M/L', '28', '30', '32', '34', '36', '38', 'S/M', 'L/XL', 'One size']
  const sz = sizeOrder.filter((s) => list.some((p) => p.sizes.includes(s)))
  const cols = [...new Map(list.flatMap((p) => p.colours).map((c) => [c[0], c])).values()]
  const group = (legend, name, opts, type = 'checkbox') => `<fieldset class="fgroup"><legend>${legend}</legend><div class="fopts fopts-${name}">${opts.map(([v, label, extra = ''], i) => `<label class="fopt"><input type="${type}" name="${name}" value="${esc(v)}"${type === 'radio' && i === 0 ? ' checked' : ''}><span>${extra}${label}</span></label>`).join('')}</div></fieldset>`
  return `<dialog class="drawer drawer-left" id="filters" aria-labelledby="filters-title" data-drawer>
  <form class="filter-form" data-filters>
    <div class="drawer-head"><h2 id="filters-title" class="d-sm">Filter and sort</h2><button type="button" class="round" data-close-dialog aria-label="Close filters">${ic.close}</button></div>
    <div class="drawer-body">
      ${group('Sort by', 'sort', [['featured', 'Featured'], ['new', 'Newest'], ['low', 'Price, low to high'], ['high', 'Price, high to low']], 'radio')}
      ${types.length > 1 ? group('Category', 'type', types.map((t) => [t, t])) : ''}
      ${group('Size', 'size', sz.map((s) => [s, s]))}
      ${group('Colour', 'colour', cols.map(([n, hex]) => [n, n, `<i class="sw-dot" style="--c:${hex}"></i>`]))}
      ${group('Price', 'price', [['', 'Any price'], ['0-75', `Under ${usd(75)}`], ['75-150', `${usd(75)} to ${usd(150)}`], ['150-250', `${usd(150)} to ${usd(250)}`], ['250-9999', `Over ${usd(250)}`]], 'radio')}
    </div>
    <div class="drawer-foot drawer-foot-row"><button type="reset" class="btn btn-line">Clear all</button><button type="button" class="btn btn-brand" data-close-dialog data-filter-apply><span>Show <span data-filter-count>${list.length}</span> pieces</span></button></div>
  </form>
</dialog>`
}

const COLL = [
  { file: 'shop', title: 'Shop all', h: 'Shop all', intro: 'Every piece in the collection, in linen, organic cotton and wool.', list: PRODUCTS, img: 'hero-dunes.jpg', alt: 'Three people in stone-coloured overcoats among sandy hills' },
  { file: 'new-in', title: 'New in', h: 'New in', intro: 'The latest pieces from our Lisbon studio, plus this season’s colours of the ones you reorder most.', list: [...PRODUCTS.filter((p) => p.badge === 'New'), ...by('belted-wool-coat', 'fine-merino-crew', 'wool-wrap-overcoat', 'chunky-wool-jumper')], img: 'hero-trench.jpg', alt: 'A woman in a brown trench coat in low autumn sun' },
  { file: 'women', cat: 'women', list: PRODUCTS.filter((p) => p.cat === 'women') },
  { file: 'men', cat: 'men', list: PRODUCTS.filter((p) => p.cat === 'men') },
  { file: 'accessories', cat: 'accessories', list: PRODUCTS.filter((p) => p.cat === 'accessories') },
  { file: 'sale', title: 'Sale', h: 'Sale', intro: 'The last of some colours, reduced while they last. Sale pieces can be returned like everything else.', list: PRODUCTS.filter((p) => p.compareAt), img: 'hero-field.jpg', alt: 'Three models in relaxed beige suits in a wheat field' },
]
const chips = [['shop', 'All'], ['new-in', 'New in'], ['women', 'Women'], ['men', 'Men'], ['accessories', 'Accessories'], ['sale', 'Sale']]
for (const c of COLL) {
  const cat = c.cat && CATS[c.cat]
  const title = cat ? cat.title : c.title
  const h1 = cat ? cat.name : c.h
  write({ file: c.file, current: c.file, title, description: `${title} from ${BRAND.name}: ${(cat ? cat.intro : c.intro).toLowerCase()} Free worldwide shipping over $${BRAND.freeShipping}.`, body: `
<section class="page-head">
  <div class="wrap coll-head">
    <div>
      ${crumbs([[h1]])}
      <h1 class="d-hero mt-4" data-chars-load>${split(h1)}</h1>
      <p class="lede mt-5">${cat ? cat.intro : c.intro}</p>
      <nav class="chips mt-7" aria-label="Collections">${chips.map(([h, t]) => `<a class="chip${h === c.file ? ' is-on' : ''}" href="${h}"${h === c.file ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
    </div>
    <figure class="coll-img ph" data-parallax>${img(cat ? cat.img : c.img, cat ? cat.alt : c.alt, `loading="eager" style="object-position:${cat ? cat.pos || '50% 30%' : '50% 40%'}"`)}</figure>
  </div>
</section>
<section class="pb-24" data-collection>
  <div class="wrap">
    <div class="toolbar">
      <button type="button" class="btn btn-line btn-sm" data-open-dialog="filters">${ic.filter}<span>Filter and sort</span><span class="fbadge" data-filter-badge hidden></span></button>
      <p class="count" data-count-text aria-live="polite">${c.list.length} pieces</p>
      <div class="density" role="group" aria-label="Products per row"><button type="button" data-density="2" aria-pressed="false">2</button><button type="button" data-density="3" aria-pressed="true">3</button><button type="button" data-density="4" aria-pressed="false">4</button></div>
    </div>
    <p class="q-note" data-q-note hidden></p>
    <div class="active-filters" data-active-filters></div>
    <div class="grid-prod" data-grid data-cols="3">${c.list.map((p, i) => card(p, { i, eager: i < 3 })).join('')}</div>
    <div class="empty" data-empty hidden><h2 class="d-md">Nothing matches those filters</h2><p>Try removing a size or colour, or browse the whole collection.</p><div class="flex flex-wrap gap-3 justify-center"><button type="button" class="btn btn-brand" data-clear-filters>Clear filters</button><a class="btn btn-line" href="shop">Shop all</a></div></div>
  </div>
</section>
${filterDrawer(c.list)}
` })
}

// ---------- Product pages ----------
const sizeTable = (cat) => cat === 'men'
  ? { head: ['Size', 'Chest', 'Waist', 'UK/US', 'EU'], rows: [['S', [92, 97], [76, 81], '36', '46'], ['M', [98, 103], [82, 87], '38–40', '48–50'], ['L', [104, 109], [88, 93], '42', '52'], ['XL', [110, 116], [94, 100], '44', '54'], ['XXL', [117, 123], [101, 108], '46', '56']] }
  : { head: ['Size', 'Bust', 'Waist', 'UK', 'US', 'EU'], rows: [['XS', [80, 83], [62, 65], '6', '2', '34'], ['S', [84, 88], [66, 70], '8', '4', '36'], ['M', [89, 93], [71, 75], '10', '6', '38'], ['L', [94, 99], [76, 81], '12', '8', '40'], ['XL', [100, 106], [82, 88], '14', '10', '42']] }
const range = ([a, b]) => `<span data-cm="${a}–${b}">${a}–${b}</span>`
const sizeGuideTables = () => ['women', 'men'].map((k) => { const t = sizeTable(k); return `<div class="tbl-wrap"><table class="tbl"><caption>${CATS[k].name}’s sizes, body measurements</caption><thead><tr>${t.head.map((h, i) => `<th scope="col">${h}${i === 1 || i === 2 ? ' <span data-unit>(cm)</span>' : ''}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr><th scope="row">${r[0]}</th><td>${range(r[1])}</td><td>${range(r[2])}</td>${r.slice(3).map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` }).join('')
const unitToggle = `<div class="unit" role="group" aria-label="Units"><button type="button" data-unit-btn="cm" aria-pressed="true">cm</button><button type="button" data-unit-btn="in" aria-pressed="false">inches</button></div>`

for (const p of PRODUCTS) {
  const cat = CATS[p.cat]
  const related = PRODUCTS.filter((x) => x.slug !== p.slug && (x.cat === p.cat || x.cat === 'accessories')).sort((a, b) => (a.cat === p.cat ? 0 : 1) - (b.cat === p.cat ? 0 : 1)).slice(0, 4)
  const gallery = [[p.img, p.alt, p.pos, ''], p.img2 ? [p.img2, `${p.name}, on a hanger`, '50% 50%', ''] : [p.img, `${p.name}, close view of the fabric`, p.pos, 'zoom']]
  const total = p.reviews
  const stock = p.sizes.length > 1 ? p.sizes : p.sizes
  write({ file: p.slug, current: p.cat, title: `${p.name}`, description: `${p.name} in ${p.fabric.split(',')[0].toLowerCase()}. ${p.summary} Free worldwide shipping over $${BRAND.freeShipping}, free 30-day returns.`, bodyClass: 'pdp-page', body: `
<section class="pdp" data-pdp="${p.slug}">
  <div class="wrap pdp-grid">
    <div class="pdp-gallery" data-gallery-viewer>
      <div class="pdp-stage">${gallery.map(([f, a, pos, z], i) => `<figure class="pdp-slide${i ? '' : ' is-on'}${z ? ' is-zoom' : ''}" data-pdp-slide>${img(f, a, `style="object-position:${pos}"${i ? '' : ' loading="eager" fetchpriority="high"'}`)}</figure>`).join('')}
        <div class="pcard-badges">${p.compareAt ? '<span class="badge badge-sale">Sale</span>' : p.badge ? `<span class="badge${p.badge === 'Low stock' ? ' badge-low' : ''}">${p.badge}</span>` : ''}</div>
      </div>
      <div class="pdp-thumbs" role="group" aria-label="Product photos">${gallery.map(([f, a, pos, z], i) => `<button type="button" class="pdp-thumb${i ? '' : ' is-on'}${z ? ' is-zoom' : ''}" data-pdp-thumb="${i}" aria-pressed="${i ? 'false' : 'true'}" aria-label="Show photo ${i + 1}: ${esc(a)}">${img(f, '', `style="object-position:${pos}"`)}</button>`).join('')}</div>
    </div>
    <div class="pdp-info">
      ${crumbs([[cat.name, p.cat], [p.type], [p.name]].filter((x, i) => i !== 1))}
      <h1 class="d-xl mt-5">${p.name}</h1>
      <p class="pdp-price mt-4">${p.compareAt ? `<s class="was">${price(p.compareAt)}</s> ` : ''}${price(p.price, p.compareAt ? 'now' : '')}${p.compareAt ? '<span class="sr-only"> (reduced)</span>' : ''}</p>
      <p class="fine">Duties included for the EU, UK, US, Canada and Australia.</p>
      <a class="pdp-rating" href="#reviews">${stars(p.rating)}<span>${p.rating} · ${total} reviews</span></a>
      <p class="pdp-summary">${p.summary}</p>
      <form class="pdp-form" data-add-form novalidate>
        <fieldset class="opt">
          <legend>Colour: <strong data-colour-name>${p.colours[0][0]}</strong></legend>
          <div class="swatches">${p.colours.map(([n, hex], i) => `<label class="swatch" title="${esc(n)}"><input type="radio" name="colour" value="${esc(n)}"${i ? '' : ' checked'}><span style="--c:${hex}"></span><b class="sr-only">${esc(n)}</b></label>`).join('')}</div>
        </fieldset>
        <fieldset class="opt">
          <legend class="opt-row"><span>Size${p.sizes.length === 1 ? `: <strong>${p.sizes[0]}</strong>` : ''}</span>${p.cat !== 'accessories' ? `<button type="button" class="text-link" data-open-dialog="size-guide">${ic.ruler}Size guide</button>` : ''}</legend>
          <div class="sizes">${stock.map((s, i) => { const out = (p.soldOut || []).includes(s); return `<label class="size${out ? ' is-out' : ''}"><input type="radio" name="size" value="${esc(s)}"${out ? ' disabled' : ''}${p.sizes.length === 1 ? ' checked' : ''}><span>${esc(s)}${out ? '<span class="sr-only"> (sold out)</span>' : ''}</span></label>` }).join('')}</div>
          <p class="err" data-size-err hidden role="alert">Choose a size to add this to your bag.</p>
          ${(p.soldOut || []).length ? `<p class="fine">Sold out in ${p.soldOut.join(' and ')}. <a class="text-link" href="contact?topic=restock&amp;item=${p.slug}">Tell me when it is back</a></p>` : ''}
          <p class="fine">${p.fit}</p>
        </fieldset>
        <div class="pdp-actions">
          ${btn('Add to bag', '', { type: 'submit', tone: 'brand', icon: 'plus', cls: 'grow' })}
          <button type="button" class="wish-big" data-wish="${p.slug}" aria-pressed="false" aria-label="Save ${esc(p.name)} to your wishlist">${ic.heart}</button>
        </div>
      </form>
      <ul class="perks">
        <li>${ic.truck}<span>Free shipping over ${price(BRAND.freeShipping)}. Ships within 1–2 working days.</span></li>
        <li>${ic.ret}<span>Free returns and exchanges within 30 days.</span></li>
        <li>${ic.needle}<span>Free repairs for two years.</span></li>
      </ul>
      <div class="acc-list mt-8" data-faq-group>
        ${acc('Details and fit', `<p>${p.summary}</p><ul class="dots">${p.details.map((d) => `<li>${d}</li>`).join('')}</ul><p>${p.fit}</p>`, true)}
        ${acc('Fabric and care', `<p><strong>${p.fabric}.</strong></p><ul class="dots">${p.care.map((d) => `<li>${d}</li>`).join('')}</ul><p><a class="text-link" href="how-to-wash-wool">Read our care guide</a></p>`)}
        ${acc('Shipping and returns', `<p>Orders placed before 13:00 Lisbon time on a working day ship the same day. Standard delivery takes 2–12 working days depending on where you are; express is available everywhere.</p><p>Return or exchange unworn pieces within 30 days. Returns are free from the EU, the UK and the US. <a class="text-link" href="shipping">Shipping and duties</a> · <a class="text-link" href="returns">Returns</a></p>`)}
        ${acc('Where it is made', `<p>Cut and sewn in a family-run workshop in ${p.cat === 'men' ? 'Barcelos' : 'Guimarães'}, northern Portugal, from fabric made in Europe. Everyone who sews for us is paid by the hour, above the regional textile wage.</p><p><a class="text-link" href="inside-the-guimaraes-workshop">Visit the workshop</a></p>`)}
      </div>
    </div>
  </div>
</section>

<section class="sec on-dark">
  <div class="wrap">
    ${head('Complete the look', 'Wear it <em>with</em>', { action: btn(`Shop ${cat.name.toLowerCase()}`, p.cat) })}
    <div class="grid-4">${related.map((r) => card(r, { flip: true })).join('')}</div>
  </div>
</section>

<section class="sec" id="reviews">
  <div class="wrap rev-wrap">
    <div class="rev-sum">
      ${eyebrow('Reviews')}
      <h2 class="d-xl">${p.rating} <span class="out">out of 5</span></h2>
      ${stars(p.rating)}
      <p>Based on ${total} reviews from verified buyers.</p>
      <dl class="fitbar"><dt>How it fits</dt><dd><span class="fit-track"><i style="--x:${p.slug.length % 3 === 0 ? 62 : 50}%"></i></span><span class="fit-labels"><span>Small</span><span>True to size</span><span>Large</span></span></dd></dl>
      ${btn('Write a review', 'contact?topic=review', { tone: 'line' })}
    </div>
    <div class="rev-list">${REVIEWS.slice(0, 3).map((r) => `<article class="rev-item">${stars(r.stars)}<h3 class="d-sm">${r.title}</h3><p>${r.text}</p><p class="fine"><strong>${r.name}</strong> · ${r.where} · ${r.size}</p></article>`).join('')}</div>
  </div>
</section>

<section class="sec sec-cream" data-recent-wrap hidden>
  <div class="wrap">
    ${head('', 'Recently viewed')}
    <div class="grid-4" data-recent></div>
  </div>
</section>

<div class="buybar" data-buybar aria-hidden="true">
  <div class="wrap buybar-in">${img(p.img, '', `style="object-position:${p.pos}"`)}<p><strong>${p.name}</strong>${price(p.price)}</p><button type="button" class="btn btn-brand btn-sm" data-buybar-btn tabindex="-1">Add to bag</button></div>
</div>

${p.cat !== 'accessories' ? `<dialog class="modal" id="size-guide" aria-labelledby="sg-title">
  <div class="modal-head"><h2 id="sg-title" class="d-md">Size guide</h2><button type="button" class="round" data-close-dialog aria-label="Close size guide">${ic.close}</button></div>
  <div class="modal-body" data-units>
    <p>${p.fit}</p>
    ${unitToggle}
    ${(() => { const t = sizeTable(p.cat); return `<div class="tbl-wrap"><table class="tbl"><caption>${cat.name}’s sizes, body measurements</caption><thead><tr>${t.head.map((h, i) => `<th scope="col">${h}${i === 1 || i === 2 ? ' <span data-unit>(cm)</span>' : ''}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr><th scope="row">${r[0]}</th><td>${range(r[1])}</td><td>${range(r[2])}</td>${r.slice(3).map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` })()}
    <p class="fine">Between sizes? Choose the larger for a relaxed fit. <a class="text-link" href="size-guide">How to measure yourself</a></p>
  </div>
</dialog>` : ''}
` })
}

// ---------- Bag, checkout, confirmation, wishlist, account ----------
write({ file: 'cart', title: 'Your bag', description: 'Review the pieces in your bag before checkout.', body: `
<section class="page-head page-head-sm"><div class="wrap">${crumbs([['Your bag']])}<h1 class="d-hero mt-4" data-chars-load>${split('Your bag')}</h1></div></section>
<section class="pb-24">
  <div class="wrap cart-grid" data-cart-page>
    <div>
      <div class="ship-bar ship-bar-lg" data-ship-bar><p data-ship-text></p><span class="ship-track"><span data-ship-fill></span></span></div>
      <div class="cart-lines" data-cart-items></div>
    </div>
    <aside class="summary" data-cart-foot aria-labelledby="sum-title">
      <h2 id="sum-title" class="d-sm">Order summary</h2>
      <p class="row"><span>Subtotal</span><strong data-cart-subtotal></strong></p>
      <p class="row"><span>Shipping</span><span data-ship-est>Worked out at checkout</span></p>
      <form class="code-form" data-code-form novalidate><label for="code" class="sr-only">Discount code</label><input id="code" class="input" placeholder="Discount code" autocomplete="off"><button class="btn btn-line btn-sm" type="submit">Apply</button><p class="fine" data-code-msg role="status"></p></form>
      ${btn('Go to checkout', 'checkout', { tone: 'brand', icon: 'arrow', cls: 'w-full' })}
      <ul class="perks perks-sm"><li>${ic.lock}<span>Secure checkout</span></li><li>${ic.ret}<span>Free 30-day returns</span></li></ul>
    </aside>
  </div>
</section>
<section class="sec on-dark"><div class="wrap">${head('You might also like', 'Our most-loved <em>pieces</em>')}<div class="grid-4">${by('heavyweight-cotton-tee', 'relaxed-linen-shirt', 'canvas-market-tote', 'fine-merino-crew').map((p) => card(p, { flip: true })).join('')}</div></div></section>
` })

const field = (id, label, { type = 'text', ac = '', req = true, half = false, hint = '', err = '', opts = null, val = '' } = {}) => `<div class="field${half ? ' half' : ''}"><label for="${id}">${label}${req ? '' : ' <span class="opt-l">(optional)</span>'}</label>${opts ? `<select id="${id}" name="${id}" class="input"${ac ? ` autocomplete="${ac}"` : ''}${req ? ' required' : ''}>${opts}</select>` : `<input id="${id}" name="${id}" type="${type}" class="input"${ac ? ` autocomplete="${ac}"` : ''}${req ? ' required' : ''}${val ? ` value="${esc(val)}"` : ''}>`}${hint ? `<p class="hint">${hint}</p>` : ''}${req || type === 'email' ? `<p class="err" id="${id}-error" hidden>${err || `Enter your ${label.toLowerCase()}.`}</p>` : ''}</div>`

write({ file: 'checkout', title: 'Checkout', description: 'Enter your delivery details and choose how your order is delivered.', bodyClass: 'checkout-page', body: `
<section class="page-head page-head-sm"><div class="wrap">${crumbs([['Your bag', 'cart'], ['Checkout']])}<h1 class="d-hero mt-4" data-chars-load>${split('Checkout')}</h1></div></section>
<section class="pb-24">
  <div class="wrap checkout-grid">
    <form class="checkout-form" data-form data-checkout novalidate>
      <p class="form-msg" data-form-msg hidden role="alert">Some details are missing. Check the fields marked below.</p>
      <fieldset class="step-box"><legend><span class="step-n">1</span>Contact</legend>
        <div class="form-grid">${field('email', 'Email address', { type: 'email', ac: 'email', err: 'Enter an email address like name@example.com.', hint: 'We send your receipt and tracking link here.' })}
        <label class="check"><input type="checkbox" name="news"><span>Email me about new pieces and care guides</span></label></div>
      </fieldset>
      <fieldset class="step-box"><legend><span class="step-n">2</span>Delivery address</legend>
        <div class="form-grid">
          ${field('country', 'Country or region', { ac: 'country-name', opts: COUNTRIES.map((c) => `<option${c === 'United States' ? ' selected' : ''}>${c}</option>`).join(''), err: 'Choose your country.' })}
          ${field('fname', 'First name', { ac: 'given-name', half: true })}
          ${field('lname', 'Last name', { ac: 'family-name', half: true })}
          ${field('address1', 'Address', { ac: 'address-line1', err: 'Enter the street and house number.' })}
          ${field('address2', 'Apartment, suite or building', { ac: 'address-line2', req: false })}
          ${field('city', 'Town or city', { ac: 'address-level2', half: true })}
          ${field('postcode', 'Postcode or ZIP', { ac: 'postal-code', half: true, req: false, hint: 'Leave empty if your address has none.' })}
          ${field('phone', 'Phone number', { type: 'tel', ac: 'tel', hint: 'Include your country code. The courier may text you about delivery.', err: 'Enter a phone number with at least 9 digits.' })}
        </div>
      </fieldset>
      <fieldset class="step-box"><legend><span class="step-n">3</span>Delivery method</legend>
        <div class="choices" data-ship-choice>
          <label class="choice"><input type="radio" name="ship" value="standard" checked><span><strong>Standard</strong><small data-ship-days>4–7 working days</small></span><b data-ship-cost="standard"></b></label>
          <label class="choice"><input type="radio" name="ship" value="express"><span><strong>Express</strong><small data-ship-days-x>2–3 working days</small></span><b data-ship-cost="express"></b></label>
        </div>
        <p class="fine mt-3">Duties and import taxes are included for the EU, the UK, the US, Canada and Australia.</p>
      </fieldset>
      <fieldset class="step-box"><legend><span class="step-n">4</span>Payment</legend>
        <div class="choices">
          <label class="choice"><input type="radio" name="pay" value="card" checked><span><strong>Card</strong><small>Visa, Mastercard, American Express</small></span></label>
          <label class="choice"><input type="radio" name="pay" value="paypal"><span><strong>PayPal</strong><small>You will confirm in a PayPal window</small></span></label>
          <label class="choice"><input type="radio" name="pay" value="wallet"><span><strong>Apple Pay or Google Pay</strong><small>On supported devices</small></span></label>
        </div>
        <p class="note">${ic.lock}<span>Card details are entered on your payment provider’s secure page (for example Stripe or PayPal) when the shop is connected. This template never collects card numbers itself.</span></p>
      </fieldset>
      <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      ${btn('Place order', '', { type: 'submit', tone: 'brand', icon: 'lock', cls: 'w-full' })}
      <p class="fine center mt-3">By placing your order you agree to our <a class="text-link" href="terms">terms of sale</a> and <a class="text-link" href="privacy">privacy policy</a>.</p>
    </form>
    <aside class="summary summary-sticky" aria-labelledby="co-sum">
      <h2 id="co-sum" class="d-sm">Your order</h2>
      <div class="mini-lines" data-mini-lines></div>
      <p class="row"><span>Subtotal</span><span data-cart-subtotal></span></p>
      <p class="row"><span>Shipping</span><span data-co-ship></span></p>
      <p class="row row-total"><span>Total</span><strong data-co-total></strong></p>
      <p class="fine">Prices shown in <span data-cur-code>USD</span>. You can change currency at the top of the page.</p>
    </aside>
  </div>
</section>
` })

write({ file: 'order-confirmed', title: 'Thank you for your order', description: 'Your order is confirmed.', body: `
<section class="page-head confirm" data-confirm>
  <div class="wrap confirm-in">
    <span class="confirm-ic">${ic.check}</span>
    <h1 class="d-hero" data-chars-load>${split('Thank you')}</h1>
    <p class="lede">Your order <strong data-order-no>FD-10482</strong> is confirmed. We have sent a receipt to <strong data-order-email>your email address</strong>.</p>
    <ol class="next-steps">
      <li><strong>Today</strong><span>We pack your order in a recycled box with paper tape.</span></li>
      <li><strong>When it ships</strong><span>You get an email with a tracking link.</span></li>
      <li><strong>When it arrives</strong><span>You have 30 days to return or exchange anything.</span></li>
    </ol>
    <div class="mini-lines confirm-lines" data-order-lines></div>
    <div class="flex flex-wrap gap-4 justify-center">${btn('Continue shopping', 'shop')}<a class="btn btn-line" href="track-order">Track your order</a></div>
  </div>
</section>
` })

write({ file: 'wishlist', title: 'Your wishlist', description: 'Pieces you have saved for later.', body: `
<section class="page-head page-head-sm"><div class="wrap">${crumbs([['Wishlist']])}<h1 class="d-hero mt-4" data-chars-load>${split('Wishlist')}</h1><p class="lede mt-4">Pieces you have saved on this device. Sign in to keep them on all your devices.</p></div></section>
<section class="pb-24"><div class="wrap"><div class="grid-prod" data-cols="4" data-wishlist></div><div class="empty" data-wish-empty hidden><h2 class="d-md">Nothing saved yet</h2><p>Tap the heart on any piece to keep it here.</p>${btn('Shop new in', 'new-in')}</div></div></section>
` })

write({ file: 'account', title: 'Your account', description: 'Sign in to see your orders, returns and saved addresses, or create an account.', body: `
<section class="page-head page-head-sm"><div class="wrap">${crumbs([['Account']])}<h1 class="d-hero mt-4" data-chars-load>${split('Your account')}</h1></div></section>
<section class="pb-24">
  <div class="wrap acct-grid">
    <div class="form-card">
      <h2 class="d-md">Sign in</h2>
      <form data-form novalidate class="form-grid mt-6">
        <p class="form-msg" data-form-msg hidden role="alert">Check the fields marked below.</p>
        ${field('si-email', 'Email address', { type: 'email', ac: 'email', err: 'Enter the email address you signed up with.' })}
        ${field('si-pass', 'Password', { type: 'password', ac: 'current-password', err: 'Enter your password.' })}
        <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        ${btn('Sign in', '', { type: 'submit', tone: 'brand', icon: 'arrow' })}
        <p class="fine"><a class="text-link" href="contact?topic=account">Forgotten your password?</a></p>
      </form>
      <div class="form-success" data-form-success tabindex="-1" hidden><h3 class="d-sm">Signed in</h3><p>This is a demo. Connect your shop platform’s customer accounts before launch.</p></div>
    </div>
    <div class="form-card">
      <h2 class="d-md">Create an account</h2>
      <ul class="dots mt-4"><li>Track orders and start returns in a few taps</li><li>Save addresses for faster checkout</li><li>Keep your wishlist on every device</li></ul>
      <form data-form novalidate class="form-grid mt-6">
        <p class="form-msg" data-form-msg hidden role="alert">Check the fields marked below.</p>
        ${field('name', 'Full name', { ac: 'name' })}
        ${field('ca-email', 'Email address', { type: 'email', ac: 'email', err: 'Enter an email address like name@example.com.' })}
        ${field('ca-pass', 'Password', { type: 'password', ac: 'new-password', hint: 'At least 8 characters.', err: 'Choose a password.' })}
        <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        ${btn('Create account', '', { type: 'submit', tone: 'accent', icon: 'arrow' })}
      </form>
      <div class="form-success" data-form-success tabindex="-1" hidden><h3 class="d-sm">Welcome<span data-success-name></span></h3><p>Your account is ready. This is a demo; connect real accounts before launch.</p></div>
    </div>
  </div>
</section>
` })

write({ file: 'track-order', title: 'Track your order', description: 'Check where your Folde order is with your order number and email address.', body: `
<section class="page-head page-head-sm"><div class="wrap narrow">${crumbs([['Help', 'help'], ['Track an order']])}<h1 class="d-hero mt-4" data-chars-load>${split('Track an order')}</h1><p class="lede mt-4">Enter the order number from your confirmation email (it starts with FD) and the email address you used.</p></div></section>
<section class="pb-24"><div class="wrap narrow"><div class="form-card">
  <form data-form novalidate class="form-grid">
    <p class="form-msg" data-form-msg hidden role="alert">Check the fields marked below.</p>
    ${field('order', 'Order number', { hint: 'For example FD-10482.', err: 'Enter your order number.' })}
    ${field('t-email', 'Email address', { type: 'email', ac: 'email', err: 'Enter the email address you ordered with.' })}
    <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
    ${btn('Find my order', '', { type: 'submit', tone: 'brand', icon: 'search' })}
  </form>
  <div class="form-success" data-form-success tabindex="-1" hidden><h3 class="d-sm">Your order is on its way</h3><p>This is a demo result. Connect your courier’s tracking (for example DHL, UPS or your shop platform) before launch.</p></div>
</div></div></section>
` })

// ---------- About ----------
write({ file: 'about', current: 'about', title: 'Our story', description: `${BRAND.name} has made clothes in natural fabrics in Portugal since ${BRAND.founded}. Meet the people and workshops behind them.`, body: `
<section class="page-head">
  <div class="wrap about-head">
    <div>${crumbs([['Our story']])}<h1 class="d-hero mt-4" data-chars-load>${split('Our story')}</h1><p class="lede mt-6">${BRAND.name} started in ${BRAND.founded} with one linen shirt, sewn in a workshop in Guimarães that still makes it today. We now design around twenty pieces a season and sell them in more than 60 countries.</p></div>
    <figure class="ph about-hero-img" data-parallax>${img('about-forest.jpg', 'A woman in a pale linen dress beside a tree in a sunlit forest', 'loading="eager"')}</figure>
  </div>
</section>
${marquee(['Natural fibres', 'Made in Portugal', 'Paid by the hour', 'Small batches', 'Free repairs', 'Plastic-free parcels'], 'mq-dark')}
<section class="sec">
  <div class="wrap split-2">
    <div>${head('How we work', 'Made slowly, on <em>purpose</em>')}</div>
    <div class="prose" data-reveal>
      <p>We work with two family-run workshops in northern Portugal, a region that has made textiles for centuries. They sew our pieces in batches of 80 to 200, so we rarely make more than we sell.</p>
      <p>Most of our fabrics come from within 500 kilometres of the workshops: linen woven in Portugal from European flax, organic cotton from a mill near Porto, and wool from Portuguese and Scottish farms.</p>
      <p>We publish what each piece costs to make, and the names of the workshops that make it, because we think you should know.</p>
    </div>
  </div>
</section>
<section class="sec on-dark">
  <div class="wrap">
    ${head('What we promise', 'Four things we <em>never</em> skip')}
    <div class="fact-grid fact-grid-4" data-flip-in>${VALUES.map((v, i) => `<div class="fact fact-dark" style="--i:${i}">${valueIcon(v.ic)}<p class="fact-t">${v.t}</p><p>${v.d}</p></div>`).join('')}</div>
  </div>
</section>
<section class="sec">
  <div class="wrap make-grid">
    <figure class="ph make-a" data-parallax>${img('make-workshop.jpg', 'A tailor laying out dark cloth on a cutting table in a bright workshop')}</figure>
    <figure class="ph make-b" data-parallax>${img('make-rolls.jpg', 'Rolls of undyed linen and cotton on a wooden table')}</figure>
    <div class="make-text" data-reveal><h2 class="d-lg">From flax field to your <em>front door</em></h2><p>Every piece passes through about a dozen pairs of hands: spinners, weavers, our pattern cutter, the sewing team, the finishers who press and check it, and the people who pack it.</p>${btn('See how we work', 'inside-the-guimaraes-workshop')}</div>
  </div>
</section>
<section class="sec sec-cream">
  <div class="wrap">
    ${head('The makers', 'The people behind <em>Folde</em>', { center: true })}
    <div class="team-grid">${MAKERS.map((m, i) => `<article class="maker" tabindex="0" data-slide-item style="--i:${i}">${img(m.img, m.alt)}<div class="maker-info"><h3 class="d-sm">${m.name}</h3><p class="maker-role">${m.role} · ${m.where}</p><p>${m.note}</p></div></article>`).join('')}</div>
  </div>
</section>
<section class="sec on-dark rev-loop-sec">
  <div class="wrap">${head('Reviews', 'In our customers’ <em>words</em>', { center: true })}</div>
  <div class="rev-loop" data-marquee><div class="mq-track mq-slow">${[0, 1].map((k) => `<div class="mq-row rev-row"${k ? ' aria-hidden="true"' : ''}>${[...HOME_REVIEWS, ...REVIEWS.map((r) => ({ name: r.name, where: r.where, text: r.text, item: r.title }))].map((r) => `<figure class="rev rev-dark">${stars(5)}<blockquote>“${r.text}”</blockquote><figcaption><strong>${r.name}</strong><span>${r.where}</span></figcaption></figure>`).join('')}</div>`).join('')}</div></div>
</section>
${ctaBand('Visit the studio', `Try things on at our Lisbon studio at ${BRAND.address[0]}, open Tuesday to Saturday. Or order online and return for free.`, 'Plan your visit', 'contact')}
` })

// ---------- Journal ----------
write({ file: 'journal', current: 'journal', title: 'Journal', description: 'Care guides, notes on materials and stories from the workshops that make Folde clothes.', body: `
<section class="page-head page-head-sm"><div class="wrap">${crumbs([['Journal']])}<h1 class="d-hero mt-4" data-chars-load>${split('Journal')}</h1><p class="lede mt-4">Care guides, notes on fabrics and stories from the workshops.</p></div></section>
<section class="pb-24"><div class="wrap">
  <article class="feature-post" data-reveal>
    <a class="feature-img ph" href="${POSTS[0].slug}" tabindex="-1" aria-hidden="true" data-parallax>${img(POSTS[0].img, '', 'loading="eager"')}</a>
    <div class="feature-body"><p class="post-meta">${POSTS[0].cat} · ${POSTS[0].mins} min read · ${fmtDate(POSTS[0].date)}</p><h2 class="d-lg"><a href="${POSTS[0].slug}">${POSTS[0].title}</a></h2><p class="lede">${POSTS[0].excerpt}</p>${btn('Read the story', POSTS[0].slug)}</div>
  </article>
  <div class="post-grid mt-16">${POSTS.slice(1).map(postCard).join('')}</div>
</div></section>
` })

for (const post of POSTS) {
  const blocks = post.body.map(([t, c]) => t === 'ul' ? `<ul class="dots">${c.map((x) => `<li>${x}</li>`).join('')}</ul>` : `<${t}${t === 'h2' ? ' class="d-md"' : ''}>${c}</${t}>`).join('\n')
  write({ file: post.slug, current: 'journal', title: post.title, description: post.excerpt, body: `
<article>
  <header class="page-head page-head-sm"><div class="wrap narrow">${crumbs([['Journal', 'journal'], [post.title]])}<p class="post-meta mt-6">${post.cat} · ${post.mins} min read · <time datetime="${post.date}">${fmtDate(post.date)}</time></p><h1 class="d-xl mt-3">${post.title}</h1><p class="lede mt-5">${post.excerpt}</p></div></header>
  <figure class="wrap article-img"><div class="ph" data-parallax>${img(post.img, post.alt, 'loading="eager"')}</div></figure>
  <div class="wrap narrow prose article-body">${blocks}</div>
</article>
<section class="sec sec-cream"><div class="wrap">${head('Keep reading', 'More from the <em>journal</em>')}<div class="post-grid">${POSTS.filter((x) => x.slug !== post.slug).slice(0, 3).map(postCard).join('')}</div></div></section>
` })
}

// ---------- Help pages ----------
write({ file: 'help', title: 'Help centre', description: 'Answers about orders, delivery, duties, returns, sizes and care.', body: `
<section class="page-head page-head-sm"><div class="wrap">${crumbs([['Help']])}<h1 class="d-hero mt-4" data-chars-load>${split('Help centre')}</h1><p class="lede mt-4">Quick answers about orders, delivery, returns and our clothes. Still stuck? <a class="text-link" href="contact">Contact us</a>.</p>
<nav class="help-links mt-8" aria-label="Help topics">${[['shipping', 'Shipping and duties', ic.truck], ['returns', 'Returns and exchanges', ic.ret], ['size-guide', 'Size guide', ic.ruler], ['track-order', 'Track an order', ic.box], ['contact', 'Contact us', ic.chat]].map(([h, t, i]) => `<a class="help-link" href="${h}">${i}<span>${t}</span>${ic.arrow}</a>`).join('')}</nav></div></section>
<section class="pb-24"><div class="wrap narrow">${Object.entries(FAQS).map(([g, items]) => `<h2 class="d-md mt-14 mb-6">${g}</h2><div class="acc-list" data-faq-group>${items.map(([q, a]) => acc(q, `<p>${money(a)}</p>`)).join('')}</div>`).join('')}</div></section>
` })

write({ file: 'shipping', title: 'Shipping and duties', description: `Delivery times and costs for every region. Free worldwide shipping over $${BRAND.freeShipping}; duties included for the EU, UK, US, Canada and Australia.`, body: `
<section class="page-head page-head-sm"><div class="wrap narrow">${crumbs([['Help', 'help'], ['Shipping and duties']])}<h1 class="d-hero mt-4" data-chars-load>${split('Shipping')}</h1><p class="lede mt-4">We ship to more than 60 countries from our warehouse in Lisbon. Standard delivery is free on orders over ${price(BRAND.freeShipping)}.</p></div></section>
<section class="pb-24"><div class="wrap narrow prose">
  <div class="tbl-wrap"><table class="tbl"><caption>Delivery times and costs (orders under ${price(BRAND.freeShipping)})</caption><thead><tr><th scope="col">Where</th><th scope="col">Standard</th><th scope="col">Express</th></tr></thead><tbody>${SHIPPING.map((s) => `<tr><th scope="row">${s.zone}</th><td>${s.standard}<br><span class="fine">${price(s.cost)}</span></td><td>${s.express}<br><span class="fine">${price(s.expressCost)}</span></td></tr>`).join('')}</tbody></table></div>
  <h2 class="d-md">When your order ships</h2>
  <p>Orders placed before 13:00 Lisbon time on a working day leave the same day. You get an email with a tracking link when your parcel is handed to the courier.</p>
  <h2 class="d-md">Duties and import taxes</h2>
  <p>For the EU, the UK, the United States, Canada and Australia, our prices include all duties and import taxes. There is nothing more to pay on delivery.</p>
  <p>For other countries, your local customs office may charge duties or taxes when the parcel arrives. These are set by your government and paid to the courier.</p>
  <h2 class="d-md">Packaging</h2>
  <p>We pack every order in a recycled card box sealed with paper tape. Clothes travel in cotton bags you can reuse.</p>
</div></section>
` })

write({ file: 'returns', title: 'Returns and exchanges', description: 'Return or exchange unworn pieces within 30 days. Free returns from the EU, UK and US.', body: `
<section class="page-head page-head-sm"><div class="wrap narrow">${crumbs([['Help', 'help'], ['Returns and exchanges']])}<h1 class="d-hero mt-4" data-chars-load>${split('Returns')}</h1><p class="lede mt-4">Changed your mind, or need another size? Return or exchange unworn pieces within 30 days of delivery.</p></div></section>
<section class="pb-24"><div class="wrap narrow prose">
  <ol class="steps-list">
    <li><strong>Start your return</strong><span>Sign in to your account, or use your order number and email on <a class="text-link" href="contact?topic=return">our returns form</a>. Choose a refund or an exchange.</span></li>
    <li><strong>Pack it up</strong><span>Use the original box if you can. Keep the tags on and include the returns slip we email you.</span></li>
    <li><strong>Drop it off</strong><span>Take it to any drop-off point for the courier on your label. Returns are free from the EU, the UK and the US.</span></li>
    <li><strong>Get your refund or new size</strong><span>Exchanges ship as soon as your return is scanned. Refunds go back to your original payment method within 5 working days of it reaching us.</span></li>
  </ol>
  <h2 class="d-md">What can be returned</h2>
  <p>Pieces must be unworn and unwashed, with their tags attached. For hygiene reasons, we cannot accept returns of earrings or underwear.</p>
  <h2 class="d-md">Returns from other countries</h2>
  <p>From outside the EU, the UK and the US, you pay for the return postage. Mark the parcel as a “return of goods” so you are not charged duties again.</p>
  <h2 class="d-md">Faulty or damaged</h2>
  <p>If something arrives damaged or develops a fault, email <a class="text-link" href="mailto:${BRAND.email}">${BRAND.email}</a> with a photo. We will repair or replace it at our cost, whenever you bought it.</p>
</div></section>
` })

write({ file: 'size-guide', title: 'Size guide', description: 'Body measurements for every Folde size in centimetres and inches, with UK, US and EU conversions.', body: `
<section class="page-head page-head-sm"><div class="wrap narrow">${crumbs([['Help', 'help'], ['Size guide']])}<h1 class="d-hero mt-4" data-chars-load>${split('Size guide')}</h1><p class="lede mt-4">Our sizes are based on body measurements, not garment measurements. Each product page also has a fit note saying how that piece is cut.</p></div></section>
<section class="pb-24"><div class="wrap narrow prose" data-units>
  ${unitToggle}
  ${sizeGuideTables()}
  <h2 class="d-md">How to measure yourself</h2>
  <ul class="dots"><li><strong>Bust or chest:</strong> around the fullest part, keeping the tape level under your arms.</li><li><strong>Waist:</strong> around your natural waist, the narrowest part of your torso.</li></ul>
  <p>Between two sizes? Choose the larger for a relaxed fit, or <a class="text-link" href="contact?topic=fit">ask us</a>. We reply within one working day.</p>
</div></section>
` })

const topicOpts = [['order', 'An order I have placed'], ['return', 'A return or exchange'], ['fit', 'Sizing and fit'], ['restock', 'When something is back in stock'], ['repair', 'A repair'], ['review', 'A review of a piece'], ['account', 'My account'], ['visit', 'Visiting the studio'], ['other', 'Something else']]
write({ file: 'contact', title: 'Contact us', description: `Email, call or message the ${BRAND.name} customer care team, or visit our Lisbon studio.`, body: `
<section class="page-head page-head-sm"><div class="wrap">${crumbs([['Contact']])}<h1 class="d-hero mt-4" data-chars-load>${split('Contact us')}</h1><p class="lede mt-4">We answer every message within one working day. ${BRAND.serviceHours}.</p></div></section>
<section class="pb-24">
  <div class="wrap contact-grid">
    <div class="form-card">
      <form data-form novalidate class="form-grid">
        <p class="form-msg" data-form-msg hidden role="alert">Some details are missing. Check the fields marked below.</p>
        ${field('name', 'Your name', { ac: 'name', half: true })}
        ${field('c-email', 'Email address', { type: 'email', ac: 'email', half: true, err: 'Enter an email address like name@example.com.' })}
        ${field('topic', 'What is it about?', { opts: `<option value="">Choose a topic</option>${topicOpts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}`, err: 'Choose a topic so we can send it to the right person.' })}
        ${field('c-order', 'Order number', { req: false, hint: 'If it is about an order, for example FD-10482.' })}
        <div class="field"><label for="msg">Message</label><textarea id="msg" name="message" class="input" rows="5" required></textarea><p class="err" id="msg-error" hidden>Write a short message.</p></div>
        <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        ${btn('Send message', '', { type: 'submit', tone: 'brand', icon: 'arrow' })}
      </form>
      <div class="form-success" data-form-success tabindex="-1" hidden><h2 class="d-sm">Thank you<span data-success-name></span></h2><p>Your message has reached our customer care team. We will reply within one working day.</p></div>
    </div>
    <div class="contact-side">
      <ul class="contact-list">
        <li>${ic.mail}<span><strong>Email</strong><a href="mailto:${BRAND.email}">${BRAND.email}</a></span></li>
        <li>${ic.phone}<span><strong>Phone</strong><a href="${telHref(BRAND.phone)}">${BRAND.phone}</a></span></li>
        <li>${ic.chat}<span><strong>WhatsApp</strong><a href="${waHref(BRAND.whatsapp)}">${BRAND.whatsapp}</a></span></li>
        <li>${ic.mail}<span><strong>Press and wholesale</strong><a href="mailto:${BRAND.press}">${BRAND.press}</a></span></li>
      </ul>
      <div class="studio">
        <figure class="ph">${img('make-rolls.jpg', 'Rolls of linen and cotton in the Lisbon studio')}</figure>
        <h2 class="d-sm mt-6">Visit the studio</h2>
        <address>${BRAND.address.join('<br>')}</address>
        <dl class="hours">${BRAND.studioHours.map(([d, h]) => `<div><dt>${d}</dt><dd>${h}</dd></div>`).join('')}</dl>
        <a class="text-link" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(BRAND.address.join(', '))}">Get directions</a>
      </div>
    </div>
  </div>
</section>
` })

// ---------- Legal ----------
const legal = (file, title, intro, sections) => write({ file, title, description: intro, body: `
<section class="page-head page-head-sm"><div class="wrap narrow">${crumbs([[title]])}<h1 class="d-xl mt-4">${title}</h1><p class="lede mt-4">${intro}</p><p class="fine mt-3">Last updated 1 December 2026</p></div></section>
<section class="pb-24"><div class="wrap narrow prose">${sections.map(([h, ps]) => `<h2 class="d-md">${h}</h2>${ps.map((p) => `<p>${p}</p>`).join('')}`).join('')}<p class="note mt-10">${ic.chat}<span>This is a starting template. Have your policies checked by a lawyer for the countries you sell to before launch.</span></p></div></section>
` })
legal('privacy', 'Privacy policy', `How ${BRAND.legal} collects and uses your personal data when you shop with us.`, [
  ['Who we are', [`${BRAND.legal}, ${BRAND.address.join(', ')}, is responsible for your personal data. Contact us at <a class="text-link" href="mailto:${BRAND.email}">${BRAND.email}</a>.`]],
  ['What we collect', ['When you order: your name, email, delivery address, phone number and order history. Payments are handled by our payment providers; we never see or store your full card number.', 'When you browse: which pages you visit and the device you use, through cookies you agree to.']],
  ['Why we use it', ['To deliver your order and handle returns, to answer your messages, to send emails you have signed up for, and to keep our shop secure.']],
  ['Who we share it with', ['Couriers, payment providers, our email service and our hosting provider, only as far as they need it to do their job.']],
  ['Your rights', ['You can ask to see, correct, download or delete your data, or object to how we use it, at any time. You can also complain to your local data protection authority.']],
])
legal('terms', 'Terms of sale', `The terms that apply when you buy from ${BRAND.name}.`, [
  ['Your order', ['Your order is accepted when we email you to say it has shipped. If an item is unavailable we refund you in full.']],
  ['Prices', ['Prices are set in US dollars and shown in your chosen currency at the current rate. For the EU, the UK, the US, Canada and Australia they include duties and taxes.']],
  ['Delivery', ['Delivery times are estimates. If your parcel is lost or damaged in transit, we replace it or refund you.']],
  ['Returns', ['You can return unworn items within 30 days of delivery. This does not affect your legal rights as a consumer.']],
])
legal('cookies', 'Cookie policy', 'The small files our website stores in your browser, and why.', [
  ['Cookies we need', ['These keep your bag, wishlist and currency choice working. They are stored on your device and cannot be switched off.']],
  ['Cookies you can choose', ['Analytics cookies help us see which pages are useful. Marketing cookies measure our advertising. We only set these if you agree.']],
  ['Managing cookies', ['You can delete cookies in your browser settings at any time.']],
])

write({ file: '404', title: 'Page not found', description: 'We could not find that page.', body: `
<section class="page-head confirm"><div class="wrap confirm-in"><p class="big-404" aria-hidden="true">404</p><h1 class="d-xl">We can’t find that page</h1><p class="lede">It may have moved, or the piece may have sold out. Try searching, or start from one of these.</p><div class="flex flex-wrap gap-4 justify-center">${btn('Shop new in', 'new-in')}<a class="btn btn-line" href="./">Go to the home page</a></div></div></section>
` })

console.log('pages', pages)

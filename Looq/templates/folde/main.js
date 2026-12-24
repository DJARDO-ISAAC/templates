/* Folde — shop and motion script. No libraries.
   Every feature finds its elements by a data-* hook and does nothing when they are missing,
   so one file serves every page. Respects prefers-reduced-motion (no smooth scroll, no scroll effects,
   no autoplay). The bag, wishlist, currency and recently viewed list are kept in localStorage so the
   template works as a demo; connect your shop platform (Shopify, Medusa, Swell, WooCommerce…) before launch.

   Hooks (shared Looq contract)
   data-year, data-header, data-menu-button + aria-controls / data-menu-panel, data-reveal, data-faq-group,
   data-form, data-inline-form, data-open-dialog / data-close-dialog

   Folde hooks
   data-chars / data-chars-load   characters fade in on scroll / on load     data-rise        rises in on load
   data-slide-item                scales in on scroll (stagger with --i)    data-flip-in     children turn in on scroll
   data-parallax                  image drifts inside its frame            data-flip        product card turns in while scrolling (desktop)
   data-move + data-move-from     cards slide in from the sides (desktop)  data-gallery     boxes rise from the centre
   data-cta, data-wordmark        corner images / letters rise in          data-hero        photo switcher with autoplay
   data-tabs                      accessible tabs                         data-currency    currency select; [data-usd] prices convert
   data-quick-add, data-wish      quick add / wishlist on product cards    data-open-cart, data-open-search
   data-collection + data-filters filter and sort on collection pages      data-pdp         product page
   data-checkout                  checkout form; data-confirm shows the placed order */
(() => {
  'use strict'

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const desktop = window.matchMedia('(min-width: 1024px)')
  const $ = (s, r = document) => r.querySelector(s)
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s))
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
  const store = {
    get: (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d } catch (e) { return d } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { /* private mode */ } },
  }
  const stroke = (d, w = 1.6) => `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`
  const ICON = {
    bag: stroke('<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
    heart: stroke('<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z"/>'),
    plus: stroke('<path d="M12 5v14M5 12h14"/>'),
    minus: stroke('<path d="M5 12h14"/>'),
    close: stroke('<path d="M6 6l12 12M18 6 6 18"/>'),
    check: stroke('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 1.8),
  }

  let CAT = { free: 150, zones: [], currencies: [{ code: 'USD', locale: 'en-US', rate: 1 }], products: {} }
  try { CAT = JSON.parse($('#catalog').textContent) } catch (e) { /* no catalog on this page */ }
  const P = CAT.products

  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear() })

  /* ---------------- Currency ---------------- */
  const guessCurrency = () => {
    const l = navigator.language || 'en-US'
    if (/^en-GB/i.test(l)) return 'GBP'
    if (/-CA$/i.test(l)) return 'CAD'
    if (/^en-(AU|NZ)/i.test(l)) return 'AUD'
    if (/^ja/i.test(l)) return 'JPY'
    if (/^(de|fr|es|it|nl|pt-PT|fi|el|ga|sk|sl|et|lv|lt)/i.test(l)) return 'EUR'
    return 'USD'
  }
  let cur = store.get('folde-cur', null) || guessCurrency()
  const curInfo = () => CAT.currencies.find((c) => c.code === cur) || CAT.currencies[0]
  const fmt = (usd) => {
    const c = curInfo()
    return new Intl.NumberFormat(c.locale, { style: 'currency', currency: c.code, maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(Math.round(usd * c.rate))
  }
  const applyCurrency = (root = document) => {
    $$('[data-usd]', root).forEach((el) => { el.textContent = fmt(Number(el.dataset.usd)) })
    $$('[data-cur-code]', root).forEach((el) => { el.textContent = curInfo().code })
  }
  const curListeners = []
  const setCurrency = (code) => {
    cur = code
    store.set('folde-cur', code)
    $$('[data-currency]').forEach((s) => { s.value = code })
    applyCurrency()
    curListeners.forEach((f) => f())
  }
  $$('[data-currency]').forEach((s) => {
    s.value = cur
    s.addEventListener('change', () => { setCurrency(s.value); toast({ text: `Prices now shown in ${curInfo().code}.` }) })
  })
  applyCurrency()

  /* ---------------- Toast ---------------- */
  const toastEl = $('[data-toast]')
  let toastTimer
  function toast({ text, img = '', action = '', onAction = null, ms = 4200 }) {
    if (!toastEl) return
    toastEl.innerHTML = `${img ? `<img src="./assets/images/${img}" alt="">` : ''}<p>${text}</p>${action ? `<button type="button">${action}</button>` : ''}`
    if (action && onAction) $('button', toastEl).addEventListener('click', () => { hideToast(); onAction() })
    toastEl.classList.add('is-on')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(hideToast, ms)
  }
  const hideToast = () => toastEl?.classList.remove('is-on')
  toastEl?.addEventListener('mouseenter', () => clearTimeout(toastTimer))
  toastEl?.addEventListener('mouseleave', () => { toastTimer = setTimeout(hideToast, 2000) })

  /* ---------------- Smooth wheel scrolling (desktop, Lenis-style) ---------------- */
  const smooth = { target: window.scrollY, current: window.scrollY, running: false, last: 0 }
  const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight
  const smoothStep = () => {
    smooth.current += (smooth.target - smooth.current) * 0.09
    if (Math.abs(smooth.target - smooth.current) < 0.5) { smooth.current = smooth.target; smooth.running = false }
    smooth.last = Math.round(smooth.current)
    window.scrollTo(0, smooth.current)
    if (smooth.running) requestAnimationFrame(smoothStep)
  }
  const scrollToY = (y) => {
    if (reduce) { window.scrollTo(0, y); return }
    if (!smooth.running) smooth.current = window.scrollY
    smooth.target = clamp(y, 0, maxScroll())
    if (!smooth.running) { smooth.running = true; requestAnimationFrame(smoothStep) }
  }
  if (!reduce && window.matchMedia('(pointer: fine)').matches) {
    const scrollsItself = (el) => {
      for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
        if (el.scrollHeight > el.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) return true
      }
      return false
    }
    window.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      if (document.body.classList.contains('menu-open') || $('dialog[open]') || scrollsItself(e.target)) return
      e.preventDefault()
      const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY
      if (!smooth.running) smooth.current = smooth.target = window.scrollY
      scrollToY(smooth.target + dy)
    }, { passive: false })
    // Keyboard, scrollbar or anchor jumps take over from the smoothing
    window.addEventListener('scroll', () => {
      if (smooth.running && Math.abs(window.scrollY - smooth.last) > 3) smooth.running = false
      if (!smooth.running) smooth.target = smooth.current = window.scrollY
    }, { passive: true })
  }
  $$('[data-top]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault()
    scrollToY(0)
    $('#main')?.focus({ preventScroll: true })
  }))

  /* ---------------- Header: solid after scrolling, hides going down, returns going up ---------------- */
  const header = $('[data-header]')
  if (header) {
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      header.classList.toggle('is-stuck', y > 12)
      const menuOpen = document.body.classList.contains('menu-open')
      const hide = !menuOpen && y > 320 && y > lastY + 2 && !header.contains(document.activeElement)
      if (hide) header.classList.add('is-hidden')
      else if (y < lastY - 2 || y <= 320) header.classList.remove('is-hidden')
      document.body.classList.toggle('head-hidden', header.classList.contains('is-hidden'))
      lastY = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    header.addEventListener('focusin', () => { header.classList.remove('is-hidden'); document.body.classList.remove('head-hidden') })
  }

  /* ---------------- Rotating announcement ---------------- */
  $$('[data-rotate]').forEach((box) => {
    const msgs = $$('.announce-msg', box)
    if (msgs.length < 2) return
    let i = 0, paused = false
    box.addEventListener('mouseenter', () => { paused = true })
    box.addEventListener('mouseleave', () => { paused = false })
    setInterval(() => {
      if (paused || document.hidden) return
      const prev = msgs[i]
      i = (i + 1) % msgs.length
      prev.classList.remove('is-on'); prev.classList.add('is-out')
      msgs[i].classList.remove('is-out'); msgs[i].classList.add('is-on')
      setTimeout(() => prev.classList.remove('is-out'), 800)
    }, 4500)
  })

  /* ---------------- Full-screen menu ---------------- */
  const menuButton = $('[data-menu-button]')
  const menuPanel = menuButton && document.getElementById(menuButton.getAttribute('aria-controls'))
  if (menuButton && menuPanel) {
    let open = false
    const setMenu = (next, returnFocus = false) => {
      open = next
      menuPanel.classList.toggle('is-open', open)
      menuPanel.inert = !open
      header?.classList.toggle('menu-open', open)
      header?.classList.remove('is-hidden')
      document.body.classList.toggle('menu-open', open)
      menuButton.setAttribute('aria-expanded', String(open))
      menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
      if (open) setTimeout(() => $('a, button, select', menuPanel)?.focus({ preventScroll: true }), reduce ? 0 : 500)
      else if (returnFocus) menuButton.focus()
    }
    menuPanel.inert = true
    menuButton.addEventListener('click', () => setMenu(!open))
    $$('a', menuPanel).forEach((a) => a.addEventListener('click', () => setMenu(false)))
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) setMenu(false, true) })
  }

  /* ---------------- Entrances ---------------- */
  const onView = (selector, opts = {}) => {
    const els = $$(selector)
    if (!els.length) return
    if (reduce || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return
      en.target.classList.add('is-in')
      io.unobserve(en.target)
    }), { rootMargin: opts.margin || '0px 0px -10% 0px', threshold: opts.threshold ?? 0.12 })
    els.forEach((el) => io.observe(el))
  }
  onView('[data-reveal], [data-slide-item], [data-chars], [data-flip-in]')
  onView('[data-gallery], [data-cta]', { threshold: 0.2 })
  onView('[data-wordmark]', { threshold: 0.3, margin: '0px' })
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.documentElement.classList.add('is-loaded')
    $$('[data-chars-load], [data-rise]').forEach((el) => el.classList.add('is-in'))
  }))

  /* ---------------- Scroll-linked effects: parallax, card flip, side slide ---------------- */
  const parallax = $$('[data-parallax]')
  const moves = $$('[data-move]')
  let ticking = false
  const scrollFx = () => {
    ticking = false
    const vh = window.innerHeight
    parallax.forEach((el) => {
      const r = el.getBoundingClientRect()
      if (r.bottom < -50 || r.top > vh + 50) return
      const t = clamp((vh - r.top) / (vh + r.height))
      el.style.setProperty('--py', `${(5 - 10 * t).toFixed(2)}%`)
    })
    if (!desktop.matches) return
    $$('[data-flip]').forEach((el) => {
      if (el.offsetParent === null) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--p', clamp((vh - r.top) / (vh * 0.5)).toFixed(3))
    })
    moves.forEach((el) => {
      const r = el.getBoundingClientRect()
      el.style.setProperty('--m', clamp((vh - r.top) / (vh * 0.6)).toFixed(3))
    })
  }
  const requestFx = () => { if (!ticking && !reduce) { ticking = true; requestAnimationFrame(scrollFx) } }
  if (!reduce) {
    scrollFx()
    window.addEventListener('scroll', requestFx, { passive: true })
    window.addEventListener('resize', requestFx)
  }

  /* ---------------- Hero photo switcher ---------------- */
  const hero = $('[data-hero]')
  if (hero) {
    const slides = $$('[data-hero-slide]', hero)
    const thumbs = $$('[data-hero-thumb]', hero)
    let idx = 0, hover = false, offscreen = false
    const paint = () => hero.classList.toggle('is-paused', hover || offscreen)
    const go = (i, focus = false) => {
      idx = (i + slides.length) % slides.length
      slides.forEach((s, k) => s.classList.toggle('is-on', k === idx))
      thumbs.forEach((t, k) => {
        const on = k === idx
        t.classList.toggle('is-on', on)
        t.setAttribute('aria-selected', String(on))
        t.tabIndex = on ? 0 : -1
        const bar = $('.hero-prog', t)
        bar.classList.remove('is-run')
        if (on && !reduce) { void bar.offsetWidth; bar.classList.add('is-run') }
      })
      if (focus) thumbs[idx].focus()
    }
    thumbs.forEach((t, k) => {
      t.addEventListener('click', () => go(k))
      $('.hero-prog', t).addEventListener('animationend', () => { if (k === idx) go(idx + 1) })
      t.addEventListener('keydown', (e) => {
        const n = { ArrowRight: idx + 1, ArrowLeft: idx - 1, Home: 0, End: slides.length - 1 }[e.key]
        if (n === undefined) return
        e.preventDefault()
        go(n, true)
      })
    })
    hero.addEventListener('mouseenter', () => { hover = true; paint() })
    hero.addEventListener('mouseleave', () => { hover = false; paint() })
    hero.addEventListener('focusin', () => { hover = true; paint() })
    hero.addEventListener('focusout', () => { hover = false; paint() })
    if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { offscreen = !en.isIntersecting; paint() }).observe(hero)
    go(0)
  }

  /* ---------------- Tabs ---------------- */
  $$('[data-tabs]').forEach((box) => {
    const tabs = $$('[role="tab"]', box)
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab
        t.classList.toggle('is-on', on)
        t.setAttribute('aria-selected', String(on))
        t.tabIndex = on ? 0 : -1
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on
      })
      if (focus) tab.focus()
      requestFx()
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t))
      t.addEventListener('keydown', (e) => {
        const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]
        if (n === undefined) return
        e.preventDefault()
        select(tabs[(n + tabs.length) % tabs.length], true)
      })
    })
  })

  /* ---------------- Accordions: animated height, one open per group ---------------- */
  const ease = 'cubic-bezier(.22,1,.36,1)'
  const collapse = (d) => {
    const body = $('.acc-body', d)
    if (!d.open || d.classList.contains('is-closing')) return
    if (reduce) { d.open = false; return }
    d.classList.add('is-closing')
    body.animate([{ height: `${body.offsetHeight}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 420, easing: ease }).onfinish = () => {
      d.open = false
      d.classList.remove('is-closing')
    }
  }
  const expand = (d) => {
    const body = $('.acc-body', d)
    d.open = true
    if (reduce) return
    body.animate([{ height: '0px', opacity: 0 }, { height: `${body.scrollHeight}px`, opacity: 1 }], { duration: 560, easing: ease })
  }
  $$('details.acc').forEach((d) => {
    $('summary', d).addEventListener('click', (e) => {
      e.preventDefault()
      if (d.open && !d.classList.contains('is-closing')) { collapse(d); return }
      if (d.open) return
      const group = d.closest('[data-faq-group]')
      if (group) $$('details.acc', group).forEach((o) => { if (o !== d) collapse(o) })
      expand(d)
    })
  })

  /* ---------------- Dialogs (drawers, search, size guide) with exit animation ---------------- */
  const openDialog = (d) => {
    if (!d || d.open || typeof d.showModal !== 'function') return
    d.classList.remove('is-closing')
    d.showModal()
    document.documentElement.style.overflow = 'hidden'
  }
  const closeDialog = (d) => {
    if (!d || !d.open || d.classList.contains('is-closing')) return
    const done = () => {
      d.classList.remove('is-closing')
      d.close()
      if (!$('dialog[open]')) document.documentElement.style.overflow = ''
    }
    if (reduce) { done(); return }
    d.classList.add('is-closing')
    setTimeout(done, 480)
  }
  $$('dialog').forEach((d) => {
    d.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(d) })
    d.addEventListener('click', (e) => {
      if (e.target !== d) return
      const r = d.getBoundingClientRect()
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
      if (!inside) closeDialog(d)
    })
  })
  const cartDrawer = $('#cart-drawer')
  const searchDialog = $('[data-search]')

  /* ---------------- Forms ---------------- */
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
  const fieldValid = (input) => {
    const value = input.value.trim()
    if (input.type === 'checkbox') return !input.required || input.checked
    if (input.required && !value) return false
    if (input.type === 'email' && value && !emailPattern.test(value)) return false
    if (input.type === 'tel' && value && value.replace(/\D/g, '').length < 9) return false
    return true
  }
  const showState = (input, valid) => {
    const err = document.getElementById(`${input.id}-error`)
    if (valid) { input.removeAttribute('aria-invalid'); if (err) input.removeAttribute('aria-describedby') }
    else { input.setAttribute('aria-invalid', 'true'); if (err) input.setAttribute('aria-describedby', err.id) }
    if (err) err.hidden = valid
  }
  $$('[data-form]').forEach((form) => {
    const msg = $('[data-form-msg]', form)
    const defaultMsg = msg?.textContent
    const success = form.parentElement && $('[data-form-success]', form.parentElement)
    const checked = $$('[required], input[type="email"], input[type="tel"]', form)
    checked.forEach((input) => {
      input.addEventListener('blur', () => { if (input.value.trim()) showState(input, fieldValid(input)) })
      const recheck = () => { if (input.getAttribute('aria-invalid') === 'true' && fieldValid(input)) showState(input, true) }
      input.addEventListener('input', recheck)
      input.addEventListener('change', recheck)
    })
    form.addEventListener('submit', async (event) => {
      event.preventDefault()
      if (form.elements.website && form.elements.website.value) return
      let first = null
      checked.forEach((input) => { const ok = fieldValid(input); showState(input, ok); if (!ok && !first) first = input })
      if (first) { if (msg) { msg.textContent = defaultMsg; msg.hidden = false } first.focus(); return }
      if (msg) msg.hidden = true
      if (form.hasAttribute('data-checkout')) { placeOrder(form, msg); return }
      const submit = $('[type="submit"]', form)
      submit?.setAttribute('aria-busy', 'true')
      if (submit) submit.disabled = true
      try {
        if (form.dataset.endpoint === 'ajax' && form.action) {
          const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
          if (!res.ok) throw new Error(String(res.status))
        }
        const name = form.elements.name?.value.trim().split(/\s+/)[0]
        const slot = success && $('[data-success-name]', success)
        if (slot && name) slot.textContent = `, ${name}`
        if (success) { form.hidden = true; success.hidden = false; success.focus() }
      } catch (err) {
        if (msg) { msg.textContent = 'Sorry, that didn’t send. Please try again, or email us.'; msg.hidden = false }
      } finally {
        submit?.removeAttribute('aria-busy')
        if (submit) submit.disabled = false
      }
    })
  })
  $$('[data-inline-form]').forEach((form) => {
    const input = $('input', form)
    const out = $('[data-inline-msg]', form)
    form.addEventListener('submit', (event) => {
      event.preventDefault()
      const ok = !!input.value.trim() && fieldValid(input)
      input.setAttribute('aria-invalid', String(!ok))
      if (out) {
        out.textContent = ok ? (form.dataset.success || 'Thank you. Check your inbox.') : 'Enter an email address like name@example.com.'
        out.classList.toggle('is-ok', ok)
        out.classList.toggle('is-error', !ok)
      }
      if (ok) input.value = ''
      else input.focus()
    })
  })
  // Preselect the contact topic from ?topic=
  const topic = new URLSearchParams(location.search).get('topic')
  const topicSelect = $('#topic')
  if (topic && topicSelect && $$('option', topicSelect).some((o) => o.value === topic)) topicSelect.value = topic

  /* ---------------- Product cards rendered in the browser (wishlist, recently viewed) ---------------- */
  const priceHTML = (p) => `${p.c ? `<s class="was"><span data-usd="${p.c}">${fmt(p.c)}</span></s> ` : ''}<span class="${p.c ? 'now' : ''}" data-usd="${p.p}">${fmt(p.p)}</span>`
  const cardHTML = (slug) => {
    const p = P[slug]
    if (!p) return ''
    const badge = p.c ? '<span class="badge badge-sale">Sale</span>' : p.b ? `<span class="badge${p.b === 'Low stock' ? ' badge-low' : ''}">${esc(p.b)}</span>` : ''
    return `<article class="pcard" data-card data-slug="${slug}">
      <div class="pcard-media">
        <a class="pcard-imgs" href="${slug}" tabindex="-1" aria-hidden="true"><img class="pcard-img" src="./assets/images/${p.i}" alt="" style="object-position:${p.o}" loading="lazy" width="1100" height="1375"></a>
        <div class="pcard-badges">${badge}</div>
        <button type="button" class="wish-btn" data-wish="${slug}" aria-pressed="false" aria-label="Save ${esc(p.n)} to your wishlist">${ICON.heart}</button>
        <div class="quick" data-quick><p class="quick-t">${p.s.length > 1 ? 'Quick add, choose a size' : 'Quick add'}</p><div class="quick-sizes">${p.s.map((s) => `<button type="button" class="quick-size" data-quick-add="${slug}" data-size="${esc(s)}"${p.x.includes(s) ? ` disabled aria-label="${esc(s)}, sold out"` : ` aria-label="Add ${esc(p.n)} in size ${esc(s)} to your bag"`}>${esc(s)}</button>`).join('')}</div></div>
        <button type="button" class="quick-toggle" data-quick-toggle aria-label="Quick add ${esc(p.n)}" aria-expanded="false">${ICON.plus}</button>
      </div>
      <div class="pcard-body"><h3 class="pcard-name"><a href="${slug}">${esc(p.n)}</a></h3><p class="pcard-price">${priceHTML(p)}</p>
      <p class="pcard-colours"><span class="sw-dots">${p.col.map(([n, h]) => `<span class="sw-dot" style="--c:${h}" title="${esc(n)}"></span>`).join('')}</span><span class="sr-only">Colours: ${p.col.map((c) => c[0]).join(', ')}.</span></p></div>
    </article>`
  }

  /* ---------------- Wishlist ---------------- */
  let wish = store.get('folde-wish', []).filter((s) => P[s])
  const paintWish = () => {
    $$('[data-wish]').forEach((b) => {
      const on = wish.includes(b.dataset.wish)
      const name = P[b.dataset.wish]?.n || 'this piece'
      b.setAttribute('aria-pressed', String(on))
      b.setAttribute('aria-label', on ? `Remove ${name} from your wishlist` : `Save ${name} to your wishlist`)
    })
    $$('[data-wish-count]').forEach((c) => { c.textContent = wish.length; c.hidden = !wish.length })
  }
  const renderWishlist = () => {
    const grid = $('[data-wishlist]')
    if (!grid) return
    grid.innerHTML = wish.map(cardHTML).join('')
    $('[data-wish-empty]').hidden = wish.length > 0
    paintWish()
  }
  const toggleWish = (btn) => {
    const slug = btn.dataset.wish
    const on = !wish.includes(slug)
    wish = on ? [slug, ...wish] : wish.filter((s) => s !== slug)
    store.set('folde-wish', wish)
    paintWish()
    btn.classList.remove('is-pop'); void btn.offsetWidth; btn.classList.add('is-pop')
    toast({ text: on ? 'Saved to your wishlist.' : 'Removed from your wishlist.', action: on ? 'View wishlist' : '', onAction: () => { location.href = 'wishlist' } })
    if ($('[data-wishlist]') && !on) renderWishlist()
  }
  renderWishlist()
  paintWish()

  /* ---------------- Bag ---------------- */
  let bag = store.get('folde-bag', []).filter((l) => P[l.slug])
  const keyOf = (l) => `${l.slug}|${l.colour}|${l.size}`
  const sizeText = (s) => (s === 'One size' ? s : `Size ${s}`)
  const subtotal = () => bag.reduce((s, l) => s + P[l.slug].p * l.qty, 0)
  const count = () => bag.reduce((s, l) => s + l.qty, 0)
  const saveBag = () => { store.set('folde-bag', bag); renderBag() }
  const emptyHTML = `<div class="cart-empty">${ICON.bag}<p class="d-sm">Your bag is empty</p><p>Have a look at what is new, or the pieces people reorder most.</p><div class="chips"><a class="chip" href="new-in">New in</a><a class="chip" href="women">Women</a><a class="chip" href="men">Men</a><a class="chip" href="accessories">Accessories</a></div></div>`
  const lineHTML = (l) => {
    const p = P[l.slug], k = esc(keyOf(l))
    return `<div class="cline">
      <a class="cline-img" href="${l.slug}" tabindex="-1" aria-hidden="true"><img src="./assets/images/${p.i}" alt="" style="object-position:${p.o}" width="110" height="138"></a>
      <div class="cline-info"><a class="cline-name" href="${l.slug}">${esc(p.n)}</a><p class="cline-meta">${esc(l.colour)} · ${esc(sizeText(l.size))}</p>
        <div class="qty" role="group" aria-label="Quantity of ${esc(p.n)}"><button type="button" data-qty="-1" data-key="${k}" aria-label="${l.qty > 1 ? 'Remove one' : 'Remove from bag'}">${ICON.minus}</button><output>${l.qty}</output><button type="button" data-qty="1" data-key="${k}" aria-label="Add one more"${l.qty >= 10 ? ' disabled' : ''}>${ICON.plus}</button></div></div>
      <div class="cline-side"><span>${fmt(p.p * l.qty)}</span><button type="button" class="cline-remove" data-remove="${k}">Remove<span class="sr-only"> ${esc(p.n)}</span></button></div>
    </div>`
  }
  const miniHTML = (l) => { const p = P[l.slug]; return `<div class="mini"><span class="mini-img"><img src="./assets/images/${p.i}" alt="" style="object-position:${p.o}" width="56" height="70"><b>${l.qty}</b></span><span><strong>${esc(p.n)}</strong><small>${esc(l.colour)} · ${esc(sizeText(l.size))}</small></span><span>${fmt(p.p * l.qty)}</span></div>` }
  function renderBag() {
    const n = count(), sub = subtotal(), left = CAT.free - sub
    const focusKey = document.activeElement?.dataset?.key, focusQty = document.activeElement?.dataset?.qty
    $$('[data-cart-count]').forEach((c) => {
      const changed = c.textContent !== String(n)
      c.textContent = n; c.hidden = !n
      if (changed && n) { c.classList.remove('is-bump'); void c.offsetWidth; c.classList.add('is-bump') }
    })
    $$('[data-cart-count-text]').forEach((c) => { c.textContent = n ? `(${n})` : '' })
    $$('[data-open-cart]').forEach((b) => b.setAttribute('aria-label', n ? `Your bag, ${n} item${n > 1 ? 's' : ''}` : 'Your bag, empty'))
    $$('[data-cart-items]').forEach((box) => { box.innerHTML = bag.length ? bag.map(lineHTML).join('') : emptyHTML })
    $$('[data-cart-foot]').forEach((f) => { f.hidden = !bag.length })
    $$('[data-cart-subtotal]').forEach((s) => { s.textContent = fmt(sub) })
    $$('[data-ship-text]').forEach((t) => {
      t.innerHTML = !bag.length ? `Free worldwide shipping on orders over <strong>${fmt(CAT.free)}</strong>.` : left > 0 ? `You are <strong>${fmt(left)}</strong> away from free shipping.` : 'Your order ships free.'
    })
    $$('[data-ship-fill]').forEach((f) => f.style.setProperty('--f', clamp(sub / CAT.free).toFixed(3)))
    $$('[data-mini-lines]').forEach((m) => { m.innerHTML = bag.length ? bag.map(miniHTML).join('') : '<p>Your bag is empty. <a class="text-link" href="shop">Continue shopping</a></p>' })
    renderCheckout()
    if (focusKey) $$(`[data-key][data-qty="${focusQty}"]`).find((b) => b.dataset.key === focusKey && !b.disabled)?.focus()
  }
  const addToBag = (slug, size, colour, qty = 1) => {
    const p = P[slug]
    if (!p) return
    colour = colour || p.col[0][0]
    const line = bag.find((l) => l.slug === slug && l.size === size && l.colour === colour)
    if (line) line.qty = Math.min(10, line.qty + qty)
    else bag.push({ slug, size, colour, qty })
    saveBag()
  }
  const changeQty = (key, d) => {
    const line = bag.find((l) => keyOf(l) === key)
    if (!line) return
    line.qty = Math.min(10, line.qty + d)
    if (line.qty <= 0) bag = bag.filter((l) => l !== line)
    saveBag()
  }
  curListeners.push(renderBag)

  /* ---------------- Search ---------------- */
  const searchText = (slug) => { const p = P[slug]; return `${p.n} ${p.t} ${p.cat} ${p.f} ${p.col.map((c) => c[0]).join(' ')}`.toLowerCase() }
  const searchSlugs = (q) => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w))
    if (!words.length) return []
    return Object.keys(P).filter((s) => words.every((w) => searchText(s).includes(w)))
      .sort((a, b) => (P[b].n.toLowerCase().includes(words[0]) ? 1 : 0) - (P[a].n.toLowerCase().includes(words[0]) ? 1 : 0))
  }
  if (searchDialog) {
    const input = $('[data-search-input]', searchDialog)
    const out = $('[data-search-results]', searchDialog)
    const hint = $('[data-search-hint]', searchDialog)
    let t
    input.addEventListener('input', () => {
      clearTimeout(t)
      t = setTimeout(() => {
        const q = input.value.trim()
        hint.hidden = !!q
        if (!q) { out.innerHTML = ''; return }
        const hits = searchSlugs(q)
        out.innerHTML = hits.length
          ? hits.slice(0, 6).map((s) => { const p = P[s]; return `<a class="sres" href="${s}"><img src="./assets/images/${p.i}" alt="" style="object-position:${p.o}" width="56" height="70"><span><strong>${esc(p.n)}</strong><small>${esc(p.cat)} · ${esc(p.t)}</small></span><span>${fmt(p.p)}</span></a>` }).join('') +
            `<p class="sres-all"><a class="text-link" href="shop?q=${encodeURIComponent(q)}">See all ${hits.length} result${hits.length > 1 ? 's' : ''}</a></p>`
          : `<p class="sres-none">Nothing matches “${esc(q)}”. Try “linen”, “wool” or “shirt”.</p>`
      }, 90)
    })
  }

  /* ---------------- One click handler for the whole page ---------------- */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-wish], [data-quick-add], [data-quick-toggle], [data-open-cart], [data-open-search], [data-open-dialog], [data-close-dialog], [data-qty], [data-remove]')
    if (!t) return
    if (t.matches('[data-wish]')) { e.preventDefault(); toggleWish(t) }
    else if (t.matches('[data-quick-add]')) {
      const p = P[t.dataset.quickAdd]
      addToBag(t.dataset.quickAdd, t.dataset.size)
      const card = t.closest('.pcard')
      card?.classList.remove('is-open')
      if (card) $('[data-quick-toggle]', card)?.setAttribute('aria-expanded', 'false')
      t.blur()
      toast({ img: p.i, text: `<strong>${esc(p.n)}</strong><br>${esc(sizeText(t.dataset.size))} added to your bag.`, action: 'View bag', onAction: () => openDialog(cartDrawer) })
    } else if (t.matches('[data-quick-toggle]')) {
      const card = t.closest('.pcard')
      const open = !card.classList.contains('is-open')
      $$('.pcard.is-open').forEach((c) => { c.classList.remove('is-open'); $('[data-quick-toggle]', c)?.setAttribute('aria-expanded', 'false') })
      card.classList.toggle('is-open', open)
      t.setAttribute('aria-expanded', String(open))
    } else if (t.matches('[data-open-cart]')) openDialog(cartDrawer)
    else if (t.matches('[data-open-search]')) { openDialog(searchDialog); setTimeout(() => $('[data-search-input]', searchDialog)?.focus(), 50) }
    else if (t.matches('[data-open-dialog]')) openDialog(document.getElementById(t.dataset.openDialog))
    else if (t.matches('[data-close-dialog]')) closeDialog(t.closest('dialog'))
    else if (t.matches('[data-qty]')) changeQty(t.dataset.key, Number(t.dataset.qty))
    else if (t.matches('[data-remove]')) {
      const line = bag.find((l) => keyOf(l) === t.dataset.remove)
      changeQty(t.dataset.remove, -99)
      if (line) toast({ text: `${esc(P[line.slug].n)} removed.`, action: 'Undo', onAction: () => addToBag(line.slug, line.size, line.colour, line.qty) })
    }
  })

  /* ---------------- Collection pages: filter, sort, density, ?q= ---------------- */
  const coll = $('[data-collection]')
  const filterForm = $('[data-filters]')
  if (coll && filterForm) {
    const grid = $('[data-grid]', coll)
    const cards = $$('.pcard', grid)
    const q = (new URLSearchParams(location.search).get('q') || '').trim()
    const qHits = q ? new Set(searchSlugs(q)) : null
    const labels = { type: 'Category', size: 'Size', colour: 'Colour', price: 'Price' }
    const state = () => {
      const fd = new FormData(filterForm)
      return { sort: fd.get('sort') || 'featured', type: fd.getAll('type'), size: fd.getAll('size'), colour: fd.getAll('colour'), price: fd.get('price') || '' }
    }
    const matches = (c, s) => {
      const sizes = c.dataset.sizes.split('|'), cols = c.dataset.colours.split('|'), price = Number(c.dataset.price)
      if (s.type.length && !s.type.includes(c.dataset.type)) return false
      if (s.size.length && !s.size.some((x) => sizes.includes(x))) return false
      if (s.colour.length && !s.colour.some((x) => cols.includes(x))) return false
      if (s.price) { const [a, b] = s.price.split('-').map(Number); if (price < a || price >= b) return false }
      if (qHits && !qHits.has(c.dataset.slug)) return false
      return true
    }
    const priceLabel = (v) => { const [a, b] = v.split('-').map(Number); return b > 9000 ? `Over ${fmt(a)}` : a === 0 ? `Under ${fmt(b)}` : `${fmt(a)} to ${fmt(b)}` }
    const apply = (animate = true) => {
      const s = state()
      const order = [...cards].sort((a, b) => {
        if (s.sort === 'low') return a.dataset.price - b.dataset.price
        if (s.sort === 'high') return b.dataset.price - a.dataset.price
        if (s.sort === 'new') return (b.dataset.new - a.dataset.new) || (a.dataset.order - b.dataset.order)
        return a.dataset.order - b.dataset.order
      })
      let k = 0
      order.forEach((c) => {
        grid.appendChild(c)
        const show = matches(c, s)
        c.hidden = !show
        c.classList.remove('is-entering')
        if (show && animate && !reduce) { c.style.setProperty('--k', k++); void c.offsetWidth; c.classList.add('is-entering') }
      })
      const n = cards.filter((c) => !c.hidden).length
      $('[data-count-text]', coll).textContent = `${n} piece${n === 1 ? '' : 's'}`
      $('[data-empty]', coll).hidden = n > 0
      $$('[data-filter-count]').forEach((el) => { el.textContent = n })
      const active = [...s.type.map((v) => ['type', v]), ...s.size.map((v) => ['size', v]), ...s.colour.map((v) => ['colour', v]), ...(s.price ? [['price', s.price]] : [])]
      const badge = $('[data-filter-badge]', coll)
      badge.textContent = active.length; badge.hidden = !active.length
      $('[data-active-filters]', coll).innerHTML = active.map(([key, v]) => {
        const label = `${labels[key]}: ${esc(key === 'price' ? priceLabel(v) : v)}`
        return `<button type="button" class="chip" data-unfilter="${key}" data-value="${esc(v)}" aria-label="Remove filter ${label}">${label}${ICON.close}</button>`
      }).join('') + (active.length > 1 ? '<button type="button" class="chip" data-clear-filters>Clear all</button>' : '')
    }
    filterForm.addEventListener('change', () => apply())
    filterForm.addEventListener('reset', () => setTimeout(() => apply(), 0))
    coll.addEventListener('click', (e) => {
      const un = e.target.closest('[data-unfilter]')
      if (un) {
        if (un.dataset.unfilter === 'price') $('[name="price"][value=""]', filterForm).checked = true
        else { const input = $$(`[name="${un.dataset.unfilter}"]`, filterForm).find((i) => i.value === un.dataset.value); if (input) input.checked = false }
        apply()
        $('[data-open-dialog="filters"]', coll)?.focus()
      }
      if (e.target.closest('[data-clear-filters]')) filterForm.reset()
    })
    curListeners.push(() => apply(false))
    if (q) {
      const note = $('[data-q-note]', coll)
      note.innerHTML = `Results for “<strong>${esc(q)}</strong>”. <a class="text-link" href="${location.pathname.split('/').pop() || 'shop'}">Clear search</a>`
      note.hidden = false
    }
    // Density (desktop)
    const dens = $$('[data-density]', coll)
    const setDensity = (n) => { grid.dataset.cols = n; dens.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.density === n))); store.set('folde-density', n) }
    dens.forEach((b) => b.addEventListener('click', () => setDensity(b.dataset.density)))
    setDensity(store.get('folde-density', '3'))
    apply(false)
  }

  /* ---------------- Product page ---------------- */
  const pdp = $('[data-pdp]')
  if (pdp) {
    const slug = pdp.dataset.pdp
    const slides = $$('[data-pdp-slide]', pdp), thumbs = $$('[data-pdp-thumb]', pdp)
    thumbs.forEach((t, i) => t.addEventListener('click', () => {
      slides.forEach((s, k) => s.classList.toggle('is-on', k === i))
      thumbs.forEach((x, k) => { x.classList.toggle('is-on', k === i); x.setAttribute('aria-pressed', String(k === i)) })
    }))
    const form = $('[data-add-form]', pdp)
    const err = $('[data-size-err]', form)
    $$('[name="colour"]', form).forEach((r) => r.addEventListener('change', () => { $('[data-colour-name]', form).textContent = r.value }))
    $$('[name="size"]', form).forEach((r) => r.addEventListener('change', () => { err.hidden = true; form.classList.remove('is-error') }))
    form.addEventListener('submit', (e) => {
      e.preventDefault()
      const size = $('[name="size"]:checked', form)?.value
      if (!size) {
        err.hidden = false
        form.classList.add('is-error')
        const sizes = $('.sizes', form)
        sizes.classList.remove('is-shake'); void sizes.offsetWidth; sizes.classList.add('is-shake')
        $('[name="size"]:not(:disabled)', form)?.focus()
        return
      }
      addToBag(slug, size, $('[name="colour"]:checked', form)?.value)
      openDialog(cartDrawer)
    })
    // Mobile buy bar appears once the add-to-bag form has scrolled away
    const buybar = $('[data-buybar]')
    if (buybar) {
      const btn = $('[data-buybar-btn]', buybar)
      let shown = null, queued = false
      const check = () => {
        queued = false
        const show = form.getBoundingClientRect().bottom < 0
        if (show === shown) return
        shown = show
        buybar.classList.toggle('is-on', show)
        buybar.setAttribute('aria-hidden', String(!show))
        btn.tabIndex = show ? 0 : -1
      }
      window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(check) } }, { passive: true })
      check()
      btn.addEventListener('click', () => {
        if ($('[name="size"]:checked', form)) form.requestSubmit()
        else { form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); setTimeout(() => form.requestSubmit(), reduce ? 0 : 500) }
      })
    }
    // Recently viewed
    const recent = store.get('folde-recent', []).filter((s) => P[s] && s !== slug)
    store.set('folde-recent', [slug, ...recent].slice(0, 8))
    const box = $('[data-recent]')
    if (box && recent.length) {
      box.innerHTML = recent.slice(0, 4).map(cardHTML).join('')
      $('[data-recent-wrap]').hidden = false
      paintWish()
    }
  }

  /* ---------------- Size tables: cm / inches ---------------- */
  $$('[data-units]').forEach((root) => {
    const btns = $$('[data-unit-btn]', root)
    const set = (u) => {
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.unitBtn === u)))
      $$('[data-cm]', root).forEach((el) => {
        el.textContent = u === 'cm' ? el.dataset.cm : el.dataset.cm.split('–').map((n) => Math.round((Number(n) / 2.54) * 2) / 2).join('–')
      })
      $$('[data-unit]', root).forEach((el) => { el.textContent = `(${u === 'cm' ? 'cm' : 'in'})` })
      store.set('folde-unit', u)
    }
    btns.forEach((b) => b.addEventListener('click', () => set(b.dataset.unitBtn)))
    set(store.get('folde-unit', 'cm'))
  })

  /* ---------------- Cart page discount code (demo) ---------------- */
  $$('[data-code-form]').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault()
    const v = $('input', f).value.trim().toUpperCase()
    $('[data-code-msg]', f).textContent = !v ? 'Enter a discount code.' : v === 'WELCOME10' ? 'WELCOME10 applied: 10% off at checkout.' : `“${v}” is not a valid code. Check the spelling, or contact us.`
  }))

  /* ---------------- Checkout ---------------- */
  const co = $('[data-checkout]')
  const zoneFor = (country) => CAT.zones.find((z) => z.countries.includes(country)) || CAT.zones[CAT.zones.length - 1]
  function renderCheckout() {
    if (!co || !CAT.zones.length) return
    const z = zoneFor(co.elements.country.value)
    const sub = subtotal()
    const express = co.elements.ship.value === 'express'
    const std = sub >= CAT.free ? 0 : z.cost
    const ship = express ? z.expressCost : std
    $('[data-ship-cost="standard"]', co).textContent = std ? fmt(std) : 'Free'
    $('[data-ship-cost="express"]', co).textContent = fmt(z.expressCost)
    $('[data-ship-days]', co).textContent = z.standard
    $('[data-ship-days-x]', co).textContent = z.express
    $$('[data-co-ship]').forEach((el) => { el.textContent = !bag.length ? '—' : ship ? fmt(ship) : 'Free' })
    $$('[data-co-total]').forEach((el) => { el.textContent = fmt(bag.length ? sub + ship : 0) })
  }
  if (co) {
    co.elements.country.addEventListener('change', renderCheckout)
    $$('[name="ship"]', co).forEach((r) => r.addEventListener('change', renderCheckout))
  }
  function placeOrder(form, msg) {
    if (!bag.length) { if (msg) { msg.textContent = 'Your bag is empty. Add something before placing an order.'; msg.hidden = false } return }
    const order = { no: `FD-${Math.floor(10000 + Math.random() * 89999)}`, email: form.elements.email.value.trim(), lines: bag }
    try { sessionStorage.setItem('folde-order', JSON.stringify(order)) } catch (e) { /* ignore */ }
    bag = []
    store.set('folde-bag', bag)
    location.href = 'order-confirmed'
  }
  const confirmBox = $('[data-confirm]')
  if (confirmBox) {
    let order = null
    try { order = JSON.parse(sessionStorage.getItem('folde-order')) } catch (e) { /* ignore */ }
    if (order) {
      $('[data-order-no]', confirmBox).textContent = order.no
      if (order.email) $('[data-order-email]', confirmBox).textContent = order.email
      $('[data-order-lines]', confirmBox).innerHTML = order.lines.filter((l) => P[l.slug]).map(miniHTML).join('')
    }
  }

  renderBag()
})();

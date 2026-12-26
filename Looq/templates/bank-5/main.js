(function () {
  'use strict'

  /* ---------- Settings ---------- */
  // Hours ahead of UTC for the bank. Ghana is UTC+0 all year.
  var UTC_OFFSET = 0
  var CURRENCY = 'GH₵'

  var $ = function (s, r) { return (r || document).querySelector(s) }
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)) }
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  var params = new URLSearchParams(location.search)
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  var money = function (n, dp) { return CURRENCY + ' ' + Number(n).toLocaleString('en-GH', { minimumFractionDigits: dp || 0, maximumFractionDigits: dp || 0 }) }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch (e) { return d } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} }
  }

  /* ---------- Review mode: ?review=1 highlights every figure still to confirm ---------- */
  if (params.has('review') || store.get('bank5-review', false)) {
    store.set('bank5-review', params.get('review') !== '0')
    if (params.get('review') !== '0') {
      document.documentElement.classList.add('review')
      var n = $$('[data-confirm]').length
      var b = document.createElement('div')
      b.className = 'review-banner'
      b.setAttribute('role', 'status')
      b.innerHTML = '<strong>Review mode.</strong> ' + n + ' item' + (n === 1 ? '' : 's') + ' on this page still need the bank to confirm them. They are highlighted in yellow. <a href="?review=0" style="color:#ffd84d;text-decoration:underline">Turn off</a>'
      document.body.appendChild(b)
    }
  }

  /* ---------- Header and menus ---------- */
  var header = $('[data-header]'), bar = $('[data-action-bar]'), prog = $('[data-progress]'), lastY = window.scrollY, ticking = false
  var menuOpen = function () { var m = $('#mobile-menu'); return m && m.classList.contains('is-open') }
  function frame() {
    ticking = false
    var y = window.scrollY, down = y > lastY + 4, up = y < lastY - 4
    if (header) {
      header.classList.toggle('is-stuck', y > 8)
      if (down && y > 320 && !menuOpen() && !$('[data-mega].is-open')) header.classList.add('is-hidden')
      else if (up || y < 120) header.classList.remove('is-hidden')
    }
    if (bar) { if (down && y > 400) bar.classList.add('is-hidden'); else if (up) bar.classList.remove('is-hidden') }
    if (prog) { var h = document.documentElement.scrollHeight - innerHeight; prog.style.setProperty('--p', h > 0 ? Math.min(1, y / h) : 0) }
    if (down || up) lastY = y
    catchUp()
  }
  var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(frame) } }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })

  var megas = $$('[data-mega]')
  function closeMegas(except) {
    megas.forEach(function (m) { if (m === except) return; m.classList.remove('is-open'); $('button', m).setAttribute('aria-expanded', 'false') })
  }
  megas.forEach(function (m) {
    var b = $('button', m), t
    var hover = function () { return window.matchMedia('(hover: hover) and (pointer: fine)').matches }
    b.addEventListener('click', function () { var open = !m.classList.contains('is-open'); closeMegas(m); m.classList.toggle('is-open', open); b.setAttribute('aria-expanded', String(open)) })
    m.addEventListener('mouseenter', function () { if (!hover()) return; clearTimeout(t); t = setTimeout(function () { closeMegas(m); m.classList.add('is-open'); b.setAttribute('aria-expanded', 'true') }, 80) })
    m.addEventListener('mouseleave', function () { if (!hover()) return; clearTimeout(t); t = setTimeout(function () { m.classList.remove('is-open'); b.setAttribute('aria-expanded', 'false') }, 180) })
    m.addEventListener('focusout', function (e) { if (!m.contains(e.relatedTarget)) { m.classList.remove('is-open'); b.setAttribute('aria-expanded', 'false') } })
  })
  document.addEventListener('click', function (e) { if (!e.target.closest('[data-mega]')) closeMegas() })

  var menuBtn = $('[data-menu-button]'), menu = $('#mobile-menu')
  function setMenu(open) {
    if (!menuBtn) return
    menuBtn.setAttribute('aria-expanded', String(open))
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
    menu.classList.toggle('is-open', open)
    document.documentElement.style.overflow = open ? 'hidden' : ''
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true') })
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false) }) })
    window.addEventListener('resize', function () { if (window.innerWidth >= 1280) setMenu(false) })
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var open = $('[data-mega].is-open button')
      closeMegas()
      if (open) open.focus()
      if (menu && menu.classList.contains('is-open')) { setMenu(false); menuBtn.focus() }
    }
  })

  /* ---------- Notice bar: dismissed notices stay dismissed ---------- */
  $$('[data-notice]').forEach(function (n) {
    var id = n.dataset.notice
    if (store.get('bank5-notice-' + id)) { n.remove(); return }
    var x = $('[data-notice-close]', n)
    if (x) x.addEventListener('click', function () { store.set('bank5-notice-' + id, true); n.remove() })
  })

  /* ---------- Sliding hover pill in the main nav ---------- */
  var nav = $('[data-nav]'), pill = $('[data-nav-pill]')
  if (nav && pill) {
    var moveTo = function (el) { if (!el) { pill.style.opacity = '0'; return } pill.style.width = el.offsetWidth + 'px'; pill.style.transform = 'translateX(' + el.offsetLeft + 'px)'; pill.style.opacity = '1' }
    $$('.nav-item', nav).forEach(function (el) { el.addEventListener('mouseenter', function () { moveTo(el) }); el.addEventListener('focus', function () { moveTo(el) }) })
    nav.addEventListener('mouseleave', function () { moveTo($('[data-mega].is-open .nav-item', nav)) })
  }

  /* ---------- Split headings into words for the rise-in effect ---------- */
  function split(el) {
    var i = 0
    Array.prototype.slice.call(el.childNodes).forEach(function (c) {
      var word = function (node) { var w = document.createElement('span'), sp = document.createElement('span'); w.className = 'w'; sp.style.setProperty('--wi', i++); sp.appendChild(node); w.appendChild(sp); return w }
      if (c.nodeType === 3) {
        var frag = document.createDocumentFragment()
        c.textContent.split(/(\s+)/).forEach(function (p) { if (!p) return; frag.appendChild(/^\s+$/.test(p) ? document.createTextNode(p) : word(document.createTextNode(p))) })
        c.parentNode.replaceChild(frag, c)
      } else if (c.nodeType === 1) {
        // Inline elements such as <em> stay whole so their styling is kept
        var ph = document.createComment(''); el.replaceChild(ph, c); el.replaceChild(word(c), ph)
      }
    })
    el.classList.add('is-split')
  }
  if (!calm) {
    $$('[data-split]').forEach(split)
    $$('[data-split-scroll]').forEach(function (el) { split(el); if (!el.closest('[data-reveal]')) el.setAttribute('data-reveal', '') })
  } else $$('[data-split]').forEach(function (el) { el.classList.add('is-split') })

  /* ---------- Count-up numbers ---------- */
  function countUp(el) {
    var to = +el.dataset.count, dp = +(el.dataset.dp || 0), t0 = null, dur = 1600
    var fmt = function (n) { return n.toLocaleString('en-GH', { minimumFractionDigits: dp, maximumFractionDigits: dp }) }
    if (calm) { el.textContent = fmt(to); return }
    var step = function (t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = fmt(to * e); if (k < 1) requestAnimationFrame(step) }
    el.textContent = fmt(0); requestAnimationFrame(step)
  }
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target) } }) }, { threshold: 0.6 })
    $$('[data-count]').forEach(function (el) { cio.observe(el) })
  }

  /* ---------- Reveal on scroll ---------- */
  var pending = []
  function catchUp() {
    pending = pending.filter(function (el) {
      if (el.getBoundingClientRect().top < innerHeight * 0.95) { el.classList.add('is-revealed'); return false }
      return true
    })
  }
  if ('IntersectionObserver' in window && !calm) {
    pending = $$('[data-reveal]')
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-revealed'); io.unobserve(e.target) } }) }, { rootMargin: '0px 0px -6% 0px' })
    pending.forEach(function (el) { io.observe(el) })
    catchUp()
  } else $$('[data-reveal]').forEach(function (el) { el.classList.add('is-revealed') })

  /* ---------- Tabs ---------- */
  $$('[role="tablist"]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list), ink = document.createElement('span')
    ink.className = 'tab-ink'; ink.setAttribute('aria-hidden', 'true'); list.insertBefore(ink, list.firstChild); list.classList.add('has-ink')
    var place = function () { var t = $('[aria-selected="true"]', list) || tabs[0]; ink.style.width = t.offsetWidth + 'px'; ink.style.transform = 'translateX(' + t.offsetLeft + 'px)' }
    function select(t, focus) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; var p = document.getElementById(x.getAttribute('aria-controls')); if (p) { p.hidden = !on; if (on) $$('[data-reveal]', p).forEach(function (r) { r.classList.add('is-revealed') }) } })
      place()
      if (focus) t.focus()
    }
    place(); window.addEventListener('resize', place)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place)
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t) })
      t.addEventListener('keydown', function (e) {
        var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
        if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true) }
        if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true) }
        if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true) }
      })
    })
  })

  /* ---------- Dialogs: search, people, lightbox ---------- */
  var lastFocus
  function openDialog(d) { lastFocus = document.activeElement; if (d.showModal) d.showModal(); else d.setAttribute('open', '') }
  function closeDialog(d) { if (d.close) d.close(); else d.removeAttribute('open'); if (lastFocus && lastFocus.focus) lastFocus.focus() }
  $$('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d) closeDialog(d) })
    d.addEventListener('close', function () { if (lastFocus && lastFocus.focus) lastFocus.focus() })
    $$('[data-close-dialog]', d).forEach(function (b) { b.addEventListener('click', function () { closeDialog(d) }) })
  })

  var sDlg = $('[data-search-dialog]'), sIn = $('[data-search-input]'), sOut = $('[data-search-results]'), index = null
  function runSearch() {
    var q = sIn.value.trim().toLowerCase()
    if (!q) { sOut.innerHTML = '<p class="px-2 py-3 text-muted">Try “susu”, “salary loan”, “Madina” or “annual report”.</p>'; return }
    if (!index) { sOut.innerHTML = '<p class="px-2 py-3 text-muted">Loading…</p>'; return }
    var terms = q.split(/\s+/)
    var hits = index.map(function (x) {
      var t = x.t.toLowerCase(), d = (x.d || '').toLowerCase(), s = 0
      terms.forEach(function (w) { if (t.indexOf(w) === 0) s += 5; else if (t.indexOf(w) > -1) s += 3; if (d.indexOf(w) > -1) s += 1 })
      return { x: x, s: terms.every(function (w) { return t.indexOf(w) > -1 || d.indexOf(w) > -1 }) ? s : 0 }
    }).filter(function (h) { return h.s }).sort(function (a, b) { return b.s - a.s }).slice(0, 10)
    var mark = function (s) { var o = esc(s); terms.forEach(function (w) { if (w.length > 1) o = o.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>') }); return o }
    sOut.innerHTML = hits.length ? hits.map(function (h) { return '<a class="result" href="' + esc(h.x.u) + '"><span class="block text-[.78rem] font-bold uppercase tracking-[.1em] text-brand-2">' + esc(h.x.k) + '</span><span class="block font-display text-[1.1rem] font-bold text-ink">' + mark(h.x.t) + '</span><span class="block text-[.92rem] text-muted">' + mark((h.x.d || '').slice(0, 130)) + '</span></a>' }).join('') : '<p class="px-2 py-3 text-muted">No results for “' + esc(q) + '”. Try another word, or <a class="prose-link" href="contact">ask us</a>.</p>'
  }
  if (sDlg) {
    $$('[data-open-search]').forEach(function (b) { b.addEventListener('click', function () { setMenu(false); openDialog(sDlg); setTimeout(function () { sIn.focus() }, 30) }) })
    sIn.addEventListener('input', runSearch)
    // A search box in the page (the 404 page) hands its words to the site search. Without JavaScript it opens the sitemap
    $$('[data-search-handoff]').forEach(function (f) {
      f.addEventListener('submit', function (e) { e.preventDefault(); setMenu(false); openDialog(sDlg); sIn.value = f.elements.q.value; sIn.dispatchEvent(new Event('focus')); runSearch(); setTimeout(function () { sIn.focus() }, 30) })
    })
    $('[data-search-form]').addEventListener('submit', function (e) { e.preventDefault(); var a = $('a', sOut); if (a) location.href = a.getAttribute('href') })
    sIn.addEventListener('focus', function () {
      if (index) return
      fetch('./assets/search-index.json').then(function (r) { return r.json() }).then(function (j) { index = j; runSearch() }).catch(function () { sOut.innerHTML = '<p class="px-2 py-3 text-muted">Search is not available right now.</p>' })
    })
    document.addEventListener('keydown', function (e) {
      var typing = /input|textarea|select/i.test(document.activeElement.tagName)
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); openDialog(sDlg); sIn.focus() }
    })
    runSearch()
  }

  // Board and management biographies
  var pDlg = $('[data-person-dialog]')
  $$('[data-person]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = $('template', b.closest('.person'))
      $('[data-person-body]', pDlg).innerHTML = t.innerHTML
      openDialog(pDlg)
    })
  })

  // Gallery lightbox: arrow keys, swipe, captions
  var lb = $('[data-lightbox]')
  if (lb) {
    var shots = $$('[data-shot]'), cur = 0, lImg = $('img', lb), cap = $('[data-lb-cap]', lb), count = $('[data-lb-count]', lb)
    var show = function (i) {
      cur = (i + shots.length) % shots.length
      var s = shots[cur]
      lImg.src = s.dataset.full; lImg.alt = s.querySelector('img').alt
      cap.textContent = s.querySelector('img').alt
      count.textContent = (cur + 1) + ' of ' + shots.length
    }
    shots.forEach(function (s, i) { s.addEventListener('click', function () { show(i); openDialog(lb) }) })
    $('[data-lb-prev]', lb).addEventListener('click', function () { show(cur - 1) })
    $('[data-lb-next]', lb).addEventListener('click', function () { show(cur + 1) })
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1) })
    var x0 = null
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX }, { passive: true })
    lb.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1)); x0 = null })
  }

  /* ---------- Opening hours ---------- */
  // data-hours="08:30-16:00|closed" (weekdays|saturday). Sundays and public holidays closed.
  function openState(spec) {
    var d = new Date(Date.now() + UTC_OFFSET * 3600000), day = d.getUTCDay(), m = d.getUTCHours() * 60 + d.getUTCMinutes()
    var parts = spec.split('|'), today = day === 0 ? 'closed' : day === 6 ? parts[1] : parts[0]
    var toM = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1] }
    if (today && today !== 'closed') {
      var r = today.split('-'), o = toM(r[0]), c = toM(r[1])
      if (m >= o && m < c) return { open: true, text: 'Open now, until ' + r[1] }
      if (m < o) return { open: false, text: 'Closed, opens at ' + r[0] }
    }
    var next = day === 5 ? (parts[1] !== 'closed' ? 'Saturday' : 'Monday') : day === 6 || day === 0 ? 'Monday' : 'tomorrow'
    return { open: false, text: 'Closed, opens ' + next + ' at ' + parts[0].split('-')[0] }
  }
  $$('[data-hours]').forEach(function (el) { var s = openState(el.dataset.hours); el.classList.toggle('is-open', s.open); $('span', el).textContent = s.text })

  /* ---------- Branch finder ---------- */
  var finder = $('[data-finder]')
  if (finder) {
    var cards = $$('[data-branch]'), q = $('[data-finder-q]', finder), region = 'all', type = 'all'
    var apply = function () {
      var t = q.value.trim().toLowerCase(), n = 0
      cards.forEach(function (c) {
        var ok = (region === 'all' || c.dataset.region === region) && (type === 'all' || c.dataset.type === type || (type === 'open' && $('.open-dot.is-open', c))) && (!t || c.dataset.text.indexOf(t) > -1)
        c.hidden = !ok; if (ok) n++
      })
      $('[data-finder-count]').textContent = n === cards.length ? 'Showing all ' + n + ' locations' : 'Showing ' + n + ' of ' + cards.length + ' locations'
      $('[data-finder-empty]').hidden = n > 0
    }
    $$('[data-region]', finder).forEach(function (b) { b.addEventListener('click', function () { region = b.dataset.region; $$('[data-region]', finder).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)) }); apply() }) })
    $$('[data-type]', finder).forEach(function (b) { b.addEventListener('click', function () { type = b.dataset.type; $$('[data-type]', finder).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)) }); apply() }) })
    q.addEventListener('input', apply)
    var start = params.get('town'); if (start) { q.value = start; apply() }
  }

  // Copy a GPS address
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.dataset.copy, done = function () { var o = b.innerHTML; b.textContent = 'Copied'; setTimeout(function () { b.innerHTML = o }, 1500) }
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, function () {})
    })
  })

  // About page: step through the mission and vision. Without script both stay visible.
  $$('[data-mv]').forEach(function (card) {
    var slides = $$('[data-mv-slide]', card), nav = $('[data-mv-nav]', card), at = 0
    if (slides.length < 2 || !nav) return
    var name = function (i) { return slides[(i + slides.length) % slides.length].querySelector('h2').textContent.toLowerCase() }
    var show = function (i) {
      at = (i + slides.length) % slides.length
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === at); s.setAttribute('aria-hidden', String(k !== at)) })
      $('[data-mv-prev]', card).setAttribute('aria-label', 'Show ' + name(at - 1))
      $('[data-mv-next]', card).setAttribute('aria-label', 'Show ' + name(at + 1))
    }
    card.classList.add('is-js'); nav.hidden = false
    $('[data-mv-prev]', card).addEventListener('click', function () { show(at - 1) })
    $('[data-mv-next]', card).addEventListener('click', function () { show(at + 1) })
    show(0)
  })

  /* ---------- Simple filters (news, reports, FAQs) ---------- */
  $$('[data-filter-group]').forEach(function (g) {
    var list = $('[data-filter-list="' + g.dataset.filterGroup + '"]')
    $$('[data-filter]', g).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-filter]', g).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)) })
        var f = b.dataset.filter
        $$('[data-cat]', list).forEach(function (c) { c.hidden = f !== 'all' && c.dataset.cat.split(' ').indexOf(f) < 0 })
      })
    })
  })

  /* ---------- Loan calculator ---------- */
  $$('[data-loan-calc]').forEach(function (c) {
    // Match the inputs only: the loan dropdown's options also carry data-months (each loan's maximum term)
    var amt = $('input[data-amount]', c), mon = $('input[data-months]', c), rate = $('input[data-rate]', c)
    var fill = function (r) { r.style.setProperty('--fill', ((r.value - r.min) / (r.max - r.min) * 100) + '%') }
    var calc = function () {
      var P = +amt.value, n = +mon.value, a = Math.min(Math.max(+rate.value || 0, +rate.min || 0), +rate.max || 99) / 100 / 12 // stays within the field's own limits
      var pay = a ? P * a / (1 - Math.pow(1 + a, -n)) : P / n
      $('[data-amount-out]', c).textContent = money(P)
      $('[data-months-out]', c).textContent = n + (n === 1 ? ' month' : ' months')
      var po = $('[data-pay-out]', c); po.textContent = money(Math.round(pay)); if (!calm) { po.classList.remove('is-tick'); void po.offsetWidth; po.classList.add('is-tick') }
      $('[data-total-out]', c).textContent = money(Math.round(pay * n))
      $('[data-interest-out]', c).textContent = money(Math.round(pay * n - P))
      fill(amt); fill(mon)
      var go = $('[data-calc-apply]', c)
      if (go && go.dataset.base) go.href = go.dataset.base + '?amount=' + P + '&months=' + n + '#apply'
      c.dataset.amount = P; c.dataset.months = n
    }
    // On a product page the button jumps to the form below and fills in the amount and period
    var goBtn = $('[data-calc-apply]', c)
    if (goBtn && !goBtn.dataset.base) goBtn.addEventListener('click', function () {
      var f = $('#apply form'); if (!f) return
      if (f.amount) f.amount.value = c.dataset.amount
      if (f.months) f.months.value = c.dataset.months
    })
    var prod = $('[data-calc-product]', c)
    if (prod) prod.addEventListener('change', function () {
      var o = prod.selectedOptions[0]
      amt.min = o.dataset.min; amt.max = o.dataset.max; mon.max = o.dataset.months
      amt.value = Math.min(Math.max(+amt.value, +amt.min), +amt.max); mon.value = Math.min(+mon.value, +mon.max)
      $('[data-calc-apply]', c).dataset.base = o.value
      calc()
    })
    // Arriving from the loan finder: ?loan=auto-loans picks that loan
    if (prod && params.get('loan')) { prod.value = params.get('loan'); if (prod.selectedOptions[0] && prod.value === params.get('loan')) prod.dispatchEvent(new Event('change')) }
    ;[amt, mon, rate].forEach(function (el) { el.addEventListener('input', calc) })
    calc()
  })

  /* ---------- Susu planner ---------- */
  $$('[data-susu]').forEach(function (c) {
    var d = $('[data-daily]', c), days = $('[data-days]', c), wk = $('[data-weeks]', c)
    var calc = function () {
      var total = +d.value * +days.value * +wk.value
      $('[data-daily-out]', c).textContent = money(+d.value)
      $('[data-weeks-out]', c).textContent = wk.value + ' weeks'
      $('[data-susu-out]', c).textContent = money(total)
      ;[d, wk].forEach(function (r) { r.style.setProperty('--fill', ((r.value - r.min) / (r.max - r.min) * 100) + '%') })
    }
    ;[d, days, wk].forEach(function (el) { el.addEventListener('input', calc) })
    calc()
  })

  /* ---------- Forms ---------- */
  var PHONE = /^(\+?233|0)[235]\d{8}$/
  function setErr(input, msg) {
    var field = input.closest('.field') || input.closest('.check') || input.parentElement
    var err = field.querySelector('.err[data-auto]')
    input.classList.toggle('is-bad', !!msg)
    input.setAttribute('aria-invalid', msg ? 'true' : 'false')
    if (msg) {
      if (!err) { err = document.createElement('span'); err.className = 'err'; err.setAttribute('data-auto', ''); err.id = 'e' + Math.random().toString(36).slice(2, 8); field.appendChild(err) }
      err.textContent = msg; err.hidden = false
      input.setAttribute('aria-describedby', [input.dataset.hint, err.id].filter(Boolean).join(' '))
    } else if (err) { err.hidden = true; if (input.dataset.hint) input.setAttribute('aria-describedby', input.dataset.hint); else input.removeAttribute('aria-describedby') }
    return !msg
  }
  function check(i) {
    if (i.disabled || i.closest('[hidden]') || i.closest('.hp')) return true
    var v = (i.value || '').trim()
    if (i.type === 'checkbox') return setErr(i, i.required && !i.checked ? (i.dataset.msg || 'Please tick this box to continue.') : '')
    if (i.type === 'radio') { var g = $$('input[name="' + i.name + '"]', i.form); return !i.required || g.some(function (x) { return x.checked }) ? setErr(i, '') : setErr(i, 'Please choose one.') }
    if (i.required && !v) return setErr(i, 'Please fill this in.')
    if (v && i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return setErr(i, 'Enter an email address like name@example.com.')
    if (v && i.type === 'tel' && !PHONE.test(v.replace(/[\s()-]/g, ''))) return setErr(i, 'Enter a Ghana phone number, for example 024 000 0000.')
    if (v && i.dataset.pattern && !new RegExp(i.dataset.pattern).test(v)) return setErr(i, i.dataset.patternMsg || 'Please check this.')
    if (v && i.dataset.min && +v < +i.dataset.min) return setErr(i, 'The minimum is ' + i.dataset.min + '.')
    return setErr(i, '')
  }
  function validate(root) {
    var bad = $$('input, select, textarea', root).filter(function (i) { return !check(i) })
    if (bad.length) bad[0].focus()
    return !bad.length
  }
  document.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('[aria-invalid="true"]')) check(e.target) })
  document.addEventListener('blur', function (e) { if (e.target.matches && e.target.matches('.input[aria-invalid="true"]')) check(e.target) }, true)

  var ref = function (p) { return p + '-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000) }
  $$('form[data-form]').forEach(function (f) {
    // Prefill from the calculator link: ?amount=&months=
    var a = $('[name="amount"]', f); if (a && params.get('amount')) a.value = params.get('amount')
    var m = $('[name="months"]', f); if (m && params.get('months')) m.value = params.get('months')
    var pr = $('[name="product"]', f); if (pr && params.get('product')) pr.value = params.get('product')
    f.addEventListener('submit', function (e) {
      e.preventDefault()
      // Honeypot: real visitors never see or fill this field
      var hp = $('.hp input', f)
      if (hp && hp.value) return
      if (!validate(f)) return
      // This is where the form would be sent to your server. See README in _build.
      var ok = $('[data-form-ok="' + f.id + '"]') || $('[data-form-ok]', f.parentElement)
      if (ok) {
        var r = $('[data-ref]', ok); if (r) r.textContent = ref(f.dataset.form.toUpperCase().slice(0, 3))
        f.hidden = true; ok.hidden = false; ok.setAttribute('tabindex', '-1'); ok.focus()
      }
    })
  })

  /* ---------- Open an account: four steps ---------- */
  var wiz = $('[data-wizard]')
  if (wiz) {
    var steps = $$('[data-step]', wiz), bars = $$('[data-step-bar]', wiz), at = 0
    var go = function (i, quiet) {
      at = i
      steps.forEach(function (s, k) { s.hidden = k !== i })
      bars.forEach(function (b, k) { b.classList.toggle('bg-brand', k <= i); b.classList.toggle('bg-mint-2', k > i) })
      $('[data-step-label]', wiz).textContent = 'Step ' + (i + 1) + ' of ' + steps.length
      if (i === steps.length - 1) review()
      if (quiet) return
      var h = $('h2', steps[i]); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }) }
      wiz.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
    }
    $$('[data-next]', wiz).forEach(function (b) { b.addEventListener('click', function () { if (validate(steps[at])) go(at + 1) }) })
    $$('[data-back]', wiz).forEach(function (b) { b.addEventListener('click', function () { go(at - 1) }) })
    // Show the right document list for the chosen account
    var docs = function () {
      var c = $('input[name="account"]:checked', wiz)
      $$('[data-docs-for]', wiz).forEach(function (d) { d.hidden = !c || d.dataset.docsFor !== c.value })
    }
    $$('input[name="account"]', wiz).forEach(function (r) { r.addEventListener('change', docs) })
    var pre = params.get('account'); if (pre) { var r0 = $('input[name="account"][value="' + pre + '"]', wiz); if (r0) r0.checked = true }
    docs()
    function review() {
      var get = function (n) { var el = $('[name="' + n + '"]', wiz); if (!el) return ''; if (el.type === 'radio') { var c = $('input[name="' + n + '"]:checked', wiz); return c ? c.dataset.label : '' } return el.tagName === 'SELECT' ? el.selectedOptions[0].text : el.value }
      $('[data-review]', wiz).innerHTML = [['Account', get('account')], ['Name', get('name')], ['Phone', get('phone')], ['Email', get('email') || 'Not given'], ['Branch', get('branch')], ['Best time to call', get('time')]].map(function (r) { return '<div class="flex justify-between gap-4 border-b border-line py-3"><dt class="text-muted">' + r[0] + '</dt><dd class="text-right font-semibold text-ink">' + esc(r[1]) + '</dd></div>' }).join('')
    }
    // First load: show step 1 without moving focus or scrolling
    go(0, true)
  }

  /* ---------- Loan finder ---------- */
  // Each answer set gives [best loan, why it fits, another loan worth a look, why]. Edit the rules here.
  var lf = $('[data-loan-finder]')
  if (lf) {
    var lfOut = lf.nextElementSibling, lfSeen = false
    var GROUP_WHY = 'Members borrow individually and vouch for each other, so no collateral is needed.'
    var PERSONAL_WHY = 'For rent, building, medical bills or a family event, repaid in fixed monthly instalments.'
    var pickLoan = function (e, u, s) {
      var sal = e === 'salary-here', small = s === 'small' || s === 'mid'
      if (u === 'school') return ['school-fees-loans', 'Fees are paid on time, even straight to the school, and you repay over the term.', sal ? 'salary-loans' : null, ' if you would rather spread the cost over longer.']
      if (u === 'vehicle') return ['auto-loans', e === 'trade' || e === 'group' ? 'A taxi, trotro or truck can repay the loan from what it earns.' : 'Finance for a new or used vehicle, with fixed monthly repayments.', 'motor-insurance', ', so the vehicle is covered from day one.']
      if (u === 'festive') return ['christmas-easter-loans', 'Money before the holidays, repaid over the months after.', e === 'trade' ? 'micro-loans' : sal ? 'salary-overdrafts' : null, e === 'trade' ? ' for stock the rest of the year.' : ' for the days before payday.']
      if (u === 'payday') {
        if (sal) return ['salary-overdrafts', 'An agreed limit on your salary account, cleared automatically when your salary comes in.', 'salary-loans', ' if you need longer to repay.']
        if (e === 'trade') return ['business-overdrafts', 'Draw beyond your balance when customers pay late, and pay interest only on what you use.', 'micro-loans', ' for smaller amounts.']
        if (e === 'group') return ['micro-loans', 'Small, short loans with repayments collected at your stall.', 'group-loans', '. ' + GROUP_WHY]
        return ['personal-loans', 'A short loan repaid in fixed monthly instalments.', 'salary-overdrafts', '. Move your salary to us and you can draw on it before payday.']
      }
      if (u === 'business') {
        if (e === 'group') return ['group-loans', GROUP_WHY, 'micro-loans', ' if you would rather borrow on your own.']
        if (small) return ['micro-loans', 'Small loans for traders, with repayments collected at your stall. Your susu record helps you qualify.', 'group-loans', ' if you trade alongside people you trust.']
        return ['business-loans', 'Working capital and equipment finance, with repayments that match your cash flow.', e === 'trade' ? 'business-overdrafts' : 'micro-loans', e === 'trade' ? ' for day-to-day cash flow.' : ' for a smaller start.']
      }
      if (sal) return ['salary-loans', 'Your salary is paid here, so you can repay over up to 60 months with small monthly repayments.', 'personal-loans', ' for a shorter loan.']
      if (e === 'salary-other') return ['personal-loans', PERSONAL_WHY, 'salary-loans', '. Move your salary to us and you can repay over up to 60 months.']
      if (e === 'group') return ['personal-loans', PERSONAL_WHY, 'group-loans', ' for your trade, with no collateral.']
      return ['personal-loans', PERSONAL_WHY, 'micro-loans', ' if the money is for your trade.']
    }
    var lfAlt = $('[data-lf-alt]', lfOut), lfNames = JSON.parse(lfAlt.dataset.names)
    var lfUpdate = function () {
      var v = function (n) { var c = $('input[name="' + n + '"]:checked', lf); return c ? c.value : '' }
      var e = v('earn'), u = v('use'), s = v('size'), left = [e, u, s].filter(function (x) { return !x }).length
      $('[data-lf-left]', lfOut).textContent = left + ' to go.'
      var r = left ? null : pickLoan(e, u, s)
      $('[data-lf-empty]', lfOut).hidden = !!r
      $$('[data-lf-result]', lfOut).forEach(function (b) { var on = !!r && b.dataset.lfResult === r[0]; b.hidden = !on; if (on) $('[data-lf-why]', b).textContent = r[1] })
      lfAlt.hidden = !(r && r[2])
      if (r && r[2]) { var a = $('[data-lf-alt-link]', lfAlt); a.textContent = lfNames[r[2]]; a.href = r[2]; $('[data-lf-alt-why]', lfAlt).textContent = r[3] }
      // On narrow screens the answer sits below the questions: bring it into view the first time
      if (r && !lfSeen) { lfSeen = true; if (window.innerWidth < 1024) lfOut.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }) }
    }
    lf.addEventListener('change', lfUpdate)
    lfUpdate()
  }

  /* ---------- What to bring: personal checklist ---------- */
  var cl = $('[data-checklist]')
  if (cl) {
    var clPick = $('[data-cl-pick]', cl), clTicks = store.get('bank5-checklist', {})
    var clShow = function () {
      var box = clPick.value ? $('[data-cl-for="' + clPick.value + '"]', cl) : null
      $$('[data-cl-for]', cl).forEach(function (b) { b.hidden = b !== box })
      $('[data-cl-actions]', cl).hidden = !box
      if (!box) return
      var items = $$('[data-cl-item]', box), done = items.filter(function (i) { return i.checked }).length
      $('[data-cl-count]', cl).textContent = done === items.length ? 'All ' + done + ' ready' : done + ' of ' + items.length + ' ready'
      $('[data-cl-wa]', cl).href = box.dataset.wa
    }
    $$('[data-cl-item]', cl).forEach(function (i) {
      i.checked = !!clTicks[i.dataset.clItem]
      i.addEventListener('change', function () { clTicks[i.dataset.clItem] = i.checked ? 1 : 0; store.set('bank5-checklist', clTicks); clShow() })
    })
    clPick.addEventListener('change', function () { clShow(); if (history.replaceState) history.replaceState(null, '', clPick.value ? '?item=' + clPick.value + '#checklist' : location.pathname) })
    var clItem = params.get('item'); if (clItem && $('[data-cl-for="' + clItem + '"]', cl)) clPick.value = clItem
    clShow()
    // Print just this list
    $('[data-print-one]', cl).addEventListener('click', function () { document.documentElement.classList.add('print-one'); window.print() })
    window.addEventListener('afterprint', function () { document.documentElement.classList.remove('print-one') })
  }

  /* ---------- Pointer effects: hero parallax, magnetic buttons ---------- */
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  if (fine && !calm) {
    $$('[data-parallax-scene]').forEach(function (scene) {
      var host = scene.closest('section') || scene, items = $$('[data-depth]', scene), raf = 0, tx = 0, ty = 0
      host.addEventListener('pointermove', function (e) {
        var r = host.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5
        if (!raf) raf = requestAnimationFrame(function () { raf = 0; items.forEach(function (it) { var d = +it.dataset.depth; it.style.transform = 'translate3d(' + (-tx * d).toFixed(1) + 'px,' + (-ty * d).toFixed(1) + 'px,0)' }) })
      })
      host.addEventListener('pointerleave', function () { items.forEach(function (it) { it.style.transition = 'transform .8s cubic-bezier(.16,1,.3,1)'; it.style.transform = ''; setTimeout(function () { it.style.transition = '' }, 800) }) })
    })
    $$('[data-magnetic]').forEach(function (b) {
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + 'px' })
      b.addEventListener('pointerleave', function () { b.style.transition = 'translate .6s cubic-bezier(.34,1.56,.64,1), background-color .25s, box-shadow .3s'; b.style.translate = ''; setTimeout(function () { b.style.transition = '' }, 600) })
    })
  }

  /* ---------- Horizontal scroller: buttons and mouse drag ---------- */
  $$('[data-scroller]').forEach(function (sc) {
    var by = function (dir) { var item = sc.firstElementChild; sc.scrollBy({ left: dir * (item ? item.offsetWidth + 16 : 300), behavior: calm ? 'auto' : 'smooth' }) }
    var prevs = $$('[data-scroll-prev="' + sc.id + '"]'), nexts = $$('[data-scroll-next="' + sc.id + '"]'), navs = $$('[data-scroll-nav="' + sc.id + '"]')
    prevs.forEach(function (b) { b.addEventListener('click', function () { by(-1) }) })
    nexts.forEach(function (b) { b.addEventListener('click', function () { by(1) }) })
    // Arrows reflect the real position: disabled at either end, hidden when everything fits.
    // If the focused arrow becomes disabled, focus moves to the other one so keyboard users are not stranded.
    var sync = function () {
      var max = sc.scrollWidth - sc.clientWidth, x = sc.scrollLeft, atStart = x <= 2, atEnd = x >= max - 2
      navs.forEach(function (n) { n.classList.toggle('is-static', max <= 2) })
      prevs.forEach(function (b) { if (atStart && !atEnd && document.activeElement === b && nexts[0]) nexts[0].focus(); b.disabled = atStart })
      nexts.forEach(function (b) { if (atEnd && !atStart && document.activeElement === b && prevs[0]) prevs[0].focus(); b.disabled = atEnd })
    }
    // Scroll events already fire at most once per frame, so update directly
    sc.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    window.addEventListener('load', sync)
    sync()
    var x0 = 0, s0 = 0, down = false, moved = false
    sc.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = sc.scrollLeft })
    window.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - x0; if (Math.abs(dx) > 5) { moved = true; sc.classList.add('is-drag') } sc.scrollLeft = s0 - dx })
    window.addEventListener('pointerup', function () { if (!down) return; down = false; setTimeout(function () { sc.classList.toggle('is-drag', false) }, 0) })
    sc.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false } }, true)
    sc.addEventListener('dragstart', function (e) { e.preventDefault() })
  })

  /* ---------- Legal pages: highlight the section being read ---------- */
  var toc = $('[data-toc]')
  if (toc && 'IntersectionObserver' in window) {
    var tLinks = $$('[data-toc-link]', toc), secs = tLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)) }).filter(Boolean)
    var mark = function (id) { tLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + id) }) }
    var sio = new IntersectionObserver(function (en) {
      var vis = en.filter(function (e) { return e.isIntersecting }).sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top })
      if (vis.length) mark(vis[0].target.id)
    }, { rootMargin: '-110px 0px -60% 0px' })
    secs.forEach(function (s) { sio.observe(s) })
    if (secs[0]) mark(secs[0].id)
  }
  // Close the mobile contents list after choosing a section
  $$('.toc-m a').forEach(function (a) { a.addEventListener('click', function () { a.closest('details').open = false }) })

  // Print buttons
  $$('[data-print]').forEach(function (b) { b.addEventListener('click', function () { window.print() }) })

  /* ---------- Spinning dot globe (homepage branches) ---------- */
  // Land mask from Natural Earth 1:110m land (public domain): one row per 2.4 degrees of latitude,
  // [latitude, dots in the row, land bits as hex]. data-pin="lat,lon" is where the branches are.
  // The globe spins in, settles with the pin facing the viewer, then rocks gently (paused on hover or
  // keyboard focus). The branch links fan out around the pin: column 0 to the east, column 1 to the west.
  var LAND = {"step":2.4,"rows":[[-88.8,3,"0"],[-86.4,9,"000"],[-84.0,16,"7fff"],[-81.6,22,"3efff8"],[-79.2,28,"7f3fffe"],[-76.8,34,"1fc3ffff0"],[-74.4,40,"00783ffffc"],[-72.0,46,"000603fffff8"],[-69.6,52,"00008001f7ff8"],[-67.2,58,"000020000417f80"],[-64.8,64,"0000000000000000"],[-62.4,69,"000000000000000000"],[-60.0,75,"0000000000000000000"],[-57.6,80,"00000000000000000000"],[-55.2,86,"0000002000000000000000"],[-52.8,91,"00000010000000000000000"],[-50.4,96,"0000000c0000000000000000"],[-48.0,100,"0000000700000000000000000"],[-45.6,105,"000000018000000000000000040"],[-43.2,109,"00000000e0000000000000000020"],[-40.8,114,"00000000380000000000000000008"],[-38.4,118,"000000001f00000000000000002008"],[-36.0,121,"000000000f80000000000000001e000"],[-33.6,125,"0000000003f000000700000003c7e000"],[-31.2,128,"0000000001fc000003e00000007ffc00"],[-28.8,131,"0000000001ff000001f80000001fff800"],[-26.4,134,"00000000007f8000007e00000007fff000"],[-24.0,137,"00000000003fe000003fc6000000fffc000"],[-21.6,139,"00000000003ffc00001fe30000003ffe040"],[-19.2,142,"00000000001ffe00000ff8c0000001ff8000"],[-16.8,144,"00000000001fff000007ff300000007ec000"],[-14.4,145,"00000000003fff800007ff880000001600000"],[-12.0,147,"00000000003fffc00001ffc00000000090000"],[-9.6,148,"00000000003fffe00001ffc00000000001000"],[-7.2,149,"00000000007ffff00000ffe0000001800e1000"],[-4.8,149,"00000000007fffe00001ffe0000004001e4000"],[-2.4,150,"00000000007fff000001fff000000674080000"],[0.0,150,"00000000003ffc000001fff800000cf0000000"],[2.4,150,"00000000003ffc000001fffc00000c70000000"],[4.8,149,"00000000003ff8000107fffc00002830000000"],[7.2,149,"00000000003fc00007fffffe00000002000000"],[9.6,148,"00000000011780000ffffffe0040240800000"],[12.0,147,"00000000020000001fffffe000c01c0800000"],[14.4,145,"000000001e0000003fffffb00180f04000000"],[16.8,144,"00000000f80000007fffff7c0783e0800000"],[19.2,142,"00400003903000007ffffdfc0f0fa0000000"],[21.6,139,"0080000701000001fffff7f0fe7e8000000"],[24.0,137,"0000002e00000001ffffdfc3ffffa000000"],[26.4,134,"0000003e08000003ffff7cffffff000000"],[28.8,131,"0000007e10000003ffffeffffffc00000"],[31.2,128,"000000ffe0000007fddfffffffe20000"],[33.6,125,"000003ffe000000fc01fffffff000000"],[36.0,121,"00000fffe0000007007ffffff930000"],[38.4,118,"00001fffc00000e02fe7ffffc80000"],[40.8,114,"00003fffc0000387ffbffffec4000"],[43.2,109,"00007fff80000fae1bfffffe4000"],[45.6,105,"0000ffffe0000f7bcffffff8000"],[48.0,100,"0001ffff20007fffffffffc00"],[50.4,96,"0001ffff0000fffffffff800"],[52.8,91,"0007ffbe001dffffffffc40"],[55.2,86,"000ffef80020ffffffe0c0"],[57.6,80,"003fe1c00117fffffe10"],[60.0,75,"1effc60001affffffd0"],[62.4,69,"1fffa4400dfffffff0"],[64.8,64,"3fff31883fffffff"],[67.2,58,"7ffffffe0800000"],[69.6,52,"3de91e0407ffd"],[72.0,46,"01f8f0007e40"],[74.4,40,"0203c02300"],[76.8,34,"007e20000"],[79.2,28,"0179040"],[81.6,22,"07c000"],[84.0,16,"0000"],[86.4,9,"000"],[88.8,3,"0"]]}
  $$('[data-globe]').forEach(function (el) {
    var cv = $('canvas', el), ctx = cv.getContext('2d')
    el.classList.add('is-live') // until now (or with no JavaScript) the branch links show as a plain list
    var D = Math.PI / 180, TILT = 10 * D, ST = Math.sin(TILT), CT = Math.cos(TILT), SPIN = 3400
    var pin = (el.dataset.pin || '0,0').split(',').map(function (v) { return +v * D })
    var cols = [0, 1].map(function (c) { return { cap: $('[data-globe-cap][data-col="' + c + '"]', el), links: $$('[data-globe-br][data-col="' + c + '"]', el) } })
    // Per dot: cos(lat), sin(lat), longitude, land flag
    var pts = []
    LAND.rows.forEach(function (r) {
      var lat = r[0] * D, n = r[1], hex = r[2]
      for (var k = 0; k < n; k++) pts.push(Math.cos(lat), Math.sin(lat), (-180 + (k + 0.5) * 360 / n) * D, (parseInt(hex[k >> 2], 16) >> (3 - (k & 3))) & 1)
    })
    pts = new Float32Array(pts)
    var css = getComputedStyle(el), ink = css.color, brand = css.getPropertyValue('--color-brand').trim() || '#119a52'
    var W = 0, H = 0, dpr = 1
    var size = function () { var r = el.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr) }
    var rest = -pin[1], from = rest - 2.3 * Math.PI
    var ease = function (x) { return 1 - Math.pow(1 - x, 3) }
    var place = function (node, x, y, op) { node.style.opacity = op; node.style.visibility = op > 0.05 ? 'visible' : 'hidden'; node.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)' }
    // t = ms since the spin started; rock = ms of rocking time (frozen while paused)
    var draw = function (t, rock) {
      var k = calm ? 1 : Math.min(1, t / SPIN)
      var rot = k < 1 ? from + (rest - from) * ease(k) : rest + 0.11 * Math.sin(rock / 2600)
      var R = Math.min(W, H) * 0.43, cx = W / 2, cy = H / 2
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.fillStyle = ink
      for (var i = 0; i < pts.length; i += 4) {
        var l = pts[i + 2] + rot, x = pts[i] * Math.sin(l), z0 = pts[i] * Math.cos(l), y = pts[i + 1] * CT - z0 * ST, z = pts[i + 1] * ST + z0 * CT
        if (z < 0.02) continue
        var px = cx + x * R, py = cy - y * R
        // Fade towards the rim and the lower half, like a lit sphere
        var a = Math.min(1, z * 1.7) * (0.45 + 0.55 * Math.min(1, Math.max(0, (1 - y) / 1.1)))
        if (pts[i + 3]) { ctx.globalAlpha = 0.8 * a; ctx.beginPath(); ctx.arc(px, py, 1.9, 0, 6.3); ctx.fill() }
        else { ctx.globalAlpha = 0.14 * a; ctx.fillRect(px - 0.8, py - 0.8, 1.6, 1.6) }
      }
      var cl = Math.cos(pin[0]), lp = pin[1] + rot, x2 = cl * Math.sin(lp), z1 = cl * Math.cos(lp), y2 = Math.sin(pin[0]) * CT - z1 * ST, z2 = Math.sin(pin[0]) * ST + z1 * CT
      var ppx = cx + x2 * R, ppy = cy - y2 * R, pv = Math.max(0, Math.min(1, (z2 - 0.2) * 3))
      // Branch labels come in once the spin has almost settled, one after another
      var show = calm ? 1 : Math.max(0, Math.min(1, (t - SPIN * 0.8) / 700))
      ctx.strokeStyle = brand; ctx.lineWidth = 1
      var gap = Math.max(18, Math.min(56, W * 0.07))
      cols.forEach(function (c, ci) {
        if (!c.links.length) return
        var ch = c.links[0].offsetHeight, capH = c.cap ? c.cap.offsetHeight + 6 : 0, step = Math.max(ch, 44) + 8 // 44px tap areas, 8px apart
        var colH = capH + c.links.length * step - 6
        var cw = Math.max.apply(null, c.links.map(function (a) { return a.offsetWidth }))
        var x0 = ci ? ppx - gap - cw : ppx + gap
        x0 = Math.min(Math.max(4, x0), W - cw - 4)
        var y0 = Math.min(Math.max(4, ppy - colH / 2), H - colH - 4)
        if (c.cap) place(c.cap, ci ? x0 + cw - c.cap.offsetWidth : x0, y0, show)
        c.links.forEach(function (a, n) {
          var o = Math.max(0, Math.min(1, show * (c.links.length + 2) - n)) * pv, ly = y0 + capH + n * step
          var aw = a.offsetWidth, lx = ci ? x0 + cw - aw : x0
          place(a, lx, ly, o)
          if (o > 0) { ctx.globalAlpha = 0.28 * o; ctx.beginPath(); ctx.moveTo(ppx, ppy); ctx.lineTo(ci ? lx + aw : lx, ly + ch / 2); ctx.stroke() }
        })
      })
      // The pin and its pulse, on top of the lines
      if (pv > 0) {
        var p = calm ? 0.35 : (t / 1600) % 1
        ctx.fillStyle = brand
        ctx.globalAlpha = pv * (1 - p); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ppx, ppy, 6 + p * 18, 0, 6.3); ctx.stroke()
        ctx.globalAlpha = pv; ctx.beginPath(); ctx.arc(ppx, ppy, 6, 0, 6.3); ctx.fill()
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ppx, ppy, 2.2, 0, 6.3); ctx.fill()
      }
      ctx.globalAlpha = 1
    }
    var on = false, raf = 0, t0 = 0, last = 0, rock = 0, hold = false, started = false, seen = false
    var loop = function (now) {
      if (!t0) { t0 = seen ? now - SPIN * 2 : now; last = now }
      var t = now - t0
      if (t > SPIN && !hold) rock += now - last
      last = now
      draw(t, rock)
      if (on) raf = requestAnimationFrame(loop)
    }
    // Keep still while someone is pointing at or tabbing through the branches
    el.addEventListener('pointerenter', function () { hold = true })
    el.addEventListener('pointerleave', function () { hold = false })
    el.addEventListener('focusin', function () { hold = true })
    el.addEventListener('focusout', function () { hold = false })
    size()
    if ('ResizeObserver' in window) new ResizeObserver(function () { size(); if (!on) draw(started ? SPIN * 2 : 0, rock) }).observe(el)
    if (calm || !('IntersectionObserver' in window)) { draw(SPIN * 2, 0); return }
    draw(0, 0)
    new IntersectionObserver(function (es) {
      var vis = es[0].isIntersecting
      if (vis && !on) {
        // The spin plays once; coming back later picks up the rocking
        on = true; seen = started; started = true; t0 = 0
        raf = requestAnimationFrame(loop)
      } else if (!vis && on) { on = false; cancelAnimationFrame(raf) }
    }, { threshold: 0.25 }).observe(el)
  })

  onScroll()
})()

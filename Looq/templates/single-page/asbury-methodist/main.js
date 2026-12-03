/* Asbury Methodist Church — main.js
   Shared Looq behaviour (header, menu, reveals, nav highlight, form, action bar, dialogs),
   then this template's own features:
   - Season engine: works out today's liturgical season in Ghana time and sets <html data-season>, which recolours the site,
     and fills [data-season-label] and [data-season-word] ("Advent · Week 1").
   - Next service: shows the next (or current) weekly service from [data-service-time] and highlights it.
   - Church calendar: each [data-event] repeats by its data-rule (fixed date, nth weekday, or days from Easter or
     Advent Sunday). The script finds each event's next date, sorts the calendar into months for the next twelve
     months, marks the next event, and builds the three Upcoming events cards from it.
   - Year wheel: the same events drawn as dots on a ring of the next twelve months in liturgical colours, with a
     viewer for the selected event, arrow-key navigation and a toggle to show the full list.
   - Map: [data-map] data-lat/data-lng become an OpenStreetMap embed, and set the "Get directions" and larger-map links.
   - Copy buttons: [data-copy] copies a MoMo or account number and announces it.
   No libraries. Respects prefers-reduced-motion.

   Forms: <form data-form novalidate>. Required fields, email format and phone length (9+ digits) are checked on submit.
   A hidden honeypot (name="website") drops bots. Connect a real endpoint before launch: set the form's action and
   data-endpoint="ajax" to post with fetch, or leave it to show the demo success panel. */
(() => {
  'use strict'

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const $ = (selector, root = document) => root.querySelector(selector)
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector))

  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear() })

  // Header state
  const header = $('[data-header]')
  if (header) {
    const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
  }

  // Mobile menu
  const menuButton = $('[data-menu-button]')
  const menuPanel = menuButton && document.getElementById(menuButton.getAttribute('aria-controls'))
  if (menuButton && menuPanel) {
    let open = false
    const setMenu = (next, returnFocus = false) => {
      open = next
      menuPanel.classList.toggle('is-open', open)
      menuPanel.inert = !open
      header?.classList.toggle('menu-open', open)
      document.body.classList.toggle('menu-open', open)
      menuButton.setAttribute('aria-expanded', String(open))
      menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
      if (open) window.setTimeout(() => $('a, button', menuPanel)?.focus(), 60)
      else if (returnFocus) menuButton.focus()
    }
    menuPanel.inert = true
    menuButton.addEventListener('click', () => setMenu(!open))
    $$('a', menuPanel).forEach((a) => a.addEventListener('click', () => setMenu(false)))
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) setMenu(false, true) })
    window.addEventListener('resize', () => { if (open && window.innerWidth >= 1024) setMenu(false) })
  }

  // Scroll reveals (below the fold only, so content never starts hidden without JS)
  const reveals = $$('[data-reveal]')
  if (reveals.length && !reduceMotion && 'IntersectionObserver' in window) {
    const fold = window.innerHeight * 0.92
    const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      entry.target.classList.remove('reveal-pending')
      io.unobserve(entry.target)
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
    reveals.forEach((el) => {
      if (el.getBoundingClientRect().top > fold) { el.classList.add('reveal-pending'); io.observe(el) }
    })
  }

  // In-page nav highlighting
  const navLinks = $$('[data-nav]')
  if (navLinks.length && 'IntersectionObserver' in window) {
    const byId = new Map(navLinks.map((a) => [a.hash.slice(1), a]))
    const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
      const link = byId.get(entry.target.id)
      if (!link) return
      if (entry.isIntersecting) { navLinks.forEach((a) => a.removeAttribute('aria-current')); link.setAttribute('aria-current', 'true') }
      else link.removeAttribute('aria-current')
    }), { rootMargin: '-45% 0px -50% 0px' })
    byId.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s) })
  }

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

  // Enquiry forms
  $$('[data-form]').forEach((form) => {
    const msg = $('[data-form-msg]', form)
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
      if (first) { if (msg) msg.hidden = false; first.focus(); return }
      if (msg) msg.hidden = true
      const submit = $('[type="submit"]', form)
      submit?.setAttribute('aria-busy', 'true')
      submit && (submit.disabled = true)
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
        if (msg) { msg.textContent = 'Sorry, that didn’t send. Please try again, or call or WhatsApp the church office.'; msg.hidden = false }
      } finally {
        submit?.removeAttribute('aria-busy')
        submit && (submit.disabled = false)
      }
    })
  })

  // Mobile action bar steps aside near its target
  const bar = $('[data-action-bar]')
  const barTarget = bar && $(bar.dataset.actionTarget || '#contact')
  if (bar && barTarget && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => bar.classList.toggle('is-hidden', entry.isIntersecting), { threshold: 0.15 }).observe(barTarget)
  }

  // Dialogs
  $$('[data-open-dialog]').forEach((trigger) => {
    const dialog = document.getElementById(trigger.dataset.openDialog)
    if (dialog && typeof dialog.showModal === 'function') trigger.addEventListener('click', () => dialog.showModal())
  })
  $$('dialog').forEach((dialog) => {
    $$('[data-close-dialog]', dialog).forEach((b) => b.addEventListener('click', () => dialog.close()))
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close() })
  })

  /* =====================================================================
     Asbury Methodist: the church year
     ===================================================================== */

  // ---- Dates. Ghana keeps GMT all year, so a UTC midnight timestamp is a Ghana calendar day. ----
  const DAY = 86400000
  const ymd = (y, m, d) => Date.UTC(y, m - 1, d)
  const addDays = (t, n) => t + n * DAY
  const dow = (t) => new Date(t).getUTCDay()
  const yearOf = (t) => new Date(t).getUTCFullYear()
  const nowParts = () => {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Accra', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date())
    const get = (type) => Number(parts.find((p) => p.type === type)?.value)
    return { y: get('year'), m: get('month'), d: get('day'), minutes: get('hour') * 60 + get('minute') }
  }
  const now = nowParts()
  const today = ymd(now.y, now.m, now.d)

  // Easter Sunday (anonymous Gregorian algorithm)
  const easter = (y) => {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451)
    const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1
    return ymd(y, month, day)
  }
  // Advent Sunday: the fourth Sunday before Christmas Day
  const adventSunday = (y) => { const xmas = ymd(y, 12, 25); return addDays(xmas, -((dow(xmas) || 7) + 21)) }

  // The seasons of the church year that contains day t
  const churchYear = (t) => {
    const y0 = t >= adventSunday(yearOf(t)) ? yearOf(t) : yearOf(t) - 1
    const y1 = y0 + 1
    const E = easter(y1)
    const jan6 = ymd(y1, 1, 6)
    const baptism = addDays(jan6, 7 - dow(jan6)) // the Sunday after 6 January
    const start = adventSunday(y0)
    const end = addDays(adventSunday(y1), -1)
    const seg = (key, from, to) => ({ key, from, to, days: Math.round((to - from) / DAY) + 1 })
    return {
      y0, y1, start, end, E,
      segments: [
        seg('advent', start, ymd(y0, 12, 24)),
        seg('christmas', ymd(y0, 12, 25), ymd(y1, 1, 5)),
        seg('epiphany', jan6, baptism),
        seg('ordinary1', addDays(baptism, 1), addDays(E, -47)),
        seg('lent', addDays(E, -46), addDays(E, -8)),
        seg('holyweek', addDays(E, -7), addDays(E, -1)),
        seg('easter', E, addDays(E, 48)),
        seg('pentecost', addDays(E, 49), addDays(E, 55)),
        seg('ordinary2', addDays(E, 56), end),
      ],
    }
  }

  const SEASON = {
    advent: { theme: 'advent', word: 'Advent', label: (w) => `Advent · Week ${w}` },
    christmas: { theme: 'christmas', word: 'Christmas', label: () => 'Christmastide' },
    epiphany: { theme: 'epiphany', word: 'Epiphany', label: () => 'Epiphany' },
    ordinary1: { theme: 'ordinary', word: 'Ordinary', label: () => 'Ordinary time' },
    lent: { theme: 'lent', word: 'Lent', label: (w) => `Lent · Week ${w}` },
    holyweek: { theme: 'holyweek', word: 'Holy Week', label: () => 'Holy Week' },
    easter: { theme: 'easter', word: 'Easter', label: (w) => `Eastertide · Week ${w}` },
    pentecost: { theme: 'pentecost', word: 'Pentecost', label: () => 'Pentecost' },
    ordinary2: { theme: 'ordinary', word: 'Ordinary', label: () => 'Ordinary time' },
  }

  const cy = churchYear(today)
  const current = cy.segments.find((s) => today >= s.from && today <= s.to) || cy.segments[cy.segments.length - 1]
  const info = SEASON[current.key]
  const week = Math.floor((today - current.from) / DAY / 7) + 1
  document.documentElement.dataset.season = info.theme
  $$('[data-season-label]').forEach((el) => { el.textContent = info.label(week) })
  $$('[data-season-word]').forEach((el) => { el.textContent = info.word })

  // ---- Church calendar: every event repeats by its rule; the next three become the upcoming cards ----
  const calendar = $('[data-calendar]')
  if (calendar) {
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    const dateParts = (t) => { const x = new Date(t); return { y: x.getUTCFullYear(), m: x.getUTCMonth(), d: x.getUTCDate(), w: x.getUTCDay() } }
    const isoDay = (t) => new Date(t).toISOString().slice(0, 10)
    const nthWeekday = (y, month, weekday, n) => {
      if (n < 0) { const last = ymd(y, month + 1, 0); return addDays(last, -((dow(last) - weekday + 7) % 7)) }
      const first = ymd(y, month, 1)
      return addDays(first, ((weekday - dow(first) + 7) % 7) + (n - 1) * 7)
    }
    // A rule gives the event's start day in a given year (null if the rule cannot be read)
    const startIn = (rule, y) => {
      const [kind, a = '', b, c] = String(rule).split(':')
      if (kind === 'fixed') { const [m, d] = a.split('-').map(Number); return m && d ? ymd(y, m, d) : null }
      if (kind === 'easter') return addDays(easter(y), Number(a) || 0)
      if (kind === 'advent') return addDays(adventSunday(y), Number(a) || 0)
      if (kind === 'nth') return nthWeekday(y, Number(c), Number(b), Number(a))
      return null
    }
    const winStart = ymd(now.y, now.m, 1), winEnd = ymd(now.y, now.m + 12, 1) // the next twelve months, from the 1st of this month
    const horizon = winEnd
    const events = $$('[data-event]', calendar).map((el) => {
      const days = Math.max(1, Number(el.dataset.days) || 1)
      // the earliest occurrence that has not finished yet
      for (let y = yearOf(today) - 1; y <= yearOf(today) + 2; y++) {
        const start = startIn(el.dataset.rule, y)
        if (start === null) return null
        const end = addDays(start, days - 1)
        if (end >= today) return { el, start, end, days }
      }
      return null
    }).filter((e) => e && e.start < horizon).sort((a, b) => a.start - b.start)

    const fullDate = (e) => {
      const a = dateParts(e.start), b = dateParts(e.end)
      if (e.days === 1) return `${WEEKDAYS[a.w]} ${a.d} ${MONTHS[a.m]}`
      return a.m === b.m ? `${a.d} to ${b.d} ${MONTHS[a.m]}` : `${a.d} ${MONTHS[a.m]} to ${b.d} ${MONTHS[b.m]}`
    }

    // Rewrite each entry's date, then regroup the entries by month in date order
    events.forEach((e, i) => {
      const a = dateParts(e.start), b = dateParts(e.end)
      const time = $('.cal-date', e.el)
      if (time) {
        const num = document.createElement('span')
        num.textContent = e.days === 1 || a.m !== b.m ? String(a.d) : `${a.d}–${b.d}`
        time.dateTime = isoDay(e.start)
        time.replaceChildren(num, e.days === 1 ? WEEKDAYS[a.w].slice(0, 3) : `${e.days} days`)
      }
      if (i === 0) e.el.dataset.next = 'true'
    })
    const groups = new Map()
    events.forEach((e) => {
      const { y, m } = dateParts(e.start), key = `${y}-${m}`
      if (!groups.has(key)) groups.set(key, { y, m, items: [] })
      groups.get(key).items.push(e.el)
    })
    calendar.replaceChildren(...[...groups.values()].map((g) => {
      const month = document.createElement('section'); month.className = 'cal-month'
      const h = document.createElement('h3'); h.className = 'cal-month-name'
      const yr = document.createElement('span'); yr.textContent = String(g.y)
      h.append(`${MONTHS[g.m]} `, yr)
      const list = document.createElement('ul'); list.className = 'cal-list'
      list.append(...g.items)
      month.append(h, list)
      return month
    }))

    // Upcoming events: the next three, built as cards
    const upcoming = $('[data-upcoming]')
    const wa = calendar.dataset.wa
    const ICON_CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
    const ICON_PIN = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="9.5" r="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>'
    const make = (tag, className, text) => { const n = document.createElement(tag); if (className) n.className = className; if (text != null) n.textContent = text; return n }
    if (upcoming && events.length) {
      upcoming.replaceChildren(...events.slice(0, 3).map((e) => {
        const d = e.el.dataset, a = dateParts(e.start)
        const li = make('li', 'event')
        const fig = make('figure', 'event-photo')
        if (d.image) {
          const img = make('img'); img.src = d.image; img.alt = d.alt || ''; img.loading = 'lazy'; img.width = 1000; img.height = 667
          fig.append(img)
        } else { fig.classList.add('is-plain'); fig.setAttribute('aria-hidden', 'true') }
        const badge = make('time', 'event-date'); badge.dateTime = isoDay(e.start)
        badge.append(make('span', null, String(a.d)), MONTHS[a.m].slice(0, 3))
        fig.append(badge)
        const body = make('div', 'event-body')
        body.append(make('h3', 'event-name', $('.cal-name', e.el)?.textContent || ''), make('p', 'event-text', $('.cal-text', e.el)?.textContent || ''))
        const meta = make('ul', 'event-meta')
        const row = (icon, text) => { const r = make('li'); r.innerHTML = icon; r.append(make('span', null, text)); return r }
        meta.append(row(ICON_CLOCK, d.when ? `${fullDate(e)}, ${d.when}` : fullDate(e)))
        if (d.venue) meta.append(row(ICON_PIN, d.venue))
        body.append(meta)
        if (d.rsvp && wa) {
          const btn = make('a', 'btn btn-line btn-sm', d.cta || 'RSVP on WhatsApp')
          btn.href = `https://wa.me/${wa}?text=${encodeURIComponent(d.rsvp)}`
          body.append(btn)
        }
        li.append(fig, body)
        return li
      }))
    }
    // ---- The year wheel: the twelve months as a ring of liturgical seasons, one dot per event ----
    const wheelHost = $('[data-wheel]')
    if (wheelHost && events.length) {
      const NS = 'http://www.w3.org/2000/svg'
      const svgEl = (tag, attrs) => { const n = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, String(v))); return n }
      const VB = { min: -24, size: 448 } // viewBox, with room for the month labels
      const C = 200, R_SEASON = 170, LANES = [138, 120, 102, 84]
      const spanMs = winEnd - winStart
      const angleOf = (t) => Math.min(1, Math.max(0, (t - winStart) / spanMs)) * 360
      const polar = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)] }
      const arc = (r, a0, a1) => {
        const [x0, y0] = polar(r, a0), [x1, y1] = polar(r, a1)
        return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`
      }
      const pct = (v) => `${(((v - VB.min) / VB.size) * 100).toFixed(3)}%`

      const wheel = make('div', 'wheel')
      const svg = svgEl('svg', { viewBox: `${VB.min} ${VB.min} ${VB.size} ${VB.size}`, class: 'wheel-svg', 'aria-hidden': 'true', focusable: 'false' })

      // Season ring, in the liturgical colours
      const SEASON_COLOUR = { advent: 'purple', lent: 'purple', christmas: 'gold', epiphany: 'gold', easter: 'gold', ordinary1: 'green', ordinary2: 'green', holyweek: 'crimson', pentecost: 'red' }
      const segs = new Map()
      ;[churchYear(winStart), churchYear(addDays(winEnd, -1))].forEach((y) => y.segments.forEach((s) => segs.set(s.from, s)))
      segs.forEach((s) => {
        const a0 = angleOf(Math.max(s.from, winStart)), a1 = angleOf(Math.min(addDays(s.to, 1), winEnd))
        if (a1 - a0 < 0.3) return
        svg.append(svgEl('path', { d: arc(R_SEASON, a0, a1), class: `wheel-season season-${SEASON_COLOUR[s.key]}` }))
      })
      LANES.slice(0, 1).forEach((r) => svg.append(svgEl('circle', { cx: C, cy: C, r, class: 'wheel-track' })))

      // Month dividers and labels (January also carries the year)
      for (let i = 0; i < 12; i++) {
        const ms = ymd(now.y, now.m + i, 1), a = angleOf(ms), p = dateParts(ms)
        const [x0, y0] = polar(R_SEASON - 13, a), [x1, y1] = polar(R_SEASON + 13, a)
        svg.append(svgEl('line', { x1: x0.toFixed(2), y1: y0.toFixed(2), x2: x1.toFixed(2), y2: y1.toFixed(2), class: 'wheel-tick' }))
        const [lx, ly] = polar(R_SEASON + 22, angleOf(ymd(now.y, now.m + i, 16)))
        const side = lx > C + 12 ? 'start' : lx < C - 12 ? 'end' : 'middle' // labels grow away from the ring
        const label = svgEl('text', { x: lx.toFixed(1), y: (ly + (side === 'middle' ? (ly < C ? -4 : 4) : 0)).toFixed(1), class: 'wheel-month', 'text-anchor': side, 'dominant-baseline': 'central' })
        label.textContent = p.m === 0 && i > 0 ? `Jan ’${String(p.y).slice(2)}` : MONTHS[p.m].slice(0, 3)
        svg.append(label)
      }
      // Today: a notch across the ring
      const at = angleOf(today), [tx0, ty0] = polar(R_SEASON - 17, at), [tx1, ty1] = polar(R_SEASON + 17, at)
      svg.append(svgEl('line', { x1: tx0.toFixed(2), y1: ty0.toFixed(2), x2: tx1.toFixed(2), y2: ty1.toFixed(2), class: 'wheel-today' }))
      wheel.append(svg)

      // Centre: the selected event's date
      const centre = make('div', 'wheel-centre'); centre.setAttribute('aria-hidden', 'true')
      const cDay = make('span', 'wc-day'), cMonth = make('span', 'wc-month'), cWeek = make('span', 'wc-week')
      centre.append(cDay, cMonth, cWeek)
      wheel.append(centre)

      // Dots: one button per event; close dates step inwards so they never overlap
      const dots = make('div', 'wheel-dots'); dots.setAttribute('role', 'group'); dots.setAttribute('aria-label', 'Events on the year wheel. Use the arrow keys to move between them.')
      const placed = []
      const clear = (x, y) => placed.every(([px, py]) => Math.hypot(px - x, py - y) >= 23)
      const buttons = events.map((e, i) => {
        const a = angleOf(e.start)
        let x, y
        // outermost free lane at the event's own angle; if every lane is taken, nudge a little later in the year
        place: for (let shift = 0; shift <= 15; shift += 1.5) {
          for (const r of LANES) { [x, y] = polar(r, Math.min(359.5, a + shift)); if (clear(x, y)) break place }
        }
        placed.push([x, y])
        const b = make('button', 'wheel-dot')
        b.type = 'button'
        b.style.left = pct(x); b.style.top = pct(y)
        b.setAttribute('aria-label', `${$('.cal-name', e.el)?.textContent || 'Event'}, ${fullDate(e)}`)
        b.addEventListener('click', () => select(i, false))
        b.addEventListener('keydown', (ev) => {
          const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key]
          if (ev.key === 'Home' || ev.key === 'End') { ev.preventDefault(); select(ev.key === 'Home' ? 0 : events.length - 1, true) }
          else if (step) { ev.preventDefault(); select((i + step + events.length) % events.length, true) }
        })
        dots.append(b)
        return b
      })
      wheel.append(dots)

      // Viewer: the selected event in full
      const viewer = make('div', 'wheel-viewer')
      const live = make('div', 'wv-live'); live.setAttribute('aria-live', 'polite')
      const vKick = make('p', 'wv-kicker'), vName = make('h3', 'wv-name'), vText = make('p', 'wv-text')
      const vMeta = make('ul', 'event-meta'), vCta = make('a', 'btn btn-brand btn-sm')
      live.append(vKick, vName, vText, vMeta)
      const nav = make('div', 'wv-nav')
      const prev = make('button', 'round-btn'), next = make('button', 'round-btn'), count = make('span', 'wv-count')
      prev.type = next.type = 'button'
      prev.setAttribute('aria-label', 'Earlier event'); next.setAttribute('aria-label', 'Later event')
      prev.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 12H5m6-6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      next.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      nav.append(prev, count, next)
      viewer.append(live, vCta, nav)

      const fromNow = (e, i) => {
        if (e.start <= today) return e.days > 1 && e.end > today ? 'Happening now' : 'Today'
        const n = Math.round((e.start - today) / DAY)
        const rel = n === 1 ? 'tomorrow' : n < 14 ? `in ${n} days` : n < 60 ? `in ${Math.round(n / 7)} weeks` : `in ${Math.round(n / 30.4)} months`
        return i === 0 ? `Next event · ${rel}` : rel[0].toUpperCase() + rel.slice(1)
      }
      let current = -1
      function select (i, focus) {
        if (i === current) return
        current = i
        const e = events[i], d = e.el.dataset, a = dateParts(e.start)
        buttons.forEach((b, j) => { b.setAttribute('aria-pressed', String(j === i)); b.tabIndex = j === i ? 0 : -1 })
        if (focus) buttons[i].focus()
        cDay.textContent = e.days > 1 && dateParts(e.end).m === a.m ? `${a.d}–${dateParts(e.end).d}` : String(a.d)
        cMonth.textContent = `${MONTHS[a.m]} ${a.y}`
        cWeek.textContent = e.days > 1 ? `${e.days} days` : WEEKDAYS[a.w]
        vKick.textContent = fromNow(e, i)
        vName.textContent = $('.cal-name', e.el)?.textContent || ''
        vText.textContent = $('.cal-text', e.el)?.textContent || ''
        const row = (icon, text) => { const r = make('li'); r.innerHTML = icon; r.append(make('span', null, text)); return r }
        vMeta.replaceChildren(row(ICON_CLOCK, d.when ? `${fullDate(e)}, ${d.when}` : fullDate(e)))
        if (d.venue) vMeta.append(row(ICON_PIN, d.venue))
        if (d.rsvp && wa) { vCta.hidden = false; vCta.textContent = d.cta || 'RSVP on WhatsApp'; vCta.href = `https://wa.me/${wa}?text=${encodeURIComponent(d.rsvp)}` }
        else vCta.hidden = true
        count.textContent = `${i + 1} of ${events.length}`
        prev.disabled = i === 0; next.disabled = i === events.length - 1
      }
      prev.addEventListener('click', () => select(Math.max(0, current - 1), false))
      next.addEventListener('click', () => select(Math.min(events.length - 1, current + 1), false))

      // Legend and the list toggle
      const foot = make('div', 'wheel-foot')
      const legend = make('ul', 'wheel-legend'); legend.setAttribute('aria-label', 'Season colours')
      ;[['purple', 'Advent and Lent'], ['gold', 'Christmas and Easter'], ['green', 'Ordinary time'], ['crimson', 'Holy Week'], ['red', 'Pentecost']].forEach(([c, t]) => {
        const li = make('li', `lg-${c}`); li.append(make('i'), t); legend.append(li)
      })
      const todayKey = make('li', 'lg-today'); todayKey.append(make('i'), 'Today'); legend.append(todayKey)
      const toggle = make('button', 'btn btn-line btn-sm', 'View all as a list')
      toggle.type = 'button'
      calendar.id = calendar.id || 'cal-list'
      toggle.setAttribute('aria-controls', calendar.id)
      toggle.setAttribute('aria-expanded', 'false')
      toggle.addEventListener('click', () => {
        const open = calendar.hidden
        calendar.hidden = !open
        toggle.setAttribute('aria-expanded', String(open))
        toggle.textContent = open ? 'Hide the list' : 'View all as a list'
      })
      foot.append(legend, toggle)

      const main = make('div', 'wheel-main')
      main.append(wheel, viewer)
      wheelHost.replaceChildren(main, foot)
      wheelHost.hidden = false
      calendar.hidden = true
      select(0, false)
    }

  }

  // ---- Map: one pair of coordinates drives the embedded map, the larger-map link and "Get directions" ----
  $$('[data-map]').forEach((box) => {
    const lat = Number(box.dataset.lat), lng = Number(box.dataset.lng)
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || box.dataset.lat === undefined) return
    const zoom = Number(box.dataset.zoom) || 16
    const dLng = 0.0045 * 2 ** (16 - zoom), dLat = dLng * 0.6 // about a kilometre across at zoom 16
    const bbox = [lng - dLng, lat - dLat, lng + dLng, lat + dLat].map((n) => n.toFixed(5)).join(',')
    const frame = document.createElement('iframe')
    frame.src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`
    frame.title = `Map of ${box.dataset.place || 'the church'}`
    frame.loading = 'lazy'
    frame.referrerPolicy = 'no-referrer'
    box.replaceChildren(frame)
    $$('[data-directions]').forEach((a) => { a.href = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}` })
    $$('[data-map-link]').forEach((a) => { a.href = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}` })
  })

  // ---- Next service (Ghana time) ----
  const nextOut = $('[data-next-service]')
  const services = $$('[data-service-time]').map((el) => {
    try { return { el, ...JSON.parse(el.dataset.serviceTime) } } catch (e) { return null }
  }).filter(Boolean)
  if (nextOut && services.length) {
    const toMin = (hm) => { const [h, m] = hm.split(':').map(Number); return h * 60 + m }
    const nowWeekMin = dow(today) * 1440 + now.minutes
    const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    const prettyTime = (hm) => hm.replace(/^0(\d)/, '$1')
    let live = null, next = null, best = Infinity
    services.forEach((s) => {
      const start = s.day * 1440 + toMin(s.start), end = s.day * 1440 + toMin(s.end)
      if (nowWeekMin >= start && nowWeekMin < end) live = s
      const wait = (start - nowWeekMin + 10080) % 10080
      if (wait > 0 && wait < best) { best = wait; next = s }
    })
    if (live) {
      nextOut.dataset.live = 'true'
      nextOut.textContent = `Happening now: ${live.name}, until ${prettyTime(live.end)}`
      live.el.dataset.next = 'true'
    } else if (next) {
      const daysAway = Math.floor((now.minutes + best) / 1440)
      const when = daysAway === 0 ? 'today' : daysAway === 1 ? 'tomorrow' : DAYS[next.day]
      nextOut.textContent = `Next: ${next.name}, ${when} at ${prettyTime(next.start)}`
      next.el.dataset.next = 'true'
    }
  }

  // ---- Copy MoMo and account numbers ----
  const copyStatus = $('[data-copy-status]')
  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return }
    const area = document.createElement('textarea')
    area.value = text; area.setAttribute('readonly', ''); area.style.position = 'fixed'; area.style.opacity = '0'
    document.body.append(area); area.select()
    const ok = document.execCommand('copy'); area.remove()
    if (!ok) throw new Error('copy failed')
  }
  $$('[data-copy]').forEach((btn) => btn.addEventListener('click', async () => {
    const label = btn.dataset.copyLabel || 'Number'
    try {
      await copyText(btn.dataset.copy)
      btn.dataset.copied = 'true'
      if (copyStatus) copyStatus.textContent = `${label} copied: ${btn.dataset.copy}`
      window.setTimeout(() => { btn.dataset.copied = 'false' }, 2200)
    } catch (e) {
      if (copyStatus) copyStatus.textContent = `Couldn’t copy. The ${label.toLowerCase()} is ${btn.dataset.copy}.`
    }
  }))
})();

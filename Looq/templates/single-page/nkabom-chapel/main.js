/* Nkabom Chapel International — main.js
   Shared Looq behaviour (header, menu, reveals, nav highlight, form, action bar, dialogs),
   then this template's own features:
   - Hero circles: the three videos load only with JavaScript, never with reduced motion or Save-Data, play only while
     the circles are on screen, and a button pauses the videos and the drifting.
   - Events: each [data-event] repeats by its data-rule (fixed date, nth weekday of a month, or days from Easter).
     The script finds each event's next date, rewrites its date circle and line, sorts the list, marks the next event
     with how far away it is, adds the WhatsApp RSVP button and folds everything after the first four behind a button.
   - Ministries: [data-tabs] becomes tabs (arrow keys, Home, End). Without JavaScript every ministry is shown.
   - Map: [data-map] data-lat/data-lng become an OpenStreetMap embed, and set the "Get directions" and larger-map links.
   - Next service: shows the next (or current) weekly service from [data-service-time] and highlights its row.
   - Copy buttons: [data-copy] copies a MoMo, account or GPS number and announces it.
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

  // Scroll reveals (below the fold only, so content never starts hidden without JS).
  // A block appears once its top passes 88% of the screen, and anything already scrolled past (a jump from the menu,
  // the End key) appears at once, so nothing is ever left hidden. [data-stagger] children get --i in their order at the
  // moment they appear, so lists that sort themselves stay in step.
  const reveals = $$('[data-reveal]')
  if (reveals.length && !reduceMotion) {
    let pending = reveals.filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.92)
    pending.forEach((el) => el.classList.add('reveal-pending'))
    const show = (el) => {
      if (el.hasAttribute('data-stagger')) {
        let i = 0
        Array.from(el.children).forEach((child) => { if (!child.hidden) child.style.setProperty('--i', String(Math.min(i++, 8))) })
        window.setTimeout(() => Array.from(el.children).forEach((child) => child.style.removeProperty('--i')), 2000)
      }
      el.classList.remove('reveal-pending')
    }
    let queued = false
    const check = () => {
      queued = false
      const line = window.innerHeight * 0.88
      pending = pending.filter((el) => {
        if (el.getBoundingClientRect().top >= line) return true
        show(el)
        return false
      })
      if (!pending.length) { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
    }
    const onScroll = () => { if (!queued) { queued = true; window.requestAnimationFrame(check) } }
    if (pending.length) {
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onScroll, { passive: true })
    }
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
     Nkabom Chapel: worship, the Word and prayer
     ===================================================================== */

  // ---- Hero: three video circles. Videos load only when allowed, play only on screen, and can be paused. ----
  const venn = $('[data-venn]')
  if (venn) {
    const videos = $$('video[data-src]', venn)
    const toggle = $('[data-venn-toggle]', venn)
    const toggleLabel = toggle && $('[data-venn-toggle-label]', toggle)
    const saveData = navigator.connection && navigator.connection.saveData
    let paused = reduceMotion
    let onScreen = true
    let loaded = false
    const load = () => {
      if (loaded) return
      loaded = true
      videos.forEach((v) => { v.src = v.dataset.src; v.load() })
    }
    const apply = () => {
      venn.classList.toggle('is-paused', paused)
      if (toggle) {
        toggle.setAttribute('aria-pressed', String(paused))
        if (toggleLabel) toggleLabel.textContent = paused ? 'Play the videos' : 'Pause the videos'
      }
      if (!paused && onScreen) {
        load()
        videos.forEach((v) => { const p = v.play(); if (p && p.catch) p.catch(() => {}) })
      } else videos.forEach((v) => v.pause())
    }
    if (!saveData) {
      if (toggle) {
        toggle.hidden = false
        toggle.addEventListener('click', () => { paused = !paused; apply() })
      }
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; apply() }, { threshold: 0.15 }).observe(venn)
      } else apply()
    }
  }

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
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const make = (tag, className, text) => { const n = document.createElement(tag); if (className) n.className = className; if (text != null) n.textContent = text; return n }

  // Easter Sunday (anonymous Gregorian algorithm)
  const easter = (y) => {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451)
    const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1
    return ymd(y, month, day)
  }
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
    if (kind === 'nth') return nthWeekday(y, Number(c), Number(b), Number(a))
    return null
  }

  // ---- Events: every event repeats by its rule; the list sorts itself and shows the next few ----
  const evList = $('[data-events]')
  if (evList) {
    const dateParts = (t) => { const x = new Date(t); return { y: x.getUTCFullYear(), m: x.getUTCMonth(), d: x.getUTCDate(), w: x.getUTCDay() } }
    const isoDay = (t) => new Date(t).toISOString().slice(0, 10)
    const wa = evList.dataset.wa
    const show = Number(evList.dataset.show) || 4
    const events = $$('[data-event]', evList).map((el) => {
      const days = Math.max(1, Number(el.dataset.days) || 1)
      for (let y = yearOf(today) - 1; y <= yearOf(today) + 2; y++) { // the earliest occurrence that has not finished yet
        const start = startIn(el.dataset.rule, y)
        if (start === null) return null
        const end = addDays(start, days - 1)
        if (end >= today) return { el, start, end, days }
      }
      return null
    }).filter(Boolean).sort((a, b) => a.start - b.start)

    const fullDate = (e) => {
      const a = dateParts(e.start), b = dateParts(e.end)
      if (e.days === 1) return `${WEEKDAYS[a.w]} ${a.d} ${MONTHS[a.m]}`
      return a.m === b.m ? `${a.d} to ${b.d} ${MONTHS[a.m]}` : `${a.d} ${MONTHS[a.m]} to ${b.d} ${MONTHS[b.m]}`
    }
    const fromNow = (e) => {
      if (e.start <= today) return e.days > 1 ? 'On now' : 'Today'
      const n = Math.round((e.start - today) / DAY)
      return n === 1 ? 'Tomorrow' : n < 14 ? `In ${n} days` : n < 60 ? `In ${Math.round(n / 7)} weeks` : `In ${Math.round(n / 30.4)} months`
    }

    events.forEach((e, i) => {
      const d = e.el.dataset, a = dateParts(e.start), b = dateParts(e.end)
      const time = $('.ev-date', e.el)
      if (time) {
        time.dateTime = isoDay(e.start)
        const same = e.days > 1 && a.m === b.m
        time.classList.toggle('is-range', same)
        time.replaceChildren(make('span', null, same ? `${a.d}–${b.d}` : String(a.d)), MONTHS[a.m].slice(0, 3))
      }
      const when = $('.ev-when', e.el)
      if (when) when.textContent = [d.when ? `${fullDate(e)}, ${d.when}` : fullDate(e), d.venue].filter(Boolean).join(' · ')
      const body = $('.ev-body', e.el)
      if (i === 0) { e.el.dataset.next = 'true'; body?.prepend(make('span', 'ev-soon', `Next · ${fromNow(e)}`)) }
      if (d.rsvp && wa) {
        const btn = make('a', 'btn btn-line btn-sm ev-act', d.cta || 'RSVP on WhatsApp')
        btn.href = `https://wa.me/${wa}?text=${encodeURIComponent(d.rsvp)}`
        e.el.append(btn)
      }
      if (i >= show) e.el.hidden = true
    })
    evList.replaceChildren(...events.map((e) => e.el))

    const rest = events.length - show
    if (rest > 0) {
      evList.id = evList.id || 'ev-list'
      const wrap = make('div', 'ev-more-wrap')
      const more = make('button', 'btn btn-line', `See the rest of the year (${rest})`)
      more.type = 'button'
      more.setAttribute('aria-controls', evList.id)
      more.setAttribute('aria-expanded', 'false')
      more.addEventListener('click', () => {
        const open = more.getAttribute('aria-expanded') !== 'true'
        events.slice(show).forEach((e) => { e.el.hidden = !open })
        more.setAttribute('aria-expanded', String(open))
        more.textContent = open ? 'Show fewer' : `See the rest of the year (${rest})`
        if (open) $('a, button', events[show].el)?.focus({ preventScroll: true })
      })
      wrap.append(more)
      evList.after(wrap)
    }
  }

  // ---- Ministries: tabs (without JavaScript every ministry shows, one after another) ----
  $$('[data-tabs]').forEach((box) => {
    const list = $('[role="tablist"]', box)
    const tabs = $$('[role="tab"]', box)
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')))
    if (!list || !tabs.length || panels.some((p) => !p)) return
    const select = (i, focus) => {
      tabs.forEach((t, j) => {
        const on = j === i
        t.setAttribute('aria-selected', String(on))
        t.tabIndex = on ? 0 : -1
        panels[j].hidden = !on
      })
      if (focus) { tabs[i].focus(); tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' }) }
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i, false))
      t.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
        if (step) { e.preventDefault(); select((i + step + tabs.length) % tabs.length, true) }
        else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); select(e.key === 'Home' ? 0 : tabs.length - 1, true) }
      })
    })
    panels.forEach((p) => { p.tabIndex = 0 })
    list.hidden = false
    select(0, false)
  })

  // ---- Map: one pair of coordinates drives the embedded map, the larger-map link and "Get directions" ----
  $$('[data-map]').forEach((box) => {
    const lat = Number(box.dataset.lat), lng = Number(box.dataset.lng)
    if (box.dataset.lat === undefined || !Number.isFinite(lat) || !Number.isFinite(lng)) return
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
    const pretty = (hm) => { const [h, m] = hm.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')}${h >= 12 ? ' pm' : ''}` }
    let live = null, next = null, best = Infinity
    services.forEach((s) => {
      const start = s.day * 1440 + toMin(s.start), end = s.day * 1440 + toMin(s.end)
      if (nowWeekMin >= start && nowWeekMin < end) live = s
      const wait = (start - nowWeekMin + 10080) % 10080
      if (wait > 0 && wait < best) { best = wait; next = s }
    })
    if (live) {
      nextOut.dataset.live = 'true'
      nextOut.textContent = `Happening now: ${live.name}, until ${pretty(live.end)}`
      live.el.dataset.next = 'true'
    } else if (next) {
      const daysAway = Math.floor((now.minutes + best) / 1440)
      const when = daysAway === 0 ? 'today' : daysAway === 1 ? 'tomorrow' : WEEKDAYS[next.day]
      nextOut.textContent = `Next: ${next.name}, ${when} at ${pretty(next.start)}`
      next.el.dataset.next = 'true'
    }
  }

  // ---- Copy MoMo, account and GPS numbers ----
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

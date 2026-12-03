/* Lampstand City Church — main.js
   The shared Looq behaviour this page uses, then the template's own features below it.
   Every feature finds its elements by a data-* hook and does nothing when they are missing.
   No libraries. Respects prefers-reduced-motion. Ghana is on GMT all year, so Accra time is UTC.

   Shared hooks
   data-year, data-header, data-menu-button + aria-controls, data-reveal, data-nav,
   data-form (+ data-form-msg, data-form-success, data-success-name), data-service + data-service-select,
   data-action-bar (+ data-action-target), data-open-dialog / data-close-dialog, data-hours

   Template hooks
   data-hl                     highlighter (.hl) or marker loop (.scribble) that draws in when scrolled into view
   data-service-status         live / next-gathering pill; schedule in data-schedule (day 0 = Sunday, lastOfMonth for monthly)
   data-sunday-select          <select> whose options are relabelled with the next four Sunday dates
   data-kids-toggle            checkbox that shows the element named in aria-controls
   data-cell-finder            home cell finder: [data-area-chip] buttons, [data-area] map dots, [data-cell-area] groups
   data-give                   giving reference builder: [data-purpose] chips, [data-give-name], [data-give-ref]
   data-copy-text / data-copy-from   copy a value (or another element's text) to the clipboard; status in [data-copy-status]

   Forms: <form data-form novalidate>. Required fields, email format and phone length (9+ digits) are checked on submit.
   Connect a real endpoint before launch: set the form's action and data-endpoint="ajax", or it shows the demo success. */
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

  // Form validation helpers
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

  // Topic preselect: buttons and links with data-service choose the matching option in the contact form
  const serviceSelect = $('[data-service-select]')
  if (serviceSelect) {
    $$('[data-service]').forEach((el) => el.addEventListener('click', () => {
      serviceSelect.value = el.dataset.service
      showState(serviceSelect, true)
    }))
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
        if (msg) { msg.textContent = 'Sorry, that didn’t send. Please try again, or call or WhatsApp us.'; msg.hidden = false }
      } finally {
        submit?.removeAttribute('aria-busy')
        submit && (submit.disabled = false)
      }
    })
  })

  // Mobile action bar steps aside near the contact form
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

  // Open now / closed (Ghana time)
  $$('[data-hours]').forEach((el) => {
    let hours
    try { hours = JSON.parse(el.dataset.hours) } catch (e) { return }
    const now = new Date()
    const today = hours[String(now.getUTCDay())]
    const hhmm = `${String(now.getUTCHours()).padStart(2, '0')}:${String(now.getUTCMinutes()).padStart(2, '0')}`
    const open = !!today && hhmm >= today[0] && hhmm < today[1]
    el.dataset.open = String(open)
    el.textContent = open ? `Office open now · until ${today[1]}` : `Office closed now · ${el.textContent.replace(/^Office:\s*/, '')}`
  })

  /* ---------- Lampstand City Church ---------- */

  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

  // Highlighter: marks and marker loops draw in when they scroll into view
  const marks = $$('[data-hl]')
  if (marks.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) marks.forEach((m) => m.classList.add('is-lit'))
    else {
      const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        window.setTimeout(() => entry.target.classList.add('is-lit'), 180)
        io.unobserve(entry.target)
      }), { rootMargin: '0px 0px -12% 0px', threshold: 0.6 })
      marks.forEach((m) => io.observe(m))
    }
  }

  // Live now / next gathering, in Accra time
  const status = $('[data-service-status]')
  if (status) {
    let schedule = []
    try { schedule = JSON.parse(status.dataset.schedule) } catch (e) { schedule = [] }
    const text = $('[data-status-text]', status)
    const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m }
    const occurrences = (now) => {
      const list = []
      const y = now.getUTCFullYear(), mo = now.getUTCMonth(), d = now.getUTCDate()
      for (let i = -1; i < 40; i++) {
        const day = new Date(Date.UTC(y, mo, d + i))
        schedule.forEach((ev) => {
          if (ev.day !== day.getUTCDay()) return
          if (ev.lastOfMonth && new Date(Date.UTC(y, mo, d + i + 7)).getUTCMonth() === day.getUTCMonth()) return
          const start = day.getTime() + toMin(ev.start) * 60000
          let end = day.getTime() + toMin(ev.end) * 60000
          if (end <= start) end += 86400000
          list.push({ ...ev, start, end })
        })
      }
      return list.sort((a, b) => a.start - b.start)
    }
    const until = (ms) => {
      const mins = Math.max(1, Math.round(ms / 60000))
      const days = Math.floor(mins / 1440), hours = Math.floor((mins % 1440) / 60), m = mins % 60
      if (days) return `${days} day${days > 1 ? 's' : ''}${hours ? ` ${hours} h` : ''}`
      if (hours) return `${hours} h${m ? ` ${m} min` : ''}`
      return `${m} min`
    }
    const dayLabel = (start, now) => {
      const a = new Date(start), b = new Date(now)
      const diff = Math.round((Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate()) - Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate())) / 86400000)
      if (diff === 0) return 'today'
      if (diff === 1) return 'tomorrow'
      return DAYS[a.getUTCDay()]
    }
    const render = () => {
      const now = Date.now()
      const next = occurrences(new Date(now)).find((ev) => ev.end > now)
      if (!next || !text) return
      const live = next.start <= now
      status.dataset.live = String(live)
      text.textContent = ''
      if (live) {
        text.append(`Live now · ${next.name} · `)
        const a = document.createElement('a')
        a.href = status.dataset.liveUrl || '#'
        a.textContent = 'Watch on YouTube'
        text.append(a)
      } else {
        text.append(`Next: ${next.name}, ${dayLabel(next.start, now)} ${new Date(next.start).toISOString().slice(11, 16).replace(/^0/, '')} · in ${until(next.start - now)}`)
      }
    }
    render()
    window.setInterval(render, 30000)
  }

  // "Which Sunday?" shows real dates for the next four Sundays (today counts until the second gathering ends)
  const sundaySelect = $('[data-sunday-select]')
  if (sundaySelect) {
    const now = new Date()
    const todayIsSunday = now.getUTCDay() === 0 && now.getUTCHours() * 60 + now.getUTCMinutes() < 12 * 60 + 30
    const offset = todayIsSunday ? 0 : (7 - now.getUTCDay()) % 7 || 7
    Array.from(sundaySelect.options).forEach((opt, i) => {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offset + i * 7))
      const label = `Sunday ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`
      opt.value = d.toISOString().slice(0, 10)
      opt.textContent = i === 0 ? `${todayIsSunday ? 'Today' : 'This Sunday'}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}` : label
    })
  }

  // Show the children's detail field when "I'm bringing children" is ticked
  $$('[data-kids-toggle]').forEach((box) => {
    const target = document.getElementById(box.getAttribute('aria-controls'))
    if (!target) return
    const sync = () => { target.hidden = !box.checked; box.setAttribute('aria-expanded', String(box.checked)) }
    box.addEventListener('change', sync)
    sync()
  })

  // Home cell finder: chips and map dots choose an area; only that area's cells show
  $$('[data-cell-finder]').forEach((finder) => {
    const chips = $$('[data-area-chip]', finder)
    const dots = $$('[data-area]', finder)
    const groups = $$('[data-cell-area]', finder)
    const select = (area) => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.areaChip === area)))
      dots.forEach((d) => d.setAttribute('aria-pressed', String(d.dataset.area === area)))
      groups.forEach((g) => { g.hidden = g.dataset.cellArea !== area })
    }
    chips.forEach((c) => c.addEventListener('click', () => select(c.dataset.areaChip)))
    dots.forEach((d) => {
      d.addEventListener('click', () => select(d.dataset.area))
      d.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(d.dataset.area) } })
    })
    const initial = chips.find((c) => c.getAttribute('aria-pressed') === 'true') || chips[0]
    if (initial) select(initial.dataset.areaChip)
  })

  // Giving reference: purpose + name, e.g. TITHE-AMA-OWUSU
  $$('[data-give]').forEach((give) => {
    const purposes = $$('[data-purpose]', give)
    const nameInput = $('[data-give-name]', give)
    const ref = $('[data-give-ref]', give)
    let purpose = (purposes.find((p) => p.getAttribute('aria-pressed') === 'true') || purposes[0])?.dataset.purpose || 'OFFERING'
    const update = () => {
      const name = (nameInput?.value || '').trim().toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24)
      if (ref) ref.textContent = `${purpose}-${name || 'YOURNAME'}`
    }
    purposes.forEach((p) => p.addEventListener('click', () => {
      purpose = p.dataset.purpose
      purposes.forEach((o) => o.setAttribute('aria-pressed', String(o === p)))
      update()
    }))
    nameInput?.addEventListener('input', update)
    update()
  })

  // Copy to clipboard
  const copyStatus = $('[data-copy-status]')
  const copyText = async (value) => {
    try { await navigator.clipboard.writeText(value); return true } catch (e) {
      const area = document.createElement('textarea')
      area.value = value
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.append(area)
      area.select()
      let ok = false
      try { ok = document.execCommand('copy') } catch (err) { ok = false }
      area.remove()
      return ok
    }
  }
  $$('[data-copy-text], [data-copy-from]').forEach((btn) => {
    const label = Array.from(btn.childNodes).find((n) => n.nodeType === 3 && n.textContent.trim())
    const original = label?.textContent
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copyText || $(btn.dataset.copyFrom)?.textContent.trim() || ''
      if (!value) return
      const ok = await copyText(value)
      if (copyStatus) copyStatus.textContent = ok ? `Copied ${value}` : `Couldn't copy. Select ${value} and copy it by hand.`
      if (!ok) return
      btn.dataset.copied = 'true'
      if (label) label.textContent = 'Copied'
      window.setTimeout(() => { btn.dataset.copied = 'false'; if (label) label.textContent = original }, 2000)
    })
  })
})();

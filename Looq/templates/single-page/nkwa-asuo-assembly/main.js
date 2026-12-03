/* Nkwa Asuo Gospel Assembly — main.js (Looq reference behaviour, trimmed, plus this template's features).
   No libraries. Every feature finds its elements by a data-* hook and does nothing when they are missing.
   Respects prefers-reduced-motion. Ghana is on GMT all year with no daylight saving, so "Kasoa time" is UTC.

   Shared hooks (Looq)
   data-year, data-header, data-menu-button + aria-controls, data-reveal, data-nav,
   data-service + data-service-select, data-form (+ data-form-msg, data-form-success, data-success-name),
   data-action-bar + data-action-target, data-open-dialog / data-close-dialog

   Template hooks
   data-schedule      the weekly table. ONE source of truth: each <tr> has data-days ("0"=Sunday … "6"=Saturday,
                      comma separated), data-start/data-end ("HH:MM"; an end before the start runs past midnight),
                      data-where ("In the hall|Prayer line"), optional data-note and data-rule="last-friday".
                      The prayer clock, the day list, the hero live pill and the all-night date are all built from it.
   data-clock         the prayer clock (tabs [data-days], dial [data-dial], centre [data-now]/[data-next], list [data-day-list])
   data-live          hero pill: "On now …" during a gathering, otherwise the next one
   data-allnight      text with the date of the next last-Friday all-night
   data-fund          building fund: data-raised and data-goal in GH₵; builds the block-by-block bar in [data-blocks]
   data-calc          "Buy a block" calculator: [data-item][data-price][data-unit] (plural) and optional [data-one] (singular) rows with [data-step] and [data-qty];
                      [data-total], [data-pledge-name] and [data-pledge] (WhatsApp link to data-wa)
   data-copy="text"   copies text to the clipboard; [data-copy-status] announces it
   data-anon          checkbox that disables and clears [data-anon-name]
   data-callme        checkbox that makes [data-phone] required */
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

  // Service preselect ("Share your testimony" picks Thanksgiving in the prayer form)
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

  // Mobile action bar steps aside near the form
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

  /* ===================== Nkwa Asuo: schedule, prayer clock and live pill ===================== */

  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const DAY_MS = 86400000
  const toMins = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m }
  const fmt = (mins) => { const m = ((mins % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }
  const kasoaNow = () => { const d = new Date(); return { date: d, day: d.getUTCDay(), mins: d.getUTCHours() * 60 + d.getUTCMinutes() } }
  const midnightUTC = (d) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
  const isLastFriday = (ms) => { const d = new Date(ms); return d.getUTCDay() === 5 && new Date(ms + 7 * DAY_MS).getUTCMonth() !== d.getUTCMonth() }

  const table = $('[data-schedule]')
  const events = table ? $$('tbody tr', table).map((tr, i) => {
    const start = toMins(tr.dataset.start)
    let end = toMins(tr.dataset.end)
    if (end <= start) end += 1440
    return {
      id: i,
      name: $('th', tr).textContent.trim(),
      days: tr.dataset.days.split(',').map(Number),
      start, end,
      where: (tr.dataset.where || '').split('|').filter(Boolean),
      note: tr.dataset.note || '',
      rule: tr.dataset.rule || '',
    }
  }) : []

  // Does this gathering happen on the calendar day that starts at dayMs (UTC midnight)?
  const occursOn = (ev, dayMs) => ev.days.includes(new Date(dayMs).getUTCDay()) && (ev.rule !== 'last-friday' || isLastFriday(dayMs))

  // Absolute occurrences around now, in minutes since today's midnight
  const occurrences = (now) => {
    const today = midnightUTC(now.date)
    const list = []
    for (let offset = -1; offset <= 35; offset++) {
      const dayMs = today + offset * DAY_MS
      events.forEach((ev) => { if (occursOn(ev, dayMs)) list.push({ ev, dayMs, from: offset * 1440 + ev.start, to: offset * 1440 + ev.end }) })
    }
    return list.sort((a, b) => a.from - b.from)
  }

  const whenLabel = (occ, now) => {
    const diffDays = Math.round((occ.dayMs - midnightUTC(now.date)) / DAY_MS)
    if (diffDays === 0) return 'today'
    if (diffDays === 1) return 'tomorrow'
    return DAY_NAMES[new Date(occ.dayMs).getUTCDay()]
  }
  const untilLabel = (mins) => {
    const h = Math.floor(mins / 60)
    const m = mins % 60
    const nb = '\u00a0'
    if (h >= 48) return `in${nb}${Math.round(h / 24)}${nb}days`
    if (h === 0) return `in${nb}${m}${nb}min`
    return m ? `in${nb}${h}${nb}h${nb}${m}${nb}min` : `in${nb}${h}${nb}h`
  }

  const state = () => {
    const now = kasoaNow()
    const occ = occurrences(now)
    const current = occ.filter((o) => o.from <= now.mins && now.mins < o.to)
    const next = occ.find((o) => o.from > now.mins)
    return { now, occ, current, next }
  }

  // Hero live pill
  const live = $('[data-live]')
  const liveText = live && $('[data-live-text]', live)
  const renderLive = (s) => {
    if (!live || !liveText) return
    const on = s.current[0]
    live.dataset.on = String(!!on)
    if (on) {
      const byPhone = on.ev.where.some((w) => /prayer line/i.test(w))
      liveText.textContent = byPhone ? `${on.ev.name} is on now, until ${fmt(on.ev.end)}. Join by phone: 055 902 4418` : `${on.ev.name} is on now, until ${fmt(on.ev.end)}`
      live.href = byPhone ? 'tel:+233559024418' : '#prayer-times'
    } else if (s.next) {
      liveText.textContent = `Next: ${s.next.ev.name.toLowerCase()} · ${whenLabel(s.next, s.now)}, ${fmt(s.next.ev.start)}`
      live.href = '#prayer-times'
    }
  }

  // Next all-night date
  const allnight = $('[data-allnight]')
  const renderAllnight = (s) => {
    if (!allnight) return
    const o = s.occ.find((x) => x.ev.rule === 'last-friday' && x.to > s.now.mins)
    if (!o) return
    const date = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(o.dayMs))
    allnight.textContent = o.from <= s.now.mins ? `The all-night is on now, until ${fmt(o.ev.end)}` : `Next all-night: ${date}, ${fmt(o.ev.start)} to ${fmt(o.ev.end)}`
  }

  // Prayer clock
  const clock = $('[data-clock]')
  const svgNS = 'http://www.w3.org/2000/svg'
  const C = 200
  const point = (mins, r) => { const a = (mins / 1440) * 2 * Math.PI - Math.PI / 2; return [C + r * Math.cos(a), C + r * Math.sin(a)] }
  const svgEl = (tag, attrs) => { const el = document.createElementNS(svgNS, tag); Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v)); return el }
  const arcPath = (from, to, r) => {
    const span = Math.min(to - from, 1439)
    const [x1, y1] = point(from, r)
    const [x2, y2] = point(from + span, r)
    return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${span > 720 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`
  }

  if (clock && events.length) {
    const tabs = $$('[role="tab"]', clock)
    const panel = $('#clock-panel', clock)
    const dayTitle = $('[data-day-title]', clock)
    const dayList = $('[data-day-list]', clock)
    const ticks = $('[data-dial-ticks]', clock)
    const arcs = $('[data-dial-arcs]', clock)
    const hand = $('[data-dial-hand]', clock)
    const night = $('[data-dial-night]', clock)
    const nowEl = $('[data-now]', clock)
    const nextEl = $('[data-next]', clock)
    const week = $('[data-week]', clock)
    if (week) week.open = false

    // Night shading 18:00 → 06:00, ticks and hour labels
    const [nx1, ny1] = point(18 * 60, 190)
    const [nx2, ny2] = point(0, 190)
    const [nx3, ny3] = point(6 * 60, 190)
    night.setAttribute('d', `M${C} ${C}L${nx1} ${ny1}A190 190 0 0 1 ${nx2} ${ny2}A190 190 0 0 1 ${nx3} ${ny3}Z`)
    for (let h = 0; h < 24; h++) {
      const major = h % 6 === 0
      const [x1, y1] = point(h * 60, major ? 170 : 176)
      const [x2, y2] = point(h * 60, 186)
      ticks.appendChild(svgEl('line', { x1, y1, x2, y2, class: major ? 'nk-tick nk-tick-major' : 'nk-tick' }))
      if (h % 3 === 0) {
        const [lx, ly] = point(h * 60, 155)
        const label = svgEl('text', { x: lx, y: ly, class: major ? 'nk-tick-label is-cardinal' : 'nk-tick-label' })
        label.textContent = String(h).padStart(2, '0')
        ticks.appendChild(label)
      }
    }
    for (let q = 0; q < 96; q++) {
      if (q % 4 === 0) continue
      const [x1, y1] = point(q * 15, 182)
      const [x2, y2] = point(q * 15, 186)
      ticks.appendChild(svgEl('line', { x1, y1, x2, y2, class: 'nk-tick', 'stroke-width': 1, opacity: 0.6 }))
    }

    let selected = kasoaNow().day

    // The calendar day (UTC midnight) of the next or current `weekday`
    const dayMsFor = (weekday, now) => midnightUTC(now.date) + ((weekday - now.day + 7) % 7) * DAY_MS

    const render = () => {
      const s = state()
      const isToday = selected === s.now.day
      const dayMs = dayMsFor(selected, s.now)
      // Events listed for a weekday: all-night shows on every Friday with its note, marked when it is this week
      const dayEvents = events.filter((ev) => ev.days.includes(selected)).sort((a, b) => a.start - b.start || a.id - b.id)

      // Lanes so overlapping gatherings sit on separate rings
      const laneEnds = []
      const placed = dayEvents.map((ev) => {
        let lane = laneEnds.findIndex((end) => end <= ev.start)
        if (lane === -1) { lane = laneEnds.length; laneEnds.push(ev.end) } else laneEnds[lane] = ev.end
        return { ev, lane: Math.min(lane, 2) }
      })

      arcs.replaceChildren()
      placed.forEach(({ ev, lane }, i) => {
        const r = 134 - lane * 18
        const from = ev.start
        const to = ev.end
        let cls = 'nk-arc'
        if (isToday) {
          if (s.now.mins >= to) cls += ' is-past'
          else if (s.now.mins >= from) cls += ' is-now'
        }
        arcs.appendChild(svgEl('path', { d: arcPath(from, to, r), class: cls }))
        const [bx, by] = point(from + (to - from) / 2, r)
        const g = svgEl('g', { class: 'nk-arc-num' })
        g.appendChild(svgEl('circle', { cx: bx, cy: by, r: 11 }))
        const t = svgEl('text', { x: bx, y: by })
        t.textContent = String(i + 1)
        g.appendChild(t)
        arcs.appendChild(g)
      })

      dayTitle.textContent = isToday ? `${DAY_NAMES[selected]}, today` : DAY_NAMES[selected]
      dayList.replaceChildren()
      if (!dayEvents.length) {
        const li = document.createElement('li')
        li.className = 'nk-day-empty'
        li.textContent = 'No gatherings on this day.'
        dayList.appendChild(li)
      }
      placed.forEach(({ ev }, i) => {
        const li = document.createElement('li')
        const nowOn = isToday && s.now.mins >= ev.start && s.now.mins < ev.end && occursOn(ev, dayMs)
        if (nowOn) li.className = 'is-now'
        const tags = ev.where.map((w) => `<span class="tag">${w}</span>`)
        if (nowOn) tags.unshift('<span class="tag tag-accent">On now</span>')
        if (ev.rule === 'last-friday' && occursOn(ev, dayMs)) tags.unshift(`<span class="tag tag-accent">${isToday ? 'Tonight' : 'This Friday'}</span>`)
        li.innerHTML = `<span class="nk-n" aria-hidden="true">${i + 1}</span><span class="nk-day-time">${fmt(ev.start)}–${fmt(ev.end)}</span><span class="nk-day-name">${ev.name}</span>${ev.note ? `<span class="nk-day-note">${ev.note}</span>` : ''}<span class="nk-day-tags">${tags.join('')}</span>`
        dayList.appendChild(li)
      })

      // Hand and centre
      hand.style.transform = `rotate(${(s.now.mins / 1440) * 360}deg)`
      nowEl.textContent = fmt(s.now.mins)
      if (s.current[0]) nextEl.innerHTML = `<b>On now:</b> ${s.current[0].ev.name}, until ${fmt(s.current[0].ev.end)}`
      else if (s.next) nextEl.innerHTML = `<b>Next:</b> ${s.next.ev.name} ${untilLabel(s.next.from - s.now.mins)}`

      tabs.forEach((tab) => {
        const on = Number(tab.dataset.day) === selected
        tab.setAttribute('aria-selected', String(on))
        tab.tabIndex = on ? 0 : -1
        $('[data-today-mark]', tab).hidden = Number(tab.dataset.day) !== s.now.day
        if (on) panel.setAttribute('aria-labelledby', tab.id)
      })
      renderLive(s)
      renderAllnight(s)
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => { selected = Number(tab.dataset.day); render() })
      tab.addEventListener('keydown', (e) => {
        let to = null
        if (e.key === 'ArrowRight') to = (i + 1) % tabs.length
        if (e.key === 'ArrowLeft') to = (i - 1 + tabs.length) % tabs.length
        if (e.key === 'Home') to = 0
        if (e.key === 'End') to = tabs.length - 1
        if (to === null) return
        e.preventDefault()
        tabs[to].focus()
        selected = Number(tabs[to].dataset.day)
        render()
      })
    })

    hand.style.transition = 'none'
    render()
    hand.getBoundingClientRect()
    if (!reduceMotion) window.setTimeout(() => { hand.style.transition = '' }, 60)
    window.setInterval(render, 30000)
  } else if (events.length) {
    const s = state()
    renderLive(s)
    renderAllnight(s)
  }

  /* ===================== Building fund: block-by-block bar ===================== */
  const money = (n) => `GH₵ ${Math.round(n).toLocaleString('en-GB')}`
  const fund = $('[data-fund]')
  const blocks = fund && $('[data-blocks]', fund)
  if (fund && blocks) {
    const raised = Number(fund.dataset.raised)
    const goal = Number(fund.dataset.goal)
    const pct = goal ? Math.min(raised / goal, 1) : 0
    const pctText = `${Math.round(pct * 100)}%`
    const pctEl = $('[data-fund-pct]', fund)
    if (pctEl) pctEl.textContent = pctText
    blocks.setAttribute('aria-valuenow', String(Math.round(pct * 100)))
    blocks.setAttribute('aria-valuetext', `${money(raised)} of ${money(goal)}, ${Math.round(pct * 100)} percent`)

    const top = document.createElement('div')
    top.className = 'nk-course'
    const bottom = document.createElement('div')
    bottom.className = 'nk-course nk-course-offset'
    for (let i = 0; i < 20; i++) top.appendChild(document.createElement('i'))
    for (let i = 0; i < 21; i++) bottom.appendChild(document.createElement('i'))
    blocks.replaceChildren(top, bottom)
    blocks.classList.add('is-built')
    // Lay the bottom course first, left to right, then the top course: like a real wall
    const order = [...bottom.children, ...top.children]
    const filled = Math.round(pct * order.length)
    const lay = () => order.slice(0, filled).forEach((b, i) => {
      if (reduceMotion) b.classList.add('is-filled')
      else window.setTimeout(() => b.classList.add('is-filled'), 120 + i * 45)
    })
    if (reduceMotion || !('IntersectionObserver' in window)) lay()
    else {
      const io = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { lay(); io.disconnect() } }, { threshold: 0.4 })
      io.observe(blocks)
    }
  }

  /* ===================== "Buy a block" calculator and WhatsApp pledge ===================== */
  const calc = $('[data-calc]')
  if (calc) {
    const items = $$('[data-item]', calc)
    const totalEl = $('[data-total]', calc)
    const pledge = $('[data-pledge]', calc)
    const nameInput = $('[data-pledge-name]', calc)
    const qty = (item) => { const n = Math.floor(Number($('[data-qty]', item).value)); return Number.isFinite(n) && n > 0 ? Math.min(n, 10000) : 0 }
    const update = () => {
      const lines = []
      let total = 0
      items.forEach((item) => {
        const q = qty(item)
        const sum = q * Number(item.dataset.price)
        total += sum
        if (q) lines.push(`- ${q} ${q === 1 && item.dataset.one ? item.dataset.one : item.dataset.unit} (${money(sum)})`)
      })
      totalEl.textContent = money(total)
      const name = nameInput?.value.trim()
      const text = ['Hello Nkwa Asuo building team. I would like to pledge towards the new auditorium:', ...lines, `Total: ${money(total)}`, name ? `Name: ${name}` : ''].filter(Boolean).join('\n')
      pledge.href = `https://wa.me/${calc.dataset.wa}?text=${encodeURIComponent(text)}`
      const empty = total === 0
      pledge.setAttribute('aria-disabled', String(empty))
      pledge.tabIndex = empty ? -1 : 0
    }
    items.forEach((item) => {
      const input = $('[data-qty]', item)
      $$('[data-step]', item).forEach((btn) => btn.addEventListener('click', () => {
        input.value = String(Math.max(0, qty(item) + Number(btn.dataset.step)))
        update()
      }))
      input.addEventListener('input', update)
      input.addEventListener('blur', () => { input.value = String(qty(item)); update() })
    })
    nameInput?.addEventListener('input', update)
    update()
  }

  /* ===================== Copy buttons ===================== */
  const copyStatus = $('[data-copy-status]')
  $$('[data-copy]').forEach((btn) => {
    const label = btn.textContent
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy
      let ok = false
      try { await navigator.clipboard.writeText(text); ok = true } catch (e) {
        const ta = document.createElement('textarea')
        ta.value = text
        ta.setAttribute('readonly', '')
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        try { ok = document.execCommand('copy') } catch (err) { ok = false }
        ta.remove()
      }
      btn.textContent = ok ? 'Copied' : 'Copy failed: please select it'
      btn.toggleAttribute('data-copied', ok)
      if (copyStatus) copyStatus.textContent = ok ? `${text} copied to the clipboard` : ''
      window.setTimeout(() => { btn.textContent = label; btn.removeAttribute('data-copied') }, 2200)
    })
  })

  /* ===================== Prayer form: anonymous and call-me toggles ===================== */
  const anon = $('[data-anon]')
  const anonName = $('[data-anon-name]')
  if (anon && anonName) {
    anon.addEventListener('change', () => {
      anonName.disabled = anon.checked
      if (anon.checked) anonName.value = ''
    })
  }
  const callMe = $('[data-callme]')
  const phone = $('[data-phone]')
  const phoneHint = $('[data-phone-hint]')
  if (callMe && phone) {
    callMe.addEventListener('change', () => {
      phone.required = callMe.checked
      if (phoneHint) phoneHint.textContent = callMe.checked ? '(needed for the call)' : '(optional)'
      if (!callMe.checked) showState(phone, fieldValid(phone))
    })
  }
})();

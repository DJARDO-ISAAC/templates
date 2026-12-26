# bank-5 QA report

Template: `Looq/templates/bank-5` (Manya Krobo Community Bank). Tested locally on 24–26 December 2026, against `bank-5-qa-brief.md`.
Live results (after "push"): see the last section. It is still empty.

## Summary

- **Pass:** every MUST PASS item except one:
  - LCP is over 2.5 s on 9 photo-heavy pages in Lighthouse's simulated mobile test.
- **Lighthouse mobile, 96 pages:**
  - performance 94–100 (median 100);
  - accessibility 100 on every page;
  - best practices 100 on every page;
  - SEO 100 on every page except the 404 page (see below).
- **Lighthouse desktop:** 100 / 100 / 100 / 100 on every page except the 404 page's SEO.
- **axe** (WCAG 2.2 A/AA rules) at 375 px and 1280 px: **0 violations** of any severity on all 97 files.
- **Not testable here:** security headers, compression and TTFB on the live site. They are configured, and they will be checked after the push.

## How it was tested

| What | How |
|---|---|
| Build | The template's own build steps (Tailwind, file copy, `prerender.mjs`) into a private folder, so the running `npm run dev` could not interfere. The steps match `npm run build bank-5`. |
| Local server | Clean URLs, brotli, `dist/_headers` applied, `404.html` for unknown URLs. This copies Cloudflare's behaviour. |
| Lighthouse 13 | Mobile (default) and `--preset=desktop`, every page. Reports are in `qa/PAGE-mobile.report.html` and `qa/PAGE-desktop.report.html`, with a summary in `qa/lighthouse-summary.json`. |
| axe | `@axe-core/playwright` at 375 and 1280 px, every page. Results are in `qa/checks-all-pages.json`. |
| Playwright checks | Raw HTML (meta, canonical, JSON-LD, images, scripts), landmarks, headings, link text, forms, tap targets, skip link, focus rings, sticky bar, sideways scroll at 320/360/390/768/1024/1280/1920 px, reduced motion, body text size, tables, analytics attributes, broken links and orphans. |
| Keyboard and forms | `qa/keyboard-and-forms.txt`. |
| Without JavaScript | Content check with JavaScript disabled. |
| Screenshots | Every page at 360x800, 390x844, 768x1024 and 1280x800, in `qa/screens/`. |
| Before | The committed version, built and tested the same way: `qa/checks-before.json`, `qa/lighthouse-summary-before.json`. |
| Scripts | All in `qa/tools/`. |

Lighthouse measures speed on this computer. Other programs were busy at times, so speed figures were taken when the machine was quiet. Any result over budget was re-run before being counted as a failure.

## A. Content

| Item | Target | Before | After | Result |
|---|---|---|---|---|
| Bank name | "Manya Krobo Community Bank" everywhere; "formerly Manya Krobo Rural Bank" once on About and once in the home meta description | Old name on 12 pages | Old name only on About (1) and in the home description. The home description also appears in that page's og:description and twitter:description share tags, which copy it. | PASS |
| Expired AGM notice | Notice of 28 July 2026 for the 29 August 2026 meeting is archived, and nothing past-dated is shown as upcoming | Shown as an upcoming notice | Marked "Archived", with "This meeting took place on Saturday 29 August 2026"; the summary is in the past tense. The 43rd and 37th AGM notices are archived the same way. Past dates are worked out at build time. | PASS |
| Dashboard mock-up | Labelled "Illustrative screen", or no sample balances / "Hello, Ama" | "Hello, Ama", a sample balance, and a balance card in the hero | The phone mock-up reads "Illustrative screen", and a caption says the balances are examples. "Hello, Ama" is removed. The hero balance card became "Since 1978 · 48 years". | PASS |
| Calculator | Results say "Indicative estimate only. Rates are subject to approval."; the example rate is not presented as official | No such label; the rate looked like the bank's own | The label is on every result (home and 10 loan pages). The rate field is labelled "Example interest rate a year (%)", with the hint "For illustration only. This is not our rate". The rate is now kept within 0–99%. | PASS |
| Response promises | No "three minutes" or "within one working day"; use "We will contact you to complete your application." | Present on forms, product pages, Contact, Complaints and MD Direct | 0 matches site-wide. Forms and steps use the neutral sentence. | PASS |
| App badges | Link to real store listings, or removed | Badges with no confirmed store links | Removed. "Register for U-Connect at any branch" is shown instead. They return when real URLs are added in `bank.mjs`. | PASS |
| Contact details | One source for phone, WhatsApp and email, including JSON-LD; no placeholder numbers | Values repeated in several files | One `CONTACT` object feeds pages, the footer, the sticky bar and JSON-LD. 0 placeholder numbers. | PASS (WhatsApp number needs confirming) |
| Year claims | Worked out from 1978 | "48 years" typed by hand | `YEARS = this year − 1978`; the copyright reads "© 1978–2026". "40 years" stays only in the 2018 anniversary articles, where it is historical. | PASS |

## B. Technical

### Performance

| Item | Target | Before | After | Result |
|---|---|---|---|---|
| Lighthouse mobile score | ≥ 90 | 51–100; 23 pages under 90; home 77 | 94–100 on all 96 pages (median 100); home 98 | PASS |
| LCP (mobile) | ≤ 2.5 s | Over on 48 of 96 pages; home 6.3 s | Home 2.18 s; 87 of 96 pages within; 9 over (2.56–3.16 s) | **FAIL on 9 pages** (see "Not passed") |
| FCP | ≤ 1.8 s | Up to 4.3 s | Up to 1.03 s | PASS |
| Speed Index | ≤ 3.4 s | Up to 10.0 s | Up to 1.52 s | PASS |
| TBT | ≤ 200 ms | Up to 9.4 s under load (home 23 ms) | Up to 108 ms | PASS |
| CLS | ≤ 0.1 | Up to 0.114 | Up to 0.007 | PASS |
| Home page weight | ≤ 1.5 MB | 1.26 MB (mobile) | 209 KB mobile, 315 KB desktop | PASS |
| JavaScript | ≤ 200 KB compressed | 13 KB | 13 KB | PASS |
| Hero image | ≤ 150 KB | 347 KB JPEG | 71 KB WebP on phones (640w), largest file 154 KB (960w, desktop only) | PASS |
| Image formats | WebP/AVIF with srcset, width and height | 0 of 276 WebP, 0 srcset, 14 without size | All photos WebP. srcset on every photo that has more than one size (248 of 259; the other 11 have only one file width). All have width and height. | PASS |
| Hero loading | fetchpriority high, not lazy; all else lazy | Hero high priority, but animated in, which delayed LCP | Exactly one `fetchpriority="high"` image per page, preloaded from `<head>`, with no fade-in. Every other image is lazy. | PASS |
| Fonts | At most 2 families, subset, swap, main font preloaded | 3 families (Satoshi, Inter, Instrument Serif), 140 KB | 2 families, cut down to Latin: Inter 40 KB and Instrument Serif italic 20 KB. Both use `font-display: swap` and both are preloaded. The serif has a size-matched fallback, so headings don't reflow when it loads. | PASS |
| Render-blocking CSS/JS | None | Stylesheet blocked rendering | CSS inlined in each page; the script is `defer` | PASS |
| Content without JS | Present | Hero heading hidden until JS ran; the globe's branch links invisible | Everything visible with JS off. The branch globe falls back to a plain list of branch links. The 404 search opens the sitemap. | PASS |
| Hidden photos on phones | (found during testing) | The "What we offer" cards downloaded about 1 MB of photos that only show on mouse hover | Those photos now load only on devices with a mouse | Fixed |

### Accessibility

| Item | Target | Before | After | Result |
|---|---|---|---|---|
| Lighthouse accessibility | 100 | 94–100; 26 mobile and 70 desktop pages under 100 | 100 on all pages, mobile and desktop | PASS |
| axe serious/critical | 0 at 375 and 1280 | label-content-name-mismatch on 96 pages (logo); colour contrast on 71; scrollable region on 3. Moderate: heading order on 6, duplicate landmark on 1. | 0 of any severity | PASS |
| Contrast | 4.5:1 text, 3:1 UI | Logo name 3.89:1, client marquee 2.6:1 | All pass in axe | PASS |
| Tap targets | 44×44, 8 px apart | Failed on every page (footer and breadcrumb links, chips, round buttons, links in cards, sticky bar items touching) | Every control is at least 44×44 and 8 px apart on all pages. Branch globe labels have 44 px tap areas without changing how they look. Cards link from the whole card. | PASS |
| Landmarks | One main, plus header, nav, footer | OK | OK | PASS |
| Skip link | First focusable element | First focusable element; the checker could not see it on focus | First, slides in visibly on focus, 44 px tall | PASS |
| Visible focus | | OK | Focus ring on every focusable element | PASS |
| Keyboard | Menus, tabs, accordions, calculator; aria-expanded kept current | Not tested | 4 mega menus (Enter, Tab inside, Escape returns focus), product tabs (arrows, Home, End), mobile menu and its accordions, 11 FAQ items, calculator sliders and rate field: all pass, with aria-expanded and aria-selected updated | PASS |
| Headings | One H1, no skipped levels | H1→H3 skips on 6 pages | One H1, no skips | PASS |
| Alt text and link text | Meaningful | OK | No generic link text; alt text never repeats the caption | PASS |
| Forms | Labels, linked errors, autocomplete/inputmode, inputs ≥16 px | 19 forms over 5 fields | Every field labelled. Errors are linked with aria-describedby and focus moves to the first error. Correct autocomplete and inputmode. Inputs are 16 px. | PASS |
| Language, motion | `lang="en-GH"`, no notranslate, reduced motion respected, no autoplay | `lang="en"` | `lang="en-GH"`, no notranslate. With reduced motion there is no looping animation. Nothing autoplays. | PASS |

### Responsive

| Item | Target | Before | After | Result |
|---|---|---|---|---|
| Sideways scroll | None from 320 to 1920 px | Accounts page overflowed by 288 px at 320–390 px | None at any width on any page | PASS |
| Body text | ≥ 16 px | Smaller text on every page | All running text (sentences of 40+ characters) is at least 16 px. Short labels, eyebrows and the mock-ups stay smaller. | PASS |
| 200% zoom | Usable | — | The 320 px test (the same as 400% zoom of a 1280 px screen) shows no overflow | PASS |
| Sticky bar | Never covers content; respects safe area | OK | Footer padding keeps the last line clear; uses `safe-area-inset-bottom`; solid background | PASS |
| Tables | Scroll in their own box | 13 tables not in a scroll box | All in a labelled, keyboard-scrollable box | PASS |
| Hover-only menus | None | Menus open on click | Menus open on click and with the keyboard | PASS |
| Screenshots | 360x800, 390x844, 768x1024, 1280x800 | — | 388 screenshots in `qa/screens/` | Done |

### SEO

| Item | Target | Before | After | Result |
|---|---|---|---|---|
| Titles | Unique, ≤ 60 characters | 42 over 60 | All unique and ≤ 60 | PASS |
| Descriptions | 120–155 characters | 85 outside the range | All 120–155 | PASS |
| Meta keywords | None | None | None | PASS |
| Canonical | Every page | None | Every page | PASS |
| Open Graph / Twitter | og:title, og:description, og:image 1200x630 specific to each page; Twitter card | One shared image | 96 images made for their pages, 1200×630 (`assets/og/`), with Twitter `summary_large_image` | PASS |
| JSON-LD | Organization and BankOrCreditUnion on home; BankOrCreditUnion per branch; FinancialProduct on product pages; BreadcrumbList on inner pages | None | All present and valid JSON | PASS |
| robots.txt and sitemap | Sitemap line; sitemap lists every page | None | `bank-5/robots.txt` and `bank-5/sitemap.xml`, with all 95 indexable pages. A root `/robots.txt` and `/sitemap.xml` point to it (see Notes). | PASS |
| 404 page | Custom, with search and contact details | Custom, but search needed JavaScript; no contact details | Search box (site search, or the sitemap without JS), Call, WhatsApp, email and popular pages. Marked `noindex`. That is why Lighthouse SEO reads 69 on this one page ("page is blocked from indexing"), which is intended. | PASS (see Notes) |
| Broken links and orphans | None | 0 broken | 0 broken. The only page with no links to it is the 404 page, as intended. | PASS |

### Security headers

| Item | Target | Before | After (local) | Result |
|---|---|---|---|---|
| HSTS | Present | None | `max-age=31536000; includeSubDomains` | Verify after push |
| CSP | No inline scripts unless hashed | None | `default-src 'self'; script-src 'self'` and more; there are no inline scripts. Inline styles are allowed because the CSS is inlined for speed. JSON-LD blocks are data, not scripts, so CSP does not apply to them. | Verify after push |
| Referrer-Policy | strict-origin-when-cross-origin | None | Set | Verify after push |
| nosniff | Present | None | Set | Verify after push |
| Frame protection | Present | None | `X-Frame-Options: DENY` and `frame-ancestors 'none'` | Verify after push |
| Permissions-Policy | Present | None | Set (camera, microphone, geolocation, payment and others off) | Verify after push |
| Compression and TTFB | | | Brotli locally | Verify after push |

### Conversion

| Item | Target | Before | After | Result |
|---|---|---|---|---|
| Primary CTA | One per screen; same action, same label | The header and the hero both used the solid main button; "Start opening an account" alongside "Open an account" | The header button is now an outline style. Account opening is always "Open an account". | PASS |
| tel: and WhatsApp | Work; WhatsApp message names the product | `wa.me` with no message | Every WhatsApp link opens with "Hello Manya Krobo Community Bank, I would like to ask about the [product or branch]." | PASS |
| Enquiry forms | ≤ 5 fields, consent, thank-you state | 19 forms over 5 fields (complaints 10, salary loans 8, open account 8) | Every form has 5 fields or fewer, plus a consent box and a thank-you message with a reference number. Tested on 7 forms. | PASS |
| Analytics attributes | data attributes for GA4; no invented IDs | 0 of 889 CTAs | All 905 CTAs carry `data-track` (call / whatsapp / email / form-submit / cta), `data-track-label`, and `data-track-location` on the sticky bar. No GA4 ID was added. | PASS |

## Not passed

**LCP over 2.5 s on 9 pages in Lighthouse's simulated mobile test.**

| Page | gallery-fatima | gallery-mayday | gallery-makrosec | management | board | gallery-madina | gallery-year-end | gallery-managers | gallery |
|---|---|---|---|---|---|---|---|---|---|
| Simulated LCP | 3.16 s | 3.16 s | 3.01 s | 2.93 s | 2.78 s | 2.71 s | 2.71 s | 2.56 s | 2.56 s |

Why:
- On these pages the largest image is drawn **0.15 s** after the page starts loading. It is preloaded at high priority, and nothing blocks it.
- Lighthouse's slow-4G simulation shares the bandwidth evenly between every download that starts early. These pages show real photos just below the first screen: 6 board portraits, or 8 album thumbnails. Chrome starts those early because they are within its lazy-loading distance.
- Every file is already the right size for the screen. The thumbnails are square crops of 480×320 photos, so a smaller file would look blurred on phones.
- The pages still score 94–97 on mobile performance.

To pass, those pages would need lower-quality photos or fewer photos near the top. I left that decision to you.

## Notes and decisions for you

1. **404 on Cloudflare.** The template ships a custom `404.html`, but the worker only serves it if `"not_found_handling": "404-page"` is in `Looq/wrangler.jsonc`. That file is outside bank-5, so I did not change it. Until then, an unknown URL gets Cloudflare's plain 404.
2. **Root files.**
   - The bank-5 build writes `/robots.txt` (Allow everything) and `/sitemap.xml` (an index pointing at the bank-5 sitemap) at the root of the shared site, but only if no other template has written them. Crawlers only read the root `robots.txt`.
   - It also adds a marked block to `dist/_headers` that applies only to `/bank-5/*`.
   - No other template is affected.
3. **Header style.** The header bar and mega menu now have a solid white background instead of a translucent, blurred one.
4. **One font family removed.** Satoshi is gone; Inter is used for headings too. This meets the 2-family limit.
5. **CSS inlined in every page.** This removes render blocking. The cost is about 17 KB, compressed, on every page load, because the CSS is no longer cached between pages.
6. **New build steps for photos.**
   - `_build/images.mjs` makes the WebP sizes and `_build/og.mjs` makes the share images. Both need the `sharp` package on the machine that prepares photos; the site build does not.
   - Run them after adding or changing a photo, then run `node templates/bank-5/_build/gen.mjs`.
   - The WebP and share images add about 31 MB to the repository.
7. **The pages are generated.** All fixes were made in `_build/*.mjs`, `theme.css` and `main.js`, and the 96 HTML files were regenerated. Edit `_build`, not the HTML.
8. Values I could not verify are listed in **NEEDS-CONFIRMATION.md**. None were invented.

## Changed files (all inside `Looq/templates/bank-5/`)

Nothing outside `Looq/templates/bank-5/` was changed. Nothing is committed.

| Change | Files |
|---|---|
| Modified | `_build/bank.mjs`, `_build/content.mjs`, `_build/gen.mjs`, `_build/legal.mjs`, `_build/lib.mjs`, `_build/pages.mjs`, `_build/parts.mjs` |
| Modified | `theme.css`, `main.js`, `assets/search-index.json` |
| Modified (regenerated) | all 96 page files `*.html` |
| New | `prerender.mjs` (inlines CSS, writes sitemap, robots, 404 and headers at build time) |
| New | `_build/images.mjs`, `_build/og.mjs`, `_build/images.json`, `_build/pages.json` |
| New | `assets/fonts/inter-latin.woff2`, `assets/fonts/instrument-serif-italic-latin.woff2` |
| New | `assets/og/*.jpg` (96 share images, 4.5 MB) |
| New | `assets/images/**/*.webp` (695 files, 26.6 MB) |
| Deleted | `assets/fonts/satoshi-500.woff2`, `satoshi-700.woff2`, `inter-variable.woff2`, `instrument-serif-italic.woff2` |
| Not to be committed | `qa/`, `QA-REPORT.md`, `NEEDS-CONFIRMATION.md` |
| Already in the folder, untracked | `bank-5-qa-brief.md`, `mkcb_baseline (1).sh` |

## Live results (after push)

To be filled in after deploy:
- `bash "mkcb_baseline (1).sh" https://templates.looqtemplates.workers.dev/bank-5/` (the script is saved under that name in this folder)
- axe on the live URL
- security headers, compression and TTFB

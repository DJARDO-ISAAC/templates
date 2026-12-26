# Bank-5 QA and fix brief (for Claude Code)

## Goal
`bank-5` is the proposed redesign for Manya Krobo Community Bank. It will be compared, test for test, against https://www.mkcbghana.com/. Every MUST PASS item below has to pass on localhost, then be pushed to GitHub (which publishes the site), then pass again on the live URL.

## Rules
1. Only touch the `bank-5` template. Do not change other templates.
2. Do not invent facts (phone numbers, rates, hours, awards, statistics). If a value cannot be verified, keep the existing one, and list it in `NEEDS-CONFIRMATION.md` for me to confirm with the bank.
3. Work in a loop: test, fix, re-test. Repeat until every MUST PASS item passes. Record each item as before/after in `QA-REPORT.md`.
4. Do not commit or push to GitHub until I say "push". Show me `QA-REPORT.md` and the list of changed files first.
5. Show me anything you could not make pass, with the reason.

## A. Content corrections (MUST PASS)
- [ ] Replace every "Manya Krobo Rural Bank" with "Manya Krobo Community Bank": title, meta tags, logo text, alt text, footer, JSON-LD, emails. Keep one "formerly Manya Krobo Rural Bank" mention on the About page and in the home meta description.
- [ ] Remove or archive the expired AGM notice (28 July 2026 notice, 29 August 2026 meeting) and any other past-dated item shown as upcoming.
- [ ] Label the digital-banking dashboard mock-up "Illustrative screen", or remove the sample balances and the "Hello, Ama" greeting.
- [ ] Loan calculator: label results "Indicative estimate only. Rates are subject to approval." Do not present the example rate as an official rate.
- [ ] Replace unverified promises ("three minutes", "within one working day") with neutral wording such as "We will contact you to complete your application."
- [ ] App-store badges link to the real listings, or are removed.
- [ ] One source of truth for phone, WhatsApp and email (a single config or constants file) used everywhere, including JSON-LD. No placeholder numbers such as +233300000000.
- [ ] Year-based claims ("48 years") are calculated from the founding year (1978) rather than hard-coded.

## B. Technical checks (MUST PASS on every page unless noted)

### Performance (Lighthouse mobile, simulated throttling)
- [ ] Performance score 90 or more
- [ ] LCP 2.5 s or less; FCP 1.8 s or less; Speed Index 3.4 s or less
- [ ] Total Blocking Time 200 ms or less; CLS 0.1 or less
- [ ] Home page 1.5 MB or less transferred; JavaScript 200 KB or less compressed; hero image 150 KB or less
- [ ] Images in WebP or AVIF with `srcset`, plus `width` and `height` set
- [ ] Hero image: `fetchpriority="high"`, not lazy. All other below-the-fold images and embeds: `loading="lazy"`
- [ ] 2 font families at most, subset, `font-display: swap`, main font preloaded
- [ ] No render-blocking CSS or JS (critical CSS inline, scripts `defer`)
- [ ] Main content is present in the HTML source (check with JavaScript disabled)
- [ ] No layout shift from images, fonts, sticky bar or banners

### Accessibility (WCAG 2.2 AA)
- [ ] Lighthouse Accessibility 100
- [ ] axe-core: 0 critical and 0 serious issues, checked at 375 px and 1280 px wide
- [ ] Text contrast 4.5:1 or more, UI elements and icons 3:1 or more (check buttons, links, footer, hero text over images)
- [ ] Tap targets at least 44 by 44 px with at least 8 px spacing (menu items, footer links, tabs, sticky bar, form controls)
- [ ] Exactly one `<main>`; also `<header>`, `<nav>`, `<footer>`; all content sits inside a landmark
- [ ] Skip-to-content link is the first focusable element; visible focus on everything
- [ ] Menus, tabs, accordions and calculator work with the keyboard; `aria-expanded` is kept up to date
- [ ] One H1 per page; no skipped heading levels
- [ ] Alt text is meaningful; decorative images use `alt=""`; no alt text that repeats the caption beside it
- [ ] Link text says where it goes (no bare "Learn more" or "Click here")
- [ ] Form fields have labels, errors are linked to fields, `autocomplete` and `inputmode` are correct, inputs are 16 px or larger
- [ ] `<html lang="en-GH">`; no `notranslate`; reduced motion respected; no autoplay

### Responsive and fingertip use
- [ ] No sideways scroll from 320 px to 1920 px
- [ ] Body text 16 px or larger; usable at 200% zoom
- [ ] Sticky bottom bar (Call, WhatsApp, Branches, Open account) never covers content and respects the iPhone safe area
- [ ] Tables and wide content scroll inside their own container
- [ ] Menus work by tap, with nothing relying on hover
- [ ] Screenshots saved at 360x800, 390x844, 768x1024, 1280x800

### SEO
- [ ] Unique title (60 characters or fewer) and description (120 to 155 characters) on every page
- [ ] No meta keywords tag; canonical on every page
- [ ] `og:title`, `og:description`, `og:image` (1200x630, page-specific) and Twitter card on every page
- [ ] JSON-LD that parses as valid JSON: `Organization` and `BankOrCreditUnion` on Home; `BankOrCreditUnion` per branch; `FinancialProduct` on product pages; `BreadcrumbList` on inner pages
- [ ] `robots.txt` valid, with a `Sitemap:` line; `sitemap.xml` returns 200 and lists every page
- [ ] Custom 404 page with search and contact details
- [ ] No broken internal links; no orphan pages

### Security headers (check on the live URL; configure via `_headers` or the Worker)
- [ ] HTTPS with HSTS
- [ ] Content-Security-Policy (no inline scripts unless hashed or nonced)
- [ ] Referrer-Policy: strict-origin-when-cross-origin
- [ ] X-Content-Type-Options: nosniff
- [ ] Frame protection (X-Frame-Options DENY or CSP frame-ancestors)
- [ ] Permissions-Policy that disables unused features

### Conversion
- [ ] One primary CTA per viewport; the same action always has the same label
- [ ] `tel:` and `wa.me` links work; the WhatsApp link opens with a pre-filled message naming the product
- [ ] Enquiry form has 5 fields or fewer, a consent checkbox, and a visible thank-you state
- [ ] Click events carry data attributes for later GA4 wiring. Do not invent tracking IDs.

## C. Process
1. Install dependencies and start the local server (the project's own dev command, or `npx serve`). Note the URL and port.
2. Crawl the local site and list every page. Test all of them, not just Home.
3. Run Lighthouse on each page, mobile and desktop:
   `npx lighthouse http://localhost:PORT/PAGE --output=json --output=html --output-path=./qa/PAGE-mobile`
   and with `--preset=desktop` for desktop.
4. Run axe on each page at 375 px and 1280 px. The bundled ChromeDriver for `@axe-core/cli` can mismatch the installed Chrome, so use Playwright with `@axe-core/playwright` instead.
5. Check the items Lighthouse cannot (tap-target size, keyboard use, JavaScript-off HTML, horizontal scroll, screenshots) with a small Playwright script.
6. Fix and re-run until all MUST PASS items pass. Localhost has no compression, CDN or real headers, so mark time to first byte, compression and security headers as "verify after push".
7. Write `QA-REPORT.md`: one row per item with the target, the before value, the after value and PASS or FAIL. Write `NEEDS-CONFIRMATION.md` for unverified content.
8. Stop and show me both files and the list of changed files.
9. When I say "push": run `git status` and `git diff --stat`, and stage only the `bank-5` changes. Do not commit `qa/`, `QA-REPORT.md` or `NEEDS-CONFIRMATION.md`. Commit with a clear message and push to the branch I name (default: the current branch). Never force-push.
10. Pushing publishes the site. Wait for the build and deployment to finish (check the GitHub Actions run or the hosting dashboard, whichever the project uses). If the build fails, stop and show me the error.
11. Once the live URL is updated, run `bash mkcb_baseline.sh <live URL>` and axe on the live URL. Update `QA-REPORT.md` with the live results, including headers, compression and time to first byte, and show me the output.

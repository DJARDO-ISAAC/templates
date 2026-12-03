# Nkwa Asuo Gospel Assembly — credits and launch checklist

Wave 1 template for **Nonprofits and faith** (archetypes A brochure + B lead generation): a prayer-centred Pentecostal church in Millennium City, Kasoa (Central Region). "Nkwa Asuo" is Twi for "water of life".

## Content is fictional
Nkwa Asuo Gospel Assembly, its people, testimonies, phone numbers, prayer line, email, MoMo merchant ID, bank account, registration number (CG093412019), Ghana Post GPS code (CX-118-4421), directions and building figures are made up. A web search (Dec 2026) found no church with this name in Kasoa. Place names (Kasoa, Millennium City, Opeikuma, Nyanyano, Bawjiase, the N1) are real, and the map is a hand-drawn sketch, not to scale.

## How the dynamic parts work
- **One schedule, many uses.** The "whole week" table in `#prayer-times` is the single source of truth. Each `<tr>` carries `data-days` (0 = Sunday … 6 = Saturday), `data-start` / `data-end` (24-hour, Ghana time; an end earlier than the start runs past midnight), `data-where` (tags separated by `|`), and optional `data-note` and `data-rule="last-friday"`. `main.js` reads it to draw the prayer clock, list each day's gatherings, set the hero's live pill ("Dawn prayer is on now… join by phone" or "Next: …") and write the next all-night date. Edit the table and everything follows. Without JavaScript the table simply shows open.
- **Time.** Ghana is on GMT all year, so the page uses UTC as Kasoa time. The clock and pill refresh every 30 seconds.
- **Building fund.** Change `data-raised` and `data-goal` on `[data-fund]` (in GH₵) and the visible figures beside it. The bar is built as two courses of blocks, filled bottom-first like a wall. Phases are a plain list (`data-state="done"` / `"now"`).
- **Buy a block.** Each calculator row has `data-price` and `data-unit`. The WhatsApp pledge goes to the number in `data-wa` on `[data-calc]`, with the items, total and name prefilled. Nothing is stored on the website.
- **Copy buttons.** `data-copy="…"` copies the MoMo merchant ID or account number.
- **Prayer form.** Ticking "Keep me anonymous" disables and clears the name field; ticking "Please call me" makes the phone number required. It runs in demo mode until an endpoint is connected.

## Before a client goes live
- [ ] Replace the church name, mark, phone numbers, prayer line, WhatsApp number (also in every `wa.me` link and `data-wa`), email and social links.
- [ ] Replace the address, directions, Ghana Post GPS code, Google Maps search link and JSON-LD (`@type: Church`, geo, hours).
- [ ] Update the schedule table (times, days, where) and the hero facts strip and footer "Gatherings" links.
- [ ] Replace MoMo merchant ID, bank account and branch (and their `data-copy` values) and the registration number.
- [ ] Update the building figures, phases and calculator prices every month.
- [ ] Use real testimonies only with written permission from each person, or remove the section.
- [ ] Connect the prayer request form (`action` + `data-endpoint="ajax"`) to an inbox only the prayer team can read, and keep the 30-day deletion promise in the privacy notice true.
- [ ] Replace placeholder photos with the church's own.

## Photos (Pexels License, placeholders)
| File | Pexels photo |
|---|---|
| hero-worship.jpg | https://www.pexels.com/photo/13742659/ |
| man-praying-bw.jpg | https://www.pexels.com/photo/30356538/ |
| hands-raised-bw.jpg | https://www.pexels.com/photo/1666816/ |
| bible-raised-bw.jpg | https://www.pexels.com/photo/2774570/ |
| silhouette-worship.jpg | https://www.pexels.com/photo/13899663/ |
| building-site.jpg | https://www.pexels.com/photo/36601725/ |
| testimony-auntie.jpg | https://www.pexels.com/photo/11106825/ |
| testimony-kojo.jpg | https://www.pexels.com/photo/19039168/ |
| man-bible-dark.jpg | https://www.pexels.com/photo/11922085/ |

Black-and-white photos are toned with a CSS sepia/ember filter (`.nk-duo`); the files are unchanged.

## Typefaces
Syne (headings) and Barlow (body), SIL Open Font License 1.1, self-hosted as latin and latin-ext subsets (latin-ext carries the ₵ sign).

## Design references
Layout ideas came from the user's inspiration screenshots in `inspiration/` (dark warm chapel palette, blob number badge on a photo, dark contact card over a map) and the Hopeu charity template's fundraising progress bars. Brand, copy, drawings and code are original.

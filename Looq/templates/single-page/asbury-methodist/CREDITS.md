# Asbury Methodist Church — credits and launch checklist

Wave 1 template for **Nonprofits and faith** (archetypes A brochure + B lead generation): a Methodist society in Pedu, Cape Coast, with English and Fante services.

## Content is fictional
Asbury Methodist Church (Pedu), its ministers, stewards, fellowship leaders, phone numbers, email, MoMo merchant ID, bank account, Ghana Post GPS code, directions and notices are made up. A web search (Dec 2026) found no Methodist society of this name in Cape Coast. The fellowship names (Singing Band, Ebibindwom, Women's and Men's Fellowship, SUWMA, Youth Fellowship, Girls' and Boys' Brigade, Christ's Little Band, Guild) and the roles (Superintendent Minister, Society Steward, local preacher, class leaders) follow Methodist Church Ghana practice. Readings are the Revised Common Lectionary, Year B; hymns and Bible verses (KJV) are public domain.

## Sections (in this order)
1. Hero / welcome: name, welcome line, photo mosaic, "Plan your visit" and "Watch online".
2. Service times and location (`#visit`): Sunday and midweek times, address, Ghana Post GPS, directions, an OpenStreetMap map, and a "Get directions" link to Google Maps.
3. About (`#about`): history, mission and vision, what we believe, a short message from the superintendent minister.
4. Ministries (`#ministries`): children, youth, women, men, worship, outreach and missions, with meeting times and leaders.
5. Upcoming events (`#events`): the next three events from the church calendar, as cards with photo, date, time, venue and an RSVP or register button (WhatsApp).
   - Church calendar (`#calendar`): every event of the next twelve months, drawn as a year wheel (a ring of the months in liturgical season colours, one dot per event, a today notch and a viewer for the selected event), with a "View all as a list" toggle for the month-by-month list. The list in the HTML is the only place events are edited.
6. Sermons (`#sermons`): latest message with speaker and scripture, Watch (YouTube) and Listen links, earlier messages.
7. Prayer request (`#prayer`): name and email optional, the request, submit.
8. Giving (`#give`): giving message, "Give online" button, MoMo and bank details with copy buttons, giving options.
9. Gallery (`#gallery`): church and community photos with captions, links to Facebook, Instagram and YouTube.
10. Contact and footer (`#contact`): phone, WhatsApp, email, address, social links, navigation, copyright.

## How the dynamic parts work
- **Season colour:** `main.js` works out the liturgical season for today's date in Ghana time (Easter by the Gregorian algorithm, Advent Sunday as the fourth Sunday before Christmas) and sets `<html data-season="advent|christmas|epiphany|ordinary|lent|holyweek|easter|pentecost">`. `theme.css` changes `--color-brand`, `--color-brand-strong` and `--color-season-wash` for each season, so buttons, the header rule, the giving band, the map pin and the mosaic tile all follow. Without JavaScript the site is Ordinary-time green.
- **Season badge and word:** `[data-season-label]` and `[data-season-word]` are filled in from the same calculation ("Advent · Week 1").
- **Next service:** each weekly service has `data-service-time='{"day":0,"start":"06:30","end":"08:30","name":"English service"}'` (0 = Sunday). The line at the top of the service times card shows the service happening now or the next one, and that row is highlighted.
- **Map:** `[data-map]` carries `data-lat` and `data-lng` (and optional `data-zoom`, default 16). `main.js` turns them into an OpenStreetMap embed with a marker, and points "Get directions" (Google Maps, turn by turn) and "View larger map" at the same spot. The template uses Pedu Junction (the GOIL station on the N1, 5.12121, -1.27186) as a public landmark; replace it with the church's own coordinates.
- **Copy buttons:** `[data-copy]` copies the MoMo merchant ID or account number and announces it in `[data-copy-status]`.
- **Church calendar and upcoming events:** each event in `#calendar` is an `<li data-event data-rule="…">`. The rule says when it happens every year: `fixed:12-31` (same date), `nth:1:0:1` (1st Sunday of January; weekday 0 = Sunday, N = -1 for the last), `easter:-46` (days from Easter Sunday) or `advent:21` (days from Advent Sunday). `main.js` works out each event's next date (an event that has started but not ended still counts), sorts the calendar into months for the next twelve months, marks the next event, and builds the three Upcoming events cards from it. It then draws the year wheel from the same events: dots that fall close together step inwards (or a little later) so they never overlap; arrow keys, Home and End move between dots, and the Earlier and Later buttons step through the year. Optional attributes: `data-days` (length), `data-when`, `data-venue`, `data-image` + `data-alt` (card photo; without one the card shows a season-coloured panel), `data-rsvp` (pre-filled WhatsApp message) + `data-cta` (button text). The dates written in the HTML and the three cards in `#events` are only the no-JavaScript fallback.
- Sermons and gallery photos are plain HTML: edit them directly.

## Before a church goes live
- [ ] Replace the church name, address, landmark directions, GPS code, phones, WhatsApp number (also in every `wa.me` link), email and YouTube, Facebook and Instagram links.
- [ ] Replace the history, mission, vision, beliefs and the minister's welcome with the church's own words.
- [ ] Replace ministry leaders, meeting times and photos with real ones (with their consent).
- [ ] Set up the church calendar once (add, remove or change events and their rules); dates then roll forward by themselves every year. Update the latest sermons each week.
- [ ] Replace the "Give online" link with the church's own payment page (for example Paystack or Hubtel), and the MoMo merchant ID and name, bank name, branch and account number.
- [ ] Connect the prayer request form (`action` + `data-endpoint="ajax"`) to an inbox that only the ministers can read.
- [ ] Set `data-lat` and `data-lng` on the map to the church's own location (right-click the spot in Google Maps or OpenStreetMap to copy the coordinates).
- [ ] Update the JSON-LD block in `<head>`.
- [ ] Review the privacy notice with the church's data protection lead (Act 843).

## Photos (Pexels License, placeholders)
| File | Pexels photo |
|---|---|
| chapel-interior.jpg | https://www.pexels.com/photo/16000635/ |
| congregation-bw.jpg | https://www.pexels.com/photo/18859686/ |
| communion-table.jpg | https://www.pexels.com/photo/8814951/ |
| young-man-bible-pew.jpg | https://www.pexels.com/photo/8955316/ |
| minister-kwesi.jpg | https://www.pexels.com/photo/12311559/ |
| womens-fellowship.jpg | https://www.pexels.com/photo/8441232/ |
| school-children.jpg | https://www.pexels.com/photo/6572780/ |
| worshipper-joy.jpg | https://www.pexels.com/photo/7519052/ |
| bible-on-lap.jpg | https://www.pexels.com/photo/11461316/ |
| event-carols.jpg | https://www.pexels.com/photo/17841194/ |
| event-youth-camp.jpg | https://www.pexels.com/photo/33435804/ |
| event-watchnight.jpg | https://www.pexels.com/photo/7520355/ |
| sermon-pulpit.jpg | https://www.pexels.com/photo/8815009/ |
| gallery-worship.jpg | https://www.pexels.com/photo/7520369/ |
| gallery-children.jpg | https://www.pexels.com/photo/9968379/ |
| gallery-harvest.jpg | https://www.pexels.com/photo/30179958/ |
| gallery-friends.jpg | https://www.pexels.com/photo/13564632/ |
| gallery-yams.jpg | https://www.pexels.com/photo/34143558/ |

## Typefaces
Schibsted Grotesk (all headings) and Jost (body and labels), SIL Open Font License 1.1, self-hosted (latin and latin-ext subsets, so GH₵ renders).

## Inspiration
Screenshots in `inspiration/` (not shipped by the build). The diamond mosaic, circles and grid lines, circle portraits and bordered underline form were inspired by them; layout, copy and code are original.

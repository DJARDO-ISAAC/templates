# Lampstand City Church — credits and launch checklist

Wave 1 template for **Nonprofits and faith** (archetypes A brochure + B lead generation): a young charismatic church in East Legon, Accra, for students, young professionals and families.

## Content is fictional
Lampstand City Church, its leaders, home cells, sermon series, phone numbers, email addresses, MoMo merchant ID, bank account, registration number and Ghana Post GPS code are made up. A web search (Dec 2026) found no church with this name in Accra. Landmarks (American House, Ritz Junction, Achimota Mall, Lashibi, Millennium City) are real places used only to describe where fictional cells meet.

## How the dynamic parts work
- **Highlighter:** any `.hl` or `.scribble` with `data-hl` draws in when it scrolls into view. With reduced motion, or without JavaScript, it is simply shown.
- **Live / next gathering pill:** the hero pill reads its `data-schedule` JSON (day 0 = Sunday, times in Ghana time, `lastOfMonth` for the monthly night of prayer). During a gathering it says "Live now" and links to `data-live-url`; otherwise it counts down to the next one, updating every 30 seconds.
- **Plan a visit:** the "Which Sunday?" options are relabelled with the next four Sunday dates. Ticking "I'm bringing children" shows the ages field.
- **Home cell finder:** each area is a `div[data-cell-area]` in `index.html`; chips (`data-area-chip`) and map dots (`data-area`) use the same area keys. Edit cells, nights, landmarks, leaders and WhatsApp texts in the HTML. The map is a stylised SVG, not to scale.
- **Giving reference:** purpose chips (`data-purpose`) and the optional name build a reference like `TITHE-AMA-OWUSU`. Copy buttons use `data-copy-text` (fixed value) or `data-copy-from` (another element's text). Card giving links out to a payment page; nothing is collected on this site.
- **Forms:** plan-a-visit and contact/prayer forms validate in the browser and show a demo success message. The "Talk to a pastor", "Prayer team" and "Help with giving" buttons and the next-step links preselect the contact form's topic.

## Before a church goes live
- [ ] Replace the church name, logo, address, Ghana Post GPS code, phone, WhatsApp numbers (also in every `wa.me` link) and emails.
- [ ] Update gathering times in the Sundays band and in the hero's `data-schedule`; set `data-live-url` to the church's YouTube channel.
- [ ] Replace leaders, photos, bios and contact links; replace the home cells and their leaders.
- [ ] Update the foundation class and baptism dates, and the sermon series (titles, dates, speakers, scriptures, watch/listen links).
- [ ] Replace the MoMo merchant ID, Telecel Cash number, bank account and branch, and the card payment link (Paystack, Hubtel or similar).
- [ ] Replace the registration number in the footer (Registrar-General's Department, company limited by guarantee).
- [ ] Connect both forms to a real endpoint (`action` + `data-endpoint="ajax"`), and route prayer requests marked "between the pastors" to pastoral staff only.
- [ ] Check the privacy notice (Data Protection Act, 2012 (Act 843)) matches how the church stores messages.
- [ ] Update social links (Facebook, Instagram, YouTube, TikTok) and the Open Graph image.

## Photos (Pexels License, placeholders)
| File | Pexels photo |
|---|---|
| worship-crowd.jpg | https://www.pexels.com/photo/35555152/ |
| young-man-singing.jpg | https://www.pexels.com/photo/6860842/ |
| group-worship-home.jpg | https://www.pexels.com/photo/6860830/ |
| home-cell-sofa.jpg | https://www.pexels.com/photo/6860818/ |
| home-cell-guitar.jpg | https://www.pexels.com/photo/6860824/ |
| bible-study.jpg | https://www.pexels.com/photo/6860820/ |
| pastor-nii.jpg | https://www.pexels.com/photo/7970818/ |
| pastor-adjoa.jpg | https://www.pexels.com/photo/6190661/ |
| leader-yaw.jpg | https://www.pexels.com/photo/36621933/ |
| leader-akosua.jpg | https://www.pexels.com/photo/6569952/ |

## Typefaces
Gloock (headings) and Plus Jakarta Sans (body), SIL Open Font License 1.1, self-hosted (latin and latin-ext subsets, so GH₵ renders in the brand fonts).

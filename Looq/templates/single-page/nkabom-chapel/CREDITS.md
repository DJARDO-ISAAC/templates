# Nkabom Chapel International — credits and launch checklist

Wave 1 template for **Nonprofits and faith** (archetypes A brochure + B lead generation): an independent church in Ahodwo, Kumasi, with services in English and in Twi and English.

## Content is fictional
Nkabom Chapel International, its pastors, leaders, phone numbers, email, MoMo merchant ID, bank account, Ghana Post GPS code, PO box, directions and sermons are made up. A web search (December 2026) found no church of this name in Ghana. "Nkabom" is Twi for unity or coming together. Ahodwo Roundabout (6.66929, -1.61756, from OpenStreetMap) is used as a public landmark for the map; KNUST, Komfo Anokye Teaching Hospital, Adum, Kejetia, Santasi, Atonsu and Lake Bosomtwe are real places named only as context. Bible verses are quoted from the NIV (2 Corinthians 9:7) and paraphrased elsewhere; check the church's preferred translation.

## Sections (in this order)
1. Hero / welcome: name, welcome line, three video circles (Worship, the Word, Prayer), "Plan your Sunday visit" and "Watch live", next-service line.
2. Service times and location (`#visit`): Sunday and midweek services, address, landmark directions, Ghana Post GPS (copy button), office hours, ride booking, an OpenStreetMap map and "Get directions".
3. About (`#about`): the three-strand cord, what each strand means, history, stats, mission and vision, beliefs, the senior pastor's welcome.
4. Ministries (`#ministries`): children, youth, women, men, choir and band, intercessors, as tabs with meeting time, place, leader and a WhatsApp link.
5. Upcoming events (`#events`): the next four events of the year, with the rest of the year behind a button and WhatsApp RSVP.
6. Sermons (`#sermons`): latest message with series, speaker and scripture, Watch (YouTube) and Listen (Spotify), earlier messages.
7. Prayer request (`#prayer`): name and phone optional, the request, privacy and call-me options, the prayer line times.
8. Giving (`#give`): giving message, "Give online", MoMo and bank details with copy buttons, giving references.
9. Gallery (`#gallery`): a sideways strip of photos in circles, pills and wide frames, with links to Instagram and Facebook.
10. Contact and footer (`#contact`): closing line, phone, WhatsApp, email, address, navigation, social links, copyright, privacy notice.

## How the dynamic parts work
- **Hero circles:** each `.orb` holds a muted, looping `<video>` with a `poster` and the file in `data-src`. `main.js` sets the source only when the hero is on screen, never when the visitor prefers reduced motion or has Save-Data on (they see the posters, and the button offers "Play the videos"). The videos pause when scrolled away, and the button pauses both the videos and the drifting. Without JavaScript the posters show. The rings and labels sit in a separate layer that drifts in step with the circles, so all three rings stay visible where the videos overlap. To change a video, replace the file and its poster; set the focus point with `object-position` in `theme.css` (`.orb-worship video` and so on). Keep each clip short (10 to 20 seconds), muted and under about 2 MB.
- **Next service:** each weekly service has `data-service-time='{"day":0,"start":"07:00","end":"08:45","name":"First service"}'` (0 = Sunday). The hero line shows the service happening now or the next one, and that row is highlighted with a "Next" label.
- **Events:** each `<li data-event data-rule="…">` repeats every year by its rule: `fixed:12-31` (same date), `nth:2:0:12` (2nd Sunday of December; weekday 0 = Sunday, N = -1 for the last) or `easter:-2` (days from Easter Sunday). `main.js` works out each event's next date (an event that has started but not ended still counts), rewrites the date circle and the date line, sorts the list, marks the next event ("Next · In 9 days"), adds the WhatsApp button from `data-rsvp` and `data-cta`, and shows the first four with "See the rest of the year" for the others. Optional attributes: `data-days`, `data-when`, `data-venue`, `data-strand` (`worship`, `word` or `prayer`: the colour of the date circle). The dates written in the HTML are only the no-JavaScript fallback.
- **Ministries:** `[data-tabs]` becomes tabs (arrow keys, Home and End). Without JavaScript the tab list stays hidden and every ministry shows in turn.
- **Map:** `[data-map]` carries `data-lat` and `data-lng` (optional `data-zoom`, default 16). `main.js` turns them into an OpenStreetMap embed with a marker and points "Get directions" (Google Maps) and "View larger map" at the same spot.
- **Copy buttons:** `[data-copy]` copies the GPS code, MoMo merchant ID or account number and announces it in `[data-copy-status]`.
- **Strand colours:** `data-strand="worship|word|prayer"` on any element sets `--strand`, `--on-strand` and `--strand-text` for it (gold, green or red).
- Sermons and gallery photos are plain HTML: edit them directly.

## Before a church goes live
- [ ] Replace the church name, address, landmark directions, GPS code, phones, WhatsApp number (also in every `wa.me` link and `data-wa`), email, PO box and YouTube, Facebook, Instagram, TikTok and Spotify links.
- [ ] Replace the three hero videos and posters with the church's own footage (with the consent of anyone recognisable).
- [ ] Replace the story, mission, vision, beliefs and the pastor's welcome with the church's own words.
- [ ] Replace ministry leaders, meeting times and photos with real ones (with their consent).
- [ ] Set up the events once (add, remove or change events and their rules); dates then roll forward by themselves. Update the latest sermon each week.
- [ ] Replace the "Give online" link with the church's own payment page (for example Paystack or Hubtel), and the MoMo merchant ID, bank and account number.
- [ ] Connect the prayer request form (`action` + `data-endpoint="ajax"`) to an inbox that only the pastors and prayer team can read.
- [ ] Set `data-lat` and `data-lng` on the map to the church's own gate.
- [ ] Update the JSON-LD block in `<head>`.
- [ ] Review the privacy notice with the church's data protection lead (Act 843).

## Videos (Pexels License, placeholders)
| File | Pexels video |
|---|---|
| video/worship-choir.mp4 (+ worship-poster.jpg) | https://www.pexels.com/video/a-choir-singing-inside-the-church-7520500/ (cottonbro studio) |
| video/word-preaching.mp4 (+ word-poster.jpg) | https://www.pexels.com/video/a-pastor-woman-talking-while-standing-in-the-podium-8776112/ |
| video/prayer-hands.mp4 (+ prayer-poster.jpg) | https://www.pexels.com/video/video-of-man-praying-6200954/ |

## Photos (Pexels License, placeholders)
| File | Pexels |
|---|---|
| joy-worship.jpg | video still, https://www.pexels.com/video/7520121/ |
| intercessor.jpg | video still, https://www.pexels.com/video/8775880/ |
| pastor-yaw.jpg | https://www.pexels.com/photo/10855986/ |
| ministry-children.jpg | https://www.pexels.com/photo/20333030/ |
| ministry-youth.jpg | https://www.pexels.com/photo/7520766/ |
| ministry-women.jpg | https://www.pexels.com/photo/13742659/ |
| ministry-men.jpg | https://www.pexels.com/photo/7520768/ |
| ministry-choir.jpg | https://www.pexels.com/photo/7520735/ |
| gallery-rejoice.jpg | https://www.pexels.com/photo/7520744/ |
| gallery-dance.jpg | https://www.pexels.com/photo/7520738/ |
| gallery-pews.jpg | https://www.pexels.com/photo/7520773/ |
| gallery-light.jpg | https://www.pexels.com/photo/7520750/ |
| gallery-gather.jpg | https://www.pexels.com/photo/7520742/ |

## Typefaces
Unbounded (headings) and Figtree (text and labels), SIL Open Font License 1.1, self-hosted (latin and latin-ext subsets, so GH₵ renders).

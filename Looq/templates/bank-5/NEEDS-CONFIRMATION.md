# bank-5: values that need confirmation

Nothing below was invented. Each value is either kept as it was, or hidden until the bank gives the real one. Values are in `_build/bank.mjs` and `_build/content.mjs`. Change a value there, then run `node templates/bank-5/_build/gen.mjs`. Anything wrapped in `confirm()` is highlighted on the site when you add `?review=1` to the URL.

## Contact details (one source: `CONTACT` in `_build/bank.mjs`)

| Item | Value now | Why it needs checking |
|---|---|---|
| WhatsApp number | +233 50 822 2743 | Assumed to be the same as the hotline. The bank's current site (mkcbghana.com) shows no WhatsApp number. Every `wa.me` link uses it. |
| Hotline | +233 50 822 2743 | From the bank's previous site. The current site (mkcbghana.com) shows no phone number at all. |
| Head office line | +233 20 996 9302 | From the dormant accounts notice. |
| Branch phone numbers | As in the template before QA | Not shown on the current site. |
| Email | info@mkcbghana.com | Confirmed: it is on mkcbghana.com/contact. |

## Opening hours

The template shows **Monday to Friday 08:30 to 16:00, Saturday closed**, taken from the Ashale Botwe and Zenu opening notices. The bank's current site shows **Monday to Friday 08:00 to 17:00 and Saturday 09:00 to 13:00**. I kept the template's value because the brief says to keep existing values. Please confirm which is right. It is one setting: `BANK.hours`.

## App and USSD

- **App Store and Google Play links for U-Connect:** unknown. The current site has no store links. The badges are therefore **removed**; in their place, pages say "Register for U-Connect at any branch". They come back by themselves once `BANK.app.ios` and `BANK.app.android` hold real URLs.
- **USSD short code:** unknown; not shown.

## Promises that were made neutral

These were replaced with "We will contact you to complete your application." or similar wording, as the brief asked. If the bank does commit to response times, they can be written back in:

- "three minutes" (time to apply online)
- "within one working day" (call back after an application or enquiry)
- complaint times (acknowledgement within 24 hours, an answer within 10 working days) on the Complaints page
- the reply time on MD Direct (write to the Managing Director)
- "Quick decisions for existing customers" and "Quick payment" (funeral cover) in product benefits

## Rates, fees and the calculator

- Every rate and fee in `RATES` is empty. The site says "Call for today's rate". `RATES.effective` (the "rates from" date) is also empty.
- The calculators start at an **example rate of 30% a year**. It is labelled "Example interest rate a year (%)" and "For illustration only. This is not our rate". Every result says "Indicative estimate only. Rates are subject to approval." Please replace 30% with a realistic example, or confirm it. The field accepts 0–99%.

## Name change

- The site now uses **Manya Krobo Community Bank PLC** everywhere. "Formerly Manya Krobo Rural Bank" appears once on the About page and once in the home page description (which is also copied into the home page's share preview tags).
- **Archived news articles** were also renamed, for example "Manya Krobo Rural Bank Limited" became "Manya Krobo Community Bank" inside old AGM notices. If the bank prefers old articles to keep the name used at the time, say so.
- **Head office photo:** the signboard in the photo still reads "Manya Krobo Rural Bank". The photo is real and was not edited.
- **LinkedIn:** the bank's own LinkedIn address is spelled `manya-krobo-lommunity-bank-plc` ("lommunity"). That is the real address, so it was kept.
- **Facebook:** the page address still uses the old name (`manyakroboruralbankplc`). Kept as it is.
- **Report PDFs** are still linked from the old domain `manyakroboruralbank.com/downloads/`. They load today (checked), but should move to the new domain.

## Other facts marked `confirm()` before this QA (unchanged)

- Licence line in the footer: "Licensed by the Bank of Ghana as a rural and community bank. A member of the ARB Apex Bank network."
- "Facts checked on" date in the page header: 5 November 2026.
- Insurer name on the four insurance pages (empty).
- Sikatso account summary, benefits and answers.
- Christmas and Easter loan dates.
- GPS codes for each branch (empty).
- Exact dates of 14 news items (only the year is known for most) and the captions of 14 photo albums.
- The dividend wording on Investor relations is general ("declared at the AGM"); no amount is given.

## Website settings to change at launch

- **Site address:** `SITE_URL` in `_build/bank.mjs` is `https://templates.looqtemplates.workers.dev/bank-5/`. Canonical links, the sitemap, share images and JSON-LD use it. Change it to the bank's real domain at launch.
- **Custom 404 page on Cloudflare:** the template ships `404.html`, but the worker in `Looq/wrangler.jsonc` does not serve it yet. That needs `"not_found_handling": "404-page"` in the `assets` block. The file is outside bank-5, so I did not change it: please decide. Without it, unknown URLs get Cloudflare's plain 404.

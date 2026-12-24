// Folde: all content for the template lives here. Edit this file, then run
//   node templates/folde/_build/gen.mjs
// from the Looq folder to rewrite every page. Prices are in the base currency (USD);
// the currency selector converts them with RATES below (replace with your own local prices in the backend).

export const BRAND = {
  name: 'Folde',
  legal: 'Folde Studio Lda.',
  tagline: 'Everyday clothes in linen, cotton and wool',
  intro: 'We make a small collection of clothes in natural fabrics, cut in family-run workshops in northern Portugal and sent to you anywhere in the world.',
  email: 'hello@folde.co',
  press: 'press@folde.co',
  phone: '+351 21 123 4567',
  whatsapp: '+351 912 345 678',
  address: ['Rua da Boavista 84', '1200-066 Lisbon', 'Portugal'],
  studioHours: [['Tuesday to Friday', '11:00–19:00'], ['Saturday', '10:00–18:00'], ['Sunday and Monday', 'Closed']],
  serviceHours: 'Monday to Friday, 09:00–18:00 (Lisbon time, GMT/WET)',
  founded: 2016,
  social: { instagram: 'https://www.instagram.com/', pinterest: 'https://www.pinterest.com/', tiktok: 'https://www.tiktok.com/' },
  freeShipping: 150,
}

// Display currencies. rate = units per 1 USD. Round to whole units like most fashion shops do.
export const CURRENCIES = [
  { code: 'USD', label: 'United States (USD $)', locale: 'en-US', rate: 1 },
  { code: 'EUR', label: 'Europe (EUR €)', locale: 'de-DE', rate: 0.92 },
  { code: 'GBP', label: 'United Kingdom (GBP £)', locale: 'en-GB', rate: 0.79 },
  { code: 'CAD', label: 'Canada (CAD $)', locale: 'en-CA', rate: 1.37 },
  { code: 'AUD', label: 'Australia (AUD $)', locale: 'en-AU', rate: 1.52 },
  { code: 'JPY', label: 'Japan (JPY ¥)', locale: 'ja-JP', rate: 150 },
]

export const COUNTRIES = ['Australia', 'Austria', 'Belgium', 'Brazil', 'Canada', 'Denmark', 'Finland', 'France', 'Germany', 'Ghana', 'Hong Kong', 'India', 'Ireland', 'Italy', 'Japan', 'Kenya', 'Mexico', 'Netherlands', 'New Zealand', 'Nigeria', 'Norway', 'Portugal', 'Singapore', 'South Africa', 'South Korea', 'Spain', 'Sweden', 'Switzerland', 'United Arab Emirates', 'United Kingdom', 'United States']

export const SHIPPING = [
  { zone: 'Portugal and Spain', standard: '2–3 working days', express: '1 working day', cost: 6, expressCost: 14, countries: ['Portugal', 'Spain'] },
  { zone: 'Rest of Europe and the UK', standard: '3–5 working days', express: '1–2 working days', cost: 9, expressCost: 22, countries: ['Austria', 'Belgium', 'Denmark', 'Finland', 'France', 'Germany', 'Ireland', 'Italy', 'Netherlands', 'Norway', 'Sweden', 'Switzerland', 'United Kingdom'] },
  { zone: 'United States and Canada', standard: '4–7 working days', express: '2–3 working days', cost: 12, expressCost: 30, countries: ['United States', 'Canada'] },
  { zone: 'Australia, New Zealand and Asia', standard: '5–9 working days', express: '3–4 working days', cost: 15, expressCost: 35, countries: ['Australia', 'New Zealand', 'Japan', 'Singapore', 'South Korea', 'Hong Kong', 'India'] },
  { zone: 'Rest of the world', standard: '7–12 working days', express: '3–5 working days', cost: 18, expressCost: 40, countries: [] },
]

export const CATS = {
  women: { name: 'Women', title: 'Women’s clothing', intro: 'Dresses, shirts, trousers, knitwear and coats in linen, cotton and wool.', img: 'cat-women.jpg', pos: '50% 22%', alt: 'A woman in a long brown coat and wide trousers walking past a stone building' },
  men: { name: 'Men', title: 'Men’s clothing', intro: 'Shirts, tees, chinos, knitwear and outerwear, made to be worn every week for years.', img: 'cat-men.jpg', pos: '50% 25%', alt: 'A man in a cream knit and tan pleated trousers leaning on a grey wall' },
  accessories: { name: 'Accessories', title: 'Accessories', intro: 'Bags, scarves and hats in the same natural fabrics as our clothes.', img: 'cat-accessories.jpg', pos: '50% 45%', alt: 'A hand holding a chunky cream wool scarf against a dark background' },
}

const W = ['XS', 'S', 'M', 'L', 'XL']
const M = ['S', 'M', 'L', 'XL', 'XXL']
const ONE = ['One size']
const LINEN_CARE = ['Machine wash at 30°C with similar colours', 'Line dry; linen softens with every wash', 'Iron while still slightly damp, or wear it creased', 'Do not tumble dry']
const COTTON_CARE = ['Machine wash at 30°C, inside out', 'Reshape and dry flat or on a hanger', 'Warm iron if needed', 'Do not tumble dry']
const WOOL_CARE = ['Hand wash cold or use your machine’s wool cycle', 'Dry flat, away from direct heat', 'Air it between wears; wool rarely needs washing', 'Store folded with cedar to keep moths away']
const COAT_CARE = ['Dry clean only', 'Brush after wearing to lift dust', 'Hang on a wide, shaped hanger', 'Air outdoors to refresh between cleans']

// img2: a second photo; when missing the card shows a closer crop of the same photo on hover.
export const PRODUCTS = [
  { slug: 'tie-back-linen-dress', name: 'Tie-back linen dress', cat: 'women', type: 'Dresses', price: 168, colours: [['Natural', '#d9cfbd'], ['Sage', '#a3a98f'], ['Black', '#26241f']], sizes: W, soldOut: ['XS'], badge: 'Bestseller', img: 'p-tie-back-dress.jpg', pos: '50% 30%', alt: 'Back view of a woman in a natural linen midi dress tied in a bow at the waist, carrying a string bag of fruit',
    summary: 'A sleeveless midi dress in washed linen that ties at the back, so you set the waist yourself.', fabric: '100% European flax linen, 185 g/m², stone-washed', fit: 'Relaxed through the body. The model is 175 cm and wears size S.', details: ['Midi length, 118 cm from shoulder in size M', 'Wide back ties to shape the waist', 'Side-seam pockets', 'Coconut shell buttons at the back neck'], care: LINEN_CARE, rating: 4.8, reviews: 46 },
  { slug: 'linen-wrap-dress', name: 'Linen wrap dress', cat: 'women', type: 'Dresses', price: 175, colours: [['Saffron', '#e08a2c'], ['Natural', '#d9cfbd'], ['Navy', '#283447']], sizes: W, badge: 'New', img: 'p-wrap-dress.jpg', pos: '50% 35%', alt: 'A woman in a saffron-coloured linen wrap dress with elbow-length sleeves and a long tie belt',
    summary: 'A true wrap dress in mid-weight linen, with a deep V neck and a long belt that wraps twice.', fabric: '100% European flax linen, 200 g/m², garment-dyed', fit: 'Adjustable wrap. The model is 172 cm and wears size S.', details: ['Below-the-knee length', 'Inside tie keeps the wrap in place', 'Elbow-length sleeves', 'Garment-dyed, so each piece varies slightly'], care: LINEN_CARE, rating: 4.7, reviews: 18 },
  { slug: 'relaxed-linen-shirt', name: 'Relaxed linen shirt', cat: 'women', type: 'Shirts', price: 118, colours: [['White', '#f1efe9'], ['Sand', '#cdbb9b'], ['Blue stripe', '#8fa3bd']], sizes: W, badge: 'Bestseller', img: 'p-linen-shirt-w.jpg', pos: '50% 25%', alt: 'A woman in an oversized white linen shirt with rolled sleeves, standing against a sunlit grey wall',
    summary: 'An oversized shirt with a band collar and dropped shoulders. Wear it open over a swimsuit or tucked into trousers.', fabric: '100% European flax linen, 160 g/m², enzyme-washed', fit: 'Oversized. Size down for a closer fit. The model is 178 cm and wears size S.', details: ['Band collar', 'Dropped shoulders and long sleeves to roll', 'Curved hem, longer at the back', 'Mother-of-pearl buttons'], care: LINEN_CARE, rating: 4.9, reviews: 112 },
  { slug: 'linen-vest-top', name: 'Linen vest top', cat: 'women', type: 'Tops', price: 72, compareAt: 90, colours: [['Stone', '#9a958c'], ['Natural', '#d9cfbd'], ['Black', '#26241f']], sizes: W, soldOut: ['XL'], img: 'p-linen-top.jpg', pos: '50% 30%', alt: 'A woman in a stone-grey sleeveless linen top and matching linen trousers in a bright room',
    summary: 'A square-neck vest top in washed linen that pairs with our trousers and skirts.', fabric: '100% European flax linen, 160 g/m², stone-washed', fit: 'Straight fit that sits at the hip. The model is 170 cm and wears size XS.', details: ['Square neckline', 'Wide shoulder straps', 'Side slits at the hem', 'Reduced while this colour lasts'], care: LINEN_CARE, rating: 4.6, reviews: 27 },
  { slug: 'oversized-poplin-shirt', name: 'Oversized poplin shirt', cat: 'women', type: 'Shirts', price: 110, colours: [['Olive', '#6f7354'], ['White', '#f1efe9']], sizes: W, img: 'p-oversized-shirt.jpg', pos: '50% 25%', alt: 'A woman in an oversized olive poplin shirt and pale wide-leg trousers standing in a studio',
    summary: 'A crisp, roomy shirt in organic cotton poplin, cut long enough to wear as a light jacket.', fabric: '100% organic cotton poplin, 120 g/m²', fit: 'Very oversized. The model is 174 cm and wears size S.', details: ['Classic point collar', 'Single chest pocket', 'Deep back pleat', 'Corozo nut buttons'], care: COTTON_CARE, rating: 4.7, reviews: 34 },
  { slug: 'pleated-wide-leg-trouser', name: 'Pleated wide-leg trouser', cat: 'women', type: 'Trousers', price: 148, colours: [['Camel', '#b88a5e'], ['Ecru', '#e7dfcf'], ['Black', '#26241f']], sizes: W, badge: 'New', img: 'p-wide-trouser.jpg', pos: '50% 40%', alt: 'A woman in high-waisted camel wide-leg trousers, a beige top and a felt hat on a white background',
    summary: 'High-waisted trousers with two front pleats and a full, floor-skimming leg.', fabric: '54% linen, 46% organic cotton twill, 260 g/m²', fit: 'High rise, wide leg. Inside leg 81 cm in size S. The model is 176 cm and wears size S.', details: ['Two front pleats', 'Concealed hook-and-bar closure', 'Slanted side pockets, back welt pockets', 'Generous hem allowance to lengthen'], care: COTTON_CARE, rating: 4.8, reviews: 59 },
  { slug: 'fine-merino-crew', name: 'Fine merino crew', cat: 'women', type: 'Knitwear', price: 135, colours: [['Rust', '#9c5a34'], ['Oat', '#d6c8ad'], ['Charcoal', '#43413d']], sizes: W, img: 'p-merino-crew.jpg', pos: '50% 35%', alt: 'A woman in a rust-coloured knit jumper and a beanie, hands raised to her hat, against a white wall',
    summary: 'A light crew-neck jumper in extra-fine merino that layers under a coat or over a shirt.', fabric: '100% extra-fine merino wool, 17.5 micron, mulesing-free', fit: 'Relaxed, slightly cropped. The model is 168 cm and wears size S.', details: ['12-gauge knit', 'Ribbed neck, cuffs and hem', 'Fully fashioned seams', 'Knitted in Barcelos, Portugal'], care: WOOL_CARE, rating: 4.8, reviews: 73 },
  { slug: 'chunky-wool-jumper', name: 'Chunky wool jumper', cat: 'women', type: 'Knitwear', price: 185, colours: [['Oat', '#d6c8ad'], ['Undyed grey', '#8d8a83']], sizes: ['XS/S', 'M/L', 'XL'], img: 'p-chunky-jumper.jpg', pos: '50% 30%', alt: 'A woman in a chunky oat-coloured wool jumper and jeans holding balls of yarn in a white studio',
    summary: 'A thick, hand-finished jumper in undyed Portuguese wool. Warm enough to wear instead of a coat on mild days.', fabric: '100% Portuguese Merino wool, undyed or lightly dyed', fit: 'Oversized, two sizes in one. The model is 172 cm and wears XS/S.', details: ['5-gauge chunky knit', 'Dropped shoulders, wide sleeves', 'Hand-linked neck', 'Each one takes about four hours to finish'], care: WOOL_CARE, rating: 4.9, reviews: 41 },
  { slug: 'belted-wool-coat', name: 'Belted wool coat', cat: 'women', type: 'Outerwear', price: 395, colours: [['Camel', '#b88a5e'], ['Charcoal', '#43413d']], sizes: W, soldOut: ['XS', 'S'], badge: 'Low stock', img: 'p-belted-coat.jpg', pos: '50% 30%', alt: 'A woman in a long camel wool coat with a tie belt standing in a dark station corridor',
    summary: 'A long wrap coat in a dense wool and cashmere blend, with a belt, deep pockets and a full lining.', fabric: '90% recycled wool, 10% cashmere; lining 100% cupro', fit: 'Relaxed, to wear over knitwear. The model is 173 cm and wears size S.', details: ['Below-the-knee length', 'Notched lapels', 'Belt with loops and an inside tie', 'Two welt pockets and an inside phone pocket'], care: COAT_CARE, rating: 4.9, reviews: 22 },

  { slug: 'band-collar-linen-shirt', name: 'Band-collar linen shirt', cat: 'men', type: 'Shirts', price: 125, colours: [['White', '#f1efe9'], ['Sand', '#cdbb9b'], ['Navy', '#283447']], sizes: M, badge: 'Bestseller', img: 'p-band-collar-shirt.jpg', pos: '50% 25%', img2: 'p-band-collar-shirt-2.jpg', alt: 'A man in a white band-collar linen shirt with rolled sleeves, standing against a pale grey backdrop',
    summary: 'A half-placket linen shirt with a band collar. Cool in summer, layered under knitwear in winter.', fabric: '100% European flax linen, 170 g/m², enzyme-washed', fit: 'Regular fit. The model is 183 cm and wears size M.', details: ['Band collar, half placket', 'Single chest pocket', 'Side vents at the hem', 'Coconut shell buttons'], care: LINEN_CARE, rating: 4.8, reviews: 96 },
  { slug: 'canvas-chore-jacket', name: 'Canvas chore jacket', cat: 'men', type: 'Outerwear', price: 210, colours: [['Sand', '#b9a685'], ['Olive', '#5f6247'], ['Navy', '#283447']], sizes: M, badge: 'Bestseller', img: 'p-chore-jacket.jpg', pos: '50% 30%', alt: 'An older man in a sand-coloured cotton chore jacket over a white tee, standing among large plants',
    summary: 'A workwear jacket in heavy organic cotton canvas that softens and fades with you.', fabric: '100% organic cotton canvas, 12 oz', fit: 'Boxy. The model is 180 cm and wears size L.', details: ['Three patch pockets', 'Corozo buttons', 'Felled seams for strength', 'Unlined; wear over a tee or a knit'], care: COTTON_CARE, rating: 4.9, reviews: 138 },
  { slug: 'everyday-chino', name: 'Everyday chino', cat: 'men', type: 'Trousers', price: 128, colours: [['Khaki', '#9d987c'], ['Stone', '#cfc6b3'], ['Navy', '#283447']], sizes: ['28', '30', '32', '34', '36', '38'], img: 'p-chino.jpg', pos: '50% 50%', alt: 'Close view of a man in khaki tapered chinos and black leather shoes standing on a pale floor',
    summary: 'A tapered chino in organic cotton twill with a little stretch, for office days and weekends.', fabric: '98% organic cotton, 2% elastane twill, 280 g/m²', fit: 'Mid rise, tapered leg. Inside leg 81 cm. The model is 182 cm and wears size 32.', details: ['Zip fly, button waist', 'Slanted front pockets', 'Two back welt pockets', 'Unfinished hem on request'], care: COTTON_CARE, rating: 4.6, reviews: 64 },
  { slug: 'heavyweight-cotton-tee', name: 'Heavyweight cotton tee', cat: 'men', type: 'Tees', price: 48, colours: [['White', '#f1efe9'], ['Black', '#26241f'], ['Ecru', '#e7dfcf']], sizes: M, badge: 'Bestseller', img: 'p-tee.jpg', pos: '50% 25%', img2: 'p-tee-2.jpg', alt: 'A man in a plain white heavyweight cotton tee and black jeans standing against a white wall',
    summary: 'A thick, structured tee that keeps its shape wash after wash. Our most re-ordered piece.', fabric: '100% organic cotton jersey, 240 g/m²', fit: 'Boxy, slightly cropped. The model is 185 cm and wears size L.', details: ['Ribbed crew neck', 'Dropped shoulders', 'Side-seamed for a straight hang', 'Pre-shrunk'], care: COTTON_CARE, rating: 4.8, reviews: 214 },
  { slug: 'cable-knit-jumper', name: 'Cable-knit fisherman jumper', cat: 'men', type: 'Knitwear', price: 198, colours: [['Ecru', '#e7dfcf'], ['Navy', '#283447']], sizes: M, badge: 'New', img: 'p-cable-knit.jpg', pos: '50% 30%', alt: 'A bearded man in a cream cable-knit fisherman jumper looking at the camera on a warm-lit balcony',
    summary: 'A heavy cable knit in lanolin-rich wool, based on the jumpers fishermen wore on the Atlantic coast.', fabric: '100% Portuguese wool, lightly oiled', fit: 'Relaxed. The model is 181 cm and wears size M.', details: ['Traditional cable and moss stitch', 'Saddle shoulders', 'Ribbed crew neck', 'Naturally water-resistant'], care: WOOL_CARE, rating: 4.9, reviews: 31 },
  { slug: 'lambswool-crew', name: 'Lambswool crew', cat: 'men', type: 'Knitwear', price: 128, compareAt: 160, colours: [['Grey marl', '#8d8a83'], ['Bottle green', '#2f4a3a'], ['Navy', '#283447']], sizes: M, img: 'p-lambswool-crew.jpg', pos: '50% 30%', alt: 'A bearded man in a grey marl lambswool jumper and a black beanie in front of an old wooden door',
    summary: 'A soft, mid-weight crew neck in Scottish lambswool. Reduced while the grey marl lasts.', fabric: '100% lambswool', fit: 'Regular fit. The model is 184 cm and wears size M.', details: ['Saddle shoulders', 'Ribbed trims', 'Fully fashioned', 'Knitted in the Scottish Borders'], care: WOOL_CARE, rating: 4.7, reviews: 52 },
  { slug: 'wool-wrap-overcoat', name: 'Wool wrap overcoat', cat: 'men', type: 'Outerwear', price: 420, colours: [['Black', '#26241f'], ['Camel', '#b88a5e']], sizes: M, img: 'p-overcoat.jpg', pos: '50% 30%', alt: 'A man in a long black belted wool overcoat over a white shirt and tie, against a sand-coloured backdrop',
    summary: 'A long, belted overcoat in a heavy recycled wool, cut to go over a suit or a chunky knit.', fabric: '80% recycled wool, 20% polyamide; lining 100% cupro', fit: 'Relaxed, below the knee. The model is 186 cm and wears size M.', details: ['Wide lapels', 'Belt with loops', 'Two deep flap pockets', 'Inside zip pocket'], care: COAT_CARE, rating: 4.8, reviews: 19 },

  { slug: 'canvas-market-tote', name: 'Canvas market tote', cat: 'accessories', type: 'Bags', price: 45, colours: [['Natural', '#e2d7bf'], ['Black', '#26241f']], sizes: ONE, img: 'p-tote.jpg', pos: '50% 50%', alt: 'A hand holding a plain natural canvas tote bag against a dark green door',
    summary: 'A sturdy, unlined tote in heavy cotton canvas, big enough for a laptop or the weekly shop.', fabric: '100% organic cotton canvas, 14 oz', fit: '38 × 42 cm, 28 cm handles', details: ['Inside slip pocket', 'Reinforced handles', 'Folds flat', 'Made from our canvas offcuts'], care: COTTON_CARE, rating: 4.7, reviews: 88 },
  { slug: 'brushed-wool-scarf', name: 'Brushed wool scarf', cat: 'accessories', type: 'Scarves', price: 85, colours: [['Moss', '#6c7343'], ['Camel', '#b88a5e'], ['Charcoal', '#43413d']], sizes: ONE, badge: 'New', img: 'p-scarf.jpg', pos: '35% 40%', alt: 'A moss-green brushed wool scarf with fringed ends hanging on a hook beside a camel jacket',
    summary: 'A long, soft scarf in brushed lambswool with hand-twisted fringes.', fabric: '100% lambswool, brushed', fit: '200 × 35 cm, plus 8 cm fringes', details: ['Woven on a narrow loom', 'Hand-twisted fringes', 'Brushed on both sides', 'Arrives in a cotton bag'], care: WOOL_CARE, rating: 4.9, reviews: 26 },
  { slug: 'woven-straw-hat', name: 'Woven straw hat', cat: 'accessories', type: 'Hats', price: 70, colours: [['Natural', '#d8c39a']], sizes: ['S/M', 'L/XL'], img: 'p-straw-hat.jpg', pos: '50% 50%', alt: 'A natural woven straw hat with a wide brim and a black band lying on grass with dandelions',
    summary: 'A wide-brimmed hat hand-woven from wheat straw, with an inside band that adjusts to fit.', fabric: 'Wheat straw, cotton grosgrain band', fit: 'S/M fits 55–57 cm, L/XL fits 58–60 cm', details: ['9 cm brim', 'Adjustable inside band', 'Hand-woven', 'Packs into our tote without losing its shape'], care: ['Spot clean with a damp cloth', 'Keep out of the rain', 'Store crown-down or on a hook'], rating: 4.6, reviews: 15 },
]

export const productBy = (slug) => PRODUCTS.find((p) => p.slug === slug)

// Review samples shown on product pages (replace with your shop's real reviews).
export const REVIEWS = [
  { name: 'Hannah K.', where: 'Copenhagen, Denmark', stars: 5, title: 'Better after every wash', text: 'I bought it last spring and have worn it most weeks since. It has softened a lot and still looks new.', size: 'Bought S, usually wear S' },
  { name: 'Marcus T.', where: 'Toronto, Canada', stars: 5, title: 'Worth the price', text: 'The fabric is noticeably heavier than high-street versions. Shipping to Canada took five days and duties were already included.', size: 'Bought M, usually wear M' },
  { name: 'Aiko S.', where: 'Osaka, Japan', stars: 4, title: 'Lovely, runs a little big', text: 'Beautiful colour and very well finished. I sized down after reading the fit note and it fits well.', size: 'Bought XS, usually wear S' },
  { name: 'Olivia R.', where: 'Melbourne, Australia', stars: 5, title: 'Easy exchange', text: 'My first size was too long. The exchange was free and the new one arrived within a week.', size: 'Bought M, exchanged for S' },
]

export const HOME_REVIEWS = [
  { name: 'Sofia M.', where: 'Madrid, Spain', text: 'The linen shirt I bought three summers ago is still the thing I reach for first. Soft, cool and it has never lost a button.', item: 'Relaxed linen shirt' },
  { name: 'James O.', where: 'London, UK', text: 'Ordered on Monday, wearing it on Thursday. The chore jacket is properly heavy and fits exactly as the size guide said.', item: 'Canvas chore jacket' },
  { name: 'Priya N.', where: 'Singapore', text: 'I sent a jumper back for repair after a moth got to it. It came back mended for free with a handwritten note.', item: 'Fine merino crew' },
  { name: 'Daniel W.', where: 'Seattle, USA', text: 'No surprise duties, clear tracking, plastic-free parcel. The tee is the best I have owned.', item: 'Heavyweight cotton tee' },
]

export const MAKERS = [
  { name: 'Adwoa Mensah', role: 'Head of design', img: 'maker-1.jpg', where: 'Lisbon studio', note: 'Draws every piece first in calico, then wears the sample for a month before it goes into production.', alt: 'Adwoa Mensah in a blue blazer with a tape measure around her neck and scissors in hand' },
  { name: 'Lúcia Ferreira', role: 'Pattern cutter', img: 'maker-2.jpg', where: 'Lisbon studio', note: 'Grades each pattern across sizes XS to XXL and checks the fit on three bodies, not one.', alt: 'Lúcia Ferreira smiling, holding a tape measure in front of a dress form' },
  { name: 'Rosa Teixeira', role: 'Workshop lead', img: 'maker-3.jpg', where: 'Guimarães workshop', note: 'Runs the family workshop that sews our linen. Her team of twelve has worked with us since 2016.', alt: 'Rosa Teixeira resting her arms on an overlocker sewing machine' },
  { name: 'Graça Lopes', role: 'Repairs and finishing', img: 'maker-4.jpg', where: 'Lisbon studio', note: 'Mends everything that comes back to us, from a lost button to a moth-eaten elbow.', alt: 'Graça Lopes working at a sewing table with a tape measure around her neck' },
]

export const POSTS = [
  { slug: 'how-to-wash-wool', title: 'How to wash wool without shrinking it', cat: 'Care guide', date: '2026-11-18', mins: 5, img: 'journal-knit.jpg', alt: 'Close view of a soft cream knitted sleeve', excerpt: 'Most wool never needs a machine. Here is how to air, spot-clean and, when you must, hand wash your knitwear.',
    body: [
      ['p', 'Wool cleans itself better than any other fibre. The scales on each hair push dirt outwards, and lanolin resists stains and smells. Most of the time, airing a jumper overnight by an open window is all it needs.'],
      ['h2', 'Air it first'],
      ['p', 'Hang knitwear over a chair back or a wide hanger after you wear it. A few hours of fresh air removes most smells. Brush off lint and dust with a clothes brush, working downwards.'],
      ['h2', 'Spot-clean small marks'],
      ['p', 'Dab a mark with cold water and a drop of wool wash, then blot it with a clean towel. Rubbing felts the fibres, so press rather than scrub.'],
      ['h2', 'Hand wash, when you must'],
      ['ul', ['Fill a basin with cool water (under 30°C) and a capful of wool wash.', 'Turn the jumper inside out, submerge it and leave it for ten minutes.', 'Rinse in water of the same temperature; sudden changes cause shrinking.', 'Press the water out, roll it in a towel, then dry it flat in its own shape.']],
      ['h2', 'Store it well'],
      ['p', 'Fold knitwear rather than hanging it, and keep it with cedar blocks or lavender. Moths prefer dirty, unworn wool, so clean pieces before you put them away for summer.'],
      ['p', 'If something does go wrong, send it to us. Our repairs service mends Folde knitwear for free for the first two years.'],
    ] },
  { slug: 'why-we-choose-linen', title: 'Why we make so much of our collection in linen', cat: 'Materials', date: '2026-10-02', mins: 6, img: 'journal-line.jpg', alt: 'Washing hanging on a line between yellow buildings in the sun', excerpt: 'Linen uses less water than cotton, gets softer with age and lasts for decades. Here is what to know before you buy it.',
    body: [
      ['p', 'Linen is spun from the stalk of the flax plant. Flax grows well in the cool, damp coastal regions of France, Belgium and the Netherlands, where it is mostly watered by rain.'],
      ['h2', 'It gets better with wear'],
      ['p', 'New linen can feel crisp. Each wash breaks the fibres down slightly, so a linen shirt is at its softest after a year or two. That is why we stone-wash or enzyme-wash most of our linen before it reaches you.'],
      ['h2', 'Creases are part of it'],
      ['p', 'Linen has little elasticity, so it creases. Iron it while damp if you want it smooth, or let it relax into soft folds. We design our linen pieces to look good either way.'],
      ['h2', 'How to choose the right weight'],
      ['ul', ['150–170 g/m²: light shirts and tops for hot weather', '180–200 g/m²: dresses and trousers that hold their shape', '250 g/m² and over: jackets and workwear']],
      ['p', 'You will find the weight of every fabric on its product page, along with how it was finished.'],
    ] },
  { slug: 'inside-the-guimaraes-workshop', title: 'Inside the workshop that sews our linen', cat: 'Behind the seams', date: '2026-08-21', mins: 7, img: 'journal-rail.jpg', alt: 'A rail of neutral-coloured shirts and jackets against a white wall', excerpt: 'Rosa Teixeira’s family has run a sewing workshop in Guimarães for three generations. We spent a week with her team.',
    body: [
      ['p', 'Guimarães, in the north of Portugal, has made textiles for centuries. Rosa Teixeira’s grandmother opened her workshop there in 1968 with four sewing machines.'],
      ['h2', 'Small batches, every month'],
      ['p', 'Rosa’s team of twelve sews our linen in runs of 80 to 200 pieces. Small batches mean we rarely overproduce, and we can change a pattern quickly when customers tell us a sleeve is too long.'],
      ['h2', 'Paid fairly, by the hour'],
      ['p', 'Everyone in the workshop is paid by the hour, not by the piece, and above the regional textile wage. We visit four times a year and publish the workshop’s address on every product page.'],
      ['h2', 'What happens to the offcuts'],
      ['p', 'Linen offcuts become pocket bags, facings and our canvas market tote. The smallest scraps go to a local mill that spins them into recycled yarn.'],
    ] },
  { slug: 'a-capsule-wardrobe-for-travel', title: 'Ten pieces for two weeks away', cat: 'Style notes', date: '2026-06-09', mins: 4, img: 'journal-ironing.jpg', alt: 'A woman ironing a white shirt on a wooden table', excerpt: 'How our team packs a carry-on for a fortnight, in any climate, with ten pieces that all work together.',
    body: [
      ['p', 'Our rule for travel is simple: every top should work with every bottom, and nothing should need ironing to look right.'],
      ['h2', 'The list'],
      ['ul', ['Two linen shirts, one white and one coloured', 'Two heavyweight tees', 'One fine merino crew for evenings and flights', 'Wide-leg trousers and chinos', 'A linen dress that works with trainers or sandals', 'The canvas chore jacket', 'A brushed wool scarf, which doubles as a blanket on planes']],
      ['h2', 'Why it works'],
      ['p', 'Linen and merino both dry overnight in a hotel room and resist smells, so you can rewear them more often than cotton or synthetics.'],
    ] },
]

export const FAQS = {
  'Orders and delivery': [
    ['Do you ship to my country?', 'We ship to more than 60 countries. Choose your country at checkout to see the delivery options and costs for your address. If your country is not listed, email us and we will see what we can do.'],
    ['How much is shipping?', `Standard delivery is free on orders over $${BRAND.freeShipping} (or the same amount in your currency). Below that it costs from $6 to $18 depending on where you are. Express delivery is available everywhere.`],
    ['Will I pay customs duties?', 'For the EU, the UK, the United States, Canada and Australia, duties and import taxes are included in our prices, so there is nothing more to pay on delivery. Elsewhere, your local customs may charge duties when the parcel arrives.'],
    ['When will my order ship?', 'Orders placed before 13:00 Lisbon time on a working day leave our warehouse the same day. You get a tracking link by email as soon as it ships.'],
  ],
  'Returns and exchanges': [
    ['What is your returns policy?', 'You can return unworn items with their tags within 30 days of delivery for a full refund. Returns are free from the EU, the UK and the United States.'],
    ['How do I exchange a size?', 'Start a return in your account or with your order number, and choose “Exchange”. We send the new size as soon as your return is scanned by the courier, not when it reaches us.'],
    ['When will I get my refund?', 'We refund to your original payment method within 5 working days of receiving your return. Your bank may take a few more days to show it.'],
  ],
  'Products and care': [
    ['How do I find my size?', 'Each product page has a size guide with body measurements in centimetres and inches, plus a fit note saying how the piece is cut and what size the model wears.'],
    ['Where are your clothes made?', 'Everything is cut and sewn in family-run workshops in Guimarães and Barcelos, in northern Portugal. Our linen is spun and woven in Portugal from European flax.'],
    ['Do you repair clothes?', 'Yes. We repair Folde clothes for free for the first two years, and at cost after that. Send us an email with a photo and we will arrange it.'],
  ],
}

export const ANNOUNCEMENTS = [
  `Free worldwide shipping on orders over $${BRAND.freeShipping}`,
  'Duties included for the EU, UK, US, Canada and Australia',
  'Free returns within 30 days',
]

export const VALUES = [
  { t: 'Natural fibres', d: 'Linen, organic cotton and wool. No polyester in our fabrics, except a little stretch in our chinos.', ic: 'leaf' },
  { t: 'Made in Portugal', d: 'Cut and sewn in two family workshops we visit four times a year.', ic: 'pin' },
  { t: 'Free repairs', d: 'We mend Folde clothes for free for two years, then at cost.', ic: 'needle' },
  { t: 'Plastic-free parcels', d: 'Recycled card boxes, paper tape and cotton bags you can reuse.', ic: 'box' },
]

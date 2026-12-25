# Fiverr pack — AbacheDev

Two gigs, in English and French, ready to paste.

| File | What it is |
| --- | --- |
| `gig-1-multilingual-website.md` | Gig 1: Arabic, French and English websites (EN + FR) |
| `gig-2-online-store.md` | Gig 2: online stores (EN + FR) |
| `portfolio.md` | Title, industry and description for each portfolio project (EN) |
| `portfolio/` | Portfolio images, up to 3 per project, 2560×1538 |
| `images/` | 3 images per gig and per language, 2560×1538 (Fiverr's recommended 1280×769 shape, at double size) |

To refresh the site captures: `node tools/fiverr/capture.mjs`. To rebuild the images: `node tools/fiverr/build.mjs`.

Portfolio images: run `node tools/fiverr/portfolio-capture.mjs`, then `node tools/fiverr/portfolio-build.mjs`. The captures are not kept in git.

## Publishing order
1. Complete your seller profile: photo, short bio, languages (Arabic, French, English).
2. Publish gig 1 in English, with image 1 as the cover.
3. Publish gig 2 in English.
4. Use the French text for French-speaking buyers. Check Fiverr's rules on duplicate gigs before publishing it as a separate gig.

## Check before publishing
- **Limits:** description (1,200 characters), 5 tags and 3 images come from Fiverr's help center. Title (80), tag length (20), FAQ (70 / 300) and package text (100) come from third-party guides: the gig form has the final word.
- **Prices:** Fiverr only accepts multiples of $5, so $300 / $500 / $800 instead of the $299 / $499 / $799 on abachedev.com.
- **Commission:** 20% is assumed, not confirmed. At 20%, that leaves about $240 / $400 / $640, before withdrawal fees.
- **Languages per package:** Starter 1, Business 2, E-commerce 3 (confirmed). Same as the price cards on abachedev.com.
- **Automatic currency:** included from Business up, as on abachedev.com. It changes the prices displayed, not necessarily the currency charged.
- **Contact details:** no WhatsApp, email or web address in the text or images. Keep it that way.
- **Portfolio:** describe a site as client work only if it was. Get the owner's agreement before showing it.
- **Payment:** the 50% / 50% terms on abachedev.com do not apply on Fiverr; payment goes through Fiverr.

## First reply to a buyer
**EN** — Hi, thanks for your message! To recommend the right package, could you tell me: 1) what your business does, 2) which languages you need, 3) roughly how many pages or products, 4) a website you like? I'll reply with a clear plan and delivery date.

**FR** — Bonjour, merci pour votre message ! Pour vous conseiller la bonne formule, pouvez-vous me dire : 1) votre activité, 2) les langues souhaitées, 3) le nombre approximatif de pages ou de produits, 4) un site que vous aimez ? Je vous réponds avec un plan clair et une date de livraison.

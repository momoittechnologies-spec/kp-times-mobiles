# KP Times & Mobiles
Premium showroom website by MOMO IT TECHNOLOGIES. Client-supplied blue-and-gold logo updated with the requested tagline, glossy multi-page responsive static site. No framework, dependencies, API keys or build step.

## Preview locally
From this folder:
```bash
python scripts/preview.py
```
Open http://127.0.0.1:8000. The preview supports the same extensionless page URLs as Cloudflare Pages.

## Pages and features
- Home: five-slide brand-led hero carousel (iPhone, OPPO/vivo, Redmi/Xiaomi/Motorola, authorized watch brands and Casio Vintage), scrolling manufacturer logo marquee with pause and reduced-motion support, product collection overview, service, offers, Google profile and directions.
- Explore: searchable and filterable category catalogue, mobile accessories and gift items, and illustrated manufacturer-logo brand enquiries.
- Watches: dedicated authorized-brand section, realistic watch display illustration, Casio Vintage starting-price feature and brand-specific enquiries.
- Mobile repair: repair enquiry flow, process and FAQs.
- Offers & EMI: current deals, a dedicated old-mobile exchange promotion and enquiry process, a smartphone finance section, provider-specific enquiries, and clear eligibility/terms notices. No fictitious prices or loan terms.
- Contact: exact address, official Google Maps embed with independently verified pin, opening hours, click-to-call, directions, and previewable WhatsApp message builder with optional preferred finance provider for EMI enquiries and old mobile model, condition and desired new phone for exchange enquiries.
- All pages include a wide, five-column (desktop) photographic footer with finance-provider tiles, showroom address, opening hours, contact actions, privacy and agency credit.
- Privacy & website information, custom 404 page, local business structured data, robots.txt, favicon and response security headers.
- Keyboard accessible mobile navigation with Escape and outside-click dismissal, active page states, direct accessories/gifts and exchange shortcuts, showroom hours on contact and footer, native FAQ accordions and reduced-motion support. The full-bleed homepage carousel begins directly below the navigation, advances every six seconds, has keyboard-focus-only previous/next, slide buttons and play/pause controls, keyboard arrows and touch swipes; rotation pauses on hover, focus, background tab and off-screen and is off by default with reduced motion. Four premium product hero images and the phone/watch footer artwork are generated illustrations, not official model photography. Watch imagery includes the new illustrative watch hero and the representative Casio manufacturer image.
- Self-hosted Manrope variable typeface (Latin and Latin Extended) under the SIL Open Font License; fallback fonts cover additional scripts. See public/assets/fonts/OFL.txt.

## Brand artwork
Manufacturer marks used for product identification, not an assertion of authorized dealer status. All trademarks remain the property of their respective owners. Six locally hosted SVG assets are sourced from these Wikimedia Commons files (see each source for attribution and usage information):
- [OPPO 2019 logo](https://commons.wikimedia.org/wiki/File:OPPO_LOGO_2019.svg)
- [vivo logo](https://commons.wikimedia.org/wiki/File:Vivo_(China)_logo.svg)
- [REDMI logo](https://commons.wikimedia.org/wiki/File:REDMI_logo.svg)
- [Xiaomi horizontal logo](https://commons.wikimedia.org/wiki/File:Xiaomi_logo_horizontal_(2021-).svg)
- [Motorola logo](https://commons.wikimedia.org/wiki/File:Motorola_new_logo.svg)
- [CASIO logo](https://commons.wikimedia.org/wiki/File:Casio_logo.svg)

## Watches and local offers
The project owner confirmed authorized dealer status for Titan, Fastrack, SONATA, Ajanta, POZE and vyb, plus Casio Vintage watches starting at ₹1,199. The starting price is a local in-store offer for selected models, not represented as the price of the photographed model. Confirm stock, price, current dealer arrangements and trademark/artwork permissions with the client before final sign-off. The Casio brand is not listed as an authorized dealer relationship.

Locally hosted official watch-brand artwork:
- [Titan logo](https://www.titan.co.in/on/demandware.static/Sites-Titan-Site/-/default/dw75eb75d2/images/header/titan-logo.svg)
- [Fastrack logo](https://www.fastrack.in/on/demandware.static/-/Library-Sites-FastrackSharedLibrary/default/dwe800d23b/images/FASTRACK-Logo-Black.png)
- [SONATA logo](https://www.sonatawatches.in/on/demandware.static/-/Library-Sites-SonataSharedLibrary/default/dw03b590d6/images/sonataLogo.svg)
- [Ajanta logo](https://ajantawatchcompany.com/cdn/shop/files/Untitled-design-5_png.webp?v=1762372569&width=400)
- POZE by Sonata and vyb by Fastrack are displayed using their names in text, not recreated logo artwork.
- [Casio A158WA-1 representative product image](https://www.casio.com/content/dam/casio/product-info/locales/hk/zh-hk/timepiece/product/watch/A/A1/A15/A158WA-1/assets/A158WA-1_06.jpg.transform/main-visual-sp/image.jpg) sourced from the [manufacturer product page](https://www.casio.com/hk/watches/casio/product.A158WA-1/); image resized and encoded for the web. Model-specific price and availability are not claimed.
- Watch hero is a generated editorial illustration; it is not actual inventory.

## Mobile accessories, gift items and exchanges
The project owner confirmed that mobile accessories, gift items and old-mobile exchange offers are available in store. Category imagery is generated and illustrative, not a stock list. Accessory types and gifting occasions are enquiry prompts rather than confirmed SKUs. Gift items have an independent catalogue filter, search terms and enquiry category. Exchange details are prepared in the visitor’s browser and reviewed before sending. No guaranteed exchange value, model eligibility, discount, online valuation or automatic acceptance is advertised; the showroom confirms assessment and current offer terms.

## Mobile finance
The project owner confirmed in-store financing options for iPhones and Android smartphones via Bajaj Finance, HDB Financial Services, TVS Credit, Poonawalla Fincorp and other available providers. No interest rates, down payments, fees, approval times, guarantees or specific offers are advertised. The site is an informational catalogue and enquiry service, not a loan application or lender. Confirm current provider arrangements, marks, eligibility, terms, and customer disclosures with the showroom and each provider before final client sign-off.

Locally hosted finance-provider logo artwork:
- Bajaj Finance: [official Bajaj Finance artwork](https://www.bajajfinserv.in/finserv-digital-annual-report-fy26/assets/images/bajaj-finance.png), [current brand identity](https://www.bajajfinserv.in/finserv-digital-annual-report-fy26/our-refreshed-brand-identity.html)
- HDB Financial Services: [HDB website logo](https://www.hdbfs.com/sites/default/files/images/logo_2021.svg)
- TVS Credit: [TVS Credit website logo](https://www.tvscredit.com/wp-content/uploads/2025/03/tvs_credit_logo.svg)
- Poonawalla Fincorp: [Poonawalla website logo](https://poonawallafincorp.com/documents/d/poonawalla-fincorp/logo)

All marks belong to their owners and are presented for provider identification; their use does not imply an exclusive partnership or endorsement.

## Cloudflare Pages configuration
Repository: https://github.com/momoittechnologies-spec/kp-times-mobiles
Production branch: main. Framework preset: None. Build command: blank. Build output directory: public. Root directory: repository root. No environment variables.
Connect the existing repository in Cloudflare Pages; the site is static and has no server dependencies. The current canonical domain is https://kp-times-mobiles.pages.dev. All seven indexable routes have canonical, Open Graph and sitemap URLs. If a custom domain replaces it, update these URLs, structured-data IDs and URLs, robots.txt, sitemap.xml and JSON-LD CSP hashes together, and redirect the old domain.

## Launch review
- New tagline: "Your Time - Our Priority". The logo was edited to replace its old "SINCE 2002" line with the new tagline while preserving the blue-and-gold identity. The previously provided founding year remains in business structured data as historical context, not a tagline.
- Verify store hours, phone, WhatsApp registration, social links, Google rating, repair terms, exact offer terms and legal/privacy requirements with the client before final public launch.
- Hero, category and repair visuals are generated illustrations, not actual inventory or photographs of the showroom. Casio Vintage uses a representative manufacturer product image, not an assertion of that model being available at the starting price. Replace with client-approved photos when available.
- Add actual products, pricing and availability only when supplied. No backend, checkout, payment processing, order tracking, live stock, analytics, or admin dashboard; the site is a catalogue and enquiry website.
- Enquiry text remains in the browser until the visitor opens WhatsApp and chooses to send it. If the store number is not registered with WhatsApp, callers can use the telephone link.
- No sensitive data should be included in enquiries.
- Confirm the MOMO IT TECHNOLOGIES credit and the final client domain.

## Verification
```bash
python tests/site_checks.py
node --test tests/interactions.test.cjs
node --check public/app.js
```
The included tests validate static references, metadata and application interactions. Complete a live browser visual and accessibility review plus a real device / WhatsApp test before production launch.

## Local SEO, answer engines and AI search (Proddatur)
- SEO: unique page titles and descriptions, one persistent H1 per page, clean internal links, crawlable sitemap, self-referencing canonicals, breadcrumbs, social previews, image descriptions and responsive WebP variants.
- Business entity: ElectronicsStore and WebSite markup on home/contact, consistent contact details, opening hours, exact Maps listing, services/catalog linked by ID, BreadcrumbList where applicable. No fabricated aggregate ratings, stock or price data.
- Answer-engine and generative-search readiness: direct, visible answers to common local shopping questions, exact NAP, store hours, authorized watch brands, repair, exchange and financing conditions. Public crawler access including OAI-SearchBot. No ranking, citation or rich-result guarantees.
- Owner checklist: verify the production property in Google Search Console and Bing Webmaster Tools; submit /sitemap.xml and request indexing of essential pages. Update the Google Business Profile's website to the production domain, check its primary/secondary categories, hours, holiday hours and address, and reconcile any inconsistent directory listings. Publish genuine client-approved showroom/product photography, maintain current availability and promotions, respond to genuine customer feedback, and review indexing, Core Web Vitals and Proddatur search queries monthly.
- The current map pin and opening hours are based on the matching public Google listing. Confirm with the client and correct any stale details. The site is not a live inventory or finance application.

## Optional real-browser regression
In another terminal while the preview is running:
```bash
npm install --no-save playwright
npx playwright install chromium
node tests/responsive.browser.cjs
```
The script checks 320–1920px, seven pages, layout overflow, imagery, navigation, carousel, product anchor and exchange flows. Use BASE_URL to test production; this is an optional development-only dependency and is not deployed.

## December showroom refresh
- Edge-to-edge home carousel flush under the sticky navigation. No utility strip or bulky carousel control bar; five compact progress segments and a pause button remain available, with previous/next revealed on keyboard focus. The slideshow respects reduced motion, action hover, touch swipes and keyboard input. Manual selection restarts the countdown unless explicitly paused.
- The stable, visible Proddatur H1 remains immediately below the carousel/trust strip. All seven canonicals and sitemap remain unchanged.
- Header and footer use the transparent blue-and-gold approved logo treatment, transparent favicon and touch icon. Modernized one-line wordmark and subtitle.
- Responsive dark photographic footer, dedicated product and support links, full address, contact and financing partner tiles, agency credit linked to https://www.momoittechnologies.com.
- Contact page uses the official Google Maps Share > Embed a map source for K.p times & mobiles. The exact listing pin is 14.7494777, 78.547441; geo coordinates are also in the store JSON-LD. CSP permits only the Google Maps frame origin; the privacy page explains the external map.

The story-style hero progress rail uses a six-second timer with remaining-time pause/resume; a stationary pointer over the imagery does not stop the campaign. The tagline is centered beneath the one-line brand name on desktop and mobile.

### Mobile navigation and contact dock

The mobile/tablet menu uses a fully opaque navy panel with icon-labelled tiles, a dimmed dismissible backdrop, the current page highlighted in gold, and internal scrolling for short screens. While open, the page behind is inert and scroll-locked. Escape, tapping the backdrop, choosing a link, or changing to desktop navigation closes the menu. The floating mobile contact dock has consistent vector icons, large hit targets, a prominent green WhatsApp action, responsive short-screen layout, and safe-area-aware bottom spacing. All original phone, WhatsApp and verified Google Maps destinations remain unchanged.

### Showroom experience v3
The shared final design-system stylesheet gives the eight pages a brighter porcelain canvas and consistent navy/gold editorial treatment. Home retains the full-bleed, five-slide campaign, with a clickable four-item benefit strip, an editorial category gallery, adjacent exchange and finance journeys and compact native FAQ accordions. Inner pages have purpose-built introductions with existing illustrative photography or the verified location information. The catalogue has larger cards, meaningful search/filter reset feedback, a focused single-result layout and a compact three-card related-offers section. Repair issue shortcuts only prefill allowlisted editable questions on the enquiry form; they do not send messages. Contact includes a map jump, direct showroom actions, clear form controls and message character count. All brand artwork, pricing qualifications, SEO/JSON-LD, directions and approved mobile menu/dock remain in place.

### Watch editorial and shopping guides (25 December 2026)
- Expanded the dedicated watches page with premium collection information, an eight-brand international luxury watch editorial, a practical watch movement, fit, warranty and care guide, and local watch-shopping FAQs.
- International Rolex, Omega, Cartier, TAG Heuer, Longines, Breitling, Patek Philippe and Audemars Piguet entries are explicitly informational, not inventory or authorized dealer claims. Brand reference links point to manufacturer or parent-company information; no external logo/product photography was added. Titan Edge and Raga are collection examples, with no claim of specific model availability.
- Homepage and catalogue have contextual internal links to the watch guides and useful shopping advice. Content is present in static HTML, with updated watch-page metadata, JSON-LD section references, CSP hash and sitemap dates. Existing showroom brands, offer qualifiers, canonical routes and enquiry workflows are unchanged.

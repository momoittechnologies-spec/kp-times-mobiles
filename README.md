# KP Times & Mobiles
Premium showroom website by MOMO IT TECHNOLOGIES. Client-supplied blue-and-gold logo, multi-page responsive static site. No framework, dependencies, API keys or build step.

## Preview locally
From this folder:
```bash
python -m http.server 8000 --directory public
```
Open http://localhost:8000. Use a local server for the most representative preview.

## Pages and features
- Home: branded hero, product collection overview, service, offers, Google profile and directions.
- Explore: searchable and filterable category catalogue and brand enquiries.
- Mobile repair: repair enquiry flow, process and FAQs.
- Offers: current deal, exchange and EMI enquiries without fictitious prices.
- Contact: address, opening hours, click-to-call, directions, and previewable WhatsApp message builder.
- Privacy & website information, custom 404 page, local business structured data, robots.txt, favicon and response security headers.
- Keyboard accessible mobile navigation, native FAQ accordions and reduced-motion support.

## Cloudflare Pages configuration
Repository: https://github.com/momoittechnologies-spec/kp-times-mobiles
Production branch: main. Framework preset: None. Build command: blank. Build output directory: public. Root directory: repository root. No environment variables.
Connect the existing repository in Cloudflare Pages; the site is static and has no server dependencies. After the final domain is confirmed, add absolute canonical / Open Graph URLs and sitemap.xml with that domain.

## Launch review
- Approved logo supplied by the project owner contains "SINCE 2002"; the founding year is taken from that logo.
- Verify store hours, phone, WhatsApp registration, social links, Google rating, repair terms, exact offer terms and legal/privacy requirements with the client before final public launch.
- Product and service photographs are generated illustrations, not actual inventory or photographs of the showroom; replace with client-approved photos when available.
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

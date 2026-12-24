# KP Times & Mobiles
Premium showroom website by MOMO IT TECHNOLOGIES. Client-supplied blue-and-gold logo, glossy multi-page responsive static site. No framework, dependencies, API keys or build step.

## Preview locally
From this folder:
```bash
python -m http.server 8000 --directory public
```
Open http://localhost:8000. Use a local server for the most representative preview.

## Pages and features
- Home: branded hero, scrolling manufacturer logo marquee with pause and reduced-motion support, product collection overview, service, offers, Google profile and directions.
- Explore: searchable and filterable category catalogue and illustrated manufacturer-logo brand enquiries.
- Mobile repair: repair enquiry flow, process and FAQs.
- Offers & EMI: current deal and exchange enquiries, a dedicated smartphone finance section, provider-specific enquiries, and clear eligibility/terms notices. No fictitious prices or loan terms.
- Contact: address, opening hours, click-to-call, directions, and previewable WhatsApp message builder with optional preferred finance provider for EMI enquiries.
- All pages include a refreshed footer with finance-provider tiles, showroom address, opening hours, contact actions, privacy and agency credit.
- Privacy & website information, custom 404 page, local business structured data, robots.txt, favicon and response security headers.
- Keyboard accessible mobile navigation, native FAQ accordions and reduced-motion support.

## Brand artwork
Manufacturer marks used for product identification, not an assertion of authorized dealer status. All trademarks remain the property of their respective owners. Six locally hosted SVG assets are sourced from these Wikimedia Commons files (see each source for attribution and usage information):
- [OPPO 2019 logo](https://commons.wikimedia.org/wiki/File:OPPO_LOGO_2019.svg)
- [vivo logo](https://commons.wikimedia.org/wiki/File:Vivo_(China)_logo.svg)
- [REDMI logo](https://commons.wikimedia.org/wiki/File:REDMI_logo.svg)
- [Xiaomi horizontal logo](https://commons.wikimedia.org/wiki/File:Xiaomi_logo_horizontal_(2021-).svg)
- [Motorola logo](https://commons.wikimedia.org/wiki/File:Motorola_new_logo.svg)
- [CASIO logo](https://commons.wikimedia.org/wiki/File:Casio_logo.svg)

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

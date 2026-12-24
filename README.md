# KP Times & Mobiles
Client concept website by MOMO IT TECHNOLOGIES. Static HTML, CSS and JavaScript; no dependencies or build step.

## Local preview
From the project folder run:
```bash
python -m http.server 8000 --directory public
```
Open http://localhost:8000. Alternatively open public/index.html directly.

## GitHub
Suggested repository: momo it technologies account / kp-times-mobiles. Create an empty repository first, then:
```bash
git init
git add .
git commit -m "Initial KP Times & Mobiles website"
git branch -M main
git remote add origin https://github.com/momoittechnologies-spec/kp-times-mobiles.git
git push -u origin main
```
Do not publish the project until client approval.

## Cloudflare Pages
Connect the GitHub repository. Production branch: main. Framework preset: None. Build command: blank (no build needed). Build output directory: public. Root directory: repository root. No environment variables needed. Cloudflare's official static HTML docs: https://developers.cloudflare.com/pages/framework-guides/deploy-anything/

## Client approval checklist
- Confirm address, phone, opening hours, Instagram URL and WhatsApp availability.
- Approve provisional wordmark, typography and visual identity; replace with client logo when supplied.
- Replace illustrative AI images with client approved product and showroom photographs as appropriate.
- Reconfirm Google rating, specify any offer and exchange terms, and approve repair language.
- Confirm footer agency credit, privacy/contact requirements and domain before public launch.
- Add verified product models, prices, inventory and stock only with client data.
- No checkout, inventory backend, analytics, message delivery server or admin panel is implemented. The enquiry form prepares a message for the visitor to send through WhatsApp if the number supports it.

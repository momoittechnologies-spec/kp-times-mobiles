"""Validate static pages, local links, forms, images and deployment config."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote, parse_qs
import re, json, hashlib, base64
import xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]/"public"
class Site(HTMLParser):
    def __init__(self,path):
        super().__init__(); self.path=path; self.ids=set(); self.refs=[]; self.labels=[]; self.options=set(); self.enquiry=[]; self.h1=0
        self.feed(path.read_text(encoding="utf-8"))
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:
            assert a['id'] not in self.ids,(self.path,a['id']); self.ids.add(a['id'])
        if tag=='h1': self.h1+=1
        if tag in ('a','link') and 'href' in a: self.refs.append(a['href'])
        if tag in ('script','img') and 'src' in a: self.refs.append(a['src'])
        if tag=='label' and 'for' in a: self.labels.append(a['for'])
        if tag=='img':
            assert 'alt' in a,(self.path,a)
            if 'srcset' in a:
                self.refs.extend(entry.strip().split()[0] for entry in a['srcset'].split(','))
        if tag=='a' and a.get('target')=='_blank': assert 'noopener' in a.get('rel',''),(self.path,a)
    def error(self,message): raise ValueError(message)
pages={p.name:Site(p) for p in ROOT.glob("*.html")}
assert set(pages)=={"index.html","collection.html","watches.html","services.html","offers.html","contact.html","privacy.html","404.html"}
for name,page in pages.items():
    assert page.h1==1,(name,page.h1)
    assert set(page.labels)<=page.ids,(name,page.labels)
    for ref in page.refs:
        u=urlsplit(ref)
        if u.scheme or u.netloc: continue
        target=unquote(u.path.lstrip('/')) or ('index.html' if u.path=='/' else name)
        if not (ROOT/target).is_file() and (ROOT/(target+'.html')).is_file(): target += '.html'
        assert (ROOT/target).is_file(),(name,ref)
        if u.fragment and target in pages: assert u.fragment in pages[target].ids,(name,ref)
        if u.query and target=='contact.html':
            interest=parse_qs(u.query).get('interest',[''])[0]
            assert f'<option>{interest}</option>' in (ROOT/target).read_text(),(name,ref)
            if 'provider' in parse_qs(u.query):
                provider=parse_qs(u.query)['provider'][0]
                assert interest=='EMI' and f'<option>{provider}</option>' in (ROOT/target).read_text(),(name,ref)
    assert 'assets/logo-transparent.webp' in page.path.read_text(),name
    assert page.path.read_text().count('<strong>KP TIMES <span>&amp; MOBILES</span></strong>')==2,name
    assert 'gloss.css' in page.path.read_text() and 'finance.css' in page.path.read_text() and 'market.css' in page.path.read_text(),name
    assert page.path.read_text().count('<small>Your Time - Our Priority</small>')==2,name
    assert 'since 2002' not in page.path.read_text().lower(),name
    nav=re.search(r'<nav id="navigation".*?</nav>',page.path.read_text(),re.S).group(0)
    assert nav.count('class="nav-icon"')==8 and nav.count('class="nav-label"')==8,name
    assert '<div class="nav-scrim" aria-hidden="true" hidden></div>' in page.path.read_text(),name
    assert page.path.read_text().count('class="dock-icon"')==3,name
    assert 'aria-label="Contact the showroom"' in page.path.read_text(),name
    for navpage in ('index.html','collection.html','watches.html','services.html','offers.html','contact.html'):
        assert re.search(r'href="/?'+re.escape('' if navpage=='index.html' else navpage[:-5])+r'"',nav),(name,navpage)
    if name not in ('404.html','privacy.html'):
        assert nav.count('aria-current="page"')==1 and re.search(r'href="/?'+re.escape('' if name=='index.html' else name[:-5])+r'" aria-current="page"',nav),name
    assert 'footer-finance' in page.path.read_text() and 'MOBILE FINANCING' in page.path.read_text(),name
    assert all(f'assets/finance/{logo}' in page.path.read_text() for logo in ('bajaj.png','hdb.svg','tvs.svg','poonawalla.svg')),name
css=(ROOT/'styles.css').read_text()+(ROOT/'gloss.css').read_text()+(ROOT/'finance.css').read_text()+(ROOT/'market.css').read_text()+(ROOT/'experience.css').read_text()+(ROOT/'showroom.css').read_text()+(ROOT/'design-system.css').read_text()
for asset in re.findall(r'url\(["\']?([^)"\']+)',css): assert (ROOT/asset).is_file(),asset
assert css.count('{')==css.count('}')
for asset in (ROOT/'assets').rglob('*.webp'):
    b=asset.read_bytes()
    assert b[:4]==b'RIFF' and b[8:12]==b'WEBP',asset
index=(ROOT/'index.html').read_text()
logos={'oppo','vivo','redmi','xiaomi','motorola','casio'}
assert {p.stem for p in (ROOT/'assets'/'brands').glob('*.svg')}==logos
for logo in logos:
    logo_path=f'assets/brands/{logo}.svg'
    assert index.count(logo_path)==(3 if logo=='casio' else 2),logo
    assert (ROOT/'collection.html').read_text().count(logo_path)==1,logo
assert {p.name for p in (ROOT/'assets'/'finance').iterdir()}=={'bajaj.png','hdb.svg','tvs.svg','poonawalla.svg'}
assert (ROOT/'assets'/'finance'/'bajaj.png').read_bytes().startswith(b'\x89PNG\r\n\x1a\n')
assert 'home-finance' in pages['index.html'].ids and 'finance' in pages['offers.html'].ids
assert 'finance-provider' in pages['contact.html'].ids
for asset in (ROOT/'assets').rglob('*.svg'):
    logo=asset.name
    svg=ET.parse(asset).getroot()
    assert svg.tag=='{http://www.w3.org/2000/svg}svg'
    for el in svg.iter():
        assert el.tag.split('}')[-1].lower() not in {'script','foreignobject','image','iframe'},logo
        for key,val in el.attrib.items():
            assert not key.split('}')[-1].lower().startswith('on'),logo
            assert key.split('}')[-1]!='href' or val.startswith('#'),logo
assert 'marquee-group" aria-hidden="true"' in index and 'marquee-toggle' in index
ld=re.search(r'<script type="application/ld\+json">(.*?)</script>',index,re.S).group(1)
business=next(node for node in json.loads(ld)['@graph'] if node['@type']=='ElectronicsStore')
assert business['foundingDate']=='2002' and business['slogan']=='Your Time - Our Priority'
assert business['address']['addressLocality']=='Proddatur'
assert business['telephone']=='+919849835925' and 'aggregateRating' not in business
watch_page=pages['watches.html'].path.read_text()
assert {'authorized','casio-vintage'}<=pages['watches.html'].ids
assert '₹1,199' in watch_page and '₹1,199' in index and 'not necessarily priced at ₹1,199' in watch_page
for brand in ('Titan','Fastrack','SONATA','Ajanta','POZE','vyb'):
    assert f'brand={brand}#enquiry' in watch_page,brand
    assert f'brand={brand}#enquiry' in index,brand
    assert brand.lower() in re.search(r'data-category="watch" data-search="([^"]+)"',pages['collection.html'].path.read_text()).group(1),brand
for font in ('manrope-latin.woff2','manrope-latin-ext.woff2'):
    assert (ROOT/'assets'/'fonts'/font).read_bytes()[:4]==b'wOF2',font
assert (ROOT/'assets'/'fonts'/'OFL.txt').is_file()
assert (ROOT/'assets'/'watches'/'hero-showcase.webp').is_file()
assert (ROOT/'assets'/'watches'/'casio-vintage.webp').is_file()
digest=base64.b64encode(hashlib.sha256(ld.encode()).digest()).decode()
assert f"'sha256-{digest}'" in (ROOT/'_headers').read_text()
assert "Build output directory: public" in (ROOT.parent/'README.md').read_text()
assert {'home-exchange','gift-items'} <= pages['index.html'].ids
assert {'mobile-accessories','gift-items','catalog'} <= pages['collection.html'].ids
assert 'exchange' in pages['offers.html'].ids
assert {'exchange-fields','exchange-condition','exchange-new','model-label'} <= pages['contact.html'].ids
assert 'data-filter="gift"' in pages['collection.html'].path.read_text()
assert '5 categories' in pages['collection.html'].path.read_text()
assert 'interest=Gift%20items#enquiry' in index
for name,page in pages.items():
    assert '/collection#gift-items' in page.path.read_text(),name
    assert '/collection#mobile-accessories' in page.path.read_text(),name
    assert '/offers#exchange' in page.path.read_text(),name
for asset in ('gifts.webp','exchange.webp'):
    assert (ROOT/'assets'/'retail'/asset).is_file()
assert {'home-slider','slide-stage','slide-prev','slide-next','slide-play','slide-count','slide-status','slider-controls'} <= pages['index.html'].ids
assert index.count('data-slide role="group"')==5
assert index.count('data-slide-to=')==5
assert index.count('aria-roledescription="carousel"')==1
assert 'fetchpriority="high"' in index
assert re.search(r'id="slide-iphone"[^>]*aria-hidden="false"',index)
for index_name in ('iphone','oppo-vivo','redmi-motorola'):
    assert (ROOT/'assets'/'slider'/(index_name+'-showcase.webp')).is_file()
    assert f'assets/slider/{index_name}-showcase.webp' in index
assert 'assets/watches/hero-showcase.webp' in index and 'assets/watches/casio-vintage.webp' in index
for name,page in pages.items():
    assert 'class="topbar"' not in page.path.read_text(),name
    assert 'href="/assets/favicon.png"' in page.path.read_text(),name
    assert 'href="/assets/apple-touch-icon.png"' in page.path.read_text(),name
    assert 'href="https://www.momoittechnologies.com"' in page.path.read_text(),name
    assert 'showroom.css' in page.path.read_text() and '/design-system.css?v=' in page.path.read_text(),name
    assert 'Shop &amp; explore' in page.path.read_text() and 'Offers &amp; support' in page.path.read_text(),name
    nav=re.search(r'<nav id="navigation".*?</nav>',page.path.read_text(),re.S).group(0)
    assert '/collection#mobile-accessories' in nav and '/offers#exchange' in nav,name
print(f"PASS: {len(pages)} pages, headings, unique IDs, local links, enquiry categories, form labels, asset references, WebP signatures, brand and finance-provider assets, modern fonts, tagline, authorized watch brands, Casio pricing, navigation, gift and accessory collections, exchange enquiries, five carousel images and controls, transparent brand identity, redesigned footer, map pin, navigation and security header hashes.")

base="https://kp-times-mobiles.pages.dev"
canonical_urls=set()
headers=(ROOT/'_headers').read_text()
for name,page in pages.items():
    html=page.path.read_text()
    assert '/experience.css' in html and 'lang="en-IN"' in html
    assert '/app.js?v=' in html and 'class="quick-direction"' in html
    assert 'class="agency-credit"' in html
    if name=='404.html':
        assert 'name="robots" content="noindex' in html
        continue
    expected=base+('/' if name=='index.html' else '/'+name[:-5])
    assert f'rel="canonical" href="{expected}"' in html,(name,expected)
    assert f'property="og:url" content="{expected}"' in html
    assert re.search(r'property="og:image" content="https://',html)
    canonical_urls.add(expected)
    data=re.search(r'<script type="application/ld\+json">(.*?)</script>',html,re.S)[1]
    assert json.loads(data)['@graph']
    digest=base64.b64encode(hashlib.sha256(data.encode()).digest()).decode()
    assert f"'sha256-{digest}'" in headers,name
    assert 'ChIJsVT5e0R5tDsRx9iQMNymnuo' in html
    assert '/assets/fonts/manrope-latin.woff2' in html
    assert page.h1==1
assert set(node.text for node in ET.parse(ROOT/'sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc'))==canonical_urls
assert f'Sitemap: {base}/sitemap.xml' in (ROOT/'robots.txt').read_text()
assert 'User-agent: OAI-SearchBot' in (ROOT/'robots.txt').read_text()
assert re.search(r'<main id="main" tabindex="-1">\s*<section class="hero home-slider"',index)
assert 'class="store-intro' not in index and 'class="slider-bottom"' not in index
assert index.index('id="home-slider"') < index.index('<h1 class="home-page-heading">')
assert business['geo']=={'@type':'GeoCoordinates','latitude':14.7494777,'longitude':78.547441}
contact=(ROOT/'contact.html').read_text()
assert 'id="store-map"' in contact and 'https://www.google.com/maps/embed?pb=' in contact
assert '0x3bb479447bf954b1%3A0xea9ea6dc3090d8c7' in contact
assert 'frame-src https://www.google.com;' in headers
assert 'class="slider-controls" id="slider-controls" hidden' in index
assert '/assets/footer-showcase.webp' in css or 'assets/footer-showcase.webp' in css
for fname in ('favicon.png','apple-touch-icon.png'):
    icon=(ROOT/'assets'/fname).read_bytes()
    assert icon[:8]==b'\x89PNG\r\n\x1a\n' and icon[25] in (4,6),fname
# WebP VP8X alpha flag (bit 4) indicates transparent logo.
logo=(ROOT/'assets'/'logo-transparent.webp').read_bytes()
assert logo[12:16]==b'VP8X' and logo[20]&16

assert max(len(line) for line in headers.splitlines())<2000
print(f"PASS: {len(canonical_urls)} canonical URLs, XML sitemap, crawler rules, JSON-LD and CSP hashes, root-relative assets, responsive image variants and stable homepage heading.")

assert 'class="category-grid retail-category-grid home-bento"' in index
assert index.count('class="trust-item"')==4
assert 'class="faq-list home-questions"' in index
assert {'browse','catalog-clear'} <= pages['collection.html'].ids
assert 'data-visible-count="5"' in pages['collection.html'].path.read_text()
assert pages['services.html'].path.read_text().count('class="issue-card"')==4
assert 'message-count' in pages['contact.html'].ids
for name in ('collection.html','services.html','offers.html','contact.html','privacy.html','404.html'):
    assert 'page-lead' in pages[name].path.read_text()
print("PASS: editorial homepage and page leads, catalogue clear control, repair intent shortcuts, responsive design system and enquiry message counter.")

# Watch editorial is deliberately separate from the verified showroom catalogue.
assert {'premium-collections','luxury-watch-brands','watch-buying-guide','watch-faq'} <= pages['watches.html'].ids
luxury=re.search(r'<section class="section luxury-watch-section".*?</section>',watch_page,re.S).group(0)
assert luxury.count('class="luxury-brand-card"') == 8
for brand in ('Rolex','Omega','Cartier','TAG Heuer','Longines','Breitling','Patek Philippe','Audemars Piguet'):
    assert f'<h3>{brand}</h3>' in luxury,brand
assert 'not advertised as in-stock products or authorized dealerships' in luxury
assert 'brand=' not in luxury and 'interest=' not in luxury
assert luxury.count('class="luxury-source"') == 9
assert {'watch-guide','shopping-guide'} <= pages['index.html'].ids
for name in ('index.html','collection.html','watches.html'):
    assert '/watch-guide.css?v=' in pages[name].path.read_text()
for name in ('index.html','collection.html'):
    assert 'href="/watches#luxury-watch-brands"' in pages[name].path.read_text()
    assert 'href="/watches#authorized"' in pages[name].path.read_text()
for heading in ('Quartz','Automatic','Manual-winding mechanical'):
    assert f'<dt>{heading}</dt>' in watch_page
assert 'International brand guide' in luxury
print('PASS: premium style advice, eight clearly separated luxury brand references, movement guide, shopping FAQs and contextual internal links.')

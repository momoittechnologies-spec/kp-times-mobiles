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
        if tag=='img': assert 'alt' in a,(self.path,a)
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
        target=unquote(u.path.lstrip('/')) or name
        assert (ROOT/target).is_file(),(name,ref)
        if u.fragment and target in pages: assert u.fragment in pages[target].ids,(name,ref)
        if u.query and target=='contact.html':
            interest=parse_qs(u.query).get('interest',[''])[0]
            assert f'<option>{interest}</option>' in (ROOT/target).read_text(),(name,ref)
            if 'provider' in parse_qs(u.query):
                provider=parse_qs(u.query)['provider'][0]
                assert interest=='EMI' and f'<option>{provider}</option>' in (ROOT/target).read_text(),(name,ref)
    assert 'assets/logo.webp' in page.path.read_text(),name
    assert page.path.read_text().count('<strong>KP TIMES <span>&amp; MOBILES</span></strong>')==2,name
    assert 'gloss.css' in page.path.read_text() and 'finance.css' in page.path.read_text() and 'market.css' in page.path.read_text(),name
    assert page.path.read_text().count('<small>Your Time - Our Priority</small>')==2,name
    assert 'since 2002' not in page.path.read_text().lower(),name
    nav=re.search(r'<nav id="navigation".*?</nav>',page.path.read_text(),re.S).group(0)
    for navpage in ('index.html','collection.html','watches.html','services.html','offers.html','contact.html'):
        assert re.search(r'href="/?'+re.escape(navpage)+r'"',nav),(name,navpage)
    if name not in ('404.html','privacy.html'):
        assert nav.count('aria-current="page"')==1 and re.search(r'href="/?'+re.escape(name)+r'" aria-current="page"',nav),name
    assert 'footer-finance' in page.path.read_text() and 'MOBILE FINANCING' in page.path.read_text(),name
    assert all(f'assets/finance/{logo}' in page.path.read_text() for logo in ('bajaj.png','hdb.svg','tvs.svg','poonawalla.svg')),name
css=(ROOT/'styles.css').read_text()+(ROOT/'gloss.css').read_text()+(ROOT/'finance.css').read_text()+(ROOT/'market.css').read_text()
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
assert json.loads(ld)['foundingDate']=='2002' and json.loads(ld)['slogan']=='Your Time - Our Priority'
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
assert (ROOT/'assets'/'watches'/'hero.webp').is_file()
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
    assert 'collection.html#gift-items' in page.path.read_text(),name
    assert 'collection.html#mobile-accessories' in page.path.read_text(),name
    assert 'offers.html#exchange' in page.path.read_text(),name
for asset in ('gifts.webp','exchange.webp'):
    assert (ROOT/'assets'/'retail'/asset).is_file()
assert {'home-slider','slide-stage','slide-prev','slide-next','slide-play','slide-count','slide-status','slider-controls'} <= pages['index.html'].ids
assert index.count('data-slide role="group"')==5
assert index.count('data-slide-to=')==5
assert index.count('aria-roledescription="carousel"')==1
assert 'fetchpriority="high"' in index
assert re.search(r'id="slide-iphone"[^>]*aria-hidden="false"',index)
for index_name in ('iphone','oppo-vivo','redmi-motorola'):
    assert (ROOT/'assets'/'slider'/(index_name+'.webp')).is_file()
    assert f'assets/slider/{index_name}.webp' in index
assert 'assets/watches/hero.webp' in index and 'assets/watches/casio-vintage.webp' in index
for name,page in pages.items():
    assert 'topbar-hours' in page.path.read_text(),name
    nav=re.search(r'<nav id="navigation".*?</nav>',page.path.read_text(),re.S).group(0)
    assert 'collection.html#mobile-accessories' in nav and 'offers.html#exchange' in nav,name
print(f"PASS: {len(pages)} pages, headings, unique IDs, local links, enquiry categories, form labels, asset references, WebP signatures, brand and finance-provider assets, modern fonts, tagline, authorized watch brands, Casio pricing, navigation, gift and accessory collections, exchange enquiries, five carousel images and controls, enhanced navigation and security header hash.")

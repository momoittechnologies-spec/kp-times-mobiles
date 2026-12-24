"""Validate static pages, local links, forms, images and deployment config."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote, parse_qs
import re, json, hashlib, base64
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
assert set(pages)=={"index.html","collection.html","services.html","offers.html","contact.html","privacy.html","404.html"}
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
    assert 'assets/logo.webp' in page.path.read_text(),name
css=(ROOT/'styles.css').read_text()
for asset in re.findall(r'url\(["\']?([^)"\']+)',css): assert (ROOT/asset).is_file(),asset
assert css.count('{')==css.count('}')
for asset in (ROOT/'assets').glob('*.webp'):
    b=asset.read_bytes()
    assert b[:4]==b'RIFF' and b[8:12]==b'WEBP',asset
index=(ROOT/'index.html').read_text()
ld=re.search(r'<script type="application/ld\+json">(.*?)</script>',index,re.S).group(1)
assert json.loads(ld)['foundingDate']=='2002'
digest=base64.b64encode(hashlib.sha256(ld.encode()).digest()).decode()
assert f"'sha256-{digest}'" in (ROOT/'_headers').read_text()
assert "Build output directory: public" in (ROOT.parent/'README.md').read_text()
print(f"PASS: {len(pages)} pages, headings, unique IDs, local links, enquiry categories, form labels, asset references, WebP signatures and security header hash.")

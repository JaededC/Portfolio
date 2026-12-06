#!/usr/bin/env python3
"""Offline local-file, fragment, alt-text and semantic audit. No network requests."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse,unquote
import json
ROOT=Path(__file__).resolve().parents[1]
class Page(HTMLParser):
    def __init__(self,path):
        super().__init__();self.ids=[];self.links=[];self.h1=0;self.bad_images=0
        self.feed(path.read_text(encoding='utf-8'))
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.append(a['id'])
        if tag=='h1':self.h1+=1
        if tag=='img' and not a.get('alt'):self.bad_images+=1
        for key in ('href','src'):
            if key in a:self.links.append(a[key])
issues=[];counts=[]
for directory in [ROOT,ROOT/'public-candidate']:
    for path in directory.glob('*.html'):
        page=Page(path);rel=str(path.relative_to(ROOT))
        if page.h1!=1:issues.append([rel,'h1 count',page.h1])
        if page.bad_images:issues.append([rel,'missing alt',page.bad_images])
        if len(page.ids)!=len(set(page.ids)):issues.append([rel,'duplicate id'])
        for url in page.links:
            parts=urlparse(url)
            if parts.scheme or url.startswith('//'):continue
            target=path.parent/unquote(parts.path) if parts.path else path
            if not target.exists():issues.append([rel,'missing file',url])
            elif parts.fragment and target.suffix=='.html' and parts.fragment not in Page(target).ids:
                issues.append([rel,'missing fragment',url])
        counts.append({'page':rel,'local_and_external_references':len(page.links)})
result={'pages':counts,'issues':issues}
(ROOT/'verification').mkdir(exist_ok=True)
(ROOT/'verification/link-results.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result,indent=2));raise SystemExit(bool(issues))

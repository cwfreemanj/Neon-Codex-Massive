#!/usr/bin/env python3
"""Rebuild inline expansion scripts and keep the two distributable HTML files identical.
Run from any directory with Python 3; no dependencies. Music paths differ by depth.
"""
from pathlib import Path
import json,re
ROOT=Path(__file__).resolve().parents[1]
p=ROOT/'nca_server/client/hub_showcase.html'
s=p.read_text(encoding='utf-8')
blocks=[('ncm-catalog','window.NCM_CATALOG='+json.dumps(json.loads((ROOT/'nca_server/lib/catalog.json').read_text()),separators=(',',':'))+';'),('ncm-towers-engine',(ROOT/'nca_server/lib/towers-engine.js').read_text())]
for name in ['progress-fixes','cash-shop','sky-enemies','ncm-towers']:
 blocks.append(('ncm-'+name,(ROOT/'nca_server/client/extensions'/f'{name}.js').read_text()))
anchor='<script>\n/* ============ MAIN · boot, mode switching, render loop ============ */'
for key,code in blocks:
 tag=f'<script id="{key}">\n'+code+'\n</script>\n'
 pattern=r'<script id="'+re.escape(key)+r'">[\s\S]*?</script>\n?'
 s=re.sub(pattern,'',s)
 assert anchor in s,'MAIN boot marker missing'
 s=s.replace(anchor,tag+anchor,1)
p.write_text(s,encoding='utf-8')
front=s.replace('music:"../../music/"','music:"music/"',1)
(ROOT/'index.html').write_text(front,encoding='utf-8')
# Generate the backend catalog too, ensuring prices stay identical.
(ROOT/'wix/backend/ncm-catalog.js').write_text('// Backend-owned prices; generated from nca_server/lib/catalog.json.\nexport const CATALOG = '+json.dumps(json.loads((ROOT/'nca_server/lib/catalog.json').read_text()),indent=2)+';\n')
print('Updated both HTML clients and the Wix catalog.')

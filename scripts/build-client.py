#!/usr/bin/env python3
"""Rebuild expansion scripts while preserving the production deployment settings.

index.html owns NCA_CONFIG. The development client supplies game code, not the
production server address. Run from any directory with Python 3; no dependencies.
"""
from pathlib import Path
import json,re
ROOT=Path(__file__).resolve().parents[1]
p=ROOT/'nca_server/client/hub_showcase.html'
front_path=ROOT/'index.html'
config_re=re.compile(r'<script id="nca-config">[\s\S]*?</script>')
if not front_path.exists():
 raise SystemExit('Production index.html is missing; refusing to build without its deployment configuration.')
match=config_re.search(front_path.read_text(encoding='utf-8'))
if not match:
 raise SystemExit('Production NCA_CONFIG is missing; refusing to replace the configured release.')
production_config=match.group(0)
server=re.search(r'\bserver\s*:\s*([\'"])(.*?)\1',production_config,re.S)
if not server or not server.group(2).strip():
 raise SystemExit('Production server is blank; restore its Railway address in index.html before rebuilding.')
def with_music(config,path):
 pattern=r'\bmusic\s*:\s*([\'"])(.*?)\1'
 if re.search(pattern,config):
  return re.sub(pattern,lambda m:'music:'+json.dumps(path),config,count=1)
 return re.sub(r'(window\.NCA_CONFIG\s*=\s*\{)',lambda m:m.group(1)+'music:'+json.dumps(path)+',',config,count=1)
s=p.read_text(encoding='utf-8')
if not config_re.search(s):
 raise SystemExit('Client NCA_CONFIG marker is missing; refusing to write either client.')
s=config_re.sub(lambda m:with_music(production_config,'../../music/'),s,count=1)
blocks=[('ncm-catalog','window.NCM_CATALOG='+json.dumps(json.loads((ROOT/'nca_server/lib/catalog.json').read_text()),separators=(',',':'))+';'),('ncm-towers-engine',(ROOT/'nca_server/lib/towers-engine.js').read_text())]
blocks.append(('ncm-story-enemies','window.NCM_STORY_ENEMIES='+json.dumps(json.loads((ROOT/'nca_server/lib/story-enemies.json').read_text()),separators=(',',':'))+';'))
for name in ['book3','adventures','lore','book4','agents','controls','kit-state','progress-fixes','cash-shop','sky-enemies','champion-combat','ncm-towers','build-safety']:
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
front_path.write_text(front,encoding='utf-8')
# Generate the backend catalog too, ensuring prices stay identical.
(ROOT/'wix/backend/ncm-catalog.js').write_text('// Backend-owned prices; generated from nca_server/lib/catalog.json.\nexport const CATALOG = '+json.dumps(json.loads((ROOT/'nca_server/lib/catalog.json').read_text()),indent=2)+';\n')
print('Updated both HTML clients and the Wix catalog; preserved production server '+server.group(2))

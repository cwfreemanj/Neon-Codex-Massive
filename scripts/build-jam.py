#!/usr/bin/env python3
"""Build the OpenGame jam edition of Neon Codex Massive.

Reads the live index.html (never modified) and writes jam/index.html, a copy with:
  * no real-money purchases: cash shop, Wix checkout, coupon box and every $ price removed;
    champions (Lucia and Luxio included) unlock with stars earned in play, and the
    Corinthian alternate designs unlock together with their champion;
  * guest multiplayer: the shared hub joins under an auto-generated name, password optional;
  * the Corinthian sales splash no longer pops up on entry.
Every edit must match exactly the expected number of times, so a changed live build fails loudly.
Run: python3 scripts/build-jam.py
"""
from pathlib import Path
import json, re, shutil

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'index.html'
OUT = ROOT / 'jam'
JAM = "(window.NCA_CONFIG||{}).edition==='jam'"

s = SRC.read_text(encoding='utf-8')
original = s


def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, f'expected {count} match(es), found {n}: {old[:90]!r}'
    s = s.replace(old, new)


def rex(pattern, new, count=1, flags=re.S):
    global s
    s2, n = re.subn(pattern, lambda m: new, s, flags=flags)
    assert n == count, f'expected {count} regex match(es), found {n}: {pattern[:90]!r}'
    s = s2


# 1 · deployment config: no Wix site, no star packs, jam edition flag
rex(r'wixOrigins:\[[^\]]*\],packs:null\}', 'wixOrigins:[],packs:[],edition:"jam"}')
rex(r'\n\s*shopUrl : \(optional\)[^\n]*\n\s*wixOrigins : \(optional\)[^\n]*\n\s*packs   : \(optional\)[^\n]*-->',
    '\n     edition : "jam" = OpenGame jam build (no purchases, guest multiplayer) -->')

# 2 · core WIX bridge: no packs, never available
rex(r"packs:CFG\.packs\|\|\[\s*\{sku:'stars_100'.*?Best value'\}\]", 'packs:[]')
rep('O.available=()=>O.test||O.embedded||!!CFG.shopUrl;', 'O.available=()=>false;')

# 3 · catalog: champions only, no prices
cat = json.loads((ROOT / 'nca_server/lib/catalog.json').read_text())
cat = {k: {kk: vv for kk, vv in v.items() if kk not in ('price', 'currency')}
       for k, v in cat.items() if v.get('kind') == 'champion'}
rex(r'window\.NCM_CATALOG=\{.*?\};\n</script>',
    'window.NCM_CATALOG=' + json.dumps(cat, separators=(',', ':')) + ';\n</script>')

# 4 · cash-shop extension -> star shop (champion unlocks with earned stars only)
rep("WIX.buy=function(sku,cb){\n",
    "WIX.buy=function(sku,cb){\n return cb&&cb({ok:false,error:'Champions unlock with stars you earn in play.'});\n")
rex(r"O\.render=function\(msg,b\)\{.*?\n(?=O\.refresh=\(\)=>)",
    """O.render=function(msg,b){b=b||document.querySelector('#shpp .nb');if(!b)return;if(msg)O.message=msg;
 const champs=Object.keys(UNL.PRICE).filter(k=>KITS[k]).sort((a,b)=>UNL.PRICE[a]-UNL.PRICE[b]).map(k=>({name:KITS[k].name,heroes:[k]}));
 b.innerHTML=`<div class="row"><b style="font:800 21px var(--fs);color:var(--go)">★ ${fmt(PROG._stars)}</b><span class="mu">Your stars</span></div>
 <p class="mu">Earn ★ stars by clearing chapters, beating bosses and finishing quests, then spend them here to unlock champions. Each Corinthian's alternate design unlocks with its champion.</p>
 <div class="ncm-shop-grid">${champs.map(p=>{const k=p.heroes[0],lk=UNL.locked(k);return`<div class="ncm-shop-card"><b>${E(p.name)}</b><small>★ ${fmt(UNL.PRICE[k])}</small><div><button class="pb sm ${lk&&(PROG._stars|0)<UNL.PRICE[k]?'ghost':''}" data-ncm-star="${k}" ${lk?'':'disabled'}>${lk?'Unlock · ★ '+fmt(UNL.PRICE[k]):'✓ Unlocked'}</button></div></div>`}).join('')}</div>
 <p role="status" style="color:${O.message&&O.message.bad?'#ff8a8a':'#6dff9d'}">${E(O.message&&O.message.t||'')}</p>`;
};
""")
rep("btn.textContent='★ Cash shop'", "btn.textContent='★ Star Shop'")

# 5 · hub Star Shop building: works in Campaign too, no "buy stars" label
rep("O.openShop=function(){if(!MP()){toast('Stars are sold in <b>Multiplayer</b> — the Star Shop credits your online account.');return}if(!need())return;",
    "O.openShop=function(){if(MP()&&!need())return;")
rep("(mp?'buy ★ stars':'multiplayer')", "'unlock champions'")

# 6 · Corinthian store: star unlocks, designs come with the champion, no coupon, no splash
rex(r"a login promotion,\s+a premium store \(bundle \$10\.99 with alternate designs, or \$5\.99 each\) and a server-checked coupon field in the",
    "star-unlocked champions with alternate designs in the")
rex(r"const ITEMS=\{champ_lucia:\{n:'Lucia',price:'\$5\.99',heroes:\['lucia'\]\},champ_luxio:\{n:'Luxio',price:'\$5\.99',heroes:\['luxio'\]\},bundle_corinth:\{n:'Corinthian Bundle',price:'\$10\.99',",
    "const ITEMS={champ_lucia:{n:'Lucia',heroes:['lucia']},champ_luxio:{n:'Luxio',heroes:['luxio']},bundle_corinth:{n:'Corinthian Bundle',")
rep("const ownsSkin=k=>!!(ENT.all||ENT.skins[k]);",
    f"const ownsSkin=k=>!!(ENT.all||ENT.skins[k]||({JAM}&&!UNL.locked(k)));")
rep("function buyItem(sku){WIX.buy(",
    f"function buyItem(sku){{if({JAM}){{const k=String(sku).replace(/^champ_/,'');if(UNL.PRICE[k]!==undefined&&UNL.locked(k)&&UNL.buy(k)){{setTimeout(()=>{{try{{renderPromo()}}catch(e){{}}try{{const hs=document.getElementById('hsel');if(hs&&hs.classList.contains('on'))renderHeroSel(false)}}catch(e){{}}}},300)}}return}}WIX.buy(")
rep("function redeem(code){", f"function redeem(code){{if({JAM})return;")
rep("if(!owns(k)){if(pr)pr.innerHTML='💎 $5.99 · or both in the bundle for $10.99';if(b){b.textContent='💎 Unlock '+KITS[k].name;b.classList.remove('ghost')}}",
    "if(!owns(k)&&UNL.locked(k)){if(pr)pr.innerHTML='★ '+UNL.PRICE[k]+' · earn stars in the chapters';if(b){b.textContent='🔒 Unlock · ★ '+UNL.PRICE[k];b.classList.remove('ghost')}}")
rep("const L=LORE[k],o=owns(k),K=KITS[k];", "const L=LORE[k],o=owns(k)||!UNL.locked(k),K=KITS[k];")
rep('data-c7buy="champ_${k}">Unlock ${K.name} · $5.99</button>',
    'data-c7buy="champ_${k}">Unlock ${K.name} · ★ ${UNL.PRICE[k]}</button>')
rep("""<div class="c7k">BEST VALUE</div><div class="c7n">Corinthian Bundle</div><div class="c7pr">$10.99</div><ul><li>Lucia and Luxio</li><li>Eclipse Seraph design with the Caliburn Nova blade</li><li>Ashen Tyrant design with the Oblivion Fang blade</li><li>Save $0.99</li></ul>${sk?'<button class="pb sm" disabled>✓ Bundle owned</button>':`<button class="pb" data-c7buy="bundle_corinth">Get the bundle · $10.99</button>`}""",
    """<div class="c7k">ALTERNATE DESIGNS</div><div class="c7n">Corinthian designs</div><div class="c7pr">★ 1200 each</div><ul><li>Lucia and Luxio unlock with stars you earn</li><li>Eclipse Seraph design with the Caliburn Nova blade</li><li>Ashen Tyrant design with the Oblivion Fang blade</li><li>Each design unlocks with its champion</li></ul>${sk?'<button class="pb sm" disabled>✓ Designs unlocked</button>':''}""")
rep("const noPromo=(()=>{try{return", f"const noPromo={JAM}||(()=>{{try{{return")

# 7 · champion select: drop the "Buy · $5.99" button
rep('<button class="pb ghost" data-ncm-buy="champ_${k}">Buy · $5.99</button>', '')

# 8 · guest multiplayer: join the hub under a generated name, no prompt; password stays optional
guest = ("NET.__gt=(NET.__gt||0)+1;if(NET.__gt<=4){NET.signIn('Champion'+(1000+Math.floor(Math.random()*9000)),'');return}")
rep("NET.on_('needname',()=>{if(!O.isOpen('nameq'))nameDialog()});",
    f"NET.on_('needname',()=>{{if({JAM}){{{guest}}}if(!O.isOpen('nameq'))nameDialog()}});")
rep("NET.on_('denied',m=>{if(m.rk)keyEntry(m.text);else nameDialog(m.text,m)});",
    f"NET.on_('denied',m=>{{if({JAM}&&NET.__gt&&m.code==='taken'){{{guest}}}if(m.rk)keyEntry(m.text);else nameDialog(m.text,m)}});")
rep("NET.on_('welcome',()=>O.close('nameq'));",
    f"NET.on_('welcome',m=>{{O.close('nameq');if({JAM}&&NET.__gt&&!NET.__gtold){{NET.__gtold=1;try{{toast('You joined the hub as <b>'+esc(m&&m.name||'')+'</b>. Set a password in Social → Account to keep this champion on any device.')}}catch(e){{}}}}}});")

# 9 · hide the code box (coupons are a store feature) — keep the Corinthian button
rep('</head>', '<style id="ncm-jam">.c7-code .hs-cl,.c7-code .c7-row,#c7-rmsg{display:none!important}</style>\n</head>')

# 10 · OpenGame's frame blocks browser dialogs: the two Studio confirms become "click again to confirm"
rep("if(!confirm('Remove all parts from this design?'))return;", "if(!ncmAsk('clr','Remove all parts from this design?'))return;")
rep("else if(confirm('Delete \"'+d.name+'\" permanently? Scenes using it will lose it.')){", "else if(ncmAsk('del'+id,'Delete \"'+d.name+'\" permanently? Scenes using it will lose it.')){")
rep('<style id="ncm-jam">', '<script>window.ncmAsk=function(k,msg){var n=Date.now(),A=window.ncmAsk;if(A.k===k&&n-A.t<4000){A.k=null;return true}A.k=k;A.t=n;try{toast(msg+\' Click again to confirm.\')}catch(e){}return false};</script>\n<style id="ncm-jam">')
assert not __import__('re').search(r'(?<![\w.$])(alert|confirm|prompt)\(', s), 'browser dialog left'

# final guard: no real-money price anywhere
left = re.findall(r'\$\d+\.\d\d', s)
assert not left, f'prices left: {left}'
assert s != original

OUT.mkdir(exist_ok=True)
(OUT / 'index.html').write_text(s, encoding='utf-8')
if (OUT / 'music').exists():
    shutil.rmtree(OUT / 'music')
shutil.copytree(ROOT / 'music', OUT / 'music')
print(f'jam/index.html written ({len(s):,} bytes); live index.html untouched.')

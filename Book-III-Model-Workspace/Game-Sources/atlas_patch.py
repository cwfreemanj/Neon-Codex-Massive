#!/usr/bin/env python3
"""Atlas v2: the '⚔ Templates' tab becomes '🧭 Adventures' (styled cards + storyboard pages), and every list gets filters.
Idempotent: refuses to patch twice (looks for the ATLAS-ADV marker)."""
import sys
p='/home/claude/v119/Neon-Codex-Massive/nca_server/client/hub_showcase.html'
s=open(p,encoding='utf-8').read()
if 'ATLAS-ADV' in s:
    print('already patched');sys.exit(0)
i=s.find('<script id="nca-atlas">');j=s.find('</script>',i);a=s[i:j]
def rep(old,new,cnt=1):
    global a
    assert a.count(old)==cnt,(old[:70],a.count(old))
    a=a.replace(old,new)
rep("const TABS=[['templates','⚔ Templates'],","const TABS=[['adventures','🧭 Adventures'],")
rep("const st={sort:'templates',","const st={sort:'adventures',f:{type:'',by:'',feat:[],len:'',mon:'',show:'',sort:'featured'},")
rep("if(st.sort==='templates'){st.loading=false;render();return;}","if(st.sort==='adventures'){st.loading=false;render();return;}")
rep("""if(st.sort==='templates')return b.join('')+(typeof NCM_TOWERS!=='undefined'?NCM_TOWERS.atlasCard():'');""","""if(st.sort==='adventures')return b.join('')+advView();""")
rep("""else{b.push(`<div class="at-grid">${st.rows.map(card).join('')}</div>`);""","""else{const fr=st.rows.filter(hubOk);b.push(hubFilters());b.push(fr.length?`<div class="at-grid">${fr.map(card).join('')}</div>`:'<div class="at-empty"><b>No hubs match these filters</b>Clear a filter, or load more hubs below.</div>');""")
rep("""b.innerHTML=st.view==='detail'&&st.sel?detailView(st.sel):listView();""","""b.innerHTML=st.view==='advd'&&st.advSel?advDetail(st.advSel):st.view==='detail'&&st.sel?detailView(st.sel):listView();""")
rep("""placeholder="Search hubs or builders…\"""","""placeholder="${st.sort==='adventures'?'Search adventures…':'Search hubs or builders…'}\"""")
# the new views, filters, CSS and click handling go right after the TABS/state block
anchor="O.close=()=>U.close('atlp');"
assert a.count(anchor)==1
ADD=r"""
/* ===== ATLAS-ADV · Adventures (official, developer and player-made maps) + filters for every list ===== */
const AV=()=>typeof NCM_ADV!=='undefined'&&NCM_ADV?NCM_ADV:null;
const ADVAT=()=>{const v=AV();return v&&v.A&&v.A.ATLAS||{types:[],features:[],authors:[],length:[],sorts:[]}};
const ADVX={'ncm-towers':{story:[['Pick a side','Red or Blue. Your team’s nexus becomes your respawn point for the match.','red'],['Push three lanes','Minions march exactly one minute after entry. Clear the towers in your lane, then the inhibitors.','lane'],['Siege the nexus','Take down the enemy nexus with your party. Explore the jungle camps for match gold and XP.','nexus']],rewards:['Win: stars and XP for every player','Jungle camps: match gold'],enemies:['mutant','brute','golem']}};
const SBI={hedge:'🌿',bell:'🔔',iron:'⚙',hunter:'🗝',marble:'🏛',sanctum:'✦',pond:'🎣',garden:'🌱',red:'🛡',lane:'⚔',nexus:'💠'};
const FEATI={coop:'👥',boss:'👑',puzzles:'🧩',secrets:'🔍',traps:'⚠',merchant:'🛒',fishing:'🎣',garden:'🌱',mods:'🎛',freeroam:'🧭',timed:'⏱'};
const advKind=k=>{try{return EDEF[k]?k:EDEF['a_'+k]?'a_'+k:k}catch(e){return k}};
const advList=()=>{const v=AV();return v?v.list().map(x=>Object.assign({},x,ADVX[x.id]&&!(x.story&&x.story.length)?ADVX[x.id]:{})):[]};
const advThumb=id=>{const v=AV();if(id==='ncm-towers')return '';try{return v?v.thumb(id):''}catch(e){return ''}};
const towersSvg='<svg viewBox="0 0 192 120" preserveAspectRatio="xMidYMid slice"><rect width="192" height="120" fill="#102326"/><path d="M20 100 L96 60 L172 20" stroke="#a39172" stroke-width="7" fill="none"/><path d="M20 100 L20 20 L172 20" stroke="#a39172" stroke-width="7" fill="none"/><path d="M20 100 L172 100 L172 20" stroke="#a39172" stroke-width="7" fill="none"/><circle cx="20" cy="100" r="10" fill="#4aa8ff"/><circle cx="172" cy="20" r="10" fill="#ff526c"/></svg>';
function advOk(x){const f=st.f;if(st.q&&!(x.title+' '+x.blurb).toLowerCase().includes(st.q.toLowerCase()))return false;if(f.type&&!x.types.includes(f.type))return false;if(f.by&&x.author!==f.by)return false;if(f.len&&x.length!==f.len)return false;
 for(const k of f.feat)if(!x.features.includes(k))return false;if(f.mon&&!(x.enemies||[]).map(advKind).includes(f.mon))return false;return true}
function hubOk(row){const f=st.f,m=row.meta||{};if(f.by&&f.by!=='player')return false;if(f.type&&f.type!=='hub')return false;const ms=monsters(row);
 if(f.show==='quests'&&!m.quests)return false;if(f.show==='free'&&m.quests)return false;if(f.show==='boss'&&!ms.some(x=>x.boss))return false;if(f.show==='peace'&&ms.length)return false;if(f.mon&&!ms.some(x=>x.k===f.mon))return false;return true}
const chipRow=(lab,key,opts,multi)=>`<div class="af-row"><span class="af-l">${lab}</span>${[['','All']].concat(opts).map(([k,n,ic])=>{const on=multi?(k?st.f[key].includes(k):!st.f[key].length):st.f[key]===k;return`<button class="af-c ${on?'on':''}" data-af="${key}:${k}">${ic?ic+' ':''}${E(n)}</button>`}).join('')}</div>`;
function monSelect(kinds){const opts=[...new Set(kinds)].sort((a,b)=>monName(a).localeCompare(monName(b)));return`<label class="af-sel"><span class="af-l">Enemies</span><select data-afs="mon"><option value="">Any</option>${opts.map(k=>`<option value="${E(k)}" ${st.f.mon===k?'selected':''}>${E(monName(k))}</option>`).join('')}</select></label>`}
function filtersOpen(){return!!(st.f.type||st.f.by||st.f.feat.length||st.f.len||st.f.mon||st.f.show)}
function advFilters(list){const T=ADVAT();return`<details class="af" ${filtersOpen()||st.fOpen?'open':''}><summary>🎚 Filters ${filtersOpen()?'<b>· on</b> <button class="af-x" data-afx="1">clear</button>':''}</summary>
 ${chipRow('Game type','type',T.types.map(t=>[t[0],t[1],t[2]]))}${chipRow('Made by','by',T.authors.map(t=>[t[0],t[1]]))}${chipRow('Features','feat',T.features.map(t=>[t[0],t[1],FEATI[t[0]]]),true)}${chipRow('Length','len',T.length.map(t=>[t[0],t[1]]))}
 <div class="af-row">${monSelect(list.flatMap(x=>(x.enemies||[]).map(advKind)))}<label class="af-sel"><span class="af-l">Sort</span><select data-afs="sort">${T.sorts.filter(s=>s[0]!=='new').map(s=>`<option value="${s[0]}" ${st.f.sort===s[0]?'selected':''}>${E(s[1])}</option>`).join('')}</select></label></div></details>`}
function hubFilters(){const T=ADVAT();return`<details class="af" ${filtersOpen()||st.fOpen?'open':''}><summary>🎚 Filters ${filtersOpen()?'<b>· on</b> <button class="af-x" data-afx="1">clear</button>':''}</summary>
 ${chipRow('Show','show',[['quests','With objectives','🎯'],['free','Free roam','🧭'],['boss','Has bosses','👑'],['peace','Peaceful','🕊']])}${chipRow('Made by','by',T.authors.map(t=>[t[0],t[1]]))}
 <div class="af-row">${monSelect(st.rows.flatMap(r=>monsters(r).map(x=>x.k)))}<span class="mu" style="font-size:11.5px">Filters apply to the hubs loaded so far.</span></div></details>`}
const diffS=n=>'☠'.repeat(n)+'<span style="opacity:.25">'+'☠'.repeat(Math.max(0,5-n))+'</span>';
function advCard(x,i){const u=advThumb(x.id),s=x.stats||{},T=ADVAT(),by=(T.authors.find(a=>a[0]===x.author)||[,'Official · NCM'])[1];
 return`<button class="at-card adv ${i===0&&!st.q&&!filtersOpen()?'feat':''}" data-adv="${E(x.id)}"><div class="at-img">${u?`<img src="${u}" alt="">`:x.id==='ncm-towers'?towersSvg:'<div class="at-ph">🧭</div>'}<div class="at-tags"><span class="at-tag go">${E(by.toUpperCase())}</span>${x.preview?'<span class="at-tag cy">NEW</span>':''}</div>
 <div class="adv-ty">${x.types.map(t=>{const r=T.types.find(q=>q[0]===t);return r?`<span>${r[2]} ${E(r[1])}</span>`:''}).join('')}</div></div>
 <div class="at-b"><div class="at-t">${E(x.title)}</div><div class="at-by">${E((T.length.find(l=>l[0]===x.length)||[,''])[1])} · ${E(x.players)} players · ${x.diff?diffS(x.diff):'<span style="color:#8dffb8">peaceful</span>'}</div><p class="adv-bl">${E(x.blurb)}</p>
 <div class="adv-ft">${x.features.map(f=>`<i title="${E((T.features.find(q=>q[0]===f)||[,f])[1])}">${FEATI[f]||'•'}</i>`).join('')}</div>
 <div class="at-st">${x.id==='adv-labyrinth'?`<span class="dn">🏆 ${s.clears|0}</span><span>🥉${s.b|0} 🥈${s.s|0} 🥇${s.g|0}</span>`:x.id==='adv-grove'?`<span>🌿 ${s.visits|0} visits</span>`:'<span>⚔ live matches</span>'}</div></div></button>`}
function advView(){const all=advList();let L=all.filter(advOk);const so=st.f.sort;if(so==='played')L.sort((a,b)=>((b.stats&&b.stats.runs)|0)-((a.stats&&a.stats.runs)|0));else if(so==='done')L.sort((a,b)=>((b.stats&&b.stats.clears)|0)-((a.stats&&a.stats.clears)|0));
 const head=`<div class="adv-head"><div><h3>Adventures</h3><p>Hand-built maps to play next to the Books: mazes, arenas and quiet places. Official adventures come from the NCM team; developer and player-made adventures will join them here.</p></div></div>`;
 const mine=st.f.by==='player'?`<div class="at-empty"><b>Player-made maps live in the hub lists</b>Every hub built in the Dungeon Forge is listed under ★ Featured, ♥ Most liked and the other tabs. <br><button class="pb ghost" data-s="top" style="margin-top:10px">★ Browse player hubs</button></div>`:'';
 if(!AV())return head+'<div class="at-empty"><b>Adventures are loading</b>Try again in a moment.</div>';
 return head+advFilters(all)+(mine||(L.length?`<div class="at-grid adv">${L.map(advCard).join('')}</div>`:'<div class="at-empty"><b>No adventures match these filters</b><button class="pb ghost" data-afx="1" style="margin-top:8px">Clear filters</button></div>'))}
function advDetail(id){const x=advList().find(q=>q.id===id);if(!x)return listView();const u=advThumb(x.id),T=ADVAT(),s=x.stats||{},by=(T.authors.find(a=>a[0]===x.author)||[,'Official · NCM'])[1];
 const story=(x.story||[]).map((q,i)=>`<div class="adv-fr th-${E(q[2])}"><div class="n">${i+1}</div><div class="ic">${SBI[q[2]]||'✦'}</div><b>${E(q[0])}</b><p>${E(q[1])}</p></div>`).join('');
 const ms=(x.enemies||[]).map(advKind);
 return`<button class="pb sm ghost at-back" data-advback="1">← All adventures</button>
 <div class="adv-hero"><div class="adv-hi">${u?`<img src="${u}" alt="">`:x.id==='ncm-towers'?towersSvg:'<div class="at-ph">🧭</div>'}</div><div class="adv-ht"><small>${E(by.toUpperCase())} · ADVENTURE</small><h2>${E(x.title)}</h2><p>${E(x.blurb)}</p>
 <div class="adv-pills">${x.types.map(t=>{const r=T.types.find(q=>q[0]===t);return r?`<span>${r[2]} ${E(r[1])}</span>`:''}).join('')}<span>⏱ ${E((T.length.find(l=>l[0]===x.length)||[,''])[1])}</span><span>👥 ${E(x.players)}</span><span>${x.diff?diffS(x.diff):'🕊 peaceful'}</span></div>
 <div class="adv-row2"><button class="pb" data-advplay="${E(x.id)}">▶ ${x.id==='adv-labyrinth'?'Choose a maze':'Play'}</button>${x.secrets?`<span class="mu">🔍 ${x.secrets} secret${x.secrets>1?'s':''} hidden inside</span>`:''}</div></div></div>
 ${story?`<div class="at-sec"><h4>STORYBOARD</h4><div class="adv-sb">${story}</div></div>`:''}
 <div class="at-d" style="margin-top:6px"><div><div class="at-sec"><h4>ENEMIES ${ms.length?'· '+ms.length:''}</h4>${ms.length?`<div class="at-ml">${ms.map(k=>`<div class="at-m ${isBoss(k)||k==='a_unturning'?'bs':''}"><img src="${monImg(k)}" alt=""><div><b>${E(monName(k))}</b><small>${k==='a_unturning'?'Keeper · boss at the heart':k==='a_mossback'?'Neutral':k==='a_gildrunner'?'Flees with gold':'Foe'}</small></div></div>`).join('')}</div>`:'<p class="mu" style="margin:0">No enemies. A peaceful place.</p>'}</div></div>
 <div><div class="at-sec"><h4>FEATURES</h4><div class="adv-fl">${x.features.map(f=>`<span>${FEATI[f]||'•'} ${E((T.features.find(q=>q[0]===f)||[,f])[1])}</span>`).join('')}</div></div>
 ${(x.rewards||[]).length?`<div class="at-sec"><h4>REWARDS</h4>${x.rewards.map(r=>`<div class="adv-rw">${/^Bronze/.test(r)?'🥉':/^Silver/.test(r)?'🥈':/^Gold/.test(r)?'🥇':'✦'} ${E(r)}</div>`).join('')}</div>`:''}
 ${x.id==='adv-labyrinth'?`<div class="at-sec"><h4>YOUR RECORD</h4><div class="at-nums"><div class="at-n"><b>${s.clears|0}</b><span>Clears</span></div><div class="at-n"><b>${s.runs|0}</b><span>Runs</span></div><div class="at-n"><b>${s.bestS?Math.floor((100000-s.bestS)/60)+':'+String((100000-s.bestS)%60).padStart(2,'0'):'—'}</b><span>Best time</span></div></div></div>`:''}</div></div>`}
P.addEventListener('click',e=>{const t=e.target;const ax=t.closest('[data-afx]');if(ax){e.preventDefault();e.stopPropagation();st.f={type:'',by:'',feat:[],len:'',mon:'',show:'',sort:st.f.sort};render();return}
 const af=t.closest('[data-af]');if(af){const[k,v]=af.dataset.af.split(':');st.fOpen=true;if(k==='feat'){if(!v)st.f.feat=[];else{const i=st.f.feat.indexOf(v);if(i>=0)st.f.feat.splice(i,1);else st.f.feat.push(v)}}else st.f[k]=st.f[k]===v?'':v;render();return}
 const ad=t.closest('[data-adv]');if(ad){st.advSel=ad.dataset.adv;st.view='advd';render();body().scrollTop=0;return}
 if(t.closest('[data-advback]')){st.view='list';render();return}
 const pl=t.closest('[data-advplay]');if(pl){const v=AV();if(v)v.play(pl.dataset.advplay);return}},true);
P.addEventListener('change',e=>{const s=e.target.closest('[data-afs]');if(!s)return;st.f[s.dataset.afs]=s.value;st.fOpen=true;render()});
P.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('af'))st.fOpen=e.target.open},true);
(function(){const c=document.createElement('style');c.textContent=`
#atlp .af{margin:0 0 12px;border:1px solid var(--ln);border-radius:12px;background:rgba(255,255,255,.03);padding:6px 10px}#atlp .af summary{cursor:pointer;font:700 12px var(--f);letter-spacing:.1em;color:#dfe6ff;padding:3px 0;list-style:none}#atlp .af summary::-webkit-details-marker{display:none}#atlp .af summary b{color:var(--go)}
#atlp .af-x{margin-left:6px;border:1px solid var(--ln);background:none;color:var(--mu);border-radius:7px;padding:1px 8px;font:700 11px var(--f);cursor:pointer}
#atlp .af-row{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:7px 0}#atlp .af-l{font:700 10.5px var(--f);letter-spacing:.16em;color:var(--go);text-transform:uppercase;min-width:84px}
#atlp .af-c{border:1px solid var(--ln);background:rgba(255,255,255,.04);color:#cfd8ff;border-radius:999px;padding:4px 10px;font:700 11.5px var(--f);cursor:pointer}#atlp .af-c.on{color:#10142b;background:var(--go);border-color:var(--go)}
#atlp .af-sel{display:flex;align-items:center;gap:6px;margin-right:12px}#atlp .af-sel select{background:rgba(0,0,0,.35);color:#fff;border:1px solid var(--ln);border-radius:8px;padding:5px 8px;font:600 12px var(--f)}
#atlp .adv-head{display:flex;gap:14px;align-items:flex-end;margin:0 0 10px;padding:16px 18px;border-radius:16px;border:1px solid rgba(255,201,74,.35);background:radial-gradient(900px 300px at 10% -40%,rgba(77,90,255,.28),transparent),radial-gradient(600px 260px at 100% 120%,rgba(255,195,90,.18),transparent),#0a0e26}
#atlp .adv-head h3{margin:0;font:700 22px var(--fs);letter-spacing:.12em;color:var(--go)}#atlp .adv-head p{margin:4px 0 0;font-size:13px;color:#cfd8ff;max-width:720px}
#atlp .at-grid.adv{grid-template-columns:repeat(auto-fill,minmax(270px,1fr))}#atlp .at-card.adv .at-img svg{position:absolute;inset:0;width:100%;height:100%}
#atlp .adv-ty{position:absolute;left:8px;bottom:8px;display:flex;gap:5px;flex-wrap:wrap}#atlp .adv-ty span{font:700 10.5px var(--f);padding:3px 7px;border-radius:7px;background:rgba(6,9,24,.82);border:1px solid rgba(255,255,255,.16);color:#fff}
#atlp .adv-bl{margin:6px 0 0;font-size:12.5px;line-height:1.4;color:#cfd8ff;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}#atlp .adv-ft{display:flex;gap:4px;margin-top:7px;flex-wrap:wrap}#atlp .adv-ft i{font-style:normal;width:24px;height:24px;display:grid;place-items:center;border-radius:7px;background:rgba(255,255,255,.06);font-size:13px}
#atlp .adv-hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:18px;align-items:center;padding:14px;border-radius:18px;border:1px solid rgba(255,201,74,.4);background:radial-gradient(900px 360px at 0% 0%,rgba(77,90,255,.22),transparent),#0a0e26}
#atlp .adv-hi{position:relative;aspect-ratio:16/10;border-radius:12px;overflow:hidden;background:radial-gradient(120% 90% at 50% 20%,#24306a,#070a1c)}#atlp .adv-hi img,#atlp .adv-hi svg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#atlp .adv-ht small{font:800 10.5px var(--f);letter-spacing:.2em;color:var(--go)}#atlp .adv-ht h2{margin:4px 0 6px;font:700 30px var(--fs);letter-spacing:.05em;color:#fff}#atlp .adv-ht p{margin:0;font-size:14px;line-height:1.5;color:#dfe6ff}
#atlp .adv-pills{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}#atlp .adv-pills span{padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);font:700 12px var(--f)}#atlp .adv-row2{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
#atlp .adv-sb{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(190px,1fr);gap:10px;overflow-x:auto;padding-bottom:6px}
#atlp .adv-fr{position:relative;min-height:170px;padding:14px 13px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:linear-gradient(170deg,var(--a,#24306a),var(--b,#0a0e26));box-shadow:inset 0 0 40px rgba(0,0,0,.35)}
#atlp .adv-fr .n{position:absolute;right:10px;top:8px;font:800 30px var(--fs);opacity:.25}#atlp .adv-fr .ic{font-size:30px;margin-bottom:6px;filter:drop-shadow(0 2px 6px rgba(0,0,0,.5))}#atlp .adv-fr b{display:block;font:700 14.5px var(--fs);letter-spacing:.06em;color:#fff}#atlp .adv-fr p{margin:6px 0 0;font-size:12.5px;line-height:1.45;color:#e6ecff}
#atlp .th-hedge{--a:#2f5a33;--b:#11200f}#atlp .th-bell{--a:#8a5a2a;--b:#1e140a}#atlp .th-iron{--a:#5a3a2a;--b:#1a1210}#atlp .th-hunter{--a:#4a3a6a;--b:#120e20}#atlp .th-marble{--a:#a89a7a;--b:#2a2418}#atlp .th-sanctum{--a:#8a6a1a;--b:#221806}
#atlp .th-pond{--a:#1a6a7a;--b:#082028}#atlp .th-garden{--a:#3a7a3a;--b:#0e200e}#atlp .th-red{--a:#7a2a3a;--b:#1e0a10}#atlp .th-lane{--a:#5a5040;--b:#16140e}#atlp .th-nexus{--a:#2a4a8a;--b:#0a1228}
#atlp .adv-fl{display:flex;flex-wrap:wrap;gap:6px}#atlp .adv-fl span{padding:4px 10px;border-radius:9px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);font:600 12.5px var(--f)}#atlp .adv-rw{padding:6px 10px;border-radius:9px;background:rgba(255,255,255,.04);margin-bottom:5px;font-size:13px}
@media(max-width:820px){#atlp .adv-hero{grid-template-columns:1fr}#atlp .adv-ht h2{font-size:24px}#atlp .af-l{min-width:0;width:100%}}
`;document.head.appendChild(c)})();
"""
a=a.replace(anchor,anchor+ADD,1)
s=s[:i]+a+s[j:]
open(p,'w',encoding='utf-8').write(s)
print('patched')

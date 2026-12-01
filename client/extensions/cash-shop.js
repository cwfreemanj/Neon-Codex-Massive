/* Cash shop and unified Wix checkout: a SKU, never a browser price, crosses the bridge. */
const NCM_SHOP=(()=>{
const catalog=window.NCM_CATALOG,products=Object.values(catalog),O={busy:false,message:null};
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=p=>'$'+p.price.toFixed(2),fmt=n=>Math.round(n||0).toLocaleString();
const token=()=>{const a=NET.acct&&NET.acct();return a&&a.token||''};
const origins=()=>((window.NCA_CONFIG||{}).wixOrigins||[]);
function parentOrigin(){try{const o=new URL(document.referrer).origin;if(origins().includes(o))return o;}catch(e){}return origins()[0]||'';}
function post(m){const origin=parentOrigin();if(!origin)throw new Error('Configure the Wix site origin in NCA_CONFIG.wixOrigins.');window.parent.postMessage({source:'nca',...m},origin);}
function ready(){if(WIX.embedded)try{post({type:'ready',gameToken:token()})}catch(e){}}
let active=null;
function finish(result){if(!active)return;const a=active;active=null;clearTimeout(a.timer);O.busy=false;O.message={t:result.ok?(result.external?'Checkout opened. Confirm payment on the website.':result.test?'Test purchase delivered.':result.pending?'Payment is processing. Your purchase will arrive after confirmation.':'Purchase confirmed and delivered.'):result.error||'Payment was not completed.',bad:!result.ok};try{a.cb&&a.cb(result)}finally{O.refresh();}}
WIX.buy=function(sku,cb){
 if(!Object.prototype.hasOwnProperty.call(catalog,sku))return cb&&cb({ok:false,error:'Unknown shop item.'});
 if(active)return cb&&cb({ok:false,error:'Finish your current checkout first.'});
 if(!token()||!NET.authed)return cb&&cb({ok:false,error:'Sign in to Multiplayer before purchasing so delivery reaches your account.'});
 const p=catalog[sku];
 if(p.heroes&&p.heroes.every(k=>!UNL.locked(k))&&(!p.skins||p.skins.every(k=>CORI.ownsSkin(k))))return cb&&cb({ok:false,error:'You already own this item.'});
 const requestId='ncm-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
 active={requestId,cb,timer:setTimeout(()=>finish({ok:false,error:'Checkout timed out. Confirm your order status before purchasing again.'}),240000)};O.busy=true;O.message=null;
 if(WIX.test){if(!NET.devGrant)return finish({ok:false,error:'Test purchases require DEV_GRANT=1 on a test server.'});NET.send(p.stars?{t:'devgrant',n:p.stars}:{t:'devbuy',sku});return setTimeout(()=>finish({ok:true,test:true}),300);}
 if(WIX.embedded){try{if(document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock();post({type:'buy',sku,requestId,gameToken:token()});}catch(e){finish({ok:false,error:e.message})}O.refresh();return;}
 const url=(window.NCA_CONFIG||{}).shopUrl;
 if(url){const tab=window.open(url+(url.includes('?')?'&':'?')+'sku='+encodeURIComponent(sku),'_blank','noopener');finish({ok:true,external:true});return;}
 finish({ok:false,error:'The Wix checkout is not connected. Install the included Wix files and open the game on its Wix page.'});
};
addEventListener('message',e=>{const m=e.data;if(!WIX.embedded||e.source!==window.parent||!origins().includes(e.origin)||!m||m.source!=='wix')return;
 if(m.type==='buyResult'&&active&&m.requestId===active.requestId)finish(m);
 if(m.type==='shopReady')O.linked=!!m.linked;
 if(m.type==='focusSku'&&catalog[m.sku]){O.message={t:'Selected '+catalog[m.sku].name+'. Choose Buy to confirm checkout.'};O.open();}
});
NET.on_('welcome',()=>{ready();O.refresh()});NET.on_('msg:wix_linked',()=>{NET.wixLinked=true;O.refresh()});
NET.on_('msg:ent',()=>O.refresh());NET.on_('stars',()=>O.refresh());setTimeout(ready,1000);
O.render=function(msg,b){b=b||document.querySelector('#shpp .nb');if(!b)return;if(msg)O.message=msg;
 const owned=p=>p.heroes&&p.heroes.every(k=>!UNL.locked(k))&&(!p.skins||p.skins.every(k=>CORI.ownsSkin(k)));
 const button=p=>`<button class="pb sm" data-sku="${p.sku}" ${O.busy||owned(p)?'disabled':''}>${owned(p)?'✓ Owned':money(p)+' · Buy'}</button>`;
 const stars=products.filter(p=>p.kind==='stars'),champs=products.filter(p=>p.kind==='champion'),bundle=catalog.bundle_corinth;
 b.innerHTML=`<div class="row"><b style="font:800 21px var(--fs);color:var(--go)">★ ${fmt(PROG._stars)}</b><span class="mu">Your stars</span>${WIX.test?'<strong>TEST CHECKOUT</strong>':''}</div>
 <p class="mu">Buy stars or unlock champions directly. Purchases are delivered to your signed-in game account after Wix confirms payment. Prices in USD.</p>
 <h4>Star packages</h4>${stars.map(p=>`<div class="li"><b>★ ${fmt(p.stars)}</b><small style="color:var(--gr)">${E(p.tag||'')}</small><span class="sp"></span>${button(p)}</div>`).join('')}
 <h4>Rise of the Corinthians</h4><div class="li"><div><b>${E(bundle.name)}</b><small>Lucia + Luxio + both alternate designs · Save $0.99</small></div><span class="sp"></span>${button(bundle)}</div>
 <h4>Champion unlocks</h4><p class="mu">Standard champions $2.99. The Prime Corinth, Luxio, Lucia, Convex Dialatus, Rhoka and Alita $5.99. You can also unlock every champion with stars.</p>
 <div class="ncm-shop-grid">${champs.map(p=>`<div class="ncm-shop-card"><b>${E(p.name)}</b><small>★ ${fmt(UNL.PRICE[p.heroes[0]])} or ${money(p)}</small><div>${button(p)} <button class="pb sm ghost" data-ncm-star="${p.heroes[0]}" ${UNL.locked(p.heroes[0])?'':'disabled'}>${UNL.locked(p.heroes[0])?'Use stars':'✓ Unlocked'}</button></div></div>`).join('')}</div>
 <p role="status" style="color:${O.message&&O.message.bad?'#ff8a8a':'#6dff9d'}">${E(O.message&&O.message.t||O.busy&&'Checkout is open…'||'')}</p>`;
};
O.refresh=()=>{if(NETUI.isOpen('shpp'))O.render();};
O.open=()=>HUBB.openShop();
document.addEventListener('click',e=>{const buy=e.target.closest('[data-ncm-buy]');if(buy){e.preventDefault();e.stopPropagation();WIX.buy(buy.dataset.ncmBuy,r=>{toast(r.ok?'Waiting for confirmed purchase delivery…':E(r.error),r.ok?'':'bad')});return;}
 const st=e.target.closest('[data-ncm-star]');if(st){UNL.buy(st.dataset.ncmStar);O.refresh();}},true);
const oldBuy=UNL.buy;UNL.buy=function(k){if(!UNL.locked(k))return false;if(NET.mp()&&NET.authed){NET.send({t:'champbuy',hero:k});return false;}return oldBuy(k);};
NET.on_('msg:champbought',m=>{if(!m.ok)return toast(E(m.error),'bad');PROG._unl=PROG._unl||{};PROG._unl[m.hero]=1;saveProg();if(document.getElementById('hsel').classList.contains('on'))renderHeroSel(false);O.refresh();toast('<b>'+E(KITS[m.hero].name)+'</b> unlocked with stars.');});
function top(){if(document.getElementById('ncm-shop-btn'))return;const btn=document.createElement('button');btn.id='ncm-shop-btn';btn.className='ib2';btn.textContent='★ Cash shop';btn.onclick=O.open;document.getElementById('herobtn').after(btn);}
top();
const style=document.createElement('style');style.textContent='.ncm-shop-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}.ncm-shop-card{padding:13px;border:1px solid var(--ln);border-radius:12px;background:rgba(255,255,255,.035)}.ncm-shop-card>b,.ncm-shop-card>small{display:block;margin-bottom:7px}.ncm-shop-card>small{color:var(--go)}';document.head.appendChild(style);
return O;
})();

/* Keep a champion's live combat state when its kit is re-applied for the SAME champion.

   applyKit() rebuilds stats and the hotbar. It used to also wipe every cooldown (P.cd={}), refill mana and cancel the
   attack in progress, and it is called from many places besides choosing a champion:
     - giveXP() on every level-up (including a level earned by an ally's kill: the ally runs with applyKit stubbed to
       AKPEND=true, and the deferred call then lands on YOUR champion after the ally's turn);
     - cloud-save merges and server progress sync (they fire in the background whenever PROG differs);
     - changing a skin (the model is rebuilt) and leaving Towers mode.
   Each of those made every ability come off cooldown at a random moment. Now only an actual change of champion starts
   fresh; every other re-apply keeps cooldowns, mana, buffs and timers. A rebuilt model (skin change) also drops the
   action in progress, because that action is bound to the old rig. */
const NCM_KITSTATE=(()=>{
const KEEP=['cd','cdMax','mana','combo','comboT','queue','dmT','hasteT','wardT','wardCol','hotT','hotV','parryT','parryCd','hurtT'];
const ACT=['act','dash','leap','drawing','block'];
let rebuilding=false;
const _eh=ensureHero;
ensureHero=function(){const will=!(heroG&&heroG.userData&&heroG.userData.key===Hero.key);const was=rebuilding;rebuilding=will;try{return _eh.apply(this,arguments)}finally{rebuilding=was}};
const _ak=applyKit;
applyKit=function(){
 const same=typeof P!=='undefined'&&P&&P.key&&P.key===Hero.key&&P.cd&&typeof P.cd==='object';
 if(!same)return _ak.apply(this,arguments);
 const sv={};for(const k of KEEP.concat(ACT))sv[k]=P[k];
 const r=_ak.apply(this,arguments);
 for(const k of KEEP)if(sv[k]!==undefined)P[k]=sv[k];
 if(!rebuilding)for(const k of ACT)if(sv[k]!==undefined)P[k]=sv[k];
 if(P.mmax)P.mana=Math.max(0,Math.min(P.mmax,Number.isFinite(sv.mana)?sv.mana:P.mmax));
 try{updHotbar()}catch(e){}
 return r};
return{KEEP,ACT}})();

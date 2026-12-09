/* =====================================================================================================
   BOOK IV · LORE PAGES · twenty-eight pages, four in each chapter (the fourth is the boss's own page: the boss always drops it),
   on their own shelf in the Lore menu (L). Pages flutter out of fallen foes and turn up in chests.
   ===================================================================================================== */
try{if(typeof NCM_LORE!=='undefined'&&NCM_LORE&&NCM_LORE.addPages){const n={};const L=[];
  for(const p of B4D.LORE4||[]){const c=p[0],k=(n[c]=(n[c]||0)+1);const id='k'+c.slice(2)+['a','c','d','b','e','f'][k-1];L.push([id,c,p[1],p[2],p[3]])}
  /* the fourth page of each chapter is the boss's own: give it the 'b' suffix the drop rules look for */
  NCM_LORE.addPages(L,{id:'b4',name:'Book IV',sub:'Caelifex',ch:B4IDS.slice()})}}catch(e){console.warn('[b4 lore]',e)}
/* the Codex bios of Starr and Aurealius follow the canon: two forms of one spirit, remembering */
try{if(KITS.starr&&!/Curator/.test(KITS.starr.desc||''))KITS.starr.desc=(KITS.starr.desc||'')+' Some say Starr was once the Curator of the Neon Codex. Starr does not remember it, only that the Codex feels like something already promised.';
 if(KITS.aurealius&&!/founded/.test(KITS.aurealius.desc||''))KITS.aurealius.desc=(KITS.aurealius.desc||'')+' The Order was founded by Aurealius Maximus and his cohorts. He does not remember founding it. He simply is it, and is still learning what that means.'}catch(e){}
const B4API={sky:()=>({g:!!SKYG,par:!!(SKYG&&SKYG.parent),n:SKYT.length,inb4:inB4(),play:playOn}),skyTick,rooms:()=>S&&S.b4rooms,inB4,EMO,DW,INTER,genHub,playEmote,wheelOf,NE5,BOSS5,KITS4:K4,hz:()=>HZ4.length,sweep:()=>SWEEP.length};

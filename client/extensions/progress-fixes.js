/* Reconcile only counters that can be recovered from actual saved bestiary data. */
const NCM_PROGRESS=(()=>{
function reconcile(){
 const c=CDX.data(),counts=[0,0,0,0,0];let modifiers=0;
 for(const f of Object.values(c.f)){if(!f||typeof f!=='object')continue;f.e=Array.from({length:4},(_,i)=>Number.isFinite(f.e&&f.e[i])?Math.max(0,f.e[i]):0);f.mods=Number.isFinite(f.mods)?Math.max(0,f.mods):0;modifiers+=f.mods;for(let i=0;i<4;i++)counts[i+1]+=f.e[i];}
 for(let i=1;i<=4;i++)c.r[i]=Math.max(c.r[i]||0,counts[i]);
 c.g.elites=Math.max(Number.isFinite(c.g.elites)?c.g.elites:0,c.r.slice(1).reduce((a,b)=>a+b,0)+modifiers);
 return c;
}
const load=loadProg;loadProg=function(){const r=load.apply(this,arguments);reconcile();return r;};
const render=CDX.render;CDX.render=function(){reconcile();return render.apply(this,arguments);};
return{reconcile};
})();

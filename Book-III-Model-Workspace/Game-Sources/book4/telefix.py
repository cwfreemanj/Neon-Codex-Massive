# Core fix: enemy attack indicators (line telegraphs and ground circles) can never outlive their attack or their enemy.
import re,sys
P='/home/claude/v119/Neon-Codex-Massive/nca_server/client/hub_showcase.html'
s=open(P).read()
if 'TELEFIX v1.4' in s: print('already'); sys.exit()
def rep(a,b,cnt=1):
    global s
    n=s.count(a)
    assert n==cnt,(a[:80],n)
    s=s.replace(a,b)
# 1) registry for line telegraphs + the enemy whose turn it is
rep("TELE=[],ARC=[],DN=[],OB=","TELE=[],ARC=[],DN=[],LTS=new Set(),CUR_E=null,OB=")
# 2) line telegraphs are registered and stamped
rep("m.position.z=-L/2;g.add(m);RT.root.add(g);return g}","m.position.z=-L/2;g.add(m);RT.root.add(g);g.userData.tb=TIME;g.userData.seen=TELEF;LTS.add(g);return g}")
rep("function cleanTele(e){const g=e.tele;if(!g)return;e.tele=null;if(g.parent)g.parent.remove(g);","function cleanTele(e){const g=e.tele;if(!g)return;e.tele=null;LTS.delete(g);if(g.parent)g.parent.remove(g);")
# 3) ground circles remember the enemy that made them
rep("m.add(rg);RT.root.add(m);TELE.push({m,x,z,r,t:0,tt:t,fn})}","m.add(rg);RT.root.add(m);TELE.push({m,x,z,r,t:0,tt:t,fn,own:(CUR_E&&!CUR_E.dead)?CUR_E:null})}")
# 4) a circle whose enemy died (or fell asleep out of view) goes away without firing; a stale circle never lasts past 8 s
rep("for(let i=TELE.length-1;i>=0;i--){const t=TELE[i];t.t+=dt;const k=Math.min(1,t.t/t.tt);t.m.material.opacity=.15+.3*k;if(t.t>=t.tt){",
    "for(let i=TELE.length-1;i>=0;i--){const t=TELE[i];t.t+=dt;const k=Math.min(1,t.t/t.tt);t.m.material.opacity=.15+.3*k;/* TELEFIX v1.4 */if((t.own&&((t.own.dead&&!t.own._selfK)||t.own._slp))||t.t>Math.max(8,t.tt+1)||!t.m.parent){TELE.splice(i,1);teleDrop(t.m);continue}if(t.t>=t.tt){")
# 5) the enemy loop: stamp live telegraphs, hide them for sleeping enemies, sweep orphans
rep("function updEnemies(dt){if(typeof ROOMS!=='undefined')ROOMS.update();for(let i=ENEM.length-1;i>=0;i--){const e=ENEM[i];if(e.tele&&(e.dead||e.st==='idle'||e.st==='rec'))cleanTele(e);",
    "function teleDrop(m){try{if(m.parent)m.parent.remove(m);m.traverse(n=>{if(n.geometry)n.geometry.dispose();if(n.material)n.material.dispose()})}catch(x){}}\n"
    "function teleSleep(e){e._slp=1;if(e.tele)cleanTele(e)}\n"
    "function teleSweep(){for(const g of LTS){if(!g.parent||TIME-g.userData.seen>.35||TIME-g.userData.tb>6){LTS.delete(g);teleDrop(g)}}}\n"
    "function updEnemies(dt){if(typeof ROOMS!=='undefined')ROOMS.update();for(let i=ENEM.length-1;i>=0;i--){const e=ENEM[i];if(e.tele&&(e.dead||e.st==='idle'||e.st==='rec'||TIME-(e.tele.userData.tb||TIME)>6))cleanTele(e);if(e.tele)e.tele.userData.seen=TIME;")
rep("if(dp>70&&!e.boss){e.g.visible=dp<105&&!(typeof ROOMS!=='undefined'&&ROOMS.sleep(e));continue}",
    "if(dp>70&&!e.boss){e.g.visible=dp<105&&!(typeof ROOMS!=='undefined'&&ROOMS.sleep(e));teleSleep(e);continue}")
rep("e.g.visible=false;ROOMS.stats.asleep++;continue}e.g.visible=true;",
    "e.g.visible=false;ROOMS.stats.asleep++;teleSleep(e);continue}e.g.visible=true;e._slp=0;")
rep("HUB.tick(e.anims,TIME);if((e.ly>0||e.lvy>0)&&!e.boss)juggle(e,dt);else{aiEnemy(e,dt);TGT=null}\n  const k=e.flash>0?1+e.flash*1.6:1;e.g.scale.setScalar(e.sc*k)}}",
    "HUB.tick(e.anims,TIME);CUR_E=e;try{if((e.ly>0||e.lvy>0)&&!e.boss)juggle(e,dt);else{aiEnemy(e,dt);TGT=null}}finally{CUR_E=null}\n  const k=e.flash>0?1+e.flash*1.6:1;e.g.scale.setScalar(e.sc*k)}teleSweep()}")
# 6) an enemy that ends itself (a bomber's burst) keeps its last circle
rep("function killEnemy(e){if(!e||e.dead)return;","function killEnemy(e){if(!e||e.dead)return;if(CUR_E===e)e._selfK=1;")
# 7) starting or leaving play, every leftover indicator is cleared
rep("EG=new THREE.Group();RT.root.add(EG);ENEM=[];ANCH=[];PRJ=[];ORB=[];WAVE=[];TELE=[];ARC=[];bossE=null;nearI=null;",
    "try{for(const e of ENEM)cleanTele(e);for(const t of TELE)teleDrop(t.m);for(const g of LTS)teleDrop(g);LTS.clear()}catch(x){}EG=new THREE.Group();RT.root.add(EG);ENEM=[];ANCH=[];PRJ=[];ORB=[];WAVE=[];TELE=[];ARC=[];bossE=null;nearI=null;")
rep("function endPlay(){playOn=false;","function endPlay(){playOn=false;try{for(const e of ENEM)cleanTele(e);for(const t of TELE)teleDrop(t.m);TELE.length=0;for(const g of LTS)teleDrop(g);LTS.clear()}catch(x){}")
open(P,'w').write(s);print('patched')

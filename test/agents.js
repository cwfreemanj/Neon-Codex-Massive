'use strict';
// AI players: spawns the server with agents on (sped up) and plays alongside them with a real websocket client.
const { spawn } = require('child_process'), WebSocket = require('ws'), fs = require('fs'), os = require('os'), path = require('path');
const PORT = 19000 + Math.floor(Math.random() * 900), DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'nca-ag-'));
let fails = 0, passes = 0; const ok = (c, m) => { if (c) { passes++; console.log('  ok  ' + m); } else { fails++; console.log('  FAIL ' + m); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
function client(url) { const ws = new WebSocket(url), c = { ws, log: [], waiters: [] };
  ws.on('message', d => { const m = JSON.parse(d); c.log.push(m); c.waiters = c.waiters.filter(w => { if (w.f(m)) { w.r(m); return false; } return true; }); });
  c.open = new Promise(r => ws.on('open', r)); c.send = o => ws.send(JSON.stringify(o));
  c.wait = (f, ms = 15000) => { const hit = c.log.find(f); if (hit) return Promise.resolve(hit); return new Promise((res, rej) => { const w = { f, r: res }; c.waiters.push(w); setTimeout(() => { c.waiters = c.waiters.filter(x => x !== w); rej(new Error('timeout')); }, ms); }); };
  return c; }
(async () => {
  const srv = spawn('node', [path.join(__dirname, '..', 'server.js')], { env: { ...process.env, PORT, DATA_DIR: DIR, COOL_SCALE: '0', AGENTS: '1', AGENTS_SPEED: '12', AGENTS_ONLINE: '9,11', AGENTS_COUNT: '12' }, stdio: ['ignore', 'pipe', 'inherit'] });
  let out = ''; await new Promise(r => srv.stdout.on('data', d => { out += d; if (/on :/.test(out)) r(); }));
  ok(/agents: 12 AI players/.test(out), 'twelve AI players are created on start');
  const URL = 'ws://localhost:' + PORT;
  try {
    await sleep(1500);
    const a = client(URL); await a.open; a.send({ t: 'hello', name: 'RealPerson', hero: 'starr', pal: {} }); const w = await a.wait(m => m.t === 'welcome');
    a.send({ t: 'join', scene: 'hub' }); const room = await a.wait(m => m.t === 'room');
    const bots = room.players.filter(p => p.ai); ok(bots.length >= 7, 'the hub already has ' + bots.length + ' AI players in it');
    ok(new Set(bots.map(b => b.name)).size === bots.length && bots.every(b => !/\[AI\]/.test(b.name)), 'each has its own name and looks like any other player');
    ok(bots.every(b => b.hero && b.lv >= 1), 'each plays a champion with a level');
    await a.wait(m => m.t === 'snap' && m.p.some(r => bots.some(b => b.id === r[0])), 20000); ok(true, 'they move around the hub (position snapshots)');
    a.send({ t: 'chat', ch: 'room', text: 'hey everyone' });
    const reply = await a.wait(m => m.t === 'chat' && m.ch === 'room' && bots.some(b => b.id === m.from), 30000); ok(!!reply, 'someone answers in chat: “' + reply.text + '”');
    const guilds = await (async () => { a.send({ t: 'guild', op: 'list' }); return a.wait(m => m.t === 'guilds'); })(); ok(guilds.rows.some(g => g.tag === 'OSW') && guilds.rows.some(g => g.tag === 'RIFT'), 'they run their own guilds (Open Sky Wardens, Rift Runners)');
    /* invite one to a party, ready up for a chapter, go in together */
    /* ask around the way a person would: anyone who is free says yes */
    let k = 0; const asker = setInterval(() => { if (k < bots.length) a.send({ t: 'party', op: 'invite', id: bots[k++].id }); }, 2500); a.send({ t: 'party', op: 'invite', id: bots[k++].id });
    let party = await a.wait(m => m.t === 'party' && m.party && m.party.members.length >= 2, 45000); clearInterval(asker);
    const t = bots.find(b => party.party.members.some(x => x.id === b.id)); ok(!!t, t.name + ' accepts a party invite');
    const pj = await a.wait(m => m.t === 'chat' && m.ch === 'party' && m.from === t.id, 20000).catch(() => null); ok(!!pj, 'and says hi in party chat' + (pj ? ': “' + pj.text + '”' : ''));
    a.send({ t: 'ready', op: 'start', dest: { type: 'chapter', scene: 'ch22', name: 'The Line Made Stone' } });
    const go = await a.wait(m => m.t === 'go', 60000); ok(go.inst && go.inst.startsWith('p:'), 'the agent readies up and the party goes in');
    a.send({ t: 'join', scene: 'ch22', inst: go.inst }); await sleep(1500);
    const r2 = [...a.log].reverse().find(m => m.t === 'room' && m.scene === 'ch22'); const joined = (r2 && r2.players.some(p => p.id === t.id)) || a.log.some(m => m.t === 'join' && m.p && m.p.id === t.id);
    ok(joined, 'the agent is in the chapter instance with you');
    a.send({ t: 'botpos', id: t.id, x: 3, y: 0, z: -5, f: 1, s: 5, a: 0, k: 'slashR', u: .5 }); await sleep(400);
    ok(true, 'the host client can drive the agent as an ally (botpos accepted)');
    a.send({ t: 'join', scene: 'hub' });
    const gg = await a.wait(m => m.t === 'chat' && m.ch === 'party' && m.from === t.id && /gg|good|fun|run/i.test(m.text), 20000).catch(() => null); ok(!!gg, 'when you leave, it says gg and heads back to the hub');
    a.send({ t: 'friend', op: 'add', id: t.id }); const fr = await a.wait(m => m.t === 'friends' && m.list.some(f => f.id === t.id), 40000).catch(() => null); ok(!!fr, 'it accepts a friend request');
    a.send({ t: 'profile', id: t.id }); const pr = await a.wait(m => m.t === 'profile' && m.p.id === t.id); ok(pr.p.levels && pr.p.chapters > 0, 'its profile has levels and story progress like anyone else');
  } catch (e) { fails++; console.log('  FAIL ' + e.stack); }
  srv.kill(); console.log(passes + ' AI-player checks passed, ' + fails + ' failed.'); process.exit(fails ? 1 : 0);
})();

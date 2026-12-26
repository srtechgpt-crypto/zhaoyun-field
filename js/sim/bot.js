// 자동으로 한 판을 하는 시험용 놀이꾼. skill 0(서툶)~1(능숙)
import { OMOVES, RESCUE, FINAL, MAP } from './data.js';
export function makeBot(skill = .6, order = null) {
  let wait = 0, plan = 0, press = 0;
  return b => { const p = b.p, inp = { mx: 0, mz: 0 }; wait -= 1 / 60; press -= 1 / 60;
    const foes = b.officers.filter(o => !o.team && o.st !== 'dead'), bun = p.hp < 450 && b.buns.filter(q => q.on && (q.z < MAP.wall || b.gate)).sort((a, c) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(c.x - p.x, c.z - p.z))[0];
    let g; const bao = foes.find(o => o.id === 'bao'); if (bun && Math.hypot(bun.x - p.x, bun.z - p.z) < 45) g = bun; else if (bao && b.rescue.state === 'on') g = bao; else { const cs = b.camps.filter(c => !c.ours), c = order ? cs.sort((a, d) => order.indexOf(a.id) - order.indexOf(d.id))[0] : cs.sort((a, d) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(d.x - p.x, d.z - p.z))[0]; g = c ? foes.find(o => o.id === c.officer) ?? c : b.gate ? (p.z < MAP.wall + 2 && Math.abs(p.x) > 4 ? { x: 0, z: MAP.wall - 4 } : foes.find(o => o.id === 'jiao') ?? FINAL) : { x: 0, z: 100 }; }
    const dx = g.x - p.x, dz = g.z - p.z, d = Math.hypot(dx, dz) || 1; if (d > (g === bun ? .4 : 1.6)) { inp.mx = dx / d; inp.mz = dz / d; }
    if (b.tick % 90 < 12 && b.stuck > 40) { [inp.mx, inp.mz] = [inp.mz, -inp.mx]; } b.stuck = Math.hypot(p.x - (b.lx ?? 0), p.z - (b.lz ?? 0)) < .02 && p.st === 'move' && d > 2 ? (b.stuck ?? 0) + 1 : Math.max(0, (b.stuck ?? 0) - 1); b.lx = p.x; b.lz = p.z;
    const danger = foes.find(o => o.st === 'wind' && (OMOVES[o.mv].ring ?? OMOVES[o.mv].r ?? 0) + 1 > Math.hypot(o.x - p.x, o.z - p.z) && o.t > OMOVES[o.mv].wind - .2) || b.bolts.find(q => !q.hit && q.t > q.wait - .2 && Math.hypot(q.x - p.x, q.z - p.z) < q.r + .4);
    if (danger && wait <= 0) { wait = .5; if (b.rnd() < skill) { const a = Math.atan2(p.x - danger.x, p.z - danger.z); inp.mx = Math.sin(a); inp.mz = Math.cos(a); inp.dodge = true; return inp; } }
    let n = 0; b.near(p.x, p.z, 3.6, i => { if (!b.team[i] && b.st[i] < 7) n++; }); const boss = foes.some(o => Math.hypot(o.x - p.x, o.z - p.z) < 3.8 && o.safe <= 0);
    if (p.musou >= 100 && (boss || n > 9)) inp.musou = true; else if ((n >= 2 || boss) && press <= 0) { press = .13 + (1 - skill) * .22; if (p.n === 0) plan = 1 + Math.floor(b.rnd() * 5); if (p.n >= plan) inp.charge = true; else inp.light = true; }
    return inp; };
}
export function play(B, seed, skill, max = 1200, order) { const b = new B(seed), bot = makeBot(skill, order); let peak = 0, near = 0, sec = 0; const log = []; while (!b.result && b.t < max) { b.step(bot(b)); for (const e of b.ev) if (['taken', 'rescue', 'saved', 'lost', 'gate', 'slain', 'end'].includes(e.k)) log.push(`${b.t.toFixed(0)}s ${e.k}${e.name ? ' ' + e.name : ''}`); b.ev.length = 0; if (b.tick % 60 === 0) { peak = Math.max(peak, b.count(0)); sec++; b.near(b.p.x, b.p.z, 12, i => { if (!b.team[i] && Math.hypot(b.x[i] - b.p.x, b.z[i] - b.p.z) < 12) near++; }); } } return { b, log, peak, near: near / sec }; }

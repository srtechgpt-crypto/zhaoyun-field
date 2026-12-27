// 전투 계산(화면과 무관). step()은 60분의 1초 고정. 화면은 ev에 쌓인 일을 꺼내 그린다.
// 한 걸음의 순서: 입력 → 조운 → 병사 → 장수 → 번개 → 구출 → 점령 → 증원 → 본진 → 승패(패배 우선)
import { STAGES } from './stages.js';
import { useStage, might, DT, MAP, BASE, CAMPS, RESCUE, FINAL, HOLD, PROPS, BUNS, MOVES, LIGHT, CHARGE, SKILLS, COOL, RIDE, MUSOU, HERO, KIND, OFFICERS, OMOVES, CAP, RAID } from './data.js';
export const S = { FREE: 0, RUN: 1, IDLE: 2, WIND: 3, SWING: 4, STUN: 5, AIR: 6, DOWN: 7, RISE: 8, DEAD: 9 };
export const N = 260;
const G_RAID = 4, G_SIEGE = 5, G_FINAL = 3, G_HUNT = 6, G_ALLY = 10, ORDER = ['musou', 'dodge', ...SKILLS, 'charge', 'light'], CELL = 3, GW = 42, GH = 70, GRAV = 22;
// 물건이 닿을 수 있는 칸에만 목록을 둔다
let NEARP;
const scan = () => { NEARP = Array.from({ length: GW * GH }, () => null); PROPS.forEach(q => { for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x0 = i * CELL - 62, z0 = j * CELL - 6, dx = Math.max(x0 - q[0], 0, q[0] - x0 - CELL), dz = Math.max(z0 - q[1], 0, q[1] - z0 - CELL); if (Math.hypot(dx, dz) < q[2] + 1) (NEARP[j * GW + i] ??= []).push(q); } }); };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => { a %= Math.PI * 2; return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a; };
const turn = (a, b, m) => { const d = wrap(b - a); return wrap(a + clamp(d, -m, m)); };
export class Battle {
  constructor(seed = 1, stage = STAGES[0], grow = null) {
    this.stage = stage; useStage(stage, grow); this.pw = might(stage.rise ?? 0); scan();
    this.seed = seed >>> 0 || 1; this.t = 0; this.tick = 0; this.ev = []; this.kills = 0; this.morale = 0; this.result = null; this.gate = false; this.serial = 0; this.combo = 0; this.comboT = 0;
    const f = () => new Float32Array(N), b = () => new Uint8Array(N);
    Object.assign(this, { st: b(), team: b(), kind: b(), grp: b(), tok: b(), foe: new Int16Array(N).fill(-1), x: f(), y: f(), z: f(), vx: f(), vy: f(), vz: f(), dir: f(), hp: f(), tm: f(), cool: f(), gx: f(), gz: f(), flash: f(), sp: f(), hitId: new Int32Array(N), ko: b(), trod: f().fill(-9), head: new Int16Array(GW * GH).fill(-1), next: new Int16Array(N).fill(-1) });
    this.p = { x: 0, y: 0, z: 14, dir: 0, hp: HERO.hp, musou: 40, st: 'move', t: 0, move: null, n: 0, gap: 9, safe: 0, poise: 0, buf: null, bufT: 0, sp: 0, mvx: 0, mvz: 0, hits: 0, id: 0, cd: [0, 0, 0, 0], run: 0, rx: 0, rz: 14, still: 0, ride: false, rideT: 0, edge: 1 }; this.waves = []; if (stage.start) { this.p.x = this.p.rx = stage.start[0]; this.p.z = this.p.rz = stage.start[1]; }
    this.cast = (stage.hold?.officers ?? []).map(q => ({ ...q, done: false })); this.leaked = 0; this.holdT = 0;
    this.amb = (stage.ambush ?? []).concat((stage.traps ?? []).map(q => ({ ...q, on: 'zone', px: q.x, pz: q.z }))).map(q => ({ ...q, done: false })); this.fires = (stage.fire ?? []).map(q => ({ ...q, lit: false })); this.volT = 9; this.chaseT = stage.chase?.every ?? 0; this.won = 0;
    this.base = BASE?.hp ?? 0; this.camps = CAMPS.map(c => ({ ...c, hold: 0, ours: false, wave: 2 })); this.officers = []; this.bolts = []; this.buns = BUNS.map(([x, z]) => ({ x, z, on: true }));
    this.rescue = { state: RESCUE ? 'wait' : 'none', left: RESCUE?.limit ?? 0 }; this.raidT = RAID?.first ?? 1e9; this.raidN = 0; this.allyT = 3; this.finalT = 0; this.lord = null;
    for (const c of this.camps) { this.officer(c.officer, c.x, c.z + 2, c.id); this.wave(c.id, c.x, c.z, c.quota * .9 | 0, 0, 8); }
    if (!stage.hold) this.wave(G_RAID, 0, 40, 34, 0, 10); this.wave(G_ALLY, 0, 18, stage.ally?.start ?? 22, 1, 7);
  }
  rnd() { let s = this.seed; s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; this.seed = s >>> 0; return this.seed / 4294967296; }
  say(k, o = {}) { this.ev.push({ k, ...o }); }
  count(team, grp = -1) { let n = 0; for (let i = 0; i < N; i++) if (this.st[i] && this.st[i] !== S.DEAD && this.team[i] === team && (grp < 0 || this.grp[i] === grp)) n++; return n; }
  // ── 등장 ──
  officer(id, x, z, home, team = 0) { const c = this.stage.cast?.[id], d = c ? { ...c, hp: Math.round(c.hp * (this.stage.hard ?? 1)) } : OFFICERS[id] ? { ...OFFICERS[id] } : { name: '유비', title: '의용군', hp: 9999, sp: 5, weapon: 'twin', moves: ['slash', 'combo'] }; if (!team && this.pw.hp !== 1) d.hp = Math.round(d.hp * this.pw.hp); const o = { id, ...d, max: d.hp, x, z, y: 0, hx: x, hz: z, dir: Math.PI, st: 'idle', t: 0, mv: null, rest: 1, home, team, safe: 0, poise: 0, flash: 0, hitId: 0, vx: 0, vz: 0, sp: d.sp, run: 0, seen: false, done: 0 }; this.officers.push(o); return o; }
  // 자리가 모자라면 들어가는 만큼만 넣고 넣은 수를 돌려준다. 거점 병사는 습격·포위·본영 몫을 남긴다
  wave(grp, x, z, n, team, spread) {
    let room = team ? CAP.ally - this.count(1) : (grp <= 2 ? CAP.camp : CAP.enemy) - this.count(0), made = 0;
    for (let i = 0; i < N && made < n && room > 0; i++) { if (this.st[i]) continue; const a = this.rnd() * Math.PI * 2, r = spread * Math.sqrt(this.rnd()), q = this.rnd();
      this.st[i] = S.RUN; this.team[i] = team; this.grp[i] = grp; this.kind[i] = team ? 4 : q < (grp === G_FINAL ? .16 : grp === 2 ? .1 : .05) ? 3 : q < .42 ? 0 : q < .72 ? 1 : 2;
      this.x[i] = clamp(x + Math.cos(a) * r, -MAP.x, MAP.x); this.z[i] = clamp(z + Math.sin(a) * r, MAP.z0, MAP.z1); this.y[i] = this.vx[i] = this.vy[i] = this.vz[i] = 0; this.dir[i] = team ? 0 : Math.PI; this.hp[i] = KIND[this.kind[i]].hp * (team ? 1 : this.pw.hp); this.tm[i] = 0; this.cool[i] = this.rnd() * 2; this.tok[i] = 0; this.foe[i] = -1; this.flash[i] = 0; this.hitId[i] = 0; this.ko[i] = 0; this.sp[i] = 0;
      this.gx[i] = this.x[i]; this.gz[i] = this.z[i]; made++; room--; }
    return made;
  }
  // ── 칸 나누기 ──
  bucket() { this.head.fill(-1); for (let i = 0; i < N; i++) { if (!this.st[i] || this.st[i] === S.DEAD) continue; const c = this.cell(this.x[i], this.z[i]); this.next[i] = this.head[c]; this.head[c] = i; } }
  cell(x, z) { return clamp((z + 6) / CELL | 0, 0, GH - 1) * GW + clamp((x + 62) / CELL | 0, 0, GW - 1); }
  near(x, z, r, f) { const x0 = clamp((x - r + 62) / CELL | 0, 0, GW - 1), x1 = clamp((x + r + 62) / CELL | 0, 0, GW - 1), z0 = clamp((z - r + 6) / CELL | 0, 0, GH - 1), z1 = clamp((z + r + 6) / CELL | 0, 0, GH - 1); for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) for (let k = this.head[j * GW + i]; k >= 0; k = this.next[k]) f(k); }
  // 벽·문·물건 밖으로 밀어내기. 숫자가 망가지면 안전한 자리로 되돌린다
  solid(o, r, sx, sz) {
    if (!Number.isFinite(o.x + o.z)) { const ok = Number.isFinite(sx + sz); o.x = ok ? sx : o.hx ?? 0; o.z = ok ? sz : o.hz ?? 14; sz = o.z; }
    o.x = clamp(o.x, -MAP.x, MAP.x); o.z = clamp(o.z, MAP.z0, MAP.z1);
    const L = NEARP[this.cell(o.x, o.z)]; if (L) for (const [x, z, R] of L) { const dx = o.x - x, dz = o.z - z, m = R + r, d2 = dx * dx + dz * dz; if (d2 < m * m) { const d = Math.sqrt(d2); if (d < .01) { o.x = x + m; continue; } o.x = x + dx / d * m; o.z = z + dz / d * m; } }
    const w = (MAP.half ?? 1.2) + r; if (MAP.half && this.gate && Math.abs(sz - MAP.wall) < w - .02) { if (Math.abs(o.z - MAP.wall) < w) o.x = clamp(o.x, r - MAP.gate, MAP.gate - r); return; } if (Math.abs(o.z - MAP.wall) < w && (!this.gate || Math.abs(o.x) > MAP.gate - r)) { if (this.gate && Math.abs(o.x) < MAP.gate + .6) o.x = Math.sign(o.x) * (MAP.gate - r); else o.z = MAP.wall + (sz < MAP.wall ? -w : w); }
    else if (!this.gate && (sz < MAP.wall) !== (o.z < MAP.wall)) o.z = MAP.wall + (sz < MAP.wall ? -w : w);
  }
  // ── 한 걸음 ──
  step(inp = {}) {
    if (this.result) return; this.t += DT; this.tick++; this.bucket(); this.hero(inp); this.waving(); this.soldiers(); for (const o of this.officers) this.boss(o); this.officers = this.officers.filter(o => !o.gone); this.lightning(); this.events();
  }
  // ── 조운 ──
  // 말에서 내리기. 내린 말은 화면에서만 달려가 사라진다
  dismount() { const p = this.p; if (!p.ride) return; p.ride = false; p.run = 0; this.say('dismount', { x: p.x, z: p.z, dir: p.dir, sp: p.sp }); }
  room(r) { const p = this.p, q = { x: p.x, z: p.z }; this.solid(q, r, p.x, p.z); return Math.hypot(q.x - p.x, q.z - p.z) < .02; }
  riding(mx, mz, m, sx, sz) {
    const p = this.p; if (p.st !== 'move') { this.dismount(); p.run = p.still = 0; return; }
    if (m > .5) { p.still = 0; if (!p.run) { p.rx = sx; p.rz = sz; } p.run += Math.max(0, ((p.x - sx) * mx + (p.z - sz) * mz) / m); } else if ((p.still += DT) > (p.ride ? RIDE.still : .3)) { this.dismount(); p.run = 0; }
    if (!p.ride) { if (p.run >= RIDE.run && Math.hypot(p.x - p.rx, p.z - p.rz) >= RIDE.away && p.hp > 0 && !this.officers.some(o => !o.team && o.st !== 'dead' && Math.hypot(o.x - p.x, o.z - p.z) < RIDE.near) && this.room(RIDE.r)) { p.ride = true; p.rideT = 0; this.say('mount', { x: p.x, z: p.z }); } return; }
    p.rideT += DT; if (this.tick % 6 || p.sp < 6) return; const fx = p.x + Math.sin(p.dir) * .9, fz = p.z + Math.cos(p.dir) * .9; let n = 0;
    this.near(fx, fz, 1.7, i => { if (this.team[i] || this.st[i] >= S.AIR || this.t - this.trod[i] < RIDE.every || Math.hypot(this.x[i] - fx, this.z[i] - fz) > 1.7) return; this.trod[i] = this.t; n++; this.hurt(i, RIDE.trod * p.edge, 'push', p.x, p.z, true); }); if (n) this.say('trod', { x: fx, z: fz, n });
  }
  // 청룡파: 앞으로 날아가며 대상마다 한 번. 닫힌 성벽에서 멈춘다
  waving() { for (const w of this.waves) { const d = Math.min(w.sp * DT, w.far - w.d), z0 = w.z, x0 = w.x; w.x += Math.sin(w.dir) * d; w.z += Math.cos(w.dir) * d; w.d += d; if (MAP.kind !== 'river' && (z0 < MAP.wall) !== (w.z < MAP.wall) && !(this.gate && Math.abs(x0 + (w.x - x0) * (MAP.wall - z0) / (w.z - z0)) < MAP.gate)) { w.x = x0; w.z = MAP.wall + (z0 < MAP.wall ? -1 : 1); w.d = w.far; } this.strike({ s: 'ring', r: w.w / 2, f: 0 }, w.dmg, w.eff, w.id, 2, .4, w); if (w.d >= w.far - 1e-6) { w.off = true; this.say('wavend', { x: w.x, z: w.z }); } } this.waves = this.waves.filter(w => !w.off); }
  hero(inp) {
    const p = this.p, mx = inp.mx ?? 0, mz = inp.mz ?? 0, m = Math.min(1, Math.hypot(mx, mz)), sx = p.x, sz = p.z;
    p.safe = Math.max(0, p.safe - DT); p.poise = Math.max(0, p.poise - DT); p.gap += DT; p.t += DT; if ((this.comboT -= DT) <= 0) this.combo = 0;
    for (let i = 0; i < 4; i++) p.cd[i] = Math.max(0, p.cd[i] - DT);
    // 앞선 것이 이미 예약돼 있으면 뒤의 것이 지우지 않는다. 쉬는 중인 스킬은 예약에 넣지 않는다
    for (const k of ORDER) if (inp[k]) { const c = SKILLS.indexOf(k); if (c >= 0 && p.cd[c] > HERO.buffer) { this.say('wait', { i: c }); continue; } if (!p.buf || ORDER.indexOf(k) <= ORDER.indexOf(p.buf)) { p.buf = k; p.bufT = HERO.buffer; } break; }
    if (p.buf && (p.bufT -= DT) <= 0) p.buf = null;
    const free = p.st === 'move' || (p.st === 'act' && p.t >= p.move.dur), can = free || p.st === 'act';
    if (p.st === 'act' && free) { p.st = 'move'; p.gap = 0; if (p.last !== 'n') p.n = 0; }
    if (p.st === 'move' && p.gap > HERO.comboGap) p.n = 0;
    if (p.buf === 'musou') { if (can && p.musou >= 100) { p.buf = null; p.st = 'musou'; p.t = 0; p.k = 0; p.musou = 0; p.safe = MUSOU.len + MUSOU.end + MUSOU.tail; p.n = 0; p.rage = p.hp <= HERO.hp * .25; this.say('musou', { x: p.x, z: p.z }); } else if (p.musou < 100) p.buf = null; }
    else if (p.buf === 'dodge' && can) { p.buf = null; p.st = 'dodge'; p.t = 0; p.n = 0; if (m > .2) p.dir = Math.atan2(mx, mz); p.safe = Math.max(p.safe, HERO.dodgeSafe); this.say('dodge', { x: p.x, z: p.z }); }
    else if (SKILLS.includes(p.buf)) { const c = SKILLS.indexOf(p.buf); if (p.cd[c] <= 0 && (free || (p.st === 'act' && p.last === 'n' && p.k > 0))) { p.mid = p.buf; p.buf = null; p.cd[c] = COOL[c]; p.st = 'act'; p.t = 0; p.k = 0; p.move = MOVES[p.mid]; p.last = 's'; p.id = p.id0 = ++this.serial; p.n = 0; p.safe = Math.max(p.safe, p.move.safe ?? 0); this.aim(mx, mz, m, inp.lock); this.say('skill', { id: p.mid, x: p.x, z: p.z, dir: p.dir }); } }
    else if (p.buf && free) { const l = p.buf === 'light'; if (p.n > 5) p.n = 0; const id = (l ? LIGHT : CHARGE)[p.n]; p.buf = null; p.st = 'act'; p.t = 0; p.k = 0; p.move = MOVES[id]; p.mid = id; p.last = l ? 'n' : 'c'; p.id = p.id0 = ++this.serial; p.n = l ? p.n + 1 : 0; this.aim(mx, mz, m, inp.lock); this.say('swing', { id, x: p.x, z: p.z, heavy: p.move.heavy ?? 0 }); }
    const sp0 = p.sp; p.sp = 0; if (p.st !== 'move') { p.sp = sp0; this.dismount(); p.sp = 0; }
    if (p.st === 'move' && p.ride) { if (m > .12) { p.dir = turn(p.dir, Math.atan2(mx, mz), RIDE.turn * DT); p.sp = (HERO.speed + (RIDE.speed - HERO.speed) * Math.min(1, p.rideT / RIDE.up)) * m; p.x += Math.sin(p.dir) * p.sp * DT; p.z += Math.cos(p.dir) * p.sp * DT; } }
    else if (p.st === 'move') { if (m > .12) { p.dir = turn(p.dir, Math.atan2(mx, mz), 14 * DT); p.sp = HERO.speed * m; p.x += mx * HERO.speed * DT; p.z += mz * HERO.speed * DT; } }
    else if (p.st === 'act') { const v = p.move, e = v.hit.at(-1) + .06; if (p.t < e) { const s = v.go / e * DT; p.x += Math.sin(p.dir) * s; p.z += Math.cos(p.dir) * s; } if (v.steer && m > .12 && p.t < v.hit.at(-1)) { p.x += mx * v.steer * DT; p.z += mz * v.steer * DT; } while (p.k < v.hit.length && p.t >= v.hit[p.k]) { p.k++; if (!v.once) p.id = ++this.serial; if (v.wave) { this.waves.push({ ...v.wave, x: p.x, z: p.z, dir: p.dir, d: 0, id: p.id, got: new Set() }); this.say('wave', { x: p.x, z: p.z, dir: p.dir }); continue; } const q = v.last && p.k === v.hit.length ? v.last : v; this.strike(v.sh, q.dmg, v.eff === 'pushLast' ? (p.k === v.hit.length ? 'push' : '') : q.eff ?? '', p.id, v.heavy ?? 0, v.gain ?? (v.flurry ? .4 : 1)); if (v.quake) this.say('quake', { x: p.x + Math.sin(p.dir) * v.sh.f, z: p.z + Math.cos(p.dir) * v.sh.f, r: v.sh.r }); } }
    else if (p.st === 'dodge') { const s = HERO.dodge / HERO.dodgeT * 1.5 * (1 - p.t / HERO.dodgeT * .67) * DT; p.x += Math.sin(p.dir) * s; p.z += Math.cos(p.dir) * s; if (p.t >= HERO.dodgeT) { p.st = 'move'; p.gap = 9; } }
    else if (p.st === 'musou') { if (m > .12 && p.t < MUSOU.len) { p.dir = turn(p.dir, Math.atan2(mx, mz), 8 * DT); p.x += mx * 5.2 * DT; p.z += mz * 5.2 * DT; } const q = p.rage ? MUSOU.low : 1, all = Math.round(MUSOU.len / MUSOU.every);
      while (p.k < all && p.t >= (p.k + 1) * MUSOU.every - 1e-6) { p.k++; this.strike({ s: 'ring', r: MUSOU.r, f: 0 }, MUSOU.dmg * q, p.k % 5 === 0 ? 'blow' : 'pull', ++this.serial, 1, 0); }
      if (p.k === all && p.t >= MUSOU.len + MUSOU.end) { p.k++; this.strike({ s: 'ring', r: MUSOU.endR, f: 0 }, MUSOU.endDmg * q, 'burst', ++this.serial, 3, 0); this.say('finale', { x: p.x, z: p.z, r: MUSOU.endR }); }
      if (p.t >= MUSOU.len + MUSOU.end + MUSOU.tail) { p.st = 'move'; p.gap = 9; } }
    else if (p.st === 'hurt') { p.x += p.mvx * DT; p.z += p.mvz * DT; p.mvx *= .9; p.mvz *= .9; if (p.t >= .28) p.st = 'move'; }
    else if (p.st === 'down') { if (p.t < .4) { p.x += p.mvx * DT; p.z += p.mvz * DT; } if (p.t >= 1.15) { p.st = 'move'; p.safe = Math.max(p.safe, 1); } }
    this.solid(p, p.ride ? RIDE.r : HERO.r, sx, sz); this.riding(mx, mz, m, sx, sz);
    for (const b of this.buns) if (b.on && p.hp < HERO.hp && Math.hypot(b.x - p.x, b.z - p.z) < 1.5) { b.on = false; p.hp = Math.min(HERO.hp, p.hp + HERO.hp * .3); this.say('bun', { x: b.x, z: b.z }); }
  }
  aim(mx, mz, m, lock) {
    const p = this.p; if (m > .2) p.dir = Math.atan2(mx, mz); const L = lock && this.officers.find(o => o === lock && o.st !== 'dead'); if (L && Math.hypot(L.x - p.x, L.z - p.z) < 9) { p.dir = Math.atan2(L.x - p.x, L.z - p.z); return; }
    let best = 1e9, d0 = p.dir; const see = (x, z, w) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), a = Math.abs(wrap(Math.atan2(dx, dz) - p.dir)); if (d < 5.5 && a < 1.1) { const s = d + a * 2.5 - w; if (s < best) { best = s; d0 = Math.atan2(dx, dz); } } };
    this.near(p.x, p.z, 5.5, i => { if (!this.team[i]) see(this.x[i], this.z[i], 0); }); for (const o of this.officers) if (!o.team && o.st !== 'dead') see(o.x, o.z, 2.5); p.dir = d0;
  }
  inside(sh, dx, dz, r, p = this.p) { const s = Math.sin(p.dir), c = Math.cos(p.dir); if (sh.s === 'ring') { const x = dx - s * sh.f, z = dz - c * sh.f; return x * x + z * z < (sh.r + r) ** 2; } const f = dx * s + dz * c, d = Math.hypot(dx, dz); if (sh.s === 'fan') return d < sh.r + r && (d < 1 || f / d > sh.c); return f > -.6 && f < sh.l + r && Math.abs(dx * c - dz * s) < sh.w / 2 + r; }
  // 물결(got이 있는 것)은 성벽 너머에 닿지 않는다. 열린 문 앞뒤로만 통한다
  walled(w, x, z) { return MAP.kind !== 'river' && !!w.got && (w.z < MAP.wall) !== (z < MAP.wall) && !(this.gate && Math.abs(x) < MAP.gate && Math.abs(w.x) < MAP.gate); }
  strike(sh, dmg, eff, id, heavy, gain, p = this.p) {
    const me = this.p, R = (sh.r ?? sh.l) + (sh.f ?? 0) + 1.2; let n = 0;
    this.near(p.x, p.z, R, i => { if (this.team[i] || this.hitId[i] === id || p.got?.has(i) || this.walled(p, this.x[i], this.z[i]) || !this.inside(sh, this.x[i] - p.x, this.z[i] - p.z, .4, p)) return; this.hitId[i] = id; p.got?.add(i); n++; this.hurt(i, dmg * me.edge, eff, p.x, p.z, true); });
    for (const o of this.officers) { if (o.team || o.st === 'dead' || o.hitId === id || p.got?.has(o) || this.walled(p, o.x, o.z) || !this.inside(sh, o.x - p.x, o.z - p.z, .6, p)) continue; o.hitId = id; p.got?.add(o); if (o.safe > 0) continue; n++; this.wound(o, dmg * me.edge, eff, heavy, p.x, p.z); }
    if (n) { if (gain && me.st !== 'musou') me.musou = Math.min(100, me.musou + HERO.gauge * Math.min(n, HERO.gaugeCap) * gain); this.combo += n; this.comboT = 2.2; this.say('hit', { x: p.x, z: p.z, dir: p.dir, n, heavy, eff }); }
  }
  hurt(i, dmg, eff, fx, fz, mine) {
    const K = KIND[this.kind[i]], dx = this.x[i] - fx, dz = this.z[i] - fz, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, r = this.rnd(); this.hp[i] -= dmg; this.flash[i] = 1; this.drop(i); if (mine) this.say('spark', { x: this.x[i], y: this.y[i] + 1.1, z: this.z[i] });
    const dead = this.hp[i] <= 0; let up = 0, out = 0;
    if (eff === 'push') { out = 8 + r * 3; up = 3 + r * 1.5; } else if (eff === 'lift') { out = 1.2; up = 9 + r * 1.5; } else if (eff === 'blow') { out = 12 + r * 5; up = 6 + r * 3; } else if (eff === 'burst') { out = 6 + r * 5; up = 10 + r * 3; } else if (eff === 'pull') { out = -2.5; up = 2.6 + r; } else if (dead) { out = 5 + r * 3; up = 3 + r * 1.5; }
    if (K.tough && !dead && eff !== 'burst' && eff !== 'blow') up = 0;
    if (up > 0) { this.st[i] = S.AIR; this.tm[i] = 0; this.vx[i] = ux * out; this.vz[i] = uz * out; this.vy[i] = up; this.dir[i] = Math.atan2(-ux, -uz); }
    else if (this.st[i] === S.AIR) this.vy[i] = Math.max(this.vy[i], 2.5); else if (this.st[i] !== S.DOWN || dead) { this.st[i] = S.STUN; this.tm[i] = 0; this.vx[i] = ux * 2; this.vz[i] = uz * 2; }
    if (dead && !this.ko[i]) { this.ko[i] = 1; if (mine) { this.kills++; this.say('ko', { n: this.kills }); } }
  }
  drop(i) { this.tok[i] = 0; }
  // ── 병사 ──
  goal(i) { // 살펴볼 곳: 무리마다 다르다
    const g = this.grp[i]; if (this.stage.hold && g !== G_ALLY) return this.crossing(this.x[i], this.z[i]); if (g === G_HUNT || (g === G_RAID && !BASE)) return this.chasePath(this.x[i], this.z[i]); if (g === G_RAID) return [BASE.x, BASE.z]; if (g === G_ALLY) { let b = null, bd = 1e9; for (const c of this.camps) if (!c.ours) { const d = Math.hypot(c.x - this.x[i], c.z - this.z[i]); if (d < bd) { bd = d; b = c; } } if (b) return [b.x, b.z - 7]; return this.z[i] < MAP.wall + (MAP.half ?? 1.2) + 1.8 ? this.pass(this.x[i], this.z[i]) : [FINAL.x, FINAL.z - 4]; } return null;
  }
  // 문이나 다리를 지날 때: 먼저 앞에 모이고, 가운데 들면 건넌다
  pass(x, z) { return MAP.half && Math.abs(x) > MAP.gate - 1 && z < MAP.wall ? [0, MAP.wall - MAP.half - 3] : [0, MAP.wall + (MAP.half ?? 0) + 10]; }
  // 다리 지키기: 병사는 가운데로 모여 다리를 건너 지킬 선까지 내려간다
  crossing(x, z) { const h = MAP.half ?? 1.2; return z > MAP.wall - h - 1 ? Math.abs(x) > MAP.gate - 1 && z > MAP.wall + h ? [0, MAP.wall + h + 2] : [0, MAP.wall - h - 6] : [x * .9, this.stage.hold.line - 8]; }
  // 쫓는 무리: 조운이 문 건너편에 있으면 문이나 다리 앞으로 돌아가 건넌다
  chasePath(x, z) { const p = this.p, h = MAP.half ?? 1.2, s = z < MAP.wall ? -1 : 1; if ((z < MAP.wall) === (p.z < MAP.wall) || !this.gate) return [p.x, p.z]; return Math.abs(x) > MAP.gate - 1 ? [0, MAP.wall + s * (h + 2.5)] : [0, MAP.wall - s * (h + 3)]; }
  soldiers() {
    const p = this.p, boost = 1 + this.morale / 200, held = []; let tokens = 0; for (let i = 0; i < N; i++) if (this.tok[i]) tokens++; const most = CAP.tokens + (this.gate ? 2 : this.camps.filter(c => c.ours).length > 1 ? 1 : 0), o = { x: 0, z: 0 };
    for (let i = 0; i < N; i++) {
      const st = this.st[i]; if (!st) continue; const K = KIND[this.kind[i]], enemy = !this.team[i]; this.tm[i] += DT; this.flash[i] = Math.max(0, this.flash[i] - DT * 6); if (this.cool[i] > 0) this.cool[i] -= DT; const sx = this.x[i], sz = this.z[i];
      if (st === S.DEAD) { if (this.tm[i] > 1.7) this.st[i] = S.FREE; continue; }
      if (st === S.AIR) { this.x[i] += this.vx[i] * DT; this.z[i] += this.vz[i] * DT; this.vy[i] -= GRAV * DT; this.y[i] += this.vy[i] * DT; if (this.y[i] <= 0) { this.y[i] = 0; this.tm[i] = 0; this.st[i] = this.hp[i] <= 0 ? S.DEAD : S.DOWN; this.vx[i] = this.vz[i] = 0; this.say('land', { x: this.x[i], z: this.z[i] }); } }
      else if (st === S.DOWN) { if (this.tm[i] > .7) { this.st[i] = S.RISE; this.tm[i] = 0; } } else if (st === S.RISE) { if (this.tm[i] > .5) { this.st[i] = S.IDLE; this.tm[i] = 0; } }
      else if (st === S.STUN) { this.x[i] += this.vx[i] * DT; this.z[i] += this.vz[i] * DT; this.vx[i] *= .88; this.vz[i] *= .88; if (this.tm[i] > .36) { this.tm[i] = 0; if (this.hp[i] <= 0) { this.st[i] = S.DEAD; continue; } this.st[i] = S.IDLE; } }
      else if (st === S.WIND) { const f = this.foe[i], tx = f === -2 ? p.x : f >= 0 ? this.x[f] : sx, tz = f === -2 ? p.z : f >= 0 ? this.z[f] : sz; this.dir[i] = turn(this.dir[i], Math.atan2(tx - sx, tz - sz), 5 * DT); if (this.tm[i] >= K.wind) { this.st[i] = S.SWING; this.tm[i] = 0;
          const s = Math.sin(this.dir[i]), c = Math.cos(this.dir[i]), dx = tx - sx, dz = tz - sz, d = Math.hypot(dx, dz); if (f === -2) { if (d < K.reach + .5 && (dx * s + dz * c) / (d || 1) > .5) this.harm(K.dmg, sx, sz, false); } else if (f >= 0 && this.st[f] && this.st[f] !== S.DEAD && this.team[f] !== this.team[i] && d < K.reach + .6) this.hurt(f, K.dmg * .4 * (enemy ? 2 - boost : boost), '', sx, sz, false); } }
      else if (st === S.SWING) { if (this.tm[i] >= K.swing) { this.st[i] = S.IDLE; this.tm[i] = 0; this.drop(i); this.cool[i] = 1.6 + this.rnd() * 2.2; } }
      else { // 달리기·대기: 6걸음마다 나눠 생각
        const px = p.x - sx, pz = p.z - sz, pd = Math.hypot(px, pz);
        if ((i + this.tick) % 6 === 0) {
          let f = -1; if (enemy && pd < (this.stage.hold ? (i % 3 ? 5 : 15) : this.grp[i] === G_RAID && BASE ? 11 : 15)) f = -2; let bd = f === -2 ? pd * .8 : 10; this.near(sx, sz, 6, k => { if (this.team[k] === this.team[i] || this.st[k] >= S.AIR) return; const d = Math.hypot(this.x[k] - sx, this.z[k] - sz); if (d < bd && d < 6) { bd = d; f = k; } });
          if (this.foe[i] === -2 && f !== -2) this.drop(i); this.foe[i] = f;
          if (f === -2) { if (this.tok[i]) { if (pd > 9 || this.tm[i] > 4) { this.drop(i); this.cool[i] = 1; } } else if (pd < 7 && this.cool[i] <= 0 && tokens < most && p.st !== 'down') { this.tok[i] = 1; this.tm[i] = 0; tokens++; } const near = this.tok[i] ? 1.6 : 3 + (i % 7) * .55, a = Math.atan2(-px, -pz) + Math.sin(this.t * .5 + i) * .35; this.gx[i] = p.x + Math.sin(a) * near; this.gz[i] = p.z + Math.cos(a) * near; }
          else if (f >= 0) { this.gx[i] = this.x[f]; this.gz[i] = this.z[f]; }
          else { const g = this.goal(i); if (g) { this.gx[i] = g[0] + Math.sin(i * 2.4) * 5; this.gz[i] = g[1] + Math.cos(i * 2.4) * 4; } else { const h = this.grp[i] < 3 ? this.camps[this.grp[i]] : this.grp[i] === G_SIEGE ? RESCUE : FINAL; if (Math.hypot(h.x - sx, h.z - sz) > 11 || this.rnd() < .02) { this.gx[i] = h.x + (this.rnd() - .5) * 16; this.gz[i] = h.z + (this.rnd() - .5) * 14; } } }
        }
        const f = this.foe[i], dx = this.gx[i] - sx, dz = this.gz[i] - sz, d = Math.hypot(dx, dz), stop = f >= 0 ? K.reach * .8 : .5;
        if (f === -2 && this.tok[i] && pd < K.reach) { this.st[i] = S.WIND; this.tm[i] = 0; if (pd < 12) this.say('warn', { i }); } else if (f >= 0 && d < K.reach && this.cool[i] <= 0) { this.st[i] = S.WIND; this.tm[i] = 0; }
        else { const v = d > stop ? K.sp * (f === -1 ? .8 : f === -2 && !this.tok[i] && pd < 7 ? .45 : 1) * (enemy ? 1 : 1.05) : 0; if (v) { this.x[i] += dx / d * v * DT; this.z[i] += dz / d * v * DT; } this.sp[i] += (v - this.sp[i]) * .15; const face = f === -2 && pd < 8 ? Math.atan2(px, pz) : d > .6 ? Math.atan2(dx, dz) : this.dir[i]; this.dir[i] = turn(this.dir[i], face, 7 * DT); const s = v > .4 ? S.RUN : S.IDLE; if (this.st[i] !== s) this.st[i] = s; }
      }
      // 서로 밀어내기(세 걸음마다)
      if (st < S.AIR) { if ((i + this.tick) % 3 === 0) { let ax = 0, az = 0; const xi = this.x[i], zi = this.z[i], a0 = Math.max(0, (xi - 1.05 + 62) / CELL | 0), a1 = Math.min(GW - 1, (xi + 1.05 + 62) / CELL | 0), b0 = Math.max(0, (zi - 1.05 + 6) / CELL | 0), b1 = Math.min(GH - 1, (zi + 1.05 + 6) / CELL | 0); for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) for (let k = this.head[b * GW + a]; k >= 0; k = this.next[k]) { if (k === i || this.st[k] >= S.AIR) continue; const dx = xi - this.x[k], dz = zi - this.z[k], q = dx * dx + dz * dz; if (q < 1.1 && q > 1e-6) { const d = Math.sqrt(q), w = (1.05 - d) / d; ax += dx * w; az += dz * w; } } this.x[i] += clamp(ax * .22, -.12, .12); this.z[i] += clamp(az * .22, -.12, .12); } const dx = this.x[i] - p.x, dz = this.z[i] - p.z, d = Math.hypot(dx, dz); if (d < .95 && d > 1e-3) { this.x[i] = p.x + dx / d * .95; this.z[i] = p.z + dz / d * .95; } }
      o.x = this.x[i]; o.z = this.z[i]; this.solid(o, .35, sx, sz); this.x[i] = o.x; this.z[i] = o.z;
    }
  }
  // 조운이 맞음
  harm(dmg, fx, fz, down) {
    const p = this.p; if (p.safe > 0 || p.st === 'musou' || p.st === 'down' || this.result) return false; dmg *= this.pw.dmg; p.hp = Math.max(0, p.hp - dmg); p.musou = Math.min(100, p.musou + dmg * HERO.hurtGauge); this.combo = 0; const d = Math.hypot(p.x - fx, p.z - fz) || 1, ux = (p.x - fx) / d, uz = (p.z - fz) / d; this.say('ouch', { dmg, down, x: p.x, z: p.z }); if (down || p.hp <= 0) this.dismount();
    if (down) { p.st = 'down'; p.t = 0; p.mvx = ux * 9; p.mvz = uz * 9; p.n = 0; p.buf = null; p.dir = Math.atan2(-ux, -uz); } else if (!p.ride && p.poise <= 0 && !(p.st === 'act' && p.move.heavy)) { p.st = 'hurt'; p.t = 0; p.mvx = ux * 3; p.mvz = uz * 3; p.poise = 1.3; p.n = 0; } return true;
  }
  // ── 장수 ──
  wound(o, dmg, eff, heavy, fx, fz) {
    if (o.st === 'dead') return;
    o.hp -= dmg; o.flash = 1; o.poise += dmg; o.seen = true; this.say('spark', { x: o.x, y: 1.3, z: o.z, big: 1 }); const d = Math.hypot(o.x - fx, o.z - fz) || 1, ux = (o.x - fx) / d, uz = (o.z - fz) / d;
    if (o.hp <= 0) { o.hp = 0; o.st = 'dead'; o.t = 0; o.mv = null; o.fled = !!o.flee; o.vx = ux * 7; o.vz = uz * 7; this.kills++; this.morale = clamp(this.morale + 10, -100, 100); this.p.musou = this.p.st === 'musou' ? this.p.musou : Math.min(100, this.p.musou + 25); this.say('slain', { id: o.id, name: o.name, x: o.x, z: o.z, boss: o.boss, flee: o.flee }); if (!o.boss) { const q = { x: clamp(o.x, -MAP.x + 2, MAP.x - 2), z: clamp(o.z - 1, MAP.z0 + 2, MAP.z1 - 2), on: true }; this.solid(q, .8, q.x, q.z); this.buns.push(q); } return; }
    if (heavy >= 2 && (eff === 'blow' || eff === 'burst') && o.st !== 'down' && !(this.p.st === 'musou' && heavy < 3)) { o.st = 'down'; o.t = 0; o.mv = null; o.vx = ux * 6; o.vz = uz * 6; o.poise = 0; o.safe = 1.9; }
    else if (o.st !== 'down' && (o.poise > (o.boss ? 260 : 170) || this.p.st === 'musou')) { o.poise = 0; o.st = 'stun'; o.t = 0; o.mv = null; const q = this.p.st === 'musou' ? 0 : 2.5; o.vx = ux * q; o.vz = uz * q; }
  }
  boss(o) {
    const p = this.p, sx = o.x, sz = o.z; o.t += DT; o.flash = Math.max(0, o.flash - DT * 6); o.safe = Math.max(0, o.safe - DT); o.rest -= DT; o.run = 0; const go = (dx, dz, v) => { const d = Math.hypot(dx, dz) || 1; o.x += dx / d * v * DT; o.z += dz / d * v * DT; o.run = v; };
    if (o.st === 'dead' && o.fled) { const s = o.x < p.x ? -1 : 1; go(s, .35, 7.5); o.dir = turn(o.dir, Math.atan2(s, .35), 9 * DT); if (o.t > 2.6) o.gone = true; this.solid(o, .5, sx, sz); return; }
    if (o.st === 'dead') { if (o.t < .5) { o.x += o.vx * DT; o.z += o.vz * DT; } if (o.t > 3) o.gone = true; this.solid(o, .5, sx, sz); return; }
    if (o.leave) { go(0, -1, 6); o.dir = Math.PI; o.st = 'chase'; if (o.t > 6) o.gone = true; this.solid(o, .5, sx, sz); return; }
    if (o.st === 'stun') { o.x += o.vx * DT; o.z += o.vz * DT; o.vx *= .9; o.vz *= .9; if (o.t > .45) { o.st = 'chase'; o.t = 0; } }
    else if (o.st === 'down') { if (o.t < .45) { o.x += o.vx * DT; o.z += o.vz * DT; } if (o.t > 1.3) { o.st = 'chase'; o.t = 0; o.rest = .4; } }
    else {
      let tx = p.x, tz = p.z, tr = -2; if (o.team) { let bd = 12; tr = -1; this.near(o.x, o.z, 12, i => { if (this.team[i] || this.st[i] >= S.AIR) return; const d = Math.hypot(this.x[i] - o.x, this.z[i] - o.z); if (d < bd) { bd = d; tr = i; tx = this.x[i]; tz = this.z[i]; } }); }
      const dx = tx - o.x, dz = tz - o.z, d = Math.hypot(dx, dz), far = Math.hypot(o.x - o.hx, o.z - o.hz);
      if (o.st === 'wind' || o.st === 'swing') { const v = OMOVES[o.mv]; if (o.st === 'wind') { if (!v.ring) o.dir = turn(o.dir, Math.atan2(dx, dz), 3.2 * DT); if (o.t >= v.wind) { o.st = 'swing'; o.t = 0; o.k = 0; o.got = false; this.say('oswing', { id: o.id, mv: o.mv, x: o.x, z: o.z }); if (v.bolts) for (let k = 0; k < v.bolts; k++) this.bolts.push({ x: clamp(p.x + (k ? (this.rnd() - .5) * 11 : 0), -MAP.x, MAP.x), z: clamp(p.z + (k ? (this.rnd() - .5) * 11 : 0), this.stage.id === 'field' ? MAP.wall + 3 : MAP.z0, MAP.z1), t: -k * .16, wait: 1, r: 2.2, dmg: v.dmg }); } }
        else { if (v.step && o.t < .5) { o.x += Math.sin(o.dir) * v.step / .5 * DT; o.z += Math.cos(o.dir) * v.step / .5 * DT; } while (o.k < v.hits.length && o.t >= v.hits[o.k]) { o.k++; this.sweep(o, v); } if (o.t >= v.dur) { o.st = 'chase'; o.t = 0; o.rest = v.rest * (o.boss && o.hp < o.max / 2 ? .6 : 1) * (o.team ? 1 : this.pw.rest); } } }
      else if (o.team) { if (tr >= 0) { if (d > 2.4) go(dx, dz, o.sp); o.dir = turn(o.dir, Math.atan2(dx, dz), 7 * DT); if (d < 3 && o.rest <= 0) { o.st = 'wind'; o.t = 0; o.mv = this.rnd() < .5 ? 'slash' : 'combo'; } } else if (this.rescue.state !== 'on') { const g = this.lead(o); const gx = g[0] - o.x, gz = g[1] - o.z; if (Math.hypot(gx, gz) > 4) { go(gx, gz, o.sp * .9); o.dir = turn(o.dir, Math.atan2(gx, gz), 6 * DT); } } }
      else if (!o.hunt && (far > 26 || (d > 26 && far > 1.5) || (o.st === 'back' && far > 2))) { o.st = 'back'; go(o.hx - o.x, o.hz - o.z, o.sp * 1.2); o.dir = turn(o.dir, Math.atan2(o.hx - o.x, o.hz - o.z), 7 * DT); }
      else if (d < 19 || o.hunt) { if (!o.seen) { o.seen = true; this.say('meet', { id: o.id, name: o.name, title: o.title }); } o.st = 'chase'; o.dir = turn(o.dir, Math.atan2(dx, dz), 6 * DT); if (o.rest <= 0 && p.st !== 'down') { const can = o.moves.filter(m => OMOVES[m].need >= d); if (can.length) { let s = 0; for (const m of can) s += OMOVES[m].w; let r = this.rnd() * s, mv = can[0]; for (const m of can) { r -= OMOVES[m].w; if (r <= 0) { mv = m; break; } } o.st = 'wind'; o.t = 0; o.mv = mv; this.say('owind', { id: o.id, mv }); } } if (o.st === 'chase' && d > 2.6) { const q = o.hunt && d > 7 ? this.chasePath(o.x, o.z) : null; q ? go(q[0] - o.x, q[1] - o.z, o.sp) : go(dx, dz, o.sp * (d > 7 ? 1 : .75)); } }
      else o.st = 'idle';
    }
    const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d < 1.1 && d > 1e-3 && o.st !== 'down') { o.x = p.x + dx / d * 1.1; o.z = p.z + dz / d * 1.1; } this.solid(o, .5, sx, sz);
  }
  lead(o) { const c = this.camps.filter(c => !c.ours).sort((a, b) => Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(b.x - o.x, b.z - o.z))[0]; if (c) return [c.x, c.z - 6]; return o.z < MAP.wall + (MAP.half ?? 1.2) + 1.8 ? this.pass(o.x, o.z) : [FINAL.x - 6, FINAL.z - 8]; }
  sweep(o, v) {
    const p = this.p, R = v.ring ?? v.r, c = Math.cos((v.deg ?? 360) / 2 * Math.PI / 180), hit = (x, z) => { const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz); return d < R + .4 && (v.ring || d < 1 || (dx * Math.sin(o.dir) + dz * Math.cos(o.dir)) / d > c); };
    if (o.team) { this.near(o.x, o.z, R + 1, i => { if (!this.team[i] && hit(this.x[i], this.z[i])) this.hurt(i, 34, 'push', o.x, o.z, false); }); return; }
    if (v.ring) this.say('quake', { x: o.x, z: o.z, r: v.ring, foe: 1 }); if (!(v.once && o.got) && hit(p.x, p.z) && this.harm(v.dmg, o.x, o.z, v.down || v.push)) o.got = true;
  }
  lightning() { for (const b of this.bolts) { b.t += DT; if (!b.hit && b.t >= b.wait) { b.hit = true; this.say('bolt', { x: b.x, z: b.z, r: b.r, look: b.look }); if (Math.hypot(this.p.x - b.x, this.p.z - b.z) < b.r + .3) this.harm(b.dmg, b.x, b.z, false); } } this.bolts = this.bolts.filter(b => b.t < b.wait + .3); }
  // ── 전장마다 다른 장치: 매복, 추격대, 화살비, 불 ──
  extra(taken) {
    const p = this.p, g = this.stage;
    for (const q of this.amb) { if (q.done || (q.need === 'gate' && !this.gate)) continue; if (!q.hot && !(q.on === 't' ? this.t >= q.v : q.on === 'camp' ? taken >= q.v : q.on === 'gate' ? this.gate : q.on === 'cross' ? p.z > MAP.wall + (MAP.half ?? 1.2) + 1 : Math.hypot(p.x - q.x, p.z - q.z) < q.r)) continue; q.hot = true; // 자리가 없으면 다음 걸음에 다시
      if (this.wave(q.group === 'raid' ? G_RAID : G_HUNT, q.px ?? q.x, q.pz ?? q.z, q.n, 0, 6) < 1) continue; q.done = true; if (q.officer) this.officer(q.officer, q.px ?? q.x, q.pz ?? q.z, G_HUNT); this.say('ambush', { title: q.title, text: q.text, x: q.px ?? q.x, z: q.pz ?? q.z }); }
    if (g.chase && (this.chaseT -= DT) <= 0) { this.chaseT = g.chase.every; const have = this.count(0, G_HUNT); if (have < g.chase.max) this.wave(G_HUNT, clamp(p.x + (this.rnd() - .5) * 26, -50, 50), this.gate && p.z > MAP.wall ? Math.max(MAP.wall + (MAP.half ?? 1.2) + 4, p.z - 25) : p.z > 30 ? p.z - 26 : p.z + 28, Math.min(g.chase.n, g.chase.max - have), 0, 5); }
    const v = g.volley; if (v && (this.volT -= DT) <= 0) { this.volT = v.every; if (!(v.until === 'gate' ? this.gate : this.camps[v.until]?.ours) && p.z > v.z0 && p.z < v.z1) { for (let k = 0; k < v.n; k++) this.bolts.push({ x: clamp(p.x + (k ? (this.rnd() - .5) * 12 : 0), -MAP.x, MAP.x), z: clamp(p.z + (k ? (this.rnd() - .5) * 12 : 0), MAP.z0, MAP.z1), t: -k * .12, wait: 1.15, r: v.r, dmg: v.dmg, look: 'arrow' }); this.say('volley'); } }
    let hot = false; for (const f of this.fires) { if (!f.lit) { if (!(f.on === 'own' ? this.camps[f.v].ours : f.on === 't' ? this.t >= f.v : f.on === 'camp' ? taken >= f.v : this.gate)) continue; f.lit = true; if (!f.water) this.say('fire', { x: f.x, z: f.z, r: f.r }); else if (!this.wet) { this.wet = true; this.say('flood', { ...g.flood, x: f.x, z: f.z }); } }
      const fr = f.water ? f.r * (f.grow = Math.min(1, (f.grow ?? 0) + DT * .8)) : f.r; // 물은 번진 만큼만
      if (this.tick % 30) continue; if (!f.water && Math.hypot(p.x - f.x, p.z - f.z) < f.r) hot = true; this.near(f.x, f.z, f.r, i => { if (!this.team[i] && this.st[i] < S.AIR && Math.hypot(this.x[i] - f.x, this.z[i] - f.z) < fr) this.hurt(i, 15, '', f.x, f.z, true); }); }
    if (hot && p.safe <= 0 && p.st !== 'musou') { p.hp = Math.max(0, p.hp - 18 * this.pw.dmg); this.say('burn', { x: p.x, z: p.z }); }
  }
  // 지키기: 문이 열린 때부터 잰다. 물결은 시간표대로, 지킬 선을 넘은 병사는 세고 지운다(leak명째에 짐)
  holding(h) {
    this.holdT += DT; for (let i = 0; i < N; i++) if (this.st[i] && this.st[i] < S.AIR && !this.team[i] && this.z[i] < h.line) { this.st[i] = S.FREE; this.drop(i); this.leaked++; this.say('leak', { n: this.leaked, of: h.leak }); }
    if ((this.finalT -= DT) <= 0) { const k = Math.min(1, this.holdT / h.t); this.finalT = h.every[0] + (h.every[1] - h.every[0]) * k; if (this.holdT < h.t - 4) this.wave(G_FINAL, (this.rnd() - .5) * 30, MAP.wall + (MAP.half ?? 1.2) + 26, Math.round(h.n[0] + (h.n[1] - h.n[0]) * k), 0, 7); }
    for (const q of this.cast) if (!q.done && this.holdT >= q.t) { q.done = true; this.officer(q.id, 0, MAP.wall + (MAP.half ?? 1.2) + 16, G_HUNT); const c = this.stage.cast[q.id]; this.say('ambush', { title: c.name, text: q.text, x: 0, z: MAP.wall + 16 }); }
  }
  // ── 전장의 일 ──
  events() {
    const p = this.p, r = this.rescue, g = this.stage, alive = id => this.officers.some(o => o.id === id && o.st !== 'dead'), taken = this.camps.filter(c => c.ours).length;
    // 구출: 한 번만. 같은 걸음이면 성공이 먼저
    if (r.state === 'wait' && !this.gate && (this.t >= RESCUE.at || taken)) { r.state = 'on'; this.officer(RESCUE.foe, RESCUE.x + 5, RESCUE.z + 4, G_SIEGE); this.lord = this.officer(RESCUE.lord, RESCUE.x, RESCUE.z, G_ALLY, 1); this.wave(G_SIEGE, RESCUE.x, RESCUE.z, RESCUE.siege, 0, 9); this.say('rescue'); }
    else if (r.state === 'on') { r.left -= DT; if (!alive(RESCUE.foe)) { r.state = 'done'; this.morale = clamp(this.morale + 15, -100, 100); if (p.hp > 0) p.hp = Math.min(HERO.hp, p.hp + HERO.hp * .4); this.say('saved'); } else if (r.left <= 0) { r.state = 'lost'; this.morale = clamp(this.morale - 15, -100, 100); if (this.lord) { this.lord.leave = true; this.lord.t = 0; } this.say('lost'); } }
    for (const c of this.camps) if (!c.ours) { c.open = !alive(c.officer) && !(g.order && this.camps.some(q => q.id < c.id && !q.ours)); if (c.via && !c.in && (Math.hypot(p.x - c.via[0], p.z - c.via[1]) < 5 || Math.hypot(p.x - c.x, p.z - c.z) < c.r)) c.in = true; if (c.open && p.hp > 0 && Math.hypot(p.x - c.x, p.z - c.z) < c.r) { c.hold += DT; if (c.hold >= HOLD) { c.ours = true; this.morale = clamp(this.morale + 20, -100, 100); this.say('taken', { id: c.id, name: c.name }); if (c.gift) { if (c.gift === 'sword') { p.edge = 1.2; p.musou = 100; } else if (c.gift === 'child') p.child = true; this.say('gift', { gift: c.gift }); } this.wave(G_ALLY, c.x, c.z, 12, 1, 6); } } }
    if (!this.gate && this.camps.every(c => c.ours)) { this.gate = true; const fx = FINAL.fx ?? FINAL.x, fz = FINAL.fz ?? FINAL.z; this.came = true; FINAL.officers.forEach(id => this.officer(id, fx, fz, G_FINAL)); [FINAL.friend ?? []].flat().forEach((id, k) => this.officer(id, FINAL.x + (k % 2 ? -7 : 7), MAP.wall + (MAP.half ?? 1.2) + 5, G_ALLY, 1)); this.wave(G_FINAL, fx, fz - 4, FINAL.quota, 0, 14); this.finalT = 9; this.say('gate'); }
    // 증원: 습격 → 본영 → 조운 가까운 거점 순
    if (RAID && (this.raidT -= DT) <= 0) { this.wave(G_RAID, (this.rnd() - .5) * 60, 52, Math.min(RAID.max, RAID.size + this.raidN * RAID.grow), 0, 6); this.raidN++; this.raidT = Math.max(RAID.fastest, RAID.every - this.raidN * 1.5); this.say('raid'); }
    if (this.gate && !g.hold && (this.finalT -= DT) <= 0) { this.finalT = 4; const n = FINAL.quota - this.count(0, G_FINAL), s = this.rnd() < .5 ? -1 : 1; if (n > 8) this.wave(G_FINAL, (FINAL.fx ?? FINAL.x) + s * (14 + this.rnd() * 10), (FINAL.fz ?? FINAL.z) + (this.rnd() - .3) * 16, Math.min(18, n), 0, 5); }
    if (this.tick % 30 === 0) for (const c of [...this.camps].sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))) { if (c.ours) continue; c.wave -= .5; const n = c.quota - this.count(0, c.id); if (c.wave <= 0 && n > 8) { c.wave = 4.5; const s = this.rnd() < .5 ? -1 : 1; this.wave(c.id, c.x + s * (c.r + 3), c.z + (this.rnd() - .3) * 14, Math.min(16, n), 0, 4); } }
    if ((this.allyT -= DT) <= 0) { this.allyT = 9; if (this.count(1) < (g.ally?.max ?? 26) + this.camps.filter(c => c.ours).length * 4) this.wave(G_ALLY, 0, 4, 5, 1, 4); }
    if (g.hold && this.gate) this.holding(g.hold);
    this.extra(taken); let n = 0; if (BASE) { this.near(BASE.x, BASE.z, BASE.r, i => { if (!this.team[i] && this.st[i] < S.AIR && Math.hypot(this.x[i] - BASE.x, this.z[i] - BASE.z) < BASE.r) n++; }); } this.siege = n; if (n) this.base = Math.max(0, this.base - Math.min(1, n * .08) * DT * (this.t > 900 ? 3 : 1));
    const why = p.hp <= 0 ? 'hero' : BASE && this.base <= 0 ? 'base' : g.limit && this.t >= g.limit.t ? 'late' : g.hold && this.leaked >= g.hold.leak ? 'leak' : '', done = this.gate && (g.hold ? this.holdT >= g.hold.t : g.goal === 'exit' ? Math.hypot(p.x - FINAL.x, p.z - FINAL.z) < FINAL.r : this.came && !FINAL.officers.some(alive));
    if (why || done) { this.result = { win: !why, ...(why && { why }), t: this.t, kills: this.kills }; this.say('end', this.result); }
  }
}

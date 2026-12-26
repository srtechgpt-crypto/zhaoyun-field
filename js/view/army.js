// 캐릭터 그리기. 병사: 뼈 자세를 그림 한 장에 구워 두고 수백 명을 한 번에. 장수: 자세를 매 장면 계산해 부드럽게 섞음
import * as THREE from '../../vendor/three/three.module.min.js';
import { U, LIGHT, END, mat } from './light.js'; import { loadHero, HERO_FRAG } from './hero.js';
import { S, N } from '../sim/battle.js';
import { MOVES, MUSOU, HERO, KIND, OMOVES } from '../sim/data.js';
const M4 = THREE.Matrix4, V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, FPS = 30;
export async function loadPack(base = 'assets/', on = () => { }) {
  const get = async (f, k) => { const r = await fetch(base + f); if (!r.ok) throw Error(f + ' 받기 실패 ' + r.status); return r[k](); };
  const [j, bin, img, hero] = await Promise.all([get('army.json', 'json'), get('army.bin', 'arrayBuffer').then(b => (on(.7), b)), get('atlas.webp', 'blob').then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })), loadHero(get)]);
  const map = new THREE.Texture(img); map.flipY = false; map.colorSpace = THREE.SRGBColorSpace; map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter; map.anisotropy = 4; map.needsUpdate = true;
  const A = (T, [o, n]) => new T(bin, o, n), geo = {};
  for (const [k, m] of Object.entries(j.models)) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(A(Float32Array, m.pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(A(Int8Array, m.nor), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(A(Uint16Array, m.uv), 2, true)); g.setAttribute('tint', new THREE.BufferAttribute(A(Uint8Array, m.col), 4, true)); g.setAttribute('bi', new THREE.BufferAttribute(A(Uint8Array, m.bi), 4)); g.setAttribute('bw', new THREE.BufferAttribute(A(Uint8Array, m.bw), 4, true)); g.setIndex(new THREE.BufferAttribute(A(Uint16Array, m.idx), 1)); g.boundingSphere = new THREE.Sphere(new V3(), 1e4); geo[k] = g; }
  const clips = {}; for (const [k, c] of Object.entries(j.clips)) clips[k] = { f: c.f, len: (c.f - 1) / FPS, q: A(Int16Array, c.q), hip: A(Float32Array, c.hip) };
  geo.zhaoyun = hero.geo; geo.w_dragon = hero.spear; return { hero: hero.un, bones: j.bones, parent: j.parent, bind: j.bind, inv: j.inv.map(a => new M4().fromArray(a)), geo, clips, map, B: j.bones.length };
}
// ── 자세 계산기 ──
export class Pose {
  constructor(pack) { this.k = pack; const B = pack.B; this.q = new Float32Array(B * 4); this.hip = new Float32Array(3); this.from = new Float32Array(B * 4); this.fromHip = new Float32Array(3); this.mix = 1; this.dur = .1; this.world = Array.from({ length: B }, () => new M4()); this.skin = Array.from({ length: B }, () => new M4()); this.hipI = pack.bones.indexOf('pelvis'); this.name = ''; }
  sample(name, t, loop) { const c = this.k.clips[name], B = this.k.B; let f = loop ? ((t % c.len) + c.len) % c.len * FPS : cl(t * FPS, 0, c.f - 1); const a = Math.min(c.f - 1, f | 0), b = Math.min(c.f - 1, a + 1), w = f - a, q = this.q; for (let i = 0; i < B * 4; i += 4) { const x = a * B * 4 + i, y = b * B * 4 + i, s = c.q[x] * c.q[y] + c.q[x + 1] * c.q[y + 1] + c.q[x + 2] * c.q[y + 2] + c.q[x + 3] * c.q[y + 3] < 0 ? -1 : 1; for (let e = 0; e < 4; e++) q[i + e] = (c.q[x + e] * (1 - w) + c.q[y + e] * w * s) / 32767; } for (let e = 0; e < 3; e++) this.hip[e] = c.hip[a * 3 + e] * (1 - w) + c.hip[b * 3 + e] * w; }
  // 동작이 바뀌면 지금 자세에서 이어서 섞는다
  play(key, name, t, loop, dt, fade = .1) { if (key !== this.name) { if (this.name) { this.from.set(this.q); this.fromHip.set(this.hip); this.mix = 0; this.dur = fade; } this.name = key; } this.sample(name, t, loop); if (this.mix < 1) { this.mix = Math.min(1, this.mix + dt / this.dur); const w = this.mix * this.mix * (3 - 2 * this.mix), q = this.q, o = this.from; for (let i = 0; i < q.length; i += 4) { const s = q[i] * o[i] + q[i + 1] * o[i + 1] + q[i + 2] * o[i + 2] + q[i + 3] * o[i + 3] < 0 ? -1 : 1; for (let e = 0; e < 4; e++) q[i + e] = o[i + e] * s * (1 - w) + q[i + e] * w; } for (let e = 0; e < 3; e++) this.hip[e] = this.fromHip[e] * (1 - w) + this.hip[e] * w; } }
  solve() { const { k, q } = this, Q = Pose.Q, P = Pose.P, L = Pose.L; for (let i = 0; i < k.B; i++) { const b = k.bind[i]; Q.set(q[i * 4], q[i * 4 + 1], q[i * 4 + 2], q[i * 4 + 3]).normalize(); i === this.hipI ? P.fromArray(this.hip) : P.set(b[0], b[1], b[2]); L.compose(P, Q, Pose.ONE); k.parent[i] < 0 ? this.world[i].copy(L) : this.world[i].multiplyMatrices(this.world[k.parent[i]], L); this.skin[i].multiplyMatrices(this.world[i], k.inv[i]); } return this; }
}
Pose.Q = new THREE.Quaternion(); Pose.P = new V3(); Pose.L = new M4(); Pose.ONE = new V3(1, 1, 1);
// ── 병사 자세 그림 ──
const BAKE = ['Sword_Idle', 'Shield_Idle_Loop', 'Jog_Fwd_Loop', 'Walk_Loop', 'Sword_Lunge', 'Sword_Attack', 'Chop', 'Hit_Chest', 'Hit_Head', 'Death_Knockback', 'Death_Collapse'];
function bake(pack) { const row = {}; let H = 0; for (const n of BAKE) { row[n] = H; H += pack.clips[n].f; } const W = pack.B * 3, d = new Float32Array(W * H * 4), p = new Pose(pack); for (const n of BAKE) for (let f = 0; f < pack.clips[n].f; f++) { p.sample(n, f / FPS, false); p.solve(); for (let b = 0; b < pack.B; b++) { const e = p.skin[b].elements, o = ((row[n] + f) * W + b * 3) * 4; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) d[o + r * 4 + c] = e[c * 4 + r]; } } const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return { row, t }; }
const FRAG = `precision highp float; uniform sampler2D map; varying vec2 vU; varying vec4 vT; varying vec3 vN, vP; varying float vF; ${LIGHT}
void main(){ vec4 m = texture2D(map, vU); if (m.a < .45) discard; if (vF < 0.) { vec2 g = floor(mod(gl_FragCoord.xy, 4.)); float b = mod(g.x*2. + g.y*3. + floor(g.y*.5)*2. + g.x*g.y*5., 16.) / 16.; if (b < -vF*.5) discard; } vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float ao = .55 + .45 * smoothstep(0., 1.25, vP.y); vec3 c = lit(m.rgb * vT.rgb * vT.rgb, N, vP, vT.a * vT.a, ao); c = mix(c, vec3(1.7,1.25,.8), max(vF,0.) * .36); gl_FragColor = vec4(haze(c, vP), 1.); ${END} }`;
const SHV = 'vec3 flat_(vec3 p){ return vec3(p.x - uSun.x / uSun.y * max(p.y,0.) , .03, p.z - uSun.z / uSun.y * max(p.y,0.)); }';
export const shadowOf = v => mat({ ...v, fragmentShader: 'void main(){ gl_FragColor = vec4(.07,.05,.09,.46); }', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, stencilWrite: true, stencilRef: 0, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.IncrementStencilOp, side: THREE.DoubleSide });
export class Crowd {
  constructor(scene, pack) {
    const { row, t } = this.b = bake(pack); this.pack = pack; this.prev = new Float32Array(N); this.key = new Uint8Array(N); this.t0 = new Float32Array(N); this.sets = [];
    const VERT = sh => `precision highp float; uniform sampler2D bones; attribute vec4 tint, bi, bw, iP, iA, iC; varying vec2 vU; varying vec4 vT; varying vec3 vN, vP; varying float vF; ${sh ? 'uniform vec3 uSun; ' + SHV : ''}
      mat4 B(float r, float b){ int y = int(r), x = int(b) * 3; vec4 p = texelFetch(bones, ivec2(x,y), 0), q = texelFetch(bones, ivec2(x+1,y), 0), s = texelFetch(bones, ivec2(x+2,y), 0); return mat4(p.x,q.x,s.x,0., p.y,q.y,s.y,0., p.z,q.z,s.z,0., p.w,q.w,s.w,1.); }
      mat4 K(float r){ mat4 m = B(r, bi.x) * bw.x + B(r, bi.y) * bw.y; ${sh ? 'm /= max(bw.x + bw.y, .01);' : 'if (bw.z > .01) m += B(r, bi.z) * bw.z; if (bw.w > .01) m += B(r, bi.w) * bw.w;'} return m; }
      void main(){ mat4 m = iA.z < .001 ? K(iA.x) : K(iA.x) * (1. - iA.z) + K(iA.y) * iA.z; vec3 p = (m * vec4(position,1.)).xyz * iC.w, n = mat3(m) * normal; float a = iC.z, s = sin(a), c = cos(a); p.y -= .9; p.yz = mat2(c,s,-s,c) * p.yz; n.yz = mat2(c,s,-s,c) * n.yz; p.y += .9; s = sin(iP.w); c = cos(iP.w); p.xz = vec2(p.x*c + p.z*s, -p.x*s + p.z*c); n.xz = vec2(n.x*c + n.z*s, -n.x*s + n.z*c); p += iP.xyz;
      ${sh ? 'gl_Position = projectionMatrix * viewMatrix * vec4(flat_(p), 1.);' : 'vU = uv; vT = vec4(tint.rgb * (.88 + .2 * iC.x), tint.a); vF = iC.y > .01 ? -iC.y*2. : iA.w; vN = n; vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p,1.);'} }`;
    const un = { bones: { value: t }, map: { value: pack.map } }, body = mat({ uniforms: un, vertexShader: VERT(0), fragmentShader: FRAG, side: THREE.DoubleSide }), sh = shadowOf({ uniforms: un, vertexShader: VERT(1) });
    const add = (g, m, order) => { const q = new THREE.InstancedBufferGeometry(); q.index = g.index; for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); const at = ['iP', 'iA', 'iC'].map(n => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage); q.setAttribute(n, a); return a; }); const o = new THREE.Mesh(q, m); o.frustumCulled = false; o.renderOrder = order; scene.add(o); return { o, q, at, n: 0 }; };
    KIND.forEach(k => { this.sets.push({ near: add(pack.geo[k.name], body, 2), far: add(pack.geo[k.name + '_far'], body, 2), sh: add(pack.geo[k.name + '_far'], sh, 1) }); });
    this.row = row; this.nearR = 17; this.shadowR = 46;
  }
  // 병사 상태 → 동작과 장면
  frame(b, i, time) {
    const k = b.kind[i], st = b.st[i], t = b.tm[i], c = this.pack.clips, saber = k === 2 || k === 3; let n, f, loop = false;
    if (st === S.RUN) { n = b.sp[i] < 2.4 ? 'Walk_Loop' : 'Jog_Fwd_Loop'; f = (time * (n === 'Walk_Loop' ? .75 + b.sp[i] * .25 : .55 + b.sp[i] * .14) + i * .37); loop = true; } else if (st === S.IDLE) { n = k === 4 ? 'Shield_Idle_Loop' : 'Sword_Idle'; f = time * (1 + (i % 5) * .08) + i * .61; loop = true; }
    else if (st === S.WIND) { n = saber ? 'Sword_Attack' : 'Sword_Lunge'; f = (1 - (1 - cl(t / KIND[k].wind)) ** 2) * (saber ? .27 : .25); } else if (st === S.SWING) { n = saber ? 'Sword_Attack' : 'Sword_Lunge'; f = (saber ? .27 : .25) + t * 1.35; }
    else if (st === S.STUN) { n = b.hp[i] <= 0 ? 'Death_Collapse' : i % 2 ? 'Hit_Chest' : 'Hit_Head'; f = t * (b.hp[i] <= 0 ? .9 : 1); } else if (st === S.AIR) { n = 'Death_Knockback'; f = Math.min(.42, .06 + t * .7); } else if (st === S.DOWN) { n = 'Death_Knockback'; f = .45 + t * 2; } else if (st === S.RISE) { n = 'Death_Knockback'; f = .83 * (1 - cl(t / .5)); }
    else { n = this.key[i] === 9 ? 'Death_Collapse' : 'Death_Knockback'; f = n === 'Death_Collapse' ? .32 + t : .45 + t * 2; }
    const l = c[n].len; f = loop ? f % l : cl(f, 0, l - .001); return [n, f * FPS];
  }
  draw(b, cam, time, dt, quality) {
    const cx = cam.position.x, cz = cam.position.z, D = cam.getWorldDirection(Pose.P), p = b.p, nr = this.nearR * quality, sr = this.shadowR * quality; for (const s of this.sets) s.near.n = s.far.n = s.sh.n = 0; this.shown = 0;
    for (let i = 0; i < N; i++) { const st = b.st[i]; if (!st) { this.key[i] = 0; continue; } if (st === S.STUN && b.hp[i] <= 0) this.key[i] = 9; else if (st !== S.DEAD) { const w = st * 10 + 1; if (this.key[i] !== w) { if (this.key[i]) { this.prev[i] = this.last?.[i] ?? 0; this.t0[i] = this.key[i] === 9 ? 1 : 0; } else this.t0[i] = 1; this.key[i] = w; } }
      const [n, f] = this.frame(b, i, time), r0 = this.row[n], a = r0 + (f | 0), z = Math.min(r0 + this.pack.clips[n].f - 1, a + 1); (this.last ??= new Float32Array(N))[i] = a; let A = a, B = z, w = f - (f | 0); if (this.t0[i] < 1) { this.t0[i] = Math.min(1, this.t0[i] + dt / .1); A = this.prev[i]; B = a; w = this.t0[i]; }
      const x = b.x[i], zz = b.z[i], dx = x - cx, dz = zz - cz, along = dx * D.x + dz * D.z; if (along < -2.5) continue; const d = Math.hypot(x - p.x, zz - p.z); const side = Math.abs(dx * D.z - dz * D.x); if (side > along * 1.25 + 5) continue; this.shown++; const hd = (p.x - cx) * D.x + (p.z - cz) * D.z, fade = cl((hd - .9 - along) / 1.2) * cl((1.7 - side) / .6) * (this.clear ? 1 : .85);
      const sink = st === S.DEAD ? Math.max(0, b.tm[i] - 1.15) * 1.1 : 0, tilt = st === S.AIR ? -cl(b.tm[i] * 2.4, 0, 1.15) * (b.y[i] > .5 ? 1 : b.y[i] * 2) : 0, s = this.sets[b.kind[i]], size = b.kind[i] === 3 ? 1.12 : .97 + (i % 7) * .012;
      const put = (q, y) => { const o = q.n++ * 4; q.at[0].array.set([x, y, zz, b.dir[i]], o); q.at[1].array.set([A, B, w, b.flash[i]], o); q.at[2].array.set([(i * 37 % 11) / 11, fade, tilt, size], o); };
      put(d < nr ? s.near : s.far, b.y[i] - sink); if (d < sr && !sink) put(s.sh, b.y[i]); }
    for (const s of this.sets) for (const q of [s.near, s.far, s.sh]) { q.q.instanceCount = q.n; q.o.visible = q.n > 0; if (q.n) for (const a of q.at) { a.clearUpdateRanges(); a.addUpdateRange(0, q.n * 4); a.needsUpdate = true; } }
  }
}
// ── 장수 ──
const GRIP = new M4().makeTranslation(-.775, 1.413, -.07);
export class Figure {
  constructor(scene, pack, model, weapon, twin) {
    this.pack = pack; this.pose = new Pose(pack); this.root = new M4(); const un = this.un = { map: { value: pack.map }, sk: { value: this.pose.skin }, rt: { value: this.root }, fl: { value: 0 } }, B = pack.B, real = model === 'zhaoyun'; if (real) Object.assign(un, pack.hero);
    const V = (sh, rigid) => `precision highp float; attribute vec4 tint, bi, bw; ${real ? 'attribute float kind; varying float vK;' : ''} uniform mat4 ${rigid ? '' : `sk[${B}], `}rt; uniform float fl; varying vec2 vU; varying vec4 vT; varying vec3 vN, vP; varying float vF; ${sh ? 'uniform vec3 uSun; ' + SHV : ''} void main(){ mat4 m = ${rigid ? 'rt' : 'rt * (sk[int(bi.x)]*bw.x + sk[int(bi.y)]*bw.y + sk[int(bi.z)]*bw.z + sk[int(bi.w)]*bw.w)'}; vec3 p = (m * vec4(position,1.)).xyz; ${sh ? 'gl_Position = projectionMatrix * viewMatrix * vec4(flat_(p),1.);' : (real ? 'vK = kind;' : '') + 'vU = uv; vT = tint; vF = fl; vN = mat3(m) * normal; vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p,1.);'} }`;
    this.parts = []; const add = (g, u, rigid) => { for (const sh of [0, 1]) { const m = sh ? shadowOf({ uniforms: u, vertexShader: V(1, rigid) }) : mat({ uniforms: u, vertexShader: V(0, rigid), fragmentShader: real ? HERO_FRAG : FRAG, side: THREE.DoubleSide }), o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = sh ? 1 : 2; scene.add(o); this.parts.push(o); } };
    add(pack.geo[model], un); this.hand = ['hand_r', ...(twin ? ['hand_l'] : [])].map(h => { const i = pack.bones.indexOf(h), w = new M4(); add(pack.geo['w_' + weapon], { ...un, rt: { value: w } }, true); const g = GRIP.clone(); if (h === 'hand_l') g.elements[12] *= -1; return { i, w, off: pack.inv[i].clone().multiply(g) }; }); this.scene = scene;
  }
  set(x, y, z, dir, scale = 1, tilt = 0) { this.root.makeRotationY(dir); if (tilt) this.root.multiply(Pose.L.makeTranslation(0, .9, 0)).multiply(new M4().makeRotationX(tilt)).multiply(new M4().makeTranslation(0, -.9, 0)); this.root.scale(Pose.P.set(scale, scale, scale)); this.root.setPosition(x + this.root.elements[12] - 0, y + this.root.elements[13], z + this.root.elements[14]); this.pose.solve(); for (const h of this.hand) h.w.multiplyMatrices(this.root, this.pose.world[h.i]).multiply(h.off); }
  tip(out, l) { return out.set(0, 0, l).applyMatrix4(this.hand[0].w); }
  show(v) { for (const o of this.parts) o.visible = v; }
  remove() { for (const o of this.parts) { this.scene.remove(o); o.material.dispose(); } }
}
// 조운의 동작 고르기
export function heroPose(f, p, time, dt, end) {
  const P = f.pose; let spin = 0;
  if (end) { P.play('win', 'Sword_Slam_Charged', Math.min(.78, end * .9), false, dt, .25); return 0; }
  if (p.st === 'act') { const v = p.move, [n, c0, r] = v.clip; let t = c0 + p.t * r; if (v.flurry) { const a = v.hit.findIndex(h => h > p.t), i = a < 0 ? v.hit.length : a, h0 = i ? v.hit[i - 1] : 0, h1 = v.hit[Math.min(i, v.hit.length - 1)]; t = i >= v.hit.length ? .4 + (p.t - h0) * 1.2 : .22 + .2 * Math.sin(cl((p.t - h0) / Math.max(.01, h1 - h0)) * Math.PI / 2) ** 2; } if (v.spin) { const h = v.hit[0], e = v.spin > 1 ? .62 : .42; spin = Math.PI * 2 * v.spin * (1 - (1 - cl(p.t / e)) ** 1.7) * -1; } P.play(p.mid + p.id0, n, t, false, dt, .06); }
  else if (p.st === 'musou') { if (p.t < MUSOU.len) { const L = ['Sword_Combo_A', 'Sword_Sweep', 'Sword_Combo_B', 'Sword_Lunge'], k = p.t / .4 | 0, q = p.t % .4; P.play('m' + k, L[k % 4], [.05, .2, .05, .1][k % 4] + q * 1.25, false, dt, .06); spin = -p.t * 15.7; } else P.play('mf', 'Sword_Slam_Charged', .55 + (p.t - MUSOU.len) * 1.4, false, dt, .08); }
  else if (p.st === 'dodge') P.play('dodge', 'Roll', .08 + p.t / HERO.dodgeT * 1.0, false, dt, .05); else if (p.st === 'hurt') P.play('hurt', 'Hit_Chest', p.t * 1.1, false, dt, .05); else if (p.st === 'down') P.play('down', 'Death_Knockback', p.t < .72 ? p.t * 1.6 : .83 * (1 - (p.t - .72) / .43), false, dt, .05);
  else if (p.sp > .5) { const run = p.sp > 5; P.play(run ? 'run' : 'jog', run ? 'Sprint_Loop' : 'Jog_Fwd_Loop', time * (run ? 1.12 : .6 + p.sp * .1), true, dt, .14); } else P.play('idle', 'Sword_Idle', time, true, dt, .2);
  return spin;
}
const OSWING = { slash: ['Sword_Combo_A', .1], combo: ['Sword_Combo_A', .1], big: ['Sword_Slam', .42], rush: ['Sword_Dash', .16], bolts: ['Sword_Slam_Charged', .85], gale: ['Sword_Sweep', .34] };
export function officerPose(f, o, time, dt) {
  const P = f.pose; if (o.st === 'dead') { P.play('dead', 'Death01', .25 + o.t * 1.15, false, dt, .08); return 0; } if (o.st === 'stun') { P.play('stun' + (o.t < dt * 1.5 ? time : ''), 'Hit_Head', o.t, false, dt, .05); return 0; }
  if (o.st === 'down') { P.play('down', 'Death_Knockback', o.t < .85 ? o.t * 1.5 : .83 * (1 - (o.t - .85) / .45), false, dt, .05); return 0; }
  if (o.st === 'wind') { const [n, c] = OSWING[o.mv]; P.play('w' + o.mv, n, c * (1 - (1 - cl(o.t / OMOVES[o.mv].wind)) ** 2), false, dt, .15); return 0; }
  if (o.st === 'swing') { const [n, c] = OSWING[o.mv]; if (o.mv === 'combo' && o.t > .3) { const b = o.t > .7; P.play('c' + b, b ? 'Sword_Combo_C' : 'Sword_Combo_B', b ? .48 + (o.t - .7) : .08 + (o.t - .3), false, dt, .08); } else P.play('s' + o.mv, n, c + o.t * 1.1, false, dt, .04); return o.mv === 'gale' ? -o.t * 9 : 0; }
  if (o.run > .5) P.play('run', o.run > 3 ? 'Jog_Fwd_Loop' : 'Walk_Loop', time * (o.run > 3 ? 1.2 : 1), true, dt, .15); else P.play('idle', 'Sword_Idle', time + .5, true, dt, .2); return 0;
}
// ── 뒷머리와 푸른 띠: 작은 천 계산 ──
export class Mane {
  constructor(scene, fig) {
    const W = this.W = 9, H = this.H = 13; this.fig = fig; this.bone = fig.pack.bones.indexOf('Head'); this.chest = fig.pack.bones.indexOf('spine_03'); this.p = Array.from({ length: W * H }, () => new V3()); this.o = this.p.map(v => v.clone()); this.ready = false; const g = this.g = new THREE.PlaneGeometry(1, 1, W - 1, H - 1); g.boundingSphere = new THREE.Sphere(new V3(), 1e4);
    const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d'), R = (i => () => (i = i * 16807 % 2147483647) / 2147483647)(77); x.lineCap = 'round';
    for (let i = 0; i < 420; i++) { const a = R(), e = Math.abs(a - .5) * 2, l = 512 * (1 - e * e * .30 - R() * .26), X = 14 + a * 228, w = (R() - .5) * 26, g = 20 + R() ** 3 * 62; x.strokeStyle = `rgb(${g},${g * .97 | 0},${g * 1.06 | 0})`; for (let k = 0; k < 10; k++) { const q = j => X + Math.sin(j * .5 + a * 5) * 5 + w * (j / 10) ** 2; x.lineWidth = 3.4 * (1 - (k / 10) ** 3) + .5; x.beginPath(); x.moveTo(q(k), l * k / 10); x.lineTo(q(k + 1), l * (k + 1) / 10); x.stroke(); } }
    for (const [X, l] of [[92, 440], [150, 476]]) { const P = () => { x.beginPath(); x.moveTo(X, -4); x.lineTo(X + 20, -4); x.lineTo(X + 22, l - 22); x.lineTo(X + 10, l); x.lineTo(X - 2, l - 14); x.closePath(); }; P(); x.fillStyle = '#2f5f9e'; x.fill(); x.lineWidth = 2; x.strokeStyle = '#b99b5c'; x.stroke(); x.strokeStyle = 'rgba(190,205,225,.35)'; x.lineWidth = 1; for (let y = 16; y < l - 30; y += 22) { x.beginPath(); x.arc(X + 10, y, 5, y % 3, y % 3 + 4.4); x.stroke(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    this.m = new THREE.Mesh(g, mat({ uniforms: { map: { value: t } }, side: THREE.DoubleSide, vertexShader: 'varying vec2 vU; varying vec3 vN, vP; void main(){ vU = uv; vN = normal; vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position,1.); }', fragmentShader: `precision highp float; uniform sampler2D map; varying vec2 vU; varying vec3 vN, vP; ${LIGHT} void main(){ vec4 m = texture2D(map, vU); if (m.a < .4) discard; vec3 N = normalize(vN); if (dot(N, uEye - vP) < 0.) N = -N; gl_FragColor = vec4(haze(lit(m.rgb, N, vP, .06, .8), vP), 1.); ${END} }` })); this.m.frustumCulled = false; this.m.renderOrder = 2; scene.add(this.m); this.acc = 0;
  }
  step(dt, time) {
    const { W, H, p, o } = this, M = Pose.L.multiplyMatrices(this.fig.root, this.fig.pose.skin[this.bone]).clone(), v = new V3(), C = this.fig.root.clone().multiply(this.fig.pose.skin[this.chest]), c0 = new V3(0, 1.2, -.02).applyMatrix4(C), c1 = new V3(0, 1.5, -.03).applyMatrix4(C), back = new V3(0, 0, -1).transformDirection(this.fig.root), hip = new V3().setFromMatrixPosition(this.fig.pose.world[this.fig.pose.hipI]).applyMatrix4(this.fig.root); const top = i => { const a = (i / (W - 1) - .5) * 2; return v.set(a * .045, 1.74 - a * a * .01, -.128 + a * a * .02).applyMatrix4(M); }, right = new V3(1, 0, 0).transformDirection(this.fig.root), Y0 = c0.y, Y1 = hip.y;
    if (!this.ready || p[0].distanceTo(top(0)) > 4) { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { p[j * W + i].copy(top(i)); p[j * W + i].y -= j * .062; o[j * W + i].copy(p[j * W + i]); } this.ready = true; }
    this.acc = Math.min(this.acc + dt, .05); while (this.acc >= 1 / 90) { this.acc -= 1 / 90; const wx = Math.sin(time * 2.1) * .9 + .6, wz = Math.cos(time * 1.7) * .7 + .4;
      for (let k = W; k < W * H; k++) { const a = p[k], b = o[k]; v.copy(a); a.x += (a.x - b.x) * .955 + wx * .00022; a.y += (a.y - b.y) * .955 - 9.8 * .00024; a.z += (a.z - b.z) * .955 + wz * .00022; b.copy(v); } for (let i = 0; i < W; i++) p[i].copy(top(i));
      for (let it = 0; it < 5; it++) { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; if (i < W - 1) this.link(k, k + 1, .0115 + j * .0016, j === 0); if (j < H - 1) this.link(k, k + W, .062, j === 0); }
        for (let k = W; k < W * H; k++) { // 몸통 축에서 등 쪽으로 옷 두께만큼은 늘 바깥에 둔다(허리 아래는 옷자락이라 더 두껍다)
          const a = p[k], w = Math.max(0, Math.min(1, (a.y - Y1) / Math.max(.1, Y0 - Y1))), u = Math.max(0, Math.min(1, (a.y - Y0) / Math.max(.08, c1.y - Y0))), X = hip.x + (c0.x - hip.x) * w + (c1.x - c0.x) * u, Z = hip.z + (c0.z - hip.z) * w + (c1.z - c0.z) * u, s = ((a.x - X) * right.x + (a.z - Z) * right.z) / .62, q = (a.x - X) * back.x + (a.z - Z) * back.z, need = k < W * 3 ? 0 : (.27 - .12 * w - .06 * u) * Math.sqrt(Math.max(0, 1 - s * s)); if (q < need) { a.x += back.x * (need - q); a.z += back.z * (need - q); } if (a.y < .05) a.y = .05; } } }
    const P = this.g.attributes.position; for (let k = 0; k < W * H; k++) P.setXYZ(k, p[k].x, p[k].y, p[k].z); P.needsUpdate = true; this.g.computeVertexNormals();
  }
  link(a, b, l, pin) { const A = this.p[a], B = this.p[b], x = B.x - A.x, y = B.y - A.y, z = B.z - A.z, d = Math.sqrt(x * x + y * y + z * z) || 1e-4, f = (d - l) / d * (pin ? 1 : .5); if (!pin) { A.x += x * f; A.y += y * f; A.z += z * f; } if (!(pin && b < this.W)) { B.x -= x * f; B.y -= y * f; B.z -= z * f; } }
}

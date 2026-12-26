// 백마: 뼈 행렬을 미리 구워 둔 동작(질주·걷기·서기)을 섞어 그린다. 올라탈 때 달려오고, 내리면 앞으로 달려가 사라진다
import * as THREE from '../../vendor/three/three.module.min.js';
import { mat } from './light.js'; import { HERO_FRAG, heroGeo } from './hero.js'; import { shadowOf, SHV } from './army.js';
const M4 = THREE.Matrix4, V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export async function loadHorse(get) { const [j, bin] = await Promise.all([get('horse.json', 'json'), get('horse.bin', 'arrayBuffer')]); const clips = {}; for (const [k, c] of Object.entries(j.clips)) clips[k] = { f: c.f, len: c.len, m: new Float32Array(bin, c.at[0], c.at[1]) }; return { geo: heroGeo(j, bin), clips, bones: j.bones, seat: new V3(...j.seat), back: j.back }; }
export class Horse {
  constructor(scene, pack) {
    const h = this.h = pack.horse, B = h.bones; this.sk = Array.from({ length: B }, () => new M4()); this.root = new M4(); this.seat = new V3(); this.tilt = new M4(); this.t = 0; this.mix = 0; this.on = false; this.gone = 0; this.x = this.z = this.dir = 0; this.sp = 0;
    const un = { sk: { value: this.sk }, rt: { value: this.root }, fl: { value: 0 }, ...pack.hero }, V = sh => `precision highp float; attribute vec4 tint, bi, bw; attribute float kind; varying float vK, vF; uniform mat4 sk[${B}], rt; uniform float fl; varying vec2 vU; varying vec4 vT; varying vec3 vN, vP; ${sh ? 'uniform vec3 uSun; ' + SHV : ''} void main(){ mat4 m = rt * (sk[int(bi.x)]*bw.x + sk[int(bi.y)]*bw.y + sk[int(bi.z)]*bw.z + sk[int(bi.w)]*bw.w); vec3 p = (m * vec4(position,1.)).xyz; ${sh ? 'gl_Position = projectionMatrix * viewMatrix * vec4(flat_(p),1.);' : 'vK = kind; vU = uv; vT = tint; vF = fl; vN = mat3(m) * normal; vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p,1.);'} }`;
    this.un = un; this.o = [0, 1].map(sh => { const o = new THREE.Mesh(h.geo, sh ? shadowOf({ uniforms: un, vertexShader: V(1) }) : mat({ uniforms: un, vertexShader: V(0), fragmentShader: HERO_FRAG, side: THREE.DoubleSide })); o.frustumCulled = false; o.renderOrder = sh ? 1 : 2; o.visible = false; scene.add(o); return o; });
  }
  show(v) { for (const o of this.o) o.visible = v; }
  sample(k, t, w, first) { const c = this.h.clips[k], f = ((t / c.len) % 1 + 1) % 1 * c.f, a = f | 0, b = (a + 1) % c.f, u = f - a, B = this.h.bones, m = c.m; for (let i = 0; i < B; i++) { const e = this.sk[i].elements, A = (a * B + i) * 12, Q = (b * B + i) * 12; for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { const v = (m[A + r * 4 + q] * (1 - u) + m[Q + r * 4 + q] * u) * w; e[q * 4 + r] = first ? v : e[q * 4 + r] + v; } } }
  // run: 0 서 있음 ~ 1 질주. 다리 빠르기는 실제 달리는 빠르기에 맞춘다
  update(x, z, dir, sp, dt, sink = 0) {
    this.x = x; this.z = z; this.dir = dir; this.sp = sp; const run = cl((sp - 1.5) / 5); this.mix += (run - this.mix) * (1 - Math.exp(-dt * 9)); this.t += dt * (this.mix > .05 ? .35 + cl(sp / 12.5, .3, 1.15) * .72 : 1); const w = this.mix; this.sample('run', this.t, w, true); if (w < .995) this.sample('idle', this.t, 1 - w); else if (w < 1) for (const m of this.sk) for (let i = 0; i < 16; i++) if (i % 4 < 3) m.elements[i] /= w;
    this.root.makeRotationY(dir); this.root.setPosition(x, -sink, z); this.seat.copy(this.h.seat).applyMatrix4(this.sk[this.h.back]).applyMatrix4(this.root); const e = this.sk[this.h.back].elements; this.pitch = Math.atan2(-e[9], e[10]); }
}

// 청룡: 빛나는 비늘 몸통 + 뿔·수염 달린 머리. 용오름은 감아 오르고, 청룡파는 앞으로 헤엄쳐 간다
import * as THREE from '../../vendor/three/three.module.min.js';
import { U } from './light.js';
const V3 = THREE.Vector3, W = { T: new THREE.Vector3(), A: new THREE.Vector3(), B: new THREE.Vector3(), Y: new THREE.Vector3(0, 1, 0) }, R = 84, K = 12; const CS = Array.from({ length: K + 1 }, (_, j) => Math.cos(j / K * 6.2832)), SN = Array.from({ length: K + 1 }, (_, j) => Math.sin(j / K * 6.2832)), cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const VS = 'attribute vec2 e; varying vec2 q; varying vec3 vN, vP; uniform mat4 m; void main(){ q = e; vec4 p = m * vec4(position,1.); vN = mat3(m) * normal; vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }';
const FS = `precision highp float; varying vec2 q; varying vec3 vN, vP; uniform mat3 uHue; uniform vec3 uEye, uSun; uniform float a, uTime;
void main(){
  vec3 N = normalize(vN), V = normalize(uEye - vP); if (dot(N,V) < 0.) N = -N; float f = pow(1. - max(dot(N,V),0.), 2.2), e = 0., belly = 0., fin = 0.;
  if (q.x >= 0.) { vec2 g = vec2(q.x * 120., q.y * 20.); g.y += step(1., mod(floor(g.x), 2.)) * .5; vec2 c = fract(g) - vec2(.75, .5); float r = length(c * vec2(.8, 1.)); e = smoothstep(.36, .5, r); belly = smoothstep(.16, .08, abs(q.y - .75)); fin = smoothstep(.085, .02, abs(q.y - .25)); }
  float d = max(dot(N, uSun), 0.), w = .7 + .3 * sin(q.x * 26. - uTime * 12.); vec3 c = mix(vec3(.01,.07,.26), vec3(.03,.30,.62), e); c = mix(c, vec3(.16,.36,.50), belly * .7); c = mix(c, vec3(.30,.75,1.05), fin); if (q.x < 0.) c = q.x < -1.5 ? vec3(.75,.62,.32) : vec3(.05,.26,.58);
  c = c * (.42 + d * vec3(1.15,.95,.75)) + vec3(.10,.48,1.15) * (e * .30 * w + f * 1.25) + vec3(.8,.9,1.) * pow(max(dot(N, normalize(uSun + V)), 0.), 40.) * .7; c = uHue * c; if (q.x < -2.5) c = vec3(1.9,1.2,.3); float k = a * (q.x < 0. ? .92 : clamp(.42 + e * .22 + f * .5 + fin * .2, 0., .95)); gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor *= k; gl_FragColor.a *= .8;
}`;
function headGeo() {
  const P = [], N = [], E = [], I = [], add = (g, m, t = -1) => { g.applyMatrix4(m); const o = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) E.push(t, 0); for (const i of g.index.array) I.push(i + o); }, T = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(sx, sy, sz));
  const S = () => new THREE.SphereGeometry(1, 12, 9), C = (h, r) => new THREE.ConeGeometry(r, h, 7); add(S(), T(0, .06, 0, 0, 0, 0, .42, .36, .55)); add(S(), T(0, .06, .62, .12, 0, 0, .27, .19, .55)); add(S(), T(0, -.24, .5, .42, 0, 0, .21, .09, .5)); add(S(), T(0, .2, 1.06, 0, 0, 0, .17, .11, .12));
  for (const s of [1, -1]) { add(C(1.15, .09), T(s * .3, .62, -.5, -1.05, 0, s * -.22), -2); add(C(.5, .06), T(s * .45, .72, -.62, -.3, 0, s * -.7), -2); add(S(), T(s * .27, .27, .25, 0, 0, 0, .09, .08, .12), -3); for (let i = 0; i < 6; i++) add(C(.8 - i * .06, .11), T(s * (.36 + .05 * Math.sin(i)), .3 - i * .13, -.5, -1.75 + i * .06, 0, s * (-.5 - i * .1))); add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new V3(s * .2, .1, 1.05), new V3(s * 1, .35, .9), new V3(s * 1.15, .05, -.6)), 12, .03, 5), T(0, 0, 0), -2); for (const z of [.75, .95, 1.1]) add(C(.17, .04), T(s * .15, -.05, z, Math.PI)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('e', new THREE.Float32BufferAttribute(E, 2)); g.setIndex(I); return g;
}
export class Dragon {
  constructor(scene) {
    this.t = -1; this.a = { value: 0 }; const M = m => new THREE.ShaderMaterial({ uniforms: { uEye: U.uEye, uSun: U.uSun, uTime: U.uTime, a: this.a, m: { value: m } }, vertexShader: VS, fragmentShader: FS, side: THREE.FrontSide, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    const g = this.g = new THREE.BufferGeometry(), idx = [], e = []; for (let i = 0; i < R; i++) for (let j = 0; j <= K; j++) e.push(i / (R - 1), j / K); for (let i = 0; i < R - 1; i++) for (let j = 0; j < K; j++) { const a = i * (K + 1) + j, b = a + K + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    for (const n of ['position', 'normal']) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(R * (K + 1) * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('e', new THREE.Float32BufferAttribute(e, 2)); g.setIndex(idx); this.m = new THREE.Matrix4(); this.o = [new THREE.Mesh(g, M(new THREE.Matrix4())), new THREE.Mesh(headGeo(), M(this.m))]; for (const o of this.o) { o.frustumCulled = false; o.renderOrder = 6; o.visible = false; scene.add(o); } this.c = Array.from({ length: R }, () => new V3());
  }
  rise(x, z) { Object.assign(this, { t: 0, life: 1.25, kind: 0, x, z }); }
  fly(w, x, z) { Object.assign(this, { t: 0, life: 2, kind: 1, w, dir: w.dir, x, z }); }
  off() { this.t = -1; for (const o of this.o) o.visible = false; }
  update(dt) {
    if (this.t < 0) return; this.t += dt; const t = this.t; if (this.kind && this.w.off && this.life > t + .35) this.life = t + .35; if (t >= this.life) return this.off(); for (const o of this.o) o.visible = true; this.a.value = Math.min(1, t * 9) * cl((this.life - t) / .35);
    const c = this.c; if (this.kind) { if (this.w.off) this.over = (this.over ?? 0) + dt * 14; else this.over = 0; const s = Math.sin(this.dir), k = Math.cos(this.dir), d = this.w.d + this.over; for (let i = 0; i < R; i++) { const u = i / (R - 1), q = d + .6 - u * 9.5, b = q * .85, l = Math.sin(b) * .75 * Math.min(1, u * 3 + .25), y = 1.25 + Math.cos(b * .9) * .4; c[i].set(this.x + s * q + k * l, q < 0 ? y + q * .5 : y, this.z + k * q - s * l); } }
    else for (let i = 0; i < R; i++) { const u = i / (R - 1), q = t * 17 - u * 13, a = q * .62, r = 2.5 + .5 * Math.sin(q * .3) - Math.max(0, q - 9) * .12; c[i].set(this.x + Math.sin(a) * r, q * .52 - .7, this.z + Math.cos(a) * r); }
    const P = this.g.attributes.position, N = this.g.attributes.normal, { T, A, B, Y } = W; for (let i = 0; i < R; i++) { T.subVectors(c[Math.max(0, i - 1)], c[Math.min(R - 1, i + 1)]).normalize(); A.crossVectors(Y, T).normalize(); B.crossVectors(T, A); const u = i / (R - 1), r = .36 * Math.min(1, .62 + u * 4) * (1 - u) ** .7; for (let j = 0; j <= K; j++) { const x = CS[j], y = SN[j], f = j === 3 ? 1.5 + (i % 3 === 0 ? 1.1 : i % 3 === 1 ? .55 : 0) : 1, n = i * (K + 1) + j; N.setXYZ(n, A.x * x + B.x * y, A.y * x + B.y * y, A.z * x + B.z * y); P.setXYZ(n, c[i].x + (A.x * x + B.x * y * f) * r, c[i].y + (A.y * x + B.y * y * f) * r, c[i].z + (A.z * x + B.z * y * f) * r); } if (i === 0) this.m.makeBasis(A.clone(), B.clone(), T.clone()).scale(new V3(.95, .95, .95)).setPosition(c[0]); }
    P.needsUpdate = N.needsUpdate = true;
  }
}

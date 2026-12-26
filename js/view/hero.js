// 조운 전용: 그림에서 빚은 몸(재질 8 = 그림판 색, 투명도 칸 = 쇠붙이 정도) + 창(쇠·청동·가죽·비단·말총)
import * as THREE from '../../vendor/three/three.module.min.js';
import { LIGHT, END } from './light.js';
const V3 = THREE.Vector3;
export function heroGeo(m, bin) {
  const A = (T, [o, n]) => new T(bin, o, n), g = new THREE.BufferGeometry(), raw = A(Int8Array, m.nor), kind = new Uint8Array(m.n), nor = new Int8Array(m.n * 4); for (let i = 0; i < m.n; i++) { nor[i * 4] = raw[i * 4]; nor[i * 4 + 1] = raw[i * 4 + 1]; nor[i * 4 + 2] = raw[i * 4 + 2]; kind[i] = raw[i * 4 + 3]; }
  g.setAttribute('position', new THREE.BufferAttribute(A(Float32Array, m.pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('kind', new THREE.BufferAttribute(kind, 1)); g.setAttribute('uv', new THREE.BufferAttribute(A(Float32Array, m.uv), 2)); g.setAttribute('tint', new THREE.BufferAttribute(A(Uint8Array, m.col), 4, true)); g.setAttribute('bi', new THREE.BufferAttribute(A(Uint8Array, m.bi), 4)); g.setAttribute('bw', new THREE.BufferAttribute(A(Uint8Array, m.bw), 4, true)); g.setIndex(new THREE.BufferAttribute(A(Uint32Array, m.idx), 1)); g.boundingSphere = new THREE.Sphere(new V3(), 1e4); return g;
}
export async function loadHero(get) {
  const pic = f => get(f, 'blob').then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
  const [m, bin, skin, nr, lm] = await Promise.all([get('hero.json', 'json'), get('hero.bin', 'arrayBuffer'), pic('hero_pic.webp'), pic('hero_n.webp'), pic('hero_c.webp')]);
  const sk = new THREE.Texture(skin); sk.flipY = false; sk.colorSpace = THREE.SRGBColorSpace; sk.minFilter = THREE.LinearMipmapLinearFilter; sk.generateMipmaps = true; sk.anisotropy = 8; sk.needsUpdate = true;
  // 재질 4장을 겹친 그림으로: 결(xy) + 거칠기(z) + 얼룩(w)
  const N = 512, c = document.createElement('canvas'); c.width = N; c.height = N * 4; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(nr, 0, 0); const d = x.getImageData(0, 0, N, N * 4).data; x.drawImage(lm, 0, 0); const e = x.getImageData(0, 0, N, N * 4).data; for (let i = 0; i < d.length; i += 4) d[i + 3] = e[i];
  const t = new THREE.DataArrayTexture(new Uint8Array(d.buffer), N, N, 4); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return { geo: heroGeo(m.body, bin), spear: heroGeo(m.spear, bin), un: { skin: { value: sk }, stuff: { value: t } } };
}
export const HERO_FRAG = `precision highp float; precision highp sampler2DArray; uniform sampler2D skin; uniform sampler2DArray stuff; varying vec2 vU; varying vec4 vT; varying vec3 vN, vP; varying float vF, vK; ${LIGHT}
vec3 around(vec3 R, float r){ float w = .06 + r * .7, s = max(dot(R,uSun),0.); vec3 H = mix(vec3(.46,.45,.52), vec3(1.5,.95,.52), pow(s, 2.)); vec3 up = mix(H, SKYC * 1.25, smoothstep(0., .35 + w, R.y)); return mix(GNDC * .75, up, smoothstep(-w, w, R.y + .04)) + SUNC * pow(s, mix(60., 4., r)) * mix(.9, .12, r); }
void main(){
  if (vF < 0.) { vec2 g = floor(mod(gl_FragCoord.xy, 4.)); if (mod(g.x*2. + g.y*3. + floor(g.y*.5)*2. + g.x*g.y*5., 16.) / 16. < -vF) discard; }
  int k = int(vK + .5); vec3 N = normalize(vN), V = normalize(uEye - vP); if (!gl_FrontFacing) N = -N; vec3 a = vT.rgb * vT.rgb; float ao = vT.a, r = .6, metal = 0.;
  if (k == 8) { vec4 m = texture2D(skin, vU); a = m.rgb; metal = m.a; float h = dot(m.rgb, vec3(.3,.6,.1)); vec3 px = dFdx(vP), py = dFdy(vP); vec3 bx = cross(py, N), by = cross(N, px); float dt = dot(px, bx); N = normalize(N - (bx * dFdx(h) + by * dFdy(h)) * sign(dt) / max(abs(dt), 1e-9) * mix(.0006, .0022, metal)); r = mix(.66, .4, metal); a *= mix(.8, 1.1, metal); metal *= .62; }
  else if (k == 6) { float s = sin(vU.x * 31.) * .5 + .5, s2 = sin(vU.x * 83. + 1.7) * .5 + .5; a *= .75 + .25 * s + .2 * s2; r = .42; N = normalize(N + dFdx(vP) / max(length(dFdx(vP)), 1e-6) * (s - .5) * .2); }
  else if (k == 9) { float s = sin(vU.x * 260. + sin(vU.y * 90.) * 1.6) * sin(vU.y * 38.); a *= .98 + .03 * s; r = .52; }
  else {
    float L = float(k - 1); vec4 s = texture(stuff, vec3(vU * (k == 4 ? 1.6 : 1.), L)); vec2 n = (s.xy * 2. - 1.) * (k == 1 ? .55 : k == 2 ? .8 : 1.1);
    vec3 px = dFdx(vP), py = dFdy(vP); vec2 ux = dFdx(vU), uy = dFdy(vU); vec3 qx = cross(py, N), qy = cross(N, px), T = qx * ux.x + qy * uy.x, B = qx * ux.y + qy * uy.y; float q = inversesqrt(max(max(dot(T,T), dot(B,B)), 1e-20)); N = normalize(N + (T * n.x + B * n.y) * q);
    float worn = s.w * 2.; if (k == 1) { metal = 1.; r = .22 + s.z * .42; a *= mix(.72, 1.08, smoothstep(.4, 1.4, worn)); float dirt = smoothstep(.75, .25, ao); a = mix(a, vec3(.13,.095,.07), dirt * .6); metal -= dirt * .5; r += dirt * .3; }
    else if (k == 2) { metal = 1.; r = .3 + s.z * .4; a = mix(vec3(dot(a, vec3(.3,.6,.1))), a, .74) * .86; a *= mix(.6, 1.12, smoothstep(.4, 1.5, worn)); float dirt = smoothstep(.8, .3, ao); a = mix(a, vec3(.09,.065,.035), dirt * .7); r += dirt * .3; }
    else if (k == 3) { r = .42 + s.z * .5; a *= mix(.7, 1.35, smoothstep(.4, 1.6, worn)); } else { r = .55 + s.z * .4; a *= .7 + .3 * worn; }
  }
  float nl = dot(N, uSun), nv = max(dot(N, V), .02), hide = mix(.22, 1., smoothstep(.12, .62, ao)); vec3 F0 = mix(vec3(.04), a, metal), dif = a * (1. - metal), amb = mix(GNDC, SKYC, N.y * .5 + .5) * 1.12;
  vec3 wrap = k == 9 ? vec3(smoothstep(-.35,1.,nl)) : k == 8 ? vec3(smoothstep(-.55,1.,nl), smoothstep(-.45,1.,nl), smoothstep(-.42,1.,nl)) : vec3(k == 6 ? smoothstep(-.5,1.,nl) : max(nl, 0.)); vec3 c = dif * (SUNC * wrap * hide + amb * ao);
  vec3 H = normalize(uSun + V); float nh = max(dot(N, H), 0.), al = r * r, a2 = al * al, D = a2 / (3.1416 * pow(nh * nh * (a2 - 1.) + 1., 2.) + 1e-5), vis = .25 / mix(max(nl, .01) * nv, 1., al * .5 + .2); vec3 F = F0 + (1. - F0) * pow(1. - max(dot(V, H), 0.), 5.); c += SUNC * F * min(D * vis * 3.1416, 9.) * max(nl, 0.) * hide;
  vec3 Fe = F0 + (max(vec3(1. - r), F0) - F0) * pow(1. - nv, 5.); c += around(reflect(-V, N), r) * Fe * ao * (metal > .3 ? 1.25 : .8); if (k == 4) c += dif * SUNC * pow(1. - nv, 3.) * .12 * ao;
  float g = uGlow.w * exp(-distance(vP, uGlow.xyz) * .32); c += (dif + F0 * .6) * vec3(.5,.95,1.6) * g * 2.2; c = mix(c, vec3(1.7,1.25,.8), max(vF,0.) * .36); gl_FragColor = vec4(haze(c, vP), 1.); ${END} }`;

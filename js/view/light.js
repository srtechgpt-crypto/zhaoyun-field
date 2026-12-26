// 모든 재질이 함께 쓰는 빛·안개. 해질녘 전장: 따뜻한 해, 차가운 그늘
import * as THREE from '../../vendor/three/three.module.min.js';
export const U = { uSun: { value: new THREE.Vector3(-.55, .5, .67).normalize() }, uTime: { value: 0 }, uGrade: { value: 0 }, uEye: { value: new THREE.Vector3() }, uHero: { value: new THREE.Vector3() }, uGlow: { value: new THREE.Vector4(0, 0, 0, 0) } };
export const LIGHT = `
uniform vec3 uSun, uEye, uHero; uniform float uTime, uGrade; uniform vec4 uGlow;
const vec3 SUNC = vec3(2.5,1.72,1.02), SKYC = vec3(.36,.45,.66), GNDC = vec3(.25,.19,.14);
vec3 lit(vec3 a, vec3 N, vec3 P, float gloss, float ao){
  vec3 V = normalize(uEye - P); float nl = dot(N, uSun), d = smoothstep(-.12, .95, nl); vec3 amb = mix(GNDC, SKYC, N.y*.5+.5);
  vec3 H = normalize(uSun + V); float sp = pow(max(dot(N,H),0.), mix(10., 90., gloss)) * gloss * 1.9; float rim = pow(1. - max(dot(N,V),0.), 3.2);
  vec3 c = a * (SUNC * d + amb * ao) + SUNC * sp * (.25 + a) + mix(SKYC, SUNC, max(dot(-V,uSun),0.)) * rim * (.16 + gloss*.35) * ao;
  float g = uGlow.w * exp(-distance(P, uGlow.xyz) * .32); c += a * vec3(.5,.95,1.6) * g * 2.2; return c; }
vec3 haze(vec3 c, vec3 P){ vec3 D = P - uEye; float l = length(D); D /= max(l,.001); float f = 1. - exp(-pow(l*.0058, 1.6)); f = min(f, .9); f *= mix(1., .82, smoothstep(0., 40., P.y)); float s = pow(max(dot(D,uSun),0.), 5.);
  vec3 F = mix(vec3(.40,.38,.43), vec3(1.05,.62,.31), s); c = mix(c, F, f); float q = dot(c, vec3(.3,.55,.15)); c = max(mix(vec3(q), c, 1.16), 0.); return mix(c, mix(vec3(q), c, .35) * vec3(.42,.52,.78), uGrade * smoothstep(3., 16., distance(P.xz, uHero.xz))); }
`;
export const END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export const mat = o => new THREE.ShaderMaterial({ ...o, uniforms: { ...U, ...(o.uniforms ?? {}) } });

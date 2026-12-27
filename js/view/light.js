// 모든 재질이 함께 쓰는 빛·안개. 해질녘 전장: 따뜻한 해, 차가운 그늘
import * as THREE from '../../vendor/three/three.module.min.js';
export const U = { uHue: { value: new THREE.Matrix3() }, uSun: { value: new THREE.Vector3(-.55, .5, .67).normalize() }, uTime: { value: 0 }, uGrade: { value: 0 }, uEye: { value: new THREE.Vector3() }, uHero: { value: new THREE.Vector3() }, uGlow: { value: new THREE.Vector4(0, 0, 0, 0) }, uSunC: { value: new THREE.Vector3() }, uSkyC: { value: new THREE.Vector3() }, uGndC: { value: new THREE.Vector3() }, uHzA: { value: new THREE.Vector3() }, uHzB: { value: new THREE.Vector3() }, uTop: { value: new THREE.Vector3() }, uCldA: { value: new THREE.Vector3() }, uCldB: { value: new THREE.Vector3() }, uAir: { value: new THREE.Vector4() }, uGrs: { value: new THREE.Vector4() } };
// 전장의 때와 날씨. sun 해 방향, sunc 햇빛, sky·gnd 그늘빛, hz 먼 안개[보통, 해 쪽], top 하늘 위, cld 구름[보통, 해 쪽], air [안개 진하기, 해 둥근 정도, 눈, 마른 정도], grs 풀빛
export const LOOKS = {
  dusk: { sun: [-.55, .5, .67], sunc: [2.5, 1.72, 1.02], sky: [.36, .45, .66], gnd: [.25, .19, .14], hz: [[.40, .38, .43], [1.05, .62, .31]], top: [.11, .18, .36], cld: [[.46, .36, .40], [1.8, 1.05, .52]], air: [1, 1, 0, 0], grs: [1, 1, 1] },
  morning: { sun: [.6, .62, .5], sunc: [2.35, 2.0, 1.55], sky: [.42, .54, .72], gnd: [.24, .22, .16], hz: [[.55, .63, .72], [1.0, .86, .66]], top: [.13, .29, .56], cld: [[.72, .74, .78], [1.35, 1.2, 1.0]], air: [.9, .7, 0, -.12], grs: [.95, 1.1, .9] },
  noon: { sun: [.35, .85, .4], sunc: [2.6, 2.3, 1.85], sky: [.42, .52, .68], gnd: [.30, .25, .18], hz: [[.62, .66, .70], [.95, .88, .74]], top: [.10, .27, .60], cld: [[.85, .85, .86], [1.4, 1.3, 1.15]], air: [.75, .5, 0, .08], grs: [1.1, 1.05, .8] },
  overcast: { sun: [-.4, .75, .5], sunc: [1.45, 1.38, 1.28], sky: [.52, .57, .64], gnd: [.26, .25, .22], hz: [[.50, .53, .57], [.64, .63, .61]], top: [.32, .37, .44], cld: [[.52, .54, .58], [.72, .71, .70]], air: [1.15, .08, 0, 0], grs: [.9, .98, .92] },
  autumn: { sun: [-.65, .42, .6], sunc: [2.65, 1.7, .88], sky: [.40, .42, .56], gnd: [.30, .20, .11], hz: [[.52, .43, .38], [1.2, .68, .3]], top: [.16, .22, .40], cld: [[.60, .46, .42], [1.8, 1.0, .5]], air: [1, 1, 0, .22], grs: [1.6, 1.12, .5] },
  dust: { sun: [.5, .55, .62], sunc: [2.2, 1.65, 1.05], sky: [.46, .43, .42], gnd: [.32, .25, .17], hz: [[.62, .51, .39], [1.05, .78, .48]], top: [.36, .34, .36], cld: [[.60, .50, .42], [1.1, .82, .55]], air: [1.4, .35, 0, .3], grs: [1.2, .98, .62] },
  night: { sun: [-.45, .62, .6], sunc: [.62, .80, 1.22], sky: [.17, .22, .36], gnd: [.08, .09, .12], hz: [[.075, .10, .17], [.17, .22, .34]], top: [.018, .03, .085], cld: [[.06, .08, .13], [.22, .28, .42]], air: [1.0, .12, 0, 0], grs: [.75, .9, 1] },
  firenight: { sun: [-.5, .5, .7], sunc: [1.55, .82, .42], sky: [.20, .20, .32], gnd: [.20, .10, .06], hz: [[.19, .12, .13], [.72, .30, .12]], top: [.025, .03, .07], cld: [[.13, .08, .09], [.75, .30, .12]], air: [1.15, .03, 0, .12], grs: [.95, .8, .7] },
  jungle: { sun: [.45, .72, .5], sunc: [1.95, 1.85, 1.2], sky: [.32, .47, .44], gnd: [.13, .19, .10], hz: [[.36, .47, .40], [.78, .80, .52]], top: [.16, .33, .42], cld: [[.52, .62, .58], [1.0, 1.0, .8]], air: [1.45, .3, 0, -.3], grs: [.72, 1.25, .62] },
  snow: { sun: [-.5, .5, .65], sunc: [1.55, 1.42, 1.28], sky: [.55, .64, .80], gnd: [.42, .45, .52], hz: [[.62, .67, .76], [.92, .84, .78]], top: [.36, .45, .60], cld: [[.62, .66, .74], [.95, .88, .84]], air: [1.5, .15, 1, 0], grs: [1.1, 1.1, 1.1] },
};
export function setLook(n) { const k = LOOKS[n] ?? LOOKS.dusk, V = (u, a) => U[u].value.fromArray(a); V('uSun', k.sun).normalize(); V('uSunC', k.sunc); V('uSkyC', k.sky); V('uGndC', k.gnd); V('uHzA', k.hz[0]); V('uHzB', k.hz[1]); V('uTop', k.top); V('uCldA', k.cld[0]); V('uCldB', k.cld[1]); V('uAir', k.air); U.uGrs.value.set(...k.grs, 0); }
setLook('dusk');
export const LIGHT = `
uniform mat3 uHue; uniform vec3 uSun, uEye, uHero; uniform float uTime, uGrade; uniform vec4 uGlow, uAir; uniform vec3 uSunC, uSkyC, uGndC, uHzA, uHzB;
#define SUNC uSunC
#define SKYC uSkyC
#define GNDC uGndC
vec3 lit(vec3 a, vec3 N, vec3 P, float gloss, float ao){
  vec3 V = normalize(uEye - P); float nl = dot(N, uSun), d = smoothstep(-.12, .95, nl); vec3 amb = mix(GNDC, SKYC, N.y*.5+.5);
  vec3 H = normalize(uSun + V); float sp = pow(max(dot(N,H),0.), mix(10., 90., gloss)) * gloss * 1.9; float rim = pow(1. - max(dot(N,V),0.), 3.2);
  vec3 c = a * (SUNC * d + amb * ao) + SUNC * sp * (.25 + a) + mix(SKYC, SUNC, max(dot(-V,uSun),0.)) * rim * (.16 + gloss*.35) * ao;
  float g = uGlow.w * exp(-distance(P, uGlow.xyz) * .32); c += a * (uHue * vec3(.5,.95,1.6)) * g * 2.2; return c; }
vec3 haze(vec3 c, vec3 P){ vec3 D = P - uEye; float l = length(D); D /= max(l,.001); float f = 1. - exp(-pow(l*.0058*uAir.x, 1.6)); f = min(f, .9); f *= mix(1., .82, smoothstep(0., 40., P.y)); float s = pow(max(dot(D,uSun),0.), 5.);
  vec3 F = mix(uHzA, uHzB, s); c = mix(c, F, f); float q = dot(c, vec3(.3,.55,.15)); c = max(mix(vec3(q), c, 1.16), 0.); return mix(c, mix(vec3(q), c, .35) * vec3(.42,.52,.78), uGrade * smoothstep(3., 16., distance(P.xz, uHero.xz))); }
`;
export const END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export const mat = o => new THREE.ShaderMaterial({ ...o, uniforms: { ...U, ...(o.uniforms ?? {}) } });

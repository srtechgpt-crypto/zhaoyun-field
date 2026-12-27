// 숫자와 배치만 모은 곳. 화면·계산·시험이 함께 쓴다. 길이는 미터, 시간은 초
export const DT = 1 / 60;
// 전장에 딸린 값은 stages.js에 있고 useStage가 갈아 끼운다. 한 번에 전장 하나만 산다
export let STAGE, MAP, BASE, CAMPS, RESCUE, FINAL, PROPS, BUNS, RAID;
export function useStage(s, grow) { STAGE = s; useHero(s.hero, grow); ({ map: MAP, base: BASE, camps: CAMPS, rescue: RESCUE, final: FINAL, props: PROPS, buns: BUNS, raid: RAID } = s); }
export const HOLD = 3;
// 조운 기술. hit: 맞는 순간들, once: 기술 전체에서 대상마다 한 번, clip: [동작, 시작, 빠르기]
const fan = (r, deg) => ({ s: 'fan', r, c: Math.cos(deg / 2 * Math.PI / 180) }), ring = (r, f = 0) => ({ s: 'ring', r, f }), lane = (l, w) => ({ s: 'lane', l, w });
const MOVES0 = {
  n1: { dur: .34, hit: [.14], sh: fan(3.4, 140), dmg: 22, go: 1.0, clip: ['Sword_Combo_A', .05, 1.3] },
  n2: { dur: .34, hit: [.14], sh: fan(3.4, 150), dmg: 24, go: 1.0, clip: ['Sword_Combo_B', .05, 1.3] },
  n3: { dur: .4, hit: [.18], sh: fan(3.5, 150), dmg: 26, go: 1.0, clip: ['Sword_Combo_C', .3, 1.8] },
  n4: { dur: .36, hit: [.16], sh: fan(3.5, 170), dmg: 28, go: .8, clip: ['Sword_Sweep', .2, 1.7] },
  n5: { dur: .38, hit: [.16], sh: fan(3.7, 130), dmg: 30, go: 1.3, clip: ['Sword_Lunge', .1, 1.7] },
  n6: { dur: .56, hit: [.22], sh: ring(3.8), dmg: 45, go: .6, eff: 'push', heavy: 1, spin: 1, clip: ['Sword_Slam', .23, 1.4] },
  c1: { dur: .58, hit: [.23], sh: lane(4.6, 2.2), dmg: 60, go: 3, eff: 'push', heavy: 1, clip: ['Sword_Dash', 0, 1.3] },
  c2: { dur: .55, hit: [.18], sh: fan(3.7, 150), dmg: 55, go: .8, eff: 'lift', heavy: 1, clip: ['Sword_Attack', .1, 1.5] },
  c3: { dur: .98, hit: [.14, .24, .34, .44, .54, .72], sh: lane(4.6, 2.4), dmg: 18, go: 1.4, eff: 'pushLast', heavy: 1, flurry: 1, clip: ['Sword_Lunge', .1, 1.9] },
  c4: { dur: .82, hit: [.3], sh: ring(4.9), dmg: 90, go: .6, eff: 'blow', heavy: 2, spin: 2, clip: ['Sword_Sweep', .1, 1.25] },
  c5: { dur: .95, hit: [.35], sh: ring(5, 1.6), dmg: 110, go: 1.2, eff: 'burst', heavy: 2, quake: 1, clip: ['Sword_Slam_Charged', .5, 1.5] },
  c6: { dur: .9, hit: [.18, .26, .34, .42, .5], once: 1, sh: lane(4.2, 3.6), dmg: 130, go: 7.5, eff: 'blow', heavy: 2, clip: ['Sword_Dash', .05, 1.05] },
  // 스킬: last = 마지막 타만 다르게, steer = 하면서 움직이는 빠르기, safe = 처음 안 맞는 시간, gain = 필살 게이지 몫, wave = 날아가는 물결
  s1: { dur: .75, hit: [.08, .16, .24, .32, .4, .48, .56], once: 1, sh: lane(4.2, 3.8), dmg: 150, go: 11, eff: 'blow', heavy: 2, gain: .4, safe: .45, clip: ['Sword_Dash', .05, 1.15] },
  s2: { dur: 2.05, hit: [.2, .4, .6, .8, 1, 1.2, 1.4, 1.6, 1.85], sh: ring(4.4), dmg: 26, go: 0, eff: 'pull', heavy: 1, gain: .4, steer: 5, last: { dmg: 60, eff: 'blow' }, whirl: 1.75, clip: ['Sword_Sweep', .1, 1.25] },
  s3: { dur: 1.15, hit: [.46], sh: ring(6.2, .8), dmg: 150, go: .6, eff: 'burst', heavy: 2, gain: .4, quake: 1, clip: ['Sword_Slam_Charged', .42, 1.4] },
  s4: { dur: .8, hit: [.32], sh: lane(2.4, 3.4), dmg: 0, go: .6, heavy: 2, gain: .4, wave: { w: 3.4, sp: 26, far: 22, dmg: 120, eff: 'blow' }, clip: ['Sword_Lunge', .04, 1.0] },
};
export const SKILLS = ['s1', 's2', 's3', 's4'];
const COOL0 = [7, 11, 14, 10];
// 말: 이어 달린 거리 run + 출발점에서 멀어진 거리 away를 채우면 탄다. 적장이 near 안이면 안 탄다
export const RIDE = { run: 22, away: 14, near: 12, speed: 12.5, up: .5, turn: 7, r: .7, still: .6, trod: 14, every: .6 };
export const LIGHT = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'], CHARGE = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'];
const MUSOU0 = { len: 4, every: .2, r: 5.2, dmg: 26, end: .35, tail: .7, endR: 8, endDmg: 160, low: 1.4 };
const HERO0 = { hp: 1000, speed: 7.4, r: .45, dodge: 4.8, dodgeT: .5, dodgeSafe: .32, buffer: .25, comboGap: .45, gauge: .7, gaugeCap: 6, hurtGauge: .06 };
// 주인공 표. 조운(k 없음)은 위 숫자 그대로인 같은 객체를 쓴다. 다른 주인공은 여기서 한 번만 곱해 새 객체로 굳힌다
// reach 닿는 거리, dmg 피해, slow 기술 시간 배율(동작 빠르기는 거꾸로 나눈다). 필살에도 거리와 피해를 곱한다
const scaled = ({ reach, dmg, slow }, own = {}) => Object.freeze(Object.fromEntries(Object.entries(MOVES0).map(([id, m]) => { const v = { ...m, ...own[id] }, S = v.sh, W = v.wave, L = v.last; return [id, Object.freeze({ ...v, dur: v.dur * slow, hit: v.hit.map(h => h * slow), dmg: v.dmg * dmg, sh: { ...S, ...(S.r && { r: S.r * reach }), ...(S.l && { l: S.l * reach, w: S.w * reach }), ...(S.f && { f: S.f * reach }) }, clip: [v.clip[0], v.clip[1], v.clip[2] / slow], ...(v.safe && { safe: v.safe * slow }), ...(v.whirl && { whirl: v.whirl * slow }), ...(L && { last: { ...L, dmg: L.dmg * dmg } }), ...(W && { wave: { ...W, w: W.w * reach, far: W.far * reach, dmg: W.dmg * dmg } }) })]; })));
const burst = ({ reach, dmg }) => Object.freeze({ ...MUSOU0, r: MUSOU0.r * reach, endR: MUSOU0.endR * reach, dmg: MUSOU0.dmg * dmg, endDmg: MUSOU0.endDmg * dmg });
const GUAN = { reach: 1.12, dmg: 1.2, slow: 1.12 }, ZHANG = { reach: 1.05, dmg: 1.1, slow: 1 };
export const HEROES = {
  zhaoyun: { name: '조운', nick: '자룡', look: ['zhaoyun', 'dragon'], musou: '용담난무', skills: ['돌격', '회오리', '용오름', '청룡파'], cool: COOL0, moves: MOVES0, burst: MUSOU0, body: HERO0 },
  guanyu: { name: '관우', nick: '운장', look: ['guanyu', 'glaive'], musou: '언월난무', skills: ['언월참', '반달베기', '땅울림', '초승달'], cool: [8, 11, 14, 9], moves: scaled(GUAN), burst: burst(GUAN), body: Object.freeze({ ...HERO0, hp: 1050, speed: 7 }) },
  // 장비의 셋째 스킬은 호통: 땅을 치지 않고 둘레를 넓게 날린다
  zhangfei: { name: '장비', nick: '익덕', look: ['zhangfei', 'glaive'], musou: '사모난무', skills: ['돌진', '사모회전', '호통', '사모관통'], cool: [6, 11, 15, 10], moves: scaled(ZHANG, { s3: { sh: ring(8), dmg: 95, eff: 'blow', go: 0 } }), burst: burst(ZHANG), body: Object.freeze({ ...HERO0, hp: 1200, speed: 7.3 }) },
};
for (const k in HEROES) HEROES[k].id = k;
export let WHO, MOVES, COOL, SKILL_NAME, MUSOU, HERO;
// 성장 1점마다: a 기본 공격·강·필살 피해, h 최대 체력, s 스킬 피해와 쉬는 시간
export const GROW = { a: .07, h: .06, s: .06, cool: .03 };
const grown = (w, { a, h, s }) => { const A = 1 + GROW.a * a, K = 1 + GROW.s * s; return { ...w, moves: Object.fromEntries(Object.entries(w.moves).map(([id, m]) => { const q = SKILLS.includes(id) ? K : A; return [id, { ...m, dmg: m.dmg * q, ...(m.last && { last: { ...m.last, dmg: m.last.dmg * q } }), ...(m.wave && { wave: { ...m.wave, dmg: m.wave.dmg * q } }) }]; })), cool: w.cool.map(c => c * (1 - GROW.cool * s)), burst: { ...w.burst, dmg: w.burst.dmg * A, endDmg: w.burst.endDmg * A }, body: { ...w.body, hp: Math.round(w.body.hp * (1 + GROW.h * h)) } }; };
export function useHero(id = 'zhaoyun', grow = null) { WHO = HEROES[id]; ({ moves: MOVES, cool: COOL, skills: SKILL_NAME, burst: MUSOU, body: HERO } = grow && grow.a + grow.h + grow.s ? grown(WHO, grow) : WHO); }
// 이야기 안 순서 i(0부터)만큼 적이 세진다: 체력, 주인공이 받는 피해, 적장이 쉬는 시간
export const RISE = { hp: .035, dmg: .025, rest: .015 };
export const might = i => ({ hp: 1 + RISE.hp * i, dmg: 1 + RISE.dmg * i, rest: 1 / (1 + RISE.rest * i) });
useHero();
// 병사: 체력·달리기·치는 거리·피해, wind 예고 → swing 휘두름 → rest 쉼
export const KIND = [
  { name: 'turban0', hp: 60, sp: 4.3, reach: 2.3, dmg: 19, wind: .55, swing: .45 },
  { name: 'turban1', hp: 60, sp: 4.1, reach: 2.3, dmg: 19, wind: .6, swing: .45 },
  { name: 'turban2', hp: 65, sp: 4.6, reach: 1.9, dmg: 23, wind: .5, swing: .45 },
  { name: 'heavy', hp: 190, sp: 3.7, reach: 2.1, dmg: 40, wind: .7, swing: .5, tough: 1 },
  { name: 'ally', hp: 85, sp: 4.4, reach: 2.3, dmg: 20, wind: .5, swing: .45 },
];
// 장수: 공격 고르기는 weight. big은 바닥에 예고 원이 보인다
export const OFFICERS = {
  dengmao: { name: '등무', title: '황건 부장', hp: 1650, sp: 4.6, weapon: 'glaive', moves: ['slash', 'big'] },
  cheng: { name: '정원지', title: '황건 거수', hp: 2000, sp: 4.8, weapon: 'glaive', moves: ['slash', 'combo', 'big'] },
  liang: { name: '장량', title: '인공장군', hp: 2480, sp: 5, weapon: 'mace', moves: ['slash', 'combo', 'big', 'rush'] },
  bao: { name: '장보', title: '지공장군', hp: 2000, sp: 4.7, weapon: 'mace', moves: ['slash', 'big', 'rush'] },
  jiao: { name: '장각', title: '천공장군', hp: 4500, sp: 4.4, weapon: 'staff', moves: ['slash', 'bolts', 'gale', 'big'], boss: 1 },
};
export const OMOVES = {
  slash: { wind: .6, hits: [.12], dur: .7, r: 3.6, deg: 130, dmg: 58, need: 3.1, rest: 1.1, w: 3 },
  combo: { wind: .6, hits: [.12, .45, .85], dur: 1.2, r: 3.7, deg: 150, dmg: 46, need: 3.2, rest: 1.3, w: 2, step: 2 },
  big: { wind: 1.05, hits: [.1], dur: .9, ring: 4.8, dmg: 120, down: 1, need: 3.8, rest: 1.6, w: 1.4 },
  rush: { wind: .8, hits: [.1, .2, .3, .4], once: 1, dur: .8, r: 2.6, deg: 200, dmg: 80, down: 1, need: 9, rest: 1.5, w: 1.6, step: 9 },
  bolts: { wind: .5, hits: [], dur: .9, dmg: 75, need: 22, rest: 1.2, w: 2.2, bolts: 5 },
  gale: { wind: .8, hits: [.1], dur: .9, ring: 7, dmg: 60, push: 1, need: 5, rest: 1.4, w: 1.4 },
};
export const CAP = { enemy: 190, camp: 160, ally: 50, tokens: 3 };

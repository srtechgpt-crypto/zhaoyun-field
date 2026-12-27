// 성장: 이긴 만큼 점수를 받아 공격 a, 체력 h, 스킬 s를 키운다. 이야기(묶음)마다 따로. w = 이미 이긴 전장을 다시 이긴 횟수
// 받은 점수는 저장하지 않고 이긴 전장 수에서 센다(전장 기록이 있으면 점수도 있다)
export const KEY = 'zhaoyun-field.grow.v1', STATS = ['a', 'h', 's'], TOP = 10, NONE = Object.freeze({ a: 0, h: 0, s: 0 });
const int = (v, m) => Number.isFinite(v) ? Math.max(0, Math.min(m, Math.floor(v))) : 0, obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
export const sum = g => g.a + g.h + g.s;
export const earned = (clears, w) => Math.min(TOP * 3, clears + Math.floor(w / 2));
// 받은 것보다 많이 썼으면 큰 칸부터 줄인다
export function fit(g, max) { const o = { ...g }; while (sum(o) > max) o[STATS.reduce((m, k) => o[k] > o[m] ? k : m, 'a')]--; return o; }
// 남은 점수를 낮은 칸부터 채운다
export function even(g, n) { const o = { ...g }; while (n-- > 0) { const k = STATS.reduce((m, q) => o[q] < o[m] ? q : m, 'a'); if (o[k] >= TOP) break; o[k]++; } return o; }
export function read(raw, ids) { let j = {}; try { j = obj(JSON.parse(raw)); } catch { } return Object.fromEntries(ids.map(id => { const q = obj(j[id]); return [id, { a: int(q.a, TOP), h: int(q.h, TOP), s: int(q.s, TOP), w: int(q.w, 9999) }]; })); }
// 저장 직전 값을 다시 읽어 그 위에 한 이야기만 고친다(창 두 개를 열어도 서로의 점수를 지우지 않게). 새 글을 돌려준다
export function change(raw, ids, id, fn) { const all = read(raw, ids); all[id] = { ...all[id], ...fn(all[id]) }; return JSON.stringify(all); }
// 한 점 올리기: 남은 점수가 없거나 끝까지 찼으면 그대로
export const add = (k, max) => g => { const o = fit(g, max); return sum(o) < max && o[k] < TOP ? { ...o, [k]: o[k] + 1 } : o; };

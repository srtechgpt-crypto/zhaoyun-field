// 저장: 읽을 때 전장마다 따로 검사해서 망가진 칸만 버린다. 묶음(이야기)마다 앞에서부터 따로 열린다
// 옛 판은 모르는 전장 기록을 지우므로 새 열쇠(v3)를 따로 쓰고, 옛 열쇠(v2·v1)는 읽어서 나은 쪽만 합친다
export const KEY = 'zhaoyun-field.v3', OLD = ['zhaoyun-field.v2', 'zhaoyun-field.v1'], RANK = { 천: 3, 지: 2, 인: 1 };
const good = r => !!r && typeof r === 'object' && typeof r.g === 'string' && Object.hasOwn(RANK, r.g) && Number.isFinite(r.t) && r.t > 0 && Number.isFinite(r.kills) && r.kills >= 0;
const pick = r => ({ g: r.g, t: r.t, kills: r.kills }), obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : null, parse = raw => { try { return obj(JSON.parse(raw)); } catch { return null; } };
export const better = (a, b) => !b || RANK[a.g] > RANK[b.g] || (RANK[a.g] === RANK[b.g] && a.t < b.t);
// groups: 묶음마다 전장 id 목록. raws: 새 열쇠부터 차례로. 소리와 고른 전장은 읽히는 첫 열쇠 것
export function read(groups, ...raws) {
  const ids = groups.flat(), out = { sound: true, clear: {}, at: ids[0] }, all = raws.map(parse).filter(Boolean), top = all[0];
  for (const s of all) { for (const id of ids) if (obj(s.clear) && Object.hasOwn(s.clear, id) && good(s.clear[id])) record(out, id, s.clear[id]); if (good(s.best)) record(out, ids[0], s.best); } // best는 전장이 하나뿐이던 때의 기록
  if (!top) return out; out.sound = top.sound !== false; const g = groups.find(q => q.includes(top.at)) ?? groups[0];
  out.at = g.includes(top.at) && isOpen(out, groups, top.at) ? top.at : g.find(id => !out.clear[id]) ?? g[0]; return out;
}
// 이긴 전장과, 묶음마다 그다음 한 곳이 열린다. 가운데가 비어도 이미 이긴 곳은 열려 있다
export const isOpen = (s, groups, id) => !!s.clear[id] || groups.some(g => id === g.find(q => !s.clear[q]));
// 쓰기 직전에 저장소의 기록을 다시 읽어 합친다(창 두 개를 열어도 서로 지우지 않게)
export function write(s, groups, now = null) { const o = read(groups, now); for (const id in o.clear) record(s, id, o.clear[id]); return JSON.stringify({ sound: s.sound, clear: s.clear, at: s.at }); }
// 이긴 기록 넣기. 새 최고면 true
export function record(s, id, r) { const yes = better(r, s.clear[id]); if (yes) s.clear[id] = pick(r); return yes; }

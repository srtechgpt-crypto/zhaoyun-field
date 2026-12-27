// 저장: 읽을 때 전장마다 따로 검사해서 망가진 칸만 버리고, 옛 판(best 하나뿐)의 기록은 첫 전장 기록으로 옮긴다
// 새 열쇠(v2)를 따로 써서, 옛 판이 옛 열쇠(v1)를 덮어써도 전장 기록이 남는다
export const KEY = 'zhaoyun-field.v2', OLD = 'zhaoyun-field.v1', RANK = { 천: 3, 지: 2, 인: 1 };
const good = r => !!r && typeof r === 'object' && typeof r.g === 'string' && Object.hasOwn(RANK, r.g) && Number.isFinite(r.t) && r.t > 0 && Number.isFinite(r.kills) && r.kills >= 0;
const pick = r => ({ g: r.g, t: r.t, kills: r.kills });
export const better = (a, b) => !b || RANK[a.g] > RANK[b.g] || (RANK[a.g] === RANK[b.g] && a.t < b.t);
export function read(raw, ids, old = null) {
  if (old) { let o; try { o = JSON.parse(old); } catch { } let s; try { s = JSON.parse(raw); } catch { } s = s && typeof s === 'object' && !Array.isArray(s) ? s : null; if (good(o?.best)) raw = JSON.stringify({ ...(s ?? { sound: o.sound }), best: good(s?.best) && !better(o.best, s.best) ? s.best : o.best }); else if (!s) raw = JSON.stringify({ sound: o?.sound }); }
  const out = { sound: true, clear: {}, at: ids[0] }; let s; try { s = JSON.parse(raw); } catch { return out; } if (!s || typeof s !== 'object' || Array.isArray(s)) return out;
  out.sound = s.sound !== false; if (s.clear && typeof s.clear === 'object') for (const id of ids) if (Object.hasOwn(s.clear, id) && good(s.clear[id])) out.clear[id] = pick(s.clear[id]);
  // 옛 판이 나중에 쓴 best도 잃지 않게 둘 가운데 나은 쪽
  if (good(s.best) && better(s.best, out.clear[ids[0]])) out.clear[ids[0]] = pick(s.best);
  out.at = ids.includes(s.at) && isOpen(out, ids, s.at) ? s.at : ids.find(id => !out.clear[id]) ?? ids[0]; return out;
}
// 이긴 전장과 그다음 한 곳이 열린다. 가운데가 비어도 이미 이긴 곳은 열려 있다
export const isOpen = (s, ids, id) => !!s.clear[id] || id === ids.find(q => !s.clear[q]);
export const write = (s, ids) => JSON.stringify({ best: s.clear[ids[0]] ?? null, sound: s.sound, clear: s.clear, at: s.at });
// 이긴 기록 넣기. 새 최고면 true
export function record(s, id, r) { const yes = better(r, s.clear[id]); if (yes) s.clear[id] = pick(r); return yes; }

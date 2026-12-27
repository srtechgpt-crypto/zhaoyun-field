// 전장 자료. 북쪽이 +z, 동쪽이 -x. 노는 땅은 x ±58, z -2~198로 모두 같다. 나오는 순서 = 여는 순서
// 이야기의 바탕은 삼국지연의. 연의에서 살아서 물러난 장수는 flee(퇴각), 죽은 장수는 격파로 적는다
const map = (o = {}) => ({ x: 58, z0: -2, z1: 198, wall: 150, gate: 7, kind: 'palisade', ...o });
const river = (z, gate = 5, half = 5.5) => map({ wall: z, gate, half, kind: 'river' });
const RAID = { first: 45, every: 40, fastest: 24, size: 8, grow: 1, max: 20 };
const base = (name = '본진') => ({ x: 0, z: 8, r: 8, hp: 300, name });
const line = (x0, z0, x1, z1, k = 'fence', r = .6, gap = 1.1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / gap)); return Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, r, k]); };
const T = (...a) => a.map(([x, z]) => [x, z, .8, 'tree']), K = (k, r, ...a) => a.map(([x, z, q]) => [x, z, q ?? r, k]);
const CAMP0 = [[-10, 4, 2.8, 'camp'], [10, 4, 2.8, 'camp'], [-14, 14, 1.5, 'tower'], [14, 14, 1.5, 'tower']];
// 적장. look: [겉모습, 옷 색, 무기], flee: 체력이 다하면 물러남(글은 배너에)
const off = (name, title, hp, look, o = {}) => ({ name, title, hp, sp: 4.8, moves: ['slash', 'combo', 'big'], look, ...o });
const boss = (name, title, hp, look, o = {}) => off(name, title, hp, look, { boss: 1, sp: 5, moves: ['slash', 'combo', 'big', 'rush'], ...o });
const pal = (name, title, look) => ({ name, title, hp: 9999, sp: 5, moves: ['slash', 'combo'], look });
// 군복 색: 위 자주, 오 붉은색, 원소 황토, 남중 풀색
const WEI = { body: 'armor', cloth: [.085, .05, .13], flag: '#43305c' }, WU = { body: 'armor', cloth: [.34, .045, .03], flag: '#a3281c' }, YUAN = { body: 'armor', cloth: [.40, .23, .045], flag: '#b07a1e' }, NAN = { body: 'turban', cloth: [.10, .15, .05], flag: '#4d6b2a' }, QIAN = { body: 'armor', cloth: [.30, .16, .10], flag: '#8a5a34' };
const VIOLET = [.13, .06, .18], RED = [.5, .06, .04], OCHRE = [.45, .27, .06], TEAL = [.06, .22, .2], INK = [.07, .08, .12], MOSS = [.14, .24, .08], RUST = [.38, .14, .06], BLUE = [.08, .16, .38];
const field = {
  id: 'field', no: 1, name: '황건의 들판', year: 184, where: '어느 들판', look: 'dusk', foe: { body: 'turban', cloth: null, flag: '#a67a2a' }, map: map(), base: base(), goal: 'boss',
  story: '머리에 누런 두건을 두른 무리가 고을을 태우고 있습니다. 거점 셋을 빼앗아 북문을 열고 장각을 쓰러뜨리세요.', win: '장각이 쓰러지고 황건의 무리가 흩어졌습니다',
  camps: [
    { id: 0, name: '동쪽 목책', x: -37, z: 72, r: 9, officer: 'dengmao', quota: 46 },
    { id: 1, name: '서쪽 나루', x: 37, z: 82, r: 9, officer: 'cheng', quota: 46 },
    { id: 2, name: '중앙 진영', x: 0, z: 124, r: 10, officer: 'liang', quota: 54 },
  ],
  rescue: { x: -4, z: 60, at: 100, limit: 90, siege: 30, foe: 'bao', lord: 'liubei' }, final: { x: 0, z: 178, quota: 60, officers: ['jiao'], text: '장각을 쓰러뜨리면 이깁니다' }, raid: RAID,
  props: [
  [-45, 78, 2.6, 'tent'], [-46, 67, 2.6, 'tent'], [-33, 82, 2.2, 'tent'], [-28, 64, 1.1, 'crates'], [-40, 61, 1.5, 'tower'],
  [46, 90, 2.6, 'tent'], [47, 78, 2.6, 'tent'], [30, 92, 2.2, 'tent'], [28, 73, 1.1, 'crates'], [41, 70, 1.5, 'tower'],
  [-12, 131, 2.8, 'tent'], [12, 131, 2.8, 'tent'], [-10, 116, 1.1, 'crates'], [10, 116, 1.1, 'crates'], [-15, 122, 1.5, 'tower'], [15, 122, 1.5, 'tower'],
  [-18, 184, 3, 'tent'], [18, 184, 3, 'tent'], [-13, 170, 1.3, 'crates'], [13, 170, 1.3, 'crates'],
  [-10, 4, 2.8, 'camp'], [10, 4, 2.8, 'camp'], [-14, 14, 1.5, 'tower'], [14, 14, 1.5, 'tower'],
  [-22, 34, .7, 'tree'], [19, 41, .7, 'tree'], [-50, 40, .8, 'tree'], [48, 45, .8, 'tree'], [20, 60, 1.4, 'rock'], [-20, 95, 1.5, 'rock'], [24, 106, .7, 'tree'], [-30, 110, .8, 'tree'], [-52, 108, .8, 'tree'], [52, 118, .8, 'tree'], [34, 128, 1.6, 'rock'], [-34, 134, .8, 'tree'],
],
  buns: [[-42, 73], [-32, 71], [43, 84], [33, 81], [-5, 128], [5, 128], [-7, 166], [7, 166], [6, 18]],
  paths: [[[0, 0], [1, 25], [-4, 45], [-3, 62], [3, 90], [0, 124], [0, 150], [0, 178]], [[-1, 34], [-20, 50], [-37, 72], [-30, 100], [-6, 122]], [[1, 34], [20, 55], [37, 82], [28, 106], [6, 124]]],
};
const banha = {
  id: 'banha', hard: 1.12, no: 6, name: '반하 싸움', year: 191, where: '기주 반하', look: 'morning', foe: YUAN, map: river(118, 5.5), base: base('공손찬 본진'), goal: 'boss',
  story: '다리에서 밀린 공손찬이 문추에게 쫓기고 있습니다. 이름 없는 젊은 장수 조운이 창을 들고 언덕을 내려갑니다.', win: '원소군이 물러났습니다. 공손찬이 젊은 장수의 이름을 물었습니다',
  cast: { munchu: off('문추', '원소의 맹장', 1500, ['cheng', OCHRE, 'glaive'], { flee: '문추가 말을 돌려 달아났습니다' }), gongson: pal('공손찬', '북평 태수', ['liubei', [.6, .6, .62], 'glaive']), gukui: off('국의', '원소군 선봉', 2100, ['dengmao', OCHRE, 'glaive']), gung: off('궁노대장', '원소군', 1700, ['liang', OCHRE, 'mace']), munchu2: boss('문추', '원소의 맹장', 4200, ['cheng', OCHRE, 'glaive'], { flee: '문추와 원소군이 물러났습니다' }) },
  camps: [{ id: 0, name: '선봉 진영', x: -34, z: 76, r: 9, officer: 'gukui', quota: 48 }, { id: 1, name: '궁노 진지', x: 35, z: 88, r: 9, officer: 'gung', quota: 44 }],
  rescue: { x: 2, z: 52, at: 5, limit: 100, siege: 26, foe: 'munchu', lord: 'gongson' }, volley: { every: 6.5, n: 4, r: 1.9, dmg: 55, z0: 60, z1: 112, until: 1 },
  final: { x: 0, z: 164, quota: 60, officers: ['munchu2'], text: '다리를 건너 문추를 물리치세요' }, ambush: [{ on: 'cross', x: 26, z: 148, n: 18, title: '복병', text: '강 건너 숲에 원소군이 숨어 있었습니다' }], raid: RAID,
  props: [...CAMP0, ...K('tent', 2.6, [-43, 82], [-42, 70], [44, 94], [45, 82], [-16, 172], [16, 172], [-20, 158], [20, 156]), ...K('crates', 1.2, [-26, 70], [27, 80], [-10, 176], [10, 178]), ...K('tower', 1.5, [26, 96], [41, 78], [-12, 132], [12, 132]), ...T([-20, 30], [18, 36], [-48, 50], [50, 56], [-14, 92], [14, 100], [-50, 100], [38, 140], [30, 152], [-34, 142], [-44, 160], [46, 168]), ...K('rock', 1.6, [22, 62], [-22, 58], [-18, 106], [48, 108])],
  buns: [[-38, 78], [-30, 74], [39, 90], [31, 86], [-7, 160], [7, 160], [6, 18], [-5, 108]], paths: [[[0, 0], [2, 26], [2, 52], [0, 90], [0, 118], [0, 164]], [[2, 40], [-20, 60], [-34, 76], [-14, 104], [0, 112]], [[2, 48], [22, 70], [35, 88], [14, 106], [0, 112]]],
};
const yeonam = {
  id: 'yeonam', hard: 1.3, no: 21, name: '여남 탈출', year: 201, where: '여남 산골짜기', look: 'night', foe: WEI, map: map({ wall: 142, gate: 6 }), base: null, goal: 'exit', chase: { every: 17, n: 10, max: 26 },
  story: '싸움에서 진 유비가 산골짜기에 갇혔습니다. 밤새 말을 달려온 조운이 길을 엽니다. 골짜기 끝까지 빠져나가면 이깁니다.', win: '유비를 데리고 골짜기를 빠져나왔습니다. 형주로 가는 길이 열렸습니다',
  cast: { goram: off('고람', '조조군 장수', 1900, ['cheng', VIOLET, 'glaive']), heojeo: off('허저', '조조의 호위장', 2700, ['bao', VIOLET, 'mace'], { sp: 4.9, moves: ['slash', 'big', 'rush'], flee: '허저가 군사를 물렸습니다' }), ijeon: off('이전', '조조군 장수', 2300, ['cheng', TEAL, 'glaive'], { flee: '이전이 군사를 물렸습니다' }), ugeum: off('우금', '조조군 장수', 2000, ['liang', INK, 'glaive'], { flee: '우금이 진을 버리고 물러났습니다' }), janghap: off('장합', '조조군 장수', 2700, ['dengmao', VIOLET, 'glaive'], { sp: 5, moves: ['slash', 'combo', 'big', 'rush'], flee: '장합이 길을 내주었습니다' }) },
  camps: [{ id: 0, name: '아래 골짜기', x: 27, z: 84, r: 8, officer: 'ugeum', quota: 40 }, { id: 1, name: '바윗길', x: -25, z: 112, r: 8, officer: 'heojeo', quota: 44 }, { id: 2, name: '골짜기 목', x: 2, z: 122, r: 8, officer: 'ijeon', quota: 44 }],
  rescue: { x: -14, z: 50, at: 4, limit: 95, siege: 28, foe: 'goram', lord: 'liubei' }, final: { x: 0, z: 187, r: 8, quota: 40, officers: ['janghap'], fx: 0, fz: 164, text: '장합을 뚫고 골짜기 끝으로 가세요' },
  ambush: [{ on: 'zone', x: 4, z: 72, r: 14, n: 16, px: 26, pz: 66, title: '횃불이 오른다', text: '비탈 위에서 조조군이 내려옵니다' }],
  props: [...K('cliff', 7, [-52, 18, 9], [-54, 38, 8], [-50, 58, 9], [-52, 80, 9], [-54, 100, 8], [-50, 128, 9], [52, 14, 9], [50, 34, 9], [54, 54, 8], [50, 74, 7], [53, 94, 9], [50, 114, 9], [52, 132, 8], [-40, 164, 9], [-32, 180, 9], [-46, 188, 8], [40, 162, 9], [33, 179, 9], [46, 190, 8]), ...K('cliff', 5, [6, 92, 6], [22, 60, 4.5], [-30, 86, 5], [22, 118, 5]), ...K('tower', 1.5, [36, 92], [-34, 118]), ...K('tent', 2.4, [36, 80], [30, 95], [-34, 106], [-17, 152], [17, 152]), ...K('crates', 1.2, [19, 88], [-16, 116]), ...T([-20, 24], [16, 30], [-34, 34], [36, 40], [-38, 66], [38, 62], [12, 134], [-18, 170], [18, 172])],
  buns: [[30, 86], [24, 80], [-28, 114], [-22, 108], [5, 20], [-8, 160], [8, 160]], paths: [[[0, 4], [-4, 26], [-12, 50], [4, 70], [-10, 92], [0, 126], [0, 142], [0, 190]], [[4, 70], [24, 78], [27, 84]], [[-10, 92], [-25, 112], [0, 130]]],
};
// 팔문금쇄진: 여덟 문이 난 둥근 울타리
const RING = 33;
const ringFence = () => { const a = []; for (let k = 0; k < 190; k++) { const t = k / 190 * Math.PI * 2, q = ((t / (Math.PI / 4)) % 1 + 1) % 1; if (Math.min(q, 1 - q) * RING * Math.PI / 4 < 4.6) continue; a.push([Math.sin(t) * RING, 104 + Math.cos(t) * RING, .6, 'fence']); } return a; };
const sinya = {
  id: 'sinya', hard: 1.0, no: 24, name: '팔문금쇄진', year: 207, where: '신야', look: 'overcast', foe: WEI, map: map({ wall: 156, gate: 6 }), base: base('유비 본진'), goal: 'boss',
  story: '조인이 여덟 문을 낸 진을 펼쳤습니다. 서서가 일러 줍니다. 동남쪽 생문으로 들어가 서쪽 경문으로 나오면 진이 무너진다고.', win: '진이 흩어지고 조인이 밤길로 달아났습니다. 신야 백성이 문을 열어 맞았습니다',
  cast: { yeogwang: off('여광', '조조군 부장', 1700, ['dengmao', VIOLET, 'glaive']), ijeon: off('이전', '조조군 장수', 2300, ['liang', TEAL, 'glaive'], { flee: '이전이 진 밖으로 물러났습니다' }), sumun: off('수문장', '경문을 지키는 장수', 2000, ['cheng', INK, 'mace']), join: boss('조인', '조조의 사촌 아우', 4600, ['dengmao', VIOLET, 'glaive'], { flee: '조인이 군사를 거두어 달아났습니다' }) },
  camps: [{ id: 0, name: '앞 진영', x: -6, z: 44, r: 8, officer: 'yeogwang', quota: 34 }, { id: 1, name: '진 한가운데', x: 0, z: 104, r: 9, officer: 'ijeon', quota: 54, via: [-23.3, 80.7], viaText: '동남쪽 생문으로 들어가세요' }, { id: 2, name: '경문', x: 43, z: 104, r: 7, officer: 'sumun', quota: 34, via: [33, 104], viaText: '서쪽 경문으로 나가세요' }],
  traps: [[0, 71, '사문'], [23.3, 80.7, '휴문'], [-33, 104, '두문'], [-23.3, 127.3, '경문(놀랄 경)'], [0, 137, '개문'], [23.3, 127.3, '상문']].map(([x, z, name]) => ({ x, z, r: 4.5, n: 13, title: `${name}은 함정`, text: '숨어 있던 군사가 쏟아집니다' })), order: 1,
  rescue: null, final: { x: 0, z: 180, quota: 54, officers: ['join'], text: '무너진 진을 지나 조인을 물리치세요' }, raid: { ...RAID, first: 60, every: 45 },
  props: [...CAMP0, ...ringFence(), ...K('tent', 2.4, [-14, 184], [15, 184], [-18, 172], [50, 92], [50, 116]), ...K('tower', 1.5, [-12, 98], [12, 98], [-12, 111], [12, 111], [-28, 164], [28, 164]), ...K('crates', 1.2, [-16, 46], [5, 50], [10, 176]), ...T([-30, 30], [28, 28], [-50, 58], [48, 60], [-52, 96], [-48, 136], [48, 138], [-38, 174], [40, 178]), ...K('rock', 1.5, [22, 52], [-34, 54], [-44, 118])],
  buns: [[-9, 46], [-2, 42], [-4, 108], [4, 108], [45, 100], [45, 108], [-8, 176], [8, 170]], paths: [[[0, 0], [-6, 44], [-23.3, 80.7], [0, 104], [33, 104], [43, 104], [34, 140], [0, 156], [0, 180]], [[-6, 44], [0, 71]], [[0, 104], [0, 156]]], ring: [0, 104, 33],
};
const bakmang = {
  id: 'bakmang', hard: 1.08, no: 26, name: '박망파', year: 207, where: '박망 언덕', look: 'autumn', foe: WEI, map: map({ wall: 132, gate: 7 }), base: base('유비 본진'), goal: 'boss',
  story: '갓 세상에 나온 제갈량이 첫 계책을 냅니다. 갈대 우거진 길 깊숙이 하후돈을 끌어들여 불로 끝냅니다.', win: '불길 속에서 하후돈의 대군이 무너졌습니다. 제갈량의 첫 싸움이 끝났습니다',
  cast: { hanho: off('한호', '조조군 부장', 1900, ['bao', VIOLET, 'mace'], { flee: '한호가 불길을 피해 달아났습니다' }), ijeon: off('이전', '조조군 장수', 2200, ['liang', TEAL, 'glaive'], { flee: '이전이 뒤늦게 군사를 돌렸습니다' }), hahudon: boss('하후돈', '외눈의 맹장', 4700, ['dengmao', RUST, 'glaive'], { flee: '하후돈이 불 속을 뚫고 달아났습니다' }) },
  camps: [{ id: 0, name: '박망 어귀', x: 6, z: 56, r: 9, officer: 'hanho', quota: 46 }, { id: 1, name: '갈대밭', x: -20, z: 100, r: 9, officer: 'ijeon', quota: 54 }],
  rescue: null, final: { x: 0, z: 172, quota: 62, officers: ['hahudon'], text: '불길 너머 하후돈을 물리치세요' }, ambush: [{ on: 'camp', v: 1, x: 24, z: 96, n: 18, title: '불을 놓아라', text: '갈대밭에 불이 붙었습니다. 불 속에 오래 있지 마세요' }],
  fire: [[22, 84, 6], [30, 98, 7], [14, 112, 5.5], [-36, 84, 6.5], [-40, 106, 6], [-8, 82, 4.5]].map(([x, z, r]) => ({ x, z, r, on: 'camp', v: 1 })).concat([[-26, 150, 7], [27, 152, 7], [-22, 176, 6], [23, 178, 6], [0, 192, 6]].map(([x, z, r]) => ({ x, z, r, on: 'gate' }))), raid: RAID,
  props: [...CAMP0, ...K('cliff', 7, [-54, 44, 8], [-50, 66, 8], [-54, 88, 7], [-54, 116, 8], [54, 40, 8], [50, 62, 8], [54, 84, 7], [50, 112, 8]), ...K('reed', .5, [-10, 76], [10, 78], [24, 88], [28, 100], [20, 108], [-34, 88], [-38, 100], [-30, 112], [-6, 114], [8, 92], [-26, 146], [26, 148], [-20, 170], [22, 172]), ...K('crates', 1.2, [17, 60], [-28, 94], [-10, 166]), ...K('tent', 2.5, [18, 48], [-15, 184], [15, 186]), ...T([-24, 32], [24, 34], [-30, 58], [34, 70], [4, 120], [-40, 150], [42, 154], [-44, 180], [45, 184])],
  buns: [[2, 58], [10, 54], [-24, 102], [-16, 98], [-6, 164], [7, 164], [6, 18]], paths: [[[0, 0], [2, 30], [6, 56], [-4, 80], [-20, 100], [-4, 120], [0, 132], [0, 172]]],
};
const jangpan = {
  id: 'jangpan', hard: 1.35, no: 28, name: '장판파', year: 208, where: '당양 장판', look: 'dust', foe: WEI, map: river(150, 4.6), base: null, goal: 'exit', chase: { every: 11, n: 14, max: 42 }, ally: { start: 8, max: 8 },
  story: '조조의 대군이 피난하는 백성을 덮쳤습니다. 흩어진 유비의 식구를 찾아 조운이 홀로 말머리를 돌립니다. 아이를 품고 다리까지 달리세요.', win: '아이는 품 안에서 곤히 자고 있었습니다. 다리 위에서 장비가 길을 막아섰습니다',
  cast: { sunu: off('순우도', '조인의 부장', 1500, ['cheng', VIOLET, 'glaive']), mitcuk: pal('미축', '유비의 신하', ['liubei', TEAL, 'twin']), hahueun: off('하후은', '조조의 칼을 멘 장수', 1900, ['bao', VIOLET, 'mace'], { moves: ['slash', 'big', 'rush'] }), anmyeong: off('안명', '조홍의 부장', 2300, ['liang', RUST, 'glaive']), janghap: off('장합', '조조군 장수', 3000, ['dengmao', VIOLET, 'glaive'], { sp: 5.2, hunt: 1, moves: ['slash', 'combo', 'big', 'rush'], flee: '장합이 놀라 물러났습니다' }), jongsin: off('종신', '하후돈의 부장', 2000, ['dengmao', INK, 'glaive']), jongjin: off('종진', '종신의 형', 1700, ['cheng', INK, 'glaive'], { hunt: 1 }), jangbi: pal('장비', '연나라 사람', ['zhangfei', null, 'glaive']) },
  camps: [{ id: 0, name: '버려진 수레 길', x: 32, z: 80, r: 8.5, officer: 'hahueun', quota: 48, gift: 'sword' }, { id: 1, name: '언덕 아래 큰길', x: 2, z: 100, r: 8.5, officer: 'jongsin', quota: 50 }, { id: 2, name: '무너진 우물가', x: -30, z: 122, r: 8, officer: 'anmyeong', quota: 54, gift: 'child' }],
  rescue: { x: -20, z: 46, at: 4, limit: 90, siege: 26, foe: 'sunu', lord: 'mitcuk' }, final: { x: 0, z: 176, r: 9, quota: 0, officers: [], friend: 'jangbi', text: '아이를 품고 다리 건너 장비에게 가세요' },
  ambush: [{ on: 'gate', x: 6, z: 124, n: 26, officer: 'janghap', title: '장합이 길을 막는다', text: '싸우든 비켜 가든 다리까지 가면 됩니다' }, { on: 'zone', x: 0, z: 136, r: 12, need: 'gate', n: 14, px: -22, pz: 132, officer: 'jongjin', title: '종진', text: '다리 앞까지 쫓아왔습니다' }],
  props: [...K('house', 3.4, [-42, 112], [-41, 130], [-17, 116], [-42, 84], [44, 70], [22, 40]), ...K('wall', 1, ...[[-36, 111], [-34, 110.5], [-32, 110], [-20, 126], [-19.5, 128], [-19, 130]]), ...K('cart', 1.5, [24, 70], [38, 74], [40, 88], [26, 90], [12, 62], [-10, 72], [13, 92], [-30, 40], [-12, 36], [14, 118]), ...K('well', 1, [-25, 126]), ...K('crates', 1.1, [34, 66], [18, 82], [-4, 48], [-46, 60]), ...T([-48, 30], [44, 30], [16, 24], [-52, 74], [52, 104], [-52, 136], [44, 134], [28, 138], [-14, 140], [-30, 168], [30, 170], [18, 186], [-18, 188]), ...K('rock', 1.6, [52, 52], [-12, 88], [20, 108], [48, 120])],
  buns: [[28, 82], [36, 78], [-33, 124], [-28, 118], [6, 20], [5, 102]], paths: [[[0, 4], [-8, 26], [-20, 46], [0, 66], [4, 100], [0, 130], [0, 150], [0, 180]], [[0, 66], [32, 80], [4, 110]], [[4, 100], [-18, 112], [-30, 122], [0, 134]]],
};
const jeokbyeok = {
  id: 'jeokbyeok', no: 30, name: '적벽과 오림', year: 208, where: '장강 북쪽 기슭', look: 'firenight', foe: WEI, map: map({ wall: 134, gate: 7 }), base: base('나루'), goal: 'boss', shore: 1,
  story: '동남풍이 붑니다. 강을 덮은 배들이 불길에 싸이고 조조의 진영까지 불이 번집니다. 오림 숲길에서 달아나는 조조를 쫓으세요.', win: '조조는 겨우 몸만 빠져나갔습니다. 강물은 밤새 붉었습니다',
  cast: { suchae: off('수채대장', '조조군 물길 장수', 2000, ['cheng', INK, 'glaive']), gunryang: off('군량대장', '조조군 부장', 2100, ['bao', VIOLET, 'mace'], { moves: ['slash', 'big', 'rush'] }), janghap: off('장합', '조조군 장수', 2600, ['dengmao', VIOLET, 'glaive'], { sp: 5, flee: '장합이 조조를 지키러 달려갔습니다' }), seohwang: boss('서황', '큰 도끼를 쓰는 장수', 4800, ['liang', TEAL, 'mace'], { flee: '서황이 버티는 사이 조조가 달아났습니다' }) },
  camps: [{ id: 0, name: '강가 목책', x: -34, z: 56, r: 9, officer: 'suchae', quota: 46 }, { id: 1, name: '군량 더미', x: 34, z: 74, r: 9, officer: 'gunryang', quota: 48 }, { id: 2, name: '오림 어귀', x: -4, z: 110, r: 9, officer: 'janghap', quota: 52 }],
  rescue: null, final: { x: 0, z: 174, quota: 60, officers: ['seohwang'], text: '서황을 물리치고 조조를 쫓으세요' }, ambush: [{ on: 'cross', x: -24, z: 160, n: 18, title: '오림의 숲', text: '뒤를 막는 조조군이 나타났습니다' }],
  fire: [[-46, 40, 6, 't', 0], [-50, 62, 6, 't', 0], [-22, 44, 4, 't', 0], [46, 60, 6, 't', 0], [48, 84, 6, 't', 0], [20, 60, 4.5, 'camp', 1], [-20, 80, 5, 'camp', 1], [24, 96, 5.5, 'camp', 2], [-30, 100, 5.5, 'camp', 2], [18, 122, 5, 'camp', 2], [-26, 176, 6, 'gate'], [28, 170, 6, 'gate']].map(([x, z, r, on, v]) => ({ x, z, r, on, v })), raid: { ...RAID, every: 46, max: 15 },
  props: [...CAMP0, ...K('tent', 2.6, [-42, 50], [-41, 66], [42, 66], [43, 82], [-14, 118], [10, 120], [-16, 184], [16, 184]), ...K('crates', 1.4, [28, 68], [38, 84], [26, 80], [-26, 52], [6, 104]), ...K('tower', 1.5, [-27, 64], [24, 84], [-14, 102], [-12, 148], [12, 148]), ...K('ship', 5.5, [-36, 17], [37, 19], [52, 40]), ...K('water', 11, [-37, 17], [38, 19], [53, 41, 9]), ...T([-20, 34], [16, 42], [2, 78], [44, 104], [-46, 116], [-34, 150], [-30, 166], [-40, 178], [34, 154], [40, 176], [24, 188], [-22, 190], [-12, 162], [14, 160])],
  buns: [[-38, 58], [-30, 54], [38, 76], [30, 72], [-8, 112], [0, 108], [-7, 166], [7, 166]], paths: [[[0, 0], [0, 40], [2, 78], [-4, 110], [0, 134], [0, 174]], [[0, 30], [-34, 56], [-24, 90], [-4, 110]], [[0, 44], [34, 74], [14, 104], [-4, 110]]],
};
const gyeyang = {
  id: 'gyeyang', no: 33, name: '계양성', year: 209, where: '계양', look: 'noon', foe: QIAN, map: map({ wall: 138, gate: 6, half: 2.4, kind: 'fort' }), base: base('조운 본진'), goal: 'boss',
  story: '삼천 군사로 계양을 얻겠다고 군령장을 썼습니다. 창을 던지는 진응과 호랑이를 잡았다는 포륭이 성 밖에 진을 쳤습니다.', win: '조범이 성문을 열고 항복했습니다. 조운은 혼담도 재물도 받지 않았습니다',
  cast: { jineung: off('진응', '창 던지는 장수', 2200, ['cheng', RUST, 'glaive'], { moves: ['slash', 'rush', 'big'] }), poryung: off('포륭', '호랑이를 잡은 장수', 2500, ['bao', RUST, 'mace'], { moves: ['slash', 'big', 'rush'] }), jobeom: boss('조범', '계양 태수', 4300, ['liang', OCHRE, 'glaive'], { flee: '조범이 무기를 버리고 항복했습니다' }) },
  camps: [{ id: 0, name: '사냥꾼 진영', x: 32, z: 64, r: 9, officer: 'poryung', quota: 50 }, { id: 1, name: '성문 앞 진영', x: -26, z: 98, r: 9, officer: 'jineung', quota: 54 }],
  rescue: null, volley: { every: 5.5, n: 5, r: 1.9, dmg: 60, z0: 92, z1: 136, until: 'gate' }, final: { x: 0, z: 174, quota: 60, officers: ['jobeom'], text: '성안으로 들어가 조범을 붙잡으세요' }, ambush: [{ on: 'cross', x: 20, z: 160, n: 20, title: '거짓 항복', text: '성안 골목에 군사가 숨어 있었습니다' }], raid: RAID,
  props: [...CAMP0, ...K('tent', 2.6, [40, 58], [41, 70], [-35, 104], [-34, 92]), ...K('tower', 1.5, [24, 72], [-18, 106]), ...K('crates', 1.2, [26, 56], [-20, 90], [-9, 166], [10, 182]), ...K('house', 3.4, [-26, 158], [-38, 170], [-24, 182], [30, 176], [38, 158], [24, 190], [-46, 186], [48, 184]), ...T([-18, 36], [20, 34], [-46, 44], [50, 40], [6, 70], [-6, 60], [48, 96], [22, 112], [-50, 74], [-12, 194], [12, 150]), ...K('rock', 1.7, [-30, 56], [10, 88], [40, 116])],
  buns: [[36, 66], [28, 62], [-30, 100], [-22, 96], [-6, 164], [7, 168], [6, 18]], paths: [[[0, 0], [4, 40], [2, 80], [0, 138], [0, 174]], [[4, 40], [32, 64], [10, 90]], [[2, 70], [-26, 98], [0, 124]], [[-30, 172], [0, 174], [36, 172]]],
};
const janggang = {
  id: 'janggang', hard: 1.15, no: 38, name: '장강의 아두', year: 212, where: '유강 나루', look: 'morning', foe: WU, map: river(112, 5, 7), base: null, goal: 'boss', limit: { t: 330, text: '배가 아두를 싣고 떠났습니다' }, ally: { start: 16, max: 18 },
  story: '손부인이 어린 아두를 데리고 오나라 배에 올랐습니다. 배가 떠나기 전에 나루를 뚫고 배다리를 건너 아이를 되찾으세요.', win: '아두를 안아 들었습니다. 배는 빈 돛으로 강을 내려갔습니다',
  cast: { sasa: off('나루지기 장수', '오나라 군', 1900, ['cheng', RED, 'glaive']), sugun: off('물길 대장', '오나라 군', 2100, ['liang', RED, 'mace']), juseon: boss('주선', '배를 맡은 장수', 4200, ['dengmao', RED, 'glaive']), jangbi: pal('장비', '연나라 사람', ['zhangfei', null, 'glaive']) },
  camps: [{ id: 0, name: '아래 나루', x: 32, z: 62, r: 8.5, officer: 'sasa', quota: 44 }, { id: 1, name: '위 나루', x: -30, z: 86, r: 8.5, officer: 'sugun', quota: 50 }],
  rescue: null, volley: { every: 6, n: 4, r: 1.9, dmg: 55, z0: 74, z1: 108, until: 1 }, final: { x: 0, z: 152, quota: 54, officers: ['juseon'], friend: 'jangbi', text: '배다리를 건너 주선을 쓰러뜨리세요' }, raid: null, chase: { every: 24, n: 9, max: 20 },
  props: [...K('ship', 5.5, [-29, 158], [30, 162], [-20, 183], [22, 186], [48, 143]), ...K('water', 10, [-31, 159, 11], [32, 163, 11], [-21, 184], [23, 187], [49, 143, 9], [-49, 138, 9]), ...K('crates', 1.3, [24, 56], [38, 70], [40, 58], [-22, 80], [-38, 92], [-36, 78], [10, 98], [-9, 142], [10, 144]), ...K('tower', 1.5, [22, 70], [-20, 94]), ...K('house', 3.2, [44, 48], [-46, 70], [-20, 30], [24, 28]), ...K('water', 6, [48, 92, 7], [-50, 98, 5]), ...T([8, 40], [-10, 52], [-44, 40], [50, 28], [4, 76], [-52, 30], [16, 90]), ...K('rock', 1.4, [-8, 68], [46, 76])],
  buns: [[36, 64], [28, 60], [-34, 88], [-26, 84], [-5, 138], [5, 138], [5, 20]], paths: [[[0, 0], [0, 40], [2, 80], [0, 112], [0, 152]], [[0, 44], [32, 62], [4, 88]], [[0, 60], [-30, 86], [0, 104]]],
};
const hansu = {
  id: 'hansu', hard: 0.95, no: 46, name: '한수', year: 219, where: '한중 한수', look: 'morning', foe: WEI, map: river(116, 5.5), base: base('빈 진영'), goal: 'boss',
  story: '군량을 태우러 간 황충이 돌아올 때가 지났습니다. 조운이 몇십 기만 데리고 강을 따라 나섭니다. 조조의 대군이 온 들을 덮고 있습니다.', win: '유비가 싸움터를 둘러보고 말했습니다. 자룡은 온몸이 담력이라고',
  cast: { moyong: off('모용렬', '조조군 부장', 1900, ['cheng', VIOLET, 'glaive']), chobyeong: off('초병', '조조군 부장', 2200, ['bao', INK, 'mace'], { moves: ['slash', 'big', 'rush'] }), janghap: off('장합', '조조군 장수', 2500, ['dengmao', VIOLET, 'glaive'], { sp: 5, moves: ['slash', 'combo', 'big', 'rush'], flee: '장합은 조운의 깃발을 보고 싸우려 하지 않았습니다' }), hwangchung: pal('황충', '늙은 명궁', ['hwangchung', null, 'glaive']), seohwang: boss('서황', '큰 도끼를 쓰는 장수', 5000, ['liang', TEAL, 'mace'], { flee: '서황이 강을 따라 물러났습니다' }) },
  camps: [{ id: 0, name: '갈림길', x: -30, z: 62, r: 8.5, officer: 'moyong', quota: 46 }, { id: 1, name: '강가 언덕', x: 32, z: 86, r: 9, officer: 'chobyeong', quota: 52 }],
  rescue: { x: -6, z: 92, at: 60, limit: 85, siege: 32, foe: 'janghap', lord: 'hwangchung' }, final: { x: 0, z: 166, quota: 64, officers: ['seohwang'], text: '강을 건너 서황을 물리치세요' },
  ambush: [{ on: 'camp', v: 2, x: 0, z: 52, n: 26, group: 'raid', title: '깃발을 눕히고 문을 열어라', text: '빈 진영에 조조군이 몰려옵니다. 본진을 살피세요' }, { on: 'cross', x: -26, z: 144, n: 18, title: '강 건너 군량 창고', text: '창고를 지키던 군사가 달려옵니다' }], raid: { ...RAID, first: 40, every: 34 },
  props: [...CAMP0, ...line(-26, 20, -9, 24), ...line(9, 24, 26, 20), ...K('tent', 2.6, [-39, 58], [-38, 70], [41, 90], [40, 78], [-16, 176], [17, 176]), ...K('crates', 1.4, [-24, 54], [24, 92], [-18, 152], [-24, 160], [20, 154], [26, 162]), ...K('tower', 1.5, [24, 80], [-22, 70], [-11, 132], [11, 132]), ...T([-46, 36], [44, 40], [14, 46], [-14, 78], [18, 104], [-44, 96], [48, 104], [-40, 140], [42, 138], [38, 178], [-38, 180]), ...K('rock', 1.8, [12, 66], [-50, 80], [50, 66], [-20, 106])],
  buns: [[-34, 64], [-26, 60], [36, 88], [28, 84], [-7, 158], [7, 158], [5, 16], [-5, 16]], paths: [[[0, 0], [0, 40], [0, 92], [0, 116], [0, 166]], [[0, 36], [-30, 62], [-6, 92]], [[0, 50], [32, 86], [4, 108]]],
};
const iryeong = {
  id: 'iryeong', hard: 0.82, no: 51, name: '이릉의 불길', year: 222, where: '효정 숲', look: 'firenight', foe: WU, map: map({ wall: 140, gate: 7 }), base: null, goal: 'boss', chase: { every: 15, n: 11, max: 30 }, ally: { start: 14, max: 14 },
  story: '숲을 따라 늘어선 진영이 한꺼번에 불길에 싸였습니다. 강주에서 달려온 조운이 불 속에서 유비를 찾습니다.', win: '주연이 쓰러지자 오나라 군사가 물러섰습니다. 유비는 백제성으로 들어갔습니다',
  cast: { osun: off('오군 선봉장', '육손의 부장', 2000, ['cheng', RED, 'glaive']), obu: off('오군 부장', '육손의 부장', 2300, ['bao', RED, 'mace'], { moves: ['slash', 'big', 'rush'] }), ochu: off('오군 추격장', '육손의 부장', 2400, ['liang', RED, 'glaive'], { moves: ['slash', 'combo', 'rush'] }), juyeon: boss('주연', '오나라 장수', 5000, ['dengmao', RED, 'glaive']) },
  camps: [{ id: 0, name: '타는 첫째 진영', x: 30, z: 58, r: 8.5, officer: 'osun', quota: 46 }, { id: 1, name: '타는 둘째 진영', x: -30, z: 80, r: 8.5, officer: 'obu', quota: 50 }],
  rescue: { x: 2, z: 108, at: 40, limit: 120, siege: 32, foe: 'ochu', lord: 'liubei' }, volley: { every: 7, n: 4, r: 2, dmg: 60, z0: 40, z1: 136, until: 'gate' }, final: { x: 0, z: 174, quota: 60, officers: ['juyeon'], text: '백제성 길목의 주연을 쓰러뜨리세요' },
  fire: [[42, 48, 6, 't', 0], [44, 66, 5.5, 't', 0], [16, 46, 4.5, 't', 0], [-42, 70, 6, 't', 0], [-42, 90, 6, 't', 0], [-14, 66, 5, 't', 0], [18, 78, 5, 't', 25], [-16, 96, 5, 't', 40], [26, 102, 6, 't', 55], [-28, 118, 6, 't', 70], [20, 126, 5, 'camp', 1], [-22, 160, 6, 'gate'], [24, 158, 6, 'gate'], [-26, 184, 6, 'gate'], [27, 186, 6, 'gate']].map(([x, z, r, on, v]) => ({ x, z, r, on, v })), raid: null,
  props: [...K('tent', 2.6, [38, 56], [36, 68], [-38, 78], [-37, 90], [-22, 26], [22, 26], [-15, 184], [16, 182]), ...K('crates', 1.2, [24, 50], [-24, 88], [-10, 40], [10, 164]), ...K('tower', 1.5, [22, 64], [-22, 72], [-12, 150], [12, 150]), ...T([-14, 34], [14, 32], [-34, 44], [50, 32], [4, 58], [-4, 78], [10, 92], [48, 84], [46, 116], [-50, 60], [-48, 106], [-46, 130], [-10, 126], [14, 114], [40, 134], [-36, 156], [38, 170], [-40, 176], [6, 192])],
  buns: [[34, 60], [26, 56], [-34, 82], [-26, 78], [-7, 164], [7, 168], [5, 20]], paths: [[[0, 4], [0, 40], [4, 70], [2, 108], [0, 140], [0, 174]], [[0, 36], [30, 58], [6, 84]], [[0, 56], [-30, 80], [0, 104]]],
};
const nammang = {
  id: 'nammang', no: 53, name: '남쪽 세 진영', year: 225, where: '남중 깊은 숲', look: 'jungle', foe: NAN, map: map({ wall: 146, gate: 7 }), base: base('제갈량 본진'), goal: 'boss',
  story: '맹획이 동주 셋을 앞세워 숲속에 세 진영을 세웠습니다. 길을 아는 이가 없습니다. 조운은 길잡이를 붙잡아 한밤에 진영을 덮칩니다.', win: '맹획을 붙잡았습니다. 제갈량은 웃으며 그를 풀어 주었습니다',
  cast: { geumhwan: off('금환삼결', '첫째 동주', 2300, ['bao', MOSS, 'mace'], { moves: ['slash', 'big', 'rush'] }), dongdo: off('동도나', '둘째 동주', 2300, ['cheng', MOSS, 'glaive'], { flee: '동도나를 사로잡았습니다' }), ahoe: off('아회남', '셋째 동주', 2400, ['dengmao', MOSS, 'glaive'], { flee: '아회남을 사로잡았습니다' }), maenghoek: boss('맹획', '남중의 왕', 5200, ['bao', RUST, 'mace'], { flee: '맹획을 사로잡았습니다' }) },
  camps: [{ id: 0, name: '가운데 진영', x: 0, z: 74, r: 9, officer: 'geumhwan', quota: 48 }, { id: 1, name: '왼쪽 진영', x: 38, z: 104, r: 8.5, officer: 'dongdo', quota: 46 }, { id: 2, name: '오른쪽 진영', x: -38, z: 108, r: 8.5, officer: 'ahoe', quota: 46 }],
  rescue: null, final: { x: 0, z: 178, quota: 62, officers: ['maenghoek'], text: '맹획을 사로잡으세요' }, ambush: [{ on: 'zone', x: 24, z: 82, r: 9, n: 13, px: 30, pz: 72, title: '수풀 속 매복', text: '나무 뒤에서 남중 군사가 뛰쳐나옵니다' }, { on: 'zone', x: -24, z: 86, r: 9, n: 13, px: -32, pz: 76, title: '수풀 속 매복', text: '나무 뒤에서 남중 군사가 뛰쳐나옵니다' }], raid: RAID,
  props: [...CAMP0, ...K('water', 5, [20, 50, 6], [-26, 56, 6.5], [10, 124, 5], [-46, 84, 5], [50, 82, 5]), ...K('house', 3, [-10, 84], [10, 85], [46, 110], [44, 96], [-46, 114], [-45, 100], [-16, 188], [17, 188]), ...K('crates', 1.2, [8, 66], [30, 110], [-30, 114]), ...T([-14, 32], [12, 30], [-34, 34], [34, 32], [-46, 50], [44, 54], [-12, 58], [30, 66], [-36, 76], [18, 92], [-18, 98], [26, 124], [-24, 128], [-6, 110], [50, 128], [-52, 134], [-30, 160], [30, 158], [40, 180], [-42, 182], [-14, 164], [15, 166], [4, 48])],
  buns: [[-4, 76], [5, 72], [42, 104], [34, 100], [-42, 108], [-34, 104], [-7, 170], [7, 170]], paths: [[[0, 0], [2, 36], [0, 74], [2, 110], [0, 146], [0, 178]], [[0, 74], [24, 84], [38, 104], [4, 134]], [[0, 74], [-24, 88], [-38, 108], [-4, 134]]],
};
const bongmyeong = {
  id: 'bongmyeong', hard: 0.86, no: 58, name: '봉명산', year: 227, where: '봉명산 기슭', look: 'dust', foe: WEI, map: map({ wall: 146, gate: 8 }), base: base('선봉 진영'), goal: 'boss',
  story: '일흔을 바라보는 조운이 선봉을 달라며 물러서지 않았습니다. 도끼를 잘 쓰는 한덕이 네 아들을 데리고 길을 막습니다.', win: '늙은 장수의 창은 조금도 무디지 않았습니다. 한덕의 군사가 무기를 버렸습니다',
  cast: { hanyeong: off('한영', '한덕의 맏아들', 2100, ['cheng', RUST, 'glaive']), hanyo: off('한요', '한덕의 둘째 아들', 1900, ['liang', RUST, 'mace'], { hunt: 1, flee: '한요를 사로잡았습니다' }), hangyeong: off('한경', '한덕의 셋째 아들', 2300, ['dengmao', RUST, 'glaive'], { moves: ['slash', 'combo', 'rush'] }), hangi: off('한기', '한덕의 막내아들', 2300, ['cheng', OCHRE, 'glaive'], { moves: ['slash', 'combo', 'big'] }), handeok: boss('한덕', '서량의 대장', 5400, ['bao', RUST, 'mace']) },
  camps: [{ id: 0, name: '앞 언덕', x: -28, z: 60, r: 9, officer: 'hanyeong', quota: 46 }, { id: 1, name: '마른 내', x: 32, z: 84, r: 9, officer: 'hangyeong', quota: 48 }, { id: 2, name: '산기슭 진영', x: -16, z: 118, r: 9, officer: 'hangi', quota: 52 }],
  rescue: null, final: { x: 0, z: 176, quota: 64, officers: ['handeok'], text: '네 아들을 잃은 한덕이 도끼를 들고 나옵니다' }, ambush: [{ on: 'camp', v: 1, x: 8, z: 92, n: 16, officer: 'hanyo', title: '한요', text: '형의 원수를 갚겠다며 달려듭니다' }], raid: { ...RAID, every: 46, max: 15 },
  props: [...CAMP0, ...K('cliff', 7, [-54, 30, 8], [-50, 78, 8], [-54, 100, 8], [54, 46, 8], [52, 108, 8], [50, 130, 8], [-46, 164, 9], [46, 162, 9], [-50, 186, 8], [50, 186, 8]), ...K('rock', 1.8, [-14, 40], [14, 52], [6, 74], [-10, 92], [20, 104], [22, 128], [-34, 132], [-20, 156], [22, 158]), ...K('tent', 2.6, [-37, 66], [41, 88], [-26, 126], [-15, 186], [16, 186]), ...K('crates', 1.2, [-20, 54], [26, 78], [-8, 124]), ...K('tower', 1.5, [-20, 68], [24, 92], [-11, 160], [11, 160]), ...T([30, 34], [-34, 36], [44, 66])],
  buns: [[-32, 62], [-24, 58], [36, 86], [28, 82], [-20, 120], [-12, 116], [-7, 168], [7, 168]], paths: [[[0, 0], [-2, 36], [0, 70], [4, 100], [0, 146], [0, 176]], [[-2, 36], [-28, 60], [0, 80]], [[0, 62], [32, 84], [6, 108]], [[4, 100], [-16, 118], [0, 138]]],
};
const gigok = {
  id: 'gigok', hard: 1.35, no: 61, name: '기곡 퇴각', year: 228, where: '기곡 산길', look: 'snow', foe: WEI, map: river(136, 5, 5), base: null, goal: 'exit', chase: { every: 10, n: 13, max: 44 },
  story: '가정을 잃어 온 군대가 물러납니다. 조운이 맨 뒤에 남아 추격을 막습니다. 눈 덮인 산길을 지나 잔도까지 가면 한 사람도 잃지 않은 퇴각이 됩니다.', win: '돌아온 군사도 말도 처음 떠날 때 그대로였습니다. 제갈량이 까닭을 묻자 등지가 답했습니다. 조 장군이 홀로 뒤를 막았다고',
  cast: { soong: off('소옹', '곽회의 선봉', 2100, ['cheng', VIOLET, 'glaive']), deungji: pal('등지', '조운의 부장', ['liubei', MOSS, 'twin']), manjeong: off('만정', '위나라 장수', 2400, ['dengmao', INK, 'glaive'], { flee: '만정이 투구에 화살을 맞고 달아났습니다' }), maebok: off('위군 매복장', '곽회의 부장', 2400, ['cheng', INK, 'glaive'], { moves: ['slash', 'combo', 'rush'] }), wichu: off('위군 추격장', '곽회의 부장', 2400, ['bao', VIOLET, 'mace'], { moves: ['slash', 'big', 'rush'] }), gwakhoe: off('곽회', '위나라 부도독', 3300, ['liang', TEAL, 'glaive'], { sp: 5, hunt: 1, moves: ['slash', 'combo', 'big', 'rush'], flee: '곽회가 더 쫓지 못하고 돌아갔습니다' }) },
  camps: [{ id: 0, name: '눈길 고개', x: 30, z: 72, r: 8.5, officer: 'manjeong', quota: 48 }, { id: 1, name: '얼어붙은 숲', x: -28, z: 98, r: 8.5, officer: 'wichu', quota: 52 }, { id: 2, name: '잔도 어귀', x: 30, z: 108, r: 8, officer: 'maebok', quota: 48 }],
  rescue: { x: -10, z: 46, at: 4, limit: 95, siege: 28, foe: 'soong', lord: 'deungji' }, final: { x: 0, z: 186, r: 8, quota: 34, officers: [], fx: 0, fz: 164, text: '잔도를 건너 산길 끝까지 물러나세요' },
  ambush: [{ on: 'gate', x: 0, z: 104, n: 24, officer: 'gwakhoe', title: '곽회가 쫓아온다', text: '맞서 싸워도 되고, 다리를 건너 물러나도 됩니다' }],
  props: [...K('cliff', 7, [-52, 20, 9], [-54, 44, 8], [-50, 66, 8], [-54, 88, 8], [-52, 116, 9], [52, 22, 9], [54, 46, 8], [50, 92, 9], [54, 114, 8], [-34, 154, 9], [-40, 174, 9], [-28, 190, 8], [34, 156, 9], [40, 176, 9], [28, 191, 8]), ...K('cliff', 5, [2, 72, 5], [12, 112, 4.5], [-16, 74, 4]), ...K('tent', 2.4, [39, 66], [-36, 104]), ...K('crates', 1.2, [22, 66], [-20, 104], [8, 40]), ...K('cart', 1.5, [6, 28], [-18, 36], [-4, 94]), ...T([-24, 26], [22, 32], [-34, 52], [36, 52], [20, 90], [40, 82], [-36, 86], [-12, 118], [26, 124], [-26, 124], [-16, 160], [16, 162], [12, 178], [-12, 180])],
  buns: [[34, 74], [26, 70], [-32, 100], [-24, 96], [5, 20], [-6, 154], [6, 156]], paths: [[[0, 4], [-4, 26], [-10, 46], [10, 60], [16, 90], [0, 124], [0, 136], [0, 190]], [[10, 60], [30, 72], [16, 90]], [[16, 90], [-28, 98], [0, 124]]],
};
// ── 관우와 장비 이야기(saga 1) ── hero: 직접 움직이는 장수
const A = (id, name, title) => ({ name, title, hp: 9999, sp: 5.2, moves: ['slash', 'combo'], look: [id, null, id === 'liubei' ? 'twin' : 'glaive'] });
const DONG = { body: 'armor', cloth: [.12, .10, .09], flag: '#3a2f2a' }, HAN = { body: 'armor', cloth: [.28, .22, .10], flag: '#7a6a35' }, LIANG = { body: 'armor', cloth: [.30, .27, .22], flag: '#7d7466' };
const sasu = {
  id: 'sasu', saga: 1, hero: 'guanyu', hard: 1, no: 3, name: '사수관', year: 190, where: '사수관 앞', look: 'dust', foe: DONG, map: map({ wall: 104, gate: 7, half: 2.4, kind: 'fort' }), base: base('제후 진영'), goal: 'boss', limit: { t: 250, text: '술이 다 식었습니다', left: '술이 식기까지' },
  story: '화웅이 제후들의 장수를 잇달아 베었습니다. 말단 궁수 관우가 나서자 조조가 더운 술을 따릅니다. 관우는 돌아와서 마시겠다고 했습니다.', win: '화웅의 머리가 땅에 놓였을 때, 따라 둔 술은 아직 따뜻했습니다',
  cast: { hojin: off('호진', '화웅의 부장', 1900, ['cheng', INK, 'glaive']), jojam: off('조잠', '화웅의 부장', 2100, ['liang', RUST, 'mace']), hwaung: boss('화웅', '동탁의 맹장', 4300, ['hwaung', null, 'glaive']) },
  camps: [{ id: 0, name: '길목 진영', x: 24, z: 48, r: 8.5, officer: 'hojin', quota: 46 }, { id: 1, name: '관문 앞 진영', x: -8, z: 74, r: 8.5, officer: 'jojam', quota: 52 }],
  rescue: null, final: { x: 0, z: 142, quota: 50, officers: ['hwaung'], text: '술이 식기 전에 화웅을 베세요' }, raid: { ...RAID, first: 60 },
  props: [...CAMP0, ...K('tent', 2.6, [-20, 80], [34, 52], [-16, 154], [16, 154], [-26, 140], [27, 140]), ...K('crates', 1.4, [-19, 66], [34, 42], [-10, 150], [11, 152]), ...K('tower', 1.5, [5, 66], [14, 56], [-11, 92], [11, 92]), ...K('rock', 1.8, [-34, 56], [40, 66], [-40, 84], [42, 86]), ...K('cliff', 8, [-52, 112, 9], [53, 114, 9], [-54, 140], [55, 142]), ...T([-30, 30], [30, 30], [-44, 46], [46, 36], [-38, 168], [36, 170], [-20, 180], [22, 182])],
  buns: [[28, 52], [20, 44], [-12, 78], [-4, 70], [-7, 134], [7, 134]], paths: [[[0, 0], [0, 36], [-8, 74], [0, 104], [0, 142]], [[0, 26], [24, 48], [2, 66]]],
};
const horo = {
  id: 'horo', saga: 1, hero: 'zhangfei', hard: 1, no: 4, name: '호로관', year: 190, where: '호로관 앞', look: 'noon', foe: DONG, map: map({ wall: 134, gate: 7, half: 2.4, kind: 'fort' }), base: base('제후 진영'), goal: 'boss',
  story: '적토마를 탄 여포를 아무도 막지 못합니다. 장비가 사모를 들고 뛰쳐나가고, 관우와 유비가 뒤를 따릅니다.', win: '세 사람이 번갈아 몰아치자 여포가 말 머리를 돌렸습니다. 세 형제의 이름이 이날 알려졌습니다',
  cast: { iyu: off('이각', '동탁의 장수', 2200, ['cheng', RUST, 'glaive']), gwaksa: off('곽사', '동탁의 장수', 2300, ['bao', INK, 'mace'], { moves: ['slash', 'big', 'rush'] }), yeopo: boss('여포', '적토마의 주인', 5200, ['yeopo', null, 'glaive'], { sp: 5.6, flee: '여포가 관문 안으로 물러났습니다' }), liubei: A('liubei', '유비', '맏형'), guanyu: A('guanyu', '관우', '둘째 형') },
  camps: [{ id: 0, name: '동쪽 언덕', x: -32, z: 62, r: 9, officer: 'iyu', quota: 50 }, { id: 1, name: '서쪽 언덕', x: 32, z: 84, r: 9, officer: 'gwaksa', quota: 54 }],
  rescue: null, final: { x: 0, z: 170, quota: 60, officers: ['yeopo'], friend: ['liubei', 'guanyu'], text: '형들과 함께 여포를 물리치세요' }, raid: RAID,
  props: [...CAMP0, ...K('tent', 2.6, [-41, 58], [-40, 72], [42, 80], [41, 94], [-18, 184], [18, 184]), ...K('crates', 1.4, [-26, 52], [24, 92], [-12, 182], [12, 182]), ...K('tower', 1.5, [-24, 72], [24, 74], [-11, 122], [11, 122]), ...K('rock', 1.8, [-8, 60], [10, 98], [-46, 100], [46, 48]), ...T([-22, 34], [22, 38], [-48, 34], [48, 30], [-34, 112], [36, 114], [-40, 160], [40, 162], [-36, 186], [36, 188])],
  buns: [[-36, 66], [-28, 58], [36, 88], [28, 80], [-7, 160], [7, 160]], paths: [[[0, 0], [0, 46], [0, 100], [0, 134], [0, 170]], [[0, 36], [-32, 62], [0, 96]], [[0, 54], [32, 84], [0, 112]]],
};
const baekma = {
  id: 'baekma', saga: 1, hero: 'guanyu', hard: 1, no: 16, name: '백마', year: 200, where: '백마 벌판', look: 'morning', foe: YUAN, map: map({ wall: 128, gate: 8 }), base: base('조조 진영'), goal: 'boss',
  story: '잠시 조조에게 몸을 맡긴 관우가 은혜를 갚으려 나섭니다. 언덕 아래 원소의 대군 한가운데, 깃발 덮개 밑에 안량이 서 있습니다.', win: '관우가 만 명 사이로 말을 달려 안량을 베고 돌아왔습니다. 아무도 앞을 막지 못했습니다',
  cast: { sunu: off('순우경', '원소의 장수', 2200, ['liang', OCHRE, 'mace'], { flee: '순우경이 진영을 버리고 달아났습니다' }), wonbu: off('선봉장', '원소군 부장', 2200, ['cheng', OCHRE, 'glaive'], { moves: ['slash', 'combo', 'rush'] }), anryang: boss('안량', '원소의 맹장', 4600, ['dengmao', OCHRE, 'glaive']) },
  camps: [{ id: 0, name: '원소군 선봉', x: -20, z: 66, r: 9.5, officer: 'wonbu', quota: 66 }, { id: 1, name: '원소군 좌군', x: 30, z: 92, r: 9.5, officer: 'sunu', quota: 66 }],
  rescue: null, final: { x: 0, z: 166, quota: 74, officers: ['anryang'], text: '깃발 덮개 아래의 안량을 베세요' }, ambush: [{ on: 'cross', x: 24, z: 146, n: 18, title: '원소의 대군', text: '좌우에서 군사가 몰려옵니다' }], raid: RAID,
  props: [...CAMP0, ...K('tent', 2.6, [-31, 62], [-30, 74], [41, 90], [40, 102], [-20, 178], [20, 178], [-32, 168], [33, 170]), ...K('crates', 1.4, [-12, 56], [22, 102], [-14, 176], [14, 176]), ...K('tower', 1.5, [-10, 74], [20, 84], [-13, 116], [13, 116]), ...line(-50, 40, -30, 44), ...line(30, 44, 50, 40), ...T([-24, 30], [26, 30], [-48, 60], [50, 66], [-46, 104], [2, 110], [-42, 150], [44, 148])],
  buns: [[-24, 70], [-16, 62], [34, 96], [26, 88], [-8, 156], [8, 156]], paths: [[[0, 0], [0, 40], [-20, 66], [4, 96], [0, 128], [0, 166]], [[0, 44], [30, 92], [4, 112]]],
};
const ogwan = {
  id: 'ogwan', saga: 1, hero: 'guanyu', hard: 1, no: 18, name: '다섯 관문', year: 200, where: '동령관에서 황하까지', look: 'autumn', foe: WEI, map: map({ wall: 148, gate: 6, half: 2.4, kind: 'fort' }), base: null, goal: 'exit', order: 1, chase: { every: 20, n: 9, max: 24 }, ally: { start: 10, max: 12 },
  story: '형님이 살아 있다는 소식을 들었습니다. 관우는 받은 재물을 모두 봉해 두고 두 형수를 모시고 떠납니다. 통행증이 없는 관우를 관문마다 막아섭니다.', win: '다섯 관문을 지나며 여섯 장수를 베었습니다. 강 건너에 형님이 있습니다',
  cast: { gongsu: off('공수', '동령관을 지키는 장수', 1700, ['cheng', VIOLET, 'glaive']), maengtan: off('맹탄', '낙양의 부장', 1600, ['liang', INK, 'mace']), hanbok: off('한복', '낙양 태수', 1900, ['dengmao', TEAL, 'glaive']), byeonhui: off('변희', '사수관을 지키는 장수', 2000, ['bao', RUST, 'mace'], { moves: ['slash', 'big', 'rush'] }), wangsik: off('왕식', '형양 태수', 2100, ['liang', VIOLET, 'glaive'], { moves: ['slash', 'combo', 'rush'] }), jingi: boss('진기', '황하 나루의 장수', 3000, ['dengmao', INK, 'glaive']) },
  camps: [{ id: 0, name: '동령관', x: -24, z: 40, r: 8, officer: 'gongsu', quota: 40 }, { id: 1, name: '낙양 관문', x: 26, z: 70, r: 8, officer: 'hanbok', quota: 44 }, { id: 2, name: '사수관 절', x: -24, z: 99, r: 8, officer: 'byeonhui', quota: 46 }, { id: 3, name: '형양성', x: 22, z: 126, r: 8, officer: 'wangsik', quota: 46 }],
  rescue: null, final: { x: 0, z: 188, r: 7, quota: 36, officers: ['jingi'], fx: 0, fz: 168, text: '황하 나루까지 빠져나가세요' },
  ambush: [{ on: 'camp', v: 1, x: 4, z: 60, n: 12, officer: 'maengtan', title: '맹탄', text: '낙양의 장수가 길을 막습니다' }],
  props: [...K('house', 3, [-38, 36], [40, 64], [40, 78], [-38, 94], [-38, 106], [36, 122]), ...line(-58, 54, -17, 54), ...line(15, 85, 58, 85), ...line(-58, 114, -15, 114), ...K('tower', 1.5, [-19, 52], [17, 83], [-17, 112], [-12, 136], [12, 138]), ...K('crates', 1.4, [-14, 34], [15, 64], [36, 56], [-13, 104], [32, 134]), ...K('cart', 1.5, [6, 10], [-6, 6]), ...K('rock', 1.8, [44, 36], [-46, 74], [46, 106]), ...T([18, 30], [32, 44], [-42, 22], [-32, 66], [-8, 76], [20, 104], [48, 134], [-40, 134], [-24, 164], [24, 164], [-34, 182], [34, 184])],
  buns: [[-28, 44], [-20, 36], [30, 74], [22, 66], [-28, 103], [-20, 95], [26, 130], [18, 122], [6, 158], [-6, 158]], paths: [[[0, 0], [-10, 28], [-24, 40], [0, 56], [26, 70], [0, 88], [-24, 99], [0, 114], [22, 126], [0, 148], [0, 190]]],
};
const jangpangyo = {
  id: 'jangpangyo', saga: 1, hero: 'zhangfei', hard: 1, no: 29, name: '장판교', year: 208, where: '당양 장판교', look: 'dust', foe: WEI, map: river(76, 5, 5.5), base: null, goal: 'hold', start: [0, 58], ally: { start: 6, max: 6 },
  hold: { t: 150, line: 26, leak: 25, every: [7, 5], n: [16, 24], text: '적이 다리를 지나 백성을 덮쳤습니다', officers: [{ t: 25, id: 'hahugeol', text: '조조 곁을 지키던 장수가 나옵니다' }, { t: 68, id: 'akjin', text: '조조의 선봉이 다리로 옵니다' }, { t: 108, id: 'janghap', text: '하북의 명장이 나옵니다' }] },
  story: '백성이 달아날 시간을 벌어야 합니다. 장비가 다리 위에 홀로 말을 세우고 조조의 대군을 노려봅니다. 나는 연나라 사람 장비다.', win: '벼락같은 호통에 조조의 대군이 물러섰습니다. 백성은 무사히 강가에 닿았습니다',
  cast: { hahugeol: off('하후걸', '조조의 곁을 지키는 장수', 1500, ['cheng', VIOLET, 'glaive']), akjin: off('악진', '조조군 선봉', 2300, ['bao', TEAL, 'mace'], { moves: ['slash', 'combo', 'rush'], flee: '악진이 다리 건너로 물러났습니다' }), janghap: off('장합', '조조군 장수', 2700, ['dengmao', VIOLET, 'glaive'], { sp: 5, moves: ['slash', 'combo', 'big', 'rush'], flee: '장합이 군사를 거두었습니다' }) },
  camps: [], rescue: null, final: { x: 0, z: 100, quota: 0, officers: [], text: '적이 다리를 넘지 못하게 막으세요' }, raid: null,
  props: [...K('cart', 1.5, [-14, 20], [13, 18], [-24, 12], [26, 10]), ...K('crates', 1.4, [-10, 12], [18, 24]), ...K('rock', 1.8, [-22, 52], [24, 50], [-40, 40], [42, 44], [-20, 100], [22, 98]), ...T([-16, 44], [18, 40], [-30, 60], [32, 62], [-46, 24], [48, 26], [-34, 92], [36, 94], [-24, 112], [26, 114], [-44, 118], [46, 116], [-14, 140], [14, 142], [-38, 150], [38, 152]), ...K('cliff', 7, [-54, 100, 8], [55, 98, 8])],
  buns: [[-8, 50], [8, 50], [-12, 34], [12, 34], [0, 40]], paths: [[[0, 0], [0, 40], [0, 76], [0, 120], [0, 190]]],
};
const jangsa = {
  id: 'jangsa', saga: 1, hero: 'guanyu', hard: 1, no: 34, name: '장사성', year: 209, where: '장사', look: 'overcast', foe: HAN, map: map({ wall: 136, gate: 6, half: 2.4, kind: 'fort' }), base: base('관우 본진'), goal: 'boss', volley: { every: 6.5, n: 4, r: 1.9, dmg: 55, z0: 76, z1: 132, until: 1 },
  story: '오백 군사로 장사를 치러 왔습니다. 성에는 예순이 넘은 명궁 황충이 있습니다. 백 걸음 밖의 버들잎을 맞힌다는 사람입니다.', win: '황충이 관우의 투구 끈만 맞히고 활을 내렸습니다. 어제 살려 준 은혜를 갚은 것입니다',
  cast: { yangryeong: off('양령', '장사의 장수', 2100, ['cheng', OCHRE, 'glaive']), seongmun: off('성문장', '한현의 부장', 2300, ['bao', INK, 'mace'], { moves: ['slash', 'big', 'rush'] }), hwangchung: boss('황충', '늙은 명궁', 4700, ['hwangchung', null, 'glaive'], { sp: 4.9, moves: ['slash', 'combo', 'big', 'bolts'], flee: '황충이 활을 거두고 성을 열었습니다' }) },
  camps: [{ id: 0, name: '들판 진영', x: 28, z: 60, r: 9, officer: 'yangryeong', quota: 50 }, { id: 1, name: '성 앞 궁수 진영', x: -24, z: 98, r: 9, officer: 'seongmun', quota: 54 }],
  rescue: null, final: { x: 0, z: 170, quota: 58, officers: ['hwangchung'], text: '성안의 황충과 겨루세요' }, raid: RAID,
  props: [...CAMP0, ...K('tent', 2.6, [38, 56], [37, 68], [-35, 94], [-34, 106]), ...K('house', 3, [-24, 160], [24, 160], [-26, 178], [26, 178], [-14, 188], [14, 188]), ...K('crates', 1.4, [20, 52], [-14, 104], [-30, 86], [34, 78]), ...K('tower', 1.5, [18, 68], [-12, 90], [-11, 124], [11, 124]), ...K('rock', 1.8, [-40, 60], [44, 96]), ...T([-20, 40], [-36, 30], [38, 32], [-6, 70], [14, 92], [46, 44], [-48, 76], [40, 118], [-42, 120])],
  buns: [[32, 64], [24, 56], [-28, 102], [-20, 94], [-7, 160], [7, 160]], paths: [[[0, 0], [0, 40], [6, 80], [0, 136], [0, 170]], [[0, 34], [28, 60], [6, 84]], [[4, 76], [-24, 98], [0, 124]]],
};
const gamaeng = {
  id: 'gamaeng', saga: 1, hero: 'zhangfei', hard: 1, no: 41, name: '가맹관', year: 214, where: '가맹관', look: 'night', foe: LIANG, map: map({ wall: 122, gate: 8 }), base: base('가맹관'), goal: 'boss',
  story: '서량의 마초가 가맹관 아래에 왔습니다. 낮에 백 합을 겨루고도 끝이 나지 않자, 장비가 횃불을 밝히고 다시 나갑니다.', win: '밤새 겨루고도 승부가 나지 않았습니다. 며칠 뒤 마초는 유비의 사람이 되었습니다',
  cast: { yangbaek: off('양백', '장로의 장수', 2000, ['liang', OCHRE, 'mace']), madae: off('마대', '마초의 사촌 아우', 2500, ['cheng', BLUE, 'glaive'], { sp: 5.2, moves: ['slash', 'combo', 'rush'], flee: '마대가 말을 돌려 물러났습니다' }), macho: boss('마초', '비단 갑옷의 맹장', 5200, ['macho', null, 'glaive'], { sp: 5.7, flee: '날이 밝자 마초가 창을 거두었습니다' }) },
  camps: [{ id: 0, name: '한중군 진영', x: 32, z: 58, r: 9, officer: 'yangbaek', quota: 50 }, { id: 1, name: '서량 기병 진영', x: -28, z: 84, r: 9, officer: 'madae', quota: 56 }],
  rescue: null, final: { x: 0, z: 160, quota: 56, officers: ['macho'], text: '횃불 아래에서 마초와 겨루세요' }, raid: { ...RAID, every: 44 },
  props: [...CAMP0, ...K('tent', 2.6, [42, 54], [41, 66], [-39, 80], [-38, 92], [-20, 172], [20, 172]), ...K('crates', 1.4, [24, 68], [-18, 92], [-12, 170], [12, 170]), ...K('tower', 1.5, [22, 50], [-18, 76], [-13, 110], [13, 110], [-16, 148], [16, 148]), ...K('rock', 1.8, [-8, 56], [12, 90], [-48, 58], [48, 84]), ...K('cliff', 8, [-54, 110, 9], [54, 112, 9], [-54, 140], [54, 142]), ...T([-24, 36], [22, 32], [-46, 40], [46, 38], [30, 100], [-36, 180], [36, 182], [-8, 188], [10, 190])],
  buns: [[36, 62], [28, 54], [-32, 88], [-24, 80], [-8, 150], [8, 150]], paths: [[[0, 0], [0, 44], [0, 90], [0, 122], [0, 160]], [[0, 34], [32, 58], [4, 82]], [[0, 60], [-28, 84], [0, 108]]],
};
const beonseong = {
  id: 'beonseong', saga: 1, hero: 'guanyu', hard: 1, no: 48, name: '번성 수공', year: 219, where: '번성 증구천', look: 'overcast', foe: WEI, map: map({ wall: 136, gate: 7, half: 2.4, kind: 'fort' }), base: base('관우 본진'), goal: 'boss', order: 1,
  story: '열흘째 비가 내립니다. 우금의 일곱 군대가 낮은 골짜기에 진을 쳤습니다. 관우는 배를 마련하고 양강의 물길을 막아 두었습니다.', win: '일곱 군대가 물에 잠겼습니다. 관을 메고 싸우던 방덕은 끝내 무릎 꿇지 않았습니다',
  cast: { dukjang: off('둑지기', '조조군 부장', 2000, ['cheng', INK, 'glaive']), ugeum: off('우금', '일곱 군대의 대장', 2900, ['liang', TEAL, 'glaive'], { moves: ['slash', 'combo', 'big'], flee: '우금이 무릎을 꿇고 항복했습니다' }), bangdeok: boss('방덕', '관을 메고 온 장수', 5400, ['bao', VIOLET, 'glaive'], { sp: 5.3 }) },
  camps: [{ id: 0, name: '양강 둑', x: -34, z: 58, r: 8.5, officer: 'dukjang', quota: 46 }, { id: 1, name: '우금의 진영', x: 16, z: 96, r: 10, officer: 'ugeum', quota: 66 }],
  rescue: null, final: { x: 0, z: 170, quota: 60, officers: ['bangdeok'], text: '번성 앞의 방덕을 쓰러뜨리세요' }, raid: { ...RAID, every: 46 },
  flood: { title: '둑이 터졌다', text: '물이 진영을 덮칩니다. 물에 잠긴 병사들이 쓰러집니다' },
  fire: [[4, 94, 8], [28, 100, 8], [16, 80, 7], [18, 112, 7], [-8, 78, 6], [36, 84, 7]].map(([x, z, r]) => ({ x, z, r, on: 'own', v: 0, water: 1 })),
  props: [...CAMP0, ...K('water', 7, [-50, 52, 6], [-51, 66, 6]), ...K('tent', 2.6, [-22, 66], [28, 90], [29, 106], [2, 104], [-20, 182], [20, 182]), ...K('crates', 1.4, [-24, 50], [6, 84], [-12, 180], [12, 180]), ...K('tower', 1.5, [-22, 58], [32, 96], [-11, 124], [11, 124]), ...K('ship', 5.5, [48, 52]), ...K('water', 9, [50, 52]), ...T([-20, 32], [24, 36], [-44, 32], [46, 30], [-34, 86], [-42, 108], [44, 116], [-40, 152], [40, 154], [-34, 180], [34, 182])],
  buns: [[-38, 62], [-30, 54], [20, 88], [12, 104], [-7, 160], [7, 160]], paths: [[[0, 0], [0, 40], [10, 74], [16, 96], [0, 124], [0, 170]], [[0, 36], [-34, 58], [0, 74]]],
};
// 이야기 묶음: 묶음마다 따로 앞에서부터 열린다
export const SAGAS = [{ id: 'zhao', name: '조운 이야기', done: '조운의 싸움을 모두 이겼습니다', stages: [field, banha, yeonam, sinya, bakmang, jangpan, jeokbyeok, gyeyang, janggang, hansu, iryeong, nammang, bongmyeong, gigok] }, { id: 'guan', rise: 1.4, name: '관우와 장비 이야기', done: '관우와 장비의 싸움을 모두 이겼습니다', stages: [sasu, horo, baekma, ogwan, jangpangyo, jangsa, gamaeng, beonseong] }];
export const STAGES = SAGAS.flatMap(g => g.stages);
// tier 이야기 안 순서(0부터), rise 적이 세지는 정도. 관우와 장비는 전장이 적고 힘이 세서 더 가파르다
for (const g of SAGAS) g.stages.forEach((s, i) => { s.tier = i; s.rise = i * (g.rise ?? 1); });

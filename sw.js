// 인터넷 없이 열리게 모든 파일을 담아 둔다. 파일을 고치면 V를 올린다
const V = 'zhaoyun-1', FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'icons/192.png', 'icons/512.png', 'js/main.js', ...['battle', 'bot', 'data'].map(f => `js/sim/${f}.js`), ...['army', 'fx', 'input', 'light', 'sound', 'world'].map(f => `js/view/${f}.js`), 'vendor/three/three.module.min.js', 'assets/army.bin', 'assets/army.json', 'assets/atlas.webp', ...['grass', 'moss', 'dirt'].map(f => `assets/tex/${f}.webp`), ...['dokdo', 'myung', 'han'].map(f => `fonts/${f}.woff2`)];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
// 새 판은 열려 있던 게임을 닫은 다음부터 쓴다(파일이 섞이지 않게)
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('zhaoyun-') && n !== V).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(caches.open(V).then(async c => (await c.match(e.request, { ignoreSearch: true })) ?? fetch(e.request))); });

// 내 땅 키우기 · 앱 설치용 (파일을 저장해 두지 않음 → 늘 새 판이 열림)
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{});

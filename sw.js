// 현장 기록장 오프라인 캐시 (앱 코드만 저장, 사용자 데이터는 IndexedDB에만 있음)
const CACHE = 'site-app-v23';
const FILES = ["./", "./index.html", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./manifest.webmanifest", "./pdfjs/pdf.min.mjs", "./pdfjs/pdf.worker.min.mjs", "./pdfjs/cmaps/Adobe-Korea1-0.bcmap", "./pdfjs/cmaps/Adobe-Korea1-1.bcmap", "./pdfjs/cmaps/Adobe-Korea1-2.bcmap", "./pdfjs/cmaps/Adobe-Korea1-UCS2.bcmap", "./pdfjs/cmaps/KSC-EUC-H.bcmap", "./pdfjs/cmaps/KSC-EUC-V.bcmap", "./pdfjs/cmaps/KSC-H.bcmap", "./pdfjs/cmaps/KSC-Johab-H.bcmap", "./pdfjs/cmaps/KSC-Johab-V.bcmap", "./pdfjs/cmaps/KSC-V.bcmap", "./pdfjs/cmaps/KSCms-UHC-H.bcmap", "./pdfjs/cmaps/KSCms-UHC-HW-H.bcmap", "./pdfjs/cmaps/KSCms-UHC-HW-V.bcmap", "./pdfjs/cmaps/KSCms-UHC-V.bcmap", "./pdfjs/cmaps/KSCpc-EUC-H.bcmap", "./pdfjs/cmaps/KSCpc-EUC-V.bcmap", "./pdfjs/cmaps/UniKS-UCS2-H.bcmap", "./pdfjs/cmaps/UniKS-UCS2-V.bcmap", "./pdfjs/cmaps/UniKS-UTF16-H.bcmap", "./pdfjs/cmaps/UniKS-UTF16-V.bcmap", "./pdfjs/cmaps/UniKS-UTF32-H.bcmap", "./pdfjs/cmaps/UniKS-UTF32-V.bcmap", "./pdfjs/cmaps/UniKS-UTF8-H.bcmap", "./pdfjs/cmaps/UniKS-UTF8-V.bcmap", "./pdfjs/wasm/jbig2.wasm", "./pdfjs/wasm/jbig2_nowasm_fallback.js", "./pdfjs/wasm/openjpeg.wasm", "./pdfjs/wasm/openjpeg_nowasm_fallback.js", "./pdfjs/wasm/qcms_bg.wasm", "./pdfjs/standard_fonts/FoxitDingbats.pfb", "./pdfjs/standard_fonts/FoxitFixed.pfb", "./pdfjs/standard_fonts/FoxitFixedBold.pfb", "./pdfjs/standard_fonts/FoxitFixedBoldItalic.pfb", "./pdfjs/standard_fonts/FoxitFixedItalic.pfb", "./pdfjs/standard_fonts/FoxitSerif.pfb", "./pdfjs/standard_fonts/FoxitSerifBold.pfb", "./pdfjs/standard_fonts/FoxitSerifBoldItalic.pfb", "./pdfjs/standard_fonts/FoxitSerifItalic.pfb", "./pdfjs/standard_fonts/FoxitSymbol.pfb", "./pdfjs/standard_fonts/LiberationSans-Bold.ttf", "./pdfjs/standard_fonts/LiberationSans-BoldItalic.ttf", "./pdfjs/standard_fonts/LiberationSans-Italic.ttf", "./pdfjs/standard_fonts/LiberationSans-Regular.ttf", "./lib/jszip.min.js", "./img/log_off.jpg", "./img/log_on.jpg", "./img/prog_on.jpg", "./img/prog_off.jpg", "./img/hb_on.jpg", "./img/hb_off.jpg", "./img/draw.jpg", "./img/lesson.jpg", "./img/backup.jpg"];
const BUILD = '1.9.2';  // index.html 의 APP_VER 과 같아야 함
/* GitHub Pages(CDN)가 잠시 옛 index.html을 줄 수 있어서: 주소 뒤에 버전을 붙여 새로 받고, 버전이 다르면 설치를 미룬다(다음에 다시 시도) */
self.addEventListener('install', e => { e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  const r = await fetch('./index.html?v=' + CACHE + '-' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error('index ' + r.status);
  const txt = await r.text();
  if (!txt.includes("APP_VER = '" + BUILD)) throw new Error('stale index.html');
  const page = () => new Response(txt, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  await c.put('./index.html', page()); await c.put('./', page());
  await c.addAll(FILES.filter(f => f !== './' && f !== './index.html').map(f => new Request(f, { cache: 'reload' })));
  await self.skipWaiting();
})()); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => {
    if (res.ok && new URL(e.request.url).origin === location.origin) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match('./index.html'))));
});

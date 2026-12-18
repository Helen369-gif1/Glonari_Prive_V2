// QA for the HOME-01 scroll hero (site/index.html #home-01). Node + system Edge/Chrome over CDP, no dependencies.
// Run from project root:  node 06_WEBSITE/tools/qa_home_hero.mjs
// Writes: 07_QA/screenshots/home-hero/*.png and 07_QA/home-hero-qa.md
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SITE = path.join(ROOT, '06_WEBSITE', 'site');
const SHOTS = path.join(ROOT, '07_QA', 'screenshots', 'home-hero');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-hero-'));
fs.mkdirSync(SHOTS, { recursive: true });
const BROWSER = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => fs.existsSync(p));
if (!BROWSER) { console.error('No Edge/Chrome found'); process.exit(2); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
  const f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('nf'); }
  const st = fs.statSync(f), type = MIME[path.extname(f)] || 'application/octet-stream', range = req.headers.range;
  if (range) {
    const [a, b] = range.replace('bytes=', '').split('-'); const s = +a, e = b ? +b : st.size - 1;
    res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${s}-${e}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': e - s + 1 });
    return fs.createReadStream(f, { start: s, end: e }).pipe(res);
  }
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const PORT = 9800 + Math.floor(Math.random() * 300);
const proc = spawn(BROWSER, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${path.join(TMP, 'profile')}`, '--no-first-run', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
let ver; for (let i = 0; i < 60; i++) { try { ver = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); break; } catch { await sleep(250); } }
if (!ver) { console.error('browser did not start'); proc.kill(); process.exit(2); }

async function openPage() {
  const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(); const listeners = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const { res, rej } = pend.get(d.id); pend.delete(d.id); d.error ? rej(new Error(d.error.message)) : res(d.result); } else listeners.forEach((l) => l(d)); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const errors = [];
  listeners.push((d) => {
    if (d.method === 'Runtime.exceptionThrown') errors.push('exception: ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push('console.error: ' + d.params.args.map((a) => a.value ?? a.description).join(' '));
    if (d.method === 'Network.responseReceived' && d.params.response.status >= 400) errors.push('http ' + d.params.response.status + ' ' + d.params.response.url);
    if (d.method === 'Network.loadingFailed' && !d.params.canceled) errors.push('network failed: ' + d.params.errorText);
  });
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable'); await send('Page.bringToFront'); await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const size = (w, h) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  const goto = async (url) => { await send('Page.navigate', { url }); await sleep(300); for (let i = 0; i < 80; i++) { if ((await ev('document.readyState')) === 'complete') break; await sleep(150); } await sleep(900); };
  const shotB64 = async () => (await send('Page.captureScreenshot', { format: 'png' })).data;
  return { send, ev, size, goto, shotB64, errors, close: () => ws.close() };
}

const results = [];
const add = (check, status, detail) => { results.push({ check, status, detail }); console.log(`${status}  ${check}  ${detail}`); };
const SECTION_Y = `(() => { const s = document.querySelector('#home-01'), st = s.querySelector('.hs-stage'); return { top: s.getBoundingClientRect().top + pageYOffset, tot: s.offsetHeight - st.offsetHeight }; })()`;
async function goP(P, p) {
  const { top, tot } = await P.ev(SECTION_Y);
  await P.ev(`window.scrollTo(0, ${top + tot * p})`);
  await sleep(1800); // lerp catch-up + seek
}
const lumOf = `const lin=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};const lum=(r,g,b)=>.2126*lin(r)+.7152*lin(g)+.0722*lin(b);`;
// worst-case contrast of cream text over what is behind it: brightest 2% of background pixels under each box
async function contrast(P, p, selectors) {
  await goP(P, p);
  await P.ev(`window.__hid = []; ${JSON.stringify(selectors)}.forEach(s => document.querySelectorAll(s).forEach(e => { window.__hid.push([e, e.style.visibility]); e.style.visibility = 'hidden'; }));`);
  const boxes = await P.ev(`${JSON.stringify(selectors)}.flatMap(s => [...document.querySelectorAll(s)].map(e => { const r = e.getBoundingClientRect(); return { s, x: Math.max(0, r.left), y: Math.max(0, r.top), w: Math.min(r.width, innerWidth), h: r.height }; }))`);
  const b64 = await P.shotB64();
  await P.ev(`window.__hid.forEach(([e, v]) => { e.style.visibility = v; })`);
  const out = await P.ev(`(async () => { ${lumOf}
    const img = new Image(); img.src = 'data:image/png;base64,${b64}'; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const cream = lum(255, 250, 243), res = [];
    for (const b of ${JSON.stringify(boxes)}) {
      if (b.w < 2 || b.h < 2) continue;
      const d = g.getImageData(Math.floor(b.x), Math.floor(b.y), Math.max(1, Math.floor(b.w)), Math.max(1, Math.floor(b.h))).data, ls = [];
      for (let i = 0; i < d.length; i += 4) ls.push(lum(d[i], d[i + 1], d[i + 2]));
      ls.sort((a, b) => a - b); const l = ls[Math.floor(ls.length * .98)];
      res.push({ s: b.s, ratio: (cream + .05) / (l + .05) });
    }
    return res; })()`);
  return out;
}

const WIDTHS = [[320, 640], [375, 700], [768, 900], [1024, 800], [1440, 900], [1920, 1000]];
const P = await openPage();
await P.goto(BASE);

/* 1. structure */
await P.size(1440, 900);
const struct = await P.ev(`(() => { const s = document.querySelector('#home-01'), st = s.querySelector('.hs-stage'), cs = getComputedStyle(st);
  return { cls: s.className, sec: s.dataset.sectionId, pos: cs.position, h: st.offsetHeight, ih: innerHeight, len: s.offsetHeight / innerHeight, v: !!s.querySelector('video[muted]') && !s.querySelector('video').autoplay && !s.querySelector('video').loop, src: s.querySelector('video').currentSrc || s.querySelector('video').src, ov: getComputedStyle(s).overflow, hint: s.querySelector('.hs-hint').getAttribute('aria-hidden'), media: s.querySelector('.hs-media').dataset.media }; })()`);
add('1 Структура', struct.pos === 'sticky' && struct.sec === 'HOME-01' && struct.cls.includes('hero') && struct.cls.includes('hero-scroll') && struct.ov === 'visible' && Math.abs(struct.len - 5.6) < 0.05 && struct.v ? 'PASS' : 'FAIL', JSON.stringify(struct));

/* 2. scrubbing: currentTime follows scroll, forward and back */
const times = [];
for (const p of [0, 0.3, 0.6, 0.9, 0.6, 0.3, 0]) { await goP(P, p); times.push([p, await P.ev(`(() => { const v = document.querySelector('#home-01 video'); return { t: +v.currentTime.toFixed(2), d: +v.duration.toFixed(2), paused: v.paused, ready: v.classList.contains('ready') }; })()`)]); }
const mono = times.slice(0, 4).every((x, i, a) => !i || x[1].t > a[i - 1][1].t) && times.slice(3).every((x, i, a) => !i || x[1].t < a[i - 1][1].t);
const exp = (p) => times[0][1].d * Math.min(1, Math.max(0, (p - 0.05) / 0.71));
const close = times.every(([p, x]) => Math.abs(x.t - exp(p)) < 0.35);
add('2 Видео листается (вперёд и назад)', mono && close && times.every(([, x]) => x.paused && x.ready) ? 'PASS' : 'FAIL', times.map(([p, x]) => `p=${p}: ${x.t}/${x.d}s`).join('; '));

/* 3. states of title / copy / hint / header */
const states = [];
for (const p of [0, 0.04, 0.06, 0.12, 0.5, 0.76, 0.9, 1]) {
  await goP(P, p);
  states.push([p, await P.ev(`(() => { const s = document.querySelector('#home-01'), o = (q) => +getComputedStyle(s.querySelector(q)).opacity; return { h1: o('h1'), body: o('.hs-body'), hint: o('.hs-hint'), solid: document.querySelector('.site-header').classList.contains('solid'), pe: getComputedStyle(s.querySelector('.hs-body')).pointerEvents }; })()`)]);
}
const S = Object.fromEntries(states.map(([p, x]) => [p, x]));
const okStates = S[0].h1 === 1 && S[0].hint === 1 && S[0].body === 0 && S[0.06].hint < 0.5 && S[0.12].h1 < 1 && S[0.12].h1 > 0 && S[0.5].h1 === 0 && S[0.5].body === 0 && S[0.5].pe === 'none' && S[0.76].body > 0 && S[0.76].body < 1 && S[0.9].body === 1 && S[0.9].pe === 'auto' && S[1].body === 1 && states.every(([, x]) => !x.solid);
add('3 Текст по прогрессу, подсказка, шапка прозрачна внутри экрана', okStates ? 'PASS' : 'FAIL', states.map(([p, x]) => `p=${p}: h1 ${x.h1.toFixed(2)} body ${x.body.toFixed(2)} hint ${x.hint.toFixed(2)} solid ${x.solid}`).join('; '));
await P.ev(`window.scrollTo(0, 0)`); await sleep(1000);
const back = await P.ev(`getComputedStyle(document.querySelector('.hs-hint')).opacity`);
add('3b Подсказка возвращается при p=0', back === '1' ? 'PASS' : 'FAIL', 'opacity=' + back);
const { top: T0, tot: TT } = await P.ev(SECTION_Y);
await P.ev(`window.scrollTo(0, ${T0 + TT + 900 + 200})`); await sleep(600);
add('3c Шапка сплошная после выхода из секции', await P.ev(`document.querySelector('.site-header').classList.contains('solid')`) ? 'PASS' : 'FAIL', '');
await P.ev(`window.scrollTo(0, ${T0 + TT + 100})`); await sleep(600);
add('3d Шапка прозрачна до конца секции (p=1, низ секции ниже шапки)', !(await P.ev(`document.querySelector('.site-header').classList.contains('solid')`)) ? 'PASS' : 'FAIL', '');

/* 4. keyboard */
await P.ev(`window.scrollTo(0, 0)`); await sleep(800);
await P.ev(`document.querySelector('#home-01 .hs-body a').focus({ preventScroll: true })`); await sleep(1200);
const kp = await P.ev(`(() => { const s = document.querySelector('#home-01'), st = s.querySelector('.hs-stage'), r = s.getBoundingClientRect(); return +(-r.top / (r.height - st.offsetHeight)).toFixed(3); })()`);
add('4 Клавиатура: фокус на скрытой ссылке прокручивает к p≈0.8', kp > 0.75 && kp < 0.85 ? 'PASS' : 'FAIL', 'p=' + kp);

/* 5. screenshots */
for (const [w, h, tag] of [[1440, 900, '1440x900'], [390, 844, '390x844']]) {
  await P.size(w, h); await P.ev('window.scrollTo(0,0)'); await sleep(600);
  for (const p of [0, 0.15, 0.4, 0.6, 0.76, 0.9, 1]) { await goP(P, p); fs.writeFileSync(path.join(SHOTS, `hero-${tag}-p${String(Math.round(p * 100)).padStart(3, '0')}.png`), Buffer.from(await P.shotB64(), 'base64')); }
}
add('5 Скриншоты', 'PASS', '14 файлов → 07_QA/screenshots/home-hero/');

/* 6. contrast + overflow per width */
const cr = [], ov = [];
for (const [w, h] of WIDTHS) {
  await P.size(w, h); await P.ev('window.scrollTo(0,0)'); await sleep(500);
  const a = await contrast(P, 0, ['#home-01 h1', '.site-header .nav a', '.site-header .menu-btn', '#home-01 .hs-hint', '.gia-launch']);
  const b = await contrast(P, 1, ['#home-01 .hs-body p', '#home-01 .hs-body .btn.ghost', '.gia-launch']);
  const c = await contrast(P, 0.85, ['#home-01 .hs-body p', '#home-01 .hs-body .btn.ghost', '.gia-launch']);
  const worst = (xs, sel) => Math.min(...xs.filter((x) => x.s.includes(sel)).map((x) => x.ratio));
  cr.push({ w, h1: worst(a, 'h1'), hint: worst(a, 'hs-hint'), nav: Math.min(worst(a, 'nav a'), worst(a, 'menu-btn')), p: Math.min(worst(b, 'p'), worst(c, 'p')), ghost: Math.min(worst(b, 'ghost'), worst(c, 'ghost')) });
  const m = await P.ev('({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })');
  ov.push(`${w}px: ${m.sw - m.cw}`);
}
const f2 = (x) => (isFinite(x) ? x.toFixed(2) : 'n/a');
const crOk = cr.every((r) => r.h1 >= 4.5 && r.p >= 4.5 && r.ghost >= 4.5);
add('6 Контраст H1 и абзацев/кнопок на кадре (≥4.5:1, самые светлые 2% пикселей)', crOk ? 'PASS' : 'FAIL', cr.map((r) => `${r.w}px: h1 ${f2(r.h1)}, подсказка ${f2(r.hint)}, nav ${f2(r.nav)}, абзацы ${f2(r.p)}, кнопка ${f2(r.ghost)}`).join(' | '));
add('6b Шапка/подсказка (cream на кадре, ≥4.5:1)', cr.every((r) => r.nav >= 4.5 && r.hint >= 4.5) ? 'PASS' : 'FAIL', cr.map((r) => `${r.w}px: nav ${f2(r.nav)}, подсказка ${f2(r.hint)}`).join(' | '));
add('7 Горизонтальное переполнение', ov.every((x) => x.endsWith(': 0')) ? 'PASS' : 'FAIL', ov.join(', '));
add('8 Консоль и сеть', P.errors.length === 0 ? 'PASS' : 'FAIL', P.errors.length ? [...new Set(P.errors)].slice(0, 6).join(' | ') : '0 ошибок');

/* 9. mobile source selection */
await P.size(390, 844); await P.goto(BASE); await sleep(800);
const mob = await P.ev(`(() => { const v = document.querySelector('#home-01 video'); return { src: v.currentSrc, poster: v.poster, fit: getComputedStyle(v).objectPosition, w: v.videoWidth }; })()`);
add('9 Телефон: mobile-видео и mobile-постер, object-position 57% 50%', /scroll-mobile\.mp4/.test(mob.src) && /poster-mobile/.test(mob.poster) && mob.fit === '57% 50%' ? 'PASS' : 'FAIL', JSON.stringify(mob));
await P.size(1440, 900); await P.goto(BASE); await sleep(800);
const desk = await P.ev(`(() => { const v = document.querySelector('#home-01 video'); return { src: v.currentSrc, w: v.videoWidth }; })()`);
add('9b Компьютер: основное видео', /hero-scroll\.mp4$/.test(desk.src) && desk.w === 1920 ? 'PASS' : 'FAIL', JSON.stringify(desk));
P.close();

/* 10. reduced motion / no JS / video failure */
const R = await openPage();
await R.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await R.size(1440, 900); await R.goto(BASE);
const rm = await R.ev(`(() => { const s = document.querySelector('#home-01'), st = s.querySelector('.hs-stage'), v = s.querySelector('video'); const o = (q) => +getComputedStyle(s.querySelector(q)).opacity; return { pos: getComputedStyle(st).position, h: s.offsetHeight, ih: innerHeight, h1: o('h1'), body: o('.hs-body'), hint: getComputedStyle(s.querySelector('.hs-hint')).display, vid: getComputedStyle(v).display, src: v.getAttribute('src') }; })()`);
add('10 reduced-motion: обычный экран, постер, весь текст, без подсказки', rm.pos !== 'sticky' && rm.h <= 960 && rm.h1 === 1 && rm.body === 1 && rm.hint === 'none' && rm.vid === 'none' && !rm.src ? 'PASS' : 'FAIL', JSON.stringify(rm));
await R.shotB64().then((b) => fs.writeFileSync(path.join(SHOTS, 'hero-reduced-motion-1440x900.png'), Buffer.from(b, 'base64')));
R.close();
const N = await openPage();
await N.send('Emulation.setScriptExecutionDisabled', { value: true });
await N.size(1440, 900); await N.goto(BASE);
const nj = await N.ev(`(() => { const s = document.querySelector('#home-01'), st = s.querySelector('.hs-stage'); const o = (q) => +getComputedStyle(s.querySelector(q)).opacity; return { js: document.documentElement.classList.contains('js'), pos: getComputedStyle(st).position, h: s.offsetHeight, h1: o('h1'), body: o('.hs-body'), hint: getComputedStyle(s.querySelector('.hs-hint')).display }; })()`).catch((e) => ({ err: e.message }));
add('11 Без JS: обычный экран, весь текст, без подсказки', nj.pos !== 'sticky' && nj.h <= 960 && nj.h1 === 1 && nj.body === 1 && nj.hint === 'none' ? 'PASS' : 'FAIL', JSON.stringify(nj));
await N.shotB64().then((b) => fs.writeFileSync(path.join(SHOTS, 'hero-no-js-1440x900.png'), Buffer.from(b, 'base64')));
N.close();
const F = await openPage();
await F.send('Network.setBlockedURLs', { urls: ['*home-01-hero-scroll*.mp4'] });
await F.size(1440, 900); await F.goto(BASE); await sleep(800);
const fl = await F.ev(`(() => { const s = document.querySelector('#home-01'), st = s.querySelector('.hs-stage'); const o = (q) => +getComputedStyle(s.querySelector(q)).opacity; return { off: s.classList.contains('hs-off'), pos: getComputedStyle(st).position, h: s.offsetHeight, h1: o('h1'), body: o('.hs-body') }; })()`);
add('12 Видео не загрузилось: статичная секция с постером и всем текстом', fl.off && fl.pos !== 'sticky' && fl.h <= 960 && fl.h1 === 1 && fl.body === 1 ? 'PASS' : 'FAIL', JSON.stringify(fl));
F.close();

/* 13. other pages keep the base .hero */
const O = await openPage(); await O.size(1440, 900); await O.goto(BASE + 'estate-management.html');
const em = await O.ev(`(() => { const h = document.querySelector('.hero'); if (!h) return null; const c = getComputedStyle(h); return { cls: h.className, overflow: c.overflow, display: c.display, align: c.textAlign, h: h.offsetHeight }; })()`);
add('13 estate-management.html: базовый .hero без изменений', em && em.overflow === 'hidden' && em.display === 'flex' && em.align === 'center' && !em.cls.includes('hero-scroll') ? 'PASS' : 'FAIL', JSON.stringify(em));
O.close();

/* 14. HOME-02: text only, two columns */
const H = await openPage(); await H.size(1440, 900); await H.goto(BASE);
const h2info = await H.ev(`(() => { const s = document.querySelector('#home-02'), cols = [...s.querySelectorAll('.h2s-col')], hero = document.querySelector('#home-01'), h = s.querySelector('h2'), cs = getComputedStyle(s);
  return { id: s.dataset.sectionId, cls: s.className, pin: !!s.querySelector('[data-pin],.pin-stage,img,picture'), n: cols.length, x: cols.map(c => Math.round(c.getBoundingClientRect().left)), w: cols.map(c => Math.round(c.getBoundingClientRect().width)), pt: cs.paddingTop, pb: cs.paddingBottom, gap: Math.round(h.getBoundingClientRect().top - hero.getBoundingClientRect().bottom), ta: getComputedStyle(h).textAlign, fs: getComputedStyle(cols[0].querySelector('p')).fontSize, ln: getComputedStyle(s.querySelector('.h2s-cols'), '::before').width, links: cols.map(c => c.querySelector('a.link').getAttribute('href')) }; })()`);
add('14 HOME-02: только текст, две колонки, воздух над заголовком', h2info.id === 'HOME-02' && h2info.cls.includes('chapter') && !h2info.pin && h2info.n === 2 && Math.abs(h2info.w[0] - h2info.w[1]) <= 2 && h2info.x[1] > h2info.x[0] + 400 && h2info.gap >= 120 && h2info.ta === 'center' && h2info.ln === '1px' ? 'PASS' : 'FAIL', JSON.stringify(h2info));
const h2fx = async (w, h, tag) => { await H.size(w, h); await H.ev('window.scrollTo({ top: document.querySelector("#home-02").getBoundingClientRect().top + pageYOffset, behavior: "instant" })'); await sleep(300); for (let i = 0; i < 12; i++) { await H.ev('window.scrollBy(0, ' + (i % 2 ? -4 : 4) + ')'); await sleep(400); if ((await H.ev(`+getComputedStyle(document.querySelector('.h2s-col:last-child')).opacity`)) === 1) break; } fs.writeFileSync(path.join(SHOTS, `home02-${tag}.png`), Buffer.from(await H.shotB64(), 'base64')); await sleep(1300); fs.writeFileSync(path.join(SHOTS, `home02-${tag}.png`), Buffer.from(await H.shotB64(), 'base64')); return H.ev(`(() => { const c = document.querySelectorAll('.h2s-col'); return { cols: getComputedStyle(document.querySelector('.h2s-cols')).gridTemplateColumns.split(' ').length, op: [...c].map(e => +getComputedStyle(e).opacity), sw: document.documentElement.scrollWidth - document.documentElement.clientWidth, bt: getComputedStyle(c[1]).borderTopWidth }; })()`); };
const a14 = await h2fx(1440, 900, '1440x900'), b14 = await h2fx(768, 1024, '768x1024'), c14 = await h2fx(390, 844, '390x844');
add('14b HOME-02: 2 колонки ≥900 px, 1 колонка и горизонтальная линия <900 px, текст виден, без переполнения', a14.cols === 2 && b14.cols === 1 && c14.cols === 1 && b14.bt === '1px' && c14.bt === '1px' && [a14, b14, c14].every((x) => x.op.every((o) => o === 1) && x.sw === 0) ? 'PASS' : 'FAIL', JSON.stringify([a14, b14, c14]));
await H.size(1440, 900); await H.ev('window.scrollTo(0, 0)'); await sleep(1200);
const before = await H.ev(`+getComputedStyle(document.querySelector('.h2s-col')).opacity`);
await H.ev('document.querySelector("#home-02").scrollIntoView()'); await sleep(1500);
const shown = await H.ev(`+getComputedStyle(document.querySelector('.h2s-col')).opacity`);
await H.ev('window.scrollTo(0, 0)'); await sleep(1500);
const hidden = await H.ev(`+getComputedStyle(document.querySelector('.h2s-col')).opacity`);
await H.ev('document.querySelector("#home-02").scrollIntoView()'); await sleep(1500);
const again = await H.ev(`+getComputedStyle(document.querySelector('.h2s-col')).opacity`);
add('14c HOME-02: появление повторяется при каждом возвращении', before === 0 && shown === 1 && hidden === 0 && again === 1 ? 'PASS' : 'FAIL', `до ${before}, показ ${shown}, ушли ${hidden}, снова ${again}`);
const hLinks = h2info.links.join(',') === 'owner.html,member.html';
add('14d HOME-02: ссылки', hLinks ? 'PASS' : 'FAIL', h2info.links.join(', '));
H.close();
const RM = await openPage(); await RM.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await RM.size(1440, 900); await RM.goto(BASE);
const rmOp = await RM.ev(`[...document.querySelectorAll('.h2s-col')].map(e => +getComputedStyle(e).opacity)`); RM.close();
const NJ = await openPage(); await NJ.send('Emulation.setScriptExecutionDisabled', { value: true }); await NJ.size(1440, 900); await NJ.goto(BASE);
const njOp = await NJ.ev(`[...document.querySelectorAll('.h2s-col')].map(e => +getComputedStyle(e).opacity)`); NJ.close();
add('14e HOME-02: reduced-motion и без JS — всё видно сразу', rmOp.every((o) => o === 1) && njOp.every((o) => o === 1) ? 'PASS' : 'FAIL', `reduced ${rmOp}; no-js ${njOp}`);

const md = `# HOME-01 scroll hero и HOME-02 — результаты проверок

Дата: ${new Date().toISOString().slice(0, 10)} · Инструмент: \`06_WEBSITE/tools/qa_home_hero.mjs\` (Node + Edge headless через CDP)

| Проверка | Статус | Детали |
|---|---|---|
${results.map((r) => `| ${r.check} | ${r.status} | ${r.detail.replace(/\|/g, '/')} |`).join('\n')}
`;
fs.writeFileSync(path.join(ROOT, '07_QA', 'home-hero-qa.md'), md);
proc.kill(); server.close();
process.exit(0);

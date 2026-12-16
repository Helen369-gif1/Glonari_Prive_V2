// QA for site/estate-management.html. No dependencies: Node + system Edge/Chrome over CDP.
// Run from project root:  node 06_WEBSITE/tools/qa_estate.mjs
// Writes: 07_QA/content-audit/estate-management.md, 07_QA/screenshots/estate-management/*.png, 07_QA/estate-management-qa.md
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SITE = path.join(ROOT, '06_WEBSITE', 'site');
const JSON_PATH = path.join(ROOT, '01_CLIENT_SOURCE', 'Glonari_Prive_Website_Package V2', 'specification', 'page-content.json');
const SHOTS = path.join(ROOT, '07_QA', 'screenshots', 'estate-management');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-em-'));
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(path.join(ROOT, '07_QA', 'content-audit'), { recursive: true });

const EDGES = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
const BROWSER = EDGES.find((p) => fs.existsSync(p));
if (!BROWSER) { console.error('No Edge/Chrome found'); process.exit(2); }

/* ---------- static server ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/estate-management.html';
  const f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('nf'); }
  const st = fs.statSync(f); const type = MIME[path.extname(f)] || 'application/octet-stream';
  const range = req.headers.range;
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

/* ---------- CDP ---------- */
const PORT = 9400 + Math.floor(Math.random() * 400);
const proc = spawn(BROWSER, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${path.join(TMP, 'profile')}`, '--no-first-run', '--disable-gpu', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
let ver; for (let i = 0; i < 60; i++) { try { ver = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); break; } catch { await sleep(250); } }
if (!ver) { console.error('browser did not start'); proc.kill(); process.exit(2); }
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function openPage() {
  const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(); const listeners = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const { res, rej } = pend.get(d.id); pend.delete(d.id); d.error ? rej(new Error(d.error.message)) : res(d.result); } else listeners.forEach((l) => l(d)); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); setTimeout(() => rej(new Error('cdp timeout ' + method)), 30000); });
  const errors = [];
  listeners.push((d) => {
    if (d.method === 'Runtime.exceptionThrown') errors.push('exception: ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push('console.error: ' + d.params.args.map((a) => a.value ?? a.description).join(' '));
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push('log: ' + d.params.entry.text + ' ' + (d.params.entry.url || ''));
    if (d.method === 'Network.loadingFailed' && !d.params.canceled) errors.push('network failed: ' + d.params.errorText + ' ' + d.params.requestId);
    if (d.method === 'Network.responseReceived' && d.params.response.status >= 400) errors.push('http ' + d.params.response.status + ' ' + d.params.response.url);
  });
  await send('Page.enable'); await send('Page.bringToFront'); await send('Runtime.enable'); await send('Log.enable'); await send('Network.enable');
  const ev = async (expr) => { const r = await Promise.race([send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }), new Promise((_, j) => setTimeout(() => j(new Error('ev timeout: ' + expr.slice(0, 80))), 15000))]); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const size = (w, h = 900) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  const goto = async (url) => { await send('Page.bringToFront'); await send('Page.navigate', { url }); await sleep(300); for (let i = 0; i < 80; i++) { if ((await ev('document.readyState')) === 'complete') break; await sleep(150); } await sleep(500); };
  const key = async (k, code, vk, text) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, text }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }); };
  const shot = async (file, clip) => { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: !!clip, ...(clip ? { clip } : {}) }); fs.writeFileSync(file, Buffer.from(r.data, 'base64')); };
  return { send, ev, size, goto, key, shot, errors, close: () => { ws.close(); } };
}

const results = []; // {check, status, detail}
const add = (check, status, detail) => { results.push({ check, status, detail }); console.log(`${status}  ${check}  ${detail}`); };

const PAGE = BASE + 'estate-management.html';
/* ---------- 1. Content Audit ---------- */
const spec = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8').replace(/^﻿/, ''));
const em = spec.pages.find((p) => p.id === 'estate-management');
const P = await openPage();
await P.size(1440);
await P.goto(PAGE);
const dom = await P.ev(`(() => {
  const n = (s) => (s || '').replace(/\\s+/g, ' ').trim();
  return [...document.querySelectorAll('main > section[data-section-id]')].map((s) => ({
    id: s.getAttribute('data-section-id'),
    headline: n((s.querySelector('h1,h2') || {}).textContent),
    h1count: s.querySelectorAll('h1').length,
    body: n([...s.querySelectorAll('[data-src="body"]')].map((e) => e.textContent).join(' ')),
    nbody: s.querySelectorAll('[data-src="body"]').length,
    links: [...s.querySelectorAll('[data-src="link"]')].length,
    cta: [...s.querySelectorAll('[data-src="cta"]')].map((a) => ({ label: n(a.textContent), href: a.getAttribute('href') })),
  }));
})()`);
const pageText = await P.ev('document.body.innerText');
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const audit = []; let fails = 0;
const chk = (ok, what) => { audit.push(`| ${ok ? 'PASS' : '**FAIL**'} | ${what} |`); if (!ok) fails++; };
chk(JSON.stringify(dom.map((d) => d.id)) === JSON.stringify(em.sections.map((s) => s.id)), `Порядок секций: ${dom.map((d) => d.id).join(', ')}`);
chk(dom.reduce((a, d) => a + d.h1count, 0) === 1, 'Ровно один H1 на странице');
const expCta = { 'ESTATE-MANAGEMENT-01': 1, 'ESTATE-MANAGEMENT-07': 1 };
for (const s of em.sections) {
  const d = dom.find((x) => x.id === s.id);
  if (!d) { chk(false, `${s.id}: секция отсутствует`); continue; }
  chk(d.headline === norm(s.headline), `${s.id} headline: «${s.headline}»`);
  chk(d.body === norm(s.body.join(' ')), `${s.id} body: склейка блоков [data-src=body] (${d.nbody} шт.) = исходный абзац после нормализации пробелов`);
  chk(d.links === s.links.length, `${s.id} links: ${s.links.length}`);
  if (expCta[s.id]) chk(d.cta.length === 1 && d.cta[0].label === norm(em.primary_cta) && d.cta[0].href === 'consultation.html?interest=estate', `${s.id} CTA = primary_cta «${em.primary_cta}» → consultation.html?interest=estate`);
  else chk(d.cta.length === 0, `${s.id}: CTA нет`);
}
for (const f of ['Design:', 'Source:', 'Acceptance:', 'Access:', 'Copy approved direction']) chk(!pageText.includes(f), `Служебное поле «${f}» не выведено`);
const missing = em.sections.flatMap((s) => [s.headline, ...s.body]).filter((t) => !norm(pageText).includes(norm(t)));
chk(missing.length === 0, 'Все headline/body из JSON присутствуют в тексте страницы (innerText)');
chk((await P.ev('document.title')) === em.title, `<title> = «${em.title}»`);
const decor = await P.ev(`(() => { const t = document.body.textContent.replace(/\\s+/g,' '); return { has85: /8\\.5%/.test(document.querySelector('#em-06 .giant').textContent), giantAria: document.querySelector('#em-06 .giant').getAttribute('aria-hidden'), nums: [...document.querySelectorAll('#em-03 .n,#em-05 .n')].every(e => e.textContent === '' && e.getAttribute('aria-hidden') === 'true' && e.dataset.n), q: document.querySelector('#em-04 q').textContent, tag: document.querySelector('#em-04 .em-tag').textContent, giaQ: document.querySelector('#gia-panel [data-q]').textContent }; })()`);
chk(!decor.has85 && decor.giantAria === 'true', 'Гигантская цифра 8.5% не входит в textContent (рисуется CSS из data-n), aria-hidden');
chk(decor.nums, 'Номера EM-03 (1–6) и EM-05 (01–05) только в CSS (data-n), в textContent пусто');
chk(decor.q === '“Gia, we are hosting family this weekend.”' && decor.tag === 'Illustrative scenario:', 'EM-04: кавычки цитаты и пометка «Illustrative scenario:» сохранены');
chk(decor.giaQ === em.gia_questions, `Вопрос в панели Gia = gia_questions «${em.gia_questions}»`);
const extra = await P.ev(`[...document.querySelectorAll('main a[href]')].filter(a=>!a.dataset.src).map(a=>a.textContent.trim()+' → '+a.getAttribute('href'))`);
fs.writeFileSync(path.join(ROOT, '07_QA', 'content-audit', 'estate-management.md'), `# Content Audit — Estate Management (/estate-management)

Дата: ${new Date().toISOString().slice(0, 10)} · Источник: \`page-content.json\` (страница estate-management, ${em.sections.length} секций) · Страница: \`06_WEBSITE/site/estate-management.html\`
Инструмент: \`06_WEBSITE/tools/qa_estate.mjs\` (Node + Edge через CDP; Playwright не установлен).
Метод: склейка текста блоков внутри \`[data-src=body]\` секции сравнивается с исходным абзацем (все абзацы body через пробел) после нормализации пробелов.
Цель CTA: JSON \`/consultation?interest=estate\` ↔ \`consultation.html?interest=estate\` (страница ещё не собрана).

**Итог: ${fails === 0 ? 'PASS' : 'FAIL'} (${fails} расхождений)**

| Статус | Проверка |
|---|---|
${audit.join('\n')}

## Служебные элементы вне JSON (не контент-копия)
Ссылки в main без \`data-src\`: ${extra.length ? extra.map((e) => `\`${e}\``).join(', ') : 'нет'}.
Пометка «Illustrative scenario:» и кавычки цитаты — часть исходного абзаца EM-04 (в body). Номера 1–6, 01–05 и «8.5%» (гигантская цифра) оформительские, рисуются CSS из \`data-n\`; в исходном тексте 8.5% присутствует в абзаце EM-06. Три точки в шапке окон декоративные (\`aria-hidden\`). Панель Gia (вопрос из \`gia_questions\`, подпись «Live conversation, voice and video require integration.») — общий элемент сайта.
`);
results.push({ check: '1 Content Audit', status: fails === 0 ? 'PASS' : 'FAIL', detail: `${audit.length} проверок, расхождений: ${fails}` }); console.log(results.at(-1));

/* ---------- 2-4. Screenshots + overflow + console ---------- */
const widths = [1440, 1024, 768, 390, 320];
const overflow = [];
for (const w of widths) {
  const Q = await openPage(); await Q.size(w, w >= 1024 ? 900 : 800); await Q.goto(PAGE);
  const H = await Q.ev('document.documentElement.scrollHeight');
  for (let y = 0; y < H; y += 400) { await Q.ev(`window.scrollTo(0,${y})`); await sleep(80); }
  await Q.ev('window.scrollTo(0,0)'); await sleep(300);
  await Q.ev(`document.querySelectorAll('[data-at]').forEach(e=>e.classList.add('on'))`);
  await sleep(700);
  const m = await Q.ev('({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,h:document.documentElement.scrollHeight})');
  overflow.push({ w, diff: m.sw - m.cw, h: m.h });
  await Q.shot(path.join(SHOTS, `estate-management-${w}.png`), { x: 0, y: 0, width: w, height: Math.min(m.h, 16000), scale: 1 });
  if (Q.errors.length) console.log('errors@' + w, Q.errors);
  P.errors.push(...Q.errors.map((e) => `[${w}] ${e}`));
  Q.close();
}
results.push({ check: '2 Скриншоты', status: 'PASS', detail: widths.map((w) => `estate-management-${w}.png`).join(', ') + ' → 07_QA/screenshots/estate-management/ (полная страница; на 1440 шаги [data-at] включены принудительно, секции 04/05 показаны как длинные sticky-обёртки)' });
results.push({ check: '3 Переполнение (scrollWidth − clientWidth)', status: overflow.every((o) => o.diff === 0) ? 'PASS' : 'FAIL', detail: overflow.map((o) => `${o.w}px: ${o.diff}`).join(', ') });
// widest elements per width for diagnosis if needed
const errs = [...new Set(P.errors)];
results.push({ check: '4 Консоль JS / сеть', status: errs.length === 0 ? 'PASS' : 'FAIL', detail: errs.length ? errs.slice(0, 5).join(' | ') : `0 ошибок на ${widths.length} ширинах (включая сетевые 4xx/5xx)` });

console.log('step 5');
/* ---------- 5. Film scroll (EM-04, EM-05) ---------- */
await P.size(1440, 900); await P.goto(PAGE);
const film = {};
for (const id of ['em-04', 'em-05']) {
  const info = await P.ev(`(() => { const s=document.getElementById('${id}'); const r=s.getBoundingClientRect(); return { top: r.top + scrollY, h: r.height, vh: innerHeight, stage: getComputedStyle(s.querySelector('.film-stage')).position }; })()`);
  const counts = [];
  for (const f of [0, .1, .3, .5, .7, .95, 1]) {
    await P.ev(`window.scrollTo({top:${info.top + (info.h - info.vh) * f},behavior:'instant'})`); await sleep(400);
    const rd = () => P.ev(`(() => { const s=document.getElementById('${id}'); return { on: s.querySelectorAll('[data-at].on').length, p: s.style.getPropertyValue('--p') }; })()`);
    let c = await rd();
    if (!c.p) { await P.ev(`window.dispatchEvent(new Event('scroll'))`); await sleep(100); c = await rd(); c.synthetic = true; }
    counts.push(c);
  }
  film[id] = { ...info, ratio: +(info.h / info.vh).toFixed(2), counts };
}
const okFilm = film['em-04'].stage === 'sticky' && Math.abs(film['em-04'].ratio - 3.3) < .05 && film['em-04'].counts[0].on <= 1 && film['em-04'].counts.at(-1).on === 4 && film['em-04'].counts.every((c, i, a) => !i || c.on >= a[i - 1].on)
  && film['em-05'].stage === 'sticky' && film['em-05'].counts.at(-1).on === 5 && film['em-05'].counts[0].on <= 1;
results.push({ check: '5 Сцены EM-04 / EM-05 по прокрутке (1440)', status: okFilm ? 'PASS' : 'FAIL', detail: `EM-04: высота ${film['em-04'].ratio}×vh (330vh), sticky, ответов видно по прогрессу 0…1: ${film['em-04'].counts.map((c) => c.on).join('/')}${film['em-04'].counts.some((c) => c.synthetic) ? ' (нативный scroll-event в headless не пришёл, событие послано вручную)' : ''}; EM-05: ${film['em-05'].ratio}×vh, пунктов: ${film['em-05'].counts.map((c) => c.on).join('/')}` });
// narrow: everything visible at once
await P.size(768, 900); await P.goto(PAGE);
const narrow = await P.ev(`({ b: document.querySelectorAll('#em-04 [data-at]').length === document.querySelectorAll('#em-04 [data-at].on').length, t: document.querySelectorAll('#em-05 [data-at]').length === document.querySelectorAll('#em-05 [data-at].on').length, op: [...document.querySelectorAll('#em-04 [data-at],#em-05 [data-at]')].every(e => getComputedStyle(e).opacity === '1'), h4: Math.round(document.getElementById('em-04').getBoundingClientRect().height / innerHeight * 100) })`);
results.push({ check: '5b Ниже 1024 px всё показано сразу', status: narrow.b && narrow.t && narrow.op ? 'PASS' : 'FAIL', detail: `768px: ответы EM-04 видны ${narrow.b}, пункты EM-05 ${narrow.t}, opacity=1 ${narrow.op}; высота EM-04 ${narrow.h4}% экрана (нет 330vh)` });

console.log('step 6');
/* ---------- 6. Keyboard / focus ---------- */
await P.size(1024); await P.goto(PAGE);
const kb = [];
await P.ev(`document.querySelector('.menu-btn').focus()`);
await P.key('Enter', 'Enter', 13, '\r'); await sleep(200);
kb.push(['меню: Enter открывает', await P.ev(`document.querySelector('.menu-btn').getAttribute('aria-expanded')==='true' && getComputedStyle(document.querySelector('#site-nav')).display!=='none'`)]);
await P.key('Escape', 'Escape', 27); await sleep(200);
kb.push(['меню: Esc закрывает, фокус на кнопке', await P.ev(`document.querySelector('.menu-btn').getAttribute('aria-expanded')==='false' && document.activeElement===document.querySelector('.menu-btn')`)]);
await P.ev(`document.getElementById('gia-launch').focus()`);
await P.key('Enter', 'Enter', 13, '\r'); await sleep(200);
kb.push(['Gia: Enter открывает, фокус на «закрыть»', await P.ev(`!document.getElementById('gia-panel').hidden && document.activeElement.classList.contains('gia-close')`)]);
await P.ev(`document.querySelector('#gia-panel [data-q]').focus()`);
await P.key('Enter', 'Enter', 13, '\r'); await sleep(200);
const giaMsgs = await P.ev(`[...document.querySelectorAll('#gia-chat .gia-msg')].map(e=>e.textContent)`);
kb.push(['Gia: вопрос по Enter → ответ-статус (не демо)', giaMsgs.length === 2 && giaMsgs[0] === em.gia_questions && /require integration/.test(giaMsgs[1])]);
await P.key('Escape', 'Escape', 27); await sleep(200);
kb.push(['Gia: Esc закрывает, фокус возвращается на кнопку', await P.ev(`document.getElementById('gia-panel').hidden && document.activeElement===document.getElementById('gia-launch')`)]);
for (const sel of ['#em-01 .btn', '#em-07 .btn']) {
  await P.ev(`document.querySelector('${sel}').focus()`); await sleep(100);
  const o = await P.ev(`(() => { const e=document.activeElement, s=getComputedStyle(e); return e.matches('${sel}') && s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; })()`);
  kb.push([`кнопка ${sel}: фокус виден (outline ≥2px)`, o]);
}
kb.push(['индекс глав: 7 ссылок, якоря ведут на существующие секции', await P.ev(`(() => { const a=[...document.querySelectorAll('.index a')]; return a.length===7 && a.every(x => document.querySelector(x.getAttribute('href'))); })()`)]);
results.push({ check: '6 Клавиатура и фокус', status: kb.every((k) => k[1]) ? 'PASS' : 'FAIL', detail: kb.map((k) => `${k[1] ? '✓' : '✗'} ${k[0]}`).join('; ') });

/* ---------- 8. Dark zones ---------- */
await P.size(1440); await P.goto(PAGE);
const dark = await P.ev(`(() => {
  const lum = (c) => { const m = c.match(/[\\d.]+/g).map(Number); const f = (v) => { v/=255; return v<=.03928? v/12.92 : Math.pow((v+.055)/1.055,2.4); }; return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]); };
  return [...document.querySelectorAll('main > section')].map((s) => ({ id: s.dataset.sectionId, dark: s.classList.contains('dark'), l: lum(getComputedStyle(s).backgroundColor) })).filter((s) => s.dark || s.l < 0.1);
})()`);
results.push({ check: '8 Тёмных зон ровно две', status: dark.map((d) => d.id).join() === 'ESTATE-MANAGEMENT-01,ESTATE-MANAGEMENT-05' ? 'PASS' : 'FAIL', detail: `найдено: ${dark.map((d) => d.id).join(', ')} (шапка и подвал не считаются)` });

/* ---------- 7. Contrast (computed styles) ---------- */
const pairs = await P.ev(`(() => {
  const parse = (c) => { const m = c.match(/[\\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v/=255; return v<=.03928? v/12.92 : Math.pow((v+.055)/1.055,2.4); }; return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b); };
  const over = (top, bot) => ({ r: top.r*top.a+bot.r*(1-top.a), g: top.g*top.a+bot.g*(1-top.a), b: top.b*top.a+bot.b*(1-top.a), a: 1 });
  const bgOf = (el) => { const chain = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c.a > 0) chain.push(c); if (c.a >= 1) break; } let base = { r:255,g:255,b:255,a:1 }; for (let i = chain.length-1; i>=0; i--) base = over(chain[i], base); return base; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
  const win = over(parse('rgba(255,250,243,.94)'), { r:221,g:210,b:196,a:1 });
  const T = [
    ['EM-02 H2 (ivory)', '#em-02 h2'], ['EM-02 абзац (ivory)', '#em-02 > .container > p'],
    ['EM-03 H2 (white)', '#em-03 h2'], ['EM-03 заголовок ряда', '#em-03 .ix h3'], ['EM-03 текст ряда', '#em-03 .ix p'], ['EM-03 номер 1 (крупный, rose)', '#em-03 .ix .n', null, 'before'],
    ['EM-04 пометка Illustrative scenario', '#em-04 .em-tag', win], ['EM-04 ответ Gia', '#em-04 .bub:nth-of-type(3)'], ['EM-04 вопрос (цитата)', '#em-04 .bub.ask q'],
    ['EM-06 H2 (white)', '#em-06 h2'], ['EM-06 абзац', '#em-06 .fee-cols p'], ['EM-06 цифра 8.5%', '#em-06 .giant', null, 'before'],
    ['EM-07 H2 (ivory)', '#em-07 h2'], ['EM-07 абзац (ivory)', '#em-07 .copy p'], ['EM-07 кнопка', '#em-07 .btn'],
    ['EM-01 кнопка', '#em-01 .btn'], ['footer ссылка (midnight)', '.site-footer .foot-links a'], ['Gia launch label', '#gia-launch b'], ['Gia launch sub', '#gia-launch small'], ['индекс глав', '.index a'],
  ];
  const out = [];
  for (const [name, sel, forceBg, pseudo] of T) {
    const el = document.querySelector(sel); if (!el) { out.push({ name, sel, missing: true }); continue; }
    let bg = forceBg || bgOf(el);
    if (/footer/.test(name)) bg = parse('rgb(16,28,37)');
    if (/Gia launch/.test(name)) bg = parse('rgb(255,255,255)');
    if (/индекс/.test(name)) bg = parse('rgb(255,250,243)');
    if (/EM-04/.test(name) && !/tag/.test(name)) bg = /ask/.test(name) ? parse('rgb(224,179,155)') : parse('rgb(255,255,255)');
    const cs = getComputedStyle(el, pseudo || null); const fgRaw = parse(cs.color);
    const fg = over(fgRaw, bg);
    const fs = parseFloat(cs.fontSize), fw = parseInt(cs.fontWeight);
    const large = fs >= 24 || (fs >= 18.66 && fw >= 700);
    out.push({ name, ratio: Math.round(ratio(fg, bg)*100)/100, need: large ? 3 : 4.5, fs });
  }
  return out;
})()`);
const bad = pairs.filter((p) => p.missing || p.ratio < p.need);
results.push({ check: '7 Контраст (расчёт по computed styles)', status: bad.length === 0 ? 'PASS' : 'FAIL', detail: `${pairs.length - bad.length}/${pairs.length} пар ≥ порога; мин. ${Math.min(...pairs.filter((p) => !p.missing).map((p) => p.ratio))}:1` + (bad.length ? '; ниже порога: ' + bad.map((p) => p.missing ? `${p.name} (нет элемента)` : `${p.name} ${p.ratio} (<${p.need})`).join(', ') : '') });

console.log('step 7b');
/* ---------- 7b. Text over video/photo: pixel sampling (placeholders only: no media supplied yet) ---------- */
const bgDir = path.join(TMP, 'bg'); fs.mkdirSync(bgDir);
const boxes = [];
const hasVideo = await P.ev(`!!document.querySelector('.hero-media video')`);
const hasPhotos = await P.ev(`[...document.querySelectorAll('#em-04 .scene-bg img,#em-05 .scene-bg img')].length`);
const targetsFor = (w) => w >= 1024 ? [['EM-01', '#em-01', '#em-01 .hero-copy'], ['EM-04', '#em-04', '#em-04 h2'], ['EM-05', '#em-05', '#em-05 .team-grid']] : [['EM-01', '#em-01', '#em-01 .hero-copy'], ['EM-04', '#em-04', '#em-04 h2'], ['EM-05', '#em-05', '#em-05 h2'], ['EM-05', '#em-05', '#em-05 .team-list']];
for (const w of [1440, 390]) {
  const Z = await openPage(); await Z.size(w, w > 700 ? 900 : 800); await Z.goto(PAGE);
  for (const [sec, secSel, sel] of targetsFor(w)) {
    await Z.ev(`(() => { const s=document.querySelector('${secSel}'); const r=s.getBoundingClientRect(); const wide=innerWidth>=1024; if (wide) window.scrollTo({top:r.top+scrollY + (s.classList.contains('film') ? (r.height-innerHeight)*0.9 : 0),behavior:'instant'}); else document.querySelector('${sel}').scrollIntoView({block:'center',behavior:'instant'}); })()`);
    await sleep(500);
    if (sec !== 'EM-01') await Z.ev(`document.querySelectorAll('${secSel} [data-at]').forEach(e=>e.classList.add('on'))`);
    await Z.ev(`document.querySelectorAll('${sel} h1,${sel} h2,${sel} p,${sel} li .t,${sel} .btn').forEach(e=>{e.dataset.v=e.style.visibility;e.style.visibility='hidden'})`);
    await sleep(700);
    const bb = await Z.ev(`(() => { const out=[]; document.querySelectorAll('${sel} h1,${sel} h2,${sel} p,${sel} li .t,${sel} .btn').forEach(e=>{const r=e.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight + 1) return; out.push({x:Math.max(0,r.left),y:r.top,w:Math.min(r.width,innerWidth),h:r.height,fs:parseFloat(getComputedStyle(e).fontSize),tag:e.tagName, color:getComputedStyle(e).color})}); return out; })()`);
    const frames = sec === 'EM-01' && hasVideo ? [0, 1.5, 3, 4.5, 6] : [0];
    for (const t of frames) {
      if (sec === 'EM-01' && hasVideo) { await Z.ev(`(()=>{const v=document.querySelector('.hero-media video'); if(v){v.pause(); v.currentTime=${t};}})()`); await sleep(900); }
      console.log('7b shot', sec, w, t);
      const f = path.join(bgDir, `${sec}-${w}-${t}.png`); await Z.shot(f);
      boxes.push({ file: f, boxes: bb, sec, w, t });
    }
  }
  Z.close();
}
fs.writeFileSync(path.join(bgDir, 'boxes.json'), JSON.stringify(boxes));
const py = `
import json, sys, re
from PIL import Image
boxes = json.load(open(sys.argv[1]))
def lin(v):
    v /= 255
    return v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4
def lum(c): return .2126*lin(c[0]) + .7152*lin(c[1]) + .0722*lin(c[2])
res = {}
worst = 99; wd = ''
for b in boxes:
    im = Image.open(b['file']).convert('RGB')
    for bx in b['boxes']:
        if bx['w'] < 2 or bx['h'] < 2: continue
        crop = im.crop((int(bx['x']), int(bx['y']), int(bx['x'] + bx['w']), int(bx['y'] + bx['h'])))
        px = list(crop.getdata())
        m = [float(x) for x in re.findall(r'[\\d.]+', bx['color'])]
        fg = lum(m[:3])
        ls = sorted(lum(p) for p in px)
        l = ls[int(len(ls) * .98)]  # brightest 2% of pixels behind the text (dark text: darkest 2%)
        if fg > .5: r = (fg + .05) / (l + .05)
        else: r = (ls[int(len(ls) * .02)] + .05) / (fg + .05)
        big = bx['tag'] in ('H1', 'H2')
        need = 3 if big else 4.5
        k = f"{b['sec']}@{b['w']} {'heading(>=3)' if big else 'text/btn(>=4.5)'}"
        if k not in res or r < res[k][0]: res[k] = (r, need)
        if r / need < worst: worst = r / need; wd = f"{b['sec']}@{b['w']}px {bx['tag']} fs={bx['fs']} ratio={r:.2f} need={need}"
for k, (r, need) in sorted(res.items()): print(f"{k}: {r:.2f} {'ok' if r >= need else 'FAIL'}")
print(round(worst, 2), wd)
`;
fs.writeFileSync(path.join(TMP, 'bgcontrast.py'), py);
const { execFileSync } = await import('node:child_process');
let bgRes = ''; try { bgRes = execFileSync('python', ['-I', path.join(TMP, 'bgcontrast.py'), path.join(bgDir, 'boxes.json')]).toString().trim(); } catch (e) { bgRes = 'ERR ' + e.message; }
const bgLines = bgRes.split('\n'); const bgLast = bgLines.pop(); const worst = parseFloat(bgLast);
results.push({ check: '7b Контраст текста на видео/фото (EM-01, EM-04 заголовок, EM-05)', status: isNaN(worst) ? 'NOT RUN' : (worst >= 1 ? (hasPhotos ? 'PASS' : 'PARTIAL') : 'FAIL'),
  detail: ` (видео EM-01: ${hasVideo}, фото в EM-04/05: ${hasPhotos}); EM-01: реальное видео (кадры 0/1.5/3/4.5/6 с); EM-04 и EM-05: только заглушки без фото, на реальных фото НЕ проверено. Порог: заголовки ≥3:1, текст и кнопки ≥4.5:1. Худший случай (запас = контраст ÷ порог): ${bgLast}. По группам: ${bgLines.join(' | ')}` });

/* ---------- 9. reduced motion ---------- */
await P.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await P.size(1440, 900); await P.goto(PAGE); await sleep(500);
const rm = await P.ev(`(() => ({ all: [...document.querySelectorAll('[data-at]')].every(e => e.classList.contains('on') && getComputedStyle(e).opacity === '1' && getComputedStyle(e).transform === 'none'), stage: getComputedStyle(document.querySelector('#em-04 .film-stage')).position, h: Math.round(document.getElementById('em-04').getBoundingClientRect().height / innerHeight * 100), v: (() => { const v=document.querySelector('.hero-media video'); return v ? v.paused : 'нет видео' })() }))()`);
results.push({ check: '9 prefers-reduced-motion', status: rm.all && rm.stage !== 'sticky' ? 'PASS' : 'FAIL', detail: `все шаги [data-at] видны сразу: ${rm.all}; EM-04 stage position: ${rm.stage} (не sticky), высота ${rm.h}% экрана; видео на паузе: ${rm.v}` });

/* ---------- report ---------- */
fs.writeFileSync(path.join(ROOT, '07_QA', 'estate-management-qa.md'), `# Estate Management — результаты проверок

Дата: ${new Date().toISOString().slice(0, 10)} · Инструмент: \`06_WEBSITE/tools/qa_estate.mjs\` (Node + Edge headless через CDP)

| Проверка | Статус | Детали |
|---|---|---|
${results.map((r) => `| ${r.check} | ${r.status} | ${r.detail.replace(/\|/g, '/')} |`).join('\n')}

## Контраст: все пары
${pairs.map((p) => p.missing ? `- ${p.name}: элемент не найден` : `- ${p.name}: ${p.ratio}:1 (порог ${p.need}, ${p.fs}px)`).join('\n')}
`);
for (const r of results) console.log(r.status, '|', r.check, '|', r.detail.slice(0, 260));
P.close(); proc.kill(); server.close();
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
process.exit(0);

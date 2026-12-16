// QA for site/discover.html. No dependencies: Node + system Edge/Chrome over CDP.
// Run from project root:  node 06_WEBSITE/tools/qa_discover.mjs
// Writes: 07_QA/content-audit/discover.md, 07_QA/screenshots/discover/*.png, 07_QA/discover-qa.md
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SITE = path.join(ROOT, '06_WEBSITE', 'site');
const JSON_PATH = path.join(ROOT, '01_CLIENT_SOURCE', 'Glonari_Prive_Website_Package V2', 'specification', 'page-content.json');
const SHOTS = path.join(ROOT, '07_QA', 'screenshots', 'discover');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-dis-'));
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(path.join(ROOT, '07_QA', 'content-audit'), { recursive: true });

const EDGES = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
const BROWSER = EDGES.find((p) => fs.existsSync(p));
if (!BROWSER) { console.error('No Edge/Chrome found'); process.exit(2); }

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/discover.html';
  const f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('nf'); }
  const st = fs.statSync(f);
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Content-Length': st.size });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const PORT = 9400 + Math.floor(Math.random() * 400);
const proc = spawn(BROWSER, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${path.join(TMP, 'profile')}`, '--no-first-run', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
let ver; for (let i = 0; i < 60; i++) { try { ver = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); break; } catch { await sleep(250); } }
if (!ver) { console.error('browser did not start'); proc.kill(); process.exit(2); }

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
    if (d.method === 'Network.loadingFailed' && !d.params.canceled) errors.push('network failed: ' + d.params.errorText);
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

const results = [];
const add = (check, status, detail) => { results.push({ check, status, detail }); console.log(`${status} | ${check} | ${String(detail).slice(0, 300)}`); };
const PAGE = BASE + 'discover.html';
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const scrollAll = async (P) => { const H = await P.ev('document.documentElement.scrollHeight'); for (let y = 0; y < H; y += 300) { await P.ev(`window.scrollTo(0,${y})`); await sleep(70); } await P.ev(`window.scrollTo(0,${H})`); await sleep(1800); };

/* ---------- 1. Content Audit ---------- */
const spec = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8').replace(/^﻿/, ''));
const pg = spec.pages.find((p) => p.id === 'discover');
const P = await openPage();
await P.size(1440); await P.goto(PAGE);
const dom = await P.ev(`(() => {
  const n = (s) => (s || '').replace(/\\s+/g, ' ').trim();
  return [...document.querySelectorAll('main > section[data-section-id]')].map((s) => ({
    id: s.getAttribute('data-section-id'),
    headline: n((s.querySelector('h1,h2') || {}).textContent),
    h1count: s.querySelectorAll('h1').length,
    body: n([...s.querySelectorAll('[data-src="body"]')].map((e) => e.textContent).join(' ')),
    nbody: s.querySelectorAll('[data-src="body"]').length,
    links: [...s.querySelectorAll('[data-src="link"]')].map((a) => ({ label: n(a.textContent), href: a.getAttribute('href') })),
    cta: [...s.querySelectorAll('[data-src="cta"]')].map((a) => ({ label: n(a.textContent), href: a.getAttribute('href') })),
  }));
})()`);
await scrollAll(P);
const pageText = await P.ev('document.body.innerText');
const audit = []; let fails = 0;
const chk = (ok, what) => { audit.push(`| ${ok ? 'PASS' : '**FAIL**'} | ${what} |`); if (!ok) fails++; };
chk(JSON.stringify(dom.map((d) => d.id)) === JSON.stringify(pg.sections.map((s) => s.id)), `Порядок секций: ${dom.map((d) => d.id).join(', ')}`);
chk(dom.reduce((a, d) => a + d.h1count, 0) === 1, 'Ровно один H1 на странице (DISCOVER-01)');
const LINK_MAP = { '/owner': 'owner.html', '/member': 'member.html', '/guide': 'guide.html', '/consultation': 'consultation.html' };
for (const s of pg.sections) {
  const d = dom.find((x) => x.id === s.id);
  if (!d) { chk(false, `${s.id}: секция отсутствует`); continue; }
  chk(d.headline === norm(s.headline), `${s.id} headline: «${s.headline}»`);
  chk(d.body === norm(s.body.join(' ')), `${s.id} body: склейка блоков [data-src=body] (${d.nbody} шт.) = исходный абзац (все предложения, исходный порядок)`);
  const want = s.links.map((l) => ({ label: l.label, href: LINK_MAP[l.target] }));
  chk(JSON.stringify(d.links) === JSON.stringify(want), `${s.id} links: ${s.links.map((l) => `«${l.label}» → ${LINK_MAP[l.target]}`).join('; ') || 'нет'}`);
  if (s.id === 'DISCOVER-06') chk(d.cta.length === 1 && d.cta[0].label === norm(pg.primary_cta) && d.cta[0].href === LINK_MAP[pg.cta_target], `${s.id} CTA = primary_cta «${pg.primary_cta}» → ${LINK_MAP[pg.cta_target]}`);
  else chk(d.cta.length === 0, `${s.id}: CTA нет`);
}
for (const f of ['Design:', 'Source:', 'Acceptance:', 'Access:', 'Copy approved direction', 'Publication review']) chk(!pageText.includes(f), `Служебное поле «${f}» не выведено`);
const sentences = (s) => [s.headline, ...s.body.flatMap((b) => b.split(/(?<=\.)\s+/))];
const missing = pg.sections.flatMap(sentences).filter((t) => !norm(pageText).includes(norm(t)));
chk(missing.length === 0, 'Все headline и каждое предложение body из JSON присутствуют в тексте страницы (innerText, после прокрутки)' + (missing.length ? ' [нет: ' + missing.map((m) => m.slice(0, 60)).join(' / ') + ']' : ''));
chk((await P.ev('document.title')) === pg.title, `<title> = «${pg.title}»`);
const decor = await P.ev(`(() => ({
  nums: [...document.querySelectorAll('[data-n]')].map((e) => ({ t: e.textContent, ah: e.getAttribute('aria-hidden'), n: e.dataset.n })),
  giaQ: document.querySelector('#gia-panel [data-q]').textContent, robots: document.querySelector('meta[name=robots]').content,
  caps: [...document.querySelectorAll('figcaption')].map((e) => e.textContent), alts: [...document.querySelectorAll('main img')].map((i) => i.getAttribute('alt')),
  phHidden: [...document.querySelectorAll('[data-media]')].every((e) => e.getAttribute('aria-hidden') === 'true'),
  eyebrow: document.querySelector('.eyebrow').textContent, eyebrowHidden: document.querySelector('.eyebrow').getAttribute('aria-hidden'),
  ringText: [...document.querySelectorAll('.ring3 text')].map((e) => e.textContent).join(','),
  ringLabels: document.querySelector('.ring3').textContent.replace(/[0-9\\s]/g, '').length
}))()`);
const numTotal = decor.nums.length;
chk(numTotal === 12 && decor.nums.every((x) => x.t === '' && x.ah === 'true'), `Цифры 1–4 (${numTotal} декоративных элементов data-n) только в CSS: textContent пусто, aria-hidden`);
chk(decor.ringLabels === 0 && decor.ringText === '1,2,3', `Кольцо DISCOVER-05: только цифры 1,2,3 внутри узлов, подписей и новых слов нет (текст SVG: «${decor.ringText}»)`);
chk(decor.giaQ === pg.gia_questions, `Вопрос в панели Gia = gia_questions «${pg.gia_questions}»`);
chk(decor.caps.length === 4 && decor.caps.every((c) => c === 'Illustrative imagery'), `Подписи фото: ${decor.caps.length} × «Illustrative imagery»`);
chk(decor.alts.length === 5 && decor.alts.every((a) => a === '') && decor.phHidden, 'Фото декоративные: alt пустой, обёртки aria-hidden (5 слотов)');
chk(decor.eyebrow === 'Discover Privé' && decor.eyebrowHidden === 'true', 'Строка «Discover Privé» над H1 = название страницы (aria-hidden, не заголовок)');
chk(/noindex/.test(decor.robots), `meta robots: «${decor.robots}» (локальная сборка, до публикации)`);
const dis05 = await P.ev(`[...document.querySelectorAll('.cy li p')].map(p => p.textContent).join(' ')`);
chk(!/\\d%|guarantee|automatic growth/i.test(dis05.replace('no automatic reward', '')), 'DISCOVER-05: нет добавленных обещаний роста (текст дословный, цикл без подписей)');
fs.writeFileSync(path.join(ROOT, '07_QA', 'content-audit', 'discover.md'), `# Content Audit — Discover Privé (/discover), v0.1

Дата: ${new Date().toISOString().slice(0, 10)} · Источник: \`page-content.json\` (страница discover, ${pg.sections.length} секций) · Страница: \`06_WEBSITE/site/discover.html\`
Инструмент: \`06_WEBSITE/tools/qa_discover.mjs\` (Node + Edge через CDP; Playwright не установлен).
Метод: склейка текста блоков \`[data-src=body]\` секции сравнивается с исходным абзацем (все предложения через пробел) после нормализации пробелов. В DISCOVER-02…05 абзац разбит по предложениям на отдельные блоки без изменения слов и порядка (визуальное распределение, решение п.3 задания).
Цели ссылок: JSON \`/owner\`, \`/member\`, \`/guide\`, \`/consultation\` ↔ \`owner.html\`, \`member.html\`, \`guide.html\`, \`consultation.html\` (страницы ещё не собраны). CTA: «${pg.primary_cta}» только в DISCOVER-06.
Доступ по JSON: **Public**, статус «Copy approved direction; publication review required».

**Итог: ${fails === 0 ? 'PASS' : 'FAIL'} (${fails} расхождений, ${audit.length} проверок)**

| Статус | Проверка |
|---|---|
${audit.join('\n')}

## Служебные элементы вне JSON (не контент-копия)
Строка «Discover Privé» над H1 (название страницы, aria-hidden), подписи фото «Illustrative imagery», цифры 1–4 и 1–3 в кольце (CSS/SVG, не в textContent). Тексты шапки, подвала, индекса и панели Gia (вопрос из \`gia_questions\`, подпись «Live conversation, voice and video require integration.») общие для сайта.
Отклонения от Blueprint для согласования заказчиком: DISCOVER-01 и DISCOVER-06 тёмные (в Blueprint hero/closing тёмные), DISCOVER-02…05 светлые; DISCOVER-05 — цикл из трёх утверждений вместо «шести этапов с подписанными стрелками» (названий этапов в тексте нет, решение 1 задания, ждёт ответа заказчика).
`);
add('1 Content Audit', fails === 0 ? 'PASS' : 'FAIL', `${audit.length} проверок, расхождений: ${fails}`);

/* ---------- 2. Links ---------- */
const hrefs = await P.ev(`[...new Set([...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')))]`);
const exist = hrefs.filter((h) => !h.startsWith('#')).map((h) => [h, fs.existsSync(path.join(SITE, h.split('?')[0]))]);
const anchors = await P.ev(`[...document.querySelectorAll('a[href^="#"]')].map(a => [a.getAttribute('href'), !!document.querySelector(a.getAttribute('href'))])`);
const missingPages = exist.filter((e) => !e[1]).map((e) => e[0]);
add('2 Ссылки', anchors.every((a) => a[1]) ? 'PASS' : 'FAIL', `${hrefs.length} уникальных href; якоря ${anchors.length}/${anchors.length} ведут на существующие id; файлы есть: ${exist.filter((e) => e[1]).map((e) => e[0]).join(', ')}; страницы ещё не собраны (ссылки оставлены как есть): ${missingPages.join(', ')}`);

/* ---------- 3. Effects (normal motion) ---------- */
await P.goto(PAGE); await P.ev('window.scrollTo(0,0)');
const e0 = await P.ev(`({ bw: document.querySelectorAll('.bw').length, color: document.querySelectorAll('.bw.color').length, steps: document.querySelectorAll('.steps3 li.in').length, ring: document.querySelector('.cyc-r').classList.contains('in'), words: document.querySelectorAll('.lit .w').length, on: document.querySelectorAll('.lit .w.on').length, text: document.querySelector('.lit').textContent, js: document.documentElement.classList.contains('js'), filter: getComputedStyle(document.querySelector('.bw img')).filter })`);
await scrollAll(P);
const e1 = await P.ev(`({ color: document.querySelectorAll('.bw.color').length, steps: document.querySelectorAll('.steps3 li.in').length, ring: document.querySelector('.cyc-r').classList.contains('in'), on: document.querySelectorAll('.lit .w.on').length, filter: getComputedStyle(document.querySelector('.bw img')).filter, stroke: getComputedStyle(document.querySelector('.steps3 li .sn'), '::before').color, dash: getComputedStyle(document.querySelector('.ring3 path:nth-of-type(2)')).strokeDashoffset })`);
const hov = await P.ev(`(() => { const li = document.querySelector('.cy li[data-n-target="2"]'); li.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); const a = document.querySelector('.rn3[data-n-line="2"]').classList.contains('hl') && li.classList.contains('hl'); li.dispatchEvent(new MouseEvent('mouseout', { bubbles: true })); const b = !document.querySelector('.rn3[data-n-line="2"]').classList.contains('hl'); const n = document.querySelector('.rn3[data-n-line="3"]'); n.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); const c = document.querySelector('.cy li[data-n-target="3"]').classList.contains('hl'); n.dispatchEvent(new MouseEvent('mouseout', { bubbles: true })); return a && b && c; })()`);
await P.ev('window.scrollTo(0,0)'); await sleep(300);
const eTop = await P.ev(`document.querySelectorAll('.lit .w.on').length`);
const effOk = e0.bw === 4 && e0.words === e0.text.trim().split(/\s+/).length && e1.color === e0.bw && e1.steps === 3 && e1.ring && e1.on === e0.words && /none/.test(e1.filter) && /grayscale/.test(e0.filter) && hov;
add('3 Эффекты (обычный режим)', effOk ? 'PASS' : 'FAIL', `ч/б фото: ${e0.bw}, цветных до прокрутки ${e0.color}, после ${e1.color} (filter «${e0.filter}» → «${e1.filter}»); цифры 1–3 заполнены ${e1.steps}/3; кольцо нарисовано ${e1.ring} (dashoffset ${e1.dash}); заголовок DISCOVER-06: слов ${e0.words}, загорелось ${e1.on}/${e0.words}, при возврате наверх ${eTop}; наведение утверждение ↔ узел: ${hov}`);
const litText = e0.text.trim() === pg.sections[5].headline;
add('3b Заголовок DISCOVER-06 после разбиения на слова', litText ? 'PASS' : 'FAIL', `textContent «${e0.text.trim()}» = исходный`);

/* ---------- 4. prefers-reduced-motion ---------- */
{
  const R = await openPage();
  await R.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await R.size(1440); await R.goto(PAGE); await R.ev('window.scrollTo(0,0)'); await sleep(300);
  const r = await R.ev(`({ bw: document.querySelectorAll('.bw').length, color: document.querySelectorAll('.bw.color').length, steps: document.querySelectorAll('.steps3 li.in').length, ring: document.querySelector('.cyc-r').classList.contains('in'), words: document.querySelectorAll('.lit .w').length, on: document.querySelectorAll('.lit .w.on').length, media: matchMedia('(prefers-reduced-motion: reduce)').matches })`);
  add('4 prefers-reduced-motion', r.media && r.color === r.bw && r.steps === 3 && r.ring && r.on === r.words ? 'PASS' : 'FAIL', `emulation ${r.media}; без прокрутки: фото цветные ${r.color}/${r.bw}, цифры ${r.steps}/3, кольцо ${r.ring}, слова заголовка ${r.on}/${r.words}`);
  R.errors.forEach((e) => P.errors.push('[rm] ' + e)); R.close();
}
/* ---------- 4b. JavaScript disabled ---------- */
{
  const N = await openPage();
  await N.send('Emulation.setScriptExecutionDisabled', { value: true });
  await N.size(1440); await N.goto(PAGE);
  await N.send('Emulation.setScriptExecutionDisabled', { value: false });
  const txt = await N.ev('document.body.innerText');
  const hid = await N.ev(`(() => { const bad = []; document.querySelectorAll('main [data-src]').forEach((e) => { const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) === 0) bad.push(e.dataset.src); }); return { bad, jsClass: document.documentElement.classList.contains('js'), words: document.querySelectorAll('.lit .w').length, h2: getComputedStyle(document.querySelector('.lit')).color, dash: getComputedStyle(document.querySelector('.ring3 path')).strokeDashoffset }; })()`);
  const miss = pg.sections.flatMap(sentences).filter((t) => !norm(txt).includes(norm(t)));
  add('4b Без JavaScript', hid.bad.length === 0 && miss.length === 0 && hid.dash === '0px' ? 'PASS' : 'FAIL', `все headline и предложения body в тексте (не найдено: ${miss.length} ${miss.map((m) => m.slice(0, 50)).join(' / ')}); скрытых [data-src]: ${hid.bad.length}; класс js ${hid.jsClass}; штрих кольца ${hid.dash}; заголовок DISCOVER-06 цвет ${hid.h2}`);
  N.close();
}

/* ---------- 5. Screenshots, overflow, console, images ---------- */
const widths = [1440, 1024, 768, 390, 320];
const overflow = [];
for (const w of widths) {
  const Q = await openPage(); await Q.size(w, w >= 1024 ? 900 : 800); await Q.goto(PAGE);
  await scrollAll(Q); await Q.ev('window.scrollTo(0,0)'); await sleep(400);
  const mm = await Q.ev('({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,h:document.documentElement.scrollHeight})');
  const wide = await Q.ev(`[...document.querySelectorAll('main *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && getComputedStyle(e).position !== 'fixed').slice(0,4).map(e => e.tagName + '.' + e.className)`);
  const imgs = await Q.ev(`[...document.querySelectorAll('main img')].map(i => i.complete && i.naturalWidth > 0)`);
  const small = await Q.ev(`[...document.querySelectorAll('main p, main a, main li')].filter(e => { const s = parseFloat(getComputedStyle(e).fontSize); return s < 15 && e.textContent.trim(); }).map(e => e.textContent.trim().slice(0, 30))`);
  overflow.push({ w, diff: mm.sw - mm.cw, h: mm.h, wide, imgs, small });
  await Q.shot(path.join(SHOTS, `discover-${w}.png`), { x: 0, y: 0, width: w, height: Math.min(mm.h, 16000), scale: 1 });
  P.errors.push(...Q.errors.map((e) => `[${w}] ${e}`));
  Q.close();
}
add('5 Скриншоты', 'PASS', 'discover-{1440,1024,768,390,320}.png → 07_QA/screenshots/discover/ (полная страница после прокрутки, эффекты сработали)');
const ovFail = overflow.filter((o) => o.diff !== 0 || o.wide.length);
add('5b Переполнение (scrollWidth − clientWidth)', ovFail.length === 0 ? 'PASS' : 'FAIL', overflow.map((o) => `${o.w}px: ${o.diff}${o.wide.length ? ' (шире экрана: ' + o.wide.join(', ') + ')' : ''}`).join('; ') + '; фото загружены: ' + overflow.map((o) => `${o.w}:${o.imgs.length}/${o.imgs.every(Boolean)}`).join(' '));

/* ---------- 6. Keyboard / focus ---------- */
await P.size(1024); await P.goto(PAGE);
const kb = [];
const ring = `(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2; })()`;
await P.ev(`document.querySelector('.menu-btn').focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(200);
kb.push(['меню: Enter открывает', await P.ev(`document.querySelector('.menu-btn').getAttribute('aria-expanded')==='true'`)]);
await P.key('Escape', 'Escape', 27); await sleep(200);
kb.push(['меню: Esc закрывает, фокус на кнопке', await P.ev(`document.querySelector('.menu-btn').getAttribute('aria-expanded')==='false' && document.activeElement===document.querySelector('.menu-btn')`)]);
await P.ev(`document.getElementById('gia-launch').focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(200);
kb.push(['Gia: Enter открывает, фокус на «закрыть»', await P.ev(`!document.getElementById('gia-panel').hidden && document.activeElement.classList.contains('gia-close')`)]);
await P.ev(`document.querySelector('#gia-panel [data-q]').focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(200);
const gm = await P.ev(`[...document.querySelectorAll('#gia-chat .gia-msg')].map(e=>e.textContent)`);
kb.push(['Gia: вопрос по Enter → ответ-статус (не демо)', gm.length === 2 && gm[0] === pg.gia_questions && /require integration/.test(gm[1])]);
await P.key('Escape', 'Escape', 27); await sleep(200);
kb.push(['Gia: Esc закрывает, фокус возвращается на кнопку', await P.ev(`document.getElementById('gia-panel').hidden && document.activeElement===document.getElementById('gia-launch')`)]);
await P.size(1440); await sleep(300); // the chapter index is shown from 1280px
for (const sel of ['#dis-02 .dlink', '#dis-02 .way.mem .dlink', '#dis-06 .btn:not(.ghost)', '#dis-06 .btn.ghost', '.logo', '.index a']) {
  await P.ev(`document.querySelector('${sel}').focus()`); await sleep(50);
  kb.push([`${sel}: видимый фокус (outline ≥2px)`, await P.ev(`document.activeElement.matches('${sel}') && ${ring}`)]);
}
const tabOrder = await P.ev(`(() => { const els = [...document.querySelectorAll('main a')]; return els.map(a => a.textContent.trim()).join(' > '); })()`);
kb.push([`порядок ссылок в main (DOM): ${tabOrder}`, tabOrder === 'Owner opportunity > Member experience > Request a Private Consultation > Read the Experience Guide']);
kb.push(['индекс глав: 6 ссылок, якоря существуют', await P.ev(`(() => { const a=[...document.querySelectorAll('.index a')]; return a.length===6 && a.every(x => document.querySelector(x.getAttribute('href'))); })()`)]);
add('6 Клавиатура и фокус', kb.every((k) => k[1]) ? 'PASS' : 'FAIL', kb.map((k) => `${k[1] ? '✓' : '✗'} ${k[0]}`).join('; '));

/* ---------- 7. Dark zones ---------- */
await P.size(1440); await P.goto(PAGE);
const dark = await P.ev(`(() => {
  const lum = (c) => { const m = c.match(/[\\d.]+/g).map(Number); const f = (v) => { v/=255; return v<=.03928? v/12.92 : Math.pow((v+.055)/1.055,2.4); }; return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]); };
  return [...document.querySelectorAll('main > section')].map((s) => ({ id: s.dataset.sectionId, dark: s.classList.contains('dark'), l: lum(getComputedStyle(s).backgroundColor) })).filter((s) => s.dark || s.l < 0.1);
})()`);
add('7 Тёмных зон ровно две (DISCOVER-01, DISCOVER-06)', dark.length === 2 && dark[0].id === 'DISCOVER-01' && dark[1].id === 'DISCOVER-06' ? 'PASS' : 'FAIL', `в main: ${dark.map((d) => d.id).join(', ')}; header/footer не считаются`);

/* ---------- 8. Contrast (computed styles) ---------- */
await scrollAll(P);
const pairs = await P.ev(`(() => {
  const parse = (c) => { const m = c.match(/[\\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v/=255; return v<=.03928? v/12.92 : Math.pow((v+.055)/1.055,2.4); }; return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b); };
  const over = (top, bot) => ({ r: top.r*top.a+bot.r*(1-top.a), g: top.g*top.a+bot.g*(1-top.a), b: top.b*top.a+bot.b*(1-top.a), a: 1 });
  const bgOf = (el) => { const chain = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c.a > 0) chain.push(c); if (c.a >= 1) break; } let base = { r:255,g:255,b:255,a:1 }; for (let i = chain.length-1; i>=0; i--) base = over(chain[i], base); return base; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
  const T = [
    ['DIS-02 H2 (cream)', '#dis-02 h2'], ['DIS-02 текст', '.wt p'], ['DIS-02 ссылка', '.dlink'], ['DIS-02 цифра (rose-light, декор)', '.wt .n', 'before', 'deco'], ['DIS-02 абзац под линией', '.two-aside p'], ['подпись фото', '.way figcaption'],
    ['DIS-03 H2 (white)', '#dis-03 h2'], ['DIS-03 текст шага', '.steps3 p'], ['DIS-04 H2 (ivory)', '#dis-04 h2'], ['DIS-04 строка', '.rows p'], ['DIS-04 подпись фото', '.biz-l figcaption'], ['DIS-04 цифра (rose, декор)', '.rn', 'before', 'deco'],
    ['DIS-05 H2 (white)', '#dis-05 h2'], ['DIS-05 утверждение', '.cy p'], ['DIS-05 номер (белый на action)', '.cn', null, 'onaction'],
    ['DIS-06 H2 загоревшееся слово', '.lit .w.on'], ['DIS-06 абзац', '.close-b p'], ['DIS-06 кнопка', '.dis-close .btn:not(.ghost)', null, 'btn'], ['DIS-06 кнопка-контур', '.dis-close .btn.ghost'],
    ['footer ссылка', '.site-footer .foot-links a'], ['Gia launch', '#gia-launch b'], ['индекс глав', '.index a']
  ];
  const out = [];
  for (const [name, sel, pseudo, mode] of T) {
    const el = document.querySelector(sel); if (!el) { out.push({ name, missing: true }); continue; }
    let bg = bgOf(el); const cs = getComputedStyle(el, pseudo || null);
    if (/footer/.test(name)) bg = parse('rgb(16,28,37)'); if (/Gia launch/.test(name)) bg = parse('rgb(255,255,255)'); if (/индекс/.test(name)) bg = parse('rgb(255,250,243)');
    if (mode === 'onaction') bg = parse(cs.backgroundColor);
    if (mode === 'btn') { const b2 = parse(cs.backgroundColor); if (b2.a > 0) bg = b2; }
    const fg = over(parse(cs.color), bg); const fs = parseFloat(cs.fontSize), fw = parseInt(cs.fontWeight);
    const large = fs >= 24 || (fs >= 18.66 && fw >= 700);
    out.push({ name, ratio: Math.round(ratio(fg, bg)*100)/100, need: mode === 'deco' ? 0 : (large ? 3 : 4.5), fs, deco: mode === 'deco' });
  }
  return out;
})()`);
const badc = pairs.filter((p) => p.missing || p.ratio < p.need);
add('8 Контраст (расчёт по computed styles)', badc.length === 0 ? 'PASS' : 'FAIL', `${pairs.length - badc.length}/${pairs.length} пар ≥ порога; мин. ${Math.min(...pairs.filter((p) => !p.missing && !p.deco).map((p) => p.ratio))}:1 (декоративные цифры не оцениваются)` + (badc.length ? '; ниже порога: ' + badc.map((p) => p.missing ? `${p.name} (нет)` : `${p.name} ${p.ratio} (<${p.need})`).join(', ') : ''));

/* ---------- 8b. Contrast on photo (pixel sampling in DISCOVER-01) ---------- */
const heroRegions = [];
for (const w of [1440, 1024, 768, 390, 320]) {
  const Q = await openPage(); await Q.size(w, w >= 1024 ? 900 : 800); await Q.goto(PAGE); await sleep(600);
  const rs = await Q.ev(`(() => { const r = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return { x: Math.max(0, b.left), y: b.top + scrollY, width: Math.min(b.width, innerWidth), height: b.height }; }; const c = (s, p) => getComputedStyle(document.querySelector(s)).color; return { lead: r('.dis-lead'), l2: r('.dis-hero h1 .l2'), l1: r('.dis-hero h1 .l1'), eyebrow: r('.eyebrow'), cl: c('.dis-lead'), c2: c('.dis-hero h1 .l2'), c1: c('.dis-hero h1 .l1'), ce: c('.eyebrow') }; })()`);
  for (const k of ['lead', 'l1', 'l2', 'eyebrow']) {
    // hide the text so only the background (photo + gradients) is sampled
    await Q.ev(`document.querySelectorAll('.dis-hero-in').forEach(e => e.style.visibility = 'hidden')`);
    const f = path.join(TMP, `hero-${w}-${k}.png`);
    await Q.shot(f, { ...rs[k], scale: 1 });
    heroRegions.push({ w, k, f, color: { lead: rs.cl, l1: rs.c1, l2: rs.c2, eyebrow: rs.ce }[k] });
    await Q.ev(`document.querySelectorAll('.dis-hero-in').forEach(e => e.style.visibility = '')`);
  }
  Q.close();
}
fs.writeFileSync(path.join(TMP, 'regions.json'), JSON.stringify(heroRegions));
const py = spawnSync('python', ['-I', '-c', `
import json,sys
from PIL import Image
def lin(v):
    v/=255; return v/12.92 if v<=.03928 else ((v+.055)/1.055)**2.4
def L(c): return .2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2])
out=[]
for r in json.load(open(sys.argv[1])):
    im=Image.open(r['f']).convert('RGB'); px=list(im.getdata())
    fg=[float(x) for x in r['color'].replace('rgba(','').replace('rgb(','').replace(')','').split(',')][:3]
    lf=L(fg); worst=min(((lf+.05)/(L(p)+.05)) for p in px) if lf>0.5 else 99
    # p95 brightest background pixel decides: use the 99th percentile luminance
    ls=sorted(L(p) for p in px); p99=ls[int(len(ls)*.99)-1]; mx=ls[-1]
    out.append([r['w'],r['k'],round((lf+.05)/(mx+.05),2),round((lf+.05)/(p99+.05),2)])
print(json.dumps(out))
`, path.join(TMP, 'regions.json')], { encoding: 'utf8' });
let pxRes = null; try { pxRes = JSON.parse(py.stdout); } catch {}
if (pxRes) {
  const worst = Math.min(...pxRes.map((x) => x[2]));
  const bad2 = pxRes.filter((x) => x[2] < 4.5 && !(x[1] === 'l1' || x[1] === 'l2') || x[2] < 3 && (x[1] === 'l1' || x[1] === 'l2'));
  add('8b Контраст светлого текста на фото DISCOVER-01 (по пикселям фона под текстом)', bad2.length === 0 ? 'PASS' : 'FAIL', `5 ширин × 4 элемента; худшее значение (самый светлый пиксель фона) ${worst}:1; ниже порога: ${bad2.map((x) => `${x[0]}px ${x[1]} ${x[2]}`).join(', ') || 'нет'}; (абзац/строка-метка порог 4.5, H1 ≥24px порог 3)`);
} else add('8b Контраст светлого текста на фото DISCOVER-01', 'NOT RUN', 'python/PIL недоступен: ' + (py.stderr || '').slice(0, 200));

/* ---------- 9. Photo slots ---------- */
await P.goto(PAGE);
const ph = await P.ev(`[...document.querySelectorAll('[data-media]')].map((e) => { const i = e.querySelector('img'); const b = e.getBoundingClientRect(); return { id: e.dataset.media, nat: i ? i.naturalWidth + 'x' + i.naturalHeight : null, box: Math.round(b.width) + 'x' + Math.round(b.height), cover: i ? getComputedStyle(i).objectFit : null }; })`);
add('9 Фото-слоты', ph.length === 5 && ph.every((p) => p.nat) ? 'PASS' : 'FAIL', ph.map((p) => `${p.id}: файл ${p.nat}, блок ${p.box}`).join('; ') + '. Все 5 — временные (мастеров в 04_ASSETS/masters/discover/ нет).');

/* ---------- report ---------- */
const errs = [...new Set(P.errors)];
add('Консоль JS / сеть', errs.length === 0 ? 'PASS' : 'FAIL', errs.length ? errs.slice(0, 6).join(' | ') : `0 ошибок на ${widths.length} ширинах и в основных прогонах (включая 4xx/5xx и сбои сети)`);
results.sort((a, b) => parseFloat(a.check) - parseFloat(b.check) || a.check.localeCompare(b.check));
fs.writeFileSync(path.join(ROOT, '07_QA', 'discover-qa.md'), `# Discover Privé (v0.1) — результаты проверок

Дата: ${new Date().toISOString().slice(0, 10)} · Инструмент: \`06_WEBSITE/tools/qa_discover.mjs\` (Node + Edge headless через CDP)

| Проверка | Статус | Детали |
|---|---|---|
${results.map((r) => `| ${r.check} | ${r.status} | ${String(r.detail).replace(/\|/g, '/')} |`).join('\n')}

## Контраст: все пары (computed styles)
${pairs.map((p) => p.missing ? `- ${p.name}: элемент не найден` : `- ${p.name}: ${p.ratio}:1 (${p.deco ? 'декор, без порога' : 'порог ' + p.need}, ${p.fs}px)`).join('\n')}
${pxRes ? '\n## Контраст на фото DISCOVER-01 (самый светлый пиксель / 99-й перцентиль)\n' + pxRes.map((x) => `- ${x[0]}px ${x[1]}: ${x[2]}:1 / ${x[3]}:1`).join('\n') : ''}

## Не проверено
Safari, Firefox, экранные читалки, Lighthouse. Проверялся только Edge (Chromium) headless.
`);
P.close(); proc.kill(); server.close();
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
process.exit(0);

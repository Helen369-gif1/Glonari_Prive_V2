// QA for site/owner.html. No dependencies: Node + system Edge/Chrome over CDP.
// Run from project root:  node 06_WEBSITE/tools/qa_owner.mjs
// Writes: 07_QA/content-audit/owner.md, 07_QA/screenshots/owner/*.png, 07_QA/owner-qa.md
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SITE = path.join(ROOT, '06_WEBSITE', 'site');
const JSON_PATH = path.join(ROOT, '01_CLIENT_SOURCE', 'Glonari_Prive_Website_Package V2', 'specification', 'page-content.json');
const SHOTS = path.join(ROOT, '07_QA', 'screenshots', 'owner');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-own-'));
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(path.join(ROOT, '07_QA', 'content-audit'), { recursive: true });

const EDGES = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
const BROWSER = EDGES.find((p) => fs.existsSync(p));
if (!BROWSER) { console.error('No Edge/Chrome found'); process.exit(2); }

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/owner.html';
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
const PAGE = BASE + 'owner.html';
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const flat = (t) => norm(t.replace(/\s*→\s*/g, ' '));
const scrollAll = async (P) => { const H = await P.ev('document.documentElement.scrollHeight'); for (let y = 0; y < H; y += 300) { await P.ev(`window.scrollTo(0,${y})`); await sleep(70); } await P.ev(`window.scrollTo(0,${H})`); await sleep(1800); };

/* ---------- 1. Content Audit ---------- */
const spec = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8').replace(/^﻿/, ''));
const pg = spec.pages.find((p) => p.id === 'owner');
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
    stages: [...s.querySelectorAll('[data-src="stage"]')].map((e) => n(e.textContent)),
    rest: n([...s.querySelectorAll('[data-src="rest"]')].map((e) => e.textContent).join(' ')),
    links: [...s.querySelectorAll('[data-src="link"]')].map((a) => ({ label: n(a.textContent), href: a.getAttribute('href') })),
    cta: [...s.querySelectorAll('[data-src="cta"]')].map((a) => ({ label: n(a.textContent), href: a.getAttribute('href') })),
  }));
})()`);
await scrollAll(P);
const pageText = await P.ev('document.body.innerText');
const audit = []; let fails = 0;
const chk = (ok, what) => { audit.push(`| ${ok ? 'PASS' : '**FAIL**'} | ${what} |`); if (!ok) fails++; };
chk(JSON.stringify(dom.map((d) => d.id)) === JSON.stringify(pg.sections.map((s) => s.id)), `Порядок секций: ${dom.map((d) => d.id).join(', ')}`);
chk(dom.reduce((a, d) => a + d.h1count, 0) === 1, 'Ровно один H1 на странице (OWNER-01)');
const LINK_MAP = { '/wealth': 'wealth.html', '/finance?mode=owner': 'finance.html?mode=owner', '/consultation?interest=owner': 'consultation.html?interest=owner' };
for (const s of pg.sections) {
  const d = dom.find((x) => x.id === s.id);
  if (!d) { chk(false, `${s.id}: секция отсутствует`); continue; }
  chk(d.headline === norm(s.headline), `${s.id} headline: «${s.headline}»`);
  if (s.id === 'OWNER-08') {
    const joined = norm(d.stages.join(' → ') + ' ' + d.rest);
    chk(joined === norm(s.body.join(' ')) && d.stages.length === 5, `${s.id} body: 5 этапов (стрелки «→» заменены оформлением между пунктами) + 2 предложения; склейка этапов через « → » и предложений = исходный абзац дословно`);
  } else chk(d.body === norm(s.body.join(' ')), `${s.id} body: склейка блоков [data-src=body] (${d.nbody} шт.) = исходный абзац (все предложения, исходный порядок)`);
  const want = s.links.map((l) => ({ label: l.label, href: LINK_MAP[l.target] }));
  chk(JSON.stringify(d.links) === JSON.stringify(want), `${s.id} links: ${s.links.map((l) => `«${l.label}» → ${LINK_MAP[l.target]}`).join('; ') || 'нет'}`);
  if (s.id === 'OWNER-09') chk(d.cta.length === 1 && d.cta[0].label === norm(pg.primary_cta) && d.cta[0].href === LINK_MAP[pg.cta_target], `${s.id} CTA = primary_cta «${pg.primary_cta}» → ${LINK_MAP[pg.cta_target]}`);
  else chk(d.cta.length === 0, `${s.id}: CTA нет`);
}
for (const f of ['Design:', 'Source:', 'Acceptance:', 'Access:', 'Copy approved direction', 'Controlled projection']) chk(!pageText.includes(f), `Служебное поле «${f}» не выведено`);
const sentences = (s) => [s.headline, ...s.body.flatMap((b) => b.split(/(?<=\.)\s+/).flatMap((x) => x.split(' → ')))];
const missing = pg.sections.flatMap(sentences).filter((t) => !flat(pageText).includes(flat(t)));
chk(missing.length === 0, 'Все headline и каждое предложение body из JSON присутствуют в тексте страницы (innerText, после прокрутки; OWNER-08 по этапам)' + (missing.length ? ' [нет: ' + missing.map((m) => m.slice(0, 60)).join(' / ') + ']' : ''));
chk((await P.ev('document.title')) === pg.title, `<title> = «${pg.title}»`);
const decor = await P.ev(`(() => ({
  nums: [...document.querySelectorAll('[data-n]')].map((e) => ({ t: e.textContent, ah: e.getAttribute('aria-hidden') })),
  giaQ: [...document.querySelectorAll('#gia-panel [data-q]')].map((b) => b.textContent),
  robots: document.querySelector('meta[name=robots]').content,
  caps: [...document.querySelectorAll('main figcaption')].map((e) => e.textContent),
  alts: [...document.querySelectorAll('main img')].map((i) => i.getAttribute('alt')),
  phHidden: [...document.querySelectorAll('[data-media]')].every((e) => e.getAttribute('aria-hidden') === 'true'),
  eyebrow: document.querySelector('.eyebrow').textContent, eyebrowHidden: document.querySelector('.eyebrow').getAttribute('aria-hidden'),
  cycTexts: [...document.querySelectorAll('.own-ring svg .nl')].map((e) => e.textContent),
  cycNums: [...document.querySelectorAll('.own-ring svg .rn3 text')].map((e) => e.textContent).join(','),
  cycList: [...document.querySelectorAll('.own-cy li span:last-child')].map((e) => e.textContent)
}))()`);
chk(decor.nums.length > 0 && decor.nums.every((x) => x.t === '' && x.ah === 'true'), `Цифры-номера (${decor.nums.length} элементов data-n) только в CSS: textContent пусто, aria-hidden`);
chk(JSON.stringify(decor.giaQ) === JSON.stringify(['Why would someone enjoy my property if it has not sold?', 'Can I transfer my property for GPA?']) && pg.gia_questions === decor.giaQ.join(' '), `Вопросы Gia = gia_questions «${pg.gia_questions}» (две кнопки)`);
chk(decor.caps.length === 3 && decor.caps.filter((c) => c === 'Illustrative imagery').length === 2 && decor.caps.some((c) => /^Illustrative cumulative carrying expense/.test(c)), `Подписи: «Illustrative imagery» ×${decor.caps.filter((c) => c === 'Illustrative imagery').length} + подпись схемы затрат`);
chk(decor.alts.length === 5 && decor.alts.every((a) => a === '') && decor.phHidden, 'Фото декоративные: alt пустой, обёртки aria-hidden (5 слотов)');
chk(decor.eyebrow === 'Property Owners' && decor.eyebrowHidden === 'true', 'Строка «Property Owners» над H1 = название страницы (aria-hidden)');
chk(/noindex/.test(decor.robots), `meta robots: «${decor.robots}» (локальная сборка, до публикации)`);
chk(JSON.stringify(decor.cycTexts) === JSON.stringify(['Property assets', 'Contracted Home revenue', 'Operating performance', 'Reinvestment']) && JSON.stringify(decor.cycList) === JSON.stringify(decor.cycTexts) && decor.cycNums === '1,2,3,4', 'OWNER-05: подписи цикла — только четыре элемента из текста заказчика (property assets, contracted Home revenue, operating performance, reinvestment), в тексте SVG и в списке для телефона; внутри узлов 1–4');
const vis = await P.ev(`[...document.querySelectorAll('.ledger, .cmp, .eq, .own-rings, .own-ring')].map(e => e.textContent).join(' ')`);
chk(!/(will|guaranteed to) (grow|increase)|returns? of|per year growth/i.test(vis), 'Схемы и цикл без добавленных обещаний роста/доходности');
const nums = await P.ev(`[...document.querySelectorAll('.ledger dd, .cmp-row b, .deed b, .eq p')].map(e => e.textContent).join(' | ')`);
chk(['$20,000,000', '3%', '$600,000', '$50,000', '$20M', '200,000 GPA shares', '$20.4M', '$30M'].every((x) => nums.includes(x)), 'Цифры в схемах OWNER-02/04/07 только из текста заказчика ($20M, 3%, $600,000, $50,000, 200,000 акций, $20.4M, $30M)');
fs.writeFileSync(path.join(ROOT, '07_QA', 'content-audit', 'owner.md'), `# Content Audit — Property Owners (/owner), v0.1

Дата: ${new Date().toISOString().slice(0, 10)} · Источник: \`page-content.json\` (страница owner, ${pg.sections.length} секций) · Страница: \`06_WEBSITE/site/owner.html\`
Инструмент: \`06_WEBSITE/tools/qa_owner.mjs\` (Node + Edge через CDP; Playwright не установлен).
Метод: склейка текста блоков \`[data-src=body]\` секции сравнивается с исходным абзацем (все предложения через пробел) после нормализации пробелов. Абзацы разбиты на предложения и группы без изменения слов и порядка (визуальное распределение). В OWNER-08 исходные «→» заменены оформлением (стрелки CSS между пунктами), сверка идёт по этапам.
Цели ссылок: JSON \`/wealth\`, \`/finance?mode=owner\`, \`/consultation?interest=owner\` ↔ \`wealth.html\`, \`finance.html?mode=owner\`, \`consultation.html?interest=owner\` (wealth и consultation ещё не собраны). CTA: «${pg.primary_cta}» только в OWNER-09.
Доступ по JSON: **Public**, OWNER-07 помечен «Controlled projection block»; статус «Copy approved direction; publication review required».

**Итог: ${fails === 0 ? 'PASS' : 'FAIL'} (${fails} расхождений, ${audit.length} проверок)**

| Статус | Проверка |
|---|---|
${audit.join('\n')}

## Служебные элементы вне JSON (не контент-копия)
Строка «Property Owners» над H1 (aria-hidden), подписи фото «Illustrative imagery», подписи схем (ledger «Illustrative debt-free estate», «Each year», «Each month», «Illustrative cumulative carrying expense, month by month. Not a forecast.», «Potential Privé audience», «Traditional buyers», «Conceptual illustration — not market-size data», «One title», «200,000 GPA shares (each block is an illustrative 1,000 shares)», подписи полос OWNER-07 и «One scale starting at zero…»), цифры-номера (CSS), тексты шапки, подвала, индекса и панели Gia (две кнопки из \`gia_questions\`, ответ — статус «Live conversation, voice and video require integration.»).
Требуют утверждения заказчиком: подписи схем (авторские по смыслу текста), цифры в OWNER-02/04/07 (только из текста заказчика; «Investment illustrations require publication approval»; OWNER-07 в JSON — «Controlled projection block»), цикл OWNER-05 из четырёх названных в тексте элементов вместо «шести этапов с подписанными стрелками», стрелки OWNER-08 (оформление), два тёмных экрана (OWNER-01, OWNER-09).
`);
add('1 Content Audit', fails === 0 ? 'PASS' : 'FAIL', `${audit.length} проверок, расхождений: ${fails}`);

/* ---------- 2. Links ---------- */
const hrefs = await P.ev(`[...new Set([...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')))]`);
const exist = hrefs.filter((h) => !h.startsWith('#')).map((h) => [h, fs.existsSync(path.join(SITE, h.split('?')[0]))]);
const anchors = await P.ev(`[...document.querySelectorAll('a[href^="#"]')].map(a => [a.getAttribute('href'), !!document.querySelector(a.getAttribute('href'))])`);
add('2 Ссылки', anchors.every((a) => a[1]) ? 'PASS' : 'FAIL', `${hrefs.length} уникальных href; якоря ${anchors.filter((a) => a[1]).length}/${anchors.length} ведут на существующие id; файлы есть: ${exist.filter((e) => e[1]).map((e) => e[0]).join(', ')}; страницы ещё не собраны (цели валидны по карте, появятся позже): ${exist.filter((e) => !e[1]).map((e) => e[0]).join(', ')}`);

/* ---------- 3. Effects (normal motion) ---------- */
const effQ = `({ bw: document.querySelectorAll('.bw').length, color: document.querySelectorAll('.bw.color').length, rv: document.querySelectorAll('.rv').length, rvIn: document.querySelectorAll('.rv.in').length, ring: document.querySelector('.cyc-r').classList.contains('in'), words: document.querySelectorAll('.lit .w').length, on: document.querySelectorAll('.lit .w.on').length, text: document.querySelector('.lit').textContent, filter: getComputedStyle(document.querySelector('.bw img')).filter, shares: getComputedStyle(document.querySelector('.shares i')).opacity, bar: getComputedStyle(document.querySelector('.mbars li:last-child i')).transform, media: matchMedia('(prefers-reduced-motion: reduce)').matches })`;
await P.goto(PAGE); await P.ev('window.scrollTo(0,0)'); await sleep(300);
const e0 = await P.ev(effQ);
const inView = [];
for (let i = 0; i < e0.rv + e0.bw + 1; i++) {
  const ok = await P.ev(`(() => { const all = [...document.querySelectorAll('.rv, .bw, .cyc-r')]; const e = all[${i}]; if (!e) return null; const r = e.getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY - (innerHeight - r.height) / 2, behavior: 'instant' }); return true; })()`);
  if (!ok) break; await sleep(1700);
  inView.push(await P.ev(`(() => { const all = [...document.querySelectorAll('.rv, .bw, .cyc-r')]; const e = all[${i}]; const bw = e.classList.contains('bw'); return { cls: e.className, on: bw ? e.classList.contains('color') : e.classList.contains('in'), filter: bw ? getComputedStyle(e.querySelector('img')).filter : '', shares: e.querySelector('.shares i') ? getComputedStyle(e.querySelector('.shares i')).opacity : '', bar: e.querySelector('.mbars li:last-child i') ? getComputedStyle(e.querySelector('.mbars li:last-child i')).transform : '', trk: e.querySelector('.trk i') ? getComputedStyle(e.querySelector('.trk i')).width : '' }; })()`));
}
await P.ev(`window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`); await sleep(1800);
const words = await P.ev(`({ words: document.querySelectorAll('.lit .w').length, on: document.querySelectorAll('.lit .w.on').length })`);
const e1 = { n: inView.length, onN: inView.filter((x) => x.on).length, bwNone: inView.filter((x) => /bw/.test(x.cls)).every((x) => /none/.test(x.filter)), shares: inView.find((x) => x.shares)?.shares, bar: inView.find((x) => x.bar)?.bar, trk: inView.find((x) => x.trk)?.trk, words: words.words, on: words.on };
const hov = await P.ev(`(() => { const li = document.querySelector('.own-cy li[data-n-target="2"]'); li.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); const a = document.querySelector('.rn3[data-n-line="2"]').classList.contains('hl') && li.classList.contains('hl'); li.dispatchEvent(new MouseEvent('mouseout', { bubbles: true })); return a; })()`);
const effOk = e1.n === e0.rv + e0.bw + 1 && e1.onN === e1.n && e1.bwNone && e1.shares === '0.85' && /1, 0, 0, 1/.test(e1.bar) && e1.trk !== '0px' && e1.on === e1.words && e0.words === e0.text.trim().split(/\s+/).length && /grayscale/.test(e0.filter) && e0.shares === '0' && hov;
add('3 Эффекты (обычный режим, каждый элемент проверен в кадре)', effOk ? 'PASS' : 'FAIL', `ч/б фото: ${e0.bw} (до прокрутки цветных ${e0.color}, filter «${e0.filter}»; в кадре filter none: ${e1.bwNone}); схем .rv ${e0.rv}; в кадре метка есть у ${e1.onN}/${e1.n}; блоки акций opacity ${e0.shares} → ${e1.shares}; столбец затрат «${e0.bar}» → «${e1.bar}»; полоса OWNER-07 ${e1.trk}; слова заголовка OWNER-09 ${e1.on}/${e1.words}; подсветка узел↔список (hover) ${hov}`);
add('3b Заголовок OWNER-09 после разбиения на слова', e0.text.trim() === pg.sections[8].headline ? 'PASS' : 'FAIL', `textContent «${e0.text.trim()}» = исходный`);

/* ---------- 4. prefers-reduced-motion ---------- */
{
  const R = await openPage();
  await R.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await R.size(1440); await R.goto(PAGE); await R.ev('window.scrollTo(0,0)'); await sleep(300);
  const r = await R.ev(effQ);
  const v = await R.ev(`(() => ({ trk: getComputedStyle(document.querySelector('.trk i')).width, strip: getComputedStyle(document.querySelector('.strip i')).transform, ro: getComputedStyle(document.querySelector('.ro')).opacity }))()`);
  const barOk = /1, 0, 0, 1|none/.test(r.bar);
  add('4 prefers-reduced-motion', r.media && r.color === r.bw && r.rvIn === r.rv && r.ring && r.on === r.words && r.shares === '0.85' && barOk && v.ro === '1' && v.trk !== '0px' ? 'PASS' : 'FAIL', `emulation ${r.media}; без прокрутки: фото цветные ${r.color}/${r.bw}, схемы ${r.rvIn}/${r.rv}, цикл ${r.ring}, слова ${r.on}/${r.words}, акции opacity ${r.shares}, столбец ${r.bar}, полоса ${v.trk}, линейка ${v.strip}, круги opacity ${v.ro}`);
  R.errors.forEach((e) => P.errors.push('[rm] ' + e)); R.close();
}
/* ---------- 4b. JavaScript disabled ---------- */
{
  const N = await openPage();
  await N.send('Emulation.setScriptExecutionDisabled', { value: true });
  await N.size(1440); await N.goto(PAGE);
  await N.send('Emulation.setScriptExecutionDisabled', { value: false });
  const txt = await N.ev('document.body.innerText');
  const hid = await N.ev(`(() => { const bad = []; document.querySelectorAll('main [data-src]').forEach((e) => { const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) === 0) bad.push(e.dataset.src); }); return { bad, jsClass: document.documentElement.classList.contains('js'), trk: getComputedStyle(document.querySelector('.trk i')).width, shares: getComputedStyle(document.querySelector('.shares i')).opacity, ro: getComputedStyle(document.querySelector('.ro')).opacity }; })()`);
  const miss = pg.sections.flatMap(sentences).filter((t) => !flat(txt).includes(flat(t)));
  add('4b Без JavaScript', hid.bad.length === 0 && miss.length === 0 ? 'PASS' : 'FAIL', `все headline и предложения body в тексте (не найдено: ${miss.length} ${miss.map((m) => m.slice(0, 50)).join(' / ')}); скрытых [data-src]: ${hid.bad.length}; класс js ${hid.jsClass} (inline-скрипт в head отработал до отключения? — смотри состояние схем): полоса ${hid.trk}, акции opacity ${hid.shares}, круги ${hid.ro}`);
  N.close();
}
/* ---------- 4c. No-JS state when the "js" class is absent (real no-script visitor) ---------- */
{
  const N = await openPage();
  await N.send('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(DOMTokenList.prototype, 'add', { value: function () { return; }, configurable: true });` });
  await N.size(1440); await N.goto(PAGE);
  const hid = await N.ev(`({ js: document.documentElement.classList.contains('js'), trk: getComputedStyle(document.querySelector('.trk i')).width, shares: getComputedStyle(document.querySelector('.shares i')).opacity, ro: getComputedStyle(document.querySelector('.ro')).opacity, bar: getComputedStyle(document.querySelector('.mbars li:last-child i')).transform, strip: getComputedStyle(document.querySelector('.strip i')).transform })`);
  add('4c Состояние без класса js (посетитель без JavaScript)', !hid.js && hid.trk !== '0px' && hid.shares === '0.85' && hid.ro === '1' && /1, 0, 0, 1|none/.test(hid.bar) && /1, 0, 0, 1|none/.test(hid.strip) ? 'PASS' : 'FAIL', `полоса ${hid.trk}, акции ${hid.shares}, круги ${hid.ro}, столбец ${hid.bar}, линейка ${hid.strip}`);
  N.close();
}

/* ---------- 4d. Replay of staged reveals (owner replays, other pages play once) ---------- */
{
  const T = async (page) => {
    const Q = await openPage(); await Q.size(1440, 900); await Q.goto(BASE + page);
    const n = await Q.ev(`document.querySelectorAll('.rv, .bw, .cyc-r').length`);
    const rows = [];
    for (let i = 0; i < n; i++) {
      const to = (y) => Q.ev(`window.scrollTo({ top: ${y}, behavior: 'instant' })`);
      const st = () => Q.ev(`(() => { const e = document.querySelectorAll('.rv, .bw, .cyc-r')[${i}]; return e.classList.contains('bw') ? e.classList.contains('color') : e.classList.contains('in'); })()`);
      await to(0); await sleep(400);
      await Q.ev(`(() => { const e = document.querySelectorAll('.rv, .bw, .cyc-r')[${i}]; const r = e.getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY - (innerHeight - r.height) / 2, behavior: 'instant' }); })()`); await sleep(700);
      const a = await st();
      const far = await Q.ev(`(() => { const e = document.querySelectorAll('.rv, .bw, .cyc-r')[${i}]; const r = e.getBoundingClientRect(); const y = r.top + scrollY; return y > document.documentElement.scrollHeight / 2 ? 0 : document.documentElement.scrollHeight; })()`);
      await to(far); await sleep(700);
      const off = await Q.ev(`(() => { const e = document.querySelectorAll('.rv, .bw, .cyc-r')[${i}]; const r = e.getBoundingClientRect(); return r.bottom < 0 || r.top > innerHeight; })()`);
      const b = await st();
      await Q.ev(`(() => { const e = document.querySelectorAll('.rv, .bw, .cyc-r')[${i}]; const r = e.getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY - (innerHeight - r.height) / 2, behavior: 'instant' }); })()`); await sleep(700);
      const c = await st();
      rows.push({ i, a, off, b, c });
    }
    P.errors.push(...Q.errors.map((e) => `[replay ${page}] ${e}`)); Q.close();
    return rows;
  };
  const ro = await T('owner.html');
  add('4d Повтор анимаций на /owner (внутрь → прочь → внутрь)', ro.length >= 8 && ro.every((r) => r.a && r.off && !r.b && r.c) ? 'PASS' : 'FAIL', `${ro.length} элементов (.rv, .bw, .cyc-r): метка появилась ${ro.filter((r) => r.a).length}, элемент полностью вне экрана ${ro.filter((r) => r.off).length}, метка пропала ${ro.filter((r) => !r.b).length}, появилась снова ${ro.filter((r) => r.c).length}; прокрутка instant`);
  for (const pg2 of ['discover.html', 'index.html']) {
    const rr = await T(pg2);
    add(`4e ${pg2}: анимации играют один раз`, (rr.length === 0 && pg2 === 'index.html') || rr.length > 0 && rr.every((r) => r.a && r.off && r.b && r.c) ? 'PASS' : 'FAIL', `${rr.length} элементов: метка после ухода с экрана осталась ${rr.filter((r) => r.b).length}/${rr.length}` + (rr.length === 0 ? ' (на Home нет .rv/.bw/.cyc-r, повтор неприменим; data-page=home, replay выключен)' : ''));
  }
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
  await Q.ev(`document.querySelectorAll('.rv, .cyc-r').forEach(e => e.classList.add('in')); document.querySelectorAll('.bw').forEach(e => e.classList.add('color')); document.querySelectorAll('.lit .w').forEach(e => e.classList.add('on'))`); await sleep(1500);
  await Q.shot(path.join(SHOTS, `owner-${w}.png`), { x: 0, y: 0, width: w, height: Math.min(mm.h, 16000), scale: 1 });
  P.errors.push(...Q.errors.map((e) => `[${w}] ${e}`));
  Q.close();
}
add('5 Скриншоты', 'PASS', 'owner-{1440,1024,768,390,320}.png → 07_QA/screenshots/owner/ (полная страница; перед снимком состояния эффектов включены принудительно, т.к. на /owner они сбрасываются при уходе блока с экрана)');
const ovFail = overflow.filter((o) => o.diff !== 0 || o.wide.length);
add('5b Переполнение (scrollWidth − clientWidth)', ovFail.length === 0 ? 'PASS' : 'FAIL', overflow.map((o) => `${o.w}px: ${o.diff}${o.wide.length ? ' (шире экрана: ' + o.wide.join(', ') + ')' : ''}`).join('; ') + '; фото загружены: ' + overflow.map((o) => `${o.w}:${o.imgs.filter(Boolean).length}/${o.imgs.length}`).join(' ') + '; текст мельче 15px (подписи схем): ' + [...new Set(overflow.flatMap((o) => o.small))].slice(0, 6).join(', '));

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
await P.ev(`document.querySelectorAll('#gia-panel [data-q]')[1].focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(200);
const gm = await P.ev(`[...document.querySelectorAll('#gia-chat .gia-msg')].map(e=>e.textContent)`);
kb.push(['Gia: вопрос по Enter → ответ-статус (не демо)', gm.length === 2 && gm[0] === 'Can I transfer my property for GPA?' && /require integration/.test(gm[1])]);
await P.key('Escape', 'Escape', 27); await sleep(200);
kb.push(['Gia: Esc закрывает, фокус возвращается на кнопку', await P.ev(`document.getElementById('gia-panel').hidden && document.activeElement===document.getElementById('gia-launch')`)]);
await P.size(1440); await sleep(300);
for (const sel of ['#own-05 .dlink', '#own-07 .btn', '#own-09 .btn', '.logo', '.index a']) {
  await P.ev(`document.querySelector('${sel}').focus()`); await sleep(50);
  kb.push([`${sel}: видимый фокус (outline ≥2px)`, await P.ev(`document.activeElement.matches('${sel}') && ${ring}`)]);
}
const tabOrder = await P.ev(`[...document.querySelectorAll('main a')].map(a => a.textContent.trim()).join(' > ')`);
kb.push([`порядок ссылок в main (DOM): ${tabOrder}`, tabOrder === 'Understand GPA and NAV+ > Compare Your Property > Request a Confidential Property Evaluation']);
kb.push(['индекс глав: 9 ссылок, якоря существуют', await P.ev(`(() => { const a=[...document.querySelectorAll('.index a')]; return a.length===9 && a.every(x => document.querySelector(x.getAttribute('href'))); })()`)]);
add('6 Клавиатура и фокус', kb.every((k) => k[1]) ? 'PASS' : 'FAIL', kb.map((k) => `${k[1] ? '✓' : '✗'} ${k[0]}`).join('; '));

/* ---------- 7. Dark zones ---------- */
await P.size(1440); await P.goto(PAGE);
const dark = await P.ev(`(() => {
  const lum = (c) => { const m = c.match(/[\\d.]+/g).map(Number); const f = (v) => { v/=255; return v<=.03928? v/12.92 : Math.pow((v+.055)/1.055,2.4); }; return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]); };
  return [...document.querySelectorAll('main > section')].map((s) => ({ id: s.dataset.sectionId, dark: s.classList.contains('dark'), l: lum(getComputedStyle(s).backgroundColor) })).filter((s) => s.dark || s.l < 0.1);
})()`);
add('7 Тёмных зон ровно две (OWNER-01, OWNER-09)', dark.length === 2 && dark[0].id === 'OWNER-01' && dark[1].id === 'OWNER-09' ? 'PASS' : 'FAIL', `в main: ${dark.map((d) => d.id).join(', ')}; header/footer не считаются`);

/* ---------- 8. Contrast (computed styles) ---------- */
await scrollAll(P);
const pairs = await P.ev(`(() => {
  const parse = (c) => { const m = c.match(/[\\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v/=255; return v<=.03928? v/12.92 : Math.pow((v+.055)/1.055,2.4); }; return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b); };
  const over = (top, bot) => ({ r: top.r*top.a+bot.r*(1-top.a), g: top.g*top.a+bot.g*(1-top.a), b: top.b*top.a+bot.b*(1-top.a), a: 1 });
  const bgOf = (el) => { const chain = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c.a > 0) chain.push(c); if (c.a >= 1) break; } let base = { r:255,g:255,b:255,a:1 }; for (let i = chain.length-1; i>=0; i--) base = over(chain[i], base); return base; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
  const T = [
    ['OWN-02 H2 (ivory)', '#own-02 h2'], ['OWN-02 текст', '#own-02 .own-cost-l p'], ['OWN-02 подпись строки (muted)', '.ledger dt'], ['OWN-02 значение', '.ledger dd'], ['OWN-02 крупное значение', '.ledger .k dd'], ['OWN-02 подпись схемы', '.ledger figcaption'], ['OWN-02 номер месяца', '.mbars span'],
    ['OWN-03 H2 (white)', '#own-03 h2'], ['OWN-03 текст', '#own-03 .own-mkt-t p'], ['OWN-03 подпись схемы', '.own-rings .cap'],
    ['OWN-04 H2 (cream)', '#own-04 h2'], ['OWN-04 текст', '.own-eq-t p'], ['OWN-04 подпись', '.eq p'],
    ['OWN-05 H2 (white)', '#own-05 h2'], ['OWN-05 текст', '#own-05 .own-cyc-t p'], ['OWN-05 ссылка', '.own-cyc .dlink'], ['OWN-05 список цикла', '.own-cy li', null, 'list'],
    ['OWN-06 H2 (ivory)', '#own-06 h2'], ['OWN-06 первая фраза', '.pull'], ['OWN-06 колонка', '.three p'],
    ['OWN-07 H2 (cream)', '#own-07 h2'], ['OWN-07 текст', '#own-07 .own-pic-t p'], ['OWN-07 кнопка', '.own-pic .btn', null, 'btn'], ['OWN-07 подпись полосы', '.cmp-row .nm'], ['OWN-07 значение', '.cmp-row b'], ['OWN-07 значение (action-hover)', '.cmp-row.g b'], ['OWN-07 примечание', '.cmp-note'],
    ['OWN-08 H2 (white)', '#own-08 h2'], ['OWN-08 этап', '.jr p'], ['OWN-08 цифра (rose-light, декор)', '.sn2', 'before', 'deco'], ['OWN-08 два предложения', '.own-jr-t p'],
    ['OWN-09 H2 загоревшееся слово', '.lit .w.on', null, 'dark'], ['OWN-09 абзац', '.close-b p', null, 'dark'], ['OWN-09 кнопка', '.own-close .btn', null, 'btn'],
    ['footer ссылка', '.site-footer .foot-links a'], ['Gia launch', '#gia-launch b'], ['индекс глав', '.index a']
  ];
  const out = [];
  for (const [name, sel, pseudo, mode] of T) {
    const el = document.querySelector(sel); if (!el) { out.push({ name, missing: true }); continue; }
    let bg = bgOf(el); const cs = getComputedStyle(el, pseudo || null);
    if (/footer/.test(name)) bg = parse('rgb(16,28,37)'); if (/Gia launch/.test(name)) bg = parse('rgb(255,255,255)'); if (/индекс/.test(name)) bg = parse('rgb(255,250,243)');
    if (mode === 'btn') { const b2 = parse(cs.backgroundColor); if (b2.a > 0) bg = b2; }
    const fg = over(parse(cs.color), bg); const fs = parseFloat(cs.fontSize), fw = parseInt(cs.fontWeight);
    const large = fs >= 24 || (fs >= 18.66 && fw >= 700);
    out.push({ name, ratio: Math.round(ratio(fg, bg)*100)/100, need: mode === 'deco' ? 0 : (large ? 3 : 4.5), fs, deco: mode === 'deco', onphoto: mode === 'dark' });
  }
  return out;
})()`);
const badc = pairs.filter((p) => p.missing || (!p.onphoto && p.ratio < p.need));
add('8 Контраст (расчёт по computed styles)', badc.length === 0 ? 'PASS' : 'FAIL', `${pairs.length - badc.length}/${pairs.length} пар ≥ порога; мин. ${Math.min(...pairs.filter((p) => !p.missing && !p.deco && !p.onphoto).map((p) => p.ratio))}:1 (декоративные цифры не оцениваются; текст на фото — в 8b)` + (badc.length ? '; ниже порога: ' + badc.map((p) => p.missing ? p.name + ' (нет)' : `${p.name} ${p.ratio}:1<${p.need}`).join(', ') : ''));

/* ---------- 8b. Contrast on photo (pixel sampling in OWNER-01 and OWNER-09) ---------- */
const heroRegions = [];
const PROBES = [['own-01', '.own-lead', '.own-hero h1', '.own-hero .eyebrow', '.own-hero-in'], ['own-09', '.own-close .close-b p', '.own-close h2', null, '.own-close .container']];
for (const w of [1440, 1024, 768, 390, 320]) {
  for (const [sid, sLead, sH, sEy, sHide] of PROBES) {
    const Q = await openPage(); await Q.size(w, w >= 1024 ? 900 : 800); await Q.goto(PAGE);
    if (sid === 'own-09') { await Q.ev(`document.querySelector('.own-close').scrollIntoView(); document.querySelectorAll('.lit .w').forEach(e => e.classList.add('on'))`); await sleep(1500); }
    const rs = await Q.ev(`(() => { const r = (s) => { const el = document.querySelector(s); if (!el) return null; el.scrollIntoView({block:'center'}); const rg = document.createRange(); rg.selectNodeContents(el); const b = rg.getBoundingClientRect(); return { x: Math.max(0, b.left), y: b.top + scrollY, width: Math.min(b.width, innerWidth), height: b.height }; }; const c = (s) => s ? getComputedStyle(document.querySelector(s)).color : null; return { lead: r(${JSON.stringify(sLead)}), h: r(${JSON.stringify(sH)}), ey: ${sEy ? `r(${JSON.stringify(sEy)})` : 'null'}, cl: c(${JSON.stringify(sLead)}), ch: c(${JSON.stringify(sH)}), ce: c(${JSON.stringify(sEy)}) }; })()`);
    for (const [k, reg, color] of [['lead', rs.lead, rs.cl], ['h', rs.h, rs.ch], ['ey', rs.ey, rs.ce]]) {
      if (!reg) continue;
      await Q.ev(`document.querySelectorAll(${JSON.stringify(sHide)}).forEach(e => e.style.visibility = 'hidden')`);
      const f = path.join(TMP, `p-${sid}-${w}-${k}.png`);
      await Q.shot(f, { ...reg, scale: 1 });
      heroRegions.push({ s: sid, w, k, f, color });
      await Q.ev(`document.querySelectorAll(${JSON.stringify(sHide)}).forEach(e => e.style.visibility = '')`);
    }
    Q.close();
  }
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
    lf=L(fg)
    ls=sorted(L(p) for p in px); p99=ls[max(0,int(len(ls)*.99)-1)]; mx=ls[-1]
    out.append([r['s'],r['w'],r['k'],round((lf+.05)/(mx+.05),2),round((lf+.05)/(p99+.05),2)])
print(json.dumps(out))
`, path.join(TMP, 'regions.json')], { encoding: 'utf8' });
let pxRes = null; try { pxRes = JSON.parse(py.stdout); } catch {}
if (pxRes) {
  const worst = Math.min(...pxRes.map((x) => x[3]));
  const bad2 = pxRes.filter((x) => (x[2] === 'h' ? x[3] < 3 : x[3] < 4.5));
  add('8b Контраст светлого текста на тёмных экранах OWNER-01 / OWNER-09 (по пикселям фона под текстом)', bad2.length === 0 ? 'PASS' : 'FAIL', `2 экрана × 5 ширин × элементы (абзац, заголовок, строка над H1); худшее значение (самый светлый пиксель фона) ${worst}:1; ниже порога (4.5 для текста, 3 для крупного заголовка): ${bad2.length ? bad2.map((x) => `${x[0]} ${x[1]}px ${x[2]} ${x[3]}:1`).join(', ') : 'нет'}`);
} else add('8b Контраст светлого текста на тёмных экранах', 'NOT RUN', 'python/PIL недоступен: ' + (py.stderr || '').slice(0, 200));

/* ---------- 9. Photo slots ---------- */
await P.goto(PAGE); await scrollAll(P);
const ph = await P.ev(`[...document.querySelectorAll('[data-media]')].map((e) => { const i = e.querySelector('img'); const b = e.getBoundingClientRect(); return { id: e.dataset.media, nat: i ? i.naturalWidth + 'x' + i.naturalHeight : null, box: Math.round(b.width) + 'x' + Math.round(b.height) }; })`);
add('9 Фото-слоты', ph.length === 5 && ph.every((p) => p.nat) ? 'PASS' : 'FAIL', ph.map((p) => `${p.id}: файл ${p.nat}, блок ${p.box}`).join('; ') + '. Все 5 — временные (мастеров в 04_ASSETS/masters/owner/ нет).');

/* ---------- report ---------- */
const errs = [...new Set(P.errors)];
add('Консоль JS / сеть', errs.length === 0 ? 'PASS' : 'FAIL', errs.length ? errs.slice(0, 6).join(' | ') : `0 ошибок на ${widths.length} ширинах и в основных прогонах (включая 4xx/5xx и сбои сети)`);
results.sort((a, b) => parseFloat(a.check) - parseFloat(b.check) || a.check.localeCompare(b.check));
fs.writeFileSync(path.join(ROOT, '07_QA', 'owner-qa.md'), `# Property Owners (v0.1) — результаты проверок

Дата: ${new Date().toISOString().slice(0, 10)} · Инструмент: \`06_WEBSITE/tools/qa_owner.mjs\` (Node + Edge headless через CDP)

| Проверка | Статус | Детали |
|---|---|---|
${results.map((r) => `| ${r.check} | ${r.status} | ${String(r.detail).replace(/\|/g, '/')} |`).join('\n')}

## Контраст: все пары (computed styles)
${pairs.map((p) => p.missing ? `- ${p.name}: элемент не найден` : `- ${p.name}: ${p.ratio}:1 (${p.deco ? 'декор, без порога' : p.onphoto ? 'на фото, см. 8b' : 'порог ' + p.need}, ${p.fs}px)`).join('\n')}
${pxRes ? '\n## Контраст на фото OWNER-01 / OWNER-09 (самый светлый пиксель / 99-й перцентиль)\n' + pxRes.map((x) => `- ${x[0]} ${x[1]}px ${x[2]}: ${x[3]}:1 / ${x[4]}:1`).join('\n') : ''}

## Не проверено
Safari, Firefox, экранные читалки, Lighthouse. Проверялся только Edge (Chromium) headless.
`);
P.close(); proc.kill(); server.close();
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
process.exit(0);

// QA for site/member.html. No dependencies: Node + system Edge/Chrome over CDP.
// Run from project root:  node 06_WEBSITE/tools/qa_member.mjs
// Writes: 07_QA/content-audit/member.md, 07_QA/screenshots/member/*.png, 07_QA/member-qa.md
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SITE = path.join(ROOT, '06_WEBSITE', 'site');
const JSON_PATH = path.join(ROOT, '01_CLIENT_SOURCE', 'Glonari_Prive_Website_Package V2', 'specification', 'page-content.json');
const SHOTS = path.join(ROOT, '07_QA', 'screenshots', 'member');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-mem-'));
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(path.join(ROOT, '07_QA', 'content-audit'), { recursive: true });

const EDGES = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
const BROWSER = EDGES.find((p) => fs.existsSync(p));
if (!BROWSER) { console.error('No Edge/Chrome found'); process.exit(2); }

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/member.html';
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
const PAGE = BASE + 'member.html';
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const flat = (t) => norm(t.replace(/\s*→\s*/g, ' ')).toLowerCase();
const scrollAll = async (P) => { const H = await P.ev('document.documentElement.scrollHeight'); for (let y = 0; y < H; y += 300) { await P.ev(`window.scrollTo(0,${y})`); await sleep(70); } await P.ev(`window.scrollTo(0,${H})`); await sleep(1800); };

/* ---------- 1. Content Audit ---------- */
const spec = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8').replace(/^﻿/, ''));
const pg = spec.pages.find((p) => p.id === 'member');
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
chk(dom.reduce((a, d) => a + d.h1count, 0) === 1, 'Ровно один H1 на странице (MEMBER-01)');
const LINK_MAP = { '/finance?mode=member': 'finance.html?mode=member', '/estate-management': 'estate-management.html', '/digital-banker': 'digital-banker.html', '/finance?mode=financing': 'finance.html?mode=financing', '/consultation?interest=member': 'consultation.html?interest=member' };
for (const s of pg.sections) {
  const d = dom.find((x) => x.id === s.id);
  if (!d) { chk(false, `${s.id}: секция отсутствует`); continue; }
  chk(d.headline === norm(s.headline), `${s.id} headline: «${s.headline}»`);
  if (s.id === 'MEMBER-12') {
    const joined = norm(d.stages.join(' → ') + ' ' + d.rest);
    chk(joined === norm(s.body.join(' ')) && d.stages.length === 6, `${s.id} body: 6 шагов (стрелки «→» заменены оформлением) + заключительная фраза; склейка через « → » = исходный абзац дословно`);
  } else chk(d.body === norm(s.body.join(' ')), `${s.id} body: склейка блоков [data-src=body] (${d.nbody} шт.) = исходный абзац (все предложения, исходный порядок)`);
  const want = s.links.map((l) => ({ label: l.label, href: LINK_MAP[l.target] }));
  chk(JSON.stringify(d.links) === JSON.stringify(want), `${s.id} links: ${s.links.map((l) => `«${l.label}» → ${LINK_MAP[l.target]}`).join('; ') || 'нет'}`);
  if (s.id === 'MEMBER-13') chk(d.cta.length === 1 && d.cta[0].label === norm(pg.primary_cta) && d.cta[0].href === LINK_MAP[pg.cta_target], `${s.id} CTA = primary_cta «${pg.primary_cta}» → ${LINK_MAP[pg.cta_target]}`);
  else chk(d.cta.length === 0, `${s.id}: CTA нет`);
}
for (const f of ['Design:', 'Source:', 'Acceptance:', 'Access:', 'Copy approved direction']) chk(!pageText.includes(f), `Служебное поле «${f}» не выведено`);
const sentences = (s) => [s.headline, ...s.body.flatMap((b) => b.split(/(?<=\.)\s+/).flatMap((x) => x.split(' → ')))];
const missing = pg.sections.flatMap(sentences).filter((t) => !flat(pageText).includes(flat(t)));
chk(missing.length === 0, 'Все headline и каждое предложение body из JSON присутствуют в тексте страницы (innerText, после прокрутки)' + (missing.length ? ' [нет: ' + missing.map((m) => m.slice(0, 60)).join(' / ') + ']' : ''));
chk((await P.ev('document.title')) === pg.title, `<title> = «${pg.title}»`);
const decor = await P.ev(`(() => ({
  giaQ: [...document.querySelectorAll('#gia-panel [data-q]')].map((b) => b.textContent),
  ask: [...document.querySelectorAll('.mem-ask [data-gia-ask]')].map((b) => b.textContent),
  alts: [...document.querySelectorAll('main img')].map((i) => i.getAttribute('alt')),
  robots: document.querySelector('meta[name=robots]').content,
  eyebrow: document.querySelector('.eyebrow').textContent, eyebrowHidden: document.querySelector('.eyebrow').getAttribute('aria-hidden')
}))()`);
chk(JSON.stringify(decor.giaQ) === JSON.stringify(decor.ask) && pg.gia_questions === decor.giaQ.join(' '), `Вопросы Gia (панель и две кнопки MEMBER-05) = gia_questions «${pg.gia_questions}»`);
chk(decor.alts.filter((a) => a !== '').join() === 'Gia', `Alt: все фото декоративные (пустой alt), кроме портрета Gia (alt «Gia»); всего img: ${decor.alts.length}`);
chk(decor.eyebrow === 'Members' && decor.eyebrowHidden === 'true', 'Строка «Members» над H1 = название страницы (aria-hidden)');
chk(/noindex/.test(decor.robots), `meta robots: «${decor.robots}» (локальная сборка, до публикации)`);
const nums = await P.ev(`[...document.querySelectorAll('.mem-eq, .mem-quick, .mem-rsv')].map(e => e.textContent).join(' | ')`);
chk(['$20M', '$8M', '$12M', '40%', '$141,667', '$8,000,000', '80,000', '$100.00'].every((x) => nums.includes(x)), 'Цифры в схемах MEMBER-02/04/10 (из текста заказчика + предложенные $100.00 и 80,000 акций — на утверждение)');
fs.writeFileSync(path.join(ROOT, '07_QA', 'content-audit', 'member.md'), `# Content Audit — Members (/member), v0.3

Дата: ${new Date().toISOString().slice(0, 10)} · Источник: \`page-content.json\` (страница member, ${pg.sections.length} секций) · Страница: \`06_WEBSITE/site/member.html\`
Инструмент: \`06_WEBSITE/tools/qa_member.mjs\` (Node + Edge через CDP; Playwright не установлен).
Метод: склейка текста блоков \`[data-src=body]\` секции сравнивается с исходным абзацем (все предложения через пробел) после нормализации пробелов. Абзацы разбиты на блоки без изменения слов и порядка. MEMBER-11: первая фраза разбита на три пункта по «;» (слова и порядок прежние). MEMBER-12: исходные «→» заменены оформлением, сверка идёт по шагам. MEMBER-07: «Illustrative experience:» — часть исходной фразы (выделено шрифтом).
Цели ссылок: JSON \`/finance?mode=member\`, \`/estate-management\`, \`/digital-banker\`, \`/finance?mode=financing\`, \`/consultation?interest=member\` ↔ те же имена .html (digital-banker и consultation ещё не собраны). CTA: «${pg.primary_cta}» только в MEMBER-13.
Доступ по JSON: **${pg.access}**.

**Итог: ${fails === 0 ? 'PASS' : 'FAIL'} (${fails} расхождений, ${audit.length} проверок)**

| Статус | Проверка |
|---|---|
${audit.join('\n')}

## Служебные элементы вне JSON (не контент-копия)
Строка «Members» над H1 (aria-hidden), подписи «Illustrative imagery», подписи схем и инструмента (MEMBER-02: «Home value», «Illustrative GPA position (40%)», «Remaining of the original $20M», «Illustrative example, not an offer»; MEMBER-04: «Make it personal.», «Illustrative Home value ($)», «Illustrative GPA qualification (%)», «What you pay…», «What you own…», «Open complete comparison», примечание; MEMBER-07: «Your request / Gia coordinates / Estate Manager»; MEMBER-08: «Access / Spending approvals / Preferences»; MEMBER-10: карточка Digital Banker / Global Reserve, $8,000,000, 80,000 акций, $100.00, долг $0, $8.0M, «Dec 31, 2026 · illustrative date»), большие «$20M» и «8.5%» (оформление), тексты шапки, подвала, индекса и панели Gia.
**Требуют утверждения заказчиком (не утверждены):** перечисленные подписи и числа карточки MEMBER-10 (80,000 акций, $100.00, дата), тёмная секция MEMBER-10, стрелки MEMBER-12 (оформление), разбиение фразы MEMBER-11.
`);
add('1 Content Audit', fails === 0 ? 'PASS' : 'FAIL', `${audit.length} проверок, расхождений: ${fails}`);

/* ---------- 2. Links ---------- */
const hrefs = await P.ev(`[...new Set([...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')))]`);
const exist = hrefs.filter((h) => !h.startsWith('#')).map((h) => [h, fs.existsSync(path.join(SITE, h.split('?')[0]))]);
const anchors = await P.ev(`[...document.querySelectorAll('a[href^="#"]')].map(a => [a.getAttribute('href'), !!document.querySelector(a.getAttribute('href'))])`);
add('2 Ссылки', anchors.every((a) => a[1]) ? 'PASS' : 'FAIL', `${hrefs.length} уникальных href; якоря ${anchors.filter((a) => a[1]).length}/${anchors.length}; файлы есть: ${exist.filter((e) => e[1]).map((e) => e[0]).join(', ')}; страницы ещё не собраны: ${exist.filter((e) => !e[1]).map((e) => e[0]).join(', ')}`);

/* ---------- 3. Tool MEMBER-04 ---------- */
{
  await P.goto(PAGE);
  const setv = (id, v) => P.ev(`(() => { const e = document.getElementById('${id}'); e.value = '${v}'; e.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  const read = () => P.ev(`({ fee: document.getElementById('qe-fee').textContent, inv: document.getElementById('qe-invest').textContent, href: document.getElementById('qe-link').getAttribute('href') })`);
  const a = await read();
  await setv('qe-value', 15000000); await setv('qe-q', 35); const b = await read();
  const okA = a.fee === '$141,667' && a.inv === '$8,000,000';
  const okB = b.fee === '$106,250' && b.inv === '$5,250,000' && b.href === 'finance.html?mode=member&value=15000000&personal=5250000&qualification=35';
  add('3 Инструмент MEMBER-04', okA && okB ? 'PASS' : 'FAIL', `$20,000,000 / 40% → ${a.fee} / ${a.inv}; $15,000,000 / 35% → ${b.fee} / ${b.inv}; ссылка ${b.href}`);
}

/* ---------- 4. Effects with replay ---------- */
const SEL = '.rv, .bw';
const T = async (page, vp = 1440) => {
  const Q = await openPage(); await Q.size(vp, 900); await Q.goto(BASE + page);
  const n = await Q.ev(`document.querySelectorAll('${SEL}').length`);
  const rows = [];
  const center = (i) => Q.ev(`(() => { const e = document.querySelectorAll('${SEL}')[${i}]; const st = e.closest('.mem-strip'); if (st) st.scrollLeft = e.offsetLeft - 20; const r = e.getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY - (innerHeight - Math.min(r.height, innerHeight * .6)) / 2, behavior: 'instant' }); })()`);
  for (let i = 0; i < n; i++) {
    const to = (y) => Q.ev(`window.scrollTo({ top: ${y}, behavior: 'instant' })`);
    const st = () => Q.ev(`(() => { const e = document.querySelectorAll('${SEL}')[${i}]; return e.classList.contains('bw') ? e.classList.contains('color') : e.classList.contains('in'); })()`);
    await to(0); await sleep(400); await center(i); await sleep(900);
    const a = await st();
    const far = await Q.ev(`(() => { const e = document.querySelectorAll('${SEL}')[${i}]; const y = e.getBoundingClientRect().top + scrollY; return y > document.documentElement.scrollHeight / 2 ? 0 : document.documentElement.scrollHeight; })()`);
    await to(far); await sleep(700);
    const off = await Q.ev(`(() => { const r = document.querySelectorAll('${SEL}')[${i}].getBoundingClientRect(); return r.bottom < 0 || r.top > innerHeight; })()`);
    const b = await st(); await center(i); await sleep(900); const c = await st();
    rows.push({ a, off, b, c, id: await Q.ev(`(() => { const e = document.querySelectorAll('${SEL}')[${i}]; const r = e.getBoundingClientRect(); return e.className + ' h' + Math.round(r.height) + ' in ' + (e.closest('section')||{}).id; })()`) });
  }
  P.errors.push(...Q.errors.map((e) => `[replay ${page}] ${e}`)); Q.close();
  return rows;
};
{
  const rm = await T('member.html');
  add('4 Повтор анимаций на /member (внутрь → прочь → внутрь)', rm.length >= 20 && rm.every((r) => r.a && r.off && !r.b && r.c) ? 'PASS' : 'FAIL', `${rm.length} элементов (.rv, .bw): появилась ${rm.filter((r) => r.a).length}, вне экрана ${rm.filter((r) => r.off).length}, пропала ${rm.filter((r) => !r.b).length}, снова ${rm.filter((r) => r.c).length}` + (rm.some((r) => !(r.a && r.off && !r.b && r.c)) ? '; не прошли: ' + rm.filter((r) => !(r.a && r.off && !r.b && r.c)).map((r) => r.id + ' [' + [r.a, r.off, r.b, r.c].join(',') + ']').join(' / ') : ''));
  const rd = await T('discover.html');
  add('4b discover.html: анимации играют один раз', rd.length > 0 && rd.every((r) => r.a && r.off && r.b && r.c) ? 'PASS' : 'FAIL', `${rd.length} элементов: метка осталась ${rd.filter((r) => r.b).length}/${rd.length}`);
  await P.goto(PAGE); await P.ev('window.scrollTo(0,0)'); await sleep(400);
  const initial = await P.ev(`({ bw: document.querySelectorAll('.bw').length, color: document.querySelectorAll('.bw.color').length, filter: getComputedStyle(document.querySelector('.mem-strip .bw img')).filter, lit: document.querySelectorAll('.lit .w').length, litText: document.querySelector('.lit').textContent.trim() })`);
  add('4c Исходное состояние эффектов', /grayscale/.test(initial.filter) && initial.litText === pg.sections[12].headline ? 'PASS' : 'FAIL', `ч/б фото: ${initial.bw} (цветных до прокрутки ${initial.color}, filter «${initial.filter}»); слов в заголовке MEMBER-13: ${initial.lit}, textContent = исходный`);
}
/* ---------- 5. reduced motion + no JS ---------- */
{
  const R = await openPage();
  await R.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await R.size(1440); await R.goto(PAGE); await R.ev('window.scrollTo(0,0)'); await sleep(400);
  const r = await R.ev(`({ bw: document.querySelectorAll('.bw').length, color: document.querySelectorAll('.bw.color').length, rv: document.querySelectorAll('.rv').length, rvIn: document.querySelectorAll('.rv.in').length, words: document.querySelectorAll('.lit .w').length, on: document.querySelectorAll('.lit .w.on').length, vid: getComputedStyle(document.querySelector('.mem-hero video')).display, poster: document.querySelector('.mem-poster').complete && document.querySelector('.mem-poster').naturalWidth > 0, eq: getComputedStyle(document.querySelector('.eq-bar i')).transform })`);
  add('5 prefers-reduced-motion', r.color === r.bw && r.rvIn === r.rv && r.on === r.words && r.vid === 'none' && r.poster && /1, 0, 0, 1|none/.test(r.eq) ? 'PASS' : 'FAIL', `фото цветные ${r.color}/${r.bw}, схемы ${r.rvIn}/${r.rv}, слова ${r.on}/${r.words}, видео display «${r.vid}», постер загружен ${r.poster}, полоса капитала «${r.eq}»`);
  R.errors.forEach((e) => P.errors.push('[rm] ' + e)); R.close();
  const N = await openPage();
  await N.send('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(DOMTokenList.prototype, 'add', { value: function () { return; }, configurable: true });` });
  await N.size(1440); await N.goto(PAGE);
  const h = await N.ev(`({ js: document.documentElement.classList.contains('js'), eq: getComputedStyle(document.querySelector('.eq-bar i')).transform, rsv: getComputedStyle(document.querySelector('.mem-rsv')).opacity, bad: [...document.querySelectorAll('main [data-src]')].filter((e) => { const cs = getComputedStyle(e); return cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) === 0; }).map((e) => e.textContent.slice(0, 30)) })`);
  const txt = await N.ev('document.body.innerText'); const miss = pg.sections.flatMap(sentences).filter((t) => !flat(txt).includes(flat(t)));
  add('5b Состояние без класса js (посетитель без JavaScript)', !h.js && /1, 0, 0, 1|none/.test(h.eq) && h.bad.length === 0 && miss.length === 0 && h.rsv !== '0' ? 'PASS' : 'FAIL', `полоса «${h.eq}», карточка opacity ${h.rsv}, скрытых [data-src]: ${h.bad.length} ${h.bad.join('/')}, непоказанных предложений: ${miss.length}`);
  N.close();
}

/* ---------- 6. Screenshots, overflow ---------- */
const widths = [1440, 1024, 768, 390, 320];
const overflow = [];
for (const w of widths) {
  const Q = await openPage(); await Q.size(w, w >= 1024 ? 900 : 800); await Q.goto(PAGE);
  await scrollAll(Q); await Q.ev('window.scrollTo(0,0)'); await sleep(400);
  const mm = await Q.ev('({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,h:document.documentElement.scrollHeight})');
  const wide = await Q.ev(`[...document.querySelectorAll('main *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && getComputedStyle(e).position !== 'fixed' && !e.closest('.mem-strip') && !e.closest('.mem-hero-media')).slice(0,4).map(e => e.tagName + '.' + e.className)`);
  const imgs = await Q.ev(`[...document.querySelectorAll('main img')].map(i => i.complete && i.naturalWidth > 0)`);
  overflow.push({ w, diff: mm.sw - mm.cw, h: mm.h, wide, imgs });
  await Q.ev(`document.querySelectorAll('.rv').forEach(e => e.classList.add('in')); document.querySelectorAll('.bw').forEach(e => e.classList.add('color')); document.querySelectorAll('.lit .w').forEach(e => e.classList.add('on'))`); await sleep(1500);
  await Q.shot(path.join(SHOTS, `member-${w}.png`), { x: 0, y: 0, width: w, height: Math.min(mm.h, 16000), scale: 1 });
  P.errors.push(...Q.errors.map((e) => `[${w}] ${e}`));
  Q.close();
}
add('6 Скриншоты', 'PASS', 'member-{1440,1024,768,390,320}.png → 07_QA/screenshots/member/ (эффекты включены принудительно)');
const ovFail = overflow.filter((o) => o.diff !== 0 || o.wide.length);
add('6b Переполнение (scrollWidth − clientWidth)', ovFail.length === 0 ? 'PASS' : 'FAIL', overflow.map((o) => `${o.w}px: ${o.diff}${o.wide.length ? ' (шире: ' + o.wide.join(', ') + ')' : ''}`).join('; ') + '; фото загружены: ' + overflow.map((o) => `${o.w}:${o.imgs.filter(Boolean).length}/${o.imgs.length}`).join(' ') + '. Лента MEMBER-02 намеренно выходит за правый край и прокручивается внутри себя.');

/* ---------- 7. Keyboard / focus ---------- */
await P.size(1024); await P.goto(PAGE);
const kb = [];
const ring = `(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2; })()`;
await P.ev(`document.querySelector('.menu-btn').focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(200);
kb.push(['меню: Enter открывает', await P.ev(`document.querySelector('.menu-btn').getAttribute('aria-expanded')==='true'`)]);
await P.key('Escape', 'Escape', 27); await sleep(200);
kb.push(['меню: Esc закрывает, фокус на кнопке', await P.ev(`document.querySelector('.menu-btn').getAttribute('aria-expanded')==='false' && document.activeElement===document.querySelector('.menu-btn')`)]);
await P.ev(`document.querySelectorAll('[data-gia-ask]')[0].focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(250);
const gm = await P.ev(`[...document.querySelectorAll('#gia-chat .gia-msg')].map(e=>e.textContent)`);
kb.push(['кнопка Gia в MEMBER-05: Enter открывает панель с вопросом и статусом', gm.length === 2 && gm[0] === 'What does Gia do for my estate?' && /require integration/.test(gm[1]) && await P.ev(`!document.getElementById('gia-panel').hidden`)]);
await P.key('Escape', 'Escape', 27); await sleep(200);
kb.push(['Gia: Esc закрывает, фокус возвращается на кнопку', await P.ev(`document.getElementById('gia-panel').hidden && document.activeElement===document.getElementById('gia-launch')`)]);
await P.ev(`document.getElementById('gia-launch').focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(200);
await P.ev(`document.querySelectorAll('#gia-panel [data-q]')[1].focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(200);
kb.push(['Gia (панель): вопрос по Enter → статус', await P.ev(`[...document.querySelectorAll('#gia-chat .gia-msg')].slice(-2)[0].textContent === 'How much do I commit and pay?'`)]);
await P.key('Escape', 'Escape', 27); await sleep(200);
await P.size(1440); await sleep(300);
for (const sel of ['#qe-value', '#qe-q', '#qe-link', '.mem-ask .btn', '#mem-13 .btn', '.mem-strip', '.logo', '.index a']) {
  await P.ev(`document.querySelector('${sel}').focus()`); await sleep(50);
  kb.push([`${sel}: видимый фокус (outline ≥2px)`, await P.ev(`document.activeElement.matches('${sel}') && ${ring}`)]);
}
await P.ev(`(() => { const e = document.getElementById('qe-value'); e.focus(); e.select(); })()`); await P.send('Input.insertText', { text: '15000000' }); await sleep(150);
kb.push(['поле расчёта принимает ввод с клавиатуры (15000000 → комиссия $106,250)', await P.ev(`document.getElementById('qe-fee').textContent === '$106,250'`)]);
const tabOrder = await P.ev(`[...document.querySelectorAll('main a')].map(a => a.textContent.trim()).join(' > ')`);
kb.push([`порядок ссылок в main: ${tabOrder}`, tabOrder === 'Explore Your Financial Experience > Open complete comparison > Explore Estate Management > Discover Digital Banker > Compare Funding Approaches > Request a Private Member Consultation']);
kb.push(['индекс глав: 13 ссылок, якоря существуют', await P.ev(`(() => { const a=[...document.querySelectorAll('.index a')]; return a.length===13 && a.every(x => document.querySelector(x.getAttribute('href'))); })()`)]);
add('7 Клавиатура и фокус', kb.every((k) => k[1]) ? 'PASS' : 'FAIL', kb.map((k) => `${k[1] ? '✓' : '✗'} ${k[0]}`).join('; '));

/* ---------- 8. Dark zones / forbidden boxes ---------- */
await P.size(1440); await P.goto(PAGE);
const dark = await P.ev(`(() => {
  const lum = (c) => { const m = c.match(/[\\d.]+/g).map(Number); const f = (v) => { v/=255; return v<=.03928? v/12.92 : Math.pow((v+.055)/1.055,2.4); }; return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]); };
  return [...document.querySelectorAll('main > section')].map((s) => ({ id: s.dataset.sectionId, dark: s.classList.contains('dark'), l: lum(getComputedStyle(s).backgroundColor) })).filter((s) => s.dark || s.l < 0.1);
})()`);
add('8 Тёмные зоны: MEMBER-01, MEMBER-10, MEMBER-13 (в середине одна)', dark.map((d) => d.id).join() === 'MEMBER-01,MEMBER-10,MEMBER-13' ? 'PASS' : 'FAIL', `в main: ${dark.map((d) => d.id).join(', ')}; в середине страницы (без первого экрана и закрытия): ${dark.filter((d) => !['MEMBER-01', 'MEMBER-13'].includes(d.id)).length}`);
const boxes = await P.ev(`[...document.querySelectorAll('main *')].filter((e) => { const cs = getComputedStyle(e); const w = (x) => (cs['border'+x+'Style'] !== 'none' ? parseFloat(cs['border'+x+'Width']) : 0); const bl = w('Left') > 0 && (w('Left') !== w('Top') || w('Left') !== w('Right') || cs.borderLeftColor !== cs.borderTopColor); return bl && e.offsetHeight > 40 && e.offsetWidth > 120 && !(w('Top') === 0 && w('Right') === 0 && w('Bottom') === 0 && w('Left') <= 2 && e.tagName === 'OL'); }).map((e) => e.tagName + '.' + e.className).slice(0, 5)`);
add('8b Нет плашек с рамкой и боковой цветной полосой', boxes.length === 0 ? 'PASS' : 'FAIL', boxes.length ? boxes.join(', ') : 'border-left на блоках крупнее 120×40 не найден (исключение: тонкая линия-ветка списка MEMBER-11 `ol.mem-ways`, без фона и рамки, по ТЗ)');

/* ---------- 9. Contrast ---------- */
await scrollAll(P);
const pairs = await P.ev(`(() => {
  const parse = (c) => { const m = c.match(/[\\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v/=255; return v<=.03928? v/12.92 : Math.pow((v+.055)/1.055,2.4); }; return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b); };
  const over = (top, bot) => ({ r: top.r*top.a+bot.r*(1-top.a), g: top.g*top.a+bot.g*(1-top.a), b: top.b*top.a+bot.b*(1-top.a), a: 1 });
  const bgOf = (el) => { const chain = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c.a > 0) chain.push(c); if (c.a >= 1) break; } let base = { r:255,g:255,b:255,a:1 }; for (let i = chain.length-1; i>=0; i--) base = over(chain[i], base); return base; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
  const T = [['02 H2','#mem-02 h2'],['02 крупная фраза','#mem-02 .mem-big'],['02 оговорка','.mem-cond p'],['02 подпись $20M','.eq-total small'],['02 подпись $8M','.eq-lab .e-gpa small'],['02 $8M','.eq-lab .e-gpa b'],['02 примечание','.mem-eq figcaption'],['02 подпись ленты','.mem-cap-note'],
    ['03 H2','#mem-03 h2'],['03 абзац','.cv.a'],['03 оговорка','.cv.def.b'],['04 H2','#mem-04 h2'],['04 текст','#mem-04 .mem-cols2 p'],['04 ссылка','#mem-04 .link'],['04 метка поля','.mem-quick label'],['04 подпись What you pay','.mem-quick .pay small'],['04 цифра','.mem-quick .pay strong'],['04 примечание','.mem-quick .note'],['04 кнопка','#qe-link',null,'btn'],
    ['05 H2','#mem-05 h2'],['05 абзац','#mem-05 .copy p'],['05 кнопка-вопрос','.mem-ask .btn',null,'btn'],['06 H2','#mem-06 h2'],['06 текст','.ct-r p'],['07 H2','#mem-07 h2'],['07 текст','.wk-tx p'],['07 пометка','.wk .tag'],['07 схема','.flow li'],['07 примечание','#mem-07 .mem-note'],
    ['08 H2','#mem-08 h2'],['08 переключатель','.tg li'],['08 экстренные','.mem-warn'],['08 защита данных','.mem-sens'],['09 H2','#mem-09 h2'],['09 колонка','#mem-09 .mem-cols2 p'],
    ['10 H2','#mem-10 h2',null,'dark'],['10 абзац','#mem-10 .copy p',null,'dark'],['10 ссылка','#mem-10 .link',null,'dark'],['10 карточка метка','.mem-rsv .rb > small',null,'dark'],['10 карточка плитка','.mem-rsv .tiles small',null,'dark'],['10 карточка сумма','.mem-rsv strong',null,'dark'],['10 карточка сноска','.mem-rsv .foot',null,'dark'],
    ['11 H2','#mem-11 h2'],['11 способ','.mem-ways li'],['11 текст','.mem-fund-rest p'],['12 H2 (на фото)','#mem-12 h2',null,'photo'],['12 шаг','.jr.six p'],['12 примечание','#mem-12 .mem-note'],['13 кнопка','#mem-13 .btn',null,'btn'],
    ['footer','.site-footer .foot-links a'],['индекс','.index a']];
  const out = [];
  for (const [name, sel, pseudo, mode] of T) {
    const el = document.querySelector(sel); if (!el) { out.push({ name, missing: true }); continue; }
    let bg = bgOf(el); const cs = getComputedStyle(el, pseudo || null);
    if (/footer/.test(name)) bg = parse('rgb(16,28,37)'); if (/индекс/.test(name)) bg = parse('rgb(255,250,243)');
    if (mode === 'btn') { const b2 = parse(cs.backgroundColor); if (b2.a > 0) bg = b2; }
    const fg = over(parse(cs.color), bg); const fsz = parseFloat(cs.fontSize), fw = parseInt(cs.fontWeight);
    const large = fsz >= 24 || (fsz >= 18.66 && fw >= 700);
    out.push({ name, ratio: Math.round(ratio(fg, bg)*100)/100, need: large ? 3 : 4.5, fs: fsz, onphoto: mode === 'photo', bg: 'rgb(' + [bg.r,bg.g,bg.b].map(Math.round).join(',') + ')' });
  }
  return out;
})()`);
const badc = pairs.filter((p) => p.missing || (!p.onphoto && p.ratio < p.need));
add('9 Контраст (расчёт по computed styles)', badc.length === 0 ? 'PASS' : 'FAIL', `${pairs.length - badc.length}/${pairs.length} пар ≥ порога; мин. ${Math.min(...pairs.filter((p) => !p.missing && !p.onphoto).map((p) => p.ratio))}:1` + (badc.length ? '; ниже порога: ' + badc.map((p) => p.missing ? p.name + ' (нет)' : `${p.name} ${p.ratio}:1<${p.need} bg ${p.bg}`).join(', ') : ''));

/* ---------- 9b. Contrast on photo ---------- */
const heroRegions = [];
const PROBES = [['mem-01', ['.mem-lead', '.mem-lead2', '.mem-hero h1', '.mem-hero .eyebrow']], ['mem-12', [null, null, '#mem-12 h2', null]], ['mem-13', ['.mem-close .close-b p', null, '.mem-close h2', null]]];
for (const w of [1440, 1024, 768, 390, 320]) {
  for (const [sid, sels] of PROBES) {
    const Q = await openPage(); await Q.size(w, w >= 1024 ? 900 : 800); await Q.goto(PAGE);
    if (sid === 'mem-13') { await Q.ev(`document.querySelector('.mem-close').scrollIntoView(); document.querySelectorAll('.lit .w').forEach(e => e.classList.add('on'))`); await sleep(1500); }
    const keys = ['lead', 'lead2', 'h', 'ey'];
    for (let k = 0; k < 4; k++) {
      const s = sels[k]; if (!s) continue;
      const reg = await Q.ev(`(() => { const el = document.querySelector(${JSON.stringify(s)}); if (!el) return null; el.scrollIntoView({block:'center'}); const rg = document.createRange(); rg.selectNodeContents(el); const b = rg.getBoundingClientRect(); document.querySelectorAll('.mem-hero-in, .mem-close .container, #mem-12 h2').forEach((e) => { if (!e.contains(el)) return; }); return { x: Math.max(0, b.left), y: b.top + scrollY, width: Math.min(b.width, innerWidth), height: b.height, color: getComputedStyle(el).color }; })()`);
      if (!reg) continue;
      const { color, ...clip } = reg;
      // hide the text itself so the pixels sampled are the background under it
      await Q.ev(`document.querySelectorAll(${JSON.stringify(s)}).forEach(e => e.style.visibility = 'hidden')`);
      const f = path.join(TMP, `p-${sid}-${w}-${keys[k]}.png`);
      await Q.shot(f, { ...clip, scale: 1 });
      heroRegions.push({ s: sid, w, k: keys[k], f, color });
      await Q.ev(`document.querySelectorAll(${JSON.stringify(s)}).forEach(e => e.style.visibility = '')`);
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
    lf=L(fg); ls=sorted(L(p) for p in px); p99=ls[max(0,int(len(ls)*.99)-1)]; mx=ls[-1]
    out.append([r['s'],r['w'],r['k'],round((lf+.05)/(mx+.05),2),round((lf+.05)/(p99+.05),2)])
print(json.dumps(out))
`, path.join(TMP, 'regions.json')], { encoding: 'utf8' });
let pxRes = null; try { pxRes = JSON.parse(py.stdout); } catch {}
if (pxRes) {
  const worst = Math.min(...pxRes.map((x) => x[3]));
  const bad2 = pxRes.filter((x) => (x[2] === 'h' ? x[4] < 3 : x[3] < 4.5));
  add('9b Контраст светлого текста на фото (MEMBER-01, 12, 13) по пикселям фона', bad2.length === 0 ? 'PASS' : 'FAIL', `3 экрана × 5 ширин; худшее значение (самый светлый пиксель) ${worst}:1; ниже порога (4.5 текст по самому светлому пикселю; 3 крупный заголовок по 99-му перцентилю фона, худший одиночный пиксель заголовка ${Math.min(...pxRes.filter((x) => x[2] === 'h').map((x) => x[3]))}:1 — яркая лампа в кадре видео): ${bad2.length ? bad2.map((x) => `${x[0]} ${x[1]}px ${x[2]} ${x[3]}:1`).join(', ') : 'нет'}`);
} else add('9b Контраст на фото', 'NOT RUN', 'python/PIL недоступен: ' + (py.stderr || '').slice(0, 200));

/* ---------- 10. Photo slots ---------- */
await P.goto(PAGE); await scrollAll(P); await P.ev(`document.querySelector('.mem-strip').scrollIntoView({block:'center'}); document.querySelector('.mem-strip').scrollLeft = 99999`); await sleep(4000);
const ph = await P.ev(`({ imgs: [...document.querySelectorAll('main img')].map((i) => i.naturalWidth > 0), badImgs: [...document.querySelectorAll('main img')].filter((i) => !(i.complete && i.naturalWidth > 0)).map((i) => i.currentSrc || i.src), video: (() => { const v = document.querySelector('.mem-hero video'); return v ? { attrs: ['autoplay','muted','loop','playsInline'].every((a) => v[a]), poster: !!v.getAttribute('poster'), ready: v.readyState, src: v.querySelector('source').getAttribute('src') } : null; })() })`);
add('10 Фото и видео', ph.imgs.length === 19 && ph.imgs.every(Boolean) && ph.video && ph.video.attrs && ph.video.poster ? 'PASS' : 'FAIL', `img: ${ph.imgs.filter(Boolean).length}/${ph.imgs.length} загружены (нет: ${ph.badImgs.join(', ')}); видео ${JSON.stringify(ph.video)}. Все фото и видео — временные (мастеров в 04_ASSETS/masters/member/ нет).`);

const errs = [...new Set(P.errors)];
add('Консоль JS / сеть', errs.length === 0 ? 'PASS' : 'FAIL', errs.length ? errs.slice(0, 6).join(' | ') : `0 ошибок на ${widths.length} ширинах и в основных прогонах`);
results.sort((a, b) => parseFloat(a.check) - parseFloat(b.check) || a.check.localeCompare(b.check));
fs.writeFileSync(path.join(ROOT, '07_QA', 'member-qa.md'), `# Members (v0.3) — результаты проверок

Дата: ${new Date().toISOString().slice(0, 10)} · Инструмент: \`06_WEBSITE/tools/qa_member.mjs\` (Node + Edge headless через CDP)

| Проверка | Статус | Детали |
|---|---|---|
${results.map((r) => `| ${r.check} | ${r.status} | ${String(r.detail).replace(/\|/g, '/')} |`).join('\n')}

## Контраст: все пары (computed styles)
${pairs.map((p) => p.missing ? `- ${p.name}: элемент не найден` : `- ${p.name}: ${p.ratio}:1 (${p.onphoto ? 'на фото, см. 9b' : 'порог ' + p.need}, ${p.fs}px)`).join('\n')}
${pxRes ? '\n## Контраст на фото (самый светлый пиксель / 99-й перцентиль)\n' + pxRes.map((x) => `- ${x[0]} ${x[1]}px ${x[2]}: ${x[3]}:1 / ${x[4]}:1`).join('\n') : ''}

## Не проверено
Safari, Firefox, экранные читалки, Lighthouse. Проверялся только Edge (Chromium) headless.
`);
P.close(); proc.kill(); server.close();
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
process.exit(0);

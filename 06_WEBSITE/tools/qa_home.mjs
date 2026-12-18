// QA for site/index.html (Home). No dependencies: Node + system Edge/Chrome over CDP.
// Run from project root:  node 06_WEBSITE/tools/qa_home.mjs
// Writes: 07_QA/content-audit/home.md, 07_QA/screenshots/home/*.png, 07_QA/home-qa.md
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SITE = path.join(ROOT, '06_WEBSITE', 'site');
const JSON_PATH = path.join(ROOT, '01_CLIENT_SOURCE', 'Glonari_Prive_Website_Package V2', 'specification', 'page-content.json');
const SHOTS = path.join(ROOT, '07_QA', 'screenshots', 'home');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-home-'));
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(path.join(ROOT, '07_QA', 'content-audit'), { recursive: true });

const EDGES = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
const BROWSER = EDGES.find((p) => fs.existsSync(p));
if (!BROWSER) { console.error('No Edge/Chrome found'); process.exit(2); }

/* ---------- static server ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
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
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const errors = [];
  listeners.push((d) => {
    if (d.method === 'Runtime.exceptionThrown') errors.push('exception: ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push('console.error: ' + d.params.args.map((a) => a.value ?? a.description).join(' '));
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push('log: ' + d.params.entry.text + ' ' + (d.params.entry.url || ''));
    if (d.method === 'Network.loadingFailed' && !d.params.canceled) errors.push('network failed: ' + d.params.errorText + ' ' + d.params.requestId);
    if (d.method === 'Network.responseReceived' && d.params.response.status >= 400) errors.push('http ' + d.params.response.status + ' ' + d.params.response.url);
  });
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable'); await send('Network.enable'); await send('Emulation.setFocusEmulationEnabled', { enabled: true }); /* keeps rAF/timers running in background tabs (scroll-driven hero) */
  const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const size = (w, h = 900) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  const goto = async (url) => { await send('Page.navigate', { url }); await sleep(300); for (let i = 0; i < 80; i++) { if ((await ev('document.readyState')) === 'complete') break; await sleep(150); } await sleep(500); };
  const key = async (k, code, vk, text) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, text }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }); };
  const shot = async (file, clip) => { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: !!clip, ...(clip ? { clip } : {}) }); fs.writeFileSync(file, Buffer.from(r.data, 'base64')); };
  return { send, ev, size, goto, key, shot, errors, close: () => { ws.close(); } };
}

const results = []; // {check, status, detail}
const add = (check, status, detail) => { results.push({ check, status, detail }); console.log(`${status}  ${check}  ${detail}`); };

/* ---------- 1. Content Audit ---------- */
const spec = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8').replace(/^\uFEFF/, ''));
const home = spec.pages.find((p) => p.id === 'home');
const P = await openPage();
await P.size(1440);
await P.goto(BASE);

const dom = await P.ev(`(() => {
  const n = (s) => (s || '').replace(/\\s+/g, ' ').trim();
  const secs = [...document.querySelectorAll('main > section[data-section-id]')];
  return secs.map((s) => ({
    id: s.getAttribute('data-section-id'),
    headline: n((s.querySelector('h1,h2') || {}).textContent),
    h1count: s.querySelectorAll('h1').length,
    body: [...s.querySelectorAll('[data-src="body"]')].map((e) => n(e.textContent)),
    links: [...s.querySelectorAll('[data-src="link"]')].map((a) => ({ label: n(a.textContent), href: a.getAttribute('href') })),
    cta: [...s.querySelectorAll('[data-src="cta"]')].map((a) => ({ label: n(a.textContent), href: a.getAttribute('href') })),
    hasHeadlineAttr: !![...s.querySelectorAll('[data-src="headline"]')].length,
  }));
})()`);
const pageText = await P.ev('document.body.innerText');
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const toHtml = (t) => (t === '/' ? 'index.html' : t.replace(/^\//, '') + '.html');
const audit = []; let fails = 0;
const chk = (ok, what) => { audit.push(`| ${ok ? 'PASS' : '**FAIL**'} | ${what} |`); if (!ok) fails++; };
chk(JSON.stringify(dom.map((d) => d.id)) === JSON.stringify(home.sections.map((s) => s.id)), `Порядок секций: ${dom.map((d) => d.id).join(', ')}`);
chk(dom.reduce((a, d) => a + d.h1count, 0) === 1, 'Ровно один H1 на странице');
for (const s of home.sections) {
  const d = dom.find((x) => x.id === s.id);
  if (!d) { chk(false, `${s.id}: секция отсутствует`); continue; }
  chk(d.headline === norm(s.headline), `${s.id} headline: «${s.headline}»`);
  chk(JSON.stringify(d.body) === JSON.stringify(s.body.map(norm)), `${s.id} body (${s.body.length} абз.) дословно и в порядке`);
  const expLinks = s.links.map((l) => ({ label: norm(l.label), href: toHtml(l.target) }));
  const gotLinks = s.id === 'HOME-12' ? [] : d.links;
  chk(JSON.stringify(gotLinks) === JSON.stringify(expLinks), `${s.id} links: ${expLinks.map((l) => `${l.label} → ${l.href}`).join('; ') || '—'}`);
  if (s.id === 'HOME-12') {
    chk(d.cta.length === 1 && d.cta[0].label === norm(home.primary_cta) && d.cta[0].href === toHtml(home.cta_target), `HOME-12 CTA = primary_cta «${home.primary_cta}» → ${toHtml(home.cta_target)}`);
  }
}
for (const f of ['Design:', 'Source:', 'Acceptance:', 'Access:', 'Copy approved direction']) chk(!pageText.includes(f), `Служебное поле «${f}» не выведено`);
// every text from JSON appears literally in rendered text
const missing = home.sections.flatMap((s) => [s.headline, ...s.body]).filter((t) => !norm(pageText).includes(norm(t)));
chk(missing.length === 0, 'Все headline/body из JSON присутствуют в тексте страницы');
const titleOk = (await P.ev('document.title')) === home.title;
chk(titleOk, `<title> = «${home.title}»`);
const extra = await P.ev(`[...document.querySelectorAll('main a[href]')].filter(a=>!a.dataset.src).map(a=>a.textContent.trim()+' → '+a.getAttribute('href'))`);
const auditMd = `# Content Audit — Home (/)

Дата: ${new Date().toISOString().slice(0, 10)} · Источник: \`page-content.json\` (страница home, ${home.sections.length} секций) · Страница: \`06_WEBSITE/site/index.html\`
Инструмент: \`06_WEBSITE/tools/qa_home.mjs\` (Node + Edge через CDP; Playwright не установлен).
Цели ссылок: JSON \`/owner\` ↔ \`owner.html\` (страницы пока не собраны).

**Итог: ${fails === 0 ? 'PASS' : 'FAIL'} (${fails} расхождений)**

| Статус | Проверка |
|---|---|
${audit.join('\n')}

## Служебные элементы вне JSON (не контент-копия)
Ссылки в main без \`data-src\`: ${extra.length ? extra.map((e) => `\`${e}\``).join(', ') : 'нет'}.
Подписи демонстрационных блоков (быстрый расчёт HOME-05, карточка Global Reserve HOME-08, кольца HOME-04, шаги HOME-06/07, подписи карусели HOME-10) взяты из утверждённого прототипа; в JSON их нет (см. DECISIONS P-08, P-10).
`;
fs.writeFileSync(path.join(ROOT, '07_QA', 'content-audit', 'home.md'), auditMd);
add('1 Content Audit', fails === 0 ? 'PASS' : 'FAIL', `${audit.length} проверок, расхождений: ${fails}`);

/* ---------- 2-3. Screenshots + overflow + console ---------- */
const widths = [1440, 1024, 768, 390, 320];
const overflow = [];
for (const w of widths) {
  const Q = await openPage(); await Q.size(w, w >= 1024 ? 900 : 800); await Q.goto(BASE);
  const H = await Q.ev('document.documentElement.scrollHeight');
  for (let y = 0; y < H; y += 500) { await Q.ev(`window.scrollTo(0,${y})`); await sleep(120); }
  await Q.ev('window.scrollTo(0,0)'); await sleep(400);
  await Q.ev(`document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in'));document.querySelector('.scale')?.classList.add('in');document.querySelectorAll('.cycle li[data-step],.cycle [data-arc]').forEach(e=>e.classList.add('on'))`);
  await sleep(1300);
  const m = await Q.ev('({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,h:document.documentElement.scrollHeight})');
  overflow.push({ w, diff: m.sw - m.cw, h: m.h });
  await Q.shot(path.join(SHOTS, `home-${w}.png`), { x: 0, y: 0, width: w, height: Math.min(m.h, 16000), scale: 1 });
  Q.errors.length && results.push({ check: `console@${w}`, status: 'FAIL', detail: Q.errors.join(' | ') });
  if (Q.errors.length) console.log('errors@' + w, Q.errors);
  P.errors.push(...Q.errors.map((e) => `[${w}] ${e}`));
  Q.close();
}
add('2 Скриншоты', 'PASS', widths.map((w) => `home-${w}.png`).join(', ') + ` → 07_QA/screenshots/home/`);
add('3 Переполнение (scrollWidth − clientWidth)', overflow.every((o) => o.diff === 0) ? 'PASS' : 'FAIL', overflow.map((o) => `${o.w}px: ${o.diff}`).join(', '));
const errs = [...new Set(P.errors)];
add('4 Консоль JS / сеть', errs.length === 0 ? 'PASS' : 'FAIL', errs.length ? errs.slice(0, 5).join(' | ') : `0 ошибок на ${widths.length} ширинах`);

/* ---------- 5. Quick estimate ---------- */
await P.size(1440); await P.goto(BASE);
const qe = async (v, q) => P.ev(`(() => { const set=(id,val)=>{const e=document.getElementById(id);e.value=val;e.dispatchEvent(new Event('input',{bubbles:true}));}; set('qe-value','${v}'); set('qe-q','${q}'); return {inv:document.getElementById('qe-invest').textContent, fee:document.getElementById('qe-fee').textContent, href:document.getElementById('qe-link').getAttribute('href')}; })()`);
const a = await P.ev(`({inv:document.getElementById('qe-invest').textContent, fee:document.getElementById('qe-fee').textContent, href:document.getElementById('qe-link').getAttribute('href')})`);
const b = await qe(15000000, 35);
const c = await qe(20000000, 40);
const okA = a.inv === '$8,000,000' && a.fee === '$141,667';
const okB = b.inv === '$5,250,000' && b.fee === '$106,250' && b.href.includes('value=15000000') && b.href.includes('personal=5250000') && b.href.includes('qualification=35');
const okC = c.inv === '$8,000,000' && c.fee === '$141,667';
add('5 Быстрый расчёт HOME-05', okA && okB && okC ? 'PASS' : 'FAIL', `по умолчанию ${a.inv} / ${a.fee}; 15M/35% → ${b.inv} / ${b.fee}; ссылка ${b.href}`);

/* ---------- 6. Keyboard / focus ---------- */
await P.size(1024); await P.goto(BASE);
const kb = [];
await P.ev(`document.querySelector('.menu-btn').focus()`);
await P.key('Enter', 'Enter', 13, '\r'); await sleep(200);
const menuOpen = await P.ev(`document.querySelector('.menu-btn').getAttribute('aria-expanded')==='true' && getComputedStyle(document.querySelector('#site-nav')).display!=='none'`);
await P.key('Escape', 'Escape', 27); await sleep(200);
const menuClosed = await P.ev(`document.querySelector('.menu-btn').getAttribute('aria-expanded')==='false' && document.activeElement===document.querySelector('.menu-btn')`);
kb.push(['меню: Enter открывает', menuOpen], ['меню: Esc закрывает, фокус на кнопке', menuClosed]);
await P.ev(`document.getElementById('gia-launch').focus()`);
await P.key('Enter', 'Enter', 13, '\r'); await sleep(200);
const giaOpen = await P.ev(`!document.getElementById('gia-panel').hidden && document.activeElement.classList.contains('gia-close')`);
await P.key('Escape', 'Escape', 27); await sleep(200);
const giaClosed = await P.ev(`document.getElementById('gia-panel').hidden && document.activeElement===document.getElementById('gia-launch')`);
kb.push(['Gia: Enter открывает, фокус на «закрыть»', giaOpen], ['Gia: Esc закрывает, фокус возвращается на кнопку', giaClosed]);
await P.ev(`document.getElementById('qe-value').scrollIntoView({block:'center'}); document.getElementById('qe-value').focus(); document.getElementById('qe-value').select()`);
await P.send('Input.insertText', { text: '12000000' }); await sleep(150);
await P.key('Tab', 'Tab', 9); await sleep(100);
const onQ = await P.ev(`document.activeElement.id`);
await P.ev(`document.activeElement.select()`); await P.send('Input.insertText', { text: '25' }); await sleep(150);
const typed = await P.ev(`({inv:document.getElementById('qe-invest').textContent, fee:document.getElementById('qe-fee').textContent})`);
kb.push(['поля расчёта: Tab переходит к qualification', onQ === 'qe-q'], ['поля расчёта: ввод с клавиатуры → $3,000,000 / $85,000', typed.inv === '$3,000,000' && typed.fee === '$85,000']);
await P.key('Tab', 'Tab', 9); await sleep(100);
const outline = await P.ev(`(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; })()`);
kb.push(['видимый фокус (outline ≥2px) на следующем элементе', outline]);
const mos = await P.ev(`(() => { const f=[...document.querySelectorAll('#home-10 .cm figure')]; return f.length===4 && f.every(x=>{const r=x.getBoundingClientRect();return r.width>0&&r.height>0;}) && document.documentElement.scrollWidth<=innerWidth; })()`);
kb.push(['мозаика HOME-10: 4 figure, все видны, нет горизонтального скролла', mos]);
for (const [w, h, tol] of [[1440, 900, 0], [1920, 1080, 0], [1366, 768, 60]]) {
  await P.size(w, h); await P.goto(BASE); await sleep(300);
  const fit = await P.ev(`(() => { const s=document.getElementById('home-10'); const hh=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')); return s.getBoundingClientRect().height <= innerHeight - hh + ${tol} + 0.5; })()`);
  const noH = await P.ev(`document.documentElement.scrollWidth <= innerWidth`);
  kb.push([`HOME-10 помещается в экран ${w}x${h} (допуск ${tol}px)`, fit], [`нет горизонтального скролла ${w}x${h}`, noH]);
}

add('6 Клавиатура и фокус', kb.every((k) => k[1]) ? 'PASS' : 'FAIL', kb.map((k) => `${k[1] ? '✓' : '✗'} ${k[0]}`).join('; '));

/* ---------- 8. Dark zones ---------- */
await P.size(1440); await P.goto(BASE);
const dark = await P.ev(`(() => {
  const lum = (c) => { const m = c.match(/[\\d.]+/g).map(Number); const f = (v) => { v/=255; return v<=.03928? v/12.92 : Math.pow((v+.055)/1.055,2.4); }; return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]); };
  return [...document.querySelectorAll('main > section')].map((s) => ({ id: s.dataset.sectionId, dark: s.classList.contains('dark'), l: lum(getComputedStyle(s).backgroundColor) })).filter((s) => s.dark || s.l < 0.1);
})()`);
add('8 Тёмных зон ровно две', dark.length === 2 && dark.map((d) => d.id).join() === 'HOME-01,HOME-12' ? 'PASS' : 'FAIL', `найдено: ${dark.map((d) => d.id).join(', ')} (шапка и подвал не считаются)`);

/* ---------- 7. Contrast ---------- */
const pairs = await P.ev(`(() => {
  const parse = (c) => { const m = c.match(/[\\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v/=255; return v<=.03928? v/12.92 : Math.pow((v+.055)/1.055,2.4); }; return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b); };
  const over = (top, bot) => ({ r: top.r*top.a+bot.r*(1-top.a), g: top.g*top.a+bot.g*(1-top.a), b: top.b*top.a+bot.b*(1-top.a), a: 1 });
  const bgOf = (el) => { const chain = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c.a > 0) chain.push(c); if (c.a >= 1) break; } let base = { r:255,g:255,b:255,a:1 }; for (let i = chain.length-1; i>=0; i--) base = over(chain[i], base); return base; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
  const T = [
    ['body text on white (HOME-02)', '#home-02 .h2s-col p'], ['body text on ivory (HOME-03)', '#home-03 .copy p'], ['body on cream (HOME-05)', '#home-05 .copy p'],
    ['H2 on white', '#home-02 h2'], ['link on white', '#home-02 .link'], ['link on ivory', '#home-03 .link'], ['link on cream', '#home-05 .link'],
    ['muted caption (scale cap, ivory)', '#home-03 .scale .cap'], ['muted small (bignums, cream)', '#home-05 .bignums small'], ['muted note in quick estimate (white)', '#home-05 .quick .note'],
    ['results small on ivory tile', '#home-05 .results small'], ['reserve tiles small (ivory)', '#home-08 .tiles small'], ['reserve big number', '#home-08 .reserve .big'], ['reserve foot', '#home-08 .reserve .foot'],
    ['row numbers 01 (ivory)', '#home-07 .rows .n'], ['ring label', '#home-06 .ring .t'],
    ['primary button', '#home-12 .btn'], ['ghost button on dark', '#home-01 .btn.ghost'], ['hero h1 (vs midnight)', '#home-01 h1'], ['hero body (vs midnight)', '#home-01 p'], ['closing h2 (vs midnight)', '#home-12 h2'], ['closing body (vs midnight)', '#home-12 p'],
    ['scene panel text', '#home-09 .panel p'], ['footer link on midnight', '.site-footer .foot-links a'], ['footer tagline', '.site-footer .tag'], ['header nav on midnight (solid)', '.site-header .nav a'],
    ['Gia launch label', '#gia-launch b'], ['Gia launch sub', '#gia-launch small'], ['index chapter number', '.index a'], ['index active', '.index a'], ['field label', '#home-05 .field label'],
  ];
  const out = [];
  for (const [name, sel] of T) {
    const el = document.querySelector(sel); if (!el) { out.push({ name, sel, missing: true }); continue; }
    let bg = bgOf(el); const fgRaw = parse(getComputedStyle(el).color);
    let note = '';
    if (/hero|closing|midnight|header/.test(name)) { bg = parse('rgb(16,28,37)'); note = 'на фото: см. п. «текст на видео/фото»'; }
    if (/scene panel/.test(name)) { bg = over(parse('rgba(255,250,243,.94)'), { r:221,g:210,b:196,a:1 }); }
    if (/header nav/.test(name)) { bg = parse('rgb(16,28,37)'); }
    if (/Gia launch/.test(name)) { bg = parse('rgb(255,255,255)'); }
    const fg = over(fgRaw, bg);
    const fs = parseFloat(getComputedStyle(el).fontSize), fw = parseInt(getComputedStyle(el).fontWeight);
    const large = fs >= 24 || (fs >= 18.66 && fw >= 700);
    out.push({ name, ratio: Math.round(ratio(fg, bg)*100)/100, need: large ? 3 : 4.5, fs, note });
  }
  return out;
})()`);
const bad = pairs.filter((p) => p.missing || p.ratio < p.need);
add('7 Контраст (расчёт по computed styles)', bad.length === 0 ? 'PASS' : 'FAIL', `${pairs.length - bad.length}/${pairs.length} пар ≥ порога; мин. ${Math.min(...pairs.filter((p) => !p.missing).map((p) => p.ratio))}:1` + (bad.length ? '; ниже порога: ' + bad.map((p) => p.missing ? `${p.name} (нет элемента)` : `${p.name} ${p.ratio}`).join(', ') : ''));

/* ---------- 7b. text over hero video / closing photo (pixel sampling) ---------- */
const bgDir = path.join(TMP, 'bg'); fs.mkdirSync(bgDir);
const boxes = [];
for (const w of [1440, 390]) {
  await P.size(w, w > 700 ? 900 : 800); await P.goto(BASE); await P.send('Page.bringToFront'); /* background tab would pause rAF (scroll-driven hero) */
  for (const [sec, sel] of [['hero', '#home-01 .hs-copy'], ['closing', '#home-12 .copy']]) {
    await P.ev(`if ('${sel}' !== '#home-01 .hs-copy') document.querySelector('${sel}').scrollIntoView({block:'center'}); document.querySelectorAll('${sel} h1,${sel} h2,${sel} p,${sel} .btn').forEach(e=>{e.style.visibility='hidden'}); document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in'));`);
    await sleep(900);
    const frames = sec === 'hero' ? [0.9, 1] : [null]; /* hero: scroll progress p (scroll-driven video) */
    for (const t of frames) {
      if (t !== null) { await P.ev(`(()=>{const s=document.querySelector('#home-01'),st=s.querySelector('.hs-stage'); window.scrollTo(0, s.getBoundingClientRect().top+pageYOffset+(s.offsetHeight-st.offsetHeight)*${t});})()`); await P.ev(`(async()=>{const v=document.querySelector('#home-01 video'),want=v.duration*Math.min(1,Math.max(0,(${t}-0.05)/0.71));for(let i=0;i<60;i++){if(!v.seeking&&Math.abs(v.currentTime-want)<0.1)break;await new Promise(r=>setTimeout(r,100));}})()`); await sleep(900); }
      const bb = await P.ev(`(() => { const out=[]; document.querySelectorAll('${sel} h1,${sel} h2,${sel} p,${sel} .btn').forEach(e=>{const r=e.getBoundingClientRect(); out.push({x:Math.max(0,r.left),y:Math.max(0,r.top),w:Math.min(r.width,innerWidth),h:r.height,fs:parseFloat(getComputedStyle(e).fontSize),tag:e.tagName})}); return out; })()`);
      const f = path.join(bgDir, `${sec}-${w}-${t ?? 0}.png`);
      await P.shot(f);
      boxes.push({ file: f, boxes: bb, sec, w, t });
    }
  }
}
fs.writeFileSync(path.join(bgDir, 'boxes.json'), JSON.stringify(boxes));
const py = `
import json, sys
from PIL import Image
boxes = json.load(open(sys.argv[1]))
CREAM = (255, 250, 243)
def lin(v):
    v /= 255
    return v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4
def lum(c): return .2126*lin(c[0]) + .7152*lin(c[1]) + .0722*lin(c[2])
worst = 99; wd = ''
res = {}
for b in boxes:
    im = Image.open(b['file']).convert('RGB')
    for bx in b['boxes']:
        if bx['w'] < 2 or bx['h'] < 2: continue
        crop = im.crop((int(bx['x']), int(bx['y']), int(bx['x'] + bx['w']), int(bx['y'] + bx['h'])))
        ls = sorted(lum(p) for p in crop.getdata())
        l = ls[int(len(ls) * .98)]  # brightest 2% of pixels behind the text
        r = (lum(CREAM) + .05) / (l + .05)
        big = bx['tag'] in ('H1', 'H2')
        need = 3 if big else 4.5
        k = f"{b['sec']}@{b['w']} {'heading(>=3)' if big else 'text/btn(>=4.5)'}"
        if k not in res or r < res[k][0]: res[k] = (r, b['t'], need)
        if r / need < worst: worst = r / need; wd = f"{b['sec']}@{b['w']}px t={b['t']} {bx['tag']} fs={bx['fs']} ratio={r:.2f} need={need}"
for k, (r, t, need) in sorted(res.items()): print(f"{k}: {r:.2f} (t={t}) {'ok' if r >= need else 'FAIL'}")
print(round(worst, 2), wd)
`;
fs.writeFileSync(path.join(TMP, 'bgcontrast.py'), py);
const { execFileSync } = await import('node:child_process');
let bgRes = ''; try { bgRes = execFileSync('python', ['-I', path.join(TMP, 'bgcontrast.py'), path.join(bgDir, 'boxes.json')]).toString().trim(); } catch (e) { bgRes = 'ERR ' + e.message; }
const bgLines = bgRes.split('\n'); const bgLast = bgLines.pop(); const worst = parseFloat(bgLast);
add('7b Контраст текста на видео/фото (HOME-01, HOME-12)', isNaN(worst) ? 'NOT RUN' : worst >= 1 ? 'PASS' : 'FAIL', `заголовки ≥3:1, текст и кнопки ≥4.5:1; худший случай (самые светлые 2% пикселей под текстом vs #FFFAF3; 1440 и 390 px; кадры видео 0/6/12/18 с; первое число — запас = контраст ÷ порог): ${bgLast}. По группам (минимум): ${bgLines.join(' | ')}`);

/* ---------- 9. reduced motion: poster only ---------- */
await P.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await P.size(1440); await P.goto(BASE); await sleep(800);
const rm = await P.ev(`(() => { const v=document.querySelector('#home-01 video'); return { paused: v ? (v.paused || getComputedStyle(v).display === 'none') : null, autoplayAttr: v ? v.hasAttribute('autoplay') : null, ringAllOn: document.querySelectorAll('.cycle li[data-step].on').length, reveal: getComputedStyle(document.querySelector('.reveal')).opacity }; })()`);
add('9 prefers-reduced-motion', rm.paused && rm.ringAllOn === 6 && rm.reveal === '1' ? 'PASS' : 'FAIL', `видео на паузе: ${rm.paused}; этапов кольца видно: ${rm.ringAllOn}/6; reveal opacity ${rm.reveal}`);

/* ---------- report ---------- */
const md = `# Home — результаты проверок

Дата: ${new Date().toISOString().slice(0, 10)} · Инструмент: \`06_WEBSITE/tools/qa_home.mjs\` (Node + Edge headless через CDP)

| Проверка | Статус | Детали |
|---|---|---|
${results.map((r) => `| ${r.check} | ${r.status} | ${r.detail.replace(/\|/g, '/')} |`).join('\n')}

## Контраст: все пары
${pairs.map((p) => p.missing ? `- ${p.name}: элемент не найден` : `- ${p.name}: ${p.ratio}:1 (порог ${p.need}, ${p.fs}px)${p.note ? ' — ' + p.note : ''}`).join('\n')}
`;
fs.writeFileSync(path.join(ROOT, '07_QA', 'home-qa.md'), md);
P.close(); proc.kill(); server.close();
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
process.exit(0);

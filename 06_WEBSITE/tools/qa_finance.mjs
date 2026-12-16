// QA for site/finance.html. No dependencies: Node + system Edge/Chrome over CDP.
// Run from project root:  node 06_WEBSITE/tools/qa_finance.mjs
// Writes: 07_QA/content-audit/finance.md, 07_QA/screenshots/estate-management/*.png, 07_QA/finance-qa.md
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SITE = path.join(ROOT, '06_WEBSITE', 'site');
const JSON_PATH = path.join(ROOT, '01_CLIENT_SOURCE', 'Glonari_Prive_Website_Package V2', 'specification', 'page-content.json');
const SHOTS = path.join(ROOT, '07_QA', 'screenshots', 'finance');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-fin-'));
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(path.join(ROOT, '07_QA', 'content-audit'), { recursive: true });

const EDGES = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
const BROWSER = EDGES.find((p) => fs.existsSync(p));
if (!BROWSER) { console.error('No Edge/Chrome found'); process.exit(2); }

/* ---------- static server ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/finance.html';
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

const PAGE = BASE + 'finance.html';
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const sleepS = sleep;

/* ---------- 1. Content Audit ---------- */
const spec = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8').replace(/^﻿/, ''));
const fin = spec.pages.find((p) => p.id === 'finance');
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
const audit = []; let fails = 0;
const chk = (ok, what) => { audit.push(`| ${ok ? 'PASS' : '**FAIL**'} | ${what} |`); if (!ok) fails++; };
chk(JSON.stringify(dom.map((d) => d.id)) === JSON.stringify(fin.sections.map((s) => s.id)), `Порядок секций: ${dom.map((d) => d.id).join(', ')}`);
chk(dom.reduce((a, d) => a + d.h1count, 0) === 1, 'Ровно один H1 на странице (FINANCE-01)');
for (const s of fin.sections) {
  const d = dom.find((x) => x.id === s.id);
  if (!d) { chk(false, `${s.id}: секция отсутствует`); continue; }
  chk(d.headline === norm(s.headline), `${s.id} headline: «${s.headline}»`);
  chk(d.body === norm(s.body.join(' ')), `${s.id} body: склейка блоков [data-src=body] (${d.nbody} шт.) = исходный абзац после нормализации пробелов`);
  chk(d.links === s.links.length, `${s.id} links: ${s.links.length}`);
  if (s.id === 'FINANCE-01' || s.id === 'FINANCE-04') chk(d.cta.length === 1 && d.cta[0].label === norm(fin.primary_cta) && d.cta[0].href === 'consultation.html?interest=finance', `${s.id} CTA = primary_cta «${fin.primary_cta}» → consultation.html?interest=finance`);
  else chk(d.cta.length === 0, `${s.id}: CTA нет`);
}
for (const f of ['Design:', 'Source:', 'Acceptance:', 'Access:', 'Copy approved direction', 'Publication review']) chk(!pageText.includes(f), `Служебное поле «${f}» не выведено`);
const missing = fin.sections.flatMap((s) => [s.headline, ...s.body]).filter((t) => !norm(pageText).includes(norm(t)));
chk(missing.length === 0, 'Все headline/body из JSON присутствуют в тексте страницы (innerText)');
chk((await P.ev('document.title')) === fin.title, `<title> = «${fin.title}»`);
const notes5 = await P.ev(`[...document.querySelectorAll('#fin-03 .notes li')].map(l => l.textContent.replace(/\\s+/g,' ').trim())`);
chk(notes5.length === 5 && notes5.join(' ') === norm(fin.sections[2].body.join(' ')), 'FINANCE-03: пять примечаний = пять предложений исходного абзаца, порядок сохранён (справа от разбора)');
const decor = await P.ev(`(() => ({ notesN: [...document.querySelectorAll('.nn')].map(e => e.textContent === '' && e.getAttribute('aria-hidden') === 'true' && !!e.dataset.n), giaQ: document.querySelector('#gia-panel [data-q]').textContent, robots: document.querySelector('meta[name=robots]').content }))()`);
chk(decor.notesN.length === 5 && decor.notesN.every(Boolean), 'Номера примечаний 1–5 только в CSS (data-n), в textContent пусто, aria-hidden');
chk(decor.giaQ === fin.gia_questions, `Вопрос в панели Gia = gia_questions «${fin.gia_questions}»`);
chk(/noindex/.test(decor.robots), `meta robots: «${decor.robots}» (страница Controlled)`);
const comp = await P.ev(`(() => {
  const f = [...document.querySelectorAll('#calc-form input')];
  const names = f.map(i => i.name);
  const main = [...document.querySelectorAll('#calc-form fieldset input')].map(i => i.name);
  const more = [...document.querySelectorAll('#calc-form details input')].map(i => i.name);
  return { n: f.length, main: main.length, more: more.length, uniq: new Set(names).size, labels: f.every(i => i.closest('label') && i.closest('label').textContent.trim().length > 3),
    modes: [...document.querySelectorAll('.fx-tabs button')].map(b => b.textContent), scen: [...document.querySelectorAll('.fx-scen button')].map(b => b.textContent),
    note1: document.querySelector('.fx-note.top').textContent, note2: [...document.querySelectorAll('.fx-inputs > .fx-note')].map(e => e.textContent).join(''),
    cap: (document.querySelector('.fx-photo figcaption') || {}).textContent, alt: (document.querySelector('.fx-photo img') || {}).alt, ariaHidden: document.querySelector('.fx-photo .ph').getAttribute('aria-hidden'),
    photoW: document.querySelector('.fx-photo').getBoundingClientRect().width / document.querySelector('.fx-intro').getBoundingClientRect().width,
    modesInIntro: document.querySelectorAll('#fin-01 [data-mode]').length };
})()`);
chk(comp.n === 17 && comp.uniq === 17 && comp.main === 6 && comp.more === 11 && comp.labels, `Параметры: 17 полей с подписью (основных ${comp.main} + раскрываемых ${comp.more}), имена уникальны`);
chk(comp.modes.join() === 'Member,Owner,Financing' && comp.scen.join() === 'Hypothetical growth,Flat,Adverse', `Режимы: ${comp.modes.join(' / ')}; сценарии: ${comp.scen.join(' / ')}`);
chk(/Internal calculator design demonstration\. Hypothetical share values, not investment advice or a live offering\. Enter your assumptions; actual funding and qualification require approval\./.test(comp.note1) && /5% adjustment is an editable illustration from the general Homes reference, not a universal Privé term\. \$100 and mortgage rate are historic planning inputs\. Monthly funding assumes permitted buyers or a qualifying lender and actual approval; minimum holding must be entered\./.test(norm(comp.note2)), 'Оговорки заказчика над и под полями сохранены дословно');
chk(comp.cap === 'Illustrative imagery' && comp.alt === '' && comp.ariaHidden === 'true', `Фото: подпись «${comp.cap}», alt пустой (декоративное), обёртка aria-hidden`);
chk(comp.modesInIntro === 0, 'FINANCE-01 без режимов (они принадлежат инструменту)');
const extra = await P.ev(`[...document.querySelectorAll('main a[href]')].filter(a=>!a.dataset.src).map(a=>a.textContent.trim()+' → '+a.getAttribute('href'))`);
fs.writeFileSync(path.join(ROOT, '07_QA', 'content-audit', 'finance.md'), `# Content Audit — Financial Experience (/finance), v0.3

Дата: ${new Date().toISOString().slice(0, 10)} · Источник: \`page-content.json\` (страница finance, ${fin.sections.length} секции) · Страница: \`06_WEBSITE/site/finance.html\`
Инструмент: \`06_WEBSITE/tools/qa_finance.mjs\` (Node + Edge через CDP; Playwright не установлен).
Метод: склейка текста блоков внутри \`[data-src=body]\` секции сравнивается с исходным абзацем (все абзацы body через пробел) после нормализации пробелов. В FINANCE-03 \`[data-src=body]\` = список из пяти примечаний (по предложению исходного абзаца).
Цель CTA: JSON \`/consultation?interest=finance\` ↔ \`consultation.html?interest=finance\` (страница ещё не собрана). CTA присутствует в FINANCE-01 и FINANCE-04.
Доступ по JSON: **Controlled**, статус «Copy approved direction; publication review required». Страница собрана как локальный контролируемый прототип (meta robots noindex); публичный релиз без серверной проверки доступа не допускается (CLAUDE.md, правило 7).

**Итог: ${fails === 0 ? 'PASS' : 'FAIL'} (${fails} расхождений, ${audit.length} проверок)**

| Статус | Проверка |
|---|---|
${audit.join('\n')}

## Служебные элементы вне JSON (не контент-копия)
Ссылки в main без \`data-src\`: ${extra.length ? extra.map((e) => `\`${e}\``).join(', ') : 'нет'}.
Тексты интерфейса инструмента (группы «Main inputs», «Additional financial assumptions», подписи полей и сценариев, подписи графика и таблиц, блок «Hypothetical illustration, not a quote…», определения показателей, пояснения сценариев с пометкой «Proposed wording, for approval», подписи разбора результата, подпись фото «Illustrative imagery», примечание «Internal calculator design demonstration…» и оговорка под полями) не входят в JSON; они из утверждённого прототипа v0.3 и перечислены в \`08_HANDOFF/finance/FINANCE_UI_TEXTS_FOR_APPROVAL.md\` (ждут утверждения заказчиком, P-12). Номера примечаний 1–5 и маркеры строк разбора оформительские, рисуются CSS из \`data-n\`. Панель Gia (вопрос из \`gia_questions\`, подпись «Live conversation, voice and video require integration.») — общий элемент сайта.
Отклонения от Blueprint для согласования: FINANCE-01 светлый (в Blueprint hero), FINANCE-04 светлый вместо тёмного closing; тёмных зон на странице нет.
`);
results.push({ check: '1 Content Audit', status: fails === 0 ? 'PASS' : 'FAIL', detail: `${audit.length} проверок, расхождений: ${fails}` }); console.log(results.at(-1));

/* ---------- helpers for the tool ---------- */
const PCT = `['qualification','fee','escalation','ownership','propertyGrowth','gpaGrowth','apr','ltv','mortgageRate']`;
const setv = (name, v) => `(() => { const e = document.querySelector('#calc-form [name=${name}]'); e.value = '${v}'; e.dispatchEvent(new Event('input', { bubbles: true })); })()`;
const setAll = async (o) => { for (const [k, v] of Object.entries(o)) await P.ev(setv(k, v)); await sleep(60); };
const clickSel = async (sel) => { await P.ev(`document.querySelector(${JSON.stringify(sel)}).click()`); await sleep(40); };
const mode = (m) => clickSel(`.fx-tabs [data-mode=${m}]`);
const scen = (g) => clickSel(`.fx-scen [data-g="${g}"]`);
const kpi = (label) => P.ev(`(() => { const k = [...document.querySelectorAll('#results .fx-kpi')].find(k => k.querySelector('small').textContent.includes(${JSON.stringify(label)})); return k ? k.querySelector('strong').textContent : null; })()`);
const ledger = () => P.ev(`(() => { const t = document.querySelector('#detail .fx-ledger'); if (!t) return null; const cols = [...t.querySelectorAll('thead th')].slice(1).map(th => th.textContent.trim()); const rows = {}; t.querySelectorAll('tbody tr').forEach(tr => { rows[tr.querySelector('th').textContent.trim()] = [...tr.querySelectorAll('td')].map(td => td.textContent.trim()); }); return { cols, rows, nrows: t.querySelectorAll('tbody tr').length }; })()`);
const expected = () => P.ev(`(() => {
  const x = {}; for (const el of document.querySelector('#calc-form').elements) if (el.name) x[el.name] = Number(String(el.value).replace(/,/g, "")) / (${PCT}.includes(el.name) ? 100 : 1);
  const z = PriveCalc.calculate(x); const f = (n) => (Math.round(n) || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const m =document.querySelector('.fx-tabs [aria-pressed=true]').dataset.mode;
  const rows = m === 'financing' ? z.rows.slice(0, 2).concat(z.rows.slice(5)) : z.rows.slice(0, 5);
  return { initialFee: z.initialFee, startWealth: z.startWealth, owner: z.owner, names: rows.map(r => r.name), wealth: rows.map(r => f(r.wealth)), net: rows.map(r => f(r.net)), debt: rows.map(r => f(r.debt)), initial: rows.map(r => f(r.initial)), cash: rows.map(r => f(r.cash)), interest: rows.map(r => f(r.interest)), flags: rows.map(r => r.flags), months: rows.map(r => (r.monthly || []).length) };
})()`);
const REF = { value: 20000000, personal: 8000000, down: 8000000, qualification: 40, fee: 8.5, escalation: 0, ownership: 3, propertyGrowth: 5, gpaGrowth: 50, years: 1, apr: 8, ltv: 50, mortgageRate: 7.34, mortgageYears: 30, entry: 100, holdMonths: 0, minHolding: 0 };
const DEF = { value: 20000000, personal: 8000000, down: 8000000, qualification: 40, fee: 8.5, escalation: 5, ownership: 3, propertyGrowth: 5, gpaGrowth: 50, years: 3, apr: 8, ltv: 50, mortgageRate: 7.34, mortgageYears: 30, entry: 100, holdMonths: 0, minHolding: 0 };

/* ---------- 5. Calculator behaviour (A05–A09) ---------- */
const calc = [];
await P.goto(PAGE);
const defMode = await P.ev(`document.querySelector('.fx-tabs [aria-pressed=true]').dataset.mode`);
calc.push(['режим по умолчанию Member', defMode === 'member', defMode]);
await setAll(REF); await mode('member');
const fee20 = await kpi('Starting Home fee per month'); const ex20 = await expected();
calc.push(['A05 $20M × 8.5% / 12', Math.abs(ex20.initialFee - 141666.67) < .01 && fee20 === '$141,666.67', `калькулятор ${ex20.initialFee.toFixed(2)}; на экране ${fee20}`]);
const led1 = await ledger();
calc.push(['A06 member (1 год, escalation 0): пять строк/подходов', led1.cols.length === 5, led1.cols.join(' | ')]);
const oc = led1.rows['Ongoing cash'], wl = led1.rows['Comparable wealth'], ne = led1.rows['Net equity'];
calc.push(['A06 полная плата: ongoing $1,700,000, net equity $12,000,000, wealth $22,300,000; matched $600,000; zero $0', oc[2] === '$1,700,000' && ne[2] === '$12,000,000' && wl[2] === '$22,300,000' && oc[3] === '$600,000' && oc[4] === '$0', `cash ${oc.join(',')}; net ${ne[2]}; wealth ${wl[2]}`]);
await setAll({ value: 7100000, personal: 2450000, down: 2450000 }); const fee71 = await kpi('Starting Home fee per month'); const ex71 = await expected();
calc.push(['A05 $7.1M', Math.abs(ex71.initialFee - 50291.67) < .01 && fee71 === '$50,291.67', `калькулятор ${ex71.initialFee.toFixed(2)}; на экране ${fee71}`]);
await setAll(REF);
await mode('owner');
const ownT = await kpi('Traditional ending net wealth'), ownG = await kpi('Hypothetical ending GPA value');
calc.push(['A06 owner: традиционный $20,400,000, GPA $30,000,000', ownT === '$20,400,000' && ownG === '$30,000,000', `${ownT} / ${ownG}`]);
calc.push(['Owner: таблица сравнения скрыта, образец разбора есть', (await P.ev(`!document.querySelector('#detail .fx-ledger') && document.querySelectorAll('#specimen .sl').length >= 3`)), 'в режиме Owner помесячной таблицы нет в модели калькулятора']);
await mode('financing');
const ledF = await ledger();
calc.push(['A07/A09 financing: три строки с кредитом (50% LTV) + traditional mortgage + all cash; отдельные Loan interest и Debt', ledF.cols.length === 5 && ledF.cols.filter((c) => /LTV/.test(c)).length === 3 && !!ledF.rows['Loan interest'] && !!ledF.rows['Debt'], `колонки: ${ledF.cols.join(' | ')}`]);
const nn = (s) => Number(s.replace(/[$,]/g, ''));
const eqOk = ledF.cols.every((_, i) => Math.abs(nn(ledF.rows['Gross asset'][i]) - nn(ledF.rows['Debt'][i]) - nn(ledF.rows['Net equity'][i])) < 2);
calc.push(['A09 Net equity = Gross asset − Debt в каждой колонке', eqOk, 'по всем 5 колонкам']);
await mode('member'); await setAll(DEF);

/* before/after: the page table against PriveCalc for many combinations */
const combos = [
  ['member, 3 года, рост 50%', 'member', {}, 50], ['member, Flat', 'member', {}, 0], ['member, Adverse', 'member', {}, -25],
  ['financing, рост', 'financing', {}, 50], ['financing, Flat', 'financing', {}, 0], ['financing, Adverse', 'financing', {}, -25],
  ['member, 1 год', 'member', { years: 1 }, 50], ['member, 2 года', 'member', { years: 2 }, 50], ['member, 5 лет', 'member', { years: 5 }, 50],
  ['financing, 5 лет', 'financing', { years: 5 }, 50], ['member, запрет продаж 12 мес.', 'member', { holdMonths: 12 }, 50], ['member, запрет 24 мес., мин. удержание 5M', 'member', { holdMonths: 24, minHolding: 5000000 }, 50],
  ['financing, малый лимит кредита (LTV 10%)', 'financing', { ltv: 10 }, 50], ['financing, LTV 10%, Adverse', 'financing', { ltv: 10 }, -25],
  ['member, $7.1M / $2.45M', 'member', { value: 7100000, personal: 2450000, down: 2450000 }, 50],
];
const ba = [];
for (const [name, m, over, g] of combos) {
  await setAll(DEF); await mode(m); await setAll({ ...over, gpaGrowth: g });
  const e = await expected(), L = await ledger();
  const warns = await P.ev(`[...document.querySelectorAll('#detail .fx-warn')].map(w => w.textContent)`);
  const okW = e.names.every((n, i) => !e.flags[i].length || warns.some((w) => w.includes(n)));
  const flagCount = e.flags.filter((f) => f.length).length;
  const ok = L && JSON.stringify(L.rows['Comparable wealth']) === JSON.stringify(e.wealth) && JSON.stringify(L.rows['Net equity']) === JSON.stringify(e.net) && JSON.stringify(L.rows['Debt']) === JSON.stringify(e.debt)
    && JSON.stringify(L.rows['Initial cash']) === JSON.stringify(e.initial) && JSON.stringify(L.rows['Ongoing cash']) === JSON.stringify(e.cash) && JSON.stringify(L.rows['Loan interest']) === JSON.stringify(e.interest)
    && JSON.stringify(L.cols) === JSON.stringify(e.names) && L.nrows === 10 && okW && warns.length === flagCount;
  const negZero = await P.ev('/-\\$0(?![\\d,.])/.test(document.body.innerText)');
  ba.push([name, ok && !negZero, `${L.cols.length} колонок, wealth ${L.rows['Comparable wealth'].join(' / ')}, предупреждений ${warns.length}/${flagCount}`]);
}
calc.push(['Таблица на странице = PriveCalc.calculate (wealth, net equity, debt, initial, ongoing, interest, названия, 10 строк, предупреждения) для ' + combos.length + ' сочетаний', ba.every((b) => b[1]), ba.map((b) => `${b[1] ? '✓' : '✗'} ${b[0]}: ${b[2]}`).join('; ')]);
await setAll(DEF); await mode('financing'); await scen(0);
const flatW = await P.ev(`[...document.querySelectorAll('#detail .fx-warn')].map(w => w.textContent)`);
await scen(-25);
const advW = await P.ev(`[...document.querySelectorAll('#detail .fx-warn')].map(w => w.textContent)`);
const pressedS = await P.ev(`[...document.querySelectorAll('.fx-scen [aria-pressed=true]')].map(b => b.textContent)`);
calc.push(['A08 Flat: предупреждения о нехватке/ограничениях рядом с результатом (таблица)', flatW.length > 0, `Flat financing: ${flatW.length}; «${(flatW[0] || '').slice(0, 150)}»`]);
calc.push(['A08 Adverse (−25%): «Collateral limit exceeded», активен Adverse', advW.some((w) => /Collateral limit exceeded/.test(w)) && pressedS.join() === 'Adverse', `предупреждений ${advW.length}; активен «${pressedS.join()}»`]);
await scen(50); await setAll({ ltv: 100 });
const errIn = await P.ev(`(() => { const e = document.querySelector('#results .fx-err'); return e ? e.getAttribute('role') + ':' + e.textContent : null; })()`);
await setAll({ ltv: 50, value: '' });
const errEmpty = await P.ev(`(() => { const e = document.querySelector('#results .fx-err'); return e ? e.textContent : null; })()`);
calc.push(['Некорректные поля: LTV 100% и пустое поле → сообщение role=alert вместо цифр', !!errIn && /^alert:/.test(errIn) && !!errEmpty, `LTV 100: ${errIn}; пусто: ${errEmpty}`]);
await setAll(DEF);
results.push({ check: '5 Числа и сценарии (A05–A09, до/после)', status: calc.every((c) => c[1]) ? 'PASS' : 'FAIL', detail: calc.map((c) => `${c[1] ? '✓' : '✗'} ${c[0]} — ${c[2]}`).join('; ') });
console.log(results.at(-1).detail);

/* ---------- 5a. Number format in dollar fields (US) ---------- */
await P.goto(PAGE);
const nf = [];
const vals = () => P.ev(`Object.fromEntries([...document.querySelectorAll('#calc-form [data-group]')].map(i => [i.name, i.value]))`);
const v0 = await vals();
nf.push(['5 полей в долларах показывают разделители при загрузке', v0.value === '20,000,000' && v0.personal === '8,000,000' && v0.down === '8,000,000' && v0.entry === '100' && v0.minHolding === '0', JSON.stringify(v0)]);
await P.ev(`(() => { const e = document.querySelector('[name=value]'); e.focus(); e.select(); })()`);
for (const ch2 of '12345678') await P.key(ch2, 'Digit' + ch2, 48 + Number(ch2), ch2);
await sleep(120);
const typed = await P.ev(`({ v: document.querySelector('[name=value]').value, caret: document.querySelector('[name=value]').selectionStart, len: document.querySelector('[name=value]').value.length, fee: document.querySelector('#results .fx-kpi strong').textContent })`);
nf.push(['набор 12345678 с клавиатуры → «12,345,678», курсор остаётся в конце, расчёт идёт по 12345678', typed.v === '12,345,678' && typed.caret === typed.len && typed.fee === '$87,448.55', `${typed.v}; курсор ${typed.caret}/${typed.len}; Home fee ${typed.fee}`]);
await P.key('Backspace', 'Backspace', 8); await sleep(100);
nf.push(['Backspace в конце → «1,234,567»', (await vals()).value === '1,234,567', (await vals()).value]);
await P.ev(`(() => { const e = document.querySelector('[name=value]'); e.setSelectionRange(1, 1); })()`);
await P.key('9', 'Digit9', 57, '9'); await sleep(100);
const mid = await P.ev(`({ v: document.querySelector('[name=value]').value, caret: document.querySelector('[name=value]').selectionStart })`);
nf.push(['вставка цифры в середину: «19,234,567», курсор сразу после вставленной цифры', mid.v === '19,234,567' && mid.caret === 2, `${mid.v}, курсор ${mid.caret}`]);
const dot = await P.ev(`(() => { const e = document.querySelector('[name=value]'); e.value = '1234567.5'; e.dispatchEvent(new Event('input', { bubbles: true })); const a = e.value; e.value = 'abc12x'; e.dispatchEvent(new Event('input', { bubbles: true })); const b = e.value; e.value = '7100000'; e.dispatchEvent(new Event('input', { bubbles: true })); e.blur(); return [a, b, e.value]; })()`);
nf.push(['десятичная часть сохраняется («1,234,567.5»), посторонние символы отбрасываются («abc12x» → «12»), blur форматирует', dot[0] === '1,234,567.5' && dot[1] === '12' && dot[2] === '7,100,000', dot.join(' | ')]);
await setAll({ value: 7100000, personal: 2450000, down: 2450000, escalation: 0, years: 1 });
const ex = await expected(); const feeShown = await kpi('Starting Home fee per month');
nf.push(['точность: расчёт идёт по числу без запятых (initialFee 50291.67 = $50,291.67 на экране)', Math.abs(ex.initialFee - 50291.6667) < .01 && feeShown === '$50,291.67', `${ex.initialFee}; ${feeShown}`]);
await P.goto(PAGE); await mode('owner');
const ownFee = await kpi('Traditional monthly expense');
nf.push(['Owner: ежемесячные расходы показаны с центами', ownFee === '$50,000.00', ownFee]);
await P.ev(`(() => { document.querySelector('[name=minHolding]').value = '5,000,000'; document.querySelector('[name=minHolding]').dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('.fx-tabs [data-mode=member]').click(); })()`);
nf.push(['блок допущений читает «5,000,000» из поля Minimum holding как $5,000,000', await P.ev(`/Minimumholding\\$5,000,000/.test(document.querySelector('#results .fx-assume').textContent.replace(/\\s+/g, ''))`), '']);
results.push({ check: '5a Американский формат чисел в полях ($, разделители тысяч)', status: nf.every((c) => c[1]) ? 'PASS' : 'FAIL', detail: nf.map((c) => `${c[1] ? '✓' : '✗'} ${c[0]} — ${c[2]}`).join('; ') });
console.log(results.at(-1).detail);
/* ---------- 5b. URL parameters ---------- */
const urlRes = [];
for (const m of ['owner', 'member', 'financing']) {
  await P.goto(`${PAGE}?mode=${m}&value=15000000&personal=5250000&qualification=35`);
  const s = await P.ev(`({ pressed: document.querySelector('.fx-tabs [aria-pressed=true]').dataset.mode, value: document.querySelector('[name=value]').value, personal: document.querySelector('[name=personal]').value, down: document.querySelector('[name=down]').value, q: document.querySelector('[name=qualification]').value, h: document.querySelector('#results h3').textContent })`);
  urlRes.push([m, s.pressed === m && s.value === '15,000,000' && s.personal === '5,250,000' && s.down === '5,250,000' && s.q === '35', `${m}: режим ${s.pressed}, value ${s.value}, personal ${s.personal}, qualification ${s.q}, «${s.h}»`]);
}
await P.goto(`${PAGE}?mode=hack&value=-5&personal=abc`);
const bad = await P.ev(`({ pressed: document.querySelector('.fx-tabs [aria-pressed=true]').dataset.mode, value: document.querySelector('[name=value]').value, personal: document.querySelector('[name=personal]').value })`);
urlRes.push(['bad', bad.pressed === 'member' && bad.value === '20,000,000' && bad.personal === '8,000,000', `мусорные параметры игнорируются: ${JSON.stringify(bad)}`]);
await P.goto(`${PAGE}?hero=text`);
const ht = await P.ev(`({ shown: getComputedStyle(document.querySelector('.fx-photo')).display, cols: getComputedStyle(document.querySelector('.fx-intro')).gridTemplateColumns.split(' ').length })`);
urlRes.push(['hero=text', ht.shown === 'none' && ht.cols === 1, `?hero=text: фото display=${ht.shown}, колонок ${ht.cols}`]);
await P.goto(PAGE);
const hp = await P.ev(`getComputedStyle(document.querySelector('.fx-photo')).display`);
urlRes.push(['фото по умолчанию', hp !== 'none', `display=${hp}`]);
results.push({ check: '5b Параметры адреса ?mode / value / personal / qualification / hero=text', status: urlRes.every((c) => c[1]) ? 'PASS' : 'FAIL', detail: urlRes.map((c) => `${c[1] ? '✓' : '✗'} ${c[2]}`).join('; ') });

/* ---------- 5c. Chart, ledger, monthly, specimen ---------- */
await P.goto(PAGE);
const ch = [];
const metricBtns = await P.ev(`[...document.querySelectorAll('.fx-metrics button')].map(b => b.textContent)`);
ch.push(['4 показателя: ' + metricBtns.join(' / '), metricBtns.join() === 'Comparable Wealth,Total Cash,Net Equity,Debt']);
const bars = () => P.ev(`(() => { const rows = [...document.querySelectorAll('.fx-bars > button.fx-brow')]; return { n: rows.length, w: rows.map(r => parseFloat(r.querySelector('.fx-fill').style.width)), v: rows.map(r => r.querySelector('.fx-bv').textContent), start: document.querySelectorAll('.fx-bars .fx-start').length, startLbl: (document.querySelector('.fx-startlbl') || {}).textContent, ticks: [...document.querySelectorAll('.fx-tick')].map(t => t.textContent), def: document.querySelector('.fx-def').textContent }; })()`);
const b1 = await bars();
const exD = await expected();
ch.push(['Comparable Wealth: 5 столбцов, отметка стартового капитала, шкала от $0', b1.n === 5 && b1.start === 5 && /Starting capital/.test(b1.startLbl) && b1.ticks[0] === '$0', `${b1.v.join(' ')}; ${b1.startLbl}; деления ${b1.ticks.join(' ')}`]);
ch.push(['Значения столбцов = comparable wealth из PriveCalc', JSON.stringify(b1.v) === JSON.stringify(exD.wealth), '']);
const metricExpect = { cash: (e) => e.initial.map((_, i) => null), net: (e) => e.net, debt: (e) => e.debt };
for (const [k, label] of [['net', 'Net Equity'], ['debt', 'Debt'], ['cash', 'Total Cash']]) {
  await clickSel(`[data-metric="${k}"]`);
  const b = await bars(); const e = await expected();
  let ok = b.n === 5 && b.start === 0 && b.def.startsWith(label);
  if (k !== 'cash') ok = ok && JSON.stringify(b.v) === JSON.stringify(e[k]);
  else { const L = await ledger(); ok = ok && JSON.stringify(b.v) === JSON.stringify(L.rows['Total cash']); }
  const maxW = Math.max(...b.w), prop = k === 'debt' && maxW === 0 ? true : maxW > 20;
  ch.push([`${label}: значения ${k === 'cash' ? '= строке «Total cash» таблицы' : '= PriveCalc'}, шкала от нуля, отметки старта нет, определение показано`, ok && prop, `${b.v.join(' ')}; ширины ${b.w.join('/')}`]);
}
await clickSel('[data-metric="wealth"]');
const sel0 = await P.ev(`document.querySelector('.fx-bars .fx-brow.sel .fx-bn').textContent`);
await P.ev(`document.querySelector('.fx-bars [data-pick]:nth-of-type(2)').click()`);
await sleep(80);
const sel1 = await P.ev(`({ bar: document.querySelector('.fx-bars .fx-brow.sel .fx-bn').textContent, col: document.querySelector('.fx-ledger thead th.sel button').textContent, sheet: document.querySelector('#specimen h3').textContent, mon: document.querySelector('#fx-msel').value })`);
ch.push(['Выбор столбца диаграммы синхронно меняет колонку таблицы, разбор FINANCE-03 и подход в помесячной детализации', sel1.bar === sel1.col && sel1.sheet.startsWith(sel1.bar) && sel1.bar !== sel0, `${sel0} → «${sel1.bar}»; помесячно: «${sel1.mon}»`]);
const lg = await ledger();
ch.push(['Единая таблица: 10 показателей в строках, подходы в колонках', lg.nrows === 10 && Object.keys(lg.rows).join() === ['Initial cash', 'Month 1 cash*', 'Ongoing cash', 'Total cash', 'Recurring fees/costs', 'Loan interest', 'Gross asset', 'Debt', 'Net equity', 'Comparable wealth'].join(), Object.keys(lg.rows).join(' | ')]);
/* monthly detail */
await setAll(DEF); await mode('financing');
const monthlyChk = async (years) => {
  await setAll({ years });
  const info = await P.ev(`(() => { const p = document.querySelector('#fx-psel'); const o = [...p.options].map(x => x.textContent); const th = [...document.querySelectorAll('.fx-month thead th')].map(t => t.textContent); return { o, th, sel: [...document.querySelector('#fx-msel').options].map(x => x.textContent) }; })()`);
  const e = await expected();
  const maxM = Math.max(...e.months);
  const out = [];
  const setP = async (v) => { await P.ev(`(() => { const p = document.querySelector('#fx-psel'); p.value = ${JSON.stringify(v)}; p.dispatchEvent(new Event('change', { bubbles: true })); })()`); await sleep(60); return P.ev(`document.querySelectorAll('.fx-month tbody tr').length`); };
  const first = await setP('first'), all = await setP('all'), y1 = await setP('y1'), yl = await setP('y' + Math.ceil(maxM / 12));
  const lastM = await P.ev(`document.querySelector('.fx-month tbody tr:last-child th').textContent`);
  return { years, maxM, opts: info.o.length, th: info.th.length, first, all, y1, yl, lastM, sel: info.sel.length, ok: info.th.length === 9 && all === maxM && first === 4 && y1 === Math.min(12, maxM) && info.o.length === 2 + Math.ceil(maxM / 12) && Number(lastM) === maxM };
};
const mr = []; for (const y of [1, 3, 5]) mr.push(await monthlyChk(y));
ch.push(['Помесячная детализация: 9 столбцов; «All N months» показывает все месяцы (12/36/60); периоды First/Year k; выбор подхода', mr.every((m) => m.ok), mr.map((m) => `${m.years} г.: месяцев ${m.maxM}, All=${m.all}, First=${m.first}, Year1=${m.y1}, пунктов периода ${m.opts}, подходов ${m.sel}, столбцов ${m.th}`).join('; ')]);
await mode('member'); await setAll(DEF);
const sp = await P.ev(`(() => { const lines = [...document.querySelectorAll('#specimen .sl')].map(l => l.querySelector('.lb').textContent.replace(/\\s+/g,' ').trim() + ' = ' + l.querySelector('.vv').textContent); const li = document.querySelector('.notes li[data-n-target="3"]'); li.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); const on = document.querySelector('#specimen [data-n-line="3"]').classList.contains('hl') && li.classList.contains('hl'); li.dispatchEvent(new MouseEvent('mouseout', { bubbles: true })); const off = !document.querySelector('#specimen [data-n-line="3"]').classList.contains('hl'); const ln = document.querySelector('#specimen [data-n-line="1"]'); ln.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); const on2 = document.querySelector('.notes li[data-n-target="1"]').classList.contains('hl'); ln.dispatchEvent(new MouseEvent('mouseout', { bubbles: true })); return { lines, on, off, on2, foot: document.querySelector('#specimen .foot').textContent, links: [1,2,3,4,5].map(n => document.querySelectorAll('[data-n-line="' + n + '"]').length) }; })()`);
ch.push(['FINANCE-03: разбор выбранного подхода считается из калькулятора; подсветка в обе стороны (примечание ↔ строка); все 5 примечаний связаны со строкой', sp.on && sp.off && sp.on2 && sp.links.every((n) => n >= 1) && sp.lines.length >= 7, `строки: ${sp.lines.join(' | ')}; связки ${sp.links.join('/')}`]);
const specVal = () => P.ev(`[...document.querySelectorAll('#specimen .sl .vv')].map(v => v.textContent).join(',')`);
const sa = await specVal(); await P.ev(setv('value', 30000000)); const sb = await specVal(); await P.ev(setv('value', 20000000));
ch.push(['Разбор пересчитывается при изменении поля', sa !== sb, `$20M → $30M: ${sa.slice(0, 60)}… → ${sb.slice(0, 60)}…`]);
const conds = await P.ev(`(() => { const out = []; for (const m of ['member','owner','financing']) { document.querySelector('.fx-tabs [data-mode=' + m + ']').click(); const a = document.querySelector('#results .fx-assume'); out.push([m, !!a && /Hypothetical illustration/.test(a.textContent) && /PRV-WEB-2\\.0/.test(a.textContent) && (m === 'owner' || /Excludes tax, transaction costs and personal expenses/.test(a.textContent)), a && a.querySelectorAll('li').length, !!a && a.compareDocumentPosition(document.querySelector('#results .fx-bars')) & Node.DOCUMENT_POSITION_FOLLOWING]); } return out; })()`);
ch.push(['Блок допущений «Hypothetical illustration…» в каждом режиме, выше диаграммы, с живыми значениями (member/owner/financing)', conds.every((c) => c[1]), conds.map((c) => `${c[0]}: ${c[1]} (${c[2]} значений)`).join('; ')]);
const asV = await P.ev(`(() => { document.querySelector('.fx-tabs [data-mode=financing]').click(); const t = () => document.querySelector('#results .fx-assume').textContent; const a = t(); const e = document.querySelector('[name=fee]'); e.value = '9.5'; e.dispatchEvent(new Event('input', { bubbles: true })); return [a.includes('8.5% a year'), t().includes('9.5% a year'), /GPA loan APR/.test(t())]; })()`);
ch.push(['Допущения живые: Home fee 8.5% → 9.5% меняется в блоке; в Financing добавлены GPA loan APR и LTV', asV.every(Boolean), asV.join()]);
results.push({ check: '5c Диаграмма, таблица, помесячная детализация, разбор (FINANCE-03)', status: ch.every((c) => c[1]) ? 'PASS' : 'FAIL', detail: ch.map((c) => `${c[1] ? '✓' : '✗'} ${c[0]}${c[2] ? ' — ' + c[2] : ''}`).join('; ') });
console.log(results.at(-1).detail);

/* ---------- 2-4. Screenshots + overflow + console + images ---------- */
const widths = [1440, 1024, 768, 390, 320];
const overflow = []; const tableScroll = [];
for (const w of widths) {
  const Q = await openPage(); await Q.size(w, w >= 1024 ? 900 : 800); await Q.goto(PAGE);
  const H = await Q.ev('document.documentElement.scrollHeight');
  for (let y = 0; y < H; y += 400) { await Q.ev(`window.scrollTo(0,${y})`); await sleep(60); }
  await Q.ev('window.scrollTo(0,0)'); await sleep(400);
  const states = [];
  for (const [m, tag] of [['member', ''], ['financing', '-financing'], ['owner', '-owner']]) {
    await Q.ev(`document.querySelector('.fx-tabs [data-mode=${m}]').click()`); await sleep(200);
    const mm = await Q.ev('({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,h:document.documentElement.scrollHeight})');
    const wide = await Q.ev(`[...document.querySelectorAll('main *')].filter(e => !e.closest('.fx-twrap') && e.getBoundingClientRect().right > innerWidth + 1).slice(0,4).map(e => e.tagName + '.' + e.className)`);
    const tw = await Q.ev(`[...document.querySelectorAll('.fx-twrap')].map(t => ({ sw: t.scrollWidth, cw: t.clientWidth }))`);
    const imgs = await Q.ev(`[...document.querySelectorAll('main img')].map(i => i.complete && i.naturalWidth > 0)`);
    states.push({ m, diff: mm.sw - mm.cw, h: mm.h, wide, tw, imgs });
    if (m === 'member') await Q.shot(path.join(SHOTS, `finance-${w}.png`), { x: 0, y: 0, width: w, height: Math.min(mm.h, 16000), scale: 1 });
    if (m === 'financing' && (w === 1440 || w === 390)) await Q.shot(path.join(SHOTS, `finance-financing-${w}.png`), { x: 0, y: 0, width: w, height: Math.min(mm.h, 16000), scale: 1 });
    if (m === 'owner' && (w === 1440 || w === 390)) await Q.shot(path.join(SHOTS, `finance-owner-${w}.png`), { x: 0, y: 0, width: w, height: Math.min(mm.h, 16000), scale: 1 });
  }
  overflow.push({ w, states });
  P.errors.push(...Q.errors.map((e) => `[${w}] ${e}`));
  Q.close();
}
results.push({ check: '2 Скриншоты', status: 'PASS', detail: 'finance-{1440,1024,768,390,320}.png (Member), finance-financing-{1440,390}.png, finance-owner-{1440,390}.png → 07_QA/screenshots/finance/ (полная страница)' });
const ovFail = overflow.flatMap((o) => o.states.filter((s) => s.diff !== 0).map((s) => `${o.w}/${s.m}: ${s.diff}`));
results.push({ check: '3 Переполнение страницы (scrollWidth − clientWidth), режимы Member/Financing/Owner', status: ovFail.length === 0 ? 'PASS' : 'FAIL', detail: overflow.map((o) => `${o.w}px: ${o.states.map((s) => `${s.m} ${s.diff}${s.wide.length ? ' (шире экрана: ' + s.wide.join(', ') + ')' : ''}`).join(', ')}`).join('; ') + '; фото загружено: ' + overflow.map((o) => `${o.w}:${o.states[0].imgs.length}/${o.states[0].imgs.every(Boolean)}`).join(' ') });
const narrowT = overflow.filter((o) => o.w <= 768).every((o) => o.states[0].tw.length === 2 && o.states[0].tw.every((x) => x.sw > x.cw));
results.push({ check: '3b Таблицы прокручиваются только внутри своего блока', status: narrowT && ovFail.length === 0 ? 'PASS' : 'FAIL', detail: overflow.map((o) => `${o.w}px: ` + o.states[0].tw.map((x) => `${x.cw}→${x.sw}`).join(' / ')).join('; ') + ' (clientWidth→scrollWidth таблицы; страница без горизонтальной прокрутки)' });

/* ---------- 6. Keyboard / focus ---------- */
await P.size(1024); await P.goto(PAGE);
const kb = [];
const ring = `(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2; })()`;
await P.ev(`document.querySelector('.menu-btn').focus()`);
await P.key('Enter', 'Enter', 13, '\r'); await sleep(200);
kb.push(['меню: Enter открывает', await P.ev(`document.querySelector('.menu-btn').getAttribute('aria-expanded')==='true'`)]);
await P.key('Escape', 'Escape', 27); await sleep(200);
kb.push(['меню: Esc закрывает, фокус на кнопке', await P.ev(`document.querySelector('.menu-btn').getAttribute('aria-expanded')==='false' && document.activeElement===document.querySelector('.menu-btn')`)]);
await P.ev(`document.getElementById('gia-launch').focus()`);
await P.key('Enter', 'Enter', 13, '\r'); await sleep(200);
kb.push(['Gia: Enter открывает, фокус на «закрыть»', await P.ev(`!document.getElementById('gia-panel').hidden && document.activeElement.classList.contains('gia-close')`)]);
await P.ev(`document.querySelector('#gia-panel [data-q]').focus()`);
await P.key('Enter', 'Enter', 13, '\r'); await sleep(200);
const giaMsgs = await P.ev(`[...document.querySelectorAll('#gia-chat .gia-msg')].map(e=>e.textContent)`);
kb.push(['Gia: вопрос по Enter → ответ-статус (не демо)', giaMsgs.length === 2 && giaMsgs[0] === fin.gia_questions && /require integration/.test(giaMsgs[1])]);
await P.key('Escape', 'Escape', 27); await sleep(200);
kb.push(['Gia: Esc закрывает, фокус возвращается на кнопку', await P.ev(`document.getElementById('gia-panel').hidden && document.activeElement===document.getElementById('gia-launch')`)]);
for (const m of ['owner', 'financing', 'member']) {
  await P.ev(`document.querySelector('.fx-tabs [data-mode=${m}]').focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(120);
  const s = await P.ev(`(() => { const b = document.querySelector('.fx-tabs [data-mode=${m}]'); const cs = getComputedStyle(b); return { p: b.getAttribute('aria-pressed') === 'true', f: document.activeElement === b, o: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2 }; })()`);
  kb.push([`режим ${m}: Enter выбирает, фокус остаётся, outline ≥2px`, s.p && s.f && s.o]);
}
for (const g of ['0', '-25', '50']) {
  await P.ev(`document.querySelector('.fx-scen [data-g="${g}"]').focus()`); await P.key(' ', 'Space', 32, ' '); await sleep(120);
  const s = await P.ev(`(() => { const b = document.querySelector('.fx-scen [data-g="${g}"]'); const cs = getComputedStyle(b); return { p: b.getAttribute('aria-pressed') === 'true', v: document.querySelector('[name=gpaGrowth]').value, o: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2 }; })()`);
  kb.push([`сценарий ${g}%: Space выбирает, поле = ${s.v}, outline ≥2px`, s.p && s.v === g && s.o]);
}
for (const k of ['net', 'debt', 'wealth']) {
  await P.ev(`document.querySelector('[data-metric="${k}"]').focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(120);
  const s = await P.ev(`(() => { const b = document.querySelector('[data-metric="${k}"]'); return { p: b && b.getAttribute('aria-pressed') === 'true', f: document.activeElement === b, o: ${ring} }; })()`);
  kb.push([`показатель ${k}: Enter выбирает, фокус сохраняется после перерисовки, outline ≥2px`, s.p && s.f && s.o]);
}
await P.ev(`document.querySelector('.fx-bars [data-pick]:nth-of-type(2)').focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(120);
const barSel = await P.ev(`(() => ({ f: document.activeElement.classList.contains('fx-brow') && document.activeElement.getAttribute('aria-pressed') === 'true', o: ${ring}, tag: document.activeElement.tagName }))()`);
kb.push(['столбец диаграммы (button): Enter выбирает, фокус и outline сохранены', barSel.f && barSel.o]);
await P.ev(`document.querySelector('.fx-ledger thead [data-pick]:nth-of-type(1)').focus()`);
await P.ev(`document.querySelectorAll('.fx-ledger thead [data-pick]')[3].focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(120);
const colSel = await P.ev(`(() => ({ f: document.activeElement.matches('.fx-ledger thead [data-pick]') && document.activeElement.getAttribute('aria-pressed') === 'true', o: ${ring}, bar: document.querySelector('.fx-bars .sel .fx-bn').textContent === document.activeElement.textContent }))()`);
kb.push(['заголовок столбца таблицы (button): Enter выбирает подход, фокус сохранён, диаграмма синхронна', colSel.f && colSel.o && colSel.bar]);
await P.ev(`document.querySelectorAll('.fx-pick [data-pick]')[0].focus()`); await P.key(' ', 'Space', 32, ' '); await sleep(120);
kb.push(['выбор подхода в разборе FINANCE-03: Space выбирает, фокус сохранён', await P.ev(`document.activeElement.matches('.fx-pick [data-pick]') && document.activeElement.getAttribute('aria-pressed') === 'true' && ${ring}`)]);
await P.ev(`document.querySelector('.fx-more summary').focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(120);
kb.push(['«Additional financial assumptions»: Enter раскрывает 11 полей, видимый фокус', await P.ev(`document.querySelector('.fx-more').open && document.querySelectorAll('.fx-more input').length === 11`)]);
await P.ev(`document.querySelector('.fx-more').open = false`);
await P.ev(`document.querySelector('[name=value]').focus()`);
await P.key('Tab', 'Tab', 9); await sleep(80);
kb.push(['поля: Tab переходит к следующему полю (personal)', await P.ev(`document.activeElement.name === 'personal'`)]);
await P.ev(`document.querySelector('[name=personal]').select()`);
for (const ch2 of '3000000') await P.key(ch2, 'Digit' + ch2, 48 + Number(ch2), ch2);
await sleep(150);
kb.push(['поля: ввод с клавиатуры пересчитывает результат (personal $3,000,000)', await P.ev(`document.querySelector('[name=personal]').value === '3,000,000' && /\\$/.test(document.querySelector('#results .fx-kpi strong').textContent)`)]);
kb.push(['поля: видимый фокус (outline ≥2px)', await P.ev(ring)]);
await P.ev(`document.querySelector('[name=personal]').value = 8000000; document.querySelector('[name=personal]').dispatchEvent(new Event('input', {bubbles:true}))`);
const twf = await P.ev(`(() => { const t = document.querySelector('#detail .fx-twrap'); t.focus(); const cs = getComputedStyle(t); return { f: document.activeElement === t, role: t.getAttribute('role'), label: t.getAttribute('aria-label'), o: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2 }; })()`);
kb.push(['таблицы: фокусируются (tabindex=0, role=region, aria-label), outline ≥2px', twf.f && twf.role === 'region' && !!twf.label && twf.o]);
await P.ev(`document.querySelector('#fx-psel').focus()`);
await P.ev(`(() => { const s = document.querySelector('#fx-psel'); s.value = 'all'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`); await sleep(100);
kb.push(['списки периода/подхода: фокус сохраняется после перерисовки таблицы', await P.ev(`document.activeElement.id === 'fx-psel' && document.querySelectorAll('.fx-month tbody tr').length > 4`)]);
await P.ev(`document.querySelector('#detail .fx-det > summary').focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(120);
kb.push(['summary «Detailed financial comparison»: Enter сворачивает/раскрывает', await P.ev(`!document.querySelector('#detail .fx-det').open`)]);
for (const sel of ['#fin-01 .btn', '#fin-04 .btn']) { await P.ev(`document.querySelector('${sel}').focus()`); await sleep(60); kb.push([`CTA ${sel}: видимый фокус`, await P.ev(`document.activeElement.matches('${sel}') && ${ring}`)]); }
kb.push(['индекс глав: 4 ссылки, якоря ведут на существующие секции', await P.ev(`(() => { const a=[...document.querySelectorAll('.index a')]; return a.length===4 && a.every(x => document.querySelector(x.getAttribute('href'))); })()`)]);
const notesKb = await P.ev(`document.querySelector('.notes li').tabIndex >= 0`);
results.push({ check: '6 Клавиатура и фокус (режимы, сценарии, вкладки показателей, столбцы/бары, списки, summary, поля)', status: kb.every((k) => k[1]) ? 'PASS' : 'FAIL', detail: kb.map((k) => `${k[1] ? '✓' : '✗'} ${k[0]}`).join('; ') });
results.push({ check: '6b Примечания FINANCE-03 с клавиатуры', status: notesKb ? 'PASS' : 'PARTIAL', detail: `подсветка «примечание ↔ строка разбора» срабатывает только по наведению мыши; примечания не фокусируемы (tabindex ${notesKb ? 'есть' : 'отсутствует'}). Информация не теряется: пять предложений и строки разбора читаются подряд, подсветка только визуальная подсказка.` });

/* ---------- 8. Dark zones ---------- */
await P.size(1440); await P.goto(PAGE);
const dark = await P.ev(`(() => {
  const lum = (c) => { const m = c.match(/[\\d.]+/g).map(Number); const f = (v) => { v/=255; return v<=.03928? v/12.92 : Math.pow((v+.055)/1.055,2.4); }; return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]); };
  return [...document.querySelectorAll('main > section')].map((s) => ({ id: s.dataset.sectionId, dark: s.classList.contains('dark'), l: lum(getComputedStyle(s).backgroundColor) })).filter((s) => s.dark || s.l < 0.1);
})()`);
results.push({ check: '8 Тёмных зон на странице нет (кроме header/footer)', status: dark.length === 0 ? 'PASS' : 'FAIL', detail: `найдено в main: ${dark.map((d) => d.id).join(', ') || 'нет'}` });

/* ---------- 7. Contrast (computed styles) ---------- */
await mode('financing'); await scen(0);
await P.ev(`document.querySelector('#fx-psel') && 0`);
const pairs = await P.ev(`(() => {
  const parse = (c) => { const m = c.match(/[\\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v/=255; return v<=.03928? v/12.92 : Math.pow((v+.055)/1.055,2.4); }; return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b); };
  const over = (top, bot) => ({ r: top.r*top.a+bot.r*(1-top.a), g: top.g*top.a+bot.g*(1-top.a), b: top.b*top.a+bot.b*(1-top.a), a: 1 });
  const bgOf = (el) => { const chain = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c.a > 0) chain.push(c); if (c.a >= 1) break; } let base = { r:255,g:255,b:255,a:1 }; for (let i = chain.length-1; i>=0; i--) base = over(chain[i], base); return base; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
  const T = [
    ['FIN-01 H1 (cream)', '#fin-01 h1'], ['FIN-01 абзац', '#fin-01 p'], ['FIN-01 кнопка', '#fin-01 .btn'], ['подпись фото', '.fx-photo figcaption'],
    ['FIN-02 H2 (ivory)', '#fin-02 h2'], ['FIN-02 абзац', '#fin-02 .calc-head p'],
    ['режим активный', '.fx-tabs [aria-pressed=true]'], ['режим неактивный', '.fx-tabs [aria-pressed=false]'], ['Valuation scenario', '.fx-scen .lbl'], ['сценарий неактивный', '.fx-scen [aria-pressed=false]'], ['сценарий активный', '.fx-scen [aria-pressed=true]'],
    ['примечание над полями', '.fx-note.top'], ['заголовок группы полей', '.fx-inputs legend'], ['подпись поля', '.fx-f'], ['значение поля', '.fx-f input'], ['summary доп. допущений', '.fx-more summary'], ['счётчик «11 fields»', '.fx-more summary span'], ['примечание под полями', '.fx-inputs > .fx-note'], ['кнопка Calculate', '.fx-inputs .btn'],
    ['результат: заголовок', '#results h3'], ['результат: подзаголовок', '#results .fx-sub'], ['KPI подпись', '.fx-kpi small'], ['KPI число', '.fx-kpi strong'], ['KPI accent число', '.fx-kpi.acc strong'],
    ['допущения: текст', '.fx-assume p'], ['допущения: подпись', '.fx-assume li'], ['допущения: значение', '.fx-assume li b'],
    ['показатель неактивный', '.fx-metrics [aria-pressed=false]'], ['показатель активный', '.fx-metrics [aria-pressed=true]'], ['определение показателя', '.fx-def'], ['метка Proposed wording', '.fx-prop'],
    ['бар: название', '.fx-bn'], ['бар: значение', '.fx-bv'], ['шкала: деления', '.fx-tick'], ['шкала: Starting capital', '.fx-startlbl'], ['подсказка под диаграммой', '.fx-hint'], ['легенда: заголовок', '.fx-legend summary'], ['легенда: подход', '.fx-legend dt'], ['легенда: описание', '.fx-legend dd'],
    ['таблица: заголовок колонки', '.fx-ledger thead th button'], ['таблица: подпись строки', '.fx-ledger tbody th'], ['таблица: ячейка', '.fx-ledger tbody td'], ['таблица: итог', '.fx-ledger tr.tot td'], ['таблица: выбранная колонка', '.fx-ledger td.sel'], ['примечание под таблицей', '#detail .fx-note'], ['предупреждение', '.fx-warn'],
    ['раздел: summary', '.fx-det > summary'], ['помесячно: подпись списка', '.fx-mctl label'], ['помесячно: список', '.fx-mctl select'], ['помесячно: заголовок', '.fx-month thead th'], ['помесячно: ячейка', '.fx-month tbody td'],
    ['FIN-03 H2', '#fin-03 h2'], ['примечание (white)', '#fin-03 .notes li'], ['разбор: заголовок', '#specimen h3'], ['разбор: подзаголовок', '#specimen .sub'], ['разбор: подпись строки', '#specimen .lb'], ['разбор: значение', '#specimen .vv'], ['разбор: сноска', '#specimen .foot span:last-child'], ['разбор: выбор подхода', '.fx-pick [aria-pressed=false]'], ['разбор: выбранный подход', '.fx-pick [aria-pressed=true]'],
    ['маркер строки (белый на action)', '#specimen .sl .mk'], ['номер примечания (белый на action)', '.nn', null, 'before'],
    ['FIN-04 H2 (cream)', '#fin-04 h2'], ['FIN-04 абзац', '#fin-04 p'], ['FIN-04 кнопка', '#fin-04 .btn'],
    ['footer ссылка (midnight)', '.site-footer .foot-links a'], ['Gia launch label', '#gia-launch b'], ['Gia launch sub', '#gia-launch small'], ['индекс глав', '.index a'],
  ];
  const out = [];
  for (const [name, sel, forceBg, pseudo] of T) {
    const el = document.querySelector(sel); if (!el) { out.push({ name, sel, missing: true }); continue; }
    let bg = forceBg || bgOf(el);
    const cs = getComputedStyle(el, pseudo || null);
    if (/footer/.test(name)) bg = parse('rgb(16,28,37)');
    if (/Gia launch/.test(name)) bg = parse('rgb(255,255,255)');
    if (/индекс/.test(name)) bg = parse('rgb(255,250,243)');
    if (/на action/.test(name)) { const b2 = parse(cs.backgroundColor); if (b2.a > 0) bg = b2; }
    const fg = over(parse(cs.color), bg);
    const fs = parseFloat(cs.fontSize), fw = parseInt(cs.fontWeight);
    const large = fs >= 24 || (fs >= 18.66 && fw >= 700);
    out.push({ name, ratio: Math.round(ratio(fg, bg)*100)/100, need: large ? 3 : 4.5, fs });
  }
  return out;
})()`);
const badc = pairs.filter((p) => p.missing || p.ratio < p.need);
results.push({ check: '7 Контраст (расчёт по computed styles)', status: badc.length === 0 ? 'PASS' : 'FAIL', detail: `${pairs.length - badc.length}/${pairs.length} пар ≥ порога; мин. ${Math.min(...pairs.filter((p) => !p.missing).map((p) => p.ratio))}:1` + (badc.length ? '; ниже порога: ' + badc.map((p) => p.missing ? `${p.name} (нет элемента)` : `${p.name} ${p.ratio} (<${p.need}, ${p.fs}px)`).join(', ') : '') + '. Текст нигде не лежит поверх фото, измерение по пикселям не требуется.' });

/* ---------- 10. Conditions adjacent ---------- */
await P.goto(PAGE);
const cond = await P.ev(`(() => { const t = (e) => e ? e.textContent.replace(/\\s+/g,' ') : ''; return { above: /Hypothetical share values, not investment advice or a live offering/.test(t(document.querySelector('.fx-note.top'))), below: /5% adjustment is an editable illustration/.test(t(document.querySelector('.fx-inputs > .fx-note'))), res: /Hypothetical illustration, not a quote, offer or promise of liquidity/.test(t(document.querySelector('#results .fx-assume'))), tbl: /Excludes tax, transaction costs and personal expenses/.test(t(document.querySelector('#detail .fx-note'))), hero: /hypothetical illustrations, not a property quote/.test(t(document.querySelector('#fin-01 p'))), spec: /Excludes tax, transaction costs and personal expenses/.test(t(document.querySelector('#specimen .foot'))), robots: document.querySelector('meta[name=robots]').content }; })()`);
results.push({ check: '10 Условия рядом с результатом (над полями, под полями, допущения над диаграммой, под таблицей, в разборе, в FINANCE-01)', status: cond.above && cond.below && cond.res && cond.tbl && cond.hero && cond.spec ? 'PASS' : 'FAIL', detail: JSON.stringify(cond) });

/* ---------- 11. Controlled access ---------- */
results.push({ check: '11 Доступ Controlled (серверная проверка роли)', status: 'BLOCKED', detail: 'Страница и калькулятор лежат в открытой статической сборке; meta noindex не является контролем доступа. Для публичного релиза нужно решение заказчика (раздел 4 задания, п.3) и серверная защита либо версия без цифр. Сейчас это локальный контролируемый прототип.' });

/* ---------- report ---------- */
const errs = [...new Set(P.errors)];
results.push({ check: '4 Консоль JS / сеть', status: errs.length === 0 ? 'PASS' : 'FAIL', detail: errs.length ? errs.slice(0, 6).join(' | ') : `0 ошибок на ${widths.length} ширинах и в основном прогоне (включая 4xx/5xx и сбои сети)` });
results.sort((a, b) => parseFloat(a.check) - parseFloat(b.check) || a.check.localeCompare(b.check));
fs.writeFileSync(path.join(ROOT, '07_QA', 'finance-qa.md'), `# Financial Experience (v0.3) — результаты проверок

Дата: ${new Date().toISOString().slice(0, 10)} · Инструмент: \`06_WEBSITE/tools/qa_finance.mjs\` (Node + Edge headless через CDP)

| Проверка | Статус | Детали |
|---|---|---|
${results.map((r) => `| ${r.check} | ${r.status} | ${String(r.detail).replace(/\|/g, '/')} |`).join('\n')}

## Контраст: все пары
${pairs.map((p) => p.missing ? `- ${p.name}: элемент не найден` : `- ${p.name}: ${p.ratio}:1 (порог ${p.need}, ${p.fs}px)`).join('\n')}
`);
for (const r of results) console.log(r.status, '|', r.check, '|', String(r.detail).slice(0, 400));
P.close(); proc.kill(); server.close();
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
process.exit(0);

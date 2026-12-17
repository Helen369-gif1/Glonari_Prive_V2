// QA for site/guide.html. No dependencies: Node + system Edge/Chrome over CDP.
// Run from project root:  node 06_WEBSITE/tools/qa_guide.mjs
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
const SHOTS = path.join(ROOT, '07_QA', 'screenshots', 'guide');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-gui-'));
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(path.join(ROOT, '07_QA', 'content-audit'), { recursive: true });

const EDGES = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
const BROWSER = EDGES.find((p) => fs.existsSync(p));
if (!BROWSER) { console.error('No Edge/Chrome found'); process.exit(2); }

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/guide.html';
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
const PAGE = BASE + 'guide.html';
const GJSON = path.join(ROOT, '01_CLIENT_SOURCE', 'Glonari_Prive_Website_Package V2', 'developer', 'general-guide.json');
const PJSON = path.join(ROOT, '01_CLIENT_SOURCE', 'Glonari_Prive_Website_Package V2', 'specification', 'page-content.json');
const rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const recs = rd(GJSON).records, pg = rd(PJSON).pages.find((p) => p.id === 'guide');
const P = await openPage();
const scrollAll = async (P) => { const H = await P.ev('document.documentElement.scrollHeight'); for (let y = 0; y < H; y += 300) { await P.ev(`window.scrollTo(0,${y})`); await sleep(70); } await P.ev(`window.scrollTo(0,${H})`); await sleep(1800); };
await P.size(1440); await P.goto(PAGE);

// 1 Content audit
const dom = await P.ev(`(() => ({
  sections: [...document.querySelectorAll('main > section[data-section-id]')].map(s => s.getAttribute('data-section-id')),
  h1: document.querySelector('h1').textContent, h2: [...document.querySelectorAll('h2')].map(h => h.textContent),
  texts: [...document.querySelectorAll('[data-src]')].map(e => e.textContent.trim()),
  arts: [...document.querySelectorAll('.art')].map(a => ({ id: a.id, topic: a.dataset.topic, q: a.querySelector('.q').textContent, a: a.querySelector('.at').textContent, m: a.querySelector('.am').textContent, href: a.querySelector('.al').getAttribute('href') })),
  rowsHidden: [...document.querySelectorAll('.gui-row')].every(r => r.getAttribute('aria-hidden') === 'true'),
  rowCount: document.querySelectorAll('.gui-row').length, status: /Pending publication/.test(document.body.textContent) }))()`);
add('sections', dom.sections.length === 3 ? 'PASS' : 'FAIL', dom.sections.join(','));
add('page-content sections: ' + pg.sections.length, pg.sections.length === 3 ? 'PASS' : 'FAIL', '');
let miss = []; const joined = dom.texts.join(' ').replace(/\s+/g, ' ');
for (const s of pg.sections) { if (s.headline && !dom.texts.includes(s.headline)) miss.push(s.id + ' headline'); for (const t of s.body || []) if (!joined.includes(t.replace(/\s+/g, ' '))) miss.push(s.id + ' body: ' + t.slice(0, 60)); }
if (!joined.includes(pg.primary_cta)) miss.push('cta');
add('page-content.json copy verbatim', miss.length ? 'FAIL' : 'PASS', miss.join(' || ') || 'all matched');
let bad = [];
for (const r of recs) { const a = dom.arts.find((x) => x.id === r.id); if (!a) { bad.push('no ' + r.id); continue; }
  if (a.q !== r.question) bad.push(r.id + ' q'); if (a.a !== r.answer) bad.push(r.id + ' a');
  if (a.m !== `${r.topic} · ${r.id} · v${r.version} · 11 Dec 2026`) bad.push(r.id + ' meta'); if (a.topic !== r.topic) bad.push(r.id + ' topic'); }
add('28 records verbatim (q, a, topic, meta)', dom.arts.length === 28 && !bad.length ? 'PASS' : 'FAIL', bad.join(', ') || dom.arts.length);
add('status field not shown', dom.status ? 'FAIL' : 'PASS', '');
add('hero rows aria-hidden', dom.rowsHidden && dom.rowCount >= 2 ? 'PASS' : 'FAIL', dom.rowCount + ' rows');
const routeMap = { '/': 'index.html' }; const badLink = [];
for (const r of recs) { const a = dom.arts.find((x) => x.id === r.id); const exp = routeMap[r.related_route] || r.related_route.replace(/^\//, '') + '.html'; if (a.href !== exp) badLink.push(r.id + ':' + a.href + '!=' + exp); }
add('related links by related_route', badLink.length ? 'FAIL' : 'PASS', badLink.join(', ') || 'ok');
const nonexist = [...new Set(dom.arts.map((a) => a.href))].filter((h) => !fs.existsSync(path.join(SITE, h)));
add('related link targets exist', nonexist.length ? 'INFO' : 'PASS', nonexist.join(', ') || 'all exist');

// 2 widths
for (const w of [1920, 1440, 1024, 768, 390, 320]) {
  await P.size(w, 900); await P.goto(PAGE);
  const ov = await P.ev(`({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })`);
  add('no horizontal overflow @' + w, ov.sw <= ov.cw ? 'PASS' : 'FAIL', JSON.stringify(ov));
  await P.shot(path.join(SHOTS, `guide-${w}-top.png`));
}
// 3 behaviour @1440
await P.size(1440, 900); await P.goto(PAGE + '#PRV-WEB-G13'); await sleep(800);
add('hash opens PRV-WEB-G13', await P.ev(`document.getElementById('PRV-WEB-G13').classList.contains('open') && document.querySelector('#PRV-WEB-G13 h3 button').getAttribute('aria-expanded')==='true'`) ? 'PASS' : 'FAIL', '');
await P.shot(path.join(SHOTS, 'guide-1440-hash.png'));
await P.goto(PAGE);
await P.ev(`document.body.focus()`); await P.key('/', 'Slash', 191, '/');
add('"/" focuses search', (await P.ev(`document.activeElement.id`)) === 'gui-q' ? 'PASS' : 'FAIL', '');
const q = async (v) => { await P.ev(`(() => { const i = document.getElementById('gui-q'); i.value = ${JSON.stringify(v)}; i.dispatchEvent(new Event('input', {bubbles: true})); })()`); await sleep(150);
  return P.ev(`({ n: document.getElementById('gui-n').textContent, open: document.querySelectorAll('.art.open:not([hidden])').length, marks: document.querySelectorAll('.gui-list mark').length, empty: !document.querySelector('.gui-empty').hidden })`); };
let r = await q('nav+ price'); add('search multi-word (all words) + highlight', r.marks > 0 ? 'PASS' : 'FAIL', JSON.stringify(r));
r = await q('gpa'); add('search auto-open ≤5', r.open <= 5 && r.open > 0 && r.marks > 0 ? 'PASS' : 'FAIL', JSON.stringify(r));
await P.shot(path.join(SHOTS, 'guide-1440-search.png'));
r = await q('zzzzqq'); add('empty state', r.empty && r.n === '0' ? 'PASS' : 'FAIL', JSON.stringify(r));
r = await q(''); add('clear search restores 28', r.n === '28' ? 'PASS' : 'FAIL', JSON.stringify(r));
await P.ev(`document.querySelector('.gui-rail button[data-topic="Owners"]').click()`); await sleep(200);
add('topic filter Owners = 4', (await P.ev(`document.getElementById('gui-n').textContent`)) === '4' ? 'PASS' : 'FAIL', '');
await P.ev(`document.querySelector('.gui-rail button[data-topic=""]').click()`); await sleep(100);
// 4 fonts
await P.goto(PAGE); await scrollAll(P);
const fonts = await P.ev(`[...new Set([...document.querySelectorAll('body *')].filter(e => e.offsetParent !== null || e.closest('.gui-row')).map(e => getComputedStyle(e).fontFamily.split(',')[0].trim().replace(/["']/g, '')))]`);
add('fonts only Georgia/Arial', fonts.every((f) => /^(Georgia|Arial)$/.test(f)) ? 'PASS' : 'FAIL', fonts.join(','));
// 5 motion + replay
const anim = await P.ev(`getComputedStyle(document.querySelector('.gui-track')).animationName`);
add('hero rows animate', anim === 'guiRow' ? 'PASS' : 'FAIL', anim);
await P.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await P.goto(PAGE);
add('reduced motion: rows static', (await P.ev(`getComputedStyle(document.querySelector('.gui-track')).animationName`)) === 'none' ? 'PASS' : 'FAIL', '');
await P.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
await P.goto(PAGE); await scrollAll(P);
const inN = await P.ev(`document.querySelectorAll('.gui-rv.in').length + '/' + document.querySelectorAll('.gui-rv').length`);
await P.ev(`window.scrollTo(0,0)`); await sleep(1500);
const inUp = await P.ev(`document.querySelectorAll('.gui-rv.in').length`);
add('reveal in then replay on scroll back up', 'INFO', `in after scroll: ${inN}; after back to top: ${inUp}`);
await P.size(1440, 900); await P.ev(`document.getElementById('gui-03').scrollIntoView()`); await sleep(1500); await P.shot(path.join(SHOTS, 'guide-1440-closing.png'));
const imgOk = await P.ev(`(() => { const i = document.querySelector('.gui-close-ph img'); return !!i && i.complete && i.naturalWidth > 0; })()`);
add('closing photo loads', imgOk ? 'PASS' : 'FAIL', '');
await P.ev(`document.querySelector('#gui-03 [data-gia-open]').click()`); await sleep(300);
add('Ask Gia button opens panel', (await P.ev(`!document.getElementById('gia-panel').hidden`)) ? 'PASS' : 'FAIL', '');
// mobile chips
await P.size(390, 800); await P.goto(PAGE); await P.ev(`document.getElementById('gui-02').scrollIntoView()`); await sleep(800); await P.shot(path.join(SHOTS, 'guide-390-kb.png'));
add('console/network errors', P.errors.length ? 'FAIL' : 'PASS', P.errors.join(' | ') || 'none');
const fails = results.filter((x) => x.status === 'FAIL').length;
fs.writeFileSync(path.join(ROOT, '07_QA', 'guide-qa.md'), `# QA: Experience Guide (/guide.html)\n\nGenerated by 06_WEBSITE/tools/qa_guide.mjs (Node + Edge via CDP). ${new Date().toISOString().slice(0, 10)}\n\n| Check | Status | Detail |\n|---|---|---|\n` + results.map((x) => `| ${x.check} | ${x.status} | ${String(x.detail).replace(/\|/g, '/').slice(0, 200)} |`).join('\n') + `\n\nFAIL: ${fails}\n`);
P.close(); proc.kill(); server.close(); console.log('done, fails=' + fails); process.exit(0);

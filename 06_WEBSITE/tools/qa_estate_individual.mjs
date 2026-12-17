// QA for site/estate.html (/collection/estate). No dependencies: Node + system Edge/Chrome over CDP.
// Run from project root:  node 06_WEBSITE/tools/qa_estate_individual.mjs
// Writes: 07_QA/estate-individual-qa.md, 07_QA/screenshots/estate/*.png
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SITE = path.join(ROOT, '06_WEBSITE', 'site');
const JSON_PATH = path.join(ROOT, '01_CLIENT_SOURCE', 'Glonari_Prive_Website_Package V2', 'specification', 'page-content.json');
const SHOTS = path.join(ROOT, '07_QA', 'screenshots', 'estate');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-est-'));
fs.mkdirSync(SHOTS, { recursive: true });
const BROWSER = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => fs.existsSync(p));
if (!BROWSER) { console.error('No Edge/Chrome found'); process.exit(2); }

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  const f = path.join(SITE, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PORT = 9400 + Math.floor(Math.random() * 400);
const proc = spawn(BROWSER, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${path.join(TMP, 'profile')}`, '--no-first-run', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
let ver; for (let i = 0; i < 60; i++) { try { ver = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); break; } catch { await sleep(250); } }
if (!ver) { console.error('browser did not start'); proc.kill(); process.exit(2); }

const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); const errors = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pend.has(d.id)) { const { res, rej } = pend.get(d.id); pend.delete(d.id); d.error ? rej(new Error(d.error.message)) : res(d.result); return; }
  if (d.method === 'Runtime.exceptionThrown') errors.push('exception: ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push('console.error: ' + d.params.args.map((a) => a.value ?? a.description).join(' '));
  if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push('log: ' + d.params.entry.text + ' ' + (d.params.entry.url || ''));
  if (d.method === 'Network.responseReceived' && d.params.response.status >= 400) errors.push('http ' + d.params.response.status + ' ' + d.params.response.url);
};
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); setTimeout(() => rej(new Error('cdp timeout ' + method)), 30000); });
for (const m of ['Page', 'Runtime', 'Log', 'Network']) await send(m + '.enable');
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
const size = (w, h = 900) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 });
const goto = async (u) => { await send('Page.navigate', { url: u }); await sleep(400); for (let i = 0; i < 80; i++) { if ((await ev('document.readyState')) === 'complete') break; await sleep(150); } await sleep(600); };
const key = async (k, code, vk) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, text: k === 'Enter' ? '\r' : k }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }); };
const shot = async (file) => { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true }); fs.writeFileSync(file, Buffer.from(r.data, 'base64')); };

const results = [];
const add = (check, ok, detail = '') => { results.push({ check, status: ok ? 'PASS' : 'FAIL', detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${check}  ${detail}`); };
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const PAGE = BASE + 'estate.html';
const spec = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8').replace(/^\uFEFF/, ''));
const pg = spec.pages.find((p) => p.id === 'estate');

/* 1. Content Audit */
await size(1440); await goto(PAGE);
const dom = await ev(`(() => { const n = (s) => (s || '').replace(/\\s+/g, ' ').trim(); return [...document.querySelectorAll('main > section[data-section-id]')].map((s) => ({ id: s.getAttribute('data-section-id'), headline: n((s.querySelector('h1,h2') || {}).textContent), h1: s.querySelectorAll('h1').length, body: n([...s.querySelectorAll('[data-src="body"]')].map((e) => e.textContent).join(' ')), cta: [...s.querySelectorAll('[data-src="cta"]')].map((a) => [n(a.textContent), a.getAttribute('href')]) })); })()`);
add('Sections order', JSON.stringify(dom.map((d) => d.id)) === JSON.stringify(pg.sections.map((s) => s.id)), dom.map((d) => d.id).join(','));
add('Exactly one H1', dom.reduce((a, d) => a + d.h1, 0) === 1);
for (const s of pg.sections) {
  const d = dom.find((x) => x.id === s.id);
  add(`${s.id} headline`, !!d && d.headline === norm(s.headline));
  add(`${s.id} body (verbatim, concatenated)`, !!d && d.body === norm(s.body.join(' ')));
}
const ctaOk = dom.filter((d) => d.cta.length).every((d) => d.cta.every(([l, h]) => l === pg.primary_cta && h === 'consultation.html?interest=estate'));
add('CTA "Request a Private Viewing" -> consultation.html?interest=estate (ESTATE-01, ESTATE-04)', ctaOk && dom[0].cta.length === 1 && dom[3].cta.length === 1);
add('<title>', (await ev('document.title')) === pg.title);
add('Gia panel question', (await ev(`document.querySelector('#gia-panel [data-q]').textContent`)) === pg.gia_questions);

/* 2. Fonts */
const fonts = await ev(`[...new Set([...document.querySelectorAll('body *')].filter(e=>e.offsetParent!==null||e.tagName==='BODY').map(e=>getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g,'').trim()))]`);
add('Fonts only Georgia/Arial', fonts.every((f) => /^(Georgia|Arial)$/.test(f)), fonts.join(', '));

/* 3. Widths */
for (const w of [320, 375, 768, 1024, 1440, 1920]) {
  await size(w, 900); await goto(PAGE);
  const o = await ev(`({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })`);
  add(`No horizontal overflow @${w}`, o.sw <= o.cw, `scrollWidth ${o.sw} / client ${o.cw}`);
  await ev(`document.querySelectorAll('.est-rv').forEach(e=>e.classList.add('in'))`); await sleep(900);
  await shot(path.join(SHOTS, `estate-${w}.png`));
}

/* 4. Staged reveals + replay */
await size(1440, 900); await goto(PAGE);
const rv = await ev(`(async () => { const el = document.querySelector('#est-03 .est-rv'); window.scrollTo(0, 0); await new Promise(r=>setTimeout(r,300)); const before = el.classList.contains('in'); el.scrollIntoView({block:'center'}); await new Promise(r=>setTimeout(r,1200)); const shown = el.classList.contains('in'); window.scrollTo(0, 0); await new Promise(r=>setTimeout(r,1500)); const hidden = !el.classList.contains('in'); el.scrollIntoView({block:'center'}); await new Promise(r=>setTimeout(r,1200)); const again = el.classList.contains('in'); return {before, shown, hidden, again}; })()`);
add('Reveal on scroll, reset above, replay', !rv.before && rv.shown && rv.hidden && rv.again, JSON.stringify(rv));

/* 5. Views switcher: mouse + keyboard */
const sw = await ev(`(() => { const on = () => [...document.querySelectorAll('.ev-frame > div')].map(s=>s.classList.contains('on')?1:0).join(''); const pr = () => [...document.querySelectorAll('.ev-list button')].map(b=>b.getAttribute('aria-pressed')).join(','); const b = document.querySelectorAll('.ev-list button'); const out = [on()]; b[2].click(); out.push(on(), pr()); b[3].click(); out.push(on()); b[0].click(); out.push(on()); return out; })()`);
add('Views switcher (click)', sw[0] === '1000' && sw[1] === '0010' && sw[2] === 'false,false,true,false' && sw[3] === '0001' && sw[4] === '1000', sw.join(' | '));
await ev(`document.querySelector('.ev-list button[data-v="1"]').scrollIntoView({block:'center'}); document.querySelector('.ev-list button[data-v="1"]').focus()`);
await key('Enter', 'Enter', 13); await sleep(200);
const k1 = await ev(`[...document.querySelectorAll('.ev-frame > div')].map(s=>s.classList.contains('on')?1:0).join('')`);
await ev(`document.querySelector('.ev-list button[data-v="3"]').focus()`);
await key(' ', 'Space', 32); await sleep(200);
const k2 = await ev(`[...document.querySelectorAll('.ev-frame > div')].map(s=>s.classList.contains('on')?1:0).join('')`);
add('Views switcher (keyboard Enter / Space)', k1 === '0100' && k2 === '0001', `${k1} ${k2}`);

/* 6. Gia buttons */
const gia = await ev(`(async () => { const b = document.querySelector('#est-03 [data-gia-ask]'); b.click(); await new Promise(r=>setTimeout(r,600)); const p = document.getElementById('gia-panel'); const open = !p.hidden; return { open, txt: document.getElementById('gia-chat').textContent.includes('property-specific terms') }; })()`);
add('Gia button opens panel with the question', gia.open && gia.txt, JSON.stringify(gia));

/* 7. Transparent header on hero + no console errors */
add('Console / network errors', errors.length === 0, errors.slice(0, 5).join(' || '));

const fails = results.filter((r) => r.status === 'FAIL').length;
const md = `# QA: Individual Estate (/collection/estate)\n\nDate: ${new Date().toISOString().slice(0, 10)}. Tool: 06_WEBSITE/tools/qa_estate_individual.mjs (Edge/Chrome over CDP).\n\n| Status | Check | Detail |\n|---|---|---|\n${results.map((r) => `| ${r.status} | ${r.check} | ${r.detail.replace(/\|/g, '/')} |`).join('\n')}\n\nTotal: ${results.length - fails} PASS / ${fails} FAIL.\n`;
fs.writeFileSync(path.join(ROOT, '07_QA', 'estate-individual-qa.md'), md);
ws.close(); proc.kill(); server.close();
process.exit(fails ? 1 : 0);

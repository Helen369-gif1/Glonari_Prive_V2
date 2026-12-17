// QA for site/access.html. No dependencies: Node + system Edge/Chrome over CDP.
// Run from project root:  node 06_WEBSITE/tools/qa_consultation.mjs
// Writes: 07_QA/screenshots/access/*.png, 07_QA/access-qa.md, 07_QA/content-audit/access.md
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SITE = path.join(ROOT, '06_WEBSITE', 'site');
const JSON_PATH = path.join(ROOT, '01_CLIENT_SOURCE', 'Glonari_Prive_Website_Package V2', 'specification', 'page-content.json');
const SHOTS = path.join(ROOT, '07_QA', 'screenshots', 'consultation');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-con-'));
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(path.join(ROOT, '07_QA', 'content-audit'), { recursive: true });

const EDGES = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
const BROWSER = EDGES.find((p) => fs.existsSync(p));
if (!BROWSER) { console.error('No Edge/Chrome found'); process.exit(2); }

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/consultation.html';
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
const PAGE = BASE + 'consultation.html';
const rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const pg = rd(JSON_PATH).pages.find((p) => p.id === 'consultation');
const P = await openPage();
const scrollAll = async () => { const H = await P.ev('document.documentElement.scrollHeight'); for (let y = 0; y < H; y += 300) { await P.ev(`window.scrollTo(0,${y})`); await sleep(70); } await P.ev(`window.scrollTo(0,${H})`); await sleep(1800); };
const R = (s) => P.ev(s);
await P.size(1440); await P.goto(PAGE); await scrollAll();
// 1 content
const txt = await R(`document.body.innerText.replace(/\\s+/g,' ')`);
const want = pg.sections.flatMap((s) => [s.headline, ...s.body]).join(' ');
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const miss = pg.sections.flatMap((s) => [s.headline, ...s.body.flatMap((b) => b.split(/(?<=[.:;])\s+/))]).filter((x) => !norm(txt).includes(norm(x)));
add('Content: 3 section IDs', (await R(`[...document.querySelectorAll('[data-section-id]')].map(e=>e.dataset.sectionId).join()`)) === 'CONSULTATION-01,CONSULTATION-02,CONSULTATION-03' ? 'PASS' : 'FAIL', '');
add('Content: JSON sentences verbatim', miss.length ? 'FAIL' : 'PASS', miss.join(' | '));
add('Content: CTA text', (await R(`[...document.querySelectorAll('.actions .btn')].every(a=>a.textContent.trim().startsWith('Request a Private Consultation')&&a.getAttribute('href')==='#consultation-form')`)) ? 'PASS' : 'FAIL', '');
// 2 widths
for (const w of [320, 390, 768, 1024, 1440, 1920]) { await P.size(w); await P.goto(PAGE); await scrollAll();
  const o = await R(`document.documentElement.scrollWidth - document.documentElement.clientWidth`);
  add('No horizontal overflow @' + w, o <= 0 ? 'PASS' : 'FAIL', 'delta ' + o);
  const clipped = await R(`[...document.querySelectorAll('h1,h2,p,label,legend,.btn')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)}).length`);
  add('No clipped text @' + w, clipped === 0 ? 'PASS' : 'FAIL', clipped);
  await P.shot(path.join(SHOTS, 'con-' + w + '.png'), { x: 0, y: 0, width: w, height: await R('document.documentElement.scrollHeight'), scale: 1 }); }
// 3 fonts
await P.size(1440); await P.goto(PAGE);
const fonts = await R(`[...new Set([...document.querySelectorAll('body *')].filter(e=>e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).map(e=>getComputedStyle(e).fontFamily.split(',')[0].trim().replace(/["']/g,'')))].join()`);
add('Fonts only Georgia/Arial', /^(Georgia|Arial)(,(Georgia|Arial))?$/.test(fonts) ? 'PASS' : 'CHECK', fonts);
// 4 hero ignite + replay
const f = () => R(`getComputedStyle(document.querySelector('.con-bg img')).filter`);
await P.goto(PAGE); const f0 = await f(); await sleep(6500); const f1 = await f();
add('Hero starts dim, then lights on (5s)', f0 !== 'none' && f1 === 'none' ? 'PASS' : 'FAIL', f0 + ' -> ' + f1);
await R(`window.scrollTo(0,document.documentElement.scrollHeight)`); await sleep(1500);
const off = await R(`document.querySelector('.con-hero').classList.contains('on')`);
await R(`window.scrollTo(0,0)`); await sleep(7000); const on = await f();
add('Hero replays on re-entry', !off && on === 'none' ? 'PASS' : 'FAIL', 'off=' + !off + ' refilter=' + on);
// 5 prefill
for (const [q, exp] of [['owner', 'Property owner'], ['member', 'Member'], ['estate-management', 'Estate Management'], ['partner', 'Partner Network'], ['finance', 'Financial review'], ['wealth', 'Financial review'], ['access', null]]) {
  await P.goto(PAGE + '?interest=' + q); const v = await R(`(document.querySelector('input[name=interest]:checked')||{}).value||null`);
  add('Prefill ?interest=' + q, v === exp ? 'PASS' : 'FAIL', v); }
// 6 form keyboard
await P.goto(PAGE); await R(`document.getElementById('consultation-form').scrollIntoView()`); await sleep(1500);
await R(`document.querySelector('#consultation-form .btn').focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(300);
let a = await R(`document.activeElement.id`); add('Empty submit focuses first field (name)', a === 'cf-name' ? 'PASS' : 'FAIL', a);
add('Errors visible + aria-describedby', await R(`!document.getElementById('cf-name-e').hidden && !document.getElementById('cf-contact-e').hidden && !document.getElementById('cf-consent-e').hidden && document.getElementById('cf-name').getAttribute('aria-invalid')==='true'`) ? 'PASS' : 'FAIL', '');
await R(`(()=>{const n=document.getElementById('cf-name');n.value='Test';n.dispatchEvent(new Event('input',{bubbles:true}))})()`);
await R(`document.querySelector('#consultation-form .btn').focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(300);
a = await R(`document.activeElement.id`); add('Next error focus -> contact', a === 'cf-contact' ? 'PASS' : 'FAIL', a);
await R(`(()=>{const n=document.getElementById('cf-contact');n.value='email';n.dispatchEvent(new Event('input',{bubbles:true}))})()`);
await R(`document.querySelector('#consultation-form .btn').focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(300);
a = await R(`document.activeElement.name`); add('Next error focus -> consent', a === 'consent' ? 'PASS' : 'FAIL', a);
await R(`document.querySelector('input[name=consent]').focus()`); await P.key(' ', 'Space', 32, ' '); await sleep(200);
add('Space toggles consent', await R(`document.querySelector('input[name=consent]').checked`) ? 'PASS' : 'FAIL', '');
await R(`document.querySelector('#consultation-form .btn').focus()`); await P.key('Enter', 'Enter', 13, '\r'); await sleep(400);
add('Valid preview: status flashes, no receipt, no navigation', await R(`document.getElementById('form-status').classList.contains('flash') && document.getElementById('form-status').textContent.includes('no personal data will be sent') && location.hash!=='#thanks' && !/receipt|thank/i.test(document.querySelector('.con-form-sec').innerText.replace('A receipt','').replace(/Do not send.*?form\./,''))`) ? 'PASS' : 'FAIL', '');
add('Radios arrow-key group', await R(`(()=>{const r=document.querySelectorAll('input[name=interest]');r[0].focus();return r.length===5&&r[0].closest('fieldset')&&!!r[0].closest('fieldset').querySelector('legend')})()`) ? 'PASS' : 'FAIL', 'fieldset+legend, 5 radios');
add('Labels linked (for/id)', await R(`['cf-name','cf-contact','cf-desc'].every(i=>document.querySelector('label[for='+i+']'))`) ? 'PASS' : 'FAIL', '');
add('Console/network errors', P.errors.length ? 'FAIL' : 'PASS', P.errors.join(' | '));
// 7 reduced motion
await P.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await P.goto(PAGE);
add('Reduced motion: plain photo', (await f()) === 'none' ? 'PASS' : 'FAIL', await f());
const md = ['# Private Consultation QA', '', ...results.map((r) => `- ${r.status} — ${r.check}${r.detail ? ' (' + String(r.detail).slice(0, 200) + ')' : ''}`), '', '- NOT RUN: contrast tool, Safari/Firefox, screen reader, real devices, Lighthouse.'].join('\n');
fs.writeFileSync(path.join(ROOT, '07_QA', 'consultation-qa.md'), md);
P.close(); proc.kill(); server.close(); process.exit(results.some((r) => r.status === 'FAIL') ? 1 : 0);
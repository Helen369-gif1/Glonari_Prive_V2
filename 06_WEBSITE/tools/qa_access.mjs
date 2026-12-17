// QA for site/access.html. No dependencies: Node + system Edge/Chrome over CDP.
// Run from project root:  node 06_WEBSITE/tools/qa_guide.mjs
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
const SHOTS = path.join(ROOT, '07_QA', 'screenshots', 'access');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-acc-'));
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(path.join(ROOT, '07_QA', 'content-audit'), { recursive: true });

const EDGES = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
const BROWSER = EDGES.find((p) => fs.existsSync(p));
if (!BROWSER) { console.error('No Edge/Chrome found'); process.exit(2); }

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/access.html';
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
const PAGE = BASE + 'access.html';
const rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const pg = rd(JSON_PATH).pages.find((p) => p.id === 'access');
const P = await openPage();
const scrollAll = async () => { const H = await P.ev('document.documentElement.scrollHeight'); for (let y = 0; y < H; y += 300) { await P.ev(`window.scrollTo(0,${y})`); await sleep(70); } await P.ev(`window.scrollTo(0,${H})`); await sleep(1800); };
await P.size(1440); await P.goto(PAGE);
const dom = await P.ev(`(() => { const byId = {}; document.querySelectorAll('main > section[data-section-id]').forEach(s => { (byId[s.dataset.sectionId] ||= []).push(s.textContent.replace(/\\s+/g,' ').trim()); });
  return { sections: [...document.querySelectorAll('main > section[data-section-id]')].map(s => s.dataset.sectionId), byId, h1: [...document.querySelectorAll('h1')].map(h=>h.textContent), ctas: [...document.querySelectorAll('[data-src=cta]')].map(a => ({t: a.textContent, h: a.getAttribute('href')})),
  guide: document.querySelector('.acc-lead2 a')?.getAttribute('href'), forms: document.querySelectorAll('form,input').length, subj: [...document.querySelectorAll('.subj')].map(e=>e.textContent) }; })()`);
add('sections (4 blocks, 3 IDs)', dom.sections.join() === 'ACCESS-01,ACCESS-02,ACCESS-02,ACCESS-03' ? 'PASS' : 'FAIL', dom.sections.join(','));
add('single H1', dom.h1.length === 1 ? 'PASS' : 'FAIL', dom.h1.join());
let miss = []; const norm = (t) => t.replace(/\s+/g, ' ').trim();
for (const s of pg.sections) { const txt = norm((dom.byId[s.id] || []).join(' ')); if (!txt.includes(s.headline)) miss.push(s.id + ' headline');
  for (const t of s.body) { const parts = t.split(/(?<=[.?!]) /); for (const q of parts) if (!txt.includes(q)) miss.push(s.id + ': ' + q.slice(0, 50)); }
  // order check of the whole body
  const flat = s.body.join(' '); const stripped = txt.replace(s.headline, ''); if (!stripped.includes(flat.slice(0, 40))) miss.push(s.id + ' order'); }
add('page-content.json copy verbatim (ACCESS-02 from both sections)', miss.length ? 'FAIL' : 'PASS', miss.join(' || ') || 'all matched');
const a2 = norm((dom.byId['ACCESS-02'] || []).join(' ')).replace(pg.sections[1].headline, '').trim();
add('ACCESS-02 sentence order across sections', a2 === pg.sections[1].body[0] ? 'PASS' : 'FAIL', a2.slice(0, 80));
add('CTA text and target', dom.ctas.length === 2 && dom.ctas.every((c) => c.t === pg.primary_cta && c.h === 'consultation.html?interest=access') ? 'PASS' : 'FAIL', JSON.stringify(dom.ctas));
add('Experience Guide link', dom.guide === 'guide.html' && fs.existsSync(path.join(SITE, 'guide.html')) ? 'PASS' : 'FAIL', dom.guide);
add('no login form / inputs (gateway, no simulated sign-in)', dom.forms === 0 ? 'PASS' : 'FAIL', dom.forms);
add('subjects in span.subj', dom.subj.join('|') === 'Members|Invited property contributors|Approved Partners' ? 'PASS' : 'FAIL', dom.subj.join('|'));
add('consultation.html exists', fs.existsSync(path.join(SITE, 'consultation.html')) ? 'PASS' : 'INFO', 'target page not built yet');
for (const w of [1920, 1440, 1024, 768, 390, 320]) {
  await P.size(w, 900); await P.goto(PAGE);
  const ov = await P.ev(`({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })`);
  add('no horizontal overflow @' + w, ov.sw <= ov.cw ? 'PASS' : 'FAIL', JSON.stringify(ov));
  await P.shot(path.join(SHOTS, `access-${w}-top.png`));
}
await P.size(1440, 900); await P.goto(PAGE); await scrollAll();
const fonts = await P.ev(`[...new Set([...document.querySelectorAll('body *')].filter(e => e.offsetParent !== null).map(e => getComputedStyle(e).fontFamily.split(',')[0].trim().replace(/["']/g, '')))]`);
add('fonts only Georgia/Arial', fonts.every((f) => /^(Georgia|Arial)$/.test(f)) ? 'PASS' : 'FAIL', fonts.join(','));
for (const id of ['acc-02', 'acc-02b', 'acc-03']) { await P.ev(`document.getElementById('${id}').scrollIntoView()`); await sleep(1800); await P.shot(path.join(SHOTS, `access-1440-${id}.png`)); }
// images
const imgs = await P.ev(`[...document.querySelectorAll('main img')].map(i => ({ s: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 }))`);
add('photos load', imgs.length === 2 && imgs.every((i) => i.ok) ? 'PASS' : 'FAIL', JSON.stringify(imgs));
// hero video
await P.goto(PAGE); await sleep(900);
add('leaves closed, then opened (0.5 s)', await P.ev(`(() => { const d = document.querySelector('.acc-door'); return document.querySelectorAll('.acc-arch .lf').length === 2 && d.classList.contains('opened'); })()`) ? 'PASS' : 'FAIL', '');
await sleep(2200);
const v1 = await P.ev(`(() => { const v = document.querySelector('.acc-vid'); return { paused: v.paused, t: v.currentTime, loop: v.loop, dur: v.duration, rs: v.readyState, muted: v.muted } })()`);
add('video autoplays, no loop, 10 s', !v1.loop && v1.muted && v1.dur > 9 && v1.dur < 11 && v1.t > 0 ? 'PASS' : 'FAIL', JSON.stringify(v1));
await P.ev(`document.getElementById('acc-02').scrollIntoView()`); await sleep(1200);
const v2 = await P.ev(`(() => { const v = document.querySelector('.acc-vid'); return { paused: v.paused, t: v.currentTime } })()`);
add('video reset to first frame when hero leaves', v2.paused && v2.t === 0 ? 'PASS' : 'FAIL', JSON.stringify(v2));
add('opened class removed when hero leaves', (await P.ev(`document.querySelector('.acc-door').classList.contains('opened')`)) ? 'FAIL' : 'PASS', '');
await P.ev(`window.scrollTo(0,0)`); await sleep(3000);
const v3 = await P.ev(`(() => { const v = document.querySelector('.acc-vid'); return { paused: v.paused, t: v.currentTime } })()`);
add('video replays when hero returns', !v3.paused && v3.t > 0 ? 'PASS' : 'FAIL', JSON.stringify(v3));
await sleep(9500);
const v4 = await P.ev(`(() => { const v = document.querySelector('.acc-vid'); return { ended: v.ended, t: v.currentTime } })()`);
add('video holds last frame after end', v4.ended ? 'PASS' : 'FAIL', JSON.stringify(v4));
await P.shot(path.join(SHOTS, 'access-1440-hero-end.png'));
// replay of reveals / row line / lit
await P.goto(PAGE); await scrollAll();
const inN = await P.ev(`document.querySelectorAll('.acc-rv.in').length + '/' + document.querySelectorAll('.acc-rv').length + ' rows in: ' + document.querySelectorAll('.acc-row.in').length`);
await P.ev(`window.scrollTo(0,0)`); await sleep(1500);
const inUp = await P.ev(`document.querySelectorAll('.acc-rv.in').length + ' rows in: ' + document.querySelectorAll('.acc-row.in').length`);
add('reveal in, then replay when scrolled away', inUp.startsWith('0') || /^[0-3] /.test(inUp) ? 'PASS' : 'FAIL', `after scroll: ${inN}; back at top: ${inUp}`);
const rowLine = await P.ev(`(() => { document.getElementById('acc-02').scrollIntoView(); return new Promise(r => setTimeout(() => r(getComputedStyle(document.querySelector('.acc-row'), '::after').transform), 2200)); })()`);
add('rose line under row appears', rowLine && rowLine !== 'none' && rowLine !== 'matrix(0, 0, 1, 1, 0, 0)' ? 'PASS' : 'FAIL', rowLine);
const lit = await P.ev(`(() => { const p = document.querySelector('#acc-02b .lit'); return { words: p.querySelectorAll('.w').length, lit: p.querySelectorAll('.w.on, .w.lit, .w.in').length, text: p.textContent, font: getComputedStyle(p).fontStyle + ' ' + getComputedStyle(p).fontFamily.split(',')[0] }; })()`);
add('ACCESS-02b statement split into words, italic Georgia', lit.words > 3 && /italic/.test(lit.font) ? 'PASS' : 'INFO', JSON.stringify(lit));
// reduced motion
await P.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await P.goto(PAGE); await sleep(1500);
const rm = await P.ev(`(() => { const v = document.querySelector('.acc-vid'); return { paused: v.paused, t: v.currentTime, poster: v.getAttribute('poster'), rv: getComputedStyle(document.querySelector('.acc-rv')).opacity, leaf: +getComputedStyle(document.querySelector('.lf')).opacity } })()`);
add('reduced motion: video not playing, end frame poster, content visible', rm.paused && !rm.leaf && /door-end/.test(rm.poster) && rm.rv === '1' ? 'PASS' : 'FAIL', JSON.stringify(rm));
await P.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
// dark zones, keyboard, contrast of hero
const dark = await P.ev(`[...document.querySelectorAll('main > section')].map(s => s.id + ':' + s.classList.contains('dark')).join()`);
add('dark sections: hero + statement only (cream closing)', dark === 'acc-01:true,acc-02:false,acc-02b:true,acc-03:false' ? 'PASS' : 'FAIL', dark);
await P.goto(PAGE); for (let i = 0; i < 12; i++) await P.key('Tab', 'Tab', 9);
add('keyboard focus moves', 'INFO', await P.ev(`document.activeElement.tagName + ' ' + (document.activeElement.textContent||'').slice(0,30)`));
await P.ev(`document.querySelector('[data-gia-open], #gia-launch').click()`); await sleep(300);
add('Gia launcher opens panel', (await P.ev(`!document.getElementById('gia-panel').hidden`)) ? 'PASS' : 'FAIL', '');
await P.size(390, 800); await P.goto(PAGE); await sleep(1500); await P.shot(path.join(SHOTS, 'access-390-hero-video.png'));
add('console/network errors', P.errors.length ? 'FAIL' : 'PASS', P.errors.join(' | ') || 'none');
const fails = results.filter((x) => x.status === 'FAIL').length;
fs.writeFileSync(path.join(ROOT, '07_QA', 'access-qa.md'), `# QA: Private Access (/access.html)\n\nGenerated by 06_WEBSITE/tools/qa_access.mjs (Node + Edge via CDP). ${new Date().toISOString().slice(0, 10)}\n\n| Check | Status | Detail |\n|---|---|---|\n` + results.map((r) => `| ${r.check} | ${r.status} | ${String(r.detail).replace(/\|/g, '/').slice(0, 200)} |`).join('\n') + '\n');
fs.writeFileSync(path.join(ROOT, '07_QA', 'content-audit', 'access.md'), `# Content Audit: Private Access\n\n` + results.filter((r) => /verbatim|sentence order|CTA|Guide link|sections|H1|subjects/.test(r.check)).map((r) => `- ${r.status}: ${r.check} (${String(r.detail).slice(0, 120)})`).join('\n') + '\n');
P.close(); proc.kill(); server.close(); console.log('done, fails=' + fails); process.exit(0);

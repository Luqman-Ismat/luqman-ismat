// One headless Chrome, one page, then closed. node shots/shoot.mjs <width> <height> <what...>  what: p=0.31 | y=<screens> | end | fps
import { spawn } from 'node:child_process'; import { writeFileSync, mkdtempSync, mkdirSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, dirname } from 'node:path';
const [W, H, ...what] = process.argv.slice(2), dir = dirname(new URL(import.meta.url).pathname), port = 9333;
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--use-angle=metal', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'shot-'))}`, `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
const wait = ms => new Promise(r => setTimeout(r, ms)); let t; for (let i = 0; i < 40 && !t; i++) { await wait(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); } catch {} }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const cb = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) cb[m.id](m.result ?? m.error); else if (m.method === 'Runtime.exceptionThrown') console.log('ERR', m.params.exceptionDetails.exception?.description); else if (m.method === 'Runtime.consoleAPICalled') console.log(m.params.type, ...m.params.args.map(a => a.value)); };
const send = (method, params = {}) => new Promise(r => { cb[++id] = r; ws.send(JSON.stringify({ id, method, params })); }), run = async e => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.value;
const snap = async n => { const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); writeFileSync(join(dir, n + '.jpg'), Buffer.from(r.data, 'base64')); };
try {
  await send('Page.enable'); await send('Runtime.enable'); await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 1, mobile: +W < 800 });
  const url = (process.env.SITE || 'http://localhost:3206/') + (process.env.PAGE || 'index.html'), open = async q => { await send('Page.navigate', { url: url + q + (process.env.REC ? (q ? '&' : '?') + 'rec' : '') }); for (let i = 0; i < 40; i++) { await wait(200); if (await run('document.documentElement.dataset.ready')) break; } await wait(700); };
  let live = false;
  for (const w of what) {
    if (w.startsWith('film=')) {   // records the scene to numbered PNGs
      const out = w.slice(5); mkdirSync(out, { recursive: true }); await open('?p=0'); const { intro, scroll } = await run('__film.REC');
      for (let i = 0; i < intro + scroll; i++) { const d = await run(i < intro ? `__film.grab(0,${i / (intro - 1)})` : `__film.grab(${(i - intro) / (scroll - 1)},1)`); writeFileSync(join(out, String(i).padStart(4, '0') + '.png'), Buffer.from(d.split(',')[1], 'base64')); }
      console.log('frames', intro + scroll); continue; }
    if (w.startsWith('p=')) { if (!live) { await open('?' + w); live = true; } await run(`__film.hold='${w.slice(2)}'`); await wait(350); await snap(`${W}-${w.replace('=', '')}`); continue; }
    if (live !== 2) { await open(''); await wait(3600); live = 2; }
    if (w.startsWith('y=')) { await run(`document.documentElement.style.scrollBehavior='auto';scrollTo(0,innerHeight*${w.slice(2)})`); await wait(1000); await snap(`${W}-y${w.slice(2)}`); }
    if (w === 'end') { await run(`scrollTo(0,1e7)`); await wait(1800); await snap(`${W}-end`); }
    if (w.startsWith('at=')) { await run(`document.documentElement.style.scrollBehavior='auto';document.getElementById('${w.slice(3)}').scrollIntoView()`); await wait(1900); await snap(`${W}-at-${w.slice(3)}`); }
    if (w.startsWith('js=')) { console.log(w.slice(3,60), JSON.stringify(await run(w.slice(3)))); await wait(500); }
    if (w.startsWith('snap=')) await snap(`${W}-${w.slice(5)}`);
    if (w === 'mouse') { for (let i = 0; i < 30; i++) { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: +W * .2 + i * 12, y: H * .45 }); await wait(30); } await wait(300); await snap(`${W}-mouse`); }
    if (w === 'fps') console.log('fps', JSON.stringify(await run(`new Promise(d=>{document.documentElement.style.scrollBehavior='auto';let t=[],a=performance.now(),s=a;(function f(n){t.push(n-a);a=n;scrollTo(0,(n-s)/4000*innerHeight*10.5);n-s<4000?requestAnimationFrame(f):(t.sort((x,y)=>x-y),d({frames:t.length,median:t[t.length>>1],p95:t[t.length*.95|0],max:t.at(-1)}))})(a)})`)));
  }
} finally { ch.kill(); }
process.exit(0);

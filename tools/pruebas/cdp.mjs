// Mini cliente del protocolo DevTools para probar la web en Edge/Chrome headless (sin dependencias, Node 22+).
// Uso desde la carpeta del proyecto:
//   node tools/pruebas/e2e-reserva.mjs escritorio     (o "movil")
//   node tools/pruebas/break-ui.mjs
//   node tools/pruebas/capturar.mjs index.html ambos   -> capturas en tools/pruebas/capturas/
import { spawn } from 'node:child_process';
import { readFileSync, existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const EDGE = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  process.env.CHROME_PATH
].find((p) => p && existsSync(p));
if (!EDGE) throw new Error('No encontré Edge ni Chrome. Define la variable CHROME_PATH.');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function lanzar({ ancho = 1440, alto = 900, movil = false, dsf = 1, perfil }) {
  const dir = perfil || join(process.env.TEMP, 'ebp-edge-' + process.pid + '-' + Date.now());
  mkdirSync(dir, { recursive: true });
  const proc = spawn(EDGE, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--allow-file-access-from-files', 'about:blank'
  ], { stdio: 'ignore' });

  const portFile = join(dir, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !existsSync(portFile); i++) await sleep(100);
  if (!existsSync(portFile)) throw new Error('Edge no abrió el puerto de depuración');
  const port = readFileSync(portFile, 'utf8').split(/\r?\n/)[0];

  let lista = [];
  for (let i = 0; i < 50; i++) {
    try { lista = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (lista.some((t) => t.type === 'page')) break; } catch {}
    await sleep(100);
  }
  const pagina = lista.find((t) => t.type === 'page');
  const ws = new WebSocket(pagina.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0; const pend = new Map(); const eventos = []; const consola = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { const { res, rej } = pend.get(d.id); pend.delete(d.id); d.error ? rej(new Error(d.error.message)) : res(d.result); }
    else if (d.method) {
      eventos.push(d);
      if (d.method === 'Runtime.exceptionThrown') consola.push('EXCEPCIÓN: ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
      if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) consola.push(d.params.type.toUpperCase() + ': ' + d.params.args.map((a) => a.value ?? a.description).join(' '));
      if (d.method === 'Log.entryAdded' && ['error', 'warning'].includes(d.params.entry.level)) consola.push('LOG ' + d.params.entry.level + ': ' + d.params.entry.text + ' ' + (d.params.entry.url || ''));
    }
  };
  const cdp = (method, params = {}) => new Promise((res, rej) => {
    const i = ++id;
    const t = setTimeout(() => { pend.delete(i); rej(new Error('Tiempo agotado en ' + method)); }, 40000);
    pend.set(i, { res: (v) => { clearTimeout(t); res(v); }, rej: (e) => { clearTimeout(t); rej(e); } });
    ws.send(JSON.stringify({ id: i, method, params }));
  });

  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Log.enable');
  const emular = (a, h, m = movil, d = dsf) => cdp('Emulation.setDeviceMetricsOverride', { width: a, height: h, deviceScaleFactor: d, mobile: m, screenWidth: a, screenHeight: h });
  await emular(ancho, alto);
  if (movil) { await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); }

  const api = {
    cdp, consola, emular,
    async ir(url, espera = 1800) {
      const cargado = new Promise((r) => { const t = setInterval(() => { if (eventos.some((e) => e.method === 'Page.loadEventFired')) { clearInterval(t); r(); } }, 50); });
      eventos.length = 0;
      await cdp('Page.navigate', { url });
      await Promise.race([cargado, sleep(15000)]);
      await sleep(espera);
    },
    async evaluar(expresion) {
      const r = await cdp('Runtime.evaluate', { expression: expresion, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error('evaluar: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      return r.result.value;
    },
    // Recorre la página para disparar las imágenes con loading="lazy" y vuelve arriba.
    async cargarTodo() {
      await api.evaluar(`(async()=>{const h=document.documentElement.scrollHeight; const paso=Math.max(120,Math.floor(innerHeight*0.6)); for(let y=0;y<h;y+=paso){window.scrollTo({top:y,behavior:'instant'}); await new Promise(r=>setTimeout(r,130));} window.scrollTo({top:h,behavior:'instant'}); await new Promise(r=>setTimeout(r,200)); window.scrollTo({top:0,behavior:'instant'}); const visibles=[...document.images].filter(i=>i.getClientRects().length>0 && !i.complete); await Promise.race([Promise.all(visibles.map(i=>new Promise(r=>{i.onload=i.onerror=r;}))), new Promise(r=>setTimeout(r,6000))]); await new Promise(r=>setTimeout(r,400)); return visibles.length;})()`);
    },
    async captura(ruta, { completa = true } = {}) {
      let params = { format: 'png', fromSurface: true };
      if (completa) {
        const m = await cdp('Page.getLayoutMetrics');
        const w = Math.ceil(m.cssContentSize.width), h = Math.ceil(m.cssContentSize.height);
        params = { ...params, captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: h, scale: 1 } };
      }
      const r = await cdp('Page.captureScreenshot', params);
      writeFileSync(ruta, Buffer.from(r.data, 'base64'));
    },
    // Clic real en el centro de un elemento (con toque si es móvil)
    async clic(selector) {
      const c = await api.evaluar(`(()=>{const e=document.querySelector(${JSON.stringify(selector)}); if(!e) return null; e.scrollIntoView({block:'center', behavior:'instant'}); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,dis:e.disabled===true}})()`);
      if (!c) throw new Error('No existe: ' + selector);
      await sleep(200);
      const c2 = await api.evaluar(`(()=>{const e=document.querySelector(${JSON.stringify(selector)}); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
      await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c2.x, y: c2.y });
      await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: c2.x, y: c2.y, button: 'left', clickCount: 1 });
      await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: c2.x, y: c2.y, button: 'left', clickCount: 1 });
      await sleep(250);
    },
    async escribir(selector, texto) {
      await api.evaluar(`document.querySelector(${JSON.stringify(selector)}).focus()`);
      await cdp('Input.insertText', { text: texto });
      await sleep(80);
    },
    async tecla(key, code) {
      // Sin el código virtual el navegador no la trata como una tecla "real" (p. ej. Esc en un <dialog>).
      const vk = { Escape: 27, Tab: 9, Enter: 13, ArrowLeft: 37, ArrowRight: 39, ArrowUp: 38, ArrowDown: 40, ' ': 32 }[key] || 0;
      const base = { key, code: code || key, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk };
      await cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...base });
      await cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
      await sleep(150);
    },
    espera: sleep,
    async cerrar() { try { ws.close(); } catch {} proc.kill(); await sleep(300); try { rmSync(dir, { recursive: true, force: true }); } catch {} }
  };
  return api;
}

export const URL_BASE = pathToFileURL(join(AQUI, '..', '..')).href + '/';
export const CAPS = join(AQUI, 'capturas');
mkdirSync(CAPS, { recursive: true });

// Detecta elementos que se salen del ancho de la pantalla.
// Desborde real = el documento es más ancho que la pantalla. Los elementos "fuera" solo se listan
// como pista cuando eso ocurre (la cinta animada y las fotos con parallax se salen de su caja pero
// están recortadas por su contenedor, así que no cuentan).
export const JS_DESBORDE = `(()=>{const W=document.documentElement.clientWidth; const SW=document.documentElement.scrollWidth; const out=[]; if(SW>W){ document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect(); if(r.width>0 && (r.right>W+1||r.left<-1)){ if(e.closest('.dias')||e.closest('.nav')||e.closest('.cinta')) return; out.push(e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ').join('.'):'')+' '+Math.round(r.left)+'→'+Math.round(r.right)); }}); } return {scrollW: SW, clientW: W, fuera: out.slice(0,12)};})()`;

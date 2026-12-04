// Prueba del menú de las 3 rayitas: animación, cierre, teclado, escritorio y "reducir movimiento".
// Uso: node tools/pruebas/e2e-menu.mjs
import { lanzar, URL_BASE } from './cdp.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? '  ✓ ' : '  ✗ FALLA: ') + m); };

async function celular(nombre, cfg, esTableta) {
  console.log(`\n=== ${nombre} (${cfg.ancho}×${cfg.alto})`);
  const b = await lanzar(cfg);
  const ev = (e) => b.evaluar(e);
  const abierto = () => ev(`document.body.classList.contains('menu-abierto')`);
  try {
    await b.ir(URL_BASE + 'index.html', 1500);

    console.log('Cerrado');
    ok(await ev(`getComputedStyle(document.querySelector('.menu-btn')).display !== 'none'`), 'se ve el botón de las 3 rayitas');
    ok(await ev(`getComputedStyle(document.querySelector('.nav')).visibility`) === 'hidden', 'el menú está oculto (y sus enlaces no reciben foco)');
    ok(await ev(`document.querySelector('.menu-btn').getAttribute('aria-expanded')`) === 'false', 'aria-expanded = false');
    ok(await ev(`document.querySelectorAll('.menu-btn .barras i').length`) === 3, 'son 3 barras dibujadas (no una imagen)');
    ok(await ev(`getComputedStyle(document.querySelector('.menu-btn .barras i:nth-child(2)')).animationName`) === 'barras-respira', 'en reposo las barras "respiran" para invitar a tocar');

    console.log('Abrir');
    await b.clic('.menu-btn');
    await b.espera(1300);
    ok(await abierto(), 'al tocar, el menú se abre');
    ok(await ev(`document.documentElement.classList.contains('menu-abierto')`), 'la página queda bloqueada (no se desplaza al fondo)');
    ok(await ev(`getComputedStyle(document.documentElement).overflow`) === 'hidden', 'el scroll de la página está bloqueado');
    ok(await ev(`document.querySelector('.menu-btn').getAttribute('aria-expanded')`) === 'true' && await ev(`document.querySelector('.menu-btn').getAttribute('aria-label')`) === 'Cerrar menú', 'aria-expanded = true y la etiqueta pasa a «Cerrar menú»');
    // Las 3 barras se transforman en una X
    const barras = await ev(`[...document.querySelectorAll('.menu-btn .barras i')].map(i => { const s = getComputedStyle(i); return { op: s.opacity, tr: s.transform }; })`);
    ok(barras[0].tr !== 'none' && barras[2].tr !== 'none' && barras[0].tr !== barras[2].tr, 'las barras de arriba y abajo giran en sentidos opuestos');
    ok(barras[1].op === '0', 'la barra del medio desaparece: queda una X');
    ok(await ev(`getComputedStyle(document.querySelector('.menu-btn')).borderTopColor`) === 'rgb(194, 154, 86)', 'el botón se tiñe de dorado');
    // Fondo y panel
    ok(parseFloat(await ev(`getComputedStyle(document.querySelector('.menu-fondo')).opacity`)) > 0.95, 'el fondo oscuro aparece');
    ok(await ev(`getComputedStyle(document.querySelector('.nav')).visibility`) === 'visible', 'el panel se muestra');
    const filas = await ev(`[...document.querySelectorAll('.nav > a, .nav > .nav__fav')].filter(e => getComputedStyle(e).display !== 'none').length`);
    ok(filas === (cfg.ancho < 560 ? 6 : 5), `se ven ${cfg.ancho < 560 ? 6 : 5} filas (${filas}); «Favoritos» solo en celular`);
    // Escalonado: cada fila entra con más retraso que la anterior
    const delays = await ev(`[...document.querySelectorAll('.nav > a')].map(a => parseFloat(getComputedStyle(a).transitionDelay.split(',')[0]))`);
    ok(delays.every((d, i) => i === 0 || d > delays[i - 1]), 'las filas entran escalonadas: retrasos ' + delays.map(d => Math.round(d * 1000) + ' ms').join(' < '));
    ok(await ev(`[...document.querySelectorAll('.nav > a')].every(a => getComputedStyle(a).opacity === '1' && getComputedStyle(a).transform === 'none')`), 'al terminar, todas las filas están visibles y en su sitio');
    const franja = await ev(`getComputedStyle(document.querySelector('.nav__franja')).clipPath`);
    ok(/^inset\(0(px)?( 0(px)?){0,3}\)$/.test(franja), 'la franja del poste crece hasta el final (sin recorte): ' + franja);
    ok(await ev(`getComputedStyle(document.querySelector('.nav__franja'), '::before').animationName`) === 'polo', '…y sigue girando');
    // Botones de acción
    const botones = await ev(`[...document.querySelectorAll('.nav__acc a')].filter(a => getComputedStyle(a).display !== 'none').map(a => ({ t: a.textContent.trim(), bg: getComputedStyle(a).backgroundColor, ff: getComputedStyle(a).fontFamily, h: Math.round(a.getBoundingClientRect().height) }))`);
    ok(botones.some(x => x.t === 'WhatsApp') && botones.every(x => x.h >= 44), 'botón de WhatsApp con alto cómodo para el dedo: ' + JSON.stringify(botones.map(x => x.t + ' ' + x.h + 'px')));
    if (!esTableta) ok(botones.some(x => x.t.includes('Reservar') && x.bg === 'rgb(194, 154, 86)' && /Figtree/.test(x.ff)), 'en celular «Reservar cita» es un botón dorado con letra de botón (no una fila de menú)');
    else ok(!botones.some(x => x.t.includes('Reservar')), 'en tableta no se repite «Reservar cita» (ya está en la cabecera)');
    const caja = await ev(`(()=>{const r=document.querySelector('.nav').getBoundingClientRect(); return {b:r.bottom, vh:innerHeight, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth}})()`);
    ok(caja.b <= caja.vh + 1, `el panel cabe en la pantalla (${Math.round(caja.b)} ≤ ${caja.vh})`);
    ok(caja.sw <= caja.cw, 'abrir el menú no ensancha la página');

    console.log('Cerrar');
    // 1) tocando el fondo oscuro
    await b.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: cfg.ancho / 2, y: cfg.alto - 8, button: 'left', clickCount: 1 });
    await b.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: cfg.ancho / 2, y: cfg.alto - 8, button: 'left', clickCount: 1 });
    await b.espera(500);
    ok(!(await abierto()), 'tocar fuera (el fondo oscuro) cierra el menú');
    ok(await ev(`getComputedStyle(document.documentElement).overflow`) !== 'hidden', 'la página vuelve a poder desplazarse');
    // 2) con Esc
    await b.clic('.menu-btn'); await b.espera(900);
    await b.tecla('Escape'); await b.espera(500);
    ok(!(await abierto()), 'la tecla Esc cierra el menú');
    ok(await ev(`document.activeElement === document.querySelector('.menu-btn')`), 'y el foco vuelve al botón de las 3 rayitas');
    // 3) con el botón otra vez
    await b.clic('.menu-btn'); await b.espera(700);
    await b.clic('.menu-btn'); await b.espera(500);
    ok(!(await abierto()), 'tocar el botón (ahora una X) lo cierra');
    // 4) con teclado: Enter abre y el foco entra al primer enlace
    // Latido: si el navegador de prueba se "congela" un momento, se verá como un hueco largo entre latidos
    await ev(`window.__hb = []; clearInterval(window.__hbi); window.__hbi = setInterval(() => window.__hb.push(performance.now()), 40);`);
    await ev(`window.__d = null; window.__focos = []; document.querySelector('.menu-btn').addEventListener('click', e => { window.__d = e.detail; }, { capture: true, once: true }); document.addEventListener('focusin', e => window.__focos.push(Math.round(performance.now()) + ':' + e.target.tagName + '.' + String(e.target.className).slice(0, 12)), true); document.querySelector('.menu-btn').focus()`);
    await b.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
    await b.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await b.espera(400);
    ok(await abierto(), 'Enter sobre el botón abre el menú');
    // Edge sin ventana a veces pausa por un instante los temporizadores de la página (se midió con un latido: 0 pulsos en
    // ~1 s), y el foco se mueve con un temporizador. Por eso se espera hasta 7 s a que entre; la app reintenta sola.
    let enMenu = false, esperado = 0;
    for (; esperado < 7000 && !enMenu; esperado += 100) {
      enMenu = await ev(`document.activeElement && document.activeElement.closest('.nav') !== null`);
      if (!enMenu) await b.espera(100);
    }
    const pulsos = await ev(`(() => { clearInterval(window.__hbi); return window.__hb.length; })()`);
    ok(enMenu, 'con teclado, el foco entra al menú (primer enlace)' + (enMenu ? (esperado > 600 ? ` (tardó ${esperado} ms: la página de prueba estuvo pausada, ${pulsos} pulsos de latido)` : '') : ' — detalle del clic: ' + await ev(`window.__d`) + ', foco: ' + await ev(`JSON.stringify(window.__focos) + ' activo=' + document.activeElement.tagName`)));
    // 5) abrir el carrito con el menú abierto lo cierra
    await b.clic('#btn-carrito'); await b.espera(700);
    ok(!(await abierto()) && await ev(`document.querySelector('#cajon').open`), 'abrir el carrito cierra el menú y muestra el carrito');
    const antesX = await ev(`(()=>{const e=document.querySelector('#cajon [data-cerrar]'); const r=e.getBoundingClientRect(); const t=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); return {r:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)], en: t && t.tagName, cls: document.querySelector('#cajon').className}})()`);
    await b.clic('#cajon [data-cerrar]');
    const trazaX = [];
    for (const ms of [150, 250, 400]) { await b.espera(ms); trazaX.push(ms + 'ms:' + JSON.stringify(await ev(`({c: document.querySelector('#cajon').open, cls: document.querySelector('#cajon').className})`))); }
    if (await ev(`document.querySelector('#cajon').open`)) console.log('   (traza cierre carrito) antes=' + JSON.stringify(antesX) + ' → ' + trazaX.join(' | '));
    // 6) «Favoritos» (celular) abre la lista y cierra el menú
    if (cfg.ancho < 560) {
      const traza = [];
      const foto = async (t) => traza.push(t + ':' + JSON.stringify(await ev(`({m: document.body.classList.contains('menu-abierto'), c: document.querySelector('#cajon').open, f: document.activeElement.tagName + '.' + document.activeElement.className.toString().slice(0, 18), y: scrollY})`)));
      await foto('antes');
      await b.clic('.menu-btn'); await foto('+0'); await b.espera(300); await foto('+300'); await b.espera(600); await foto('+900');
      const previo = traza.join(' | ');
      await b.clic('.nav__fav'); await b.espera(700);
      const fin = await ev(`({menu: document.body.classList.contains('menu-abierto'), cajon: document.querySelector('#cajon').open, tab: (document.querySelector('#cajon .cj__tab[aria-selected=true]')||{dataset:{}}).dataset.tab})`);
      ok(!fin.menu && fin.cajon && fin.tab === 'favoritos', '«Favoritos» del menú abre la pestaña de favoritos y cierra el menú' + (fin.menu || !fin.cajon || fin.tab !== 'favoritos' ? ' — antes: ' + JSON.stringify(previo) + ', después: ' + JSON.stringify(fin) : ''));
    }
    ok(b.consola.length === 0, 'sin errores en consola' + (b.consola.length ? ': ' + b.consola.join(' | ') : ''));
  } catch (e) { fail++; console.log('  ✗ EXCEPCIÓN: ' + e.message); }
  finally { await b.cerrar(); }
}

async function escritorio() {
  console.log('\n=== Escritorio (1280×800): el menú de 3 rayitas no aparece');
  const b = await lanzar({ ancho: 1280, alto: 800, movil: false, dsf: 1 });
  const ev = (e) => b.evaluar(e);
  try {
    await b.ir(URL_BASE + 'index.html', 1200);
    ok(await ev(`getComputedStyle(document.querySelector('.menu-btn')).display`) === 'none', 'no hay botón de 3 rayitas');
    ok(await ev(`getComputedStyle(document.querySelector('.nav')).display`) === 'flex' && await ev(`getComputedStyle(document.querySelector('.nav')).position`) !== 'absolute', 'el menú va en una fila dentro de la cabecera');
    ok(await ev(`[...document.querySelectorAll('.nav > a')].every(a => getComputedStyle(a).opacity === '1' && getComputedStyle(a).transform === 'none' && a.getBoundingClientRect().height < 50)`), 'los enlaces están visibles, en una línea y sin la animación del celular');
    ok(await ev(`['.menu-fondo', '.nav__acc', '.nav__franja'].every(s => getComputedStyle(document.querySelector(s)).display === 'none')`), 'fondo, botones y franja del menú móvil no se muestran');
    // Al achicar la ventana con el menú abierto en tableta, y volver a agrandarla, se cierra solo
    await b.emular(900, 1000, true, 1); await b.espera(400);
    await b.clic('.menu-btn'); await b.espera(800);
    ok(await ev(`document.body.classList.contains('menu-abierto')`), '(a 900 px) el menú se abre');
    await b.emular(1300, 800, false, 1); await b.espera(500);
    ok(!(await ev(`document.body.classList.contains('menu-abierto')`)) && await ev(`getComputedStyle(document.documentElement).overflow`) !== 'hidden', 'al agrandar la ventana a escritorio, el menú se cierra solo y la página se libera');
  } catch (e) { fail++; console.log('  ✗ EXCEPCIÓN: ' + e.message); }
  finally { await b.cerrar(); }
}

async function sinMovimiento() {
  console.log('\n=== "Reducir movimiento" (celular)');
  const b = await lanzar({ ancho: 390, alto: 844, movil: true, dsf: 2 });
  const ev = (e) => b.evaluar(e);
  try {
    await b.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await b.ir(URL_BASE + 'index.html', 900);
    ok(await ev(`getComputedStyle(document.querySelector('.menu-btn .barras i:nth-child(2)')).animationName`) === 'none', 'las barras no "respiran"');
    await b.clic('.menu-btn'); await b.espera(150);
    const r = await ev(`({ abierto: document.body.classList.contains('menu-abierto'), vis: getComputedStyle(document.querySelector('.nav')).visibility, ops: [...document.querySelectorAll('.nav > a')].map(a => getComputedStyle(a).opacity), dur: getComputedStyle(document.querySelector('.nav')).transitionDuration })`);
    ok(r.abierto && r.vis === 'visible' && r.ops.every(o => o === '1'), 'el menú se abre al instante, con todas las filas ya visibles (sin escalonado)');
    ok(parseFloat(r.dur) < 0.01, 'las transiciones del panel están desactivadas (' + r.dur + ')');
    await b.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  } catch (e) { fail++; console.log('  ✗ EXCEPCIÓN: ' + e.message); }
  finally { await b.cerrar(); }
}

const solo = (process.argv.find(a => a.startsWith('--solo=')) || '').replace('--solo=', '');
const corre = (clave) => !solo || solo === clave;
if (corre('390')) await celular('Celular', { ancho: 390, alto: 844, movil: true, dsf: 2 }, false);
if (corre('320')) await celular('Celular pequeño', { ancho: 320, alto: 568, movil: true, dsf: 2 }, false);
if (corre('820')) await celular('Tableta', { ancho: 820, alto: 1180, movil: true, dsf: 2 }, true);
if (corre('844')) await celular('Celular horizontal', { ancho: 844, alto: 390, movil: true, dsf: 2 }, true);
if (corre('1280')) await escritorio();
if (corre('rm')) await sinMovimiento();
console.log(`\nRESULTADO menú: ${pass} correctas, ${fail} fallidas`);
process.exit(fail ? 1 : 0);

// Prueba de punta a punta: ventana de producto, carrito (chat), favoritos, WhatsApp, animaciones.
// Uso: node tools/pruebas/e2e-pedido.mjs <escritorio|movil>
import { lanzar, URL_BASE, CAPS, JS_DESBORDE } from './cdp.mjs';
import { join } from 'node:path';

const modo = process.argv[2] || 'escritorio';
const cfg = modo === 'movil' ? { ancho: 390, alto: 844, movil: true, dsf: 2 } : { ancho: 1440, alto: 900, movil: false, dsf: 1 };
const b = await lanzar(cfg);
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? '  ✓ ' : '  ✗ FALLA: ') + m); };
const ev = (e) => b.evaluar(e);
const foto = (n) => b.captura(join(CAPS, `pedido-${modo}-${n}.png`), { completa: false });
const txt = (sel) => ev(`(document.querySelector(${JSON.stringify(sel)})||{textContent:''}).textContent.replace(/\\u00a0/g,' ')`);
const espera = (ms) => b.espera(ms);
const WA = 'https://api.whatsapp.com/message/RPT3IK76WBV7P1?autoload=1&app_absent=0';

try {
  console.log(`\n[${modo}] 1. Catálogo: tarjetas con favorito y detalle`);
  await b.ir(URL_BASE + 'productos.html', 1500);
  ok(await ev(`document.querySelectorAll('.pgrid .pcard').length`) === 14, '14 tarjetas');
  ok(await ev(`document.querySelectorAll('.pgrid .pcard .fav').length`) === 14, 'cada tarjeta tiene su botón de favorito');
  ok(await ev(`document.querySelectorAll('.pgrid .pcard .pcard__abrir').length`) === 14, 'cada tarjeta se puede abrir (botón del título)');
  ok(await ev(`!!document.querySelector('#btn-carrito') && !!document.querySelector('#btn-fav')`) || modo === 'movil', 'cabecera con botones de carrito y favoritos');

  console.log('2. Ventana emergente del producto');
  await b.clic('.pgrid .pcard:nth-child(1) .pcard__img');
  await espera(500);
  ok(await ev(`document.querySelector('#modal-prod').open`), 'al hacer clic en la tarjeta se abre la ventana');
  ok((await txt('#mp-titulo')) === 'Pomada mate, fijación fuerte', 'título del producto: ' + await txt('#mp-titulo'));
  ok((await txt('.mp__desc')).length > 10, 'muestra la descripción corta: «' + await txt('.mp__desc') + '»');
  ok(/S\/\s45/.test(await txt('.mp__precio')), 'muestra el precio');
  ok((await txt('.mp__add')).includes('Agregar al carrito'), 'botón «Agregar al carrito»');
  ok(await ev(`!!document.querySelector('#modal-prod .fav')`), 'botón de favorito dentro de la ventana');
  ok(await ev(`document.activeElement && document.querySelector('#modal-prod').contains(document.activeElement)`), 'el foco queda dentro de la ventana (accesible)');
  await foto('1-modal');
  await b.clic('[data-cant="1"]');
  ok(await txt('#mp-cant') === '2', 'el selector de cantidad sube a 2');
  ok(/S\/\s90/.test(await txt('#mp-sub')), 'el botón muestra el subtotal S/ 90: ' + await txt('#mp-sub'));
  const dentro = await ev(`(()=>{const r=document.querySelector('.modal-prod').getBoundingClientRect(); return {b:r.bottom,w:r.width,vh:innerHeight,vw:innerWidth}})()`);
  ok(modo === 'movil' ? Math.abs(dentro.b - dentro.vh) < 3 && dentro.w >= dentro.vw - 1 : dentro.w <= 940 && dentro.w > 600, modo === 'movil' ? 'en el celular es una hoja pegada al borde inferior' : 'en escritorio es una ventana centrada (' + Math.round(dentro.w) + ' px)');
  const des = await ev(JS_DESBORDE);
  ok(des.scrollW <= des.clientW, 'la ventana no ensancha la página');
  await b.tecla('Escape');
  await espera(500);
  ok(await ev(`document.querySelector('#modal-prod').open`) === false, 'Esc cierra la ventana');

  console.log('3. Agregar al carrito (animación de mensaje)');
  await b.clic('.pgrid .pcard:nth-child(1) .pcard__abrir');
  await espera(450);
  await b.clic('[data-cant="1"]');
  await b.clic('.mp__add');
  await espera(1300);
  ok(await ev(`document.querySelector('#modal-prod').open`) === false, 'la ventana se cierra al agregar');
  ok(await txt('#btn-carrito .insignia') === '2', 'la insignia del carrito marca 2');
  const guardado = await ev(`JSON.parse(localStorage.getItem('ebp.carrito.v1'))`);
  ok(guardado.length === 1 && guardado[0].id === 'pomada-mate-fuerte' && guardado[0].cant === 2, 'el carrito se guarda: ' + JSON.stringify(guardado));
  ok((await txt('.toast.burbuja--yo')).includes('Pomada mate'), 'aparece un mensaje enviado: «' + (await txt('.toast.burbuja--yo')).trim().slice(0, 50) + '»');
  await espera(1500);
  const resp = await txt('.toast.burbuja--ellos');
  ok(resp.includes('¡Anotado!') && resp.includes('2 productos'), 'la tienda "responde" con el total: «' + resp.trim().slice(0, 60) + '»');
  await foto('2-aviso');

  console.log('4. Carrito estilo chat');
  await b.clic('#btn-carrito');
  await espera(500);
  ok(await ev(`document.querySelector('#cajon').open`), 'el carrito se abre');
  ok(await ev(`document.querySelectorAll('#cajon .burbuja--yo.item').length`) === 1, 'el producto aparece como burbuja de mensaje');
  ok(/Llevas\s+2 productos/.test(await txt('#cajon .resumen-chat')) && /S\/\s90/.test(await txt('#cajon .resumen-chat')), 'burbuja de respuesta con el total: ' + (await txt('#cajon .resumen-chat')).trim());
  await foto('3-carrito');
  await b.clic('#cajon [data-accion="mas"]');
  ok(await txt('#cajon .item output') === '3' && /S\/\s135/.test(await txt('#cajon .cj__total')), 'sumar uno actualiza cantidad (3) y total (S/ 135)');
  ok(await ev(`document.activeElement && document.activeElement.getAttribute('data-accion')==='mas'`), 'el foco se conserva tras actualizar (teclado)');
  await b.clic('#cajon [data-accion="menos"]');
  const d2 = await ev(JS_DESBORDE);
  ok(d2.scrollW <= d2.clientW, 'carrito abierto sin desborde horizontal');

  console.log('5. Enviar pedido por WhatsApp');
  await ev(`window.open = function(u){ window.__abierto = u; return null; }; EBP.copiar = function(t){ window.__copiado = t; return Promise.resolve(true); };`);
  await b.clic('#cajon [data-accion="enviar"]');
  await espera(300);
  ok(await ev(`window.__abierto`) === WA, 'abre exactamente tu enlace de WhatsApp (sin parámetros añadidos)');
  const msg = await ev(`window.__copiado || ''`);
  ok(msg.startsWith('Hola, quiero hacer este pedido:') && /2 × Pomada mate, fijación fuerte \(100 g\) — S\/\s90/.test(msg) && /Total: S\/\s90/.test(msg), 'copia el pedido para pegarlo en el chat:\n      ' + msg.replace(/\n/g, '\n      '));
  ok((await ev(`[...document.querySelectorAll('.toast')].map(t=>t.textContent).join(' | ')`)).includes('Copiamos tu mensaje'), 'avisa al cliente que pegue el mensaje en WhatsApp');

  console.log('6. Vaciar y estado vacío');
  await b.clic('#cajon [data-accion="vaciar"]');
  ok((await txt('#cj-pie')).includes('¿Vaciar el carrito?'), 'pide confirmación en línea');
  await b.clic('#cajon [data-accion="vaciar-no"]');
  ok(await ev(`JSON.parse(localStorage.getItem('ebp.carrito.v1')).length`) === 1, '«No» conserva el carrito');
  await b.clic('#cajon [data-accion="vaciar"]');
  await b.clic('#cajon [data-accion="vaciar-si"]');
  ok((await txt('#cajon .chat')).includes('Tu carrito está vacío'), '«Sí» lo vacía y muestra el mensaje de carrito vacío');
  ok(await ev(`document.querySelector('#btn-carrito .insignia').hidden`), 'la insignia desaparece');
  await b.clic('#cajon [data-cerrar]');
  await espera(450);

  console.log('7. Favoritos');
  await b.clic('.pgrid .pcard:nth-child(3) .fav');
  ok(await ev(`document.querySelector('.pgrid .pcard:nth-child(3) .fav').getAttribute('aria-pressed')`) === 'true', 'el corazón se marca');
  ok(await ev(`document.querySelector('.pgrid .pcard:nth-child(3) .fav').classList.contains('estalla')`), 'el corazón dispara su animación');
  ok(await ev(`document.querySelector('#modal-prod').open`) === false, 'tocar el corazón NO abre la ventana del producto');
  ok(await ev(`JSON.parse(localStorage.getItem('ebp.favoritos.v1')).join()`) === 'arcilla-texturizante', 'se guarda en favoritos');
  await b.clic('.pgrid .pcard:nth-child(7) .fav');
  if (modo === 'escritorio') ok(await txt('#btn-fav .insignia') === '2', 'la insignia de favoritos marca 2');
  await b.ir(URL_BASE + 'productos.html', 1300);
  ok(await ev(`document.querySelector('.pgrid .pcard:nth-child(3) .fav').getAttribute('aria-pressed')`) === 'true', 'los favoritos se recuerdan al recargar');
  await b.clic('.pgrid .pcard:nth-child(3) .pcard__abrir');
  await espera(450);
  ok(await ev(`document.querySelector('#modal-prod .fav').getAttribute('aria-pressed')`) === 'true', 'dentro de la ventana el favorito aparece marcado');
  await b.tecla('Escape'); await espera(450);
  await ev(`document.querySelector('#btn-fav') && getComputedStyle(document.querySelector('#btn-fav')).display !== 'none' ? 0 : 0`);
  if (modo === 'escritorio') await b.clic('#btn-fav'); else { await b.clic('.menu-btn'); await b.clic('.nav__fav'); }
  await espera(500);
  ok(await ev(`document.querySelectorAll('#cajon .item--fav').length`) === 2, 'la pestaña Favoritos lista los 2 productos');
  await foto('4-favoritos');
  await b.clic('#cajon [data-accion="agregar-fav"]');
  await espera(300);
  ok(await ev(`document.querySelector('#cajon .cj__tab[aria-selected=true]').dataset.tab`) === 'carrito', 'al agregar un favorito se pasa al carrito');
  ok(await ev(`document.querySelectorAll('#cajon .burbuja--nueva').length`) === 1, 'el producto entra como mensaje nuevo');
  await espera(2300);
  ok(/Llevas\s+1 producto/.test(await txt('#cajon .resumen-chat__txt')), 'la tienda responde con el total: ' + (await txt('#cajon .resumen-chat__txt')).trim());
  await foto('5-favorito-al-carrito');
  await b.clic('#cajon [data-tab="favoritos"]');
  await b.clic('#cajon [data-accion="agregar-todos"]');
  ok(await ev(`JSON.parse(localStorage.getItem('ebp.carrito.v1')).length`) === 2, '«Agregar todos» pasa los favoritos al carrito');
  await b.clic('#cajon [data-cerrar]'); await espera(450);

  console.log('8. Animaciones');
  await b.ir(URL_BASE + 'index.html', 2600);
  const anim = await ev(`(()=>{const g=(s,p)=>{const e=document.querySelector(s); return e?getComputedStyle(e,p||null):null}; return {
    anim: document.documentElement.classList.contains('anim'),
    franja: g('main .franja','::before') && g('main .franja','::before').animationName + '|' + g('main .franja','::before').animationIterationCount,
    fab: g('.wa-fab','::after') && g('.wa-fab','::after').animationName,
    cinta: g('.cinta__pista') && g('.cinta__pista').animationName,
    palabras: document.querySelectorAll('.hero h1 .pal__i').length,
    h1visible: [...document.querySelectorAll('.hero h1 .pal__i')].every(e=>getComputedStyle(e).transform==='none'||getComputedStyle(e).transform==='matrix(1, 0, 0, 1, 0, 0)'),
    sheen: g('#r-ir','::after') && g('#r-ir','::after').animationName }})()`);
  ok(anim.anim, 'las animaciones están activas (html.anim)');
  ok(anim.franja === 'polo|infinite', 'la franja del poste se mueve en bucle: ' + anim.franja);
  ok(anim.fab === 'onda', 'el botón de WhatsApp pulsa: ' + anim.fab);
  ok(anim.cinta === 'cinta', 'la cinta de servicios avanza: ' + anim.cinta);
  ok(anim.palabras >= 5, `el titular entra palabra por palabra (${anim.palabras} palabras)`);
  ok(anim.h1visible, 'al terminar la entrada todas las palabras están en su sitio');
  const pos1 = await ev(`new DOMMatrix(getComputedStyle(document.querySelector('main .franja'),'::before').transform).m41`);
  await espera(400);
  const pos2 = await ev(`new DOMMatrix(getComputedStyle(document.querySelector('main .franja'),'::before').transform).m41`);
  ok(pos1 !== pos2, `la franja cambia de posición con el tiempo (${pos1.toFixed(1)} → ${pos2.toFixed(1)} px)`);
  await b.ir(URL_BASE + 'servicios.html', 1500);
  ok(await ev(`getComputedStyle(document.querySelector('.srv__dur .ico-reloj .mano')).animationName`) === 'gira', 'la manecilla del reloj gira');
  await b.ir(URL_BASE + 'reservar.html', 1000);
  ok(await ev(`getComputedStyle(document.querySelector('.progreso__barra'),'::before').animationName`) === 'polo', 'la barra de progreso de la reserva también se mueve');

  console.log('9. Pausar animaciones');
  await b.ir(URL_BASE + 'index.html', 1500);
  await b.clic('#btn-quieto');
  ok(await ev(`document.documentElement.hasAttribute('data-quieto')`), 'el botón del pie pausa las animaciones');
  ok(await ev(`localStorage.getItem('ebp.quieto')`) === '1', 'recuerda la preferencia');
  ok(await ev(`parseFloat(getComputedStyle(document.querySelector('main .franja'),'::before').animationDuration) < 0.001`), 'la franja deja de moverse');
  ok((await txt('#btn-quieto')).includes('Reanudar'), 'el botón ahora dice «Reanudar animaciones»');
  await b.ir(URL_BASE + 'index.html', 1200);
  ok(await ev(`!document.documentElement.classList.contains('anim')`), 'al recargar sigue pausado y todo se ve completo');
  ok(await ev(`[...document.querySelectorAll('.pcard,.tile,.tienda-fila')].every(e=>getComputedStyle(e).opacity==='1')`), 'ningún contenido queda oculto');
  await b.clic('#btn-quieto');
  ok(await ev(`localStorage.getItem('ebp.quieto')`) === '0', 'se puede reanudar');

  console.log('10. «Reducir movimiento» del sistema');
  await b.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await b.ir(URL_BASE + 'index.html', 800);
  const red = await ev(`({anim: document.documentElement.classList.contains('anim'), franja: getComputedStyle(document.querySelector('main .franja'),'::before').animationName, fab: getComputedStyle(document.querySelector('.wa-fab'),'::after').animationName, visibles: [...document.querySelectorAll('h1, .pcard, .tile, .tienda-fila, .hero__foto, .rapida')].every(e=>getComputedStyle(e).opacity==='1')})`);
  ok(!red.anim, 'no se activan los estados ocultos de entrada');
  ok(red.franja === 'none' && red.fab === 'none', 'franja y WhatsApp quedan quietos');
  ok(red.visibles, 'todo el contenido se ve completo desde el primer momento');
  await b.ir(URL_BASE + 'productos.html', 800);
  await b.clic('.pgrid .pcard:nth-child(2) .pcard__abrir'); await espera(250);
  await b.clic('.mp__add'); await espera(300);
  ok(await ev(`document.querySelector('#modal-prod').open`) === false && await txt('#btn-carrito .insignia') !== '', 'agregar al carrito funciona también sin animaciones');
  await b.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });

  console.log(b.consola.length ? '\nConsola:\n  ' + b.consola.join('\n  ') : '\nConsola: sin errores');
  ok(b.consola.length === 0, 'sin errores ni avisos en consola');
} catch (e) {
  fail++; console.log('  ✗ EXCEPCIÓN: ' + e.message);
} finally {
  await b.cerrar();
}
console.log(`\n[${modo}] RESULTADO: ${pass} correctas, ${fail} fallidas`);
process.exit(fail ? 1 : 0);

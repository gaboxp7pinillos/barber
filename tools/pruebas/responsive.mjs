// Auditoría responsive: recorre las 5 páginas en muchos tamaños de pantalla y busca problemas reales.
// Uso: node tools/pruebas/responsive.mjs [--detalle]
//  - desborde horizontal, cabecera que se pisa o se parte, textos cortados, botones con texto recortado,
//  - objetivos táctiles pequeños (< 40 px en pantallas táctiles), textos < 12 px,
//  - botón de WhatsApp / barra "Reservar cita" tapando contenido al final de la página.
import { lanzar, URL_BASE } from './cdp.mjs';

const detalle = process.argv.includes('--detalle');
const PAGINAS = ['index.html', 'servicios.html', 'productos.html', 'nosotros.html', 'reservar.html'];
const VISTAS = [
  { k: '320x568',   ancho: 320,  alto: 568,  movil: true,  dsf: 2 },
  { k: '360x740',   ancho: 360,  alto: 740,  movil: true,  dsf: 2 },
  { k: '390x844',   ancho: 390,  alto: 844,  movil: true,  dsf: 2 },
  { k: '430x932',   ancho: 430,  alto: 932,  movil: true,  dsf: 2 },
  { k: '568x320 (horizontal)', ancho: 568, alto: 320, movil: true, dsf: 2 },
  { k: '844x390 (horizontal)', ancho: 844, alto: 390, movil: true, dsf: 2 },
  { k: '600x900',   ancho: 600,  alto: 900,  movil: true,  dsf: 2 },
  { k: '700x1000',  ancho: 700,  alto: 1000, movil: true,  dsf: 2 },
  { k: '768x1024',  ancho: 768,  alto: 1024, movil: true,  dsf: 2 },
  { k: '900x1200',  ancho: 900,  alto: 1200, movil: true,  dsf: 2 },
  { k: '1024x768',  ancho: 1024, alto: 768,  movil: false, dsf: 1 },
  { k: '1100x800',  ancho: 1100, alto: 800,  movil: false, dsf: 1 },
  { k: '1180x820',  ancho: 1180, alto: 820,  movil: false, dsf: 1 },
  { k: '1200x800',  ancho: 1200, alto: 800,  movil: false, dsf: 1 },
  { k: '1280x800',  ancho: 1280, alto: 800,  movil: false, dsf: 1 },
  { k: '1920x1080', ancho: 1920, alto: 1080, movil: false, dsf: 1 },
  { k: '2560x1440', ancho: 2560, alto: 1440, movil: false, dsf: 1 }
];

const AUDITAR = `(() => {
  const W = document.documentElement.clientWidth, tactil = matchMedia('(pointer: coarse)').matches || W <= 900;
  const out = { desborde: null, cabecera: [], recortes: [], pequenos: [], texto: [], tapado: [], oculto: [] };
  const vis = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && cs.opacity !== '0' && !e.closest('[hidden]'); };
  const nombre = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.') : '') + (e.textContent && e.children.length === 0 ? ' «' + e.textContent.trim().slice(0, 22) + '»' : '');

  // 1) Desborde horizontal de la página
  const SW = document.documentElement.scrollWidth;
  if (SW > W + 1) out.desborde = SW + ' > ' + W;

  // 2) Cabecera: sin pisarse ni partirse
  const cab = document.querySelector('.cab__in');
  if (cab) {
    const hijos = [...cab.children].filter(vis);
    const rects = hijos.map(e => ({ n: nombre(e), r: e.getBoundingClientRect() }));
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i].r, b = rects[j].r;
      if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) out.cabecera.push('se pisan ' + rects[i].n + ' y ' + rects[j].n);
    }
    const c = cab.getBoundingClientRect();
    rects.forEach(x => { if (x.r.right > c.right + 1 || x.r.left < c.left - 1) out.cabecera.push(x.n + ' sale de la cabecera'); });
    const alto = document.querySelector('.cab').getBoundingClientRect().height;
    if (alto > 90) out.cabecera.push('la cabecera mide ' + Math.round(alto) + ' px (se parte en varias líneas)');
    const txt = document.querySelector('.marca__txt'); if (txt && vis(txt) && txt.getBoundingClientRect().height > txt.getBoundingClientRect().width * 0.2 && txt.getBoundingClientRect().height > 34) out.cabecera.push('el nombre de la marca se parte en 2 líneas');
    document.querySelectorAll('.nav a').forEach(a => { if (vis(a) && a.getBoundingClientRect().height > 46 && W > 900) out.cabecera.push('enlace del menú en 2 líneas: ' + a.textContent.trim()); });
  }

  // 3) Texto o botones recortados
  document.querySelectorAll('.btn, .chip, .tag, .cj__tab, .pestana, .nav a, h1, h2, h3, .etiqueta, .insignia').forEach(e => {
    if (!vis(e) || e.closest('.cinta')) return;
    const cs = getComputedStyle(e);
    if (e.scrollWidth > e.clientWidth + 2 && cs.overflowX !== 'visible') {
      // Solo cuenta si lo que sobra es el TEXTO real (el brillo animado de los botones también agranda scrollWidth y está recortado a propósito)
      const rg = document.createRange(); rg.selectNodeContents(e);
      if (rg.getBoundingClientRect().width > e.clientWidth + 2) out.recortes.push(nombre(e) + ' (texto ' + Math.round(rg.getBoundingClientRect().width) + ' > ' + e.clientWidth + ')');
    }
    const r = e.getBoundingClientRect(); if (r.right > W + 1 && !e.closest('.dias')) out.recortes.push(nombre(e) + ' se sale por la derecha (' + Math.round(r.right) + ' > ' + W + ')');
  });

  // 3b) Titulares/botones cuyo texto es más ancho que su caja (se salen y se meten bajo otros elementos)
  document.querySelectorAll('h1, h2, h3, .btn, .chip, .tag, .tile__info h3').forEach(e => {
    if (!vis(e) || e.closest('.cinta, .pal')) return;
    const rg = document.createRange(); rg.selectNodeContents(e);
    const ancho = rg.getBoundingClientRect().width;
    if (ancho > e.clientWidth + 3) out.recortes.push(nombre(e) + ' texto más ancho que su caja (' + Math.round(ancho) + ' > ' + e.clientWidth + ')');
  });
  // 3c) En el inicio: la foto grande no debe taparle nada al titular ni al panel de reserva
  const foto = document.querySelector('.hero__foto');
  if (foto && vis(foto)) {
    const f = foto.getBoundingClientRect();
    ['.hero h1', '.hero .lead', '.rapida'].forEach(sel => {
      const el = document.querySelector(sel); if (!el) return;
      const rg = document.createRange(); rg.selectNodeContents(el);
      const r = sel === '.rapida' ? el.getBoundingClientRect() : rg.getBoundingClientRect();
      if (r.left < f.right - 2 && f.left < r.right - 2 && r.top < f.bottom - 2 && f.top < r.bottom - 2) out.recortes.push('la foto del inicio se superpone a ' + sel);
    });
  }

  // 4) Objetivos táctiles pequeños y texto diminuto
  const min = tactil ? 40 : 24;
  document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=tab]').forEach(e => {
    if (!vis(e) || e.classList.contains('saltar') || e.closest('.sr')) return;
    let r = e.getBoundingClientRect();
    if (e.matches('input[type=radio], input[type=checkbox]')) { const l = e.closest('label'); if (l) r = l.getBoundingClientRect(); }
    // el botón del título de cada tarjeta se estira (::after) hasta cubrir toda la tarjeta: ese es su área táctil real
    if (e.matches('.pcard__abrir')) { const c = e.closest('.pcard'); if (c) r = c.getBoundingClientRect(); }
    // enlaces dentro de una frase no cuentan
    if (e.tagName === 'A' && !e.className && e.closest('p, li') && getComputedStyle(e).display === 'inline') return;
    if (Math.min(r.width, r.height) < min) out.pequenos.push(nombre(e) + ' ' + Math.round(r.width) + '×' + Math.round(r.height));
  });
  const vistos = new Set();
  document.querySelectorAll('body *').forEach(e => {
    if (!vis(e) || e.closest('.sr, .cinta, script, style')) return;
    const tieneTexto = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (!tieneTexto) return;
    const fs = parseFloat(getComputedStyle(e).fontSize);
    if (fs < 12) { const k = nombre(e); if (!vistos.has(k)) { vistos.add(k); out.texto.push(k + ' ' + fs + 'px'); } }
  });

  // 4b) Contenido que se queda oculto para siempre: tras recorrer la página, todo lo que entra animado debe estar revelado
  document.querySelectorAll('.rv:not(.visto)').forEach(e => { if (e.getClientRects().length) out.oculto.push(nombre(e) + ' (nunca se reveló)'); });   // lo que está con display:none a propósito no cuenta
  document.querySelectorAll('img').forEach(i => { if (vis(i) && !i.closest('.rv') && getComputedStyle(i).clipPath !== 'none' && i.getBoundingClientRect().width > 80) out.oculto.push(nombre(i) + ' recortada: ' + getComputedStyle(i).clipPath.slice(0, 30)); });

  // 5) Elementos fijos que tapan contenido al llegar al final de la página
  window.scrollTo(0, document.documentElement.scrollHeight);
  const fijos = ['.wa-fab', '.cta-movil'].map(s => document.querySelector(s)).filter(e => e && vis(e));
  const finales = ['.pie__fin p', '.quieto-btn', '.pie__contacto a', '.redes a'].map(s => document.querySelector(s)).filter(e => e && vis(e));
  fijos.forEach(f => finales.forEach(t => {
    const a = f.getBoundingClientRect(), b = t.getBoundingClientRect();
    if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) out.tapado.push(nombre(f) + ' tapa ' + nombre(t));
  }));
  const fab = document.querySelector('.wa-fab'), cta = document.querySelector('.cta-movil');
  if (fab && cta && vis(fab) && vis(cta)) { const a = fab.getBoundingClientRect(), b = cta.getBoundingClientRect(); if (a.bottom > b.top && a.left < b.right && b.left < a.right && a.top < b.bottom) out.tapado.push('el botón de WhatsApp se superpone a la barra «Reservar cita»'); }
  window.scrollTo(0, 0);
  return out;
})()`;

// --solo=390,900x   -> solo los tamaños cuyo nombre contenga alguno de esos textos
const filtro = (process.argv.find(a => a.startsWith('--solo=')) || '').replace('--solo=', '').split(',').filter(Boolean);
const paginasSel = (process.argv.find(a => a.startsWith('--paginas=')) || '').replace('--paginas=', '').split(',').filter(Boolean);
const resumen = {};
let total = 0;
for (const v of VISTAS.filter(v => !filtro.length || filtro.some(f => v.k.includes(f)))) {
  const b = await lanzar(v);
  try {
    for (const p of PAGINAS.filter(p => !paginasSel.length || paginasSel.some(s => p.includes(s)))) {
      await b.ir(URL_BASE + p, 900);
      await b.cargarTodo();
      const r = await b.evaluar(AUDITAR);
      const items = [];
      if (r.desborde) items.push(['DESBORDE', r.desborde]);
      r.cabecera.forEach(x => items.push(['CABECERA', x]));
      r.recortes.forEach(x => items.push(['RECORTE', x]));
      r.tapado.forEach(x => items.push(['TAPADO', x]));
      r.oculto.forEach(x => items.push(['OCULTO', x]));
      r.pequenos.forEach(x => items.push(['TÁCTIL', x]));
      r.texto.forEach(x => items.push(['TEXTO', x]));
      b.consola.splice(0).forEach(x => items.push(['CONSOLA', x]));
      total += items.length;
      const clave = `${v.k.padEnd(22)} ${p}`;
      resumen[clave] = items;
    }
  } finally { await b.cerrar(); }
}

const tipos = {};
for (const [clave, items] of Object.entries(resumen)) {
  if (!items.length) continue;
  const porTipo = {};
  items.forEach(([t, x]) => { (porTipo[t] = porTipo[t] || []).push(x); tipos[t] = (tipos[t] || 0) + 1; });
  console.log(clave + '  → ' + Object.entries(porTipo).map(([t, l]) => `${t}×${l.length}`).join('  '));
  if (detalle) for (const [t, l] of Object.entries(porTipo)) l.slice(0, 10).forEach(x => console.log(`      ${t}: ${x}`));
}
const limpias = Object.values(resumen).filter(x => !x.length).length;
console.log(`\n${limpias} de ${Object.keys(resumen).length} combinaciones (página × tamaño) sin problemas. Problemas por tipo: ` + (Object.entries(tipos).map(([t, n]) => `${t} ${n}`).join(', ') || 'ninguno'));
process.exit(total ? 1 : 0);

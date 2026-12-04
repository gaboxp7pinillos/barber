// Uso: node capturar.mjs <pagina.html> <escritorio|movil|ambos> [sufijo]
import { lanzar, URL_BASE, CAPS, JS_DESBORDE } from './cdp.mjs';
import { join } from 'node:path';

const [pagina, modo = 'ambos', sufijo = ''] = process.argv.slice(2);
const nombre = pagina.replace(/\.html.*$/, '').replace(/[^a-z0-9-]/gi, '_') || 'index';
const vistas = [];
if (modo !== 'movil') vistas.push({ k: 'pc', ancho: 1440, alto: 900, movil: false });
if (modo !== 'escritorio') vistas.push({ k: 'movil', ancho: 390, alto: 844, movil: true, dsf: 2 });

for (const v of vistas) {
  const b = await lanzar(v);
  try {
    await b.ir(URL_BASE + pagina);
    await b.cargarTodo();
    const des = await b.evaluar(JS_DESBORDE);
    const ruta = join(CAPS, `${nombre}${sufijo}-${v.k}.png`);
    await b.captura(ruta);
    console.log(`[${v.k}] ${ruta}`);
    console.log(`  ancho documento ${des.scrollW} / pantalla ${des.clientW}` + (des.fuera.length ? '  ⚠ fuera de pantalla: ' + des.fuera.join(' | ') : '  ✓ sin desborde'));
    if (b.consola.length) console.log('  consola:\n   ' + b.consola.join('\n   '));
    else console.log('  consola: sin errores');
  } finally { await b.cerrar(); }
}

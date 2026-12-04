// Datos de peor caso (idea de la skill break-ui): textos larguísimos, números enormes, estados vacíos.
import { lanzar, URL_BASE, CAPS, JS_DESBORDE } from './cdp.mjs';
import { join } from 'node:path';

let fallas = 0;
const ok = (c, m) => { if (!c) fallas++; console.log((c ? '  ✓ ' : '  ✗ FALLA: ') + m); };

for (const cfg of [{ k: 'pc', ancho: 1440, alto: 900, movil: false, dsf: 1 }, { k: 'movil', ancho: 390, alto: 844, movil: true, dsf: 2 }]) {
  console.log(`\n=== ${cfg.k} (${cfg.ancho}px)`);
  const b = await lanzar(cfg);
  try {
    // 1) Catálogo con productos extremos
    await b.ir(URL_BASE + 'productos.html', 800);
    await b.evaluar(`(()=>{
      const largo = 'Superpomadadefijacionextremaparacabellorebeldeperoconnombremuylargosinespacios'.repeat(2);
      const malos = [
        {nombre: largo, descripcion: 'Descripción '.repeat(40), presentacion: '1000 ml edición limitada coleccionista', precio: 12345.67, etiqueta: 'Edición especial limitada', forma:'tarro', imagen:'', disponible:true},
        {nombre: 'Agotado', descripcion: 'x', presentacion: '1 u', precio: 0, etiqueta:'', forma:'peine', imagen:'', disponible:false},
        {nombre: 'Sin descripción', descripcion: '', presentacion: '', precio: 1, etiqueta:'', forma:'noexiste', imagen:'', disponible:true},
        {nombre: '<img src=x onerror=alert(1)> & "comillas"', descripcion: '<b>negrita</b>', presentacion: '"', precio: 5, etiqueta:'', forma:'spray', imagen:'', disponible:true}
      ];
      document.querySelector('#grid').innerHTML = malos.map(EBP.cardProducto).join('');
    })()`);
    await b.cargarTodo();
    let d = await b.evaluar(JS_DESBORDE);
    ok(d.scrollW <= d.clientW && d.fuera.length === 0, `productos extremos sin desborde (doc ${d.scrollW}/${d.clientW})` + (d.fuera.length ? ' → ' + d.fuera.join(' | ') : ''));
    ok(await b.evaluar(`document.querySelectorAll('#grid img[src="x"]').length`) === 0, 'el HTML malicioso en el nombre se muestra como texto (no se ejecuta)');
    await b.captura(join(CAPS, `break-productos-${cfg.k}.png`), { completa: false });

    // 2) Filtro sin resultados + búsqueda con tildes
    await b.ir(URL_BASE + 'productos.html', 600);
    await b.escribir('#q', 'zzzz');
    ok((await b.evaluar(`document.querySelector('#grid').textContent`)).includes('No encontramos'), 'búsqueda sin resultados muestra estado vacío');
    await b.evaluar(`document.querySelector('#q').value=''; document.querySelector('#q').dispatchEvent(new Event('input',{bubbles:true}))`);
    await b.escribir('#q', 'balsamo');
    ok((await b.evaluar(`document.querySelector('#n').textContent`)).startsWith('1 producto'), 'buscar «balsamo» (sin tilde) encuentra «Bálsamo»');

    // 3) Reserva con nombre larguísimo y notas largas
    await b.ir(URL_BASE + 'reservar.html?servicio=corte-clasico&tienda=tienda-1', 700);
    const hora = await b.evaluar(`document.querySelector('input[name=hora]:not(:disabled)').value`);
    await b.clic(`input[name=hora][value="${hora}"]`);
    await b.clic('#sig');
    await b.escribir('#f-nombre', 'Maximiliano' + 'a'.repeat(50));
    await b.escribir('#f-celular', '+51 987654321');
    await b.escribir('#f-notas', 'n'.repeat(200));
    await b.clic('button[type=submit]');
    d = await b.evaluar(JS_DESBORDE);
    ok(d.scrollW <= d.clientW && d.fuera.length === 0, `confirmación con nombre de 61 letras sin desborde (doc ${d.scrollW}/${d.clientW})` + (d.fuera.length ? ' → ' + d.fuera.join(' | ') : ''));
    ok((await b.evaluar(`document.querySelector('#panel').textContent`)).includes('EBP-'), 'la reserva se crea igualmente (+51 y espacios normalizados)');
    ok(await b.evaluar(`JSON.parse(localStorage.getItem('ebp.citas.v1'))[0].celular`) === '987654321', 'celular con +51 se guarda como 987654321');
    await b.captura(join(CAPS, `break-confirmacion-${cfg.k}.png`), { completa: false });
    await b.clic('[data-accion="ver-mis"]');
    d = await b.evaluar(JS_DESBORDE);
    ok(d.scrollW <= d.clientW, `«Mis citas» sin desborde (doc ${d.scrollW}/${d.clientW})`);

    // 4) Estado vacío de «Mis citas» (otro perfil limpio)
    await b.evaluar(`localStorage.clear()`);
    await b.ir(URL_BASE + 'reservar.html#mis-citas', 600);
    ok((await b.evaluar(`document.querySelector('#lista-citas').textContent`)).includes('Aún no tienes citas'), 'estado vacío de «Mis citas»');

    // 5) Almacenamiento bloqueado: la reserva debe seguir funcionando en memoria y avisar
    await b.ir(URL_BASE + 'reservar.html', 500);
    const r = await b.evaluar(`(()=>{
      const orig = Storage.prototype.setItem; Storage.prototype.setItem = function(){ throw new Error('bloqueado'); };
      const t=EBP.tienda('tienda-2'), s=EBP.servicio('barba'); let dia,h;
      for (const d of EBP.citas.dias(t)) { const l=EBP.citas.turnos(t,s,d.fecha).filter(x=>x.libre); if(l.length){dia=d.fecha;h=l[0].hora;break;} }
      const res = EBP.citas.crear({servicioId:'barba',tiendaId:'tienda-2',fecha:dia,hora:h,nombre:'Ana',celular:'987654321'});
      Storage.prototype.setItem = orig; return {ok:res.ok, guardada:res.guardada};
    })()`);
    ok(r.ok === true && r.guardada === false, 'con el almacenamiento bloqueado la cita se crea y se avisa que no se pudo guardar');

    // 6) Teclado: Tab llega al botón de reservar y el foco es visible
    await b.ir(URL_BASE + 'index.html', 500);
    await b.tecla('Tab', 'Tab');
    ok(await b.evaluar(`document.activeElement.className.includes('saltar')`), 'el primer Tab enfoca «Saltar al contenido»');

    console.log(b.consola.length ? '  consola: ' + b.consola.join(' | ') : '  consola: sin errores');
  } catch (e) { fallas++; console.log('  ✗ EXCEPCIÓN: ' + e.message); }
  finally { await b.cerrar(); }
}
console.log(`\nRESULTADO break-ui: ${fallas === 0 ? 'todo correcto' : fallas + ' fallas'}`);
process.exit(fallas ? 1 : 0);

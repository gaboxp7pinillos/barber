// Prueba de punta a punta del sistema de reservas. Uso: node e2e-reserva.mjs <escritorio|movil>
import { lanzar, URL_BASE, CAPS, JS_DESBORDE } from './cdp.mjs';
import { join } from 'node:path';

const modo = process.argv[2] || 'escritorio';
const cfg = modo === 'movil' ? { ancho: 390, alto: 844, movil: true, dsf: 2 } : { ancho: 1440, alto: 900, movil: false, dsf: 1 };
const b = await lanzar(cfg);
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? '  ✓ ' : '  ✗ FALLA: ') + m); };
const ev = (e) => b.evaluar(e);
const foto = (n) => b.captura(join(CAPS, `reserva-${modo}-${n}.png`), { completa: false });

try {
  await b.ir(URL_BASE + 'reservar.html', 1200);
  console.log(`\n[${modo}] 1. Paso 1: servicio`);
  ok(await ev(`document.querySelectorAll('input[name=servicio]').length`) === 7, 'se listan los 7 servicios');
  ok(await ev(`document.querySelector('#sig').disabled`) === true, '«Continuar» está deshabilitado sin elegir');
  await b.clic('input[name=servicio][value="corte-barba"]');
  ok(await ev(`document.querySelector('#sig').disabled`) === false, 'al elegir servicio se habilita «Continuar»');
  ok((await ev(`document.querySelector('#resumen').textContent`)).includes('Corte y barba'), 'el resumen muestra el servicio');
  ok(/S\/\s40/.test(await ev(`document.querySelector('#resumen').textContent`)), 'el resumen muestra el total S/ 40');
  await foto('1-servicio');
  await b.clic('#sig');
  ok(await ev(`document.activeElement.id`) === 't-paso', 'el foco pasa al título del nuevo paso');

  console.log('2. Paso 2: tienda');
  ok(await ev(`document.querySelectorAll('input[name=tienda]').length`) === 3, 'se listan las 3 tiendas');
  await b.clic('input[name=tienda][value="tienda-2"]');
  await b.clic('#sig');

  console.log('3. Paso 3: día y hora');
  const nDias = await ev(`document.querySelectorAll('input[name=dia]').length`);
  ok(nDias === 15, `se ofrecen 15 días (hoy + 14): ${nDias}`);
  ok(await ev(`!!document.querySelector('input[name=dia]:checked')`), 'hay un día preseleccionado con turnos');
  const libres = await ev(`document.querySelectorAll('input[name=hora]:not(:disabled)').length`);
  ok(libres > 0, `hay horarios disponibles (${libres})`);
  ok(await ev(`document.querySelector('#sig').disabled`) === true, '«Continuar» deshabilitado hasta elegir hora');
  const estado = await ev(`document.querySelector('#estado-turnos').textContent`);
  ok(/horarios? disponibles?/.test(estado), 'texto de estado: «' + estado + '»');
  await foto('3-fecha');
  const des3 = await ev(JS_DESBORDE);
  ok(des3.scrollW <= des3.clientW, `paso 3 sin ensanchar la página (documento ${des3.scrollW} / pantalla ${des3.clientW})`);
  ok(await ev(`innerWidth`) === cfg.ancho, `el ancho de layout es ${cfg.ancho} (no se achica la página)`);
  const hora = await ev(`document.querySelector('input[name=hora]:not(:disabled)').value`);
  await b.clic(`input[name=hora][value="${hora}"]`);
  ok(await ev(`document.querySelector('#sig').disabled`) === false, 'al elegir hora se habilita «Continuar»');
  ok((await ev(`document.querySelector('#resumen').textContent`)).includes('Tienda 2'), 'el resumen muestra la tienda');
  await b.clic('#sig');

  console.log('4. Paso 4: datos y validación');
  await b.clic('button[type=submit]');
  ok(await ev(`document.querySelector('#e-nombre').hidden`) === false, 'error en nombre vacío: «' + await ev(`document.querySelector('#e-nombre').textContent`) + '»');
  ok(await ev(`document.querySelector('#e-celular').hidden`) === false, 'error en celular vacío');
  ok(await ev(`document.querySelector('#f-nombre').getAttribute('aria-invalid')`) === 'true', 'aria-invalid en el campo con error');
  ok(await ev(`document.activeElement.id`) === 'f-nombre', 'el foco va al primer campo con error');
  await foto('4-errores');
  await b.escribir('#f-nombre', 'Juan Pérez');
  await b.escribir('#f-celular', '12345');
  await b.escribir('#f-email', 'juan@correo');
  await b.clic('button[type=submit]');
  ok(await ev(`document.querySelector('#e-celular').hidden`) === false, 'celular inválido rechazado');
  ok(await ev(`document.querySelector('#e-email').hidden`) === false, 'correo incompleto rechazado');
  ok(await ev(`document.querySelector('#e-nombre').hidden`) === true, 'el error del nombre se limpia al corregirlo');
  await ev(`document.querySelector('#f-celular').value=''; document.querySelector('#f-email').value='';`);
  await b.escribir('#f-celular', '987 654 321');
  await b.clic('button[type=submit]');

  console.log('5. Confirmación');
  const conf = await ev(`document.querySelector('#panel').textContent`);
  ok(/EBP-[A-Z2-9]{5}/.test(conf), 'se genera un código de reserva: ' + (conf.match(/EBP-[A-Z2-9]{5}/) || ['—'])[0]);
  ok(conf.includes('Tu cita quedó guardada'), 'título en modo prueba');
  ok(conf.includes('Un último paso') && conf.includes('WhatsApp'), 'avisa que falta enviar la cita por WhatsApp');
  // WhatsApp: se abre el enlace exacto y el mensaje de la cita se copia para pegarlo en el chat
  await ev(`window.open = function(u){ window.__abierto = u; return null; }; EBP.copiar = function(t){ window.__copiado = t; return Promise.resolve(true); };`);
  await b.clic('[data-accion="wa"]');
  ok(await ev(`window.__abierto`) === 'https://api.whatsapp.com/message/RPT3IK76WBV7P1?autoload=1&app_absent=0', 'el botón «Enviar cita por WhatsApp» abre tu enlace de WhatsApp');
  const msgWa = await ev(`window.__copiado || ''`);
  ok(/Quiero confirmar mi cita EBP-[A-Z2-9]{5}: Corte y barba en Tienda 2/.test(msgWa), 'el mensaje copiado trae el código, servicio y tienda: «' + msgWa.slice(0, 90) + '…»');
  ok(await ev(`document.querySelector('#resumen').hidden`) === true, 'se oculta el resumen lateral');
  const guardadas = await ev(`JSON.parse(localStorage.getItem('ebp.citas.v1')||'[]')`);
  ok(guardadas.length === 1 && guardadas[0].estado === 'confirmada', 'la cita queda guardada en el navegador');
  ok(guardadas[0].celular === '987654321', 'el celular se guarda normalizado: ' + guardadas[0].celular);
  ok((await ev(`document.querySelector('#n-citas').textContent`)).includes('1'), 'la pestaña «Mis citas» muestra el contador (1)');
  await foto('5-confirmacion');
  const des5 = await ev(JS_DESBORDE);
  ok(des5.scrollW <= des5.clientW, `confirmación sin desborde (documento ${des5.scrollW} / pantalla ${des5.clientW})`);
  const ics = await ev(`EBP.icsCita(JSON.parse(localStorage.getItem('ebp.citas.v1'))[0])`);
  ok(/BEGIN:VCALENDAR[\s\S]*DTSTART;TZID=America\/Lima:\d{8}T\d{6}[\s\S]*END:VCALENDAR/.test(ics), 'el archivo .ics es válido');

  console.log('6. Mis citas y cancelación');
  await b.clic('[data-accion="ver-mis"]');
  ok(await ev(`document.querySelector('#vista-mis').hidden`) === false, 'se abre la vista «Mis citas»');
  ok((await ev(`document.querySelector('#lista-citas').textContent`)).includes('Corte y barba'), 'la cita aparece en «Próximas»');
  await foto('6-mis-citas');
  await b.clic('[data-accion="cancelar"]');
  ok((await ev(`document.querySelector('#lista-citas').textContent`)).includes('¿Cancelar esta cita?'), 'pide confirmación en línea (sin modal)');
  await b.clic('[data-accion="cancelar-no"]');
  ok((await ev(`document.querySelector('#lista-citas').textContent`)).includes('Confirmada'), '«No» conserva la cita');
  await b.clic('[data-accion="cancelar"]');
  await b.clic('[data-accion="cancelar-si"]');
  ok((await ev(`document.querySelector('#lista-citas').textContent`)).includes('Cancelada'), '«Sí» la marca como cancelada');
  ok((await ev(`document.querySelector('#n-citas').textContent`)).trim() === '', 'el contador vuelve a vacío');

  console.log('7. Reglas de disponibilidad');
  const r = await ev(`(()=>{
    const t = EBP.tienda('tienda-1'), s = EBP.servicio('corte-clasico');
    const hoy = EBP.ahora();
    // primer día abierto con turnos
    let dia = null;
    for (const d of EBP.citas.dias(t)) { if (d.abierto && EBP.citas.turnos(t,s,d.fecha).some(x=>x.libre)) { dia = d.fecha; break; } }
    const antes = EBP.citas.turnos(t,s,dia).filter(x=>x.libre);
    const h = antes[0].hora;
    // llenar las 3 sillas en ese horario
    const res = [];
    for (let i=0;i<3;i++) res.push(EBP.citas.crear({servicioId:'corte-clasico',tiendaId:'tienda-1',fecha:dia,hora:h,nombre:'Prueba '+i,celular:'987654321'}).ok);
    const cuarta = EBP.citas.crear({servicioId:'corte-clasico',tiendaId:'tienda-1',fecha:dia,hora:h,nombre:'Cuarta',celular:'987654321'});
    // un servicio largo que cruza ese turno también debe fallar
    const cruza = EBP.citas.crear({servicioId:'color',tiendaId:'tienda-1',fecha:dia,hora:EBP.deMin(EBP.aMin(h)-30),nombre:'Cruza',celular:'987654321'});
    // otra tienda sigue libre
    const otra = EBP.citas.turnos(EBP.tienda('tienda-3'),s,dia).filter(x=>x.hora===h)[0];
    // nada de horarios pasados hoy
    const limite = hoy.min + 60;
    const pasados = EBP.citas.turnos(t,s,hoy.fecha).filter(x=>x.libre && EBP.aMin(x.hora) < limite).length;
    // fuera de horario (domingo cierra 16:00): ningún turno que termine después
    let dom = EBP.citas.dias(t).find(d=>EBP.diaSemana(d.fecha)===0 && d.abierto);
    const domMax = dom ? Math.max(...EBP.citas.turnos(t,s,dom.fecha).map(x=>EBP.aMin(x.hora)+s.duracion)) : null;
    return {dia, h, tres: res, cuartaOk: cuarta.ok, cuartaMsg: cuarta.error, cruzaOk: cruza.ok, otraLibre: otra && otra.libre, pasados, domMax};
  })()`);
  ok(r.tres.every(Boolean), `se aceptan 3 citas en el mismo turno (3 sillas): ${r.dia} ${r.h}`);
  ok(r.cuartaOk === false, 'la 4.ª cita en el mismo turno se rechaza: «' + r.cuartaMsg + '»');
  ok(r.cruzaOk === false, 'un servicio largo que se cruza con un turno lleno también se rechaza');
  ok(r.otraLibre === true, 'otra tienda mantiene ese horario libre');
  ok(r.pasados === 0, 'no se ofrecen horarios pasados ni con menos de 60 min de anticipación hoy');
  ok(r.domMax === null || r.domMax <= 16 * 60, 'ningún turno termina después del cierre (domingo 16:00)');

  console.log('8. Enlace directo desde el inicio');
  await b.ir(URL_BASE + `reservar.html?servicio=corte-clasico&tienda=tienda-3&fecha=${r.dia}&hora=${r.h === '10:00' ? '10:30' : r.h}`, 800);
  const url2 = await ev(`document.querySelector('#t-paso').textContent`);
  console.log('  paso inicial:', url2);
  ok(url2 === 'Casi listo' || url2 === 'Elige día y hora', 'con servicio+tienda+turno válido salta al paso final o al de hora');
  await b.ir(URL_BASE + 'reservar.html?servicio=NOEXISTE&tienda=tienda-1', 600);
  ok((await ev(`document.querySelector('#t-paso').textContent`)).includes('Qué te vamos'), 'un servicio inválido en la URL se ignora (vuelve al paso 1)');
  await b.ir(URL_BASE + 'reservar.html#mis-citas', 600);
  ok(await ev(`document.querySelector('#vista-mis').hidden`) === false, '#mis-citas abre la pestaña de citas');

  console.log('9. Estructura y accesibilidad');
  await b.ir(URL_BASE + 'reservar.html', 600);
  const des = await ev(JS_DESBORDE);
  ok(des.fuera.length === 0, 'sin desborde horizontal' + (des.fuera.length ? ': ' + des.fuera.join(', ') : ''));
  ok(await ev(`document.querySelector('html').lang`) === 'es-PE', 'idioma es-PE');
  ok(await ev(`[...document.querySelectorAll('input,select,textarea')].every(e=>e.type==='hidden'||e.labels&&e.labels.length>0||e.getAttribute('aria-label'))`), 'todos los campos tienen etiqueta');

  console.log(b.consola.length ? '\nConsola:\n  ' + b.consola.join('\n  ') : '\nConsola: sin errores');
  ok(b.consola.length === 0, 'sin errores ni avisos en consola');
} catch (e) {
  fail++; console.log('  ✗ EXCEPCIÓN: ' + e.message);
} finally {
  await b.cerrar();
}
console.log(`\n[${modo}] RESULTADO: ${pass} correctas, ${fail} fallidas`);
process.exit(fail ? 1 : 0);

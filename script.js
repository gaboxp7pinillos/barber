/* ==========================================================================
   script.js â€” programaciÃ³n de index.html (El Barbero Pelao)
   ReÃºne, en este orden, lo que antes se cargaba desde js/anim-head.js, js/iconos.js,
   js/comun.js, js/carrito.js, js/inicio.js y js/movimiento.js. El orden importa:
   cada parte usa lo que define la anterior (window.EBP).
   Los DATOS siguen aparte (data/negocio.js y data/productos.js) y se cargan ANTES
   que este archivo: son lo que el dueÃ±o edita (tiendas, precios, productos, WhatsApp).
   ========================================================================== */

/* ##########################################################################
   PARTE 1/6 Â· DECIDIR SI SE PUEDE ANIMAR (antes se ejecutaba en el <head>)
   (antes: js/anim-head.js)
   ########################################################################## */

/* Se ejecuta en el <head>, antes de pintar: decide si la web puede animarse.
   - Si la persona pidió "reducir movimiento" en su sistema, o pausó las animaciones con el
     botón del pie de página, no se marca "anim" y todo se muestra quieto y completo.
   - Si no, <html class="anim"> activa los estados iniciales de las animaciones de entrada. */
(function () {
  var d = document.documentElement, quieto = false;
  try { quieto = localStorage.getItem('ebp.quieto') === '1'; } catch (e) { /* sin almacenamiento */ }
  var reducido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (quieto) d.setAttribute('data-quieto', '1');
  if (!quieto && !reducido) d.classList.add('anim');
})();

/* ##########################################################################
   PARTE 2/6 Â· ÃCONOS SVG y dibujos de producto
   (antes: js/iconos.js)
   ########################################################################## */

/* Íconos de la web: SVG dibujados a mano, un solo trazo (1.75) y puntas redondas.
   Uso: EBP.icono('reloj') devuelve el <svg> listo para insertar.
   Cada ícono lleva la clase "ico-<nombre>" para poder animarlo desde css/animaciones.css.
   El reloj (manecilla) y las tijeras (hojas) tienen partes sueltas que se mueven. */
(function () {
  'use strict';

  var D = {
    'flecha':       '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'flecha-izq':   '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    'chevron':      '<path d="M9 6l6 6-6 6"/>',
    'chevron-abajo':'<path d="M6 9l6 6 6-6"/>',
    'check':        '<path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/>',
    'doble-check':  '<path pathLength="1" d="M2.5 12.5l4.5 4.5L15 8"/><path pathLength="1" d="M10.5 15.5l1.5 1.5L21 7.5"/>',
    'cerrar':       '<path d="M6 6l12 12M18 6L6 18"/>',
    'menu':         '<path d="M4 7h16M4 12h16M4 17h16"/>',
    'mas':          '<path d="M12 5v14M5 12h14"/>',
    'menos':        '<path d="M5 12h14"/>',
    'buscar':       '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    'calendario':   '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    'reloj':        '<circle cx="12" cy="12" r="8.5"/><path d="M12 12l2.9 1.9"/><g class="mano"><path d="M12 12V7"/></g>',
    'pin':          '<path d="M12 21s7-6.2 7-11.2A7 7 0 0 0 5 9.8C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.4"/>',
    'usuario':      '<circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c.8-3.8 3.7-5.8 7.5-5.8s6.7 2 7.5 5.8"/>',
    'telefono':     '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    'whatsapp':     '<path d="M20 11.5a8 8 0 0 1-11.9 7L4 20l1.5-4A8 8 0 1 1 20 11.5z"/><path d="M9.2 8.8c.3 2.4 2.4 4.6 5 5.4l1.3-1.3-1.9-1-.9.7a4 4 0 0 1-2-2l.7-.9-1-1.9z"/>',
    'descargar':    '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
    'copiar':       '<rect x="8.5" y="8.5" width="11" height="11" rx="2.2"/><path d="M15.5 8.5V6.7a2.2 2.2 0 0 0-2.2-2.2H6.7a2.2 2.2 0 0 0-2.2 2.2v6.6a2.2 2.2 0 0 0 2.2 2.2h1.8"/>',
    'info':         '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.2M12 7.8v.1"/>',
    'alerta':       '<path d="M12 4l9 16H3L12 4z"/><path d="M12 10v4.5M12 17.2v.1"/>',
    'bolsa':        '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/>',
    'carrito':      '<path d="M3 4.5h2.3l1.7 9.3a1.6 1.6 0 0 0 1.6 1.3h8.1a1.6 1.6 0 0 0 1.6-1.2l1.3-6.1H6.2"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/>',
    'corazon':      '<path d="M12 20.3s-7.6-4.6-7.6-10.3A4.2 4.2 0 0 1 12 7.5a4.2 4.2 0 0 1 7.6 2.5c0 5.7-7.6 10.3-7.6 10.3z"/>',
    'basura':       '<path d="M4.5 7h15M10 7V4.8h4V7M6.5 7l.9 12.2h9.2L17.5 7M10 11v5M14 11v5"/>',
    'tijera':       '<g class="hoja hoja-a"><circle cx="6.5" cy="6.5" r="2.8"/><path d="M8.8 8.3L20 18.5"/></g><g class="hoja hoja-b"><circle cx="6.5" cy="17.5" r="2.8"/><path d="M8.8 15.7L20 5.5"/></g>',
    'navaja':       '<rect x="3" y="8" width="18" height="8" rx="1.8"/><rect x="8.5" y="11" width="7" height="2" rx="1"/>',
    'peine':        '<rect x="3" y="6" width="18" height="6" rx="1.8"/><path d="M6 12v5.5M9.5 12v5.5M13 12v5.5M16.5 12v5.5"/>',
    'brocha':       '<path d="M9.5 21h5M10.5 21v-4.5M13.5 21v-4.5"/><path d="M7.5 16.5h9c.9-3.2.5-6.2-1.3-8.7-.9-1.3-2-2.5-3.2-3.3-1.2.8-2.3 2-3.2 3.3-1.8 2.5-2.2 5.5-1.3 8.7z"/>',
    'estrella':     '<path d="M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8L12 3.8z"/>'
  };

  // Dibujos de producto (cuadro 96×96) para cuando aún no hay foto.
  var F = {
    'tarro':   '<rect x="20" y="40" width="56" height="38" rx="7"/><rect x="25" y="26" width="46" height="14" rx="4"/><path d="M33 54h30M33 64h20"/>',
    'botella': '<rect x="28" y="42" width="40" height="42" rx="9"/><path d="M40 42V30h16v12M43 30v-9h10v9"/><path d="M36 58h24M36 68h14"/>',
    'spray':   '<rect x="30" y="42" width="30" height="42" rx="7"/><path d="M38 42V31h14v11M38 31l-6-7h20l-2 7"/><g class="gotas"><path d="M62 25l11-4M63 31h12M62 37l11 4"/></g><path d="M36 58h18"/>',
    'tubo':    '<rect x="30" y="14" width="36" height="9" rx="2.5"/><path d="M30 23h36l-3.5 46h-29L30 23z"/><rect x="38" y="69" width="20" height="15" rx="3.5"/><path d="M39 38h18M40 49h16"/>',
    'peine':   '<rect x="12" y="34" width="72" height="16" rx="5"/><path d="M21 50v24M31 50v24M41 50v24M51 50v24M61 50v24M71 50v24"/>',
    'cepillo': '<rect x="24" y="12" width="48" height="42" rx="21"/><path d="M38 24v18M48 20v26M58 24v18"/><path d="M42 54h12l-1.5 28a4.5 4.5 0 0 1-9 0L42 54z"/>'
  };

  function svg(contenido, clase, viewBox, trazo) {
    return '<svg class="' + clase + '" viewBox="' + viewBox + '" fill="none" stroke="currentColor" stroke-width="' +
      trazo + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + contenido + '</svg>';
  }

  window.EBP = window.EBP || {};
  window.EBP.icono = function (nombre, clase) {
    return svg(D[nombre] || D.info, 'ico ico-' + nombre + (clase ? ' ' + clase : ''), '0 0 24 24', 1.75);
  };
  window.EBP.forma = function (nombre) {
    return svg(F[nombre] || F.tarro, 'forma forma-' + (F[nombre] ? nombre : 'tarro'), '0 0 96 96', 2.5);
  };
})();

/* ##########################################################################
   PARTE 3/6 Â· NÃšCLEO COMÃšN: utilidades, horarios, citas, WhatsApp, tarjeta de producto, cabecera y pie
   (antes: js/comun.js)
   ########################################################################## */

/* Núcleo común de la web: utilidades, cabecera/pie compartidos y almacén de citas.
   Cada página carga: data/negocio.js, js/iconos.js, js/comun.js y luego su propio script. */
(function () {
  'use strict';

  var N = window.NEGOCIO;
  var EBP = window.EBP = window.EBP || {};

  /* ------------------------------------------------------------------ */
  /* Utilidades básicas                                                  */
  /* ------------------------------------------------------------------ */
  var $ = EBP.$ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = EBP.$$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  // Escapa texto antes de meterlo en HTML (los datos vienen de archivos editables).
  EBP.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  EBP.soles = function (n) {
    var v = Number(n) || 0;
    var dec = Math.abs(v % 1) > 0.001 ? 2 : 0;
    return 'S/\u00A0' + v.toLocaleString('es-PE', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  };

  EBP.duracion = function (min) {
    if (min < 60) return min + ' min';
    var h = Math.floor(min / 60), m = min % 60;
    return h + ' h' + (m ? ' ' + m + ' min' : '');
  };

  EBP.servicio = function (id) { return N.servicios.filter(function (s) { return s.id === id; })[0] || null; };
  EBP.tienda = function (id) { return N.tiendas.filter(function (t) { return t.id === id; })[0] || null; };
  EBP.precioServicio = function (s) { return (s.desde ? 'desde ' : '') + EBP.soles(s.precio); };

  /* ------------------------------------------------------------------ */
  /* Fechas y horas (siempre en hora de Lima, sin depender del equipo)   */
  /* ------------------------------------------------------------------ */
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var DIAS_CORTO = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var MESES_CORTO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  EBP.DIAS = DIAS; EBP.DIAS_CORTO = DIAS_CORTO; EBP.MESES = MESES; EBP.MESES_CORTO = MESES_CORTO;

  var fmtLima = null;
  try {
    fmtLima = new Intl.DateTimeFormat('en-CA', {
      timeZone: N.zonaHoraria, hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
    });
  } catch (e) { fmtLima = null; }

  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  EBP.pad = pad;

  // "Ahora" en Lima: { fecha:'YYYY-MM-DD', min: minutosDesdeMedianoche, dow: 0-6 }
  EBP.ahora = function () {
    var d = new Date(), y, m, dia, h, mi;
    if (fmtLima) {
      var p = {};
      fmtLima.formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
      y = +p.year; m = +p.month; dia = +p.day; h = +p.hour; mi = +p.minute;
    } else {
      y = d.getFullYear(); m = d.getMonth() + 1; dia = d.getDate(); h = d.getHours(); mi = d.getMinutes();
    }
    var fecha = y + '-' + pad(m) + '-' + pad(dia);
    return { fecha: fecha, min: h * 60 + mi, dow: new Date(Date.UTC(y, m - 1, dia)).getUTCDay() };
  };

  EBP.partesFecha = function (f) { var a = f.split('-'); return { y: +a[0], m: +a[1], d: +a[2] }; };
  EBP.diaSemana = function (f) { var p = EBP.partesFecha(f); return new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay(); };
  EBP.sumarDias = function (f, n) {
    var p = EBP.partesFecha(f), d = new Date(Date.UTC(p.y, p.m - 1, p.d + n));
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  };
  EBP.aMin = function (hhmm) { var a = hhmm.split(':'); return (+a[0]) * 60 + (+a[1]); };
  EBP.deMin = function (min) { return pad(Math.floor(min / 60)) + ':' + pad(min % 60); };
  // Minutos absolutos de una fecha+hora (para comparar entre días distintos).
  EBP.minAbs = function (fecha, hhmm) {
    var p = EBP.partesFecha(fecha);
    return Date.UTC(p.y, p.m - 1, p.d) / 60000 + EBP.aMin(hhmm);
  };
  EBP.fechaLarga = function (f) {
    var p = EBP.partesFecha(f), dow = EBP.diaSemana(f);
    return DIAS[dow] + ' ' + p.d + ' de ' + MESES[p.m - 1];
  };
  EBP.cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  // 24 h -> "3:30 p. m."
  EBP.hora12 = function (hhmm) {
    var m = EBP.aMin(hhmm), h = Math.floor(m / 60), mi = m % 60, suf = h >= 12 ? 'p. m.' : 'a. m.';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + pad(mi) + ' ' + suf;
  };

  /* Estado de una tienda ahora mismo: abierta/cerrada y el texto para mostrar. */
  EBP.estadoTienda = function (t) {
    var a = EBP.ahora(), h = t.horario[a.dow];
    if (h && a.min >= EBP.aMin(h[0]) && a.min < EBP.aMin(h[1])) {
      return { abierta: true, texto: 'Abierto hasta las ' + EBP.hora12(h[1]) };
    }
    if (h && a.min < EBP.aMin(h[0])) {
      return { abierta: false, texto: 'Abre hoy a las ' + EBP.hora12(h[0]) };
    }
    for (var i = 1; i <= 7; i++) {
      var dow = (a.dow + i) % 7, n = t.horario[dow];
      if (n) return { abierta: false, texto: 'Cerrado · abre ' + (i === 1 ? 'mañana' : 'el ' + DIAS[dow]) + ' a las ' + EBP.hora12(n[0]) };
    }
    return { abierta: false, texto: 'Cerrado' };
  };

  /* Resumen legible del horario semanal agrupando días iguales. */
  EBP.resumenHorario = function (t) {
    var orden = [1, 2, 3, 4, 5, 6, 0], grupos = [];
    orden.forEach(function (d) {
      var h = t.horario[d], clave = h ? h[0] + '-' + h[1] : 'cerrado', ult = grupos[grupos.length - 1];
      if (ult && ult.clave === clave) ult.dias.push(d);
      else grupos.push({ clave: clave, dias: [d], h: h });
    });
    return grupos.map(function (g) {
      var dias = g.dias.length === 1 ? EBP.cap(DIAS_CORTO[g.dias[0]]) :
        EBP.cap(DIAS_CORTO[g.dias[0]]) + ' a ' + DIAS_CORTO[g.dias[g.dias.length - 1]];
      return { dias: dias, horas: g.h ? EBP.hora12(g.h[0]).replace(':00', '') + ' – ' + EBP.hora12(g.h[1]).replace(':00', '') : 'Cerrado' };
    });
  };

  /* ------------------------------------------------------------------ */
  /* WhatsApp y redes                                                    */
  /* ------------------------------------------------------------------ */
  // Dos formas de conectar WhatsApp (ver data/negocio.js):
  //  · número  -> https://wa.me/<número>?text=...  (el mensaje llega ya escrito)
  //  · enlace  -> el enlace de WhatsApp Business; no siempre acepta mensaje precargado,
  //               así que además se COPIA el mensaje para que el cliente lo pegue.
  var numeroWa = function () { return String(N.contacto.whatsapp || '').replace(/\D/g, ''); };
  var enlaceWa = function () {
    var u = String(N.contacto.whatsappEnlace || '').trim();
    return /^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(u) ? u : '';
  };
  EBP.waPrecarga = function () { return /^\d{8,15}$/.test(numeroWa()); };
  EBP.waActivo = function () { return EBP.waPrecarga() || !!enlaceWa(); };
  EBP.waLink = function (texto) {
    if (EBP.waPrecarga()) return 'https://wa.me/' + numeroWa() + '?text=' + encodeURIComponent(texto || '');
    return enlaceWa() || '#';   // el enlace de WhatsApp Business se usa tal cual, sin añadirle parámetros
  };

  // Copia al portapapeles (con alternativa para navegadores que lo restringen).
  EBP.copiar = function (texto) {
    return new Promise(function (res) {
      var viejo = function () {
        try {
          var t = document.createElement('textarea');
          t.value = texto; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;opacity:0';
          document.body.appendChild(t); t.select();
          var ok = document.execCommand('copy'); t.remove(); res(!!ok);
        } catch (e) { res(false); }
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(function () { res(true); }, viejo);
      else viejo();
    });
  };

  // Abre WhatsApp con el mensaje. Si el mensaje no puede ir precargado, lo copia y avisa.
  EBP.enviarWa = function (texto) {
    var copiado = EBP.waPrecarga() ? Promise.resolve(false) : EBP.copiar(texto);
    window.open(EBP.waLink(texto), '_blank', 'noopener');
    copiado.then(function (ok) {
      if (!EBP.waPrecarga() && EBP.avisar) {
        EBP.avisar(ok ? 'Copiamos tu mensaje. Pégalo en el chat de WhatsApp y envíalo.' : 'Escríbenos por WhatsApp y cuéntanos tu pedido.', 'copiar');
      }
    });
  };

  /* ------------------------------------------------------------------ */
  /* Almacén de citas (localStorage; en memoria si el navegador lo bloquea) */
  /* ------------------------------------------------------------------ */
  var KEY = 'ebp.citas.v1', memoria = [];
  function leer() {
    try { var raw = localStorage.getItem(KEY); var v = raw ? JSON.parse(raw) : []; return Array.isArray(v) ? v : []; }
    catch (e) { return memoria.slice(); }
  }
  function escribir(lista) {
    memoria = lista.slice();
    try { localStorage.setItem(KEY, JSON.stringify(lista)); return true; } catch (e) { return false; }
  }

  EBP.citas = {
    todas: function () { return leer(); },
    activas: function () { return leer().filter(function (c) { return c.estado === 'confirmada'; }); },

    // Turnos del día para una tienda y un servicio, con su disponibilidad.
    turnos: function (tienda, servicio, fecha) {
      var h = tienda.horario[EBP.diaSemana(fecha)];
      if (!h) return [];
      var paso = N.reservas.intervaloMin, ini = EBP.aMin(h[0]), fin = EBP.aMin(h[1]), out = [];
      var ocupadas = leer().filter(function (c) { return c.estado === 'confirmada' && c.tiendaId === tienda.id && c.fecha === fecha; });
      var a = EBP.ahora(), limite = EBP.minAbs(a.fecha, EBP.deMin(a.min)) + N.reservas.anticipacionMin;
      for (var t = ini; t + servicio.duracion <= fin; t += paso) {
        var cruzan = ocupadas.filter(function (c) {
          var cs = EBP.aMin(c.hora), ce = cs + c.duracion;
          return cs < t + servicio.duracion && ce > t;
        }).length;
        var pasado = EBP.minAbs(fecha, EBP.deMin(t)) < limite;
        out.push({ hora: EBP.deMin(t), libre: !pasado && cruzan < tienda.sillas, pasado: pasado });
      }
      return out;
    },

    // Fechas reservables (las que tienen horario) a partir de hoy.
    dias: function (tienda) {
      var hoy = EBP.ahora().fecha, out = [];
      for (var i = 0; i <= N.reservas.diasAdelante; i++) {
        var f = EBP.sumarDias(hoy, i);
        out.push({ fecha: f, abierto: !!tienda.horario[EBP.diaSemana(f)] });
      }
      return out;
    },

    crear: function (d) {
      var s = EBP.servicio(d.servicioId), t = EBP.tienda(d.tiendaId);
      if (!s || !t) return { ok: false, error: 'Servicio o tienda no válidos.' };
      var turno = EBP.citas.turnos(t, s, d.fecha).filter(function (x) { return x.hora === d.hora; })[0];
      if (!turno || !turno.libre) return { ok: false, error: 'Ese horario ya no está disponible. Elige otro, por favor.' };
      var cita = {
        id: codigo(), servicioId: s.id, tiendaId: t.id, fecha: d.fecha, hora: d.hora, duracion: s.duracion, precio: s.precio,
        nombre: d.nombre, celular: d.celular, email: d.email || '', notas: d.notas || '',
        estado: 'confirmada', creadaEn: new Date().toISOString()
      };
      var lista = leer(); lista.push(cita);
      var guardada = escribir(lista);
      return { ok: true, cita: cita, guardada: guardada };
    },

    cancelar: function (id) {
      var lista = leer().map(function (c) { if (c.id === id) c.estado = 'cancelada'; return c; });
      escribir(lista);
    }
  };

  function codigo() {
    var abc = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', s = '';
    var buf = new Uint8Array(5);
    (window.crypto || window.msCrypto).getRandomValues(buf);
    for (var i = 0; i < 5; i++) s += abc.charAt(buf[i] % abc.length);
    return 'EBP-' + s;
  }

  /* Archivo .ics para agregar la cita al calendario del cliente. */
  EBP.icsCita = function (c) {
    var s = EBP.servicio(c.servicioId), t = EBP.tienda(c.tiendaId);
    var p = EBP.partesFecha(c.fecha), ini = EBP.aMin(c.hora), fin = ini + c.duracion;
    var f = function (m) { return p.y + pad(p.m) + pad(p.d) + 'T' + pad(Math.floor(m / 60)) + pad(m % 60) + '00'; };
    var ahora = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var esc = function (x) { return String(x).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); };
    return [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//El Barbero Pelao//Reservas//ES', 'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT', 'UID:' + c.id + '@elbarberopelao', 'DTSTAMP:' + ahora,
      'DTSTART;TZID=' + N.zonaHoraria + ':' + f(ini), 'DTEND;TZID=' + N.zonaHoraria + ':' + f(fin),
      'SUMMARY:' + esc(s.nombre + ' · ' + N.nombre),
      'LOCATION:' + esc(t.nombre + (t.direccion ? ', ' + t.direccion : '') + ', ' + t.zona),
      'DESCRIPTION:' + esc('Código de reserva: ' + c.id),
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
  };

  /* ------------------------------------------------------------------ */
  /* Tarjeta de producto (inicio y catálogo)                             */
  /* ------------------------------------------------------------------ */
  EBP.cardProducto = function (p) {
    var agotado = p.disponible === false;
    var img = p.imagen
      ? '<img src="' + EBP.esc(p.imagen) + '" alt="' + EBP.esc(p.nombre) + '" loading="lazy" decoding="async">'
      : EBP.forma(p.forma);
    var etiqueta = agotado ? '<span class="etiqueta etiqueta--agotado">Agotado</span>' : (p.etiqueta ? '<span class="etiqueta">' + EBP.esc(p.etiqueta) + '</span>' : '');
    var esFav = !!(EBP.favs && EBP.favs.tiene(p.id));
    var id = EBP.esc(p.id), nombre = EBP.esc(p.nombre);
    // Toda la tarjeta abre el detalle (botón del título estirado); el corazón queda por encima.
    return '<article class="pcard' + (agotado ? ' pcard--agotado' : '') + '" data-id="' + id + '">' +
      '<div class="pcard__img">' + etiqueta + img +
        '<button type="button" class="fav" data-fav="' + id + '" aria-pressed="' + esFav + '" aria-label="' + (esFav ? 'Quitar ' + nombre + ' de favoritos' : 'Guardar ' + nombre + ' en favoritos') + '">' +
          EBP.icono('corazon') + '<span class="fav__chispas" aria-hidden="true"></span></button>' +
      '</div>' +
      '<div class="pcard__body"><h3><button type="button" class="pcard__abrir" data-abrir="' + id + '">' + nombre + '</button></h3>' +
      '<p class="pcard__desc">' + EBP.esc(p.descripcion) + '</p>' +
      '<div class="pcard__pie"><div><p class="pcard__pres">' + EBP.esc(p.presentacion) + '</p><p class="precio">' + EBP.soles(p.precio) + '</p></div>' +
        '<span class="pcard__ir" aria-hidden="true">' + EBP.icono('flecha') + '</span></div></div>' +
    '</article>';
  };

  /* ------------------------------------------------------------------ */
  /* Cabecera y pie compartidos                                          */
  /* ------------------------------------------------------------------ */
  var PAGINAS = [
    { id: 'inicio',    href: 'index.html',     texto: 'Inicio' },
    { id: 'servicios', href: 'servicios.html', texto: 'Servicios' },
    { id: 'productos', href: 'productos.html', texto: 'Productos' },
    { id: 'nosotros',  href: 'nosotros.html',  texto: 'Nosotros' }
  ];

  function redUrl(nombre, base) { return (N.redes && N.redes[nombre]) || base; }

  function montarLayout() {
    var actual = document.body.getAttribute('data-pagina') || '';
    var hCab = $('#cabecera'), hPie = $('#pie');

    if (hCab) {
      hCab.outerHTML =
        '<a class="saltar" href="#contenido">Saltar al contenido</a>' +
        '<header class="cab" id="cabecera">' +
          '<div class="cab__in contenedor">' +
            '<a class="marca" href="index.html" aria-label="' + EBP.esc(N.nombre) + ', ir al inicio">' +
              '<img src="assets/img/logo-sm.png" width="56" height="60" alt="" decoding="async">' +
              '<span class="marca__txt">El Barbero <b>Pelao</b></span>' +
            '</a>' +
            // En pantallas chicas y medianas este <nav> es el panel del menú de las 3 rayitas:
            // cada fila entra escalonada (--n) y termina con los botones y la franja del poste.
            '<nav class="nav" id="nav" aria-label="Principal">' +
              PAGINAS.map(function (p, i) {
                return '<a href="' + p.href + '" style="--n:' + i + '"' + (p.id === actual ? ' aria-current="page"' : '') + '><span class="nav__t">' + p.texto + '</span>' + EBP.icono('flecha') + '</a>';
              }).join('') +
              '<a href="reservar.html#mis-citas" style="--n:' + PAGINAS.length + '"' + (actual === 'mis-citas' ? ' aria-current="page"' : '') + '><span class="nav__t">Mis citas</span>' + EBP.icono('flecha') + '</a>' +
              '<button type="button" class="nav__fav" data-cajon="favoritos" style="--n:' + (PAGINAS.length + 1) + '"><span class="nav__t">Favoritos</span>' + EBP.icono('corazon') + '</button>' +
              '<div class="nav__acc" style="--n:' + (PAGINAS.length + 2) + '">' +
                '<a class="btn btn--oro btn--lg nav__reservar" href="reservar.html">' + EBP.icono('calendario') + 'Reservar cita</a>' +
                (EBP.waActivo() ? '<a class="btn btn--borde btn--lg nav__wa" href="' + EBP.esc(EBP.waLink('')) + '" target="_blank" rel="noopener">' + EBP.icono('whatsapp') + 'WhatsApp</a>' : '') +
              '</div>' +
              '<div class="franja nav__franja" aria-hidden="true"></div>' +
            '</nav>' +
            '<div class="cab__acc">' +
              '<button class="icon-btn icon-btn--fav" type="button" id="btn-fav" aria-label="Favoritos">' + EBP.icono('corazon') + '<span class="insignia" hidden></span></button>' +
              '<button class="icon-btn" type="button" id="btn-carrito" aria-label="Carrito">' + EBP.icono('carrito') + '<span class="insignia" hidden></span></button>' +
              '<a class="btn btn--oro btn--sm" href="reservar.html">' + EBP.icono('calendario') + 'Reservar cita</a>' +
              '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav" aria-label="Abrir menú"><span class="barras" aria-hidden="true"><i></i><i></i><i></i></span></button>' +
            '</div>' +
          '</div>' +
          '<div class="menu-fondo" aria-hidden="true"></div>' +
        '</header>';
    }

    if (hPie) {
      var tiendas = N.tiendas.map(function (t) {
        var r = EBP.resumenHorario(t)[0];
        return '<li><strong>' + EBP.esc(t.nombre) + '</strong><span>' + EBP.esc(t.zona) + (r ? ' · ' + EBP.esc(r.dias) + ' ' + EBP.esc(r.horas) : '') + '</span></li>';
      }).join('');
      var redes = [
        { k: 'instagram', base: 'https://www.instagram.com/', img: 'assets/img/redes/instagram.png', nombre: 'Instagram' },
        { k: 'facebook',  base: 'https://www.facebook.com/',  img: 'assets/img/redes/facebook.webp', nombre: 'Facebook' },
        { k: 'youtube',   base: 'https://www.youtube.com/',   img: 'assets/img/redes/youtube.webp',  nombre: 'YouTube' }
      ].map(function (r) {
        return '<a class="red" href="' + EBP.esc(redUrl(r.k, r.base)) + '" target="_blank" rel="noopener" aria-label="' + r.nombre + ' de ' + EBP.esc(N.nombre) + '">' +
          '<img src="' + r.img + '" width="32" height="32" alt="" loading="lazy" decoding="async"></a>';
      }).join('');
      var contacto = '';
      if (EBP.waActivo()) contacto += '<a class="enlace-ico" href="' + EBP.waLink('Hola, quiero hacer una consulta.') + '" target="_blank" rel="noopener">' + EBP.icono('whatsapp') + 'Escríbenos por WhatsApp</a>';
      if (N.contacto.telefono) contacto += '<a class="enlace-ico" href="tel:' + EBP.esc(N.contacto.telefono.replace(/[^\d+]/g, '')) + '">' + EBP.icono('telefono') + EBP.esc(N.contacto.telefono) + '</a>';
      if (N.contacto.email) contacto += '<a class="enlace-ico" href="mailto:' + EBP.esc(N.contacto.email) + '">' + EBP.esc(N.contacto.email) + '</a>';

      hPie.outerHTML =
        '<footer class="pie" id="pie">' +
          '<div class="franja" aria-hidden="true"></div>' +
          '<div class="contenedor pie__grid">' +
            '<div class="pie__marca">' +
              '<img src="assets/img/logo.png" width="180" height="190" alt="' + EBP.esc(N.nombre) + ', barbershop desde ' + N.desde + '" loading="lazy" decoding="async">' +
              '<p>Cortes, peinados y artículos para el cabello en ' + EBP.esc(N.ciudad) + '.</p>' +
            '</div>' +
            '<div><h2 class="pie__tit">Navegar</h2><ul class="pie__lista">' +
              PAGINAS.map(function (p) { return '<li><a href="' + p.href + '">' + p.texto + '</a></li>'; }).join('') +
              '<li><a href="reservar.html">Reservar cita</a></li><li><a href="reservar.html#mis-citas">Mis citas</a></li>' +
            '</ul></div>' +
            '<div><h2 class="pie__tit">Nuestras tiendas</h2><ul class="pie__tiendas">' + tiendas + '</ul></div>' +
            '<div><h2 class="pie__tit">Síguenos</h2><div class="redes">' + redes + '</div>' + (contacto ? '<div class="pie__contacto">' + contacto + '</div>' : '') + '</div>' +
          '</div>' +
          '<div class="contenedor pie__fin"><p>© ' + new Date().getFullYear() + ' ' + EBP.esc(N.nombre) + ' · ' + EBP.esc(N.ciudad) + ', Perú</p>' +
            '<button type="button" class="quieto-btn" id="btn-quieto" aria-pressed="false">' + EBP.icono('estrella') + '<span>Pausar animaciones</span></button></div>' +
        '</footer>';
    }

    // Botón flotante de WhatsApp (en todas las páginas)
    if (EBP.waActivo()) {
      var fab = document.createElement('a');
      fab.className = 'wa-fab';
      fab.href = EBP.waLink('');
      fab.target = '_blank'; fab.rel = 'noopener';
      fab.setAttribute('aria-label', 'Escribir por WhatsApp');
      fab.innerHTML = EBP.icono('whatsapp') + '<span class="wa-fab__txt">WhatsApp</span>';
      document.body.appendChild(fab);
    }

    if (actual !== 'reservar') {
      var barra = document.createElement('a');
      barra.className = 'cta-movil';
      barra.href = 'reservar.html';
      barra.innerHTML = EBP.icono('calendario') + 'Reservar cita';
      document.body.appendChild(barra);
    }

    // Menú de las 3 rayitas (pantallas de menos de 1180 px). Los estilos y la animación están en
    // la parte "MENÚ MÓVIL" de style.css; aquí solo se abre, se cierra y se cuida el teclado.
    var btn = $('.menu-btn'), nav = $('#nav'), fondo = $('.menu-fondo');
    if (btn && nav) {
      var raiz = document.documentElement;
      var abierto = function () { return document.body.classList.contains('menu-abierto'); };
      var pintar = function (si) {
        document.body.classList.toggle('menu-abierto', si);
        raiz.classList.toggle('menu-abierto', si);            // bloquea el scroll de la página mientras está abierto
        btn.setAttribute('aria-expanded', String(si));
        btn.setAttribute('aria-label', si ? 'Cerrar menú' : 'Abrir menú');
      };
      var cerrar = function (devolverFoco) { if (!abierto()) return; pintar(false); if (devolverFoco) btn.focus(); };
      EBP.cerrarMenu = function () { cerrar(false); };
      btn.addEventListener('click', function (e) {
        var abrir = !abierto();
        pintar(abrir);
        // Con teclado (clic sin puntero) el foco entra al primer enlace del menú
        if (abrir && e.detail === 0) {
          var intentos = 0;
          var enfocar = function () {       // en un celular lento el panel puede tardar en estar visible: se reintenta unas veces
            var a = $('a', nav);
            if (a) a.focus({ preventScroll: true });
            if (a && !nav.contains(document.activeElement) && ++intentos < 6 && abierto()) setTimeout(enfocar, 70);
          };
          setTimeout(enfocar, 80);
        }
      });
      nav.addEventListener('click', function (e) { if (e.target.closest('a')) cerrar(false); });
      if (fondo) fondo.addEventListener('click', function () { cerrar(false); });     // tocar fuera cierra
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(true); });
      window.matchMedia('(min-width: 1180px)').addEventListener('change', function () { cerrar(false); });
    }
  }

  EBP.montarLayout = montarLayout;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montarLayout);
  else montarLayout();
})();

/* ##########################################################################
   PARTE 4/6 Â· CARRITO, FAVORITOS y ventana emergente de producto
   (antes: js/carrito.js)
   ########################################################################## */

/* Favoritos, carrito y ventana emergente de producto.
   - Los productos salen de data/productos.js; el carrito y los favoritos se guardan en el navegador.
   - El carrito es un "chat": cada producto agregado aparece como un mensaje enviado, la tienda
     "escribe…" y responde con el total. Al final el pedido se envía por WhatsApp.
   Se carga en todas las páginas (la cabecera tiene los botones de favoritos y carrito). */
(function () {
  'use strict';
  var N = window.NEGOCIO, E = window.EBP, $ = E.$, $$ = E.$$, esc = E.esc;
  var PROD = window.PRODUCTOS || [];
  var CATS = window.CATEGORIAS || [];

  var producto = E.producto = function (id) { return PROD.filter(function (p) { return p.id === id; })[0] || null; };
  var reducido = function () {
    return document.documentElement.hasAttribute('data-quieto') || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };

  /* ---- Almacenamiento (si el navegador lo bloquea, funciona en memoria) ---- */
  var K_CARRO = 'ebp.carrito.v1', K_FAV = 'ebp.favoritos.v1', memoria = {};
  function leer(k) {
    try { var v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : (memoria[k] || []); }
    catch (e) { return memoria[k] || []; }
  }
  function escribir(k, v) { memoria[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* solo en memoria */ } }
  function emitir(tipo, id) { document.dispatchEvent(new CustomEvent('ebp:cambio', { detail: { tipo: tipo, id: id } })); }

  /* ---- Carrito ---------------------------------------------------------- */
  function items() {
    return leer(K_CARRO).filter(function (it) { return producto(it.id) && it.cant > 0; })
      .map(function (it) { return { id: it.id, cant: Math.min(9, it.cant) }; });
  }
  E.carro = {
    items: items,
    cantidad: function () { return items().reduce(function (a, i) { return a + i.cant; }, 0); },
    total: function () { return items().reduce(function (a, i) { return a + producto(i.id).precio * i.cant; }, 0); },
    agregar: function (id, cant) {
      var p = producto(id); if (!p || p.disponible === false) return false;
      var l = items(), it = l.filter(function (x) { return x.id === id; })[0];
      if (it) it.cant = Math.min(9, it.cant + (cant || 1)); else l.push({ id: id, cant: Math.min(9, cant || 1) });
      escribir(K_CARRO, l); emitir('carro', id); return true;
    },
    cambiar: function (id, delta) {
      var l = items().map(function (x) { if (x.id === id) x.cant = Math.max(0, Math.min(9, x.cant + delta)); return x; }).filter(function (x) { return x.cant > 0; });
      escribir(K_CARRO, l); emitir('carro', id);
    },
    quitar: function (id) { escribir(K_CARRO, items().filter(function (x) { return x.id !== id; })); emitir('carro', id); },
    vaciar: function () { escribir(K_CARRO, []); emitir('carro'); },
    texto: function () {
      var l = items().map(function (i) {
        var p = producto(i.id);
        return '• ' + i.cant + ' × ' + p.nombre + (p.presentacion ? ' (' + p.presentacion + ')' : '') + ' — ' + E.soles(p.precio * i.cant);
      });
      return 'Hola, quiero hacer este pedido:\n' + l.join('\n') + '\nTotal: ' + E.soles(E.carro.total());
    }
  };

  /* ---- Favoritos --------------------------------------------------------- */
  function favLista() { return leer(K_FAV).filter(function (id) { return !!producto(id); }); }
  E.favs = {
    lista: favLista,
    tiene: function (id) { return favLista().indexOf(id) !== -1; },
    alternar: function (id) {
      var l = favLista(), i = l.indexOf(id), ahora;
      if (i === -1) { l.push(id); ahora = true; } else { l.splice(i, 1); ahora = false; }
      escribir(K_FAV, l); emitir('favs', id); return ahora;
    }
  };

  /* ---- Piezas visuales: insignias y corazones sincronizados ----------------- */
  function rebotar(el, clase) {
    if (!el || reducido()) return;
    el.classList.remove(clase); void el.offsetWidth; el.classList.add(clase);
    setTimeout(function () { el.classList.remove(clase); }, 800);
  }
  function pintarInsignias(animar) {
    var nc = E.carro.cantidad(), nf = favLista().length;
    var bc = $('#btn-carrito'), bf = $('#btn-fav');
    [[bc, nc, 'Carrito', 'producto'], [bf, nf, 'Favoritos', 'favorito']].forEach(function (x) {
      if (!x[0]) return;
      var ins = $('.insignia', x[0]);
      ins.hidden = x[1] === 0; ins.textContent = x[1];
      x[0].setAttribute('aria-label', x[2] + (x[1] ? ' (' + x[1] + ')' : ''));
      if (animar) rebotar(ins, 'pop');
    });
  }
  function pintarCorazones() {
    $$('[data-fav]').forEach(function (b) {
      var id = b.getAttribute('data-fav'), p = producto(id), on = E.favs.tiene(id);
      b.setAttribute('aria-pressed', String(on));
      if (p) b.setAttribute('aria-label', (on ? 'Quitar ' : 'Guardar ') + p.nombre + (on ? ' de favoritos' : ' en favoritos'));
    });
  }

  /* ---- Diálogos (ventana de producto y cajón del carrito) -------------------- */
  function crearDialog(id, etiqueta, clase) {
    var d = document.createElement('dialog');
    d.id = id; d.className = clase; d.setAttribute('aria-labelledby', etiqueta);
    document.body.appendChild(d);
    d.addEventListener('click', function (e) { if (e.target === d) cerrar(d); });          // clic en el fondo
    d.addEventListener('cancel', function (e) { e.preventDefault(); cerrar(d); });         // tecla Esc, con animación
    return d;
  }
  function abrir(d) {
    if (d.open) return;
    if (EBP.cerrarMenu) EBP.cerrarMenu();      // si el menú de las 3 rayitas estaba abierto, se cierra
    d.showModal();
    document.documentElement.classList.add('sin-scroll');
    // Se fuerza un recálculo y se añade la clase al momento (en vez de esperar al siguiente cuadro con
    // requestAnimationFrame): si el navegador pausa los cuadros, el diálogo no queda abierto pero invisible.
    void d.offsetWidth;
    d.classList.add('abierto');
  }
  function cerrar(d, despues) {
    if (!d.open) { if (despues) despues(); return; }
    d.classList.remove('abierto'); d.classList.add('cerrando');
    var fin = function () {
      d.classList.remove('cerrando'); d.close();
      if (!document.querySelector('dialog[open]')) document.documentElement.classList.remove('sin-scroll');
      if (despues) despues();
    };
    if (reducido()) fin(); else setTimeout(fin, 230);
  }

  var dlgProd = crearDialog('modal-prod', 'mp-titulo', 'modal-prod');
  var dlgCajon = crearDialog('cajon', 'cajon-titulo', 'cajon');

  /* ---- Avisos tipo mensaje de texto ----------------------------------------- */
  var cont = document.createElement('div');
  cont.className = 'toasts'; cont.setAttribute('role', 'status'); cont.setAttribute('aria-live', 'polite');
  document.body.appendChild(cont);

  function quitarToast(t) { if (!t.parentNode) return; t.classList.add('sale'); setTimeout(function () { t.remove(); }, reducido() ? 0 : 280); }
  function toast(html, clase, ms) {
    var t = document.createElement('div');
    t.className = 'burbuja toast ' + clase; t.innerHTML = html;
    cont.appendChild(t);
    while (cont.children.length > 4) cont.firstChild.remove();
    if (ms) setTimeout(function () { quitarToast(t); }, ms);
    return t;
  }
  // Aviso suelto, como un mensaje que nos llega.
  E.avisar = function (texto, icono) {
    toast((icono ? E.icono(icono) : '') + '<span>' + esc(texto) + '</span>', 'burbuja--ellos', 5000);
  };

  // Al agregar: sale nuestro mensaje, la tienda "escribe…" y responde con el total.
  function toastAgregado(p, cant) {
    var yo = toast(
      '<span>Agregué <strong>' + esc(p.nombre) + '</strong>' + (cant > 1 ? ' × ' + cant : '') + '</span>' +
      '<span class="burbuja__meta">' + E.icono('doble-check') + '</span>', 'burbuja--yo', 6500);
    setTimeout(function () {
      var tecleando = toast('<span class="puntos" aria-hidden="true"><i></i><i></i><i></i></span>', 'burbuja--ellos burbuja--escribiendo', 0);
      setTimeout(function () {
        quitarToast(tecleando);
        var n = E.carro.cantidad();
        var r = toast(
          '<span>¡Anotado! Llevas <strong>' + n + (n === 1 ? ' producto' : ' productos') + '</strong> · ' + esc(E.soles(E.carro.total())) + '</span>' +
          '<button type="button" class="burbuja__btn" data-cajon="carrito">Ver pedido</button>', 'burbuja--ellos', 6000);
        if (!yo.parentNode) return;
      }, reducido() ? 0 : 950);
    }, reducido() ? 0 : 420);
  }

  /* ---- Vuelo del producto hacia el carrito --------------------------------------- */
  function volar(rect) {
    var destino = $('#btn-carrito');
    if (reducido() || !destino || !rect || !el_animable()) { rebotar(destino, 'rebota'); return; }
    var r2 = destino.getBoundingClientRect(), sx = rect.left + rect.width / 2, sy = rect.top + rect.height / 2;
    var dx = r2.left + r2.width / 2 - sx, dy = r2.top + r2.height / 2 - sy;
    var el = document.createElement('div');
    el.className = 'vuela'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = E.icono('carrito');
    el.style.left = (sx - 20) + 'px'; el.style.top = (sy - 20) + 'px';
    document.body.appendChild(el);
    var a = el.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: 'translate(' + dx * .55 + 'px,' + (dy * .55 - 70) + 'px) scale(1.15)', opacity: 1, offset: .55 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.4)', opacity: .25 }
    ], { duration: 680, easing: 'cubic-bezier(.5,0,.25,1)' });
    a.onfinish = function () { el.remove(); rebotar(destino, 'rebota'); pintarInsignias(true); };
  }
  function el_animable() { return typeof Element.prototype.animate === 'function'; }

  /* ---- Ventana emergente del producto ------------------------------------------------ */
  var cantidadModal = 1;
  function abrirProducto(id) {
    var p = producto(id); if (!p) return;
    var cat = CATS.filter(function (c) { return c.id === p.categoria; })[0];
    var agotado = p.disponible === false, fav = E.favs.tiene(id);
    cantidadModal = 1;
    var img = p.imagen ? '<img src="' + esc(p.imagen) + '" alt="' + esc(p.nombre) + '" decoding="async">' : E.forma(p.forma);
    var etiqueta = agotado ? '<span class="etiqueta etiqueta--agotado">Agotado</span>' : (p.etiqueta ? '<span class="etiqueta">' + esc(p.etiqueta) + '</span>' : '');
    var consulta = EBP_waConsulta(p);
    dlgProd.innerHTML =
      '<div class="mp">' +
        '<button type="button" class="cerrar-btn mp__x" data-cerrar aria-label="Cerrar">' + E.icono('cerrar') + '</button>' +
        '<div class="mp__img">' + etiqueta + img + '</div>' +
        '<div class="mp__info">' +
          '<h2 id="mp-titulo">' + esc(p.nombre) + '</h2>' +
          '<div class="mp__tags">' + (cat ? '<span class="tag">' + esc(cat.nombre) + '</span>' : '') + (p.presentacion ? '<span class="tag">' + esc(p.presentacion) + '</span>' : '') + '</div>' +
          '<p class="mp__desc">' + esc(p.descripcion) + '</p>' +
          '<p class="precio mp__precio">' + esc(E.soles(p.precio)) + '</p>' +
          '<div class="mp__acc">' +
            (agotado ? '<p class="mp__agotado">Este producto está agotado por ahora.</p>' :
              '<div class="cant" role="group" aria-label="Cantidad">' +
                '<button type="button" data-cant="-1" aria-label="Menos">' + E.icono('menos') + '</button>' +
                '<output id="mp-cant" aria-live="polite">1</output>' +
                '<button type="button" data-cant="1" aria-label="Más">' + E.icono('mas') + '</button></div>' +
              '<button type="button" class="btn btn--oro btn--lg mp__add" data-add="' + esc(id) + '">' + E.icono('carrito') + '<span>Agregar al carrito</span><span class="mp__sub" id="mp-sub">' + esc(E.soles(p.precio)) + '</span></button>') +
            '<button type="button" class="fav fav--grande" data-fav="' + esc(id) + '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Quitar de favoritos' : 'Guardar en favoritos') + '">' + E.icono('corazon') + '<span class="fav__chispas" aria-hidden="true"></span></button>' +
          '</div>' +
          (consulta ? '<button type="button" class="enlace-ico mp__wa" data-wa-consulta="' + esc(id) + '">' + E.icono('whatsapp') + 'Preguntar por este producto</button>' : '') +
        '</div>' +
      '</div>';
    abrir(dlgProd);
  }
  function EBP_waConsulta(p) { return E.waActivo() && p.disponible !== false; }

  /* ---- Cajón del carrito y favoritos (estilo chat) -------------------------------------- */
  var tabActual = 'carrito', confirmandoVaciar = false;

  function miniImg(p) { return p.imagen ? '<img src="' + esc(p.imagen) + '" alt="" decoding="async">' : E.forma(p.forma); }

  function cuerpoCarrito(l, nuevoId) {
    var h = '<div class="chat">' +
      '<div class="burbuja burbuja--ellos"><span>Arma tu pedido aquí y envíalo por WhatsApp para confirmar disponibilidad.</span></div>';
    if (!l.length) {
      return h + '<div class="burbuja burbuja--ellos"><span>Tu carrito está vacío. Toca un producto para ver su detalle y agregarlo.</span></div>' +
        '<a class="btn btn--borde btn--sm chat__accion" href="productos.html">Ver productos</a></div>';
    }
    l.forEach(function (it) {
      var p = producto(it.id);
      h += '<div class="burbuja burbuja--yo item' + (it.id === nuevoId ? ' burbuja--nueva' : '') + '" data-id="' + esc(it.id) + '">' +
        '<div class="item__img">' + miniImg(p) + '</div>' +
        '<div class="item__txt"><p class="item__n">' + esc(p.nombre) + '</p><p class="item__s">' + esc((p.presentacion ? p.presentacion + ' · ' : '') + E.soles(p.precio) + ' c/u') + '</p>' +
          '<div class="cant cant--chica" role="group" aria-label="Cantidad de ' + esc(p.nombre) + '">' +
            '<button type="button" data-accion="menos" data-id="' + esc(it.id) + '" aria-label="Quitar uno de ' + esc(p.nombre) + '">' + E.icono('menos') + '</button>' +
            '<output>' + it.cant + '</output>' +
            '<button type="button" data-accion="mas" data-id="' + esc(it.id) + '" aria-label="Agregar uno más de ' + esc(p.nombre) + '"' + (it.cant >= 9 ? ' disabled' : '') + '>' + E.icono('mas') + '</button></div></div>' +
        '<div class="item__der"><p class="item__t">' + esc(E.soles(p.precio * it.cant)) + '</p>' +
          '<button type="button" class="item__x" data-accion="quitar" data-id="' + esc(it.id) + '" aria-label="Quitar ' + esc(p.nombre) + ' del carrito">' + E.icono('basura') + '</button></div>' +
      '</div>';
    });
    var n = E.carro.cantidad();
    h += '<div class="burbuja burbuja--ellos resumen-chat' + (nuevoId ? ' burbuja--responde' : '') + '">' +
      (nuevoId ? '<span class="puntos" aria-hidden="true"><i></i><i></i><i></i></span>' : '') +
      '<span class="resumen-chat__txt">Llevas <strong>' + n + (n === 1 ? ' producto' : ' productos') + '</strong> · Total <strong>' + esc(E.soles(E.carro.total())) + '</strong></span></div>';
    return h + '</div>';
  }

  function cuerpoFavs(l) {
    var h = '<div class="chat"><div class="burbuja burbuja--ellos"><span>Guarda lo que te gusta con el corazón y agrégalo al carrito cuando quieras.</span></div>';
    if (!l.length) {
      return h + '<div class="burbuja burbuja--ellos"><span>Aún no tienes favoritos. Toca el corazón de un producto para guardarlo.</span></div>' +
        '<a class="btn btn--borde btn--sm chat__accion" href="productos.html">Ver productos</a></div>';
    }
    l.forEach(function (id) {
      var p = producto(id), ag = p.disponible === false;
      h += '<div class="burbuja burbuja--ellos item item--fav" data-id="' + esc(id) + '">' +
        '<div class="item__img">' + miniImg(p) + '</div>' +
        '<div class="item__txt"><p class="item__n">' + esc(p.nombre) + '</p><p class="item__s">' + esc((p.presentacion ? p.presentacion + ' · ' : '') + E.soles(p.precio)) + (ag ? ' · Agotado' : '') + '</p>' +
          '<button type="button" class="btn btn--oro btn--sm" data-accion="agregar-fav" data-id="' + esc(id) + '"' + (ag ? ' disabled' : '') + '>' + E.icono('carrito') + 'Agregar al carrito</button></div>' +
        '<div class="item__der"><button type="button" class="item__x item__x--fav" data-accion="quitar-fav" data-id="' + esc(id) + '" aria-label="Quitar ' + esc(p.nombre) + ' de favoritos">' + E.icono('corazon') + '</button></div>' +
      '</div>';
    });
    return h + '</div>';
  }

  function pieCajon(l, favs) {
    if (tabActual === 'favoritos') {
      return favs.some(function (id) { return producto(id).disponible !== false; })
        ? '<button type="button" class="btn btn--oro btn--bloque" data-accion="agregar-todos">' + E.icono('carrito') + 'Agregar todos al carrito</button>' : '';
    }
    if (!l.length) return '';
    var envio = E.waActivo()
      ? '<button type="button" class="btn btn--oro btn--lg btn--bloque" data-accion="enviar">' + E.icono('whatsapp') + 'Enviar pedido por WhatsApp</button>'
      : '<button type="button" class="btn btn--oro btn--lg btn--bloque" data-accion="copiar">' + E.icono('copiar') + 'Copiar pedido</button>';
    var vaciar = confirmandoVaciar
      ? '<div class="cj__vaciar"><span>¿Vaciar el carrito?</span><button type="button" class="btn btn--sm" style="background:var(--ladrillo);color:var(--crema)" data-accion="vaciar-si">Sí, vaciar</button><button type="button" class="btn btn--borde btn--sm" data-accion="vaciar-no">No</button></div>'
      : '<button type="button" class="cj__vaciar-btn" data-accion="vaciar">Vaciar carrito</button>';
    return '<div class="cj__total"><span>Total</span><strong>' + esc(E.soles(E.carro.total())) + '</strong></div>' + envio + vaciar;
  }

  function pintarCajon(nuevoId) {
    var l = E.carro.items(), favs = favLista();
    var activo = document.activeElement, foco = null;
    if (activo && dlgCajon.contains(activo) && activo.getAttribute) {
      foco = { a: activo.getAttribute('data-accion'), i: activo.getAttribute('data-id'), t: activo.getAttribute('data-tab') };
    }
    var tab = function (id, txt, n) {
      return '<button type="button" class="cj__tab" role="tab" data-tab="' + id + '" aria-selected="' + (tabActual === id) + '">' + txt + (n ? ' <span class="cj__n">' + n + '</span>' : '') + '</button>';
    };
    dlgCajon.innerHTML =
      '<div class="cj">' +
        '<header class="cj__cab"><h2 id="cajon-titulo">Tu pedido</h2><button type="button" class="cerrar-btn" data-cerrar aria-label="Cerrar">' + E.icono('cerrar') + '</button></header>' +
        '<div class="cj__tabs" role="tablist" aria-label="Carrito y favoritos">' + tab('carrito', 'Carrito', E.carro.cantidad()) + tab('favoritos', 'Favoritos', favs.length) + '</div>' +
        '<div class="cj__cuerpo" id="cj-cuerpo" role="tabpanel" tabindex="0">' + (tabActual === 'carrito' ? cuerpoCarrito(l, nuevoId) : cuerpoFavs(favs)) + '</div>' +
        '<footer class="cj__pie" id="cj-pie">' + pieCajon(l, favs) + '</footer>' +
      '</div>';
    var cuerpo = $('#cj-cuerpo');
    if (tabActual === 'carrito' && nuevoId) cuerpo.scrollTop = cuerpo.scrollHeight;     // como un chat: lo nuevo abajo
    if (foco) {
      var sel = foco.t ? '[data-tab="' + foco.t + '"]' : '[data-accion="' + foco.a + '"]' + (foco.i ? '[data-id="' + foco.i + '"]' : '');
      var el = $(sel, dlgCajon); if (el && !el.disabled) el.focus({ preventScroll: true });
    }
  }
  function abrirCajon(tab, nuevoId) {
    tabActual = tab || 'carrito'; confirmandoVaciar = false;
    pintarCajon(nuevoId); abrir(dlgCajon);
  }

  /* ---- Acciones ---------------------------------------------------------------------------- */
  function alternarFav(id, boton) {
    var on = E.favs.alternar(id), p = producto(id);
    if (on && boton) {
      boton.classList.remove('estalla'); void boton.offsetWidth; boton.classList.add('estalla');
      setTimeout(function () { boton.classList.remove('estalla'); }, 900);
    }
    if (on && p) toast(E.icono('corazon') + '<span>Guardaste <strong>' + esc(p.nombre) + '</strong> en favoritos</span>', 'burbuja--ellos burbuja--fav', 3200);
  }

  function agregarDesdeModal(id, boton) {
    var p = producto(id), cant = cantidadModal, rect = boton.getBoundingClientRect();
    if (!E.carro.agregar(id, cant)) return;
    boton.classList.add('hecho');
    cerrar(dlgProd, function () {
      volar(rect);
      toastAgregado(p, cant);
      if (reducido()) pintarInsignias(true);
    });
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    var b;

    if ((b = t.closest('[data-fav]'))) { alternarFav(b.getAttribute('data-fav'), b); return; }
    if ((b = t.closest('[data-abrir]'))) { abrirProducto(b.getAttribute('data-abrir')); return; }
    if (t.closest('#btn-carrito')) { abrirCajon('carrito'); return; }
    if (t.closest('#btn-fav')) { abrirCajon('favoritos'); return; }
    if ((b = t.closest('[data-cajon]'))) {
      if (EBP.cerrarMenu) EBP.cerrarMenu();
      var destino = b.getAttribute('data-cajon');
      if (dlgProd.open) cerrar(dlgProd, function () { abrirCajon(destino); }); else abrirCajon(destino);
      return;
    }
    if ((b = t.closest('[data-cerrar]'))) { cerrar(b.closest('dialog')); return; }

    // Dentro de la ventana de producto
    if (dlgProd.contains(t)) {
      if ((b = t.closest('[data-cant]'))) {
        cantidadModal = Math.max(1, Math.min(9, cantidadModal + Number(b.getAttribute('data-cant'))));
        $('#mp-cant').textContent = cantidadModal;
        var pr = producto($('.mp__add') ? $('.mp__add').getAttribute('data-add') : '');
        if (pr) $('#mp-sub').textContent = E.soles(pr.precio * cantidadModal);
        return;
      }
      if ((b = t.closest('[data-add]'))) { agregarDesdeModal(b.getAttribute('data-add'), b); return; }
      if ((b = t.closest('[data-wa-consulta]'))) {
        var pc = producto(b.getAttribute('data-wa-consulta'));
        E.enviarWa('Hola, quiero consultar por: ' + pc.nombre + (pc.presentacion ? ' (' + pc.presentacion + ')' : '') + '.');
        return;
      }
    }

    // Dentro del cajón
    if (dlgCajon.contains(t)) {
      if ((b = t.closest('[data-tab]'))) { tabActual = b.getAttribute('data-tab'); confirmandoVaciar = false; pintarCajon(); return; }
      if ((b = t.closest('[data-accion]'))) {
        var acc = b.getAttribute('data-accion'), id = b.getAttribute('data-id');
        if (acc === 'mas') E.carro.cambiar(id, 1);
        else if (acc === 'menos') E.carro.cambiar(id, -1);
        else if (acc === 'quitar') E.carro.quitar(id);
        else if (acc === 'agregar-fav') { if (E.carro.agregar(id, 1)) { tabActual = 'carrito'; pintarCajon(id); toastSilencioso(); } return; }
        else if (acc === 'quitar-fav') E.favs.alternar(id);
        else if (acc === 'agregar-todos') {
          var ultimo = null;
          favLista().forEach(function (f) { if (E.carro.agregar(f, 1)) ultimo = f; });
          if (ultimo) { tabActual = 'carrito'; pintarCajon(ultimo); }
          return;
        }
        else if (acc === 'vaciar') { confirmandoVaciar = true; pintarCajon(); return; }
        else if (acc === 'vaciar-no') { confirmandoVaciar = false; pintarCajon(); return; }
        else if (acc === 'vaciar-si') { confirmandoVaciar = false; E.carro.vaciar(); return; }
        else if (acc === 'enviar') { E.enviarWa(E.carro.texto()); return; }
        else if (acc === 'copiar') { E.copiar(E.carro.texto()).then(function (ok) { E.avisar(ok ? 'Pedido copiado.' : 'No pudimos copiar el pedido.', 'copiar'); }); return; }
        return;
      }
    }
  });
  function toastSilencioso() { /* el cajón ya muestra el mensaje: no se duplica el aviso */ }

  // Cuando algo cambia (en esta página o en otra pestaña) se refresca todo lo visible.
  document.addEventListener('ebp:cambio', function (e) {
    var d = e.detail || {};
    pintarInsignias(false); pintarCorazones();
    if (d.tipo === 'carro' && d.id && !dlgCajon.open && !dlgProd.open) { /* el aviso lo muestra quien agrega */ }
    if (dlgCajon.open) pintarCajon();
  });
  window.addEventListener('storage', function (e) {
    if (e.key === K_CARRO || e.key === K_FAV) { pintarInsignias(false); pintarCorazones(); if (dlgCajon.open) pintarCajon(); }
  });

  // Al abrir el cajón desde un botón de "agregar" dentro de la lista de favoritos ya hay animación propia.
  // Para el resto de altas (p. ej. desde otra parte) mostramos el aviso en forma de mensaje.
  E.agregarAlCarro = function (id, cant, rectOrigen) {
    var p = producto(id); if (!p || !E.carro.agregar(id, cant || 1)) return false;
    volar(rectOrigen); toastAgregado(p, cant || 1); return true;
  };

  /* ---- Inicio ------------------------------------------------------------------------------------ */
  function iniciar() { pintarInsignias(false); pintarCorazones(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(iniciar, 0); });
  else setTimeout(iniciar, 0);
  document.addEventListener('ebp:render', pintarCorazones);
})();

/* ##########################################################################
   PARTE 5/6 Â· PÃGINA DE INICIO: reserva rÃ¡pida, tiendas, servicios, cinta y productos destacados
   (antes: js/inicio.js)
   ########################################################################## */

/* Inicio: reserva rápida, tiendas con estado, servicios y productos destacados. */
(function () {
  'use strict';
  var N = window.NEGOCIO, E = window.EBP, $ = E.$, esc = E.esc;

  // Este bloque es solo del inicio: en las demás páginas (que comparten este script.js) no hace nada.
  if (!document.getElementById('form-rapida')) return;

  /* Íconos sueltos marcados en el HTML */
  E.$$('[data-ico]').forEach(function (el) { el.outerHTML = E.icono(el.getAttribute('data-ico')); });
  var ic = $('#ico-cal'); if (ic) ic.outerHTML = E.icono('calendario');

  /* ---- Reserva rápida ---------------------------------------------------- */
  var selS = $('#r-servicio'), selT = $('#r-tienda'), fila = $('#r-turnos'), lbl = $('#r-lbl'), ir = $('#r-ir');

  selS.innerHTML = N.servicios.map(function (s) {
    return '<option value="' + esc(s.id) + '">' + esc(s.nombre) + ' · ' + esc(E.precioServicio(s)) + '</option>';
  }).join('');
  selT.innerHTML = N.tiendas.map(function (t) {
    return '<option value="' + esc(t.id) + '">' + esc(t.nombre) + ' · ' + esc(t.zona) + '</option>';
  }).join('');

  function cuando(fecha) {
    var hoy = E.ahora().fecha;
    if (fecha === hoy) return 'hoy';
    if (fecha === E.sumarDias(hoy, 1)) return 'mañana';
    return 'el ' + E.fechaLarga(fecha);
  }

  function proximos() {
    var s = E.servicio(selS.value), t = E.tienda(selT.value);
    var base = 'reservar.html?servicio=' + encodeURIComponent(s.id) + '&tienda=' + encodeURIComponent(t.id);
    ir.href = base;

    var dias = E.citas.dias(t), hallados = [], fecha = '';
    for (var i = 0; i < dias.length && !hallados.length; i++) {
      if (!dias[i].abierto) continue;
      var libres = E.citas.turnos(t, s, dias[i].fecha).filter(function (x) { return x.libre; });
      if (libres.length) { hallados = libres.slice(0, 3); fecha = dias[i].fecha; }
    }
    if (!hallados.length) {
      lbl.textContent = 'No hay turnos libres en los próximos días para esta combinación.';
      fila.innerHTML = '';
      return;
    }
    lbl.innerHTML = 'Primeros turnos libres <strong>' + esc(cuando(fecha)) + '</strong>:';
    fila.innerHTML = hallados.map(function (x) {
      return '<a class="chip-turno" href="' + base + '&fecha=' + fecha + '&hora=' + x.hora + '" aria-label="Reservar ' + esc(cuando(fecha)) + ' a las ' + esc(E.hora12(x.hora)) + '">' + esc(E.hora12(x.hora)) + '</a>';
    }).join('');
  }
  selS.addEventListener('change', proximos);
  selT.addEventListener('change', proximos);
  $('#form-rapida').addEventListener('submit', function (e) { e.preventDefault(); location.href = ir.href; });
  proximos();

  /* ---- Tiendas ------------------------------------------------------------ */
  $('#lista-tiendas').innerHTML = N.tiendas.map(function (t) {
    var est = E.estadoTienda(t);
    var horas = E.resumenHorario(t).map(function (g) { return '<span style="display:block">' + esc(g.dias) + ': ' + esc(g.horas) + '</span>'; }).join('');
    return '<article class="tienda-fila">' +
      '<div><h3>' + esc(t.nombre) + '</h3><p class="tienda-fila__zona">' + esc(t.zona) + (t.direccion ? ' · ' + esc(t.direccion) : '') + '</p></div>' +
      '<p class="tienda-fila__estado"><span class="punto' + (est.abierta ? ' punto--on' : '') + '" aria-hidden="true"></span>' + esc(est.texto) + '</p>' +
      '<div class="tienda-fila__horas">' + horas + '</div>' +
      '<a class="btn btn--borde btn--sm" href="reservar.html?tienda=' + encodeURIComponent(t.id) + '">Reservar aquí</a>' +
    '</article>';
  }).join('');

  /* ---- Servicios (los que tienen foto) ------------------------------------- */
  $('#bento').innerHTML = N.servicios.filter(function (s) { return s.imagen; }).slice(0, 4).map(function (s) {
    return '<a class="tile" href="reservar.html?servicio=' + encodeURIComponent(s.id) + '">' +
      '<img class="tile__img" src="' + esc(s.imagen) + '" alt="" loading="lazy" decoding="async">' +
      '<div class="tile__info"><div><h3>' + esc(s.nombre) + '</h3>' +
      '<p class="tile__meta">' + esc(E.precioServicio(s)) + ' · ' + esc(E.duracion(s.duracion)) + '</p></div>' +
      '<span class="tile__ir" aria-hidden="true">' + E.icono('flecha') + '</span></div>' +
      '<span class="sr">Reservar ' + esc(s.nombre) + '</span></a>';
  }).join('');

  /* ---- Cinta animada con los servicios -------------------------------------- */
  var nombres = N.servicios.map(function (s) { return s.nombre; }).concat(['Productos para el cabello']);
  var iconos = ['tijera', 'peine', 'navaja', 'brocha'];
  var grupo = nombres.map(function (n, i) { return '<span>' + esc(n) + '</span>' + E.icono(iconos[i % iconos.length]); }).join('');
  $('#cinta .cinta__pista').innerHTML = '<div class="cinta__grupo">' + grupo + '</div><div class="cinta__grupo">' + grupo + '</div>';

  /* ---- Productos destacados ------------------------------------------------ */
  $('#destacados').innerHTML = (window.PRODUCTOS || []).filter(function (p) { return p.destacado; }).slice(0, 4).map(E.cardProducto).join('');
})();

/* ##########################################################################
   PARTE 6/6 Â· MOVIMIENTO: apariciÃ³n al hacer scroll, titulares, cabecera, pausa de animaciones
   (antes: js/movimiento.js)
   ########################################################################## */

/* Movimiento de la web: aparición al hacer scroll, titulares por palabras, cabecera,
   y el botón para pausar las animaciones. Los estilos están en css/animaciones.css.
   Todo es progresivo: sin JS o con "reducir movimiento" la página se ve completa y quieta. */
(function () {
  'use strict';
  var E = window.EBP, $ = E.$, $$ = E.$$;
  var html = document.documentElement;

  /* ---- Qué se anima y cómo (selector -> variante) ---------------------------- */
  var REGLAS = [
    ['.hero h1, .pagina-cab h1, .sec__cab h2, .mv h2, .reserva__cab h1, .cta__in h2', 'palabras'],
    ['.pagina-cab .lead, .cta__in .lead, .cta__acc, .sec__cab .enlace-flecha, .nota', 'subir'],
    ['.tienda-fila, .tienda-ficha, .srv, .pcard, .mv > div, .prosa > *, .pie__grid > *, .vacio, .cinta', 'subir'],
    ['.tile', 'tile'],
    ['.galeria figure, .nos-foto', 'revelar'],
    ['.valor', 'izq'],
    ['.cta__logo', 'zoom']
  ];

  var observador = null;

  function animable() { return html.classList.contains('anim') && 'IntersectionObserver' in window; }

  // Parte un titular en palabras (cada una sube desde una máscara), respetando <em> y &nbsp;.
  function dividirPalabras(el) {
    var n = 0;
    (function recorrer(nodo) {
      Array.prototype.slice.call(nodo.childNodes).forEach(function (h) {
        if (h.nodeType === 3) {
          var partes = h.textContent.split(/([ \t\r\n]+)/), frag = document.createDocumentFragment();
          partes.forEach(function (p) {
            if (!p) return;
            if (/^[ \t\r\n]+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var o = document.createElement('span'), i = document.createElement('span');
            o.className = 'pal'; i.className = 'pal__i'; i.style.setProperty('--w', n++); i.textContent = p;
            o.appendChild(i); frag.appendChild(o);
          });
          nodo.replaceChild(frag, h);
        } else if (h.nodeType === 1) recorrer(h);
      });
    })(el);
    return n;
  }

  function mostrar(el, orden) {
    if (el.classList.contains('visto')) return;
    var variante = el.getAttribute('data-rv');
    if (variante !== 'palabras') el.style.transitionDelay = Math.min(orden || 0, 6) * 70 + 'ms';
    el.classList.add('visto');
    // Terminada la entrada se devuelve el elemento a sus estilos normales (hover, etc.).
    var espera = variante === 'palabras' ? 1400 + (Number(el.getAttribute('data-n')) || 0) * 70 : 1500 + Math.min(orden || 0, 6) * 70;
    setTimeout(function () {
      el.classList.remove('rv', 'visto'); el.removeAttribute('data-rv'); el.removeAttribute('data-n'); el.style.transitionDelay = '';
    }, espera);
  }

  function registrar(raiz) {
    REGLAS.forEach(function (regla) {
      var lista = [];
      if (raiz.matches && raiz.matches(regla[0])) lista.push(raiz);
      if (raiz.querySelectorAll) lista = lista.concat(Array.prototype.slice.call(raiz.querySelectorAll(regla[0])));
      lista.forEach(function (el) {
        if (el.hasAttribute('data-rv') || el.closest('dialog')) return;
        el.setAttribute('data-rv', regla[1]); el.classList.add('rv');
        if (regla[1] === 'palabras') el.setAttribute('data-n', dividirPalabras(el));
        if (observador) observador.observe(el); else mostrar(el, 0);
      });
    });
  }

  function iniciarReveal() {
    if (animable()) {
      observador = new IntersectionObserver(function (entradas) {
        var visibles = entradas.filter(function (x) { return x.isIntersecting; });
        visibles.forEach(function (x, i) { observador.unobserve(x.target); mostrar(x.target, i); });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    }
    registrar(document.body);

    // Contenido que se pinta después (listas, productos filtrados…) también entra animado.
    var cola = [], programado = false;
    new MutationObserver(function (muts) {
      muts.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) cola.push(n); }); });
      if (programado || !cola.length) return;
      programado = true;
      requestAnimationFrame(function () { var l = cola.splice(0); programado = false; l.forEach(registrar); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* ---- Pausar / reanudar animaciones ---------------------------------------------- */
  function pintarQuieto() {
    var b = $('#btn-quieto'); if (!b) return;
    var q = html.hasAttribute('data-quieto');
    b.setAttribute('aria-pressed', String(q));
    $('span', b).textContent = q ? 'Reanudar animaciones' : 'Pausar animaciones';
  }
  function alternarQuieto() {
    var pausar = !html.hasAttribute('data-quieto');
    if (pausar) {
      html.setAttribute('data-quieto', '1'); html.classList.remove('anim');
      $$('.rv').forEach(function (el) { el.classList.add('visto'); });
    } else {
      html.removeAttribute('data-quieto');
      var reducido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reducido) html.classList.add('anim');
    }
    try { localStorage.setItem('ebp.quieto', pausar ? '1' : '0'); } catch (e) { /* sin almacenamiento */ }
    pintarQuieto();
  }
  document.addEventListener('click', function (e) { if (e.target.closest('#btn-quieto')) alternarQuieto(); });

  /* ---- Cabecera: sombra al desplazarse ------------------------------------------------ */
  var ultimo = false;
  function alDesplazar() {
    var abajo = window.scrollY > 8;
    if (abajo === ultimo) return;
    ultimo = abajo; var c = $('#cabecera'); if (c) c.classList.toggle('cab--scroll', abajo);
  }
  window.addEventListener('scroll', alDesplazar, { passive: true });

  function iniciar() { iniciarReveal(); pintarQuieto(); alDesplazar(); }
  // Va después de comun.js (que arma cabecera y pie) y de los scripts de cada página.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(iniciar, 0); });
  else setTimeout(iniciar, 0);
})();


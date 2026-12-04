/* Sistema de reservas: 4 pasos, resumen en vivo, confirmación y "Mis citas".
   Las citas se guardan en el navegador (ver EBP.citas en js/comun.js). */
(function () {
  'use strict';
  var N = window.NEGOCIO, E = window.EBP, $ = E.$, $$ = E.$$, esc = E.esc;

  var PASOS = [
    { id: 'servicio', t: 'Servicio' },
    { id: 'tienda',   t: 'Tienda' },
    { id: 'fecha',    t: 'Día y hora' },
    { id: 'datos',    t: 'Tus datos' }
  ];

  var est = {
    paso: 0, servicioId: '', tiendaId: '', fecha: '', hora: '',
    datos: { nombre: '', celular: '', email: '', notas: '' },
    cita: null, guardada: true, mensaje: ''
  };

  var elPasos = $('#pasos'), elBarra = $('#barra'), elPanel = $('#panel'), elResumen = $('#resumen'),
      elGrid = $('#grid-reserva'), elProg = $('#progreso'), elPasoAct = $('#paso-actual');

  var servicio = function () { return E.servicio(est.servicioId); };
  var tienda = function () { return E.tienda(est.tiendaId); };
  var completo = function (i) {
    if (i === 0) return !!servicio();
    if (i === 1) return !!tienda();
    if (i === 2) return !!est.fecha && !!est.hora;
    return false;
  };
  var maxPaso = function () { var i = 0; while (i < 3 && completo(i)) i++; return i; };

  /* ---- Datos que llegan por enlace (inicio, servicios, tiendas) ---------- */
  (function leerUrl() {
    var q = new URLSearchParams(location.search);
    if (E.servicio(q.get('servicio'))) est.servicioId = q.get('servicio');
    if (E.tienda(q.get('tienda'))) est.tiendaId = q.get('tienda');
    var f = q.get('fecha') || '', h = q.get('hora') || '';
    if (servicio() && tienda() && /^\d{4}-\d{2}-\d{2}$/.test(f) && /^\d{2}:\d{2}$/.test(h)) {
      var t = E.citas.turnos(tienda(), servicio(), f).filter(function (x) { return x.hora === h && x.libre; })[0];
      if (t) { est.fecha = f; est.hora = h; }
    }
    est.paso = maxPaso();
  })();

  /* ---- Piezas comunes ---------------------------------------------------- */
  function titulo(txt, sub) {
    return '<h2 id="t-paso" tabindex="-1">' + txt + '</h2>' + (sub ? '<p class="suave">' + sub + '</p>' : '');
  }
  function botones(atras, siguiente, etiqueta, habilitado) {
    return '<div class="paso-acc">' +
      (atras ? '<button type="button" class="btn btn--borde btn--lg" id="atras">' + E.icono('flecha-izq') + 'Atrás</button>' : '') +
      (siguiente ? '<button type="button" class="btn btn--oro btn--lg" id="sig"' + (habilitado ? '' : ' disabled') + '>' + etiqueta + E.icono('flecha') + '</button>' : '') +
    '</div>';
  }

  function pintarPasos() {
    var max = maxPaso();
    elPasos.innerHTML = PASOS.map(function (p, i) {
      var hecho = i < est.paso && completo(i), actual = i === est.paso;
      return '<li><button type="button" class="paso" data-i="' + i + '"' + (actual ? ' aria-current="step"' : '') +
        (hecho ? ' data-hecho="true"' : '') + (i <= max ? '' : ' disabled') + '>' +
        '<span class="paso__n">' + (hecho ? E.icono('check') : (i + 1)) + '</span><span class="paso__t">' + p.t + '</span></button></li>';
    }).join('');
    elPasoAct.textContent = 'Paso ' + (est.paso + 1) + ' de ' + PASOS.length + ' · ' + PASOS[est.paso].t;
    elBarra.style.transform = 'scaleX(' + ((est.paso + 1) / PASOS.length) + ')';
  }

  function pintarResumen() {
    var s = servicio(), t = tienda();
    var fila = function (k, v, ok) { return '<div><dt>' + k + '</dt><dd' + (ok ? '' : ' class="vacio-d"') + '>' + (ok ? v : 'Por elegir') + '</dd></div>'; };
    elResumen.innerHTML = '<h2>Tu cita</h2><dl>' +
      fila('Servicio', s ? esc(s.nombre) + '<br><span class="suave">' + esc(E.duracion(s.duracion)) + '</span>' : '', !!s) +
      fila('Tienda', t ? esc(t.nombre) + ' · ' + esc(t.zona) : '', !!t) +
      fila('Día', est.fecha ? esc(E.cap(E.fechaLarga(est.fecha))) : '', !!est.fecha) +
      fila('Hora', est.hora ? esc(E.hora12(est.hora)) : '', !!est.hora) +
    '</dl>' + (s ? '<div class="resumen__total"><span>Total</span><strong>' + esc((s.desde ? 'desde ' : '') + E.soles(s.precio)) + '</strong></div>' : '');
  }

  /* ---- Paso 1: servicio --------------------------------------------------- */
  function panelServicio() {
    elPanel.innerHTML = titulo('¿Qué te vamos a hacer?', 'Elige el servicio. Puedes cambiarlo antes de confirmar.') +
      '<div class="opciones" role="radiogroup" aria-labelledby="t-paso">' +
      N.servicios.map(function (s, i) {
        return '<label class="opc" style="--n:' + i + '"><input type="radio" name="servicio" value="' + esc(s.id) + '"' + (s.id === est.servicioId ? ' checked' : '') + '>' +
          '<span class="opc__c"><span class="opc__radio" aria-hidden="true"></span>' +
          '<span class="opc__nombre">' + esc(s.nombre) + '</span>' +
          '<span class="opc__der">' + (s.desde ? '<span>desde</span>' : '') + '<strong>' + esc(E.soles(s.precio)) + '</strong><span>' + esc(E.duracion(s.duracion)) + '</span></span>' +
          '<span class="opc__det">' + esc(s.descripcion) + '</span></span></label>';
      }).join('') + '</div>' + botones(false, true, 'Continuar', !!servicio());
  }

  /* ---- Paso 2: tienda ----------------------------------------------------- */
  function panelTienda() {
    elPanel.innerHTML = titulo('¿En qué tienda?', 'Todas atienden con reserva. Elige la que te quede mejor.') +
      '<div class="opciones" role="radiogroup" aria-labelledby="t-paso">' +
      N.tiendas.map(function (t, i) {
        var e = E.estadoTienda(t);
        return '<label class="opc" style="--n:' + i + '"><input type="radio" name="tienda" value="' + esc(t.id) + '"' + (t.id === est.tiendaId ? ' checked' : '') + '>' +
          '<span class="opc__c"><span class="opc__radio" aria-hidden="true"></span>' +
          '<span class="opc__nombre">' + esc(t.nombre) + ' · ' + esc(t.zona) + '</span>' +
          '<span class="opc__der"><span style="display:inline-flex;align-items:center;gap:8px"><span class="punto' + (e.abierta ? ' punto--on' : '') + '" aria-hidden="true"></span>' + (e.abierta ? 'Abierto ahora' : 'Cerrado ahora') + '</span></span>' +
          '<span class="opc__det">' + esc(t.direccion || E.resumenHorario(t).map(function (g) { return g.dias + ' ' + g.horas; })[0]) + '</span></span></label>';
      }).join('') + '</div>' + botones(true, true, 'Continuar', !!tienda());
  }

  /* ---- Paso 3: día y hora ------------------------------------------------- */
  function diasConEstado() {
    var t = tienda(), s = servicio();
    return E.citas.dias(t).map(function (d) {
      d.libres = d.abierto ? E.citas.turnos(t, s, d.fecha).filter(function (x) { return x.libre; }).length : 0;
      return d;
    });
  }

  function panelFecha() {
    var dias = diasConEstado(), hoy = E.ahora().fecha;
    if (!est.fecha || !dias.some(function (d) { return d.fecha === est.fecha && d.libres > 0; })) {
      var primero = dias.filter(function (d) { return d.libres > 0; })[0];
      est.fecha = primero ? primero.fecha : '';
      est.hora = '';
    }
    var aviso = est.mensaje ? '<div class="aviso aviso--alerta" role="alert">' + E.icono('alerta') + '<span>' + esc(est.mensaje) + '</span></div>' : '';
    est.mensaje = '';
    elPanel.innerHTML = titulo('Elige día y hora', esc(servicio().nombre) + ' · ' + esc(E.duracion(servicio().duracion)) + ' · ' + esc(tienda().nombre) + '. Horarios de Lima.') + aviso +
      '<fieldset style="border:0;padding:0;margin:0;min-width:0"><legend class="campo__lbl" style="margin-bottom:10px">Día</legend>' +
      '<div class="dias" role="radiogroup" aria-label="Día de la cita">' +
      dias.map(function (d, i) {
        var p = E.partesFecha(d.fecha), dow = E.diaSemana(d.fecha), off = d.libres === 0;
        return '<label class="dia" style="--n:' + i + '"><input type="radio" name="dia" value="' + d.fecha + '"' + (d.fecha === est.fecha ? ' checked' : '') + (off ? ' disabled' : '') +
          ' aria-label="' + esc(E.cap(E.fechaLarga(d.fecha)) + (off ? ', sin horarios' : '')) + '">' +
          '<span class="dia__c"><span class="dia__s">' + (d.fecha === hoy ? 'Hoy' : E.DIAS_CORTO[dow]) + '</span><span class="dia__n">' + p.d + '</span><span class="dia__m">' + E.MESES_CORTO[p.m - 1] + '</span></span></label>';
      }).join('') + '</div></fieldset>' +
      '<fieldset style="border:0;padding:0;margin:0;min-width:0"><legend class="campo__lbl" style="margin-top:14px">Hora</legend><div id="turnos"></div></fieldset>' +
      '<p class="estado-turnos" id="estado-turnos" role="status" aria-live="polite"></p>' + botones(true, true, 'Continuar', !!est.hora);
    pintarTurnos();
  }

  function pintarTurnos() {
    var ts = est.fecha ? E.citas.turnos(tienda(), servicio(), est.fecha) : [];
    if (est.hora && !ts.some(function (x) { return x.hora === est.hora && x.libre; })) est.hora = '';
    var libres = ts.filter(function (x) { return x.libre; }).length;
    var grupos = [
      ['Mañana', ts.filter(function (x) { return E.aMin(x.hora) < 720; })],
      ['Tarde',  ts.filter(function (x) { return E.aMin(x.hora) >= 720 && E.aMin(x.hora) < 1080; })],
      ['Noche',  ts.filter(function (x) { return E.aMin(x.hora) >= 1080; })]
    ].filter(function (g) { return g[1].length; });
    $('#turnos').innerHTML = grupos.map(function (g) {
      return '<div class="periodo"><p class="periodo__t">' + g[0] + '</p><div class="turnos">' +
        g[1].map(function (x, i) {
          return '<label class="turno" style="--n:' + i + '"><input type="radio" name="hora" value="' + x.hora + '"' + (x.libre ? '' : ' disabled') + (x.hora === est.hora ? ' checked' : '') + '>' +
            '<span class="turno__c">' + esc(E.hora12(x.hora)) + '</span></label>';
        }).join('') + '</div></div>';
    }).join('');
    $('#estado-turnos').textContent = !est.fecha ? 'No hay horarios disponibles en los próximos días para este servicio. Prueba con otra tienda.'
      : libres ? libres + (libres === 1 ? ' horario disponible' : ' horarios disponibles') + ' el ' + E.fechaLarga(est.fecha) + '.'
      : 'No quedan horarios este día. Prueba con otra fecha.';
    var sig = $('#sig'); if (sig) sig.disabled = !est.hora;
  }

  /* ---- Paso 4: datos ------------------------------------------------------ */
  function campo(id, etiqueta, valor, atr, ayuda, opcional) {
    var area = id === 'notas';
    var comun = ' id="f-' + id + '" name="' + id + '" aria-describedby="a-' + id + ' e-' + id + '"' + atr;
    return '<div class="campo"><label class="campo__lbl" for="f-' + id + '">' + etiqueta + (opcional ? '<small>(opcional)</small>' : '') + '</label>' +
      (area ? '<textarea class="area"' + comun + '>' + esc(valor) + '</textarea>' : '<input class="input"' + comun + ' value="' + esc(valor) + '">') +
      '<p class="campo__ayuda" id="a-' + id + '"' + (ayuda ? '' : ' hidden') + '>' + (ayuda || '') + '</p>' +
      '<p class="campo__error" id="e-' + id + '" hidden></p></div>';
  }

  function panelDatos() {
    var d = est.datos;
    elPanel.innerHTML = titulo('Casi listo', 'Déjanos tus datos para registrar la cita.') +
      '<form class="form-datos" id="form" novalidate>' +
      '<div id="aviso-form"></div>' +
      campo('nombre', 'Nombre completo', d.nombre, ' type="text" autocomplete="name" autocapitalize="words" maxlength="60" required', '', false) +
      campo('celular', 'Celular', d.celular, ' type="tel" inputmode="tel" autocomplete="tel-national" maxlength="16" placeholder="987 654 321" required', 'Es el número donde podremos contactarte por tu cita.', false) +
      campo('email', 'Correo', d.email, ' type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="80"', '', true) +
      campo('notas', 'Comentarios', d.notas, ' maxlength="200" rows="3" placeholder="¿Algo que debamos saber? Por ejemplo, el estilo que buscas."', '', true) +
      '<div class="paso-acc" style="margin-top:6px"><button type="button" class="btn btn--borde btn--lg" id="atras">' + E.icono('flecha-izq') + 'Atrás</button>' +
      '<button type="submit" class="btn btn--oro btn--lg">Confirmar cita' + E.icono('check') + '</button></div></form>';
  }

  function error(id, msg) {
    var inp = $('#f-' + id), p = $('#e-' + id);
    if (msg) { p.textContent = msg; p.hidden = false; inp.setAttribute('aria-invalid', 'true'); }
    else { p.hidden = true; p.textContent = ''; inp.removeAttribute('aria-invalid'); }
  }

  function leerForm() {
    return {
      nombre: $('#f-nombre').value.trim(),
      celular: $('#f-celular').value.trim(),
      email: $('#f-email').value.trim(),
      notas: $('#f-notas').value.trim()
    };
  }

  function validar(d) {
    var malos = [];
    if (!/\S{2,}/.test(d.nombre)) malos.push(['nombre', 'Escribe tu nombre completo.']); else error('nombre', '');
    var cel = d.celular.replace(/[\s\-().]/g, '').replace(/^\+?51/, '');
    if (!/^9\d{8}$/.test(cel)) malos.push(['celular', 'Escribe un celular de 9 dígitos que empiece con 9. Ejemplo: 987 654 321.']); else error('celular', '');
    if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) malos.push(['email', 'Revisa el correo: parece incompleto. Ejemplo: nombre@correo.com.']); else error('email', '');
    malos.forEach(function (m) { error(m[0], m[1]); });
    if (malos.length) $('#f-' + malos[0][0]).focus();
    return { ok: !malos.length, celular: cel };
  }

  function enviar(e) {
    e.preventDefault();
    var d = leerForm(); est.datos = d;
    var v = validar(d);
    if (!v.ok) return;
    var r = E.citas.crear({ servicioId: est.servicioId, tiendaId: est.tiendaId, fecha: est.fecha, hora: est.hora, nombre: d.nombre, celular: v.celular, email: d.email, notas: d.notas });
    if (!r.ok) { est.mensaje = r.error; est.hora = ''; est.paso = 2; render(true); return; }
    est.cita = r.cita; est.guardada = r.guardada;
    actualizarContador();
    render(true);
  }

  /* ---- Confirmación ------------------------------------------------------- */
  function mensajeWa(c) {
    var s = E.servicio(c.servicioId), t = E.tienda(c.tiendaId);
    return 'Hola, soy ' + c.nombre + '. Quiero confirmar mi cita ' + c.id + ': ' + s.nombre + ' en ' + t.nombre + ' (' + t.zona + '), ' +
      E.fechaLarga(c.fecha) + ' a las ' + E.hora12(c.hora) + '.';
  }

  function panelConfirmacion() {
    var c = est.cita, s = E.servicio(c.servicioId), t = E.tienda(c.tiendaId), wa = E.waActivo();
    var prueba = N.reservas.modoPrueba;
    var avisos = '';
    if (!est.guardada) avisos += '<div class="aviso aviso--alerta" role="alert">' + E.icono('alerta') + '<span>Tu navegador no permitió guardar la cita (¿modo privado?). Toma una captura de esta pantalla para no perder el código.</span></div>';
    if (prueba && wa) avisos += '<div class="aviso">' + E.icono('whatsapp') + '<span><strong>Un último paso:</strong> envía tu cita por WhatsApp para que la barbería la reciba. Tu cita queda guardada en este dispositivo, pero solo llega a la barbería cuando la envías.</span></div>';
    else if (prueba) avisos += '<div class="aviso">' + E.icono('info') + '<span><strong>Versión de prueba.</strong> Tu cita se guardó solo en este dispositivo y todavía no llega a la barbería.</span></div>';
    elPanel.innerHTML = '<div class="confirmacion">' +
      '<div class="confirmacion__ok"><span class="sello">' + E.icono('check') + '</span><div>' +
        '<h2 id="t-paso" tabindex="-1">' + (prueba ? 'Tu cita quedó guardada' : '¡Cita confirmada!') + '</h2>' +
        '<p class="suave">Te esperamos, ' + esc(c.nombre.split(/\s+/)[0]) + '.</p></div></div>' + avisos +
      '<div class="ticket"><dl>' +
        '<div><dt>Servicio</dt><dd>' + esc(s.nombre) + '</dd></div>' +
        '<div><dt>Tienda</dt><dd>' + esc(t.nombre) + ' · ' + esc(t.zona) + (t.direccion ? '<br><span class="suave">' + esc(t.direccion) + '</span>' : '') + '</dd></div>' +
        '<div><dt>Día</dt><dd>' + esc(E.cap(E.fechaLarga(c.fecha))) + '</dd></div>' +
        '<div><dt>Hora</dt><dd>' + esc(E.hora12(c.hora)) + ' · ' + esc(E.duracion(c.duracion)) + '</dd></div>' +
        '<div><dt>Total</dt><dd>' + esc((s.desde ? 'desde ' : '') + E.soles(c.precio)) + '</dd></div>' +
        '<div class="ticket__cod"><dt>Código de reserva</dt><dd>' + esc(c.id) + '</dd></div>' +
      '</dl></div>' +
      '<div class="paso-acc" style="margin-top:0">' +
        (wa ? '<button type="button" class="btn btn--oro btn--lg" data-accion="wa" data-id="' + esc(c.id) + '">' + E.icono('whatsapp') + 'Enviar cita por WhatsApp</button>' : '') +
        '<button type="button" class="btn ' + (wa ? 'btn--borde' : 'btn--oro') + ' btn--lg" data-accion="ics" data-id="' + esc(c.id) + '">' + E.icono('descargar') + 'Agregar al calendario</button>' +
        '<button type="button" class="btn btn--borde btn--lg" data-accion="ver-mis">Ver mis citas</button>' +
        '<button type="button" class="btn btn--borde btn--lg" data-accion="otra">Reservar otra</button>' +
      '</div></div>';
  }

  function descargarIcs(c) {
    var blob = new Blob([E.icsCita(c)], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = 'cita-' + c.id + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  /* ---- Mis citas ---------------------------------------------------------- */
  function ahoraAbs() { var a = E.ahora(); return E.minAbs(a.fecha, E.deMin(a.min)); }
  function finCita(c) { return E.minAbs(c.fecha, E.deMin(E.aMin(c.hora) + c.duracion)); }
  function proximas() {
    var ya = ahoraAbs();
    return E.citas.activas().filter(function (c) { return finCita(c) >= ya; }).sort(function (a, b) { return E.minAbs(a.fecha, a.hora) - E.minAbs(b.fecha, b.hora); });
  }
  function actualizarContador() {
    var n = proximas().length;
    $('#n-citas').textContent = n ? ' (' + n + ')' : '';
  }

  function htmlCita(c, esProxima) {
    var s = E.servicio(c.servicioId), t = E.tienda(c.tiendaId), p = E.partesFecha(c.fecha);
    var cancelada = c.estado === 'cancelada';
    var estado = cancelada ? ['cita__estado cita__estado--cancelada', 'Cancelada'] : esProxima ? ['cita__estado', 'Confirmada'] : ['cita__estado cita__estado--pasada', 'Realizada'];
    var acc = '';
    if (esProxima) {
      acc = '<button type="button" class="btn btn--borde btn--sm" data-accion="ics" data-id="' + esc(c.id) + '">' + E.icono('descargar') + 'Calendario</button>' +
            '<button type="button" class="btn btn--borde btn--sm" data-accion="cancelar" data-id="' + esc(c.id) + '">Cancelar</button>';
    }
    return '<article class="cita' + (esProxima ? '' : ' cita--pasada') + '" data-id="' + esc(c.id) + '">' +
      '<div class="cita__fecha"><b>' + p.d + '</b><span>' + E.MESES_CORTO[p.m - 1] + '</span></div>' +
      '<div class="cita__info"><h3>' + esc(s ? s.nombre : 'Servicio') + '</h3>' +
        '<p>' + esc(E.cap(E.fechaLarga(c.fecha))) + ' · ' + esc(E.hora12(c.hora)) + ' · ' + esc(t ? t.nombre + ', ' + t.zona : '') + '</p>' +
        '<p>Código ' + esc(c.id) + ' · ' + esc(E.soles(c.precio)) + '</p>' +
        '<span class="' + estado[0] + '">' + estado[1] + '</span></div>' +
      '<div class="cita__acc">' + acc + '</div></article>';
  }

  function pintarMisCitas() {
    var prox = proximas(), ids = {};
    prox.forEach(function (c) { ids[c.id] = true; });
    var hist = E.citas.todas().filter(function (c) { return !ids[c.id]; }).sort(function (a, b) { return E.minAbs(b.fecha, b.hora) - E.minAbs(a.fecha, a.hora); });
    var cont = $('#lista-citas');
    if (!prox.length && !hist.length) {
      cont.innerHTML = '<div class="vacio"><p>Aún no tienes citas en este dispositivo.</p><button type="button" class="btn btn--oro" data-accion="nueva">Reservar mi primera cita</button></div>';
      return;
    }
    cont.innerHTML =
      '<div class="citas-grupo"><h3>Próximas</h3>' + (prox.length
        ? '<div class="citas-lista">' + prox.map(function (c) { return htmlCita(c, true); }).join('') + '</div>'
        : '<div class="vacio"><p>No tienes citas próximas.</p><button type="button" class="btn btn--oro btn--sm" data-accion="nueva">Reservar cita</button></div>') + '</div>' +
      (hist.length ? '<div class="citas-grupo"><h3>Anteriores y canceladas</h3><div class="citas-lista">' + hist.map(function (c) { return htmlCita(c, false); }).join('') + '</div></div>' : '');
  }

  /* ---- Orquestador -------------------------------------------------------- */
  function render(foco) {
    var fin = !!est.cita;
    elPasos.hidden = elProg.hidden = elResumen.hidden = elPasoAct.hidden = fin;
    elGrid.classList.toggle('reserva__grid--uno', fin);
    if (fin) {
      panelConfirmacion();
    } else {
      pintarPasos(); pintarResumen();
      [panelServicio, panelTienda, panelFecha, panelDatos][est.paso]();
    }
    elPanel.classList.remove('paso-nuevo'); void elPanel.offsetWidth; elPanel.classList.add('paso-nuevo');
    if (foco) {
      // El foco va al título del paso (lectores de pantalla) sin mover la página;
      // si el asistente quedó fuera de vista, se vuelve a su inicio para no perder el progreso.
      var h = $('#t-paso');
      if (h) h.focus({ preventScroll: true });
      var cont = $('#vista-nueva'), r = cont.getBoundingClientRect();
      if (r.top < 60) cont.scrollIntoView({ block: 'start' });
    }
  }

  function reiniciar() {
    // Nueva reserva: se conservan la tienda y los datos de contacto para ahorrar pasos.
    est.cita = null; est.servicioId = ''; est.fecha = ''; est.hora = ''; est.paso = 0;
    render(true);
  }

  /* ---- Eventos ------------------------------------------------------------ */
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t.matches || !t.matches('input[type="radio"]') || !elPanel.contains(t)) return;
    if (t.name === 'servicio') { est.servicioId = t.value; est.hora = ''; }
    else if (t.name === 'tienda') { est.tiendaId = t.value; est.hora = ''; est.fecha = ''; }
    else if (t.name === 'dia') { est.fecha = t.value; est.hora = ''; pintarTurnos(); }
    else if (t.name === 'hora') { est.hora = t.value; var sg = $('#sig'); if (sg) sg.disabled = false; }
    pintarPasos(); pintarResumen();
    var sig = $('#sig'); if (sig && (t.name === 'servicio' || t.name === 'tienda')) sig.disabled = false;
  });

  document.addEventListener('click', function (e) {
    var b = e.target.closest('button, [data-accion]'); if (!b) return;
    if (b.id === 'sig' && !b.disabled) { est.paso = Math.min(est.paso + 1, maxPaso()); render(true); return; }
    if (b.id === 'atras') { est.paso = Math.max(0, est.paso - 1); render(true); return; }
    if (b.classList.contains('paso') && !b.disabled) { est.paso = +b.getAttribute('data-i'); render(true); return; }
    var acc = b.getAttribute('data-accion'); if (!acc) return;
    var id = b.getAttribute('data-id'), cita = id ? E.citas.todas().filter(function (c) { return c.id === id; })[0] : null;
    if (acc === 'ics' && cita) descargarIcs(cita);
    else if (acc === 'wa' && cita) E.enviarWa(mensajeWa(cita));
    else if (acc === 'ver-mis') mostrar('mis', true);
    else if (acc === 'otra' || acc === 'nueva') { reiniciar(); mostrar('nueva', true); }
    else if (acc === 'cancelar') {
      b.closest('.cita__acc').innerHTML = '<div class="cita__conf"><span>¿Cancelar esta cita?</span>' +
        '<button type="button" class="btn btn--tinta btn--sm" style="background:var(--ladrillo)" data-accion="cancelar-si" data-id="' + esc(id) + '">Sí, cancelar</button>' +
        '<button type="button" class="btn btn--borde btn--sm" data-accion="cancelar-no">No</button></div>';
      var primero = $('[data-accion="cancelar-no"]'); if (primero) primero.focus();
    }
    else if (acc === 'cancelar-si') { E.citas.cancelar(id); actualizarContador(); pintarMisCitas(); }
    else if (acc === 'cancelar-no') pintarMisCitas();
  });

  document.addEventListener('submit', function (e) { if (e.target.id === 'form') enviar(e); });
  document.addEventListener('input', function (e) {
    var t = e.target; if (t.matches && t.matches('#form .input, #form .area') && t.getAttribute('aria-invalid')) error(t.name, '');
  });

  /* ---- Pestañas ------------------------------------------------------------ */
  function mostrar(vista, foco) {
    var nueva = vista === 'nueva';
    $('#vista-nueva').hidden = !nueva; $('#vista-mis').hidden = nueva;
    $('#tab-nueva').setAttribute('aria-selected', String(nueva)); $('#tab-nueva').tabIndex = nueva ? 0 : -1;
    $('#tab-mis').setAttribute('aria-selected', String(!nueva)); $('#tab-mis').tabIndex = nueva ? -1 : 0;
    if (!nueva) pintarMisCitas();
    try { history.replaceState(null, '', nueva ? location.pathname + location.search : '#mis-citas'); } catch (err) { /* file:// puede bloquearlo */ }
    if (foco) window.scrollTo({ top: 0 });
  }
  $('#tab-nueva').addEventListener('click', function () { mostrar('nueva'); });
  $('#tab-mis').addEventListener('click', function () { mostrar('mis'); });
  $('.pestanas').addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var v = e.key === 'ArrowRight' ? 'mis' : 'nueva'; mostrar(v); $('#tab-' + (v === 'mis' ? 'mis' : 'nueva')).focus();
  });
  window.addEventListener('hashchange', function () { mostrar(location.hash === '#mis-citas' ? 'mis' : 'nueva'); });

  /* ---- Inicio -------------------------------------------------------------- */
  var aviso = $('#aviso-prueba');
  if (N.reservas.modoPrueba) {
    aviso.hidden = false;
    aviso.innerHTML = E.waActivo()
      ? E.icono('whatsapp') + '<span><strong>Cómo funciona:</strong> reservas aquí y, al final, envías tu cita por WhatsApp para que la barbería la reciba.</span>'
      : E.icono('info') + '<span><strong>Versión de prueba.</strong> Las citas se guardan solo en este dispositivo y todavía no llegan a la barbería.</span>';
  }
  actualizarContador();
  render(false);
  if (location.hash === '#mis-citas') mostrar('mis');
})();

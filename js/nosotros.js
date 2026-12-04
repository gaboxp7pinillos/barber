/* Nosotros: año de fundación y fichas de tiendas desde data/negocio.js */
(function () {
  'use strict';
  var N = window.NEGOCIO, E = window.EBP, $ = E.$, esc = E.esc;

  $('#desde').textContent = N.desde;

  $('#fichas').innerHTML = N.tiendas.map(function (t) {
    var est = E.estadoTienda(t);
    var horario = E.resumenHorario(t).map(function (g) { return '<dt>' + esc(g.dias) + '</dt><dd>' + esc(g.horas) + '</dd>'; }).join('');
    return '<article class="tienda-ficha">' +
      '<div><h3>' + esc(t.nombre) + '</h3>' +
        '<p class="tienda-fila__zona" style="margin-top:6px">' + esc(t.zona) + (t.direccion ? ' · ' + esc(t.direccion) : '') + '</p>' +
        '<p class="tienda-fila__estado" style="margin-top:14px"><span class="punto' + (est.abierta ? ' punto--on' : '') + '" aria-hidden="true"></span>' + esc(est.texto) + '</p></div>' +
      '<dl class="horario">' + horario + '</dl>' +
      '<a class="btn btn--borde btn--sm" href="reservar.html?tienda=' + encodeURIComponent(t.id) + '">Reservar aquí</a>' +
    '</article>';
  }).join('');
})();

/* Servicios: lista con precios leída de data/negocio.js */
(function () {
  'use strict';
  var N = window.NEGOCIO, E = window.EBP, $ = E.$, esc = E.esc;

  $('#lista').innerHTML = N.servicios.map(function (s) {
    var thumb = s.imagen
      ? '<img src="' + esc(s.imagen) + '" alt="" loading="lazy" decoding="async">'
      : E.icono(s.icono || 'tijera');
    return '<article class="srv">' +
      '<div class="srv__thumb">' + thumb + '</div>' +
      '<div class="srv__txt"><h3>' + esc(s.nombre) + '</h3><p>' + esc(s.descripcion) + '</p></div>' +
      '<p class="srv__dur">' + E.icono('reloj') + esc(E.duracion(s.duracion)) + '</p>' +
      '<p class="srv__precio">' + (s.desde ? '<small>desde</small>' : '') + esc(E.soles(s.precio)) + '</p>' +
      '<div class="srv__accion"><a class="btn btn--oro btn--sm" href="reservar.html?servicio=' + encodeURIComponent(s.id) + '" aria-label="Reservar ' + esc(s.nombre) + '">Reservar</a></div>' +
    '</article>';
  }).join('');

  var hayDesde = N.servicios.some(function (s) { return s.desde; });
  $('#nota').innerHTML = E.icono('info') + '<span>La duración es aproximada' + (hayDesde ? ' y los precios marcados con «desde» pueden variar según el trabajo' : '') + '.</span>';
})();

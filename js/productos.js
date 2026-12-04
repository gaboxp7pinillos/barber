/* Catálogo: búsqueda, filtro por categoría y orden. Los datos salen de data/productos.js */
(function () {
  'use strict';
  var E = window.EBP, $ = E.$, esc = E.esc;
  var CATS = window.CATEGORIAS || [], PROD = window.PRODUCTOS || [];

  $('#ico-buscar').outerHTML = E.icono('buscar');
  $('#nota').innerHTML = E.icono('info') + '<span>Precios en soles. Disponibles en nuestras tiendas.</span>';

  var params = new URLSearchParams(location.search);
  var est = { cat: CATS.some(function (c) { return c.id === params.get('cat'); }) ? params.get('cat') : 'todos', q: '', orden: 'rel' };

  // Quita tildes y mayúsculas para que "pomada" encuentre "Pomada" y "bálsamo" = "balsamo".
  var norm = function (s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); };

  function chips() {
    var todos = [{ id: 'todos', nombre: 'Todos' }].concat(CATS.filter(function (c) {
      return PROD.some(function (p) { return p.categoria === c.id; });   // oculta categorías sin productos
    }));
    $('#chips').innerHTML = todos.map(function (c) {
      return '<button type="button" class="chip" data-cat="' + esc(c.id) + '" aria-pressed="' + (est.cat === c.id) + '">' + esc(c.nombre) + '</button>';
    }).join('');
  }

  function lista() {
    var q = norm(est.q);
    var out = PROD.filter(function (p) {
      if (est.cat !== 'todos' && p.categoria !== est.cat) return false;
      if (!q) return true;
      return norm(p.nombre + ' ' + p.descripcion).indexOf(q) !== -1;
    });
    if (est.orden === 'menor') out.sort(function (a, b) { return a.precio - b.precio; });
    if (est.orden === 'mayor') out.sort(function (a, b) { return b.precio - a.precio; });
    if (est.orden === 'az') out.sort(function (a, b) { return a.nombre.localeCompare(b.nombre, 'es'); });
    return out;
  }

  function pintar() {
    var out = lista();
    $('#n').textContent = out.length === 1 ? '1 producto' : out.length + ' productos';
    $('#grid').innerHTML = out.length
      ? out.map(E.cardProducto).join('')
      : '<div class="vacio" style="grid-column:1/-1"><p>No encontramos productos con esos filtros.</p><button type="button" class="btn btn--borde btn--sm" id="limpiar">Quitar filtros</button></div>';
  }

  $('#chips').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]'); if (!b) return;
    est.cat = b.getAttribute('data-cat'); chips(); pintar();
  });
  $('#q').addEventListener('input', function (e) { est.q = e.target.value; pintar(); });
  $('#orden').addEventListener('change', function (e) { est.orden = e.target.value; pintar(); });
  $('#grid').addEventListener('click', function (e) {
    if (!e.target.closest('#limpiar')) return;
    est = { cat: 'todos', q: '', orden: 'rel' };
    $('#q').value = ''; $('#orden').value = 'rel'; chips(); pintar();
  });

  chips(); pintar();
})();

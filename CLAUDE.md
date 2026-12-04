# CLAUDE.md — El Barbero Pelao (web de la barbería)

Memoria del proyecto para Claude. Léelo antes de tocar nada.

## Reglas permanentes (las pidió el dueño)
1. **Bitácora de prompts:** cada prompt del dueño se guarda *literal* en [prompt.md](prompt.md), en orden, con número y fecha.
   Se añade la entrada **al empezar** a trabajar y, **al terminar**, una línea `Resultado`. Es obligatorio en cada pedido.
2. **No es una landing page:** es un sitio de varias páginas con funcionalidad real (catálogo, carrito y sistema de reservas).
3. **Usar las skills de diseño instaladas** en `.claude/skills/` (impeccable, design-taste-frontend, emil-design-eng, mobile-native, break-ui, animate…).
4. **Colores del logo, estilo moderno.** Ver [DESIGN.md](DESIGN.md).
5. **No inventar datos del negocio.** Lo desconocido va en `data/*.js` marcado como EJEMPLO y se avisa al dueño.
6. Responder en español (Perú, trato de "tú").
7. **La web debe verse animada** (lo pidió el dueño, también íconos y las barras del poste). Todo el movimiento vive en
   la parte "ANIMACIONES" de [style.css](style.css) y **siempre** debe respetar "reducir movimiento" y el botón «Pausar animaciones» del pie.
   (Esto relajó a propósito la regla de impeccable de "un solo momento animado": el pedido del dueño manda.)

## Qué es
Barbería **El Barbero Pelao** (así se escribe; "Pelaol" fue un error de tipeo), 3 tiendas en Lima. Cortes, peinados y venta de artículos
para el cabello. El logo dice "EST. 2023". Contexto completo en [PRODUCT.md](PRODUCT.md).
Nunca hubo un "plan" previo en un CLAUDE.md: el plan se tomó de lo conversado (ver PRODUCT.md).

## Cómo verlo y probarlo
- **Ver:** abrir `index.html` con doble clic (no necesita servidor ni instalación).
- **Probar** (Node 22+ y Edge/Chrome; sin dependencias), desde la carpeta del proyecto. Estado al cierre de la sesión 4: **todo pasa**.
  - `node tools/pruebas/e2e-reserva.mjs escritorio` y `... movil` → reservas de punta a punta (53 comprobaciones cada uno).
  - `node tools/pruebas/e2e-pedido.mjs escritorio` y `... movil` → ventana de producto, carrito, favoritos, WhatsApp, animaciones, pausa y "reducir movimiento" (67 y 66).
  - `node tools/pruebas/e2e-menu.mjs [--solo=320]` → menú de las 3 rayitas en celular, celular pequeño, tableta, horizontal, escritorio y "reducir movimiento" (139).
  - `node tools/pruebas/responsive.mjs [--detalle] [--solo=390,1024] [--paginas=index]` → **auditoría de 13 tamaños de pantalla × 5 páginas (85 combinaciones)**: desborde horizontal,
    cabecera que se pisa o se parte, texto más ancho que su caja, foto que tapa el titular, objetivos táctiles < 40 px, textos < 12 px, botones flotantes que tapan contenido y
    **contenido que nunca se revela**. Ejecutarla después de cualquier cambio de diseño.
  - `node tools/pruebas/break-ui.mjs` → datos de peor caso (textos larguísimos, HTML malicioso, almacenamiento bloqueado).
  - `node tools/pruebas/capturar.mjs servicios.html ambos` → capturas en `tools/pruebas/capturas/` (emula móvil real de 390 px).
  - Las capturas de Edge headless "a secas" engañan en móvil (ancho mínimo ~500 px): usar siempre estas herramientas.
  - **Trampas de la herramienta de prueba (CDP):** la tecla Esc necesita `windowsVirtualKeyCode` (ya lo hace `b.tecla`); `scroll-behavior: smooth` obliga a `scrollIntoView` instantáneo antes de clicar;
    **Edge sin ventana a veces pausa temporizadores y `requestAnimationFrame`** (un latido en la página marcó 0 pulsos en ~1 s), así que las esperas deben ser por sondeo y no fijas;
    `cargarTodo()` recorre la página en pasos del 60 % de la altura de la ventana (con pasos fijos se "salta" elementos en pantallas bajas); las capturas de **página completa** dejan sin pintar
    imágenes lejanas (se ven huecos que no existen: confirmar con una captura de viewport tras desplazarse); el primer `.franja` de la página es la del menú móvil (oculta en escritorio): usar `main .franja`.
- Regenerar imágenes optimizadas: `powershell -ExecutionPolicy Bypass -File tools\optimizar-imagenes.ps1`.

## Estructura
```
index.html servicios.html productos.html nosotros.html reservar.html   solo contenido (sin <style>, sin código en línea)
style.css      TODOS los estilos de las 5 páginas, en partes con banner: base · pedido · animaciones · extra (--i del inicio) · extra 2 (menú móvil y responsive)
script.js      TODA la programación compartida: anim-head, iconos (EBP.icono/forma), comun (EBP.citas, WhatsApp, cabecera/pie/menú), carrito (EBP.favs/carro, ventana de producto,
               cajón-chat, avisos), inicio (solo actúa si existe #form-rapida) y movimiento (reveals, titulares, pausa)
js/servicios.js productos.js nosotros.js reservar.js    un script por página; se cargan DESPUÉS de script.js
data/negocio.js            tiendas, horarios, servicios, contacto/WhatsApp, redes, ajustes de reserva   <- EDITAR AQUÍ
data/productos.js          catálogo de productos (el "archivo de datos" pedido)                         <- EDITAR AQUÍ
assets/img  assets/fonts   imágenes optimizadas (generadas) y fuentes autoalojadas (Rokkitt, Figtree)
images/ logo/              ORIGINALES del dueño: no se modifican
tools/                     optimizar-imagenes.ps1 y pruebas/
PRODUCT.md DESIGN.md prompt.md CLAUDE.md
```
Los datos son `.js` (no `.json`) a propósito: `fetch` de archivos locales lo bloquea el navegador.
**Orden de scripts en cada página:** `data/negocio.js`, `data/productos.js`, `script.js`, y al final el script de la página (si tiene).
**Historia:** hasta la sesión 2 había `css/` (3 archivos) y `js/` con iconos, comun, carrito, movimiento, anim-head e inicio por separado. En la sesión 3 el dueño pidió el inicio en
"tres archivos" (index.html, style.css, script.js) y en la sesión 4 las demás páginas pasaron a compartir ese mismo `style.css` y `script.js` (verificado: 0 diferencias de geometría y estilos);
las carpetas `css/` y los `js/` compartidos se eliminaron. **Ya no hay código duplicado: cualquier cambio de estilos o de lógica compartida se hace en `style.css` / `script.js`.**
Los datos NO están en `script.js` a propósito (los edita el dueño y los comparten todas las páginas).
`anim-head` (decide si hay animaciones y aplica la pausa) corre al principio de `script.js`, al final del `<body>`, no en el `<head>`: solo afecta a quien tiene las animaciones **pausadas**
(puede cambiar el suavizado de los bordes de las letras en pantallas de alta densidad); para recuperar el comportamiento exacto, volver a ponerlo como script del `<head>`.

## Responsive y menú de las 3 rayitas — sesión 4
- **Tamaños:** celular < 700 · tableta 700–1179 · escritorio ≥ 1180. El menú de las 3 rayitas aplica hasta **1179 px** (el menú de escritorio no cabe antes: a 900–1100 px la página se ensanchaba).
  Barra fija «Reservar cita» < 900 px; botón «Reservar cita» en la cabecera ≥ 700 px; corazón de favoritos en la cabecera ≥ 560 px (antes va dentro del menú); contenedor más ancho (hasta 1600 px) en pantallas ≥ 1700 px.
- **Menú animado** (`.menu-btn`, `.nav`, `.menu-fondo` en la parte "extra 2" de `style.css`; HTML en `montarLayout()` de `script.js`): las 3 barras (`<i>`) se convierten en una X con rebote y se tiñen de dorado,
  y en reposo "respiran"; fondo oscuro que aparece suave (tocarlo cierra); el panel se desenrolla con `clip-path` (480 ms al abrir, 200 ms al cerrar); las filas entran escalonadas desde la izquierda (`--n` × 55 ms);
  botones «Reservar cita» (solo < 700 px) y «WhatsApp» y la franja del poste que crece y gira al final. Cierra con el fondo, Esc (devuelve el foco al botón), al elegir un enlace, al abrir el carrito/ventana y al agrandar la
  ventana a ≥ 1180 px. Con teclado el foco entra al primer enlace (con reintentos). Bloquea el scroll de la página (`html.menu-abierto`). Respeta "reducir movimiento" y la pausa.
  Las reglas de fila del menú usan `.nav > a` (hijos directos) para no afectar a los botones de `.nav__acc`.
- **Titular del inicio:** su tamaño sale del ancho de su columna (`container-type: inline-size` + `15cqw`, con respaldo en `vw`), porque "SIN ESPERAS." (≈ 6,5 × el tamaño de letra) se salía y la foto lo pisaba entre 900 y 1100 px.
- **Pantallas táctiles** (< 1180 px o puntero grueso): enlaces del pie y pasos de la reserva ≥ 44 px; etiquetas ≥ 12 px. Tableta: mosaico de servicios y valores en 2 columnas; entre 900 y 1279 px los valores apilan su nombre.
  Celular horizontal (alto ≤ 520 px): cabecera de 56 px, menú compacto, barra «Reservar» y WhatsApp lado a lado.
- **Errores reales que se encontraron y corrigieron (no repetir):**
  1. *Las fotos de la galería y la de Nosotros no aparecían jamás* con animaciones activas: la variante "revelar" ocultaba el contenedor con `clip-path` y el `IntersectionObserver` no ve área visible en un elemento
     totalmente recortado, así que nunca lo revelaba. Ahora se recorta la `<img>` interna y se observa el contenedor. **Nunca ocultar con `clip-path`/`display:none` el elemento que observa el IO.**
  2. `abrir()` de los diálogos añadía la clase `abierto` dentro de `requestAnimationFrame`: si el navegador pausa los cuadros, el diálogo queda abierto pero invisible y la página inerte. Ahora se fuerza el recálculo y se añade al instante.
  3. Regla de brillo con `position: relative` sobre `.cta-movil` (que es `fixed`) lo descolocaba (ya corregido; no repetir).
  4. A 900 px el menú de escritorio ensanchaba la página; a 1024 px "Mis citas" se partía; a 600–700 px los botones de la cabecera se salían.
## WhatsApp
- Configurado con `contacto.whatsappEnlace` en `data/negocio.js` (el enlace de WhatsApp Business del dueño). **Se usa tal cual, sin añadirle parámetros**
  (no se sabe si admite `text=`). Como no puede llevar el mensaje precargado, `EBP.enviarWa(texto)` **copia el mensaje al portapapeles**, abre el enlace y avisa
  «Copiamos tu mensaje. Pégalo en el chat».
- Si el dueño pone su **número** en `contacto.whatsapp` (con código de país, sin signos) se usa `wa.me/<número>?text=…` y el mensaje llega ya escrito.
- Dónde aparece: botón flotante en todas las páginas, pie de página, «Enviar cita por WhatsApp» (confirmación de reserva), «Enviar pedido por WhatsApp» (carrito)
  y «Preguntar por este producto» (ventana de producto).

## Reservas (reservar.html + js/reservar.js + EBP.citas en script.js)
- 4 pasos: servicio → tienda → día y hora → datos; resumen en vivo; confirmación con código `EBP-XXXXX`, descarga `.ics` y envío por WhatsApp.
- Disponibilidad = horario de la tienda − citas ya guardadas, con **`sillas` citas simultáneas por tienda**, duración del servicio, intervalo de 30 min,
  anticipación mínima de 60 min y 14 días hacia adelante. Todo en hora de Lima (`America/Lima`).
- "Mis citas": lista, calendario y cancelación en línea (sin modal).
- **Limitación importante:** no hay servidor. Las citas viven en `localStorage` de cada navegador: **la barbería solo la recibe cuando el cliente envía la cita por
  WhatsApp**, y dos clientes distintos no ven sus turnos. Por eso `reservas.modoPrueba: true` (el aviso dice «Un último paso: envía tu cita por WhatsApp»).
  Ponerlo en `false` solo cuando exista un backend real.
- Enlaces directos: `reservar.html?servicio=<id>&tienda=<id>&fecha=YYYY-MM-DD&hora=HH:MM`.

## Pedido: ventana de producto, favoritos y carrito (parte "carrito" de script.js)
- Clic en cualquier parte de una tarjeta → **ventana emergente** (`<dialog>`) con descripción corta, categoría, presentación, precio, cantidad, «Agregar al carrito»,
  favorito y consulta por WhatsApp. En el celular es una hoja que sube desde abajo.
- **Favorito (corazón)** en cada tarjeta y en la ventana. *Interpretación del pedido:* el dueño escribió "botón de favorito… para agregarlo al carrito"; se implementó el
  corazón (guarda favoritos) y la pestaña **Favoritos** del cajón tiene «Agregar al carrito» y «Agregar todos». Si quería que el corazón agregue directo al carrito, es un cambio chico.
- **Carrito estilo chat** (cajón lateral; hoja inferior en el celular): cada producto es un mensaje enviado (burbuja dorada), la tienda "escribe…" y responde con el total.
  Al agregar fuera del cajón sale un aviso en forma de mensaje («Agregué X ×2» → «¡Anotado! Llevas N productos · S/ …» con «Ver pedido») y el producto "vuela" al ícono del carrito.
- Se guarda en `localStorage` (`ebp.carrito.v1`, `ebp.favoritos.v1`). No hay pago en línea: el pedido se envía por WhatsApp.
- Las tarjetas se generan con `EBP.cardProducto` (comun.js); `carrito.js` maneja los clics por delegación, así que sirve en inicio y en el catálogo.

## Movimiento (parte "ANIMACIONES" de style.css + parte "movimiento" de script.js)
- Las **barras del poste** (`.franja` del pie/inicio y la barra de progreso de la reserva) giran en bucle sin saltos: pseudo-elemento 80 px más ancho que se desplaza
  exactamente un período (`--polo: 79.196px` = 56·√2).
- Aparición al hacer scroll con variantes (subir, izquierda, zoom, revelar, mosaico, titulares palabra por palabra); íconos animados (reloj gira, tijeras cortan,
  corazón late con chispas, visto que se dibuja…); cinta de servicios; brillo en botones; pulso del botón de WhatsApp; parallax de fotos grandes (solo donde hay `animation-timeline`).
- **Seguridad de movimiento:** `html.anim` solo existe si no hay "reducir movimiento" ni pausa; sin él nada queda oculto. `html[data-quieto]` (botón del pie, guardado en
  `ebp.quieto`) congela todo. Cualquier animación nueva debe ir dentro de `@media (prefers-reduced-motion: no-preference)`.
- Trampa conocida: si una regla pone `position: relative` a un elemento `fixed` (pasó con `.cta-movil`) lo descoloca.

## Datos que son de EJEMPLO (confirmar con el dueño)
Nombres/distritos/direcciones y horarios de las 3 tiendas ("Tienda 1/2/3"), servicios y precios, los 14 productos y sus precios,
`sillas: 3`, teléfono/correo vacíos, **número de WhatsApp vacío** (solo está el enlace), enlaces de redes vacíos (los íconos apuntan a la página principal de cada red).
El texto "Quiénes somos" (misión, visión, valores) lo redactó Claude a pedido del dueño y está en `nosotros.html`.
"Abierta desde 2023" viene del logo; algunos banners dicen "2014": **preguntar cuál es el correcto**.

## Imágenes: qué se usó y qué no
Usadas (optimizadas en `assets/img/`): a2 (hero), a1 (patillera), b1–b3 (galería), ban1 (afeitado), ban2 (corte), banner4 (barba/nosotros), foto2 (color),
iconos de redes y el logo recortado.
**No usadas a propósito** (avisar al dueño antes de usarlas):
- `cortando.jpg.png`, `navaja.jpg.png`, `ban3/banner1/foto1.jpg` (idénticas entre sí): muestran a una persona real reconocible (parecido a una celebridad);
  usarlas en publicidad comercial puede traer problemas de derechos de imagen. Además dicen "Desde 2014".
- `banner2.jpg`: interior con rótulos de marcas de terceros, "EST. 2014" y la misma figura.
- `banner3.jpg = foto3.jpg`: gráfico genérico "BARBERSHOP" con sello "FT" y colores que no son los del logo.
Todas parecen imágenes de stock o generadas con IA, no fotos reales de las tiendas.

## Cómo se aplicaron las skills (y qué no)
- **impeccable:** se aplicó leyendo sus guías (craft-floor, modos Persuadir/Operar, tipografía, prohibiciones). **No se ejecutó su motor binario**
  (`impeccable.cmd` descarga un .exe de GitHub que no se pudo auditar) ni su hook; PRODUCT.md y DESIGN.md se escribieron a mano.
- **design-taste-frontend:** solo sus principios (fotos reales, sin textos sobre imágenes, microinteracciones, sin look de plantilla). No se usó su canal
  de landing (starter.html / gate.mjs) porque choca con un sitio multipágina; su hook `Stop` queda inactivo (solo actúa si existe `.taste-skill/build.json`).
- **emil-design-eng / mobile-native / break-ui:** aplicadas (curvas ease-out, `scale(.97)`, hover solo con cursor, 16 px en inputs, safe-area, datos de peor caso,
  duraciones, salida más rápida que la entrada, hoja inferior en el celular).

## Próximos pasos sugeridos
1. Cargar datos reales (tiendas, horarios, precios, productos con fotos, **número de WhatsApp** para que el mensaje llegue ya escrito, redes).
2. Conectar las reservas y los pedidos a un canal que no dependa de que el cliente pegue/envíe el mensaje (backend tipo Supabase/Firebase, correo o Google Calendar).
3. Fotos reales de productos, tiendas y equipo en lugar de dibujos y fotos de stock.
4. Publicar (Netlify/Vercel/GitHub Pages), dominio y `<meta>` Open Graph con fotos reales.
5. Pago en línea (Yape/Plin/tarjeta) si se quiere vender sin pasar por WhatsApp.

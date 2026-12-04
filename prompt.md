# Bitácora de prompts — El Barbero Pelao

Aquí se guarda, en orden y tal como se escribieron, cada prompt que se le da a Claude para este proyecto.
Claude añade una entrada nueva al empezar a trabajar en cada pedido y, al terminar, una línea de **Resultado**.

---

## #1 · 2026-12-02

**Prompt (literal):**

> Construye una primera version de la web siguiendo el plan que tienedes en claude.md genera un archivo de datos con mis prodcutos
> y usa las imagenes de la carpeta "imagenes".Usa los colores de mi logo, que esta en la carpeta "logo", y un estilo modero, aplica las skills
> de diseño que instalamos. Y de aqui en adelante, guarda cada prompt que te de en un archivo de bitacora llamado prompt.md  que no sea landing page, y que tenga un especie de sistema de reservacion de citas

**Resultado:** Primera versión construida (5 páginas, no landing): Inicio con reserva rápida, Servicios, Productos (catálogo con búsqueda/filtros),
Nosotros y **Reservar** (sistema de citas de 4 pasos + "Mis citas"). Datos en `data/productos.js` y `data/negocio.js` (de EJEMPLO). Colores y logo tomados de `logo/`,
imágenes de `images/` (la carpeta se llama `images`, no `imagenes`), tipografía autoalojada (Rokkitt + Figtree). Skills aplicadas: impeccable (guías, sin su motor), emil-design-eng,
mobile-native, break-ui y principios de design-taste-frontend. Verificado con pruebas automáticas: 51/51 en escritorio y 51/51 en móvil, más pruebas de datos extremos.
**Observaciones:** no existía ningún CLAUDE.md con un "plan" (se trabajó con lo conversado); el nombre correcto es "El Barbero Pelao"; las citas aún se guardan solo en el
navegador (falta conectar un canal real); varias imágenes no se usaron a propósito (ver CLAUDE.md). Se creó CLAUDE.md, PRODUCT.md y DESIGN.md.

---

## #2 · 2026-12-02

**Prompt (literal):**

> A UN WHATSAPP por favor, este es el whatsapp: https://api.whatsapp.com/message/RPT3IK76WBV7P1?autoload=1&app_absent=0 , y quisiera que tengan mas animaciones todo la pagina y los iconos y todo que se vea mas animado y que las barras que pusiste tengan movimiento, luego avanzamos el sistema, ahora en la seccion de productos que cuando le haga click se haga un popup del producto con una descrpcion corta sobre el producto y un boton de agregar al carrito, agrega un carrito que cuando seleccione un producto tenga una animacion como si fuera un mensaje de texto, y tambien agrega un boton de favorito en cada producto para agregarlo al carrito

_(Imagen adjunta: la franja diagonal del poste de barbero — las "barras" que deben tener movimiento.)_

**Resultado:** Hecho y probado (reservas 53/53 en escritorio y móvil; pedido 67/67 escritorio y 66/66 móvil; datos extremos correcto).
- **WhatsApp:** conectado con el enlace dado (`contacto.whatsappEnlace` en `data/negocio.js`): botón flotante en todas las páginas, pie, «Enviar cita por WhatsApp», «Enviar pedido por WhatsApp» y «Preguntar por este producto». El enlace se usa tal cual (no se sabe si admite mensaje precargado), así que la web copia el mensaje y avisa que se pegue en el chat. Con el número del dueño en `contacto.whatsapp` el mensaje llegaría ya escrito.
- **Animaciones:** barras del poste girando en bucle sin saltos (pie, separador del inicio y barra de progreso de la reserva); titulares palabra por palabra; aparición al hacer scroll por tipo de elemento; íconos animados (reloj, tijeras, corazón, visto, carrito, WhatsApp); cinta de servicios; brillo en botones; parallax en fotos. Respeta "reducir movimiento" y hay un botón «Pausar animaciones» en el pie.
- **Productos:** clic en la tarjeta → ventana con descripción corta, cantidad y «Agregar al carrito» (hoja inferior en móvil); corazón de favorito en cada producto; carrito estilo chat (el producto es un mensaje enviado, la tienda "escribe…" y responde con el total) + aviso tipo mensaje y vuelo al carrito; pestaña Favoritos con «Agregar al carrito» y «Agregar todos».
**Observaciones:** "favorito para agregarlo al carrito" se interpretó como corazón + pestaña Favoritos que pasa al carrito (si querían que el corazón agregue directo al carrito, es un cambio chico). Se corrigieron durante la prueba: barra "Reservar cita" móvil desplazada, cabecera móvil solapada, ícono fino en burbuja, corazón en fila aparte. Sin pago en línea: el pedido se envía por WhatsApp.

---

## #3 · 2026-12-02

**Prompt (literal):**

> separa el index.html en tres archivos, sin cambiar la tecnología: deja el contenido en index.html, mueve los estilos a un arhcivo style.css y la
> programación a un arhcivo script.js. Que todo siga funcionando igual.

**Resultado:** Hecho. `index.html` quedó solo con el contenido (sin `<style>`, sin atributos `style=""`, sin código en línea) y carga `style.css` + `script.js`.
- `style.css` = `css/estilos.css` + `css/pedido.css` + `css/animaciones.css` (mismo orden; fuentes re-apuntadas a `assets/fonts/`; los dos `style="--i:N"` pasaron a CSS).
- `script.js` = `js/anim-head.js` + `iconos.js` + `comun.js` + `carrito.js` + `inicio.js` + `movimiento.js` (mismo orden). `js/inicio.js` se eliminó (su contenido está en `script.js`).
- Los datos (`data/negocio.js`, `data/productos.js`) **no** se metieron en `script.js`: siguen aparte porque los edita el dueño y los comparten todas las páginas.
- Verificado: contenido íntegro y en orden; 0 recursos rotos; 0 diferencias de geometría y estilos en 481 elementos (escritorio y móvil, animaciones activas); captura idéntica píxel por píxel con la pausa aplicada en el `<head>`; las 5 suites de pruebas pasan.
**Observaciones:** (1) `index.html` ya estaba separado en 3 hojas de estilo y 8 scripts, sin código en línea: lo que se hizo fue consolidarlo. (2) Las otras 4 páginas no se tocaron y siguen con `css/` y `js/`, así que el código compartido existe en dos sitios (documentado en CLAUDE.md). (3) Única diferencia: `anim-head.js` ahora corre al final del body en vez del `<head>`; solo afecta el suavizado de los bordes de las letras (pantallas de alta densidad) cuando las animaciones están pausadas.

---

## #4 · 2026-12-02

**Prompt (literal):**

> ahora haz el diseño responsive y anima mas cuando el telefono le doy a las 3 rallitas

**Resultado:** Hecho y probado (auditoría responsive 85/85; menú 139/139; pedido 67 y 66; reservas 53 y 53; datos extremos correcto).
- **Responsive:** se auditaron 13 tamaños de pantalla × 5 páginas y se encontraron fallos reales (no se habían probado tamaños intermedios): a 900 px la página se ensanchaba por la cabecera; a 1024 px "Mis citas" se partía y el titular del inicio quedaba bajo la foto (también tapaba el panel de reserva); a 600–700 px los botones de la cabecera se salían; enlaces del pie y pasos de la reserva < 44 px; etiquetas de 11,5 px; valores de Nosotros que no cabían. Todo corregido (menú de 3 rayitas hasta 1179 px, titular con `cqw`, mosaico y valores en 2 columnas en tableta, ajustes para ≥ 1700 px y celular horizontal).
- **Menú de las 3 rayitas (animado):** las barras se convierten en una X dorada con rebote y "respiran" en reposo; fondo oscuro; el panel se desenrolla; las filas entran escalonadas; botones «Reservar cita»/«WhatsApp»; franja del poste que crece y gira. Cierra con el fondo, Esc, al elegir un enlace o al abrir el carrito. Accesible con teclado y respeta "reducir movimiento"/pausa.
- **Errores graves encontrados y corregidos:** (1) las fotos de la galería y la de Nosotros **no aparecían nunca** con animaciones activas (la variante "revelar" ocultaba el contenedor con clip-path y el detector de scroll nunca lo revelaba; desde la sesión 2); (2) los diálogos dependían de `requestAnimationFrame` y podían quedar abiertos pero invisibles.
- **Arquitectura:** las 5 páginas comparten ahora `style.css` y `script.js` (se eliminaron `css/` y los `js/` compartidos: ya no hay código duplicado). Se agregaron `tools/pruebas/responsive.mjs` y `e2e-menu.mjs`.
**Observaciones:** el navegador de prueba sin ventana pausa a ratos los temporizadores; las pruebas esperan por sondeo (documentado en CLAUDE.md). No se probó en un teléfono físico.

---

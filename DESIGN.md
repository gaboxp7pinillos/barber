# Diseño — El Barbero Pelao

> Sistema visual de la web. La fuente de verdad son los tokens de `style.css` (parte 1, base).
> Escrito a mano a partir de lo construido; no lo generó el motor de impeccable.

## Idea
Barbería moderna con raíces: **negro, crema y dorado del logo**, tipografía slab condensada que recuerda al
lettering del logo, fotografía en blanco y negro con calidez, y **una sola firma**: la franja diagonal del poste de barbero.

## Color (medido del logo)
| Token | Valor | Uso |
| --- | --- | --- |
| `--tinta` | `#0F0C08` | Fondo (negro del escudo) |
| `--tinta-2/3/4` | `#17130E` `#211B14` `#2D251B` | Superficies elevadas |
| `--crema` | `#F7F3E5` | Texto principal sobre oscuro |
| `--papel` | `#F4ECD9` | Secciones claras (el "papel" de la cinta del logo) |
| `--oro` | `#C29A56` | Acción principal, acentos |
| `--oro-claro` | `#DDB977` | Hover, foco |
| `--oro-hondo` | `#A98748` | Bordes al pasar el cursor |
| `--oro-sobre-papel` | `#6F5018` | Dorado legible sobre fondo claro |
| `--ladrillo` / `--pizarra` | `#A54C38` / `#455974` | Solo en la franja del poste y estados |
| `--ok`, `--ladrillo-claro`, `--pizarra-claro` | `#8CBF96` `#EE9C86` `#A9BDD8` | Estados (abierto, error, info) |

Contraste: texto base ≥ 4,5:1 sobre su fondo; el dorado sobre negro supera 7:1. Texto secundario `rgba(crema, .74)`; terciario `.58`.

## Tipografía (autoalojada en `assets/fonts/`)
- **Rokkitt** (600–900): titulares en mayúsculas, precios, números. Slab condensado afín al logo.
- **Figtree** (400–800): texto, formularios, navegación.
- Titular máx. 6 rem, interlineado ≈ .94, `text-wrap: balance`. Cuerpo 17 px, medida ≤ 62 ch.
- Números con `tabular-nums` (precios, horas, fechas).

## Forma y profundidad
- Radios: 10 px controles, 14–22 px tarjetas y fotos. Botones rectangulares redondeados (no píldora).
- Sombra: desplazada y difusa (`--sombra`), nunca halos ni sombras duras.
- Sin degradados de texto, sin vidrio/blur decorativo, sin barras laterales de color en tarjetas.

## Firma
La **franja de poste de barbero** (ladrillo, crema, pizarra, crema a 135°): línea sobre el pie de página, separador del inicio y barra de progreso animada del flujo de reserva.

## Fotografía
Retratos y detalles en blanco y negro; servicios en color cálido. Sin textos ni pies de foto sobre las imágenes. Recorte consistente, `object-fit: cover`.
Optimizadas por `tools/optimizar-imagenes.ps1` a `assets/img/`. Las originales (`images/`, `logo/`) no se tocan.

## Componentes clave
Botón (`.btn--oro/--borde/--crema`), chip (filtro), tarjeta de producto, mosaico de servicio (`.tile`), fila de tienda con estado en vivo,
opción radio-tarjeta (`.opc`), selector de día (`.dia`), turno (`.turno`), resumen fijo, ticket de confirmación, tarjeta de cita.

## Movimiento
El dueño pidió una web claramente animada (incluidos íconos y las barras del poste), así que aquí se **relajó** la regla de impeccable de "un solo momento animado".
Todo vive en la parte "ANIMACIONES" de `style.css` y en la parte "movimiento" de `script.js`.
- **Poste de barbero:** las rayas de `.franja` y de la barra de progreso giran sin parar y sin saltos (período exacto `--polo`).
- **Entradas:** titulares palabra por palabra desde una máscara; elementos que suben, entran de lado, se revelan con `clip-path` o hacen zoom al llegar con el scroll (cada tipo con su variante, escalonados); foto del inicio revelada de arriba abajo; parallax suave en fotos grandes.
- **Íconos con vida:** manecilla del reloj girando, tijeras que cortan, corazón que late con chispas, visto que se dibuja, carrito que rebota, WhatsApp que pulsa y se sacude cada tanto, brillo que cruza los botones dorados, cinta de servicios en bucle.
- **Mensajes:** avisos y carrito como burbujas de chat (entrada con un pequeño rebote, puntos de "escribiendo…", doble visto).
- **Microinteracciones:** `scale(.97)` al presionar, elevación 2–3 px y zoom 1,03 de foto dentro de su marco (solo con `hover: hover`).
- **Reglas:** curva `cubic-bezier(.23,1,.32,1)` (el rebote `.34,1.56,.64,1` solo en mensajes y favoritos); entradas más lentas que salidas; sin `transition: all`; casi todo con `transform`/`opacity`.
- **Control:** respeta `prefers-reduced-motion` y el botón «Pausar animaciones» del pie (`html[data-quieto]`); sin eso, `html.anim` no existe y nada queda oculto.

## Responsive
- Tres rangos: **celular < 700 px · tableta 700–1179 px · escritorio ≥ 1180 px** (más un ajuste para pantallas ≥ 1700 px, donde el contenido crece hasta 1600 px, y otro para celulares horizontales de poca altura).
- El **menú de escritorio** solo aparece desde 1180 px; por debajo se usa el **menú de las 3 rayitas** (un panel que se desenrolla). Antes de eso no cabía y la página se ensanchaba.
- Los tamaños que dependen del contenido se calculan por su **caja**, no por la pantalla: el titular del inicio usa `cqw` (ancho de su columna) para que "SIN ESPERAS." siempre quepa.
- Toda zona táctil mide ≥ 44 px en pantallas táctiles; texto ≥ 12 px; el scroll horizontal solo existe donde es intencional (tira de días, cinta animada).
- Se audita con `tools/pruebas/responsive.mjs` (13 tamaños × 5 páginas).

## Menú de las 3 rayitas
Tres barras que se convierten en una X dorada (con rebote) y "respiran" en reposo; fondo oscuro que aparece suave; panel que se desenrolla de arriba hacia abajo; filas grandes en la tipografía de titulares
que entran una tras otra desde la izquierda; botones «Reservar cita» y «WhatsApp»; y la franja del poste que crece y gira al final. Abrir 480 ms, cerrar 200 ms. Respeta "reducir movimiento" y la pausa.
## Móvil
`viewport-fit=cover`, `env(safe-area-inset-*)`, entradas a 16 px (sin zoom de iOS), `touch-action: manipulation`,
objetivos táctiles ≥ 44 px, barra fija "Reservar cita", hover solo en dispositivos con cursor.

## Prohibido (de impeccable)
Eyebrows sobre títulos, tarjetas iguales de ícono+título+texto como estructura, íconos con emoji/unicode, modales para tareas simples,
fuentes por defecto de IA (Inter/DM Sans/Fraunces…), cualquier cosa decorativa que no cumpla una función.

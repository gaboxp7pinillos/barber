# Producto — El Barbero Pelao

> Contexto de producto para humanos y para las skills de diseño (impeccable, etc.).
> Escrito a mano a partir de lo conversado; no lo generó el motor de impeccable.

## Qué es
Barbería limeña con **tres tiendas en Lima**. Hace cortes y peinados y **vende artículos para el cabello**.
El nombre correcto es **El Barbero Pelao** (así figura en el logo; "pelao" = calvo, guiño al personaje del logo).
El logo dice "EST. 2023" y "Barber Shop"; esa es la fecha que usa la web (confirmar con el dueño).

## Para quién
Clientes de Lima que entran mayormente desde el **celular**. Quieren ver precios, elegir tienda, reservar sin llamar
y, si pasan por la tienda, llevarse productos.

## Qué debe lograr la web (en orden)
1. Que el cliente **reserve una cita** en pocos pasos (sistema de citas propio).
2. Que vea servicios y precios.
3. Que conozca los productos que se venden en tienda.
4. Que sienta la marca: cálida, cercana, con oficio.

## Superficies y modo
| Página | Modo | Nota |
| --- | --- | --- |
| Inicio | Persuadir | La acción (reserva rápida con turnos libres) está en el primer vistazo. |
| Servicios | Persuadir | Lista con precios; cada fila lleva a la reserva con el servicio elegido. |
| Productos | Persuadir | Catálogo con búsqueda, categorías y orden; clic en una tarjeta abre una ventana con el detalle; favoritos (corazón) y carrito estilo chat. El pedido se envía por WhatsApp (sin pago en línea). |
| Nosotros | Leer | Texto "Quiénes somos", misión, visión, valores y tiendas. |
| Reservar | Operar | Flujo de 4 pasos + "Mis citas". Controles estándar, claridad antes que expresión. |

**No es una landing page:** es un sitio de varias páginas con funcionalidad real.

## Voz y contenido
- Español de Perú, trato de "tú". Cálido y directo; sin exageraciones ni frases de relleno.
- Los botones nombran su acción ("Reservar cita", "Confirmar cita"). Los errores dicen qué pasó y cómo arreglarlo.
- **No inventar** datos del negocio. Todo lo que no se conoce vive en `data/*.js` marcado como EJEMPLO.

## Restricciones técnicas
- Sitio estático (HTML + CSS + JS sin dependencias ni paso de compilación). Debe funcionar abriendo `index.html` con doble clic.
- Por eso los datos están en `.js` y no en `.json` (el navegador bloquea `fetch` de archivos locales).
- Las citas, el carrito y los favoritos se guardan en `localStorage` del navegador (no hay servidor todavía).
- **WhatsApp es el canal real** con la barbería: botón flotante, envío de la cita y envío del pedido. Está conectado con el enlace de WhatsApp Business del dueño
  (`contacto.whatsappEnlace`); ese enlace no admite mensaje precargado, así que la web copia el mensaje para que el cliente lo pegue.
- La web se anima bastante a pedido del dueño, pero siempre respetando "reducir movimiento" y con un botón para pausar.

## Pendiente de confirmar con el dueño
- Nombres, distritos, direcciones y horarios reales de las 3 tiendas.
- Precios, duraciones y lista real de servicios; lista real de productos (con fotos).
- Número de WhatsApp (hoy solo hay el enlace; con el número el mensaje de citas y pedidos llegaría ya escrito), teléfono, correo y enlaces a redes (Instagram, Facebook, YouTube).
- Año de fundación (el logo dice 2023; algunos banners dicen 2014).
- Cómo llegan las reservas a la barbería (WhatsApp, correo, panel, calendario).

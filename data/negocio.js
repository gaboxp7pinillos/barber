/* ============================================================================
   DATOS DEL NEGOCIO — El Barbero Pelao
   ----------------------------------------------------------------------------
   ⚠ IMPORTANTE: tiendas, horarios, precios de servicios y contacto son DE
     EJEMPLO. Edítalos aquí y se actualizan en toda la web (inicio, servicios,
     nosotros, pie de página y sistema de reservas).

   Qué cambiar primero:
   1) tiendas: nombre, zona (distrito), dirección y horario de cada una.
   2) contacto: WhatsApp. Ya está puesto tu enlace de WhatsApp Business
      (whatsappEnlace). Si además escribes tu número en "whatsapp" (con código
      de país y sin signos, ej. "51987654321"), los mensajes de citas y pedidos
      llegan ya escritos, sin que el cliente tenga que pegarlos.
   3) redes: la dirección completa de tu Instagram, Facebook y YouTube.
   4) reservas.modoPrueba: déjalo en true mientras las citas solo se guarden
      en el navegador de cada cliente. Ponlo en false cuando estén conectadas
      a un sistema real (o confirmadas por WhatsApp).
   ========================================================================== */

(function () {
  // Horario típico. Días: 0 = domingo, 1 = lunes ... 6 = sábado.
  // ["abre", "cierra"] en formato 24 h, o null si ese día está cerrado.
  var HORARIO_TIPICO = {
    0: ['10:00', '16:00'],
    1: ['10:00', '20:00'],
    2: ['10:00', '20:00'],
    3: ['10:00', '20:00'],
    4: ['10:00', '20:00'],
    5: ['10:00', '21:00'],
    6: ['09:00', '21:00']
  };

  window.NEGOCIO = {
    nombre: 'El Barbero Pelao',
    desde: 2023,
    ciudad: 'Lima',
    zonaHoraria: 'America/Lima',

    contacto: {
      // WhatsApp: usa UNO de los dos.
      //  - whatsappEnlace: el enlace de tu WhatsApp Business (el que ya está puesto). Abre tu chat,
      //    pero WhatsApp no siempre permite precargar el mensaje: por eso la web también COPIA el
      //    mensaje y le avisa al cliente que lo pegue en el chat.
      //  - whatsapp: tu número con código de país y sin signos (ej. '51987654321'). Con el número
      //    el mensaje llega ya escrito, sin tener que pegarlo. Si pones ambos, se usa el número.
      whatsappEnlace: 'https://api.whatsapp.com/message/RPT3IK76WBV7P1?autoload=1&app_absent=0',
      whatsapp: '',
      telefono: '',   // ej. '+51 987 654 321'
      email: ''       // ej. 'hola@elbarberopelao.pe'
    },

    // Dirección completa de cada red (con https://). Si queda vacía, el ícono
    // lleva a la página principal de la red social.
    redes: {
      instagram: '',
      facebook: '',
      youtube: ''
    },

    reservas: {
      modoPrueba: true,     // true = muestra el aviso de "versión de prueba"
      diasAdelante: 14,     // cuántos días hacia adelante se puede reservar
      anticipacionMin: 60,  // minutos mínimos entre ahora y la cita
      intervaloMin: 30      // cada cuántos minutos arranca un turno
    },

    tiendas: [
      {
        id: 'tienda-1',
        nombre: 'Tienda 1',
        zona: 'Lima',
        direccion: '',     // ej. 'Av. Ejemplo, Miraflores'
        sillas: 3,         // cuántas citas pueden ocurrir a la vez
        horario: HORARIO_TIPICO
      },
      {
        id: 'tienda-2',
        nombre: 'Tienda 2',
        zona: 'Lima',
        direccion: '',
        sillas: 3,
        horario: HORARIO_TIPICO
      },
      {
        id: 'tienda-3',
        nombre: 'Tienda 3',
        zona: 'Lima',
        direccion: '',
        sillas: 3,
        horario: HORARIO_TIPICO
      }
    ],

    // duracion en minutos, precio en soles. "desde: true" muestra "desde S/ xx".
    servicios: [
      {
        id: 'corte-clasico',
        nombre: 'Corte clásico',
        descripcion: 'Corte a tu medida con máquina o tijera, y perfilado final.',
        duracion: 30,
        precio: 25,
        desde: false,
        icono: 'tijera',
        imagen: 'assets/img/servicio-corte.jpg'
      },
      {
        id: 'corte-barba',
        nombre: 'Corte y barba',
        descripcion: 'El corte completo más el arreglo y perfilado de la barba.',
        duracion: 50,
        precio: 40,
        desde: false,
        icono: 'tijera',
        imagen: 'assets/img/servicio-barba.jpg'
      },
      {
        id: 'barba',
        nombre: 'Arreglo de barba',
        descripcion: 'Recorte, perfilado y definición de contornos.',
        duracion: 25,
        precio: 20,
        desde: false,
        icono: 'peine',
        imagen: ''
      },
      {
        id: 'afeitado',
        nombre: 'Afeitado con navaja',
        descripcion: 'Afeitado clásico con navaja, de principio a fin.',
        duracion: 30,
        precio: 25,
        desde: false,
        icono: 'navaja',
        imagen: 'assets/img/servicio-afeitado.jpg'
      },
      {
        id: 'peinado',
        nombre: 'Peinado',
        descripcion: 'Peinado y fijación para el día a día o una ocasión especial.',
        duracion: 20,
        precio: 20,
        desde: false,
        icono: 'peine',
        imagen: ''
      },
      {
        id: 'corte-nino',
        nombre: 'Corte para niños',
        descripcion: 'Corte cómodo y tranquilo para los más chicos de la casa.',
        duracion: 30,
        precio: 20,
        desde: false,
        icono: 'tijera',
        imagen: ''
      },
      {
        id: 'color',
        nombre: 'Color y decoloración',
        descripcion: 'Cambio de color o mechas. El precio final depende del largo.',
        duracion: 90,
        precio: 80,
        desde: true,
        icono: 'brocha',
        imagen: 'assets/img/servicio-color.jpg'
      }
    ]
  };
})();

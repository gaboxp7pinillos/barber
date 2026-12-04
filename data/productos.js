/* ============================================================================
   DATOS DE PRODUCTOS — El Barbero Pelao
   ----------------------------------------------------------------------------
   ⚠ IMPORTANTE: estos productos, precios y presentaciones son DE EJEMPLO.
     Reemplázalos por los reales. Cada producto es un bloque { ... } de la lista.

   Cómo editar:
   - Para agregar un producto: copia un bloque completo, pégalo al final (antes
     del "];") y cambia sus datos. El "id" debe ser único y sin espacios.
   - Para quitar uno: borra su bloque entero.
   - "precio" va en soles, solo el número (ej. 45 o 45.90).
   - "categoria" debe ser uno de los ids de la lista CATEGORIAS de abajo.
   - "imagen": ruta de la foto, por ejemplo "assets/img/mi-producto.jpg".
     Si lo dejas vacío (""), se muestra un dibujo según "forma"
     (tarro, botella, spray, tubo, peine, cepillo).
   - "destacado: true" lo muestra en el inicio.
   - "etiqueta": texto corto opcional ("Nuevo", "Más vendido", ""...).
   - "disponible: false" lo marca como agotado.

   Nota técnica: este archivo es .js (y no .json) para que la web funcione
   también abriendo index.html con doble clic, sin servidor.
   ========================================================================== */

window.CATEGORIAS = [
  { id: 'pomadas',      nombre: 'Pomadas y ceras' },
  { id: 'styling',      nombre: 'Styling' },
  { id: 'barba',        nombre: 'Barba' },
  { id: 'shampoo',      nombre: 'Shampoo y cuidado' },
  { id: 'herramientas', nombre: 'Herramientas' }
];

window.PRODUCTOS = [
  {
    id: 'pomada-mate-fuerte',
    nombre: 'Pomada mate, fijación fuerte',
    categoria: 'pomadas',
    descripcion: 'Control todo el día con acabado natural, sin brillo.',
    presentacion: '100 g',
    precio: 45,
    imagen: '',
    forma: 'tarro',
    destacado: true,
    etiqueta: 'Más vendido',
    disponible: true
  },
  {
    id: 'cera-agua-brillo',
    nombre: 'Cera al agua, brillo medio',
    categoria: 'pomadas',
    descripcion: 'Peinado flexible que se retoca con un poco de agua.',
    presentacion: '100 g',
    precio: 42,
    imagen: '',
    forma: 'tarro',
    destacado: false,
    etiqueta: '',
    disponible: true
  },
  {
    id: 'arcilla-texturizante',
    nombre: 'Arcilla texturizante',
    categoria: 'pomadas',
    descripcion: 'Textura y volumen con efecto mate para cortes cortos.',
    presentacion: '90 g',
    precio: 48,
    imagen: '',
    forma: 'tarro',
    destacado: true,
    etiqueta: 'Nuevo',
    disponible: true
  },
  {
    id: 'polvo-volumen',
    nombre: 'Polvo voluminizador',
    categoria: 'styling',
    descripcion: 'Levanta la raíz y da cuerpo sin dejar el pelo duro.',
    presentacion: '20 g',
    precio: 38,
    imagen: '',
    forma: 'botella',
    destacado: false,
    etiqueta: '',
    disponible: true
  },
  {
    id: 'spray-fijador',
    nombre: 'Spray fijador flexible',
    categoria: 'styling',
    descripcion: 'Sella el peinado con una fijación que no se siente rígida.',
    presentacion: '250 ml',
    precio: 35,
    imagen: '',
    forma: 'spray',
    destacado: true,
    etiqueta: '',
    disponible: true
  },
  {
    id: 'gel-extremo',
    nombre: 'Gel de fijación extrema',
    categoria: 'styling',
    descripcion: 'Para peinados marcados que aguantan el día entero.',
    presentacion: '250 ml',
    precio: 22,
    imagen: '',
    forma: 'tubo',
    destacado: false,
    etiqueta: '',
    disponible: true
  },
  {
    id: 'aceite-barba-cedro',
    nombre: 'Aceite para barba, cedro',
    categoria: 'barba',
    descripcion: 'Suaviza, hidrata y deja la barba con buen aroma.',
    presentacion: '30 ml',
    precio: 40,
    imagen: '',
    forma: 'botella',
    destacado: true,
    etiqueta: '',
    disponible: true
  },
  {
    id: 'balsamo-barba',
    nombre: 'Bálsamo para barba',
    categoria: 'barba',
    descripcion: 'Da forma y controla el frizz en barbas medianas y largas.',
    presentacion: '60 g',
    precio: 44,
    imagen: '',
    forma: 'tarro',
    destacado: false,
    etiqueta: '',
    disponible: true
  },
  {
    id: 'shampoo-barba',
    nombre: 'Shampoo para barba',
    categoria: 'barba',
    descripcion: 'Limpia en profundidad sin resecar la piel.',
    presentacion: '250 ml',
    precio: 36,
    imagen: '',
    forma: 'botella',
    destacado: false,
    etiqueta: '',
    disponible: true
  },
  {
    id: 'shampoo-anticaspa',
    nombre: 'Shampoo anticaspa',
    categoria: 'shampoo',
    descripcion: 'Uso frecuente, deja el cuero cabelludo limpio y fresco.',
    presentacion: '300 ml',
    precio: 32,
    imagen: '',
    forma: 'botella',
    destacado: false,
    etiqueta: '',
    disponible: true
  },
  {
    id: 'crema-peinar',
    nombre: 'Crema para peinar',
    categoria: 'shampoo',
    descripcion: 'Hidrata y domina el cabello rebelde sin engrasarlo.',
    presentacion: '250 ml',
    precio: 34,
    imagen: '',
    forma: 'tubo',
    destacado: false,
    etiqueta: '',
    disponible: true
  },
  {
    id: 'peine-madera',
    nombre: 'Peine de madera para barba',
    categoria: 'herramientas',
    descripcion: 'Reparte el aceite y desenreda sin electricidad estática.',
    presentacion: 'Unidad',
    precio: 18,
    imagen: '',
    forma: 'peine',
    destacado: false,
    etiqueta: '',
    disponible: true
  },
  {
    id: 'cepillo-cerdas',
    nombre: 'Cepillo de cerdas naturales',
    categoria: 'herramientas',
    descripcion: 'Para peinar, dar brillo y distribuir el producto.',
    presentacion: 'Unidad',
    precio: 28,
    imagen: '',
    forma: 'cepillo',
    destacado: false,
    etiqueta: '',
    disponible: true
  },
  {
    id: 'patillera-vintage',
    nombre: 'Patillera de acabado vintage',
    categoria: 'herramientas',
    descripcion: 'Trimmer de corte al ras para contornos y perfilados precisos.',
    presentacion: 'Inalámbrica',
    precio: 189,
    imagen: 'assets/img/maquina-vintage.jpg',
    forma: 'peine',
    destacado: true,
    etiqueta: '',
    disponible: true
  }
];

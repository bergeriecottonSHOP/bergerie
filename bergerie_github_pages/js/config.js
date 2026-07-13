/* =======================================================================
   CONFIG.JS — Este es el ÚNICO archivo que necesitas tocar para actualizar
   la página: logo, ícono, banner, textos (ES/EN), contacto y productos.
   No requiere saber programar: solo cambia lo que está entre comillas "".

   IDIOMAS: casi todo texto ahora tiene dos versiones, así:
     { es: "Texto en español", en: "Text in English" }
   Cambia cada una según el idioma. El botón ES/EN de arriba a la derecha
   alterna entre ambas automáticamente.
   ======================================================================= */

const CONFIG = {

  // ---------- IDIOMA ----------
  language: {
    default: "es" // "es" o "en" — con cuál idioma abre la página
  },

  // ---------- MARCA / LOGO ----------
  brand: {
    // El nombre siempre se muestra en MAYÚSCULAS automáticamente.
    name: "Bergerie",
    // Ícono junto al nombre. Puede ser un emoji ("🐑", "✦", "◆"...) o
    // dejarlo en null para no mostrar ninguno.
    icon: "",
    // Si quieres usar una imagen de logo en vez de texto, pon la ruta aquí,
    // por ejemplo "assets/logo.png". Déjalo en null para usar el texto + ícono.
    logoImage: "assets/logo.jpeg",
    // Ícono pequeño que aparece en la pestaña del navegador.
    // Pon la ruta de tu imagen, por ejemplo "assets/favicon.png". Ideal: cuadrada, 512x512px.
    favicon: "assets/favicon.png",
    tagline: {
      es: "Ropa interior hecha para quedarse.",
      en: "Underwear made to last."
    }
  },

  // ---------- CONTACTO (a donde llegan los pedidos) ----------
  contact: {
    // Código de país + número, SIN + ni espacios. Ej. México: 521XXXXXXXXXX
    whatsappNumber: "17542042872",
    email: "Bergeriecotton@gmail.com"
  },

  // ---------- BARRA DE PROMOCIÓN (la tira delgada hasta arriba) ----------
  announcement: {
    es: "Bienvenido a Bergerie",
    en: "Welcome to Bergerie"
  },

  // ---------- TEMPORIZADOR DE OFERTA (cuenta regresiva) ----------
  countdown: {
    // Ponlo en false si por ahora no quieres mostrar el temporizador.
    enabled: true,
    // Fecha y hora en que termina la oferta. Formato: "AAAA-MM-DDTHH:MM:SS"
    targetDate: "2026-07-26T00:00:00",
    // Si quieres que la oferta se reinicie sola cada vez que llega a cero
    // (para que nunca se "muera" el temporizador), pon aquí cada cuántos
    // días se debe reiniciar. Déjalo en null para que simplemente se
    // detenga en 00:00:00:00 al llegar la fecha.
    autoRestartDays: 14,
    label: {
      es: "Oferta por tiempo limitado",
      en: "Limited time offer"
    },
    ctaText: { es: "Comprar ahora", en: "Shop now" },
    units: {
      days: { es: "Días", en: "Days" },
      hours: { es: "Horas", en: "Hours" },
      minutes: { es: "Minutos", en: "Minutes" },
      seconds: { es: "Segundos", en: "Seconds" }
    }
  },

  // ---------- GALERÍA / CARRUSEL DE IMÁGENES (debajo del temporizador) ----------
  // Agrega aquí las fotos que quieras mostrar en el carrusel grande.
  // Si pones 2 o más, aparecen flechas y puntitos para pasarlas.
  // Ponlo en enabled:false si por ahora no lo quieres mostrar.
  gallery: {
    enabled: true,
    title: { es: "Galería", en: "Gallery" },
    images: [
      "assets/GALERIA1.jpeg",
      "assets/GALERIA2.jpeg",
      "assets/GALERIA3.jpeg",
      "assets/GALERIA4.jpeg",
      // agrega más líneas aquí, ej: "assets/foto2.jpg", "assets/foto3.jpg"
    ]
  },

  // ---------- BENEFICIOS (fila de 4 con ícono, debajo del catálogo) ----------
  benefits: [
    {
      title: { es: "Compra segura", en: "Secure checkout" },
      text: { es: "Tus datos siempre protegidos.", en: "Your data is always protected." }
    },
    {
      title: { es: "Pago flexible", en: "Flexible payment" },
      text: { es: "Transferencia, tarjeta o efectivo contra entrega.", en: "Transfer, card, or cash on delivery." }
    },
    {
      title: { es: "Cambios y devoluciones", en: "Exchanges & returns" },
      text: { es: "Hasta 15 días si la talla no quedó.", en: "Up to 15 days if the size isn't right." }
    },
    {
      title: { es: "Atención directa", en: "Direct support" },
      text: { es: "Pedidos confirmados por WhatsApp, sin intermediarios.", en: "Orders confirmed by WhatsApp, no middlemen." }
    }
  ],

  // ---------- BANNER / HERO (la sección grande de arriba) ----------
  hero: {
    eyebrow: {
      es: "La diferencia se siente.",
      en: "The difference is felt."
    },
    titleLine1: { es: "Algodón", en: "Pima" },
    titleLine2: { es: "Pima.", en: "Cotton." },
    lead: {
      es: "Usamos 100% Algodón Pima, una fibra premium reconocida por su suavidad, resistencia y frescura excepcional. Lujo que se siente, calidad que permanece.",
      en: "We use 100% Pima Cotton, a premium fiber known for its exceptional softness, durability, and freshness. Luxury you can feel, quality that lasts."
    },
    ctaText: { es: "Ver catálogo", en: "View catalog" },
    // Pon aquí la ruta de una imagen para usarla como banner de fondo,
    // por ejemplo "assets/banner.jpg". Déjalo en null para usar el color sólido.
    bannerImage: "assets/banner.jpg"
  },

  // ---------- SECCIÓN "CATÁLOGO" ----------
  catalog: {
    title: { es: "El catálogo", en: "The catalog" },
    note: {
      es: "Elige color, talla y cantidad. Todo se junta en un solo pedido al final.",
      en: "Choose color, size, and quantity. Everything joins one order at the end."
    }
  },

  // ---------- SECCIÓN "LOOKBOOK" (imagen grande de fondo con frase) ----------
  lookbook: {
    // Pon aquí la ruta de una foto ancha (ideal: 1920x1000px), ej. "assets/lookbook.jpg"
    image: "assets/lookbook.jpg",
    quote: {
      es: "La comodidad no se negocia. Se viste.",
      en: "Comfort isn't negotiated. It's worn."
    },
    attribution: {
      es: "Colección negro · dorado · blanco",
      en: "Black · gold · white collection"
    }
  },

  // ---------- SECCIÓN "HISTORIA" ----------
  about: {
    eyebrow: { es: "Nuestra historia", en: "Our story" },
    title: {
      es: "En Bergerie creemos que el verdadero lujo comienza con la comodidad.",
      en: "At Bergerie, we believe true luxury begins with comfort."
    },
    text: {
      es: "Creamos ropa interior masculina premium combinando elegancia, calidad y bienestar. Utilizamos 100% algodón Pima peruano, reconocido por su suavidad, resistencia y frescura, para ofrecer una experiencia superior en cada prenda. Cada pieza es fabricada en Perú cuidando cada detalle, con el compromiso de brindar comodidad, estilo y calidad duradera. Bergerie. Maximum Comfort. Timeless Elegance.",
      en: "We create premium men's underwear that combines elegance, quality, and wellbeing. We use 100% Peruvian Pima cotton, known for its softness, durability, and freshness, to deliver a superior experience in every piece. Each garment is made in Peru with careful attention to detail, backed by a commitment to lasting comfort, style, and quality. Bergerie. Maximum Comfort. Timeless Elegance."
    },
    stats: [
      { value: "01", label: { es: "colores de temporada", en: "seasonal colors" } },
      { value: "3", label: { es: "tallas disponibles", en: "sizes available" } },
      { value: "100%", label: { es: "algodón peinado", en: "combed cotton" } }
    ]
  },

  // ---------- SECCIÓN "COMENTARIOS" ----------
  // Los comentarios ahora se guardan en el navegador (localStorage), no en
  // Firebase, así que aquí ya no hace falta ninguna configuración.
  comments: {},

  // ---------- PRODUCTOS ----------
  // Para agregar un producto nuevo, copia un bloque { ... } completo y
  // cambia sus datos. "image" es opcional: si lo dejas en null se muestra
  // un ícono. Si pones una ruta como "assets/boxer-negro.jpg" se usa esa foto.
  //
  // Precios en dólares (USD). Todas las tallas son M, L, XL, mismo color negro.
  sizes: ["M", "L", "XL"],

  products: [
    {
      id: "boxer-1",
      name: { es: "1 Boxer Negro", en: "1 Black Boxer" },
      price:19.90,
      desc: {
        es: "Algodón peinado con panel elástico plano. Incluye 1 pieza.",
        en: "Combed cotton with a flat elastic panel. Includes 1 piece."
      },
      images: [
        "assets/boxers.jpeg"
      ],
      colors: [
        { name: { es: "Negro", en: "Black" }, hex: "#141414", image: null }
      ]
    },
    {
      id: "boxer-3pack",
      name: { es: "Pack 3 Boxers Negro", en: "3-Pack Black Boxers" },
      price: 59.90,
      desc: {
        es: "Mismo corte y algodón peinado. Incluye 3 piezas color negro.",
        en: "Same cut and combed cotton. Includes 3 pieces in black."
      },
      images: [
        "assets/boxers.jpeg"
      ],
      colors: [
        { name: { es: "Negro", en: "Black" }, hex: "#141414", image: null }
      ]
    },
    {
      id: "boxer-6pack",
      name: { es: "Pack 6 Boxers Negro", en: "6-Pack Black Boxers" },
      price: 99.90,
      desc: {
        es: "Mismo corte y algodón peinado. Incluye 6 piezas color negro.",
        en: "Same cut and combed cotton. Includes 6 pieces in black."
      },
      images: [
        "assets/boxers.jpeg"
      ],
      colors: [
        { name: { es: "Negro", en: "Black" }, hex: "#141414", image: null }
      ]
    }
  ],

  // ---------- FOOTER ----------
  footer: {
    general: [
      { text: { es: "Puntos de venta", en: "Store locator" }, url: "#" },
      { text: { es: "Blog", en: "Blog" }, url: "#" },
      { text: { es: "Mi cuenta", en: "My account" }, url: "#" },
      { text: { es: "Política de envíos", en: "Shipping policy" }, url: "#" },
      { text: { es: "Política de cambios y devoluciones", en: "Exchanges & returns policy" }, url: "#" },
      { text: { es: "Términos y condiciones", en: "Terms & conditions" }, url: "#" },
      { text: { es: "Política de privacidad", en: "Privacy policy" }, url: "#" },
      { text: { es: "Política de seguridad", en: "Security policy" }, url: "#" }
    ],
    wholesale: {
      title: { es: "Ventas al por mayor", en: "Wholesale" },
      linkText: { es: "Cotiza aquí", en: "Get a quote" },
      url: "#"
    },
    social: {
      facebook: "https://www.facebook.com/share/1BNChQzhZq/",
      instagram: "https://www.instagram.com/bergerie.cotton/",
      tiktok: "",
      whatsapp: "auto"
    },
    foundedYear: 2024,
    payments: ["visa", "mastercard", "amex", "diners"]
  },

  // ---------- TEXTOS FIJOS DE LA INTERFAZ (botones, menú, pie) ----------
  ui: {
    es: {
      navCatalog: "Catálogo",
      navStory: "Historia",
      navComments: "Comentarios",
      navContact: "Contacto",
      navOrder: "Pedido",
      footWhatsapp: "WHATSAPP",
      footEmail: "CORREO",
      footGeneralTitle: "Información general",
      footWholesaleTitle: "Ventas al por mayor",
      footRights: "Todos los derechos reservados.",
      drawerTitle: "Tu pedido",
      drawerTotal: "Total",
      drawerSendWhats: "Enviar por WhatsApp",
      drawerSendEmail: "Enviar por correo",
      drawerNote: "Al enviar, se abre WhatsApp o tu correo con el pedido ya redactado. Tú confirmas el envío.",
      emptyCart: "Tu pedido está vacío.<br>Agrega piezas desde el catálogo.",
      fieldColor: "Color",
      fieldSize: "Talla",
      fieldQty: "Cantidad",
      addBtn: "Agregar al pedido",
      addedBtn: "Agregado ✓",
      remove: "Quitar",
      sizeLabel: "Talla",
      alertEmpty: "Agrega al menos una pieza a tu pedido antes de enviarlo.",
      orderTitle: "Pedido",
      orderTotalLabel: "Total",
      orderName: "Nombre:",
      orderAddress: "Dirección de envío:",
      waGreeting: "Hola, tengo una pregunta sobre",
      commentsTitle: "Lo que dicen nuestros clientes",
      commentsSubtitle: "Léenos y comparte tu experiencia",
      commentsName: "Nombre",
      commentsEmail: "Correo electrónico",
      commentsMessage: "Tu comentario",
      commentsRating: "¿Cuánto te gustaría recomendarnos?",
      commentsSubmit: "Enviar comentario",
      commentsLoading: "Cargando comentarios...",
      commentsNoComments: "Sé el primero en dejar un comentario",
      commentsError: "Error al cargar comentarios"
    },
    en: {
      navCatalog: "Catalog",
      navStory: "Story",
      navComments: "Reviews",
      navContact: "Contact",
      navOrder: "Order",
      footWhatsapp: "WHATSAPP",
      footEmail: "EMAIL",
      footGeneralTitle: "General information",
      footWholesaleTitle: "Wholesale",
      footRights: "All rights reserved.",
      drawerTitle: "Your order",
      drawerTotal: "Total",
      drawerSendWhats: "Send via WhatsApp",
      drawerSendEmail: "Send via email",
      drawerNote: "Sending opens WhatsApp or your email with the order already drafted. You confirm the send.",
      emptyCart: "Your order is empty.<br>Add pieces from the catalog.",
      fieldColor: "Color",
      fieldSize: "Size",
      fieldQty: "Quantity",
      addBtn: "Add to order",
      addedBtn: "Added ✓",
      remove: "Remove",
      sizeLabel: "Size",
      alertEmpty: "Add at least one piece to your order before sending it.",
      orderTitle: "Order",
      orderTotalLabel: "Total",
      orderName: "Name:",
      orderAddress: "Shipping address:",
      waGreeting: "Hi, I have a question about",
      commentsTitle: "What our customers say",
      commentsSubtitle: "Read and share your experience",
      commentsName: "Name",
      commentsEmail: "Email",
      commentsMessage: "Your comment",
      commentsRating: "How likely would you recommend us?",
      commentsSubmit: "Send comment",
      commentsLoading: "Loading comments...",
      commentsNoComments: "Be the first to leave a comment",
      commentsError: "Error loading comments"
    }
  }
};
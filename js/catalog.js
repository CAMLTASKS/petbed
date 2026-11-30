/* ==========================================================================
   PetBed — Catalogo, Paleta Multitono (2-3 Tonos) y Galeria Real
   ========================================================================== */

window.PETBED_DATA = (function () {
  const BRAND = {
    name: 'PetBed',
    tagline: 'Gimnasios & Camas A Medida',
    // Datos de contacto de ejemplo (facilmente editables)
    whatsappNumber: '573000000000',
    whatsappDisplay: '+57 300 000 0000',
    email: 'hola@petbed.studio',
    instagram: '@petbed.studio',
    city: 'Bogota, Colombia · Envios asegurados a todo el pais',
    leadTime: '5 a 8 dias habiles de fabricacion artesanal',
    exchangeRateUSD: 4150,
    banks: [
      { name: 'Bancolombia (Ahorros)', account: '000-123456-78', holder: 'PetBed Studio SAS (Demo)' },
      { name: 'Nequi / Daviplata', account: '300 000 0000', holder: 'PetBed Taller' },
      { name: 'Llave Bre-B', account: '@petbed.studio', holder: 'Transferencia inmediata' }
    ]
  };

  const PALETTE = [
    { id: 'negro', name: 'Negro Carbon', hex: '#1d1f24', dark: '#111216', light: '#353842', group: 'neutral' },
    { id: 'blanco', name: 'Blanco Nieve', hex: '#f4f2ed', dark: '#dcd7cd', light: '#ffffff', group: 'neutral' },
    { id: 'crema', name: 'Crema Waffle', hex: '#eae0ce', dark: '#cdbfa8', light: '#f8f3ea', group: 'neutral' },
    { id: 'capuchino', name: 'Capuchino Arena', hex: '#b79a7e', dark: '#8d7158', light: '#d3baa2', group: 'neutral' },
    { id: 'cafe', name: 'Cafe Chocolate', hex: '#4f3a2e', dark: '#33241b', light: '#735747', group: 'neutral' },
    { id: 'gris_perla', name: 'Gris Perla', hex: '#b8bcc3', dark: '#8f949d', light: '#d6dae0', group: 'neutral' },
    { id: 'grafito', name: 'Gris Grafito', hex: '#50555e', dark: '#343840', light: '#6f7682', group: 'neutral' },
    { id: 'azul_rey', name: 'Azul Rey', hex: '#1748b8', dark: '#0e3082', light: '#3b6de0', group: 'vibrant' },
    { id: 'azul_marino', name: 'Azul Marino', hex: '#172546', dark: '#0c152b', light: '#2c4173', group: 'neutral' },
    { id: 'menta', name: 'Turquesa Menta', hex: '#4ecbb8', dark: '#2d9b8a', light: '#84e3d4', group: 'pastel' },
    { id: 'rosa', name: 'Rosa Pastel', hex: '#eab2c7', dark: '#c7839d', light: '#f8d2e0', group: 'pastel' },
    { id: 'fucsia', name: 'Fucsia Neon', hex: '#dc2479', dark: '#a31557', light: '#f35ca0', group: 'vibrant' },
    { id: 'malva', name: 'Lila Malva', hex: '#9e7cb9', dark: '#755490', light: '#c1a3d8', group: 'pastel' },
    { id: 'rojo', name: 'Rojo Escarlata', hex: '#c81e2c', dark: '#8f121d', light: '#e84855', group: 'vibrant' },
    { id: 'vino', name: 'Vino Palo Rosa', hex: '#7c2949', dark: '#54182f', light: '#a6476c', group: 'vibrant' },
    { id: 'esmeralda', name: 'Verde Esmeralda', hex: '#23787a', dark: '#155052', light: '#3fa2a4', group: 'premium' },
    { id: 'leopardo', name: 'Leopardo Safari', hex: '#c59864', dark: '#6d4726', light: '#e2bd8f', pattern: 'leopard', group: 'premium' }
  ];

  const PALETTE_MAP = Object.fromEntries(PALETTE.map((c) => [c.id, c]));

  const TEXTILES = [
    { id: 'waffle', name: 'Piel de Conejo Acanalada (Waffle)', short: 'Waffle Termico', mult: 1.0, badge: 'Mas pedido' },
    { id: 'peluche', name: 'Peluche Termico Extra Suave', short: 'Peluche Suave', mult: 1.0, badge: 'Clasico' },
    { id: 'terciopelo', name: 'Terciopelo Antifluido Anti-rasgunos', short: 'Antifluido Pro', mult: 1.12, badge: '+12% Pro' }
  ];

  const EXTRAS = [
    { id: 'placa', name: 'Placa acrilica con nombre de mascota', price: 18000, desc: 'Grabado laser personalizado en frente o base' },
    { id: 'poste_xxl', name: 'Poste extra en cabuya natural gruesa', price: 28000, desc: 'Mayor area de rascado y vida util' },
    { id: 'hamaca', name: 'Hamaca colgante o tunel adicional', price: 36000, desc: 'Modulo extra acolchado en el tono 2 o 3' },
    { id: 'rampa', name: 'Rampa rascadora de acceso suave', price: 42000, desc: 'Ideal para gatitos bebes o mascotas senior' },
    { id: 'cojines', name: 'Par de cojines decorativos extra', price: 25000, desc: 'Relleno siliconado lavable en tono contraste' }
  ];

  const SIZES = [
    { id: 'S', label: 'S', desc: 'Compacto', scale: 0.88, delta: -25000 },
    { id: 'M', label: 'M', desc: 'Estandar', scale: 1.0, delta: 0 },
    { id: 'L', label: 'L', desc: 'XL Multi', scale: 1.15, delta: 55000 },
    { id: 'CUSTOM', label: 'A Medida', desc: 'Personalizado', scale: 1.06, delta: 0 }
  ];

  const MODELS = [
    {
      id: 'compacto-tunel',
      category: 'gimnasios',
      simType: 'compacto',
      name: 'Gimnasio Tunel & Hamaca',
      subtitle: '3 niveles · Cueva silueta gato · Tunel aereo',
      ghostWord: 'PETBED',
      basePrice: 245000,
      heroCutout: 'assets/hero-compacto.png',
      defaultDims: { height: 120, width: 55, depth: 50, levels: 3, postDiam: 9 },
      dimLimits: { height: [90, 155], width: [45, 78], depth: [42, 68], levels: [2, 4] },
      defaultTonesCount: 3,
      presets: [
        { label: 'Fucsia / Menta / Vino', tones: ['fucsia', 'menta', 'vino'], photo: 'assets/photos/pb_239.jpg' },
        { label: 'Cafe / Crema', tones: ['cafe', 'crema', 'capuchino'], photo: 'assets/photos/pb_001.jpg' },
        { label: 'Rosa Pastel / Blanco', tones: ['rosa', 'blanco', 'gris_perla'], photo: 'assets/photos/pb_105.jpg' },
        { label: 'Azul Rey / Negro', tones: ['azul_rey', 'negro', 'blanco'], photo: 'assets/photos/pb_108.jpg' },
        { label: 'Vino / Gris Perla', tones: ['vino', 'gris_perla', 'negro'], photo: 'assets/photos/pb_157.jpg' }
      ]
    },
    {
      id: 'torre-cupula',
      category: 'gimnasios',
      simType: 'torre',
      name: 'Torre Cueva & Cupula',
      subtitle: '4 niveles · Domo superior · Hamaca + pompon',
      ghostWord: 'TORRE',
      basePrice: 340000,
      heroCutout: 'assets/hero-torre.png',
      defaultDims: { height: 155, width: 60, depth: 55, levels: 4, postDiam: 9 },
      dimLimits: { height: [120, 190], width: [50, 88], depth: [45, 72], levels: [3, 5] },
      defaultTonesCount: 2,
      presets: [
        { label: 'Crema / Capuchino', tones: ['crema', 'capuchino', 'cafe'], photo: 'assets/photos/pb_140.jpg', cutout: 'assets/hero-torre.png' },
        { label: 'Gris Grafito (Con Gato)', tones: ['grafito', 'gris_perla', 'crema'], photo: 'assets/photos/pb_199.jpg', cutout: 'assets/hero-cat-199.png' },
        { label: 'Azul Marino / Blanco / Gris', tones: ['azul_marino', 'blanco', 'gris_perla'], photo: 'assets/photos/pb_006.jpg' },
        { label: 'Rojo Escarlata / Negro', tones: ['rojo', 'negro', 'grafito'], photo: 'assets/photos/pb_067.jpg' },
        { label: 'Fucsia / Negro', tones: ['fucsia', 'negro', 'vino'], photo: 'assets/photos/pb_085.jpg' },
        { label: 'Leopardo / Cafe', tones: ['leopardo', 'cafe', 'crema'], photo: 'assets/photos/pb_041.jpg' }
      ]
    },
    {
      id: 'megatorre-mansion',
      category: 'gimnasios',
      simType: 'megatorre',
      name: 'Megatorre Mansion',
      subtitle: '5 a 7 niveles · Doble cueva · Rampa + miradores',
      ghostWord: 'MANSION',
      basePrice: 540000,
      heroCutout: null,
      defaultDims: { height: 195, width: 85, depth: 65, levels: 6, postDiam: 12 },
      dimLimits: { height: [165, 235], width: [65, 118], depth: [55, 85], levels: [5, 7] },
      defaultTonesCount: 3,
      presets: [
        { label: 'Azul Rey / Fucsia / Negro', tones: ['azul_rey', 'fucsia', 'negro'], photo: 'assets/photos/pb_223.jpg' },
        { label: 'Capuchino / Crema', tones: ['capuchino', 'crema', 'cafe'], photo: 'assets/photos/pb_053.jpg' },
        { label: 'Fucsia / Azul Marino / Negro', tones: ['fucsia', 'azul_marino', 'negro'], photo: 'assets/photos/pb_015.jpg' },
        { label: 'Menta / Blanco / Gris', tones: ['menta', 'blanco', 'gris_perla'], photo: 'assets/photos/pb_152.jpg' },
        { label: 'Blanco / Negro', tones: ['blanco', 'negro', 'grafito'], photo: 'assets/photos/pb_032.jpg' }
      ]
    },
    {
      id: 'cama-sofa',
      category: 'camas',
      simType: 'sofa',
      name: 'Cama Sofa Ortopedica',
      subtitle: 'Base elevada · Espaldar capitoneado · Placa',
      ghostWord: 'CAMAS',
      basePrice: 295000,
      heroCutout: null,
      defaultDims: { height: 48, width: 95, depth: 70, levels: 1, postDiam: 0 },
      dimLimits: { height: [35, 65], width: [60, 140], depth: [50, 105], levels: [1, 1] },
      defaultTonesCount: 2,
      presets: [
        { label: 'Negro / Rojo / Grafito', tones: ['negro', 'rojo', 'grafito'], photo: 'assets/photos/pb_255.jpg' },
        { label: 'Esmeralda / Negro', tones: ['esmeralda', 'negro', 'crema'], photo: 'assets/photos/pb_110.jpg' },
        { label: 'Turquesa Menta / Negro', tones: ['menta', 'negro', 'blanco'], photo: 'assets/photos/pb_233.jpg' },
        { label: 'Negro Capitoneado', tones: ['negro', 'grafito', 'gris_perla'], photo: 'assets/photos/pb_148.jpg' }
      ]
    },
    {
      id: 'torre-rampa',
      category: 'gimnasios',
      simType: 'rampa',
      name: 'Torre Ergonomica Rampa',
      subtitle: '4 niveles · Rampa inclinada · Ideal gatitos/seniors',
      ghostWord: 'RAMPA',
      basePrice: 365000,
      heroCutout: null,
      defaultDims: { height: 160, width: 65, depth: 55, levels: 4, postDiam: 9 },
      dimLimits: { height: [125, 195], width: [52, 90], depth: [45, 75], levels: [3, 5] },
      defaultTonesCount: 2,
      presets: [
        { label: 'Turquesa Menta / Blanco', tones: ['menta', 'blanco', 'gris_perla'], photo: 'assets/photos/pb_138.jpg' },
        { label: 'Gris Perla / Blanco', tones: ['gris_perla', 'blanco', 'grafito'], photo: 'assets/photos/pb_120.jpg' },
        { label: 'Vino / Crema', tones: ['vino', 'crema', 'capuchino'], photo: 'assets/photos/pb_155.jpg' },
        { label: 'Azul Marino / Blanco', tones: ['azul_marino', 'blanco', 'azul_rey'], photo: 'assets/photos/pb_197.jpg' }
      ]
    },
    {
      id: 'hamaca-ventana',
      category: 'ventana',
      simType: 'ventana',
      name: 'Hamaca Ventana Panoramica',
      subtitle: 'Chupas industriales 22 kg · Funda desmontable',
      ghostWord: 'MIRADOR',
      basePrice: 88000,
      heroCutout: null,
      defaultDims: { height: 35, width: 60, depth: 38, levels: 1, postDiam: 0 },
      dimLimits: { height: [28, 45], width: [48, 82], depth: [32, 48], levels: [1, 1] },
      defaultTonesCount: 2,
      presets: [
        { label: 'Rojo Peluche', tones: ['rojo', 'blanco', 'negro'], photo: 'assets/photos/pb_113.jpg' },
        { label: 'Turquesa Menta', tones: ['menta', 'blanco', 'gris_perla'], photo: 'assets/photos/pb_074.jpg' },
        { label: 'Gris Jaspeado', tones: ['grafito', 'gris_perla', 'negro'], photo: 'assets/photos/pb_079.jpg' }
      ]
    },
    {
      id: 'escalera-pana',
      category: 'escaleras',
      simType: 'escalera',
      name: 'Escalera Ortopedica Pana',
      subtitle: '2 o 3 peldanos acolchados · Espuma alta densidad',
      ghostWord: 'PASOS',
      basePrice: 145000,
      heroCutout: null,
      defaultDims: { height: 48, width: 42, depth: 62, levels: 3, postDiam: 0 },
      dimLimits: { height: [32, 65], width: [36, 60], depth: [45, 78], levels: [2, 4] },
      defaultTonesCount: 2,
      presets: [
        { label: 'Azul Marino Pana', tones: ['azul_marino', 'azul_rey', 'negro'], photo: 'assets/photos/pb_235.jpg' },
        { label: 'Negro Carbon Pana', tones: ['negro', 'grafito', 'gris_perla'], photo: 'assets/photos/pb_236.jpg' },
        { label: 'Duo Marino / Negro', tones: ['azul_marino', 'negro', 'gris_perla'], photo: 'assets/photos/pb_238.jpg' },
        { label: '2 Peldanos Compacta', tones: ['negro', 'grafito', 'blanco'], photo: 'assets/photos/pb_027.jpg' }
      ]
    },
    {
      id: 'cubo-refugio',
      category: 'ventana',
      simType: 'cubo',
      name: 'Cubo Refugio Modular',
      subtitle: 'Cueva rigida tapizada · Base estable antideslizante',
      ghostWord: 'REFUGIO',
      basePrice: 115000,
      heroCutout: null,
      defaultDims: { height: 45, width: 45, depth: 45, levels: 1, postDiam: 0 },
      dimLimits: { height: [35, 62], width: [38, 62], depth: [38, 62], levels: [1, 1] },
      defaultTonesCount: 2,
      presets: [
        { label: 'Rojo Escarlata / Negro', tones: ['rojo', 'negro', 'crema'], photo: 'assets/photos/pb_002.jpg' },
        { label: 'Malva / Blanco / Gris', tones: ['malva', 'blanco', 'gris_perla'], photo: 'assets/photos/pb_173.jpg' },
        { label: 'Showroom Multicolor', tones: ['rosa', 'fucsia', 'azul_rey'], photo: 'assets/photos/pb_088.jpg' }
      ]
    }
  ];

  // Curated real photos from the 257-image album
  const REAL_GALLERY = [
    { photo: 'assets/photos/pb_239.jpg', title: 'Compacto Tricolor Fucsia · Menta · Vino', cat: 'gimnasios', modelId: 'compacto-tunel', tones: ['fucsia', 'menta', 'vino'] },
    { photo: 'assets/photos/pb_140.jpg', title: 'Torre Cupula Crema Waffle & Topo', cat: 'gimnasios', modelId: 'torre-cupula', tones: ['crema', 'capuchino', 'cafe'] },
    { photo: 'assets/photos/pb_255.jpg', title: 'Sofa Capitoneado Negro & Cojines Rojos + Placa', cat: 'camas', modelId: 'cama-sofa', tones: ['negro', 'rojo', 'grafito'] },
    { photo: 'assets/photos/pb_223.jpg', title: 'Megatorre Tricolor Azul Rey · Fucsia · Negro', cat: 'gimnasios', modelId: 'megatorre-mansion', tones: ['azul_rey', 'fucsia', 'negro'] },
    { photo: 'assets/photos/pb_006.jpg', title: 'Torre Tricolor Azul Marino · Blanco · Gris', cat: 'gimnasios', modelId: 'torre-cupula', tones: ['azul_marino', 'blanco', 'gris_perla'] },
    { photo: 'assets/photos/pb_110.jpg', title: 'Cama Elevada Base Esmeralda & Negro Peluche', cat: 'camas', modelId: 'cama-sofa', tones: ['esmeralda', 'negro', 'crema'] },
    { photo: 'assets/photos/pb_233.jpg', title: 'Cama Cabecero Turquesa Capitoneado', cat: 'camas', modelId: 'cama-sofa', tones: ['menta', 'negro', 'blanco'] },
    { photo: 'assets/photos/pb_148.jpg', title: 'Sofa Ortopedico Negro Total con Botones', cat: 'camas', modelId: 'cama-sofa', tones: ['negro', 'grafito', 'gris_perla'] },
    { photo: 'assets/photos/pb_113.jpg', title: 'Hamaca Ventana Rojo Peluche (Peso real)', cat: 'ventana', modelId: 'hamaca-ventana', tones: ['rojo', 'blanco', 'negro'] },
    { photo: 'assets/photos/pb_074.jpg', title: 'Hamaca Ventana Menta Texturizada', cat: 'ventana', modelId: 'hamaca-ventana', tones: ['menta', 'blanco', 'gris_perla'] },
    { photo: 'assets/photos/pb_079.jpg', title: 'Hamaca Ventana Gris Jaspeado', cat: 'ventana', modelId: 'hamaca-ventana', tones: ['grafito', 'gris_perla', 'negro'] },
    { photo: 'assets/photos/pb_235.jpg', title: 'Escalera 3 Peldanos Pana Azul Marino', cat: 'escaleras', modelId: 'escalera-pana', tones: ['azul_marino', 'azul_rey', 'negro'] },
    { photo: 'assets/photos/pb_236.jpg', title: 'Escalera 3 Peldanos Pana Negra', cat: 'escaleras', modelId: 'escalera-pana', tones: ['negro', 'grafito', 'gris_perla'] },
    { photo: 'assets/photos/pb_238.jpg', title: 'Set Escaleras Bicolor Marino & Negro', cat: 'escaleras', modelId: 'escalera-pana', tones: ['azul_marino', 'negro', 'gris_perla'] },
    { photo: 'assets/photos/pb_027.jpg', title: 'Escalera 2 Peldanos Pana Negra', cat: 'escaleras', modelId: 'escalera-pana', tones: ['negro', 'grafito', 'blanco'] },
    { photo: 'assets/photos/pb_199.jpg', title: 'Torre Gris Clasica con Gato Real', cat: 'gimnasios', modelId: 'torre-cupula', tones: ['gris_perla', 'grafito', 'crema'] },
    { photo: 'assets/photos/pb_001.jpg', title: 'Compacto Tunel & Hamaca Chocolate · Crema', cat: 'gimnasios', modelId: 'compacto-tunel', tones: ['cafe', 'crema', 'capuchino'] },
    { photo: 'assets/photos/pb_105.jpg', title: 'Compacto Rosa Pastel & Blanco Nieve', cat: 'gimnasios', modelId: 'compacto-tunel', tones: ['rosa', 'blanco', 'gris_perla'] },
    { photo: 'assets/photos/pb_201.jpg', title: 'Compacto Vibrante Menta & Rosa Pastel', cat: 'gimnasios', modelId: 'compacto-tunel', tones: ['menta', 'rosa', 'blanco'] },
    { photo: 'assets/photos/pb_041.jpg', title: 'Torre Safari Leopardo & Cafe', cat: 'gimnasios', modelId: 'torre-cupula', tones: ['leopardo', 'cafe', 'negro'] },
    { photo: 'assets/photos/pb_067.jpg', title: 'Torre Rojo Escarlata & Negro', cat: 'gimnasios', modelId: 'torre-cupula', tones: ['rojo', 'negro', 'grafito'] },
    { photo: 'assets/photos/pb_173.jpg', title: 'Torre Tricolor Malva · Blanco · Gris', cat: 'gimnasios', modelId: 'torre-cupula', tones: ['malva', 'blanco', 'gris_perla'] },
    { photo: 'assets/photos/pb_138.jpg', title: 'Torre con Rampa Turquesa Menta & Blanco', cat: 'gimnasios', modelId: 'torre-rampa', tones: ['menta', 'blanco', 'gris_perla'] },
    { photo: 'assets/photos/pb_197.jpg', title: 'Torre Rampa Azul Marino & Blanco', cat: 'gimnasios', modelId: 'torre-rampa', tones: ['azul_marino', 'blanco', 'azul_rey'] },
    { photo: 'assets/photos/pb_053.jpg', title: 'Megatorre Capuchino Arena 6 Niveles', cat: 'gimnasios', modelId: 'megatorre-mansion', tones: ['capuchino', 'crema', 'cafe'] },
    { photo: 'assets/photos/pb_015.jpg', title: 'Megatorre Tricolor Fucsia · Marino · Negro', cat: 'gimnasios', modelId: 'megatorre-mansion', tones: ['fucsia', 'azul_marino', 'negro'] },
    { photo: 'assets/photos/pb_152.jpg', title: 'Megatorre Menta & Blanco 6 Niveles', cat: 'gimnasios', modelId: 'megatorre-mansion', tones: ['menta', 'blanco', 'gris_perla'] },
    { photo: 'assets/photos/pb_032.jpg', title: 'Megatorre Minimalista Blanco & Negro', cat: 'gimnasios', modelId: 'megatorre-mansion', tones: ['blanco', 'negro', 'grafito'] },
    { photo: 'assets/photos/pb_002.jpg', title: 'Cubo Refugio Rojo & Negro', cat: 'ventana', modelId: 'cubo-refugio', tones: ['rojo', 'negro', 'crema'] },
    { photo: 'assets/photos/pb_088.jpg', title: 'Showroom Combinaciones Rosa · Fucsia · Azul', cat: 'gimnasios', modelId: 'compacto-tunel', tones: ['rosa', 'fucsia', 'azul_rey'] },
    { photo: 'assets/photos/pb_094.jpg', title: 'Showroom Tonos Neutros & Azul Rey', cat: 'gimnasios', modelId: 'compacto-tunel', tones: ['gris_perla', 'azul_rey', 'crema'] },
    { photo: 'assets/photos/pb_033.jpg', title: 'Empaque Protector de Envio Nacional', cat: 'gimnasios', modelId: 'compacto-tunel', tones: ['fucsia', 'negro', 'blanco'] }
  ];

  const PET_PROFILES = [
    {
      id: 'gatito',
      label: '1 Gato Pequeno / Gatito',
      badge: 'Hasta 4 kg',
      desc: 'Niveles intermedios suaves y tunel de facil acceso',
      modelId: 'compacto-tunel',
      height: 115,
      width: 55,
      depth: 50,
      postDiam: 9,
      extras: ['hamaca'],
      tip: 'Sugerimos altura de 115 cm con poste de 9 cm y hamaca acojinada.'
    },
    {
      id: 'multi',
      label: '2–3 Gatos Activos',
      badge: 'Uso intenso',
      desc: 'Mayor altura, doble cueva y varios miradores simultaneos',
      modelId: 'megatorre-mansion',
      height: 195,
      width: 85,
      depth: 65,
      postDiam: 12,
      extras: ['poste_xxl', 'hamaca'],
      tip: 'Sugerimos Megatorre 195 cm con postes XXL de 12 cm para evitar disputas territoriales.'
    },
    {
      id: 'grande',
      label: 'Gato Grande / Maine Coon',
      badge: '+6 kg · Reforzado',
      desc: 'Base ancha ultra estable, cuevas amplias y cabuya XXL',
      modelId: 'torre-cupula',
      height: 165,
      width: 72,
      depth: 62,
      postDiam: 12,
      extras: ['poste_xxl', 'placa'],
      tip: 'Base ampliada (72×62 cm) y columnas de 12 cm para saltos de gatos grandes.'
    },
    {
      id: 'senior',
      label: 'Mascota Senior / Cama',
      badge: 'Ortopedico',
      desc: 'Acceso inclinado o cama elevada que protege articulaciones',
      modelId: 'torre-rampa',
      height: 145,
      width: 65,
      depth: 55,
      postDiam: 9,
      extras: ['rampa', 'cojines'],
      tip: 'Rampa rascadora suave o Cama Sofa Ortopedica para cuidar caderas y columna.'
    }
  ];

  const SHIPPING_ZONES = [
    { id: 'Bogota', label: 'Bogota y Sabana', days: '1 a 2 dias tras taller', cost: 18000, freeFrom: 290000 },
    { id: 'Medellin', label: 'Medellin y Area Metrop.', days: '2 a 3 dias tras taller', cost: 28000, freeFrom: 340000 },
    { id: 'Cali', label: 'Cali y Valle del Cauca', days: '2 a 3 dias tras taller', cost: 28000, freeFrom: 340000 },
    { id: 'Barranquilla', label: 'Barranquilla / Costa', days: '3 a 4 dias tras taller', cost: 34000, freeFrom: 380000 },
    { id: 'Otras', label: 'Otras Ciudades Nacionales', days: '3 a 5 dias tras taller', cost: 36000, freeFrom: 420000 }
  ];

  const FAQS = [
    {
      q: '¿Por que se paga el 50% de anticipo y 50% contra entrega?',
      a: 'Cada gimnasio, torre o cama se fabrica sobre pedido con las medidas exactas y los 1, 2 o 3 tonos de tela que eliges. El 50% inicial reserva materiales y cupo en taller; el 50% restante lo cancelas al recibir o ver las fotos finales antes del despacho.'
    },
    {
      q: '¿Que tela resiste mejor unas, rasgunos y pelos?',
      a: 'Piel de Conejo Acanalada (Waffle) es muy acogedora, termica y facil de aspirar. Si tienes perros o varios gatos intensos, te recomendamos Terciopelo Antifluido Pro: repele liquidos, no atrapa pelos y tiene trama cerrada anti-unos.'
    },
    {
      q: '¿Se pueden cambiar las medidas o hacer modelos esquineros?',
      a: 'Si. En "A Medida" puedes ajustar alto, ancho, fondo y niveles en cm, o en la pestana "Solicitudes" adjuntar una foto de tu rincon para disenarte un gimnasio esquinero o de piso a techo.'
    },
    {
      q: '¿Como llega el gimnasio y es dificil armarlo?',
      a: 'Enviamos la estructura modulada lista con herrajes marcados e instrucciones por WhatsApp; el ensamble toma menos de 10 minutos sin herramientas complejas.'
    },
    {
      q: '¿Cual es la garantia de estructura y cabuya?',
      a: 'Ofrecemos 12 meses de garantia estructural en bases, plataformas y tornilleria. Ademas, puedes pedir repuesto de postes en cabuya natural o re-tapizado parcial desde la vista de Solicitudes.'
    }
  ];

  const BLOG_POSTS = [
    {
      id: 'guia-altura-gatos',
      category: 'Guias de Compra',
      title: 'Como elegir la altura ideal del gimnasio segun peso, edad y personalidad',
      excerpt: 'No todos los gatos necesitan una torre de 2 metros. Aprende a medir saltos seguros, ancho de base y grosor de columnas de cabuya.',
      readTime: '4 min lectura',
      date: 'Nov 2026',
      coverPhoto: 'assets/photos/pb_223.jpg',
      galleryPhotos: ['assets/photos/pb_223.jpg', 'assets/photos/pb_140.jpg', 'assets/photos/pb_239.jpg'],
      highlights: [
        'Base minima recomendada: 55×50 cm para gatos hasta 5 kg; 70×60 cm si supera 6 kg.',
        'Columnas de 12 cm XXL ofrecen el doble de torque al trepar sin vibraciones.',
        'Ubica el mirador mas alto cerca de una ventana con vista natural.'
      ],
      sections: [
        {
          heading: '1. Gatitos jovenes vs gatos senior',
          text: 'Mientras los gatos jovenes disfrutan torres verticales entre 150 y 210 cm con hamacas aereas, los gatitos menores de 5 meses o gatos adultos mayores prefieren escalones intermedios cortos o una rampa inclinada para bajar sin impacto articular.'
        },
        {
          heading: '2. Regla de hogares multi-gato',
          text: 'Cuando conviven 2 o mas felinos, conviene contar con al menos un refugio cerrado adicional a la altura media. Asi cada gato tiene una ruta de salida libre y una plataforma elevada equivalente.'
        }
      ],
      recommendedBuild: {
        modelId: 'megatorre-mansion',
        presetIdx: 0,
        tonesCount: 3,
        tones: ['azul_rey', 'fucsia', 'negro']
      }
    },
    {
      id: 'combinaciones-2-3-tonos',
      category: 'Materiales & Tonos',
      title: 'Combinaciones de 2 y 3 tonalidades que combinan con tu sala moderna',
      excerpt: 'Inspirate con las combinaciones mas pedidas del taller PetBed: desde tonos crema/cafe organicos hasta acentos fucsia, menta y azul marino.',
      readTime: '3 min lectura',
      date: 'Nov 2026',
      coverPhoto: 'assets/photos/pb_239.jpg',
      galleryPhotos: ['assets/photos/pb_239.jpg', 'assets/photos/pb_006.jpg', 'assets/photos/pb_173.jpg'],
      highlights: [
        'Usa la regla 60-30-10: Tono 1 base neutra, Tono 2 plataformas y Tono 3 acento en tunel o cojines.',
        'Las combinaciones Crema Waffle + Capuchino + Cafe Chocolate se integran con madera clara.',
        'Fucsia Neon + Menta + Vino o Azul Rey + Negro destacan en estudios luminosos.'
      ],
      sections: [
        {
          heading: 'Paleta Nordica & Neutra (Crema / Gris Perla / Capuchino)',
          text: 'Si buscas que el gimnasio sea parte organica del mobiliario del living, elige Blanco Nieve o Crema Waffle en plataformas con base Capuchino o Gris Grafito que disimulan el uso diario.'
        },
        {
          heading: 'Paleta Tricolor Vibrante',
          text: 'Nuestro sello artesanal en PetBed permite combinar tres telas distintas sin recargo extra: base oscura para la cueva, plataformas pastel y tunel o pompon en tono contraste.'
        }
      ],
      recommendedBuild: {
        modelId: 'compacto-tunel',
        presetIdx: 0,
        tonesCount: 3,
        tones: ['fucsia', 'menta', 'vino']
      }
    },
    {
      id: 'waffle-vs-antifluido',
      category: 'Materiales & Tonos',
      title: 'Piel de Conejo Waffle vs Terciopelo Antifluido: comparativa honesta de taller',
      excerpt: 'Comparamos suavidad termica, facilidad para retirar pelos, impermeabilidad y resistencia real frente a unas activas.',
      readTime: '5 min lectura',
      date: 'Nov 2026',
      coverPhoto: 'assets/photos/pb_140.jpg',
      galleryPhotos: ['assets/photos/pb_140.jpg', 'assets/photos/pb_110.jpg', 'assets/photos/pb_255.jpg'],
      highlights: [
        'Waffle Termico: textura acanalada ultra acogedora favorita para dormir largas siestas.',
        'Terciopelo Antifluido Pro: repelen derrames accidentales y sueltan pelos con un pano humedo.',
        'La cabuya natural de 6–8 mm protege las costuras tapizadas redirigiendo el rascado.'
      ],
      sections: [
        {
          heading: '¿Cuando elegir Waffle o Peluche Termico?',
          text: 'Es ideal para gatos friolentos o espacios con aire acondicionado. Su textura suave invita a amasar y descansar dentro de la cueva silueta gato y en la cupula superior.'
        },
        {
          heading: '¿Cuando vale la pena el Terciopelo Antifluido (+12%)?',
          text: 'Para camas sofa de perros medianos, balcones cubiertos o hogares con mascotas que entran del parque con patas humedas: evita filtraciones hacia la espuma ortopedica.'
        }
      ],
      recommendedBuild: {
        modelId: 'torre-cupula',
        presetIdx: 0,
        tonesCount: 3,
        tones: ['crema', 'capuchino', 'cafe']
      }
    },
    {
      id: 'como-medir-tu-rincon',
      category: 'Guias de Compra',
      title: 'Como medir esquinas, pasillos y ventanas antes de pedir a medida',
      excerpt: 'Con solo un metro y 2 minutos evitas golpes de puertas, bloqueos de cortinas y aprovechas al maximo la altura de tu apartamento.',
      readTime: '3 min lectura',
      date: 'Oct 2026',
      coverPhoto: 'assets/photos/pb_105.jpg',
      galleryPhotos: ['assets/photos/pb_105.jpg', 'assets/photos/pb_113.jpg', 'assets/photos/pb_001.jpg'],
      highlights: [
        'Deja 10 cm libres frente a batientes de puertas o cortinas blackout.',
        'Mide zocalos (guardaescobas) para que la base asiente plana contra la pared.',
        'Para hamacas de ventana, verifica ancho de vidrio util mayor a 52 cm.'
      ],
      sections: [
        {
          heading: 'Tres medidas clave: Alto, Ancho y Fondo',
          text: 'Con estas tres cifras en centimetros calculamos la estabilidad del centro de gravedad. Si tu espacio es angosto (por ejemplo 45 cm de fondo en pasillo), compensamos la estabilidad ensanchando lateralmente la base.'
        },
        {
          heading: 'Envia una foto de tu rincon por Solicitudes',
          text: 'Puedes tomar una foto frontal con tu celular y adjuntarla en la vista de Solicitudes indicando el tono de tus cortinas o sofa para recomendarte la paleta exacta.'
        }
      ],
      recommendedBuild: {
        modelId: 'hamaca-ventana',
        presetIdx: 0,
        tonesCount: 2,
        tones: ['rojo', 'blanco', 'negro']
      }
    },
    {
      id: 'camas-ortopedicas-escaleras',
      category: 'Cuidado & Salud',
      title: 'Camas capitoneadas y escaleras acolchadas para cuidar articulaciones',
      excerpt: 'Subir y bajar de camas altas o sofas genera microimpactos diarios. Descubre como una rampa o escalera de alta densidad prolonga su bienestar.',
      readTime: '4 min lectura',
      date: 'Oct 2026',
      coverPhoto: 'assets/photos/pb_255.jpg',
      galleryPhotos: ['assets/photos/pb_255.jpg', 'assets/photos/pb_235.jpg', 'assets/photos/pb_233.jpg'],
      highlights: [
        'Espuma firme de alta densidad que no se hunde ni deforma con el peso.',
        'Altura modular de 2, 3 o 4 peldanos alineada a la altura exacta de tu cama.',
        'Espaldar capitoneado con botones seguros y placa acrilica personalizada.'
      ],
      sections: [
        {
          heading: 'Prevencion desde cachorros y adultos',
          text: 'Razas pequenas (Pomerania, Teckel, Shih Tzu, Bulldogs) y gatos senior agradecen enormemente peldanos antideslizantes con huella ancha para subir sin forzar rodillas ni zona lumbar.'
        }
      ],
      recommendedBuild: {
        modelId: 'escalera-pana',
        presetIdx: 0,
        tonesCount: 2,
        tones: ['azul_marino', 'azul_rey', 'negro']
      }
    },
    {
      id: 'mantenimiento-cabuya-fundas',
      category: 'Taller Real',
      title: 'Limpieza facil: manten la cabuya natural y el tapizado como recien salidos del taller',
      excerpt: 'Trucos rapidos sin quimicos agresivos para retirar pelos en segundos, higienizar cuevas y renovar los postes con los anos.',
      readTime: '3 min lectura',
      date: 'Oct 2026',
      coverPhoto: 'assets/photos/pb_199.jpg',
      galleryPhotos: ['assets/photos/pb_199.jpg', 'assets/photos/pb_002.jpg', 'assets/photos/pb_148.jpg'],
      highlights: [
        'Usa guante de silicona o cepillo de goma humedo semanalmente sobre el Waffle.',
        'Aspiradora de boquilla angosta en uniones de tuneles y cuevas.',
        'Pide recambio de cabuya por modulo sin tener que desechar todo el gimnasio.'
      ],
      sections: [
        {
          heading: 'Desinfeccion segura para mascotas',
          text: 'Evita cloro puro sobre telas tinturadas. Mezcla agua tibia con jabon neutro o spray enzimatico apto para mascotas y seca a la sombra; las fundas de hamaca ventana pueden lavarse en ciclo delicado.'
        }
      ],
      recommendedBuild: {
        modelId: 'cama-sofa',
        presetIdx: 1,
        tonesCount: 2,
        tones: ['esmeralda', 'negro', 'crema']
      }
    }
  ];

  const SAMPLE_ORDERS = [
    {
      id: 'PB-ORD-10482',
      type: 'Pedido 50%',
      client: 'Camila Rojas',
      city: 'Medellin',
      modelName: 'Megatorre Mansion · Azul Rey / Fucsia / Negro',
      totalText: '$540.000 COP (50%: $270.000)',
      stepIndex: 3,
      eta: 'Entrega estimada en 2 dias habiles',
      updated: 'Hoy · Fotos de tapizado enviadas por WhatsApp'
    },
    {
      id: 'PB-SOL-2091',
      type: 'Solicitud A Medida',
      client: 'Andres Mejía',
      city: 'Bogota',
      modelName: 'Esquinero Piso-Techo 2.15m · Crema Waffle / Capuchino',
      totalText: 'Cotizacion personalizada lista',
      stepIndex: 1,
      eta: 'Esperando confirmacion de medidas y 50%',
      updated: 'Ayer · Plano preliminar enviado'
    }
  ];

  return {
    BRAND,
    PALETTE,
    PALETTE_MAP,
    TEXTILES,
    EXTRAS,
    SIZES,
    MODELS,
    REAL_GALLERY,
    PET_PROFILES,
    SHIPPING_ZONES,
    FAQS,
    BLOG_POSTS,
    SAMPLE_ORDERS
  };
})();


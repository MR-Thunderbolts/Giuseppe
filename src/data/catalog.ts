import type {
  GlossaryItem,
  HowGiuseppeStep,
  IngredientKey,
  IngredientMeta,
  LabPairing,
  ProductDef,
  ProductKey,
} from '../types/giuseppe';

export const ROMAN_NUMS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'] as const;

export const DIDACTIC_NOTE =
  '*Estimaciones referenciales frente al alimento de origen animal. Fórmulas simplificadas con fines educativos.';

export const CUTOUT_META: Record<IngredientKey, IngredientMeta> = {
  pina: {
    name: 'Piña',
    sub: 'Aroma frutal',
    latin: 'Ananas comosus',
    category: 'aroma',
    why: 'Aporta ésteres y compuestos volátiles frutales que, equilibrados con notas herbales, evocan matices lácteos.',
  },
  repollo: {
    name: 'Repollo',
    sub: 'Aroma herbal',
    latin: 'Brassica oleracea',
    category: 'aroma',
    why: 'Sus compuestos azufrados suaves redondean las notas frutales para aproximarse al perfil aromático de la leche.',
  },
  almendra: {
    name: 'Almendra',
    sub: 'Fruto seco clásico',
    latin: 'Prunus dulcis',
    category: 'distractor',
    why: 'Es el sustituto vegetal tradicional de la leche, pero NotMilk optó por combinaciones menos evidentes para replicar sabor lácteo.',
  },
  arveja: {
    name: 'Arveja',
    sub: 'Proteína vegetal',
    latin: 'Pisum sativum',
    category: 'proteina',
    why: 'Su proteína aporta cuerpo, opacidad y capacidad de estructurar redes tanto en emulsiones líquidas como en textura cárnica.',
  },
  girasol: {
    name: 'Girasol',
    sub: 'Grasa vegetal',
    latin: 'Helianthus annuus',
    category: 'grasa',
    why: 'Provee lípidos neutros en gotículas finas que entregan cremosidad y sensación en boca similar a la grasa animal.',
  },
  cacao: {
    name: 'Cacao',
    sub: 'Pigmento y tueste',
    latin: 'Theobroma cacao',
    category: 'pigmento',
    why: 'Brinda tonos tostados profundos y notas amargas calibradas para emular el dorado de una hamburguesa a la parrilla.',
  },
  durazno: {
    name: 'Durazno',
    sub: 'Ésteres aromáticos',
    latin: 'Prunus persica',
    category: 'aroma',
    why: 'Contiene ésteres cálidos que, en dosis sutiles junto a notas dulces de cereal, ayudan a recrear el aroma de ave cocida.',
  },
  garbanzo: {
    name: 'Garbanzo',
    sub: 'Aquafaba y proteína',
    latin: 'Cicer arietinum',
    category: 'emulsionante',
    why: 'Sus proteínas y saponinas actúan como agente emulsionante capaz de unir agua y aceite de forma similar al huevo.',
  },
  limon: {
    name: 'Limón',
    sub: 'Acidez cítrica',
    latin: 'Citrus limon',
    category: 'acidez',
    why: 'Regula el pH, aporta frescura brillante y favorece la estabilidad microbiológica y de textura de la emulsión.',
  },
  mostaza: {
    name: 'Mostaza',
    sub: 'Semilla emulsionante',
    latin: 'Sinapis alba',
    category: 'emulsionante',
    why: 'Su mucílago y sabor característico ayudan a estabilizar la fase grasa e hídrica con el perfil clásico de mayonesa.',
  },
  bambu: {
    name: 'Bambú',
    sub: 'Fibra estructural',
    latin: 'Bambusa vulgaris',
    category: 'fibra',
    why: 'Sus fibras insolubles retienen humedad al cocinarse y aportan la mordida fibrosa que imita tejidos animales.',
  },
  espinaca: {
    name: 'Espinaca',
    sub: 'Pigmento botánico',
    latin: 'Spinacia oleracea',
    category: 'pigmento',
    why: 'Aporta pigmentos clorofílicos que contrarrestan matices rojizos y estabilizan el tono café al cocinar la mezcla.',
  },
  choclo: {
    name: 'Choclo',
    sub: 'Perfil dulce',
    latin: 'Zea mays',
    category: 'aroma',
    why: 'Su dulzor suave y notas tostadas complementan los ésteres frutales para construir un perfil aromático cercano al pollo.',
  },
};

export const PRODUCTS: Record<ProductKey, ProductDef> = {
  notmilk: {
    key: 'notmilk',
    num: 'I',
    icon: 'ico-milk',
    sku: 'NotMilk',
    word: 'MILK',
    animal: 'Vaca',
    accent: '#00BFA6',
    accent2: '#38BDF8',
    latin: 'Ananas comosus + Brassica oleracea',
    formula: 'Piña + Repollo + Arveja + Girasol',
    target: 'Leche vegetal sin vaca',
    hook: 'Giuseppe identificó que extractos de piña y repollo combinados evocan notas aromáticas lácteas, mientras arveja y girasol construyen la emulsión cremosa de NotMilk.',
    stats: [
      { ico: 'ico-dewdrop', val: '-92%', lbl: 'Agua est.*' },
      { ico: 'ico-zephyr', val: '-74%', lbl: 'CO₂ est.*' },
    ],
    herbImgs: ['pina', 'repollo'],
    pairs: {
      aroma: {
        a: 'pina',
        b: 'repollo',
        axisLabel: 'Notas lácteas',
        resLabel: 'Aroma lácteo',
        title: 'Piña × Repollo',
        hintConcept: '«Para el aroma lácteo, cruza dos perfiles olfativos inesperados: una fruta tropical y una crucífera.»',
        quote: '«¿Piña y repollo para evocar el aroma de la leche? Sinergia sellada.»',
        sub: 'Sus compuestos aromáticos en conjunto se acercan al perfil sensorial lácteo.',
      },
      cuerpo: {
        a: 'arveja',
        b: 'girasol',
        axisLabel: 'Cuerpo cremoso',
        resLabel: 'Emulsión',
        title: 'Arveja × Girasol',
        hintConcept: '«Para el cuerpo cremoso, combina una proteína de leguminosa con una fuente de lípidos vegetales.»',
        quote: '«Proteína de arveja + aceite de girasol: emulsión estable y cremosa.»',
        sub: 'Aporta la opacidad, cuerpo y textura sedosa en boca.',
      },
    },
    nodes: [
      { id: 'arveja', fig: 'Fig. I', pair: 'cuerpo', role: 'partner', homeAng: -146, slotAng: -130 },
      { id: 'girasol', fig: 'Fig. II', pair: 'cuerpo', role: 'partner', homeAng: -34, slotAng: -50 },
      { id: 'pina', fig: 'Fig. III', pair: 'aroma', role: 'partner', homeAng: 146, slotAng: 130 },
      { id: 'repollo', fig: 'Fig. IV', pair: 'aroma', role: 'partner', homeAng: 34, slotAng: 50 },
      { id: 'almendra', fig: 'Fig. V', pair: 'distractor', role: 'distractor', homeAng: 90, slotAng: 90 },
    ],
    distractorQuote:
      '«¿Almendra para imitar leche? Clásico humano. Giuseppe busca sinergias menos evidentes.»',
  },

  notmayo: {
    key: 'notmayo',
    num: 'II',
    icon: 'ico-mayo',
    sku: 'NotMayo',
    word: 'MAYO',
    animal: 'Huevo',
    accent: '#E03482',
    accent2: '#F6D55C',
    latin: 'Cicer arietinum + Sinapis alba',
    formula: 'Garbanzo + Girasol + Limón + Mostaza',
    target: 'Mayonesa cremosa sin huevo',
    hook: 'Para reemplazar la función de la yema del huevo sin perder estabilidad ni brillo, NotCo combina garbanzo con aceite de girasol, limón y semilla de mostaza.',
    stats: [
      { ico: 'ico-laurel', val: '100%', lbl: 'Origen vegetal*' },
      { ico: 'ico-zephyr', val: '-77%', lbl: 'CO₂ est.*' },
    ],
    herbImgs: ['garbanzo', 'mostaza'],
    pairs: {
      emulsion: {
        a: 'garbanzo',
        b: 'girasol',
        axisLabel: 'Emulsión base',
        resLabel: 'Aquafaba',
        title: 'Garbanzo × Girasol',
        hintConcept: '«Para crear la emulsión base, une el emulsionante del garbanzo con el aceite neutro de una flor.»',
        quote: '«El garbanzo dispersa el aceite de girasol de forma similar a la yema de huevo.»',
        sub: 'Crea una emulsión densa y estable 100% de origen vegetal.',
      },
      acidez: {
        a: 'limon',
        b: 'mostaza',
        axisLabel: 'Acidez y brillo',
        resLabel: 'Estabilidad',
        title: 'Limón × Mostaza',
        hintConcept: '«Para equilibrar acidez y firmeza, junta el cítrico con la semilla emulsionante.»',
        quote: '«Acidez cítrica y semilla de mostaza: brillo, carácter y emulsión firme.»',
        sub: 'Sella el balance ácido y la textura característica de NotMayo.',
      },
    },
    nodes: [
      { id: 'garbanzo', fig: 'Fig. I', pair: 'emulsion', role: 'partner', homeAng: -148, slotAng: -132 },
      { id: 'girasol', fig: 'Fig. II', pair: 'emulsion', role: 'partner', homeAng: -32, slotAng: -48 },
      { id: 'limon', fig: 'Fig. III', pair: 'acidez', role: 'partner', homeAng: 146, slotAng: 128 },
      { id: 'mostaza', fig: 'Fig. IV', pair: 'acidez', role: 'partner', homeAng: 34, slotAng: 52 },
      { id: 'cacao', fig: 'Fig. V', pair: 'distractor', role: 'distractor', homeAng: 90, slotAng: 90 },
    ],
    distractorQuote:
      '«¿Cacao en la mayonesa? Ese ingrediente pertenece al tueste de NotBurger.»',
  },

  notburger: {
    key: 'notburger',
    num: 'III',
    icon: 'ico-burger',
    sku: 'NotBurger',
    word: 'BURGER',
    animal: 'Carne',
    accent: '#FFD600',
    accent2: '#E53935',
    latin: 'Theobroma cacao + Spinacia oleracea',
    formula: 'Cacao + Espinaca + Arveja + Bambú',
    target: 'Burger jugosa sin vaca',
    hook: 'Una combinación calibrada de cacao y espinaca emula el tono tostado al cocinar, mientras la proteína de arveja y la fibra de bambú replican la mordida jugosa.',
    stats: [
      { ico: 'ico-dewdrop', val: '-87%', lbl: 'Agua est.*' },
      { ico: 'ico-laurel', val: '0%', lbl: 'Carne animal*' },
    ],
    herbImgs: ['cacao', 'espinaca'],
    pairs: {
      parrilla: {
        a: 'cacao',
        b: 'espinaca',
        axisLabel: 'Tono de parrilla',
        resLabel: 'Color y tueste',
        title: 'Cacao × Espinaca',
        hintConcept: '«Para el tono de parrilla al sellar, combina los dos pigmentos botánicos de la mesa.»',
        quote: '«¿Cacao y espinaca en una burger? Juntos equilibran el color tostado.»',
        sub: 'Aportan respuesta cromática natural al calor sin colorantes sintéticos.',
      },
      jugosidad: {
        a: 'arveja',
        b: 'bambu',
        axisLabel: 'Mordida fibrosa',
        resLabel: 'Fibra',
        title: 'Arveja × Bambú',
        hintConcept: '«Para la mordida fibrosa, cruza la proteína de arveja con una fibra vegetal.»',
        quote: '«Proteína de arveja y fibra de bambú: estructura firme y mordida jugosa.»',
        sub: 'Retiene humedad durante la cocción y emula textura muscular.',
      },
    },
    nodes: [
      { id: 'cacao', fig: 'Fig. I', pair: 'parrilla', role: 'partner', homeAng: -148, slotAng: -130 },
      { id: 'espinaca', fig: 'Fig. II', pair: 'parrilla', role: 'partner', homeAng: -32, slotAng: -50 },
      { id: 'arveja', fig: 'Fig. III', pair: 'jugosidad', role: 'partner', homeAng: 148, slotAng: 130 },
      { id: 'bambu', fig: 'Fig. IV', pair: 'jugosidad', role: 'partner', homeAng: 32, slotAng: 50 },
      { id: 'durazno', fig: 'Fig. V', pair: 'distractor', role: 'distractor', homeAng: 90, slotAng: 90 },
    ],
    distractorQuote:
      '«El durazno se reserva para matices aromáticos de ave en NotChicken, no para carne a la parrilla.»',
  },

  notchicken: {
    key: 'notchicken',
    num: 'IV',
    icon: 'ico-chicken',
    sku: 'NotChicken',
    word: 'CHICKEN',
    animal: 'Pollo',
    accent: '#1A6BFF',
    accent2: '#FF9500',
    latin: 'Prunus persica + Zea mays',
    formula: 'Durazno + Choclo + Garbanzo + Bambú',
    target: 'Pollo crujiente 100% vegetal',
    hook: 'Giuseppe detectó que los ésteres del durazno junto al dulzor del choclo sugieren notas suaves de ave cocida sobre una matriz fibrosa de garbanzo y bambú.',
    stats: [
      { ico: 'ico-dewdrop', val: '-86%', lbl: 'Agua est.*' },
      { ico: 'ico-laurel', val: '0%', lbl: 'Pollo animal*' },
    ],
    herbImgs: ['durazno', 'choclo'],
    pairs: {
      ave: {
        a: 'durazno',
        b: 'choclo',
        axisLabel: 'Aroma cálido',
        resLabel: 'Perfil ave',
        title: 'Durazno × Choclo',
        hintConcept: '«Para el aroma cálido, junta los dos ingredientes enfocados en notas aromáticas y dulzor.»',
        quote: '«¿Perfil de ave usando durazno y choclo? Vínculo confirmado.»',
        sub: 'Sus compuestos volátiles aportan calidez aromática sin sabor frutal dominante.',
      },
      textura: {
        a: 'garbanzo',
        b: 'bambu',
        axisLabel: 'Fibra tierna',
        resLabel: 'Fibra tierna',
        title: 'Garbanzo × Bambú',
        hintConcept: '«Para la textura fibrosa y jugosa, cruza la leguminosa con la fibra de bambú.»',
        quote: '«Garbanzo y fibra de bambú: desmenuzado tierno y suculento.»',
        sub: 'Reproduce la elasticidad y mordida laminar característica del pollo.',
      },
    },
    nodes: [
      { id: 'durazno', fig: 'Fig. I', pair: 'ave', role: 'partner', homeAng: -148, slotAng: -130 },
      { id: 'choclo', fig: 'Fig. II', pair: 'ave', role: 'partner', homeAng: -32, slotAng: -50 },
      { id: 'garbanzo', fig: 'Fig. III', pair: 'textura', role: 'partner', homeAng: 148, slotAng: 130 },
      { id: 'bambu', fig: 'Fig. IV', pair: 'textura', role: 'partner', homeAng: 32, slotAng: 50 },
      { id: 'cacao', fig: 'Fig. V', pair: 'distractor', role: 'distractor', homeAng: 90, slotAng: 90 },
    ],
    distractorQuote:
      '«El cacao oscurecería la fórmula blanca: ese ingrediente pertenece a NotBurger.»',
  },
};

export const PRODUCT_ORDER: ProductKey[] = [
  'notmilk',
  'notmayo',
  'notburger',
  'notchicken',
];

export const LAB_INGREDIENT_KEYS: IngredientKey[] = [
  'pina',
  'repollo',
  'garbanzo',
  'girasol',
  'cacao',
  'espinaca',
  'durazno',
  'choclo',
];

export const LAB_ANGLES = [-162, -112, -68, -18, 18, 68, 112, 162];

export const LAB_PAIRINGS: LabPairing[] = [
  {
    key: 'lab_lactonas',
    a: 'pina',
    b: 'repollo',
    axisLabel: 'Aroma lácteo',
    resLabel: 'Notas lácteas',
    title: 'Piña × Repollo',
    quote: '«Sinergia NotMilk: notas lácteas desde dos plantas inesperadas.»',
    sub: 'Aroma lácteo construido a partir de fruta tropical y crucífera.',
  },
  {
    key: 'lab_aquafaba',
    a: 'garbanzo',
    b: 'girasol',
    axisLabel: 'Emulsión',
    resLabel: 'Aquafaba',
    title: 'Garbanzo × Girasol',
    quote: '«Sinergia NotMayo: emulsión estable sin huevo.»',
    sub: 'El garbanzo liga el aceite de girasol con suavidad cremosa.',
  },
  {
    key: 'lab_dorado',
    a: 'cacao',
    b: 'espinaca',
    axisLabel: 'Tueste visual',
    resLabel: 'Color y tueste',
    title: 'Cacao × Espinaca',
    quote: '«Sinergia NotBurger: tono tostado y matiz de parrilla.»',
    sub: 'Equilibrio cromático calibrado para dorar al cocinar.',
  },
  {
    key: 'lab_ave',
    a: 'durazno',
    b: 'choclo',
    axisLabel: 'Perfil ave',
    resLabel: 'Perfil ave',
    title: 'Durazno × Choclo',
    quote: '«Sinergia NotChicken: perfil aromático suave de ave.»',
    sub: 'Ésteres frutales y dulzor suave que sugieren pollo cocido.',
  },
];

export const HOW_GIUSEPPE_STEPS: HowGiuseppeStep[] = [
  {
    num: 'I',
    title: 'Mapa molecular objetivo',
    desc: 'Antes de buscar plantas, Giuseppe analiza el alimento animal por moléculas: qué compuestos generan su aroma, su brillo, su emulsión y su mordida.',
  },
  {
    num: 'II',
    title: 'Cruce del reino vegetal',
    desc: 'Compara miles de perfiles químicos de frutas, legumbres, semillas y verduras para proponer combinaciones inéditas capaces de imitar cada función.',
  },
  {
    num: 'III',
    title: 'Validación con chefs humanos',
    desc: 'Cada propuesta del algoritmo pasa a cocina experimental: cocineros y científicos prueban sabor y textura real y retroalimentan el modelo.',
  },
];

export const GLOSSARY_ITEMS: GlossaryItem[] = [
  {
    term: 'Emulsión',
    def: 'Mezcla estable entre agua y grasa que normalmente no se unirían. En NotMayo y NotMilk reemplaza la cremosidad de grasas animales.',
  },
  {
    term: 'Aquafaba',
    def: 'Fracción proteica del agua de cocción del garbanzo. Sus moléculas rodean las gotitas de aceite igual que las proteínas del huevo.',
  },
  {
    term: 'Ésteres volátiles',
    def: 'Moléculas aromáticas ligeras presentes en frutas y plantas. Combinadas con precisión crean aromas distintos a los de cada ingrediente por separado.',
  },
  {
    term: 'Fibra estructural',
    def: 'Fibras vegetales (como las del bambú) que retienen agua al calentarse y aportan resistencia fibrosa al masticar.',
  },
];

export function explainMismatch(
  aId: IngredientKey,
  bId: IngredientKey,
  isDistractor: boolean,
  prodKey: ProductKey
): { quote: string; sub: string } {
  const a = CUTOUT_META[aId];
  const b = CUTOUT_META[bId];

  if (isDistractor) {
    return {
      quote: PRODUCTS[prodKey].distractorQuote,
      sub: 'Tip: cada lámina trae 1 ingrediente distractor para desafiar tu intuición.',
    };
  }

  const pairCats = new Set([a.category, b.category]);

  if (a.category === 'aroma' && b.category === 'aroma') {
    return {
      quote: `«${a.name} y ${b.name} aportan aroma, pero pertenecen a perfiles sensoriales de recetas distintas.»`,
      sub: 'En Lab Libre busca qué par comparte aroma dentro de una misma lámina.',
    };
  }
  if (pairCats.has('aroma') && (pairCats.has('proteina') || pairCats.has('grasa') || pairCats.has('emulsionante'))) {
    return {
      quote: `«${a.name} (${a.sub.toLowerCase()}) y ${b.name} (${b.sub.toLowerCase()}) trabajan en ejes distintos de la fórmula.»`,
      sub: 'Giuseppe separa el eje aromático del eje de cuerpo o emulsión antes de integrarlos.',
    };
  }
  if (pairCats.has('pigmento') && (pairCats.has('aroma') || pairCats.has('fibra') || pairCats.has('acidez'))) {
    return {
      quote: `«${a.name} (${a.sub.toLowerCase()}) no equilibra el eje de ${b.name} (${b.sub.toLowerCase()}).»`,
      sub: 'Los pigmentos de tueste se combinan entre sí para modular color y dorado.',
    };
  }

  return {
    quote: `«${a.name} (${a.sub.toLowerCase()}) y ${b.name} (${b.sub.toLowerCase()}) no convergen en este eje molecular.»`,
    sub: 'Toca un ingrediente brevemente para leer su función antes de emparejar.',
  };
}

export const ASSET_KEYS = Object.keys(CUTOUT_META) as IngredientKey[];

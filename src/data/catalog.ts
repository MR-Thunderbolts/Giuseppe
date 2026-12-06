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
  '*Valores referenciales frente al alimento animal. Fórmulas simplificadas con fines educativos.';

export const CUTOUT_META: Record<IngredientKey, IngredientMeta> = {
  pina: {
    name: 'Piña',
    sub: 'Aroma frutal',
    latin: 'Ananas comosus',
    molecule: 'Ésteres volátiles',
    category: 'aroma',
    why: 'Sus ésteres frutales, equilibrados con notas herbales, evocan el aroma de la leche.',
  },
  repollo: {
    name: 'Repollo',
    sub: 'Aroma herbal',
    latin: 'Brassica oleracea',
    molecule: 'Azufres suaves',
    category: 'aroma',
    why: 'Redondea las notas dulces frutales para completar el perfil aromático lácteo.',
  },
  almendra: {
    name: 'Almendra',
    sub: 'Fruto seco clásico',
    latin: 'Prunus dulcis',
    molecule: 'Nota de fruto seco',
    category: 'distractor',
    why: 'Alternativa tradicional, pero su sabor a fruto seco se aleja de la leche vacuna.',
  },
  arveja: {
    name: 'Arveja',
    sub: 'Proteína vegetal',
    latin: 'Pisum sativum',
    molecule: 'Proteína globular',
    category: 'proteina',
    why: 'Estructura redes proteicas que dan cuerpo cremoso o mordida firme.',
  },
  girasol: {
    name: 'Girasol',
    sub: 'Grasa vegetal',
    latin: 'Helianthus annuus',
    molecule: 'Lípidos neutros',
    category: 'grasa',
    why: 'Microgotas de grasa vegetal que aportan suavidad, opacidad y brillo en boca.',
  },
  cacao: {
    name: 'Cacao',
    sub: 'Pigmento y tueste',
    latin: 'Theobroma cacao',
    molecule: 'Polifenoles de tueste',
    category: 'pigmento',
    why: 'Aporta tonos dorados profundos y notas tostadas al sellar en parrilla.',
  },
  durazno: {
    name: 'Durazno',
    sub: 'Ésteres aromáticos',
    latin: 'Prunus persica',
    molecule: 'Lactonas cálidas',
    category: 'aroma',
    why: 'Sus lactonas aromáticas sutiles sugieren el perfume cálido del ave cocida.',
  },
  garbanzo: {
    name: 'Garbanzo',
    sub: 'Aquafaba y proteína',
    latin: 'Cicer arietinum',
    molecule: 'Aquafaba · Saponinas',
    category: 'emulsionante',
    why: 'Sus proteínas rodean gotas de grasa y emulsionan sin usar yema de huevo.',
  },
  limon: {
    name: 'Limón',
    sub: 'Acidez cítrica',
    latin: 'Citrus limon',
    molecule: 'Ácido cítrico (pH)',
    category: 'acidez',
    why: 'Ajusta el pH, realza el brillo y estabiliza la emulsión cremosa.',
  },
  mostaza: {
    name: 'Mostaza',
    sub: 'Semilla emulsionante',
    latin: 'Sinapis alba',
    molecule: 'Mucílago natural',
    category: 'emulsionante',
    why: 'Su cubierta vegetal espesa la fase acuosa y fija el carácter clásico.',
  },
  bambu: {
    name: 'Bambú',
    sub: 'Fibra estructural',
    latin: 'Bambusa vulgaris',
    molecule: 'Celulosa fibrosa',
    category: 'fibra',
    why: 'Retiene jugos al calentarse y recrea la resistencia fibrosa al masticar.',
  },
  espinaca: {
    name: 'Espinaca',
    sub: 'Pigmento botánico',
    latin: 'Spinacia oleracea',
    molecule: 'Clorofila térmica',
    category: 'pigmento',
    why: 'Equilibra el tono rojizo y logra un dorado natural al cocinar.',
  },
  choclo: {
    name: 'Choclo',
    sub: 'Perfil dulce',
    latin: 'Zea mays',
    molecule: 'Almidón y dulzor',
    category: 'aroma',
    why: 'Su dulzor suave redondea las lactonas frutales del perfil de ave.',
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
    hook: 'Piña + repollo recrean el aroma lácteo; arveja + girasol dan emulsión cremosa.',
    sensoryProfile: [
      { label: 'Aroma lácteo', pct: 99 },
      { label: 'Cremosidad', pct: 100 },
      { label: 'Opacidad blanca', pct: 99 },
    ],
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
        moleculeBridge: 'Ésteres frutales + azufres suaves',
        hintConcept: '«Cruza dos aromas inesperados: fruta tropical con una crucífera.»',
        quote: '«Piña y repollo evocan juntas el perfil aromático de la leche.»',
        sub: 'Sus compuestos volátiles convergen en notas lácteas limpias.',
      },
      cuerpo: {
        a: 'arveja',
        b: 'girasol',
        axisLabel: 'Cuerpo cremoso',
        resLabel: 'Emulsión',
        title: 'Arveja × Girasol',
        moleculeBridge: 'Proteína globular + lípidos neutros',
        hintConcept: '«Une proteína de leguminosa con grasa vegetal para dar cuerpo.»',
        quote: '«Proteína de arveja + girasol: emulsión estable y sedosa.»',
        sub: 'Reproduce la opacidad y sensación grasa en boca.',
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
      '«¿Almendra? Opción evidente; Giuseppe busca combinaciones menos obvias.»',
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
    hook: 'Aquafaba de garbanzo sustituye la yema junto a girasol, limón y mostaza.',
    sensoryProfile: [
      { label: 'Emulsión densa', pct: 100 },
      { label: 'Acidez equilibrada', pct: 99 },
      { label: 'Brillo y untuosidad', pct: 99 },
    ],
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
        moleculeBridge: 'Aquafaba (saponinas) + lípidos',
        hintConcept: '«Une el emulsionante del garbanzo con aceite neutro vegetal.»',
        quote: '«El garbanzo dispersa el girasol igual que la yema de huevo.»',
        sub: 'Sella gotas grasas en una crema densa y estable.',
      },
      acidez: {
        a: 'limon',
        b: 'mostaza',
        axisLabel: 'Acidez y brillo',
        resLabel: 'Estabilidad',
        title: 'Limón × Mostaza',
        moleculeBridge: 'Ácido cítrico (pH) + mucílago',
        hintConcept: '«Combina el cítrico que ajusta el pH con la semilla emulsionante.»',
        quote: '«Acidez cítrica y mostaza: brillo, carácter y emulsión firme.»',
        sub: 'Equilibra el pH y la textura clásica en boca.',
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
      '«¿Cacao en mayonesa? Pertenece al tueste térmico de NotBurger.»',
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
    hook: 'Cacao + espinaca emulan el dorado al calor sobre arveja y fibra de bambú.',
    sensoryProfile: [
      { label: 'Mordida fibrosa', pct: 99 },
      { label: 'Tono de parrilla', pct: 98 },
      { label: 'Jugosidad térmica', pct: 100 },
    ],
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
        moleculeBridge: 'Polifenoles de tueste + clorofila',
        hintConcept: '«Junta los dos pigmentos botánicos que doran al calor.»',
        quote: '«Cacao y espinaca calibran el color tostado natural al cocinar.»',
        sub: 'Respuesta cromática al calor sin colorantes sintéticos.',
      },
      jugosidad: {
        a: 'arveja',
        b: 'bambu',
        axisLabel: 'Mordida fibrosa',
        resLabel: 'Fibra',
        title: 'Arveja × Bambú',
        moleculeBridge: 'Proteína firme + celulosa fibrosa',
        hintConcept: '«Cruza proteína de arveja con fibra estructural de bambú.»',
        quote: '«Arveja y bambú: red proteica firme y mordida jugosa.»',
        sub: 'Retiene jugos al sellar e imita fibras cárnicas.',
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
      '«El durazno aporta notas suaves de ave en NotChicken, no de parrilla.»',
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
    hook: 'Durazno + choclo sugieren aroma de ave sobre matriz fibrosa de garbanzo y bambú.',
    sensoryProfile: [
      { label: 'Aroma ave cocida', pct: 99 },
      { label: 'Fibra laminar', pct: 99 },
      { label: 'Suculencia tierna', pct: 100 },
    ],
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
        moleculeBridge: 'Lactonas cálidas + almidón dulce',
        hintConcept: '«Une la fruta aromática con el grano de perfil dulce.»',
        quote: '«Durazno y choclo recrean notas cálidas de ave cocida.»',
        sub: 'Volátiles sutiles sin dulzor frutal dominante.',
      },
      textura: {
        a: 'garbanzo',
        b: 'bambu',
        axisLabel: 'Fibra tierna',
        resLabel: 'Fibra tierna',
        title: 'Garbanzo × Bambú',
        moleculeBridge: 'Proteína cohesiva + celulosa',
        hintConcept: '«Cruza leguminosa proteica con fibra vegetal estructural.»',
        quote: '«Garbanzo y bambú: desmenuzado tierno y elástico.»',
        sub: 'Reproduce la mordida laminar característica del pollo.',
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
      '«El cacao oscurecería esta fórmula blanca: pertenece a NotBurger.»',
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
    moleculeBridge: 'Ésteres + azufres suaves',
    skuOrigin: 'NotMilk',
    quote: '«Sinergia NotMilk: aroma lácteo desde dos plantas inesperadas.»',
    sub: 'Fruta tropical y crucífera convergen en notas lácteas.',
  },
  {
    key: 'lab_aquafaba',
    a: 'garbanzo',
    b: 'girasol',
    axisLabel: 'Emulsión',
    resLabel: 'Aquafaba',
    title: 'Garbanzo × Girasol',
    moleculeBridge: 'Aquafaba + lípidos neutros',
    skuOrigin: 'NotMayo',
    quote: '«Sinergia NotMayo: emulsión cremosa estable sin huevo.»',
    sub: 'Saponinas de garbanzo rodean microgotas de aceite.',
  },
  {
    key: 'lab_dorado',
    a: 'cacao',
    b: 'espinaca',
    axisLabel: 'Tueste visual',
    resLabel: 'Color y tueste',
    title: 'Cacao × Espinaca',
    moleculeBridge: 'Polifenoles + clorofila',
    skuOrigin: 'NotBurger',
    quote: '«Sinergia NotBurger: tono tostado y matiz de parrilla.»',
    sub: 'Balance de pigmentos vegetales al sellar con calor.',
  },
  {
    key: 'lab_ave',
    a: 'durazno',
    b: 'choclo',
    axisLabel: 'Perfil ave',
    resLabel: 'Perfil ave',
    title: 'Durazno × Choclo',
    moleculeBridge: 'Lactonas + almidón dulce',
    skuOrigin: 'NotChicken',
    quote: '«Sinergia NotChicken: perfil aromático suave de ave.»',
    sub: 'Ésteres y dulzor suave evocan ave cocida.',
  },
];

export const HOW_GIUSEPPE_STEPS: HowGiuseppeStep[] = [
  {
    num: 'I',
    badge: 'Análisis',
    icon: 'ico-oculus',
    title: 'Escaneo molecular',
    desc: 'Descompone leche, huevo o carne en moléculas de aroma, textura y color.',
  },
  {
    num: 'II',
    badge: 'Algoritmo',
    icon: 'ico-alembic',
    title: 'Cruce botánico',
    desc: 'Cruza miles de plantas para hallar parejas inesperadas con esa misma firma.',
  },
  {
    num: 'III',
    badge: 'Cocina',
    icon: 'ico-quill',
    title: 'Prueba sensorial',
    desc: 'Chefs y científicos degustan cada fórmula y entrenan la IA.',
  },
];

export const GLOSSARY_ITEMS: GlossaryItem[] = [
  {
    term: 'Emulsión',
    formula: 'Agua + Lípidos + Proteína',
    examples: ['arveja', 'girasol'],
    def: 'Unión estable de agua y grasa que recrea cremosidad animal sin cortarse.',
  },
  {
    term: 'Aquafaba',
    formula: 'Proteína de garbanzo ≈ Yema',
    examples: ['garbanzo', 'mostaza'],
    def: 'Fracción soluble del garbanzo que envuelve gotas grasas igual que el huevo.',
  },
  {
    term: 'Ésteres y lactonas',
    formula: 'Fruta + Vegetal = Nuevo aroma',
    examples: ['pina', 'durazno'],
    def: 'Moléculas volátiles que combinadas evocan leche o ave sin sabor frutal.',
  },
  {
    term: 'Matriz fibrosa y tueste',
    formula: 'Celulosa + Pigmentos térmicos',
    examples: ['bambu', 'cacao'],
    def: 'Fibras que retienen jugo y pigmentos vegetales que doran al calor.',
  },
];

export function explainMismatch(
  aId: IngredientKey,
  bId: IngredientKey,
  isDistractor: boolean,
  prodKey: ProductKey
): { quote: string; sub: string; pills: string[] } {
  const a = CUTOUT_META[aId];
  const b = CUTOUT_META[bId];
  const pills = [`${a.name}: ${a.molecule}`, `${b.name}: ${b.molecule}`];

  if (isDistractor) {
    return {
      quote: PRODUCTS[prodKey].distractorQuote,
      sub: 'Tip: cada lámina oculta 1 distractor para desafiar tu intuición.',
      pills,
    };
  }

  const pairCats = new Set([a.category, b.category]);

  if (a.category === 'aroma' && b.category === 'aroma') {
    return {
      quote: `«${a.name} y ${b.name} pertenecen a recetas aromáticas distintas.»`,
      sub: 'Busca parejas que construyan un mismo perfil sensorial.',
      pills,
    };
  }
  if (
    pairCats.has('aroma') &&
    (pairCats.has('proteina') || pairCats.has('grasa') || pairCats.has('emulsionante'))
  ) {
    return {
      quote: `«${a.name} y ${b.name} actúan en ejes distintos de la fórmula.»`,
      sub: 'Giuseppe separa aroma de cuerpo o emulsión antes de unirlos.',
      pills,
    };
  }
  if (
    pairCats.has('pigmento') &&
    (pairCats.has('aroma') || pairCats.has('fibra') || pairCats.has('acidez'))
  ) {
    return {
      quote: `«El pigmento de tueste requiere su par cromático equivalente.»`,
      sub: 'Une pigmentos botánicos entre sí para modular el dorado.',
      pills,
    };
  }

  return {
    quote: `«${a.name} y ${b.name} no convergen en el mismo eje molecular.»`,
    sub: 'Toca brevemente una planta para ver su molécula clave.',
    pills,
  };
}

export const ASSET_KEYS = Object.keys(CUTOUT_META) as IngredientKey[];

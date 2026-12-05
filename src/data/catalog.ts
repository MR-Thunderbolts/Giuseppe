import type {
  IngredientKey,
  IngredientMeta,
  LabPairing,
  ProductDef,
  ProductKey,
} from '../types/giuseppe';

export const CUTOUT_META: Record<IngredientKey, IngredientMeta> = {
  pina: { name: 'Piña', sub: 'conc. de jugo' },
  repollo: { name: 'Repollo', sub: 'conc. de jugo' },
  almendra: { name: 'Almendra', sub: 'fruto clásico' },
  arveja: { name: 'Arveja', sub: 'proteína' },
  girasol: { name: 'Girasol', sub: 'aceite' },
  cacao: { name: 'Cacao', sub: 'tueste y color' },
  durazno: { name: 'Durazno', sub: 'ésteres' },
  garbanzo: { name: 'Garbanzo', sub: 'aquafaba' },
  limon: { name: 'Limón', sub: 'acidez cítrica' },
  mostaza: { name: 'Mostaza', sub: 'emulsionante' },
  bambu: { name: 'Bambú', sub: 'fibra vegetal' },
  espinaca: { name: 'Espinaca', sub: 'pigmento verde' },
  choclo: { name: 'Choclo', sub: 'perfil dulce' },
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
    latin: 'Ananas + Brassica',
    formula: 'Piña + Repollo + Arveja + Girasol',
    target: 'Leche vegetal sin vaca',
    hook: 'Giuseppe descubrió que concentrados de jugo de piña y repollo generan notas lácteas (lactonas), mientras la arveja y el girasol forman la emulsión cremosa de NotMilk.',
    stats: [
      { ico: 'ico-dewdrop', val: '-92%', lbl: 'Agua' },
      { ico: 'ico-zephyr', val: '-74%', lbl: 'CO₂' },
    ],
    herbImgs: ['pina', 'repollo'],
    pairs: {
      aroma: {
        a: 'pina',
        b: 'repollo',
        resLabel: 'Lactonas',
        title: 'Piña × Repollo',
        quote: '«¿Piña y repollo para recrear el aroma de la leche? Lacre sellado.»',
        sub: 'Giuseppe detectó notas de lactonas lácteas en su combinación.',
      },
      cuerpo: {
        a: 'arveja',
        b: 'girasol',
        resLabel: 'Emulsión',
        title: 'Arveja × Girasol',
        quote: '«Proteína de arveja + aceite de girasol: emulsión perfecta.»',
        sub: 'Aporta el cuerpo, opacidad y textura cremosa en boca.',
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
      '«¿Almendra para imitar leche? Clásico humano. Giuseppe busca sinergias más audaces.»',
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
    latin: 'Cicer + Brassica',
    formula: 'Garbanzo + Girasol + Limón + Mostaza',
    target: 'Mayonesa cremosa sin huevo',
    hook: 'Para reemplazar la yema del huevo sin perder estabilidad ni brillo, NotCo combina garbanzo (aquafaba) con aceite de girasol, limón y mostaza.',
    stats: [
      { ico: 'ico-laurel', val: '100%', lbl: 'Plantas' },
      { ico: 'ico-zephyr', val: '-77%', lbl: 'CO₂' },
    ],
    herbImgs: ['garbanzo', 'mostaza'],
    pairs: {
      emulsion: {
        a: 'garbanzo',
        b: 'girasol',
        resLabel: 'Aquafaba',
        title: 'Garbanzo × Girasol',
        quote: '«El garbanzo emulsiona las gotas de girasol igual que la yema de huevo.»',
        sub: 'Crea una textura cremosa y estable 100% vegetal.',
      },
      acidez: {
        a: 'limon',
        b: 'mostaza',
        resLabel: 'Estabilidad',
        title: 'Limón × Mostaza',
        quote: '«Acidez cítrica y semilla de mostaza: brillo, carácter y emulsión firme.»',
        sub: 'Sella el equilibrio ácido característico de NotMayo.',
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
      '«¿Cacao en la mayonesa? Ese ingrediente pertenece a la parrilla de NotBurger.»',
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
    latin: 'Theobroma + Spinacia',
    formula: 'Cacao + Espinaca + Arveja + Bambú',
    target: 'Burger jugosa sin vaca',
    hook: 'Cacao y espinaca en proporción exacta imitan el color tostado y los matices cárnicos al cocinar, mientras arveja y fibra de bambú replican su mordida fibrosa.',
    stats: [
      { ico: 'ico-dewdrop', val: '-87%', lbl: 'Agua' },
      { ico: 'ico-laurel', val: '4', lbl: 'Plantas' },
    ],
    herbImgs: ['cacao', 'espinaca'],
    pairs: {
      parrilla: {
        a: 'cacao',
        b: 'espinaca',
        resLabel: 'Color y Tueste',
        title: 'Cacao × Espinaca',
        quote: '«¿Cacao y espinaca en una burger? Juntos recrean el tono de parrilla.»',
        sub: 'Imitan la reacción cromática y profundidad umami al sellarse.',
      },
      jugosidad: {
        a: 'arveja',
        b: 'bambu',
        resLabel: 'Fibra',
        title: 'Arveja × Bambú',
        quote: '«Proteína de arveja y fibra de bambú: estructura firme y mordida jugosa.»',
        sub: 'Retiene jugos al cocinar sin necesidad de grasa animal.',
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
      '«El durazno aporta notas aromáticas de ave, no de carne a la parrilla.»',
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
    latin: 'Prunus + Zea mays',
    formula: 'Durazno + Choclo + Garbanzo + Bambú',
    target: 'Pollo crujiente 100% vegetal',
    hook: 'Giuseppe descubrió que los ésteres del durazno junto al perfil dulce del choclo replican las notas sutiles del pollo, sobre una base fibrosa de garbanzo y bambú.',
    stats: [
      { ico: 'ico-dewdrop', val: '-86%', lbl: 'Agua' },
      { ico: 'ico-laurel', val: '4', lbl: 'Plantas' },
    ],
    herbImgs: ['durazno', 'choclo'],
    pairs: {
      ave: {
        a: 'durazno',
        b: 'choclo',
        resLabel: 'Perfil Ave',
        title: 'Durazno × Choclo',
        quote: '«¿Aroma a pollo usando durazno y choclo? Lacre confirmado.»',
        sub: 'Sus compuestos volátiles evocan el perfil cálido de ave cocida.',
      },
      textura: {
        a: 'garbanzo',
        b: 'bambu',
        resLabel: 'Fibra Tierna',
        title: 'Garbanzo × Bambú',
        quote: '«Leguminosa y fibra de bambú: desmenuzado tierno y suculento.»',
        sub: 'Reproduce la elasticidad fibrosa característica del pollo.',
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
      '«El cacao oscurecería la fórmula: ese ingrediente pertenece a NotBurger.»',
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
    resLabel: 'Lactonas',
    title: 'Piña × Repollo',
    quote: '«Sinergia NotMilk: lactonas aromáticas vegetales.»',
    sub: 'Aroma lácteo a partir de dos plantas inesperadas.',
  },
  {
    key: 'lab_aquafaba',
    a: 'garbanzo',
    b: 'girasol',
    resLabel: 'Aquafaba',
    title: 'Garbanzo × Girasol',
    quote: '«Sinergia NotMayo: emulsión estable sin huevo.»',
    sub: 'El garbanzo liga el aceite de girasol con suavidad.',
  },
  {
    key: 'lab_maillard',
    a: 'cacao',
    b: 'espinaca',
    resLabel: 'Color y Tueste',
    title: 'Cacao × Espinaca',
    quote: '«Sinergia NotBurger: tono tostado y matiz de parrilla.»',
    sub: 'Proporción exacta para dorar como carne.',
  },
  {
    key: 'lab_ave',
    a: 'durazno',
    b: 'choclo',
    resLabel: 'Perfil Ave',
    title: 'Durazno × Choclo',
    quote: '«Sinergia NotChicken: perfil aromático de pollo.»',
    sub: 'Ésteres frutales y dulzor suave de ave.',
  },
];

export const ASSET_KEYS = Object.keys(CUTOUT_META) as IngredientKey[];


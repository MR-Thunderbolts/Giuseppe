export type ProductKey = 'notmilk' | 'notmayo' | 'notburger' | 'notchicken';

export type IngredientKey =
  | 'pina'
  | 'repollo'
  | 'arveja'
  | 'girasol'
  | 'almendra'
  | 'garbanzo'
  | 'limon'
  | 'mostaza'
  | 'cacao'
  | 'espinaca'
  | 'bambu'
  | 'durazno'
  | 'choclo';

export type FunctionalCategory =
  | 'proteina'
  | 'grasa'
  | 'emulsionante'
  | 'aroma'
  | 'pigmento'
  | 'fibra'
  | 'acidez'
  | 'distractor';

export type EmotionName =
  | 'idle'
  | 'curious'
  | 'suspicious'
  | 'analyzing'
  | 'bonded'
  | 'synthesis'
  | 'anomaly';

export type IdleActName =
  | 'none'
  | 'lensCalibrate'
  | 'curiousTilt'
  | 'playfulSpin'
  | 'figureEight'
  | 'friendlySmile'
  | 'sleepyNod';

export type IconName =
  | 'ico-milk'
  | 'ico-mayo'
  | 'ico-burger'
  | 'ico-chicken'
  | 'ico-oculus'
  | 'ico-codex'
  | 'ico-alembic'
  | 'ico-seal'
  | 'ico-astrolabe'
  | 'ico-quill'
  | 'ico-sol'
  | 'ico-sound'
  | 'ico-sound-off'
  | 'ico-dewdrop'
  | 'ico-zephyr'
  | 'ico-laurel';

export interface IngredientMeta {
  name: string;
  sub: string;
  latin: string;
  molecule: string;
  category: FunctionalCategory;
  why: string;
}

export interface PairDef {
  a: IngredientKey;
  b: IngredientKey;
  axisLabel: string;
  resLabel: string;
  title: string;
  moleculeBridge: string;
  hintConcept: string;
  quote: string;
  sub: string;
}

export interface SensoryBar {
  label: string;
  pct: number;
}

export interface NodeSpec {
  id: IngredientKey;
  fig: string;
  pair: string;
  role: 'partner' | 'distractor';
  homeAng: number;
  slotAng: number;
}

export interface StatItem {
  ico: IconName;
  val: string;
  lbl: string;
}

export interface ProductDef {
  key: ProductKey;
  num: string;
  icon: IconName;
  sku: string;
  word: string;
  animal: string;
  accent: string;
  accent2: string;
  latin: string;
  formula: string;
  target: string;
  hook: string;
  sensoryProfile: [SensoryBar, SensoryBar, SensoryBar];
  stats: [StatItem, StatItem];
  herbImgs: [IngredientKey, IngredientKey];
  pairs: Record<string, PairDef>;
  nodes: NodeSpec[];
  distractorQuote: string;
}

export interface LabPairing {
  key: string;
  a: IngredientKey;
  b: IngredientKey;
  axisLabel: string;
  resLabel: string;
  title: string;
  moleculeBridge: string;
  skuOrigin: string;
  quote: string;
  sub: string;
}

export interface GlossaryItem {
  term: string;
  formula: string;
  examples: [IngredientKey, IngredientKey];
  def: string;
}

export interface HowGiuseppeStep {
  num: string;
  badge: string;
  icon: IconName;
  title: string;
  desc: string;
}

export type StampTone = 'green' | 'red' | 'neutral';

export interface MarginaliaPayload {
  tag: string;
  stampText: string;
  stampTone: StampTone;
  quote: string;
  sub: string;
  ingImg?: IngredientKey;
  pairImgs?: [IngredientKey, IngredientKey];
  pills?: string[];
  actionLabel?: string;
  durationMs?: number;
}

export interface HudAxisStatus {
  key: string;
  a: IngredientKey;
  b: IngredientKey;
  axisLabel: string;
  resLabel: string;
  title: string;
  bonded: boolean;
  linked: boolean;
}

export interface HudSnapshot {
  bondCount: number;
  linkCount: number;
  totalPairs: number;
  convergence: number;
  isLab: boolean;
  axes: HudAxisStatus[];
  isDragging: boolean;
}

export interface KeyboardNodeInfo {
  id: IngredientKey;
  name: string;
  sub: string;
  fig: string;
  bonded: boolean;
  linked: boolean;
}

export interface EyeMetrics {
  x: number;
  y: number;
  r: number;
  rigSz: number;
}

export interface RigHandle {
  update: (
    dt: number,
    emotion: EmotionName,
    targetX: number,
    targetY: number,
    tNow: number,
    pupilBoost?: number,
    focusColor?: string,
    idleAct?: IdleActName,
    idleActP?: number,
    hoverNearEye?: boolean
  ) => void;
  layout: (x: number, y: number, rigSz: number) => void;
  triggerBond: (isSynthesis?: boolean) => void;
  triggerAnomaly: () => void;
  triggerSwitchPulse: () => void;
  triggerPlayfulSwirl?: () => void;
  setFaded: (faded: boolean) => void;
}

export interface StageHandle {
  resetLevel: (animate?: boolean) => void;
  triggerHint: () => void;
  selectKeyboardNode: (id: IngredientKey) => void;
  integrateBondedToEye: () => void;
}

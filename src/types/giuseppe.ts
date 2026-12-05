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

export type EmotionName =
  | 'idle'
  | 'curious'
  | 'suspicious'
  | 'analyzing'
  | 'bonded'
  | 'synthesis'
  | 'anomaly';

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
}

export interface PairDef {
  a: IngredientKey;
  b: IngredientKey;
  resLabel: string;
  title: string;
  quote: string;
  sub: string;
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
  resLabel: string;
  title: string;
  quote: string;
  sub: string;
}

export type StampTone = 'green' | 'red' | 'neutral';

export interface MarginaliaPayload {
  tag: string;
  stampText: string;
  stampTone: StampTone;
  quote: string;
  sub: string;
  durationMs?: number;
}

export interface HudSnapshot {
  bondCount: number;
  linkCount: number;
  totalPairs: number;
  convergence: number;
  isLab: boolean;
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
    focusColor?: string
  ) => void;
  layout: (x: number, y: number, rigSz: number) => void;
  triggerBond: (isSynthesis?: boolean) => void;
  triggerAnomaly: () => void;
  triggerSwitchPulse: () => void;
  setFaded: (faded: boolean) => void;
}

export interface StageHandle {
  resetLevel: (animate?: boolean) => void;
  triggerHint: () => void;
}


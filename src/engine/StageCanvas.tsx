import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import {
  CUTOUT_META,
  explainMismatch,
  LAB_ANGLES,
  LAB_INGREDIENT_KEYS,
  LAB_PAIRINGS,
  PRODUCTS,
  ROMAN_NUMS,
} from '../data/catalog';
import type {
  EmotionName,
  EyeMetrics,
  HudAxisStatus,
  HudSnapshot,
  IdleActName,
  IngredientKey,
  KeyboardNodeInfo,
  MarginaliaPayload,
  ProductKey,
  RigHandle,
  StageHandle,
} from '../types/giuseppe';
import {
  type BotanicalNodeView,
  buildPaperBackground,
  type CutoutMap,
  drawBotanicalNode,
  drawCalligraphicLink,
  drawHintArc,
  drawInkBlot,
  drawMandala,
  drawSunburst,
  drawSynthesisWave,
  drawWaxSeal,
  type HintArcTarget,
  INGREDIENT_COLORS,
  linkControlPt,
  preloadCutouts,
  quadPt,
} from './canvasFx';
import { clamp, easeInCubic, easeOutBack, lerp } from './math';
import { organicAudio } from './organicAudio';

const LAB_PORTRAIT_ANGLES = [-152, -116, -64, -28, 28, 64, 116, 152] as const;

export interface StageCanvasProps {
  currentProd: ProductKey;
  labMode: boolean;
  started: boolean;
  demoMode: boolean;
  rigRef: React.RefObject<RigHandle | null>;
  onMarginalia: (payload: MarginaliaPayload) => void;
  onHideMarginalia: () => void;
  onHudSnapshot: (snap: HudSnapshot) => void;
  onSynthesisReady: (prodKey: ProductKey, flawless: boolean) => void;
  onLabComplete?: () => void;
  onEyeMetrics: (metrics: EyeMetrics) => void;
  onEyeClick?: () => void;
  onKeyboardNodes?: (
    nodes: KeyboardNodeInfo[],
    selectedId: IngredientKey | null
  ) => void;
}

interface SimNode extends BotanicalNodeView {
  pair: string;
  role: 'partner' | 'distractor' | 'lab';
  homeAng: number;
  slotAng: number;
  vx: number;
  vy: number;
  hx: number;
  hy: number;
  sx: number;
  sy: number;
  cx0: number;
  cy0: number;
  enterFromX: number;
  enterFromY: number;
  enterDelay: number;
}

interface ActivePair {
  key: string;
  a: IngredientKey;
  b: IngredientKey;
  axisLabel: string;
  resLabel: string;
  title: string;
  moleculeBridge: string;
  hintConcept?: string;
  quote: string;
  sub: string;
}

interface TimedEffect {
  x: number;
  y: number;
  R: number;
  life: number;
  dur: number;
  accent?: string;
  seed?: number;
}

interface PollenMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  dur: number;
  col: string;
}

interface GlideAnim {
  aId: IngredientKey;
  bId: IngredientKey;
  ax0: number;
  ay0: number;
  t: number;
  dur: number;
}

interface SimState {
  time: number;
  bonds: Record<string, boolean>;
  eyeLinks: Record<string, boolean>;
  bondAt: Record<string, number>;
  bondPop: Record<string, number>;
  complete: boolean;
  climaxT: number | null;
  simShown: number;
  mandalas: TimedEffect[];
  sunbursts: TimedEffect[];
  inkBlots: TimedEffect[];
  anomalyCooldown: number;
  anomShake: number;
  stageShake: number;
  hintTimer: number;
  hintLevel: number;
  waveOutDone: boolean;
  rigFaded: boolean;
  climaxMargHidden: boolean;
  labDiscovered: Set<string>;
  lastCursorMoveT: number;
  lastDragActivityT: number;
  idleNextSwitchT: number;
  idleLook: { x: number; y: number };
  idleAct: IdleActName;
  idleActT: number;
  idleActDur: number;
  nextIdleActT: number;
  idleActIdx: number;
  inspectNodeId: IngredientKey | null;
  swirlAngPrev: number | null;
  swirlAccum: number;
  swirlCooldown: number;
  pollen: PollenMote[];
  selectedNodeId: IngredientKey | null;
  glideAnim: GlideAnim | null;
  eyeGlideKey: string | null;
  holdTime: number;
  anomaliesInRun: number;
  eyeQuipIdx: number;
  forcedMood: EmotionName | null;
  moodTimer: number;
}

interface EngineControls {
  initLevelState: (animateEntrance: boolean) => void;
  onGameStart: () => void;
  triggerHint: () => void;
  selectKeyboardNode: (id: IngredientKey) => void;
  integrateBondedToEye: () => void;
}

export const StageCanvas = forwardRef<StageHandle, StageCanvasProps>(
  function StageCanvas(props, ref) {
    const { currentProd, labMode, started } = props;
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const propsRef = useRef<StageCanvasProps>(props);
    propsRef.current = props;

    const controlsRef = useRef<EngineControls | null>(null);
    const prevPropsRef = useRef<{
      prod: ProductKey;
      lab: boolean;
      started: boolean;
    } | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        resetLevel(animate = true) {
          controlsRef.current?.initLevelState(animate);
        },
        triggerHint() {
          controlsRef.current?.triggerHint();
        },
        selectKeyboardNode(id: IngredientKey) {
          controlsRef.current?.selectKeyboardNode(id);
        },
        integrateBondedToEye() {
          controlsRef.current?.integrateBondedToEye();
        },
      }),
      []
    );

    useEffect(() => {
      const cvs = canvasRef.current;
      if (!cvs) return;
      const ctx = cvs.getContext('2d');
      if (!ctx) return;

      let disposed = false;
      let rafId = 0;
      let resizeT = 0;
      let orientT = 0;
      let labCompleteT = 0;

      let W = 0;
      let H = 0;
      let DPR = 1;
      let U = 300;
      const area = { x: 0, y: 0, w: 0, h: 0 };
      const eye = { x: 0, y: 0, r: 52 };
      let nodeR = 38;
      let hitR = 48;
      let magnetR = 160;
      let bgCanvas: HTMLCanvasElement | null = null;

      const cutouts: CutoutMap = {};
      preloadCutouts(260, (key, img) => {
        if (!disposed) cutouts[key] = img;
      });

      let nodes: SimNode[] = [];
      let activePairs: Record<string, ActivePair> = {};
      const pointers = new Map<number, { x: number; y: number }>();
      const hoverPtr = { x: 0, y: 0, active: false };

      let lastHud: HudSnapshot | null = null;
      let lastEyeMetrics: EyeMetrics | null = null;
      let prevMood: EmotionName = 'idle';
      let kbSelectedId: IngredientKey | null = null;
      let tapCandidate: {
        pointerId: number;
        x: number;
        y: number;
        t: number;
        nodeId: IngredientKey;
      } | null = null;

      const prefersReducedMotion = (): boolean =>
        Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

      const S: SimState = {
        time: 0,
        bonds: {},
        eyeLinks: {},
        bondAt: {},
        bondPop: {},
        complete: false,
        climaxT: null,
        simShown: 0,
        mandalas: [],
        sunbursts: [],
        inkBlots: [],
        anomalyCooldown: 0,
        anomShake: 0,
        stageShake: 0,
        hintTimer: 0,
        hintLevel: 0,
        waveOutDone: false,
        rigFaded: false,
        climaxMargHidden: false,
        labDiscovered: new Set(),
        lastCursorMoveT: 0,
        lastDragActivityT: 0,
        idleNextSwitchT: 0,
        idleLook: { x: 0, y: 0 },
        idleAct: 'none',
        idleActT: 0,
        idleActDur: 2.2,
        nextIdleActT: 2.8,
        idleActIdx: 0,
        inspectNodeId: null,
        swirlAngPrev: null,
        swirlAccum: 0,
        swirlCooldown: 0,
        pollen: [],
        selectedNodeId: null,
        glideAnim: null,
        eyeGlideKey: null,
        holdTime: 0,
        anomaliesInRun: 0,
        eyeQuipIdx: 0,
        forcedMood: null,
        moodTimer: 0,
      };

      const spawnPollen = (
        x: number,
        y: number,
        col: string,
        count = 1,
        burst = false
      ) => {
        if (prefersReducedMotion()) return;
        for (let i = 0; i < count; i++) {
          if (S.pollen.length >= 90) S.pollen.shift();
          const a = Math.random() * Math.PI * 2;
          const spd = burst ? 28 + Math.random() * 58 : 6 + Math.random() * 14;
          S.pollen.push({
            x: x + (Math.random() - 0.5) * 14,
            y: y + (Math.random() - 0.5) * 14,
            vx: Math.cos(a) * spd,
            vy: (burst ? Math.sin(a) * spd : -10 - Math.random() * 16),
            r: burst ? 1.8 + Math.random() * 1.8 : 1.2 + Math.random() * 1.3,
            life: 0,
            dur: burst ? 0.8 + Math.random() * 0.45 : 0.65 + Math.random() * 0.35,
            col: i % 3 === 0 ? '#C59B43' : col,
          });
        }
      };

      const findNode = (id: IngredientKey): SimNode | undefined =>
        nodes.find((n) => n.id === id);

      const partnerOf = (n: SimNode): SimNode | undefined => {
        const p = activePairs[n.pair];
        if (!p) return undefined;
        return findNode(p.a === n.id ? p.b : p.a);
      };

      const isNodeLinked = (n: SimNode, isLab: boolean): boolean => {
        if (!isLab) return Boolean(S.eyeLinks[n.pair]);
        return LAB_PAIRINGS.some(
          (p) => (p.a === n.id || p.b === n.id) && Boolean(S.eyeLinks[p.key])
        );
      };

      const isNodeBonded = (n: SimNode, isLab: boolean): boolean => {
        if (!isLab) return Boolean(S.bonds[n.pair]);
        return LAB_PAIRINGS.some(
          (p) => (p.a === n.id || p.b === n.id) && Boolean(S.bonds[p.key])
        );
      };

      const emitKeyboardNodes = () => {
        const isLab = propsRef.current.labMode;
        const list: KeyboardNodeInfo[] = nodes.map((n) => ({
          id: n.id,
          name: n.name,
          sub: n.sub,
          fig: n.fig,
          bonded: isNodeBonded(n, isLab),
          linked: isNodeLinked(n, isLab),
        }));
        propsRef.current.onKeyboardNodes?.(list, kbSelectedId);
      };

      const layoutPositions = () => {
        W = window.innerWidth;
        H = window.innerHeight;
        DPR = Math.min(window.devicePixelRatio || 1, 2);
        const maxPx = 3.2e6;
        if (W * H * DPR * DPR > maxPx) {
          DPR = Math.max(1, Math.sqrt(maxPx / (W * H)));
        }
        cvs.width = Math.max(1, Math.round(W * DPR));
        cvs.height = Math.max(1, Math.round(H * DPR));
        cvs.style.width = `${W}px`;
        cvs.style.height = `${H}px`;
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

        const mastEl =
          document.getElementById('masthead') ??
          document.querySelector<HTMLElement>('.masthead');
        const botEl =
          document.getElementById('bottomBar') ??
          document.querySelector<HTMLElement>('.bottom-bar, .bottombar');

        const top = mastEl
          ? mastEl.classList.contains('hidden')
            ? mastEl.offsetHeight || 64
            : Math.max(0, mastEl.getBoundingClientRect().bottom)
          : 64;
        const bot = botEl
          ? botEl.classList.contains('hidden')
            ? H - (botEl.offsetHeight || 72)
            : Math.min(H, botEl.getBoundingClientRect().top)
          : H - 72;

        area.x = 0;
        area.y = top + 6;
        area.w = W;
        area.h = Math.max(170, bot - top - 12);
        U = Math.min(area.w, area.h);

        eye.x = W * 0.5;
        eye.y = area.y + area.h * 0.48;
        eye.r = clamp(
          area.h < 300 ? U * 0.102 : U * 0.115,
          28,
          72
        );
        nodeR = clamp(U * 0.078, 22, 44);
        hitR = Math.max(nodeR + 18, 44);
        magnetR = U * 0.31;

        const rigSz = clamp(eye.r * 2.22, 86, 172);
        propsRef.current.rigRef.current?.layout(eye.x, eye.y, rigSz);

        if (
          !lastEyeMetrics ||
          lastEyeMetrics.x !== eye.x ||
          lastEyeMetrics.y !== eye.y ||
          lastEyeMetrics.r !== eye.r ||
          lastEyeMetrics.rigSz !== rigSz
        ) {
          lastEyeMetrics = { x: eye.x, y: eye.y, r: eye.r, rigSz };
          propsRef.current.onEyeMetrics(lastEyeMetrics);
        }

        const portrait = area.h > area.w * 1.05;
        const rx = portrait
          ? Math.min(area.w * 0.37, U * 0.78)
          : Math.min(area.w * 0.36, Math.max(U * 0.72, area.w * 0.3));
        const ry = portrait
          ? Math.min(area.h * 0.36, U * 0.94)
          : Math.min(area.h * 0.35, U * 0.64);
        const padX = Math.max(nodeR + 18, Math.min(56, W * 0.135));
        const padTop = nodeR + 12;
        const padBot = nodeR + 34;
        const maxY = Math.max(area.y + padTop, area.y + area.h - padBot);

        nodes.forEach((n, idx) => {
          if (propsRef.current.labMode) {
            const ang =
              (portrait ? LAB_PORTRAIT_ANGLES : LAB_ANGLES)[idx] ?? n.homeAng;
            n.homeAng = ang;
            n.slotAng = ang;
          }
          const a = (n.homeAng * Math.PI) / 180;
          n.hx = clamp(eye.x + Math.cos(a) * rx, padX, Math.max(padX, W - padX));
          n.hy = clamp(
            eye.y + Math.sin(a) * ry,
            area.y + padTop,
            maxY
          );
          const s = (n.slotAng * Math.PI) / 180;
          const R = eye.r + nodeR * 2.68;
          n.sx = clamp(eye.x + Math.cos(s) * R, padX, Math.max(padX, W - padX));
          n.sy = clamp(
            eye.y + Math.sin(s) * R,
            area.y + padTop,
            maxY
          );
          if (n.x === 0 && n.y === 0) {
            n.x = n.hx;
            n.y = n.hy;
          } else {
            n.x = clamp(n.x, padX, Math.max(padX, W - padX));
            n.y = clamp(n.y, area.y + padTop, maxY);
          }
        });

        bgCanvas = buildPaperBackground(W, H, DPR);
      };

      const triggerStaggeredEntrance = () => {
        nodes.forEach((n, idx) => {
          const dx = n.hx - eye.x;
          const dy = n.hy - eye.y;
          const d = Math.hypot(dx, dy) || 1;
          n.enterFromX = n.hx + (dx / d) * 145;
          n.enterFromY = n.hy + (dy / d) * 145;
          n.enterDelay = idx * 0.085;
          n.enterT = -n.enterDelay;
          n.enterDone = false;
          n.x = n.enterFromX;
          n.y = n.enterFromY;
        });
      };

      const updateHud = (dt: number, forceEmit = false) => {
        const isLab = propsRef.current.labMode;
        const keys = Object.keys(activePairs);
        const bondCount = keys.filter((k) => S.bonds[k]).length;
        const linkCount = keys.filter((k) => S.eyeLinks[k]).length;

        let target = 0;
        if (isLab) {
          target = (S.labDiscovered.size / LAB_PAIRINGS.length) * 99.8;
        } else {
          target = (bondCount + linkCount) * 24.95;
          if (bondCount < keys.length) {
            for (const k of keys) {
              if (!S.bonds[k]) {
                const p = activePairs[k];
                const a = findNode(p.a);
                const b = findNode(p.b);
                if (a && b) target += Math.max(a.prox, b.prox) * 9;
              }
            }
          }
          if (S.complete) target = 99.8;
        }

        target = Math.min(target, 99.8);
        S.simShown += (target - S.simShown) * (1 - Math.exp(-4.5 * dt));
        if (Math.abs(target - S.simShown) < 0.05) S.simShown = target;

        const roundedConv = Math.round(S.simShown * 10) / 10;
        const totalPairs = isLab ? LAB_PAIRINGS.length : keys.length;
        const shownLinks = isLab ? S.labDiscovered.size : linkCount;
        const isDragging = nodes.some((n) => n.drag !== null);
        const axes: HudAxisStatus[] = isLab
          ? LAB_PAIRINGS.map((p) => ({
              key: p.key,
              a: p.a,
              b: p.b,
              axisLabel: p.axisLabel,
              resLabel: p.resLabel,
              title: p.title,
              bonded: Boolean(S.bonds[p.key]),
              linked: S.labDiscovered.has(p.key),
            }))
          : keys.map((k) => {
              const p = activePairs[k];
              return {
                key: k,
                a: p.a,
                b: p.b,
                axisLabel: p.axisLabel,
                resLabel: p.resLabel,
                title: p.title,
                bonded: Boolean(S.bonds[k]),
                linked: Boolean(S.eyeLinks[k]),
              };
            });

        const axesChanged =
          !lastHud ||
          lastHud.axes.length !== axes.length ||
          axes.some(
            (ax, idx) =>
              ax.key !== lastHud!.axes[idx].key ||
              ax.bonded !== lastHud!.axes[idx].bonded ||
              ax.linked !== lastHud!.axes[idx].linked
          );

        if (
          forceEmit ||
          !lastHud ||
          lastHud.convergence !== roundedConv ||
          lastHud.bondCount !== bondCount ||
          lastHud.linkCount !== shownLinks ||
          lastHud.totalPairs !== totalPairs ||
          lastHud.isLab !== isLab ||
          lastHud.isDragging !== isDragging ||
          axesChanged
        ) {
          lastHud = {
            bondCount,
            linkCount: shownLinks,
            totalPairs,
            convergence: roundedConv,
            isLab,
            axes,
            isDragging,
          };
          propsRef.current.onHudSnapshot(lastHud);
        }

        if (S.complete && S.climaxT !== null) {
          const tau = S.time - S.climaxT;
          if (tau > 1.4 && !S.climaxMargHidden) {
            S.climaxMargHidden = true;
            propsRef.current.onHideMarginalia();
          }
        }
      };

      const initLevelState = (animateEntrance = true) => {
        const { currentProd: prodKey, labMode: isLab } = propsRef.current;
        window.clearTimeout(labCompleteT);
        pointers.clear();
        tapCandidate = null;
        kbSelectedId = null;
        propsRef.current.onHideMarginalia();
        S.bonds = {};
        S.eyeLinks = {};
        S.bondAt = {};
        S.bondPop = {};
        S.complete = false;
        S.climaxT = null;
        S.simShown = 0;
        S.waveOutDone = false;
        S.rigFaded = false;
        S.climaxMargHidden = false;
        S.mandalas = [];
        S.sunbursts = [];
        S.inkBlots = [];
        S.anomalyCooldown = 0;
        S.anomShake = 0;
        S.stageShake = 0;
        S.hintTimer = 0;
        S.hintLevel = 0;
        S.labDiscovered = new Set();
        S.idleAct = 'none';
        S.idleActT = 0;
        S.nextIdleActT = 2.6;
        S.inspectNodeId = null;
        S.swirlAccum = 0;
        S.swirlAngPrev = null;
        S.swirlCooldown = 0;
        S.pollen = [];
        S.selectedNodeId = null;
        S.glideAnim = null;
        S.eyeGlideKey = null;
        S.holdTime = 0;
        S.anomaliesInRun = 0;
        S.forcedMood = null;
        S.moodTimer = 0;
        propsRef.current.rigRef.current?.setFaded(false);

        if (isLab) {
          activePairs = {};
          for (const p of LAB_PAIRINGS) {
            activePairs[p.key] = { ...p };
          }
          nodes = LAB_INGREDIENT_KEYS.map((id, idx) => {
            const m = CUTOUT_META[id];
            const ang = LAB_ANGLES[idx];
            return {
              id,
              fig: `Fig. ${ROMAN_NUMS[idx] ?? idx + 1}`,
              name: m.name,
              sub: m.sub,
              molecule: m.molecule,
              col: INGREDIENT_COLORS[id],
              pair: 'lab',
              role: 'lab',
              homeAng: ang,
              slotAng: ang,
              x: 0,
              y: 0,
              vx: 0,
              vy: 0,
              hx: 0,
              hy: 0,
              sx: 0,
              sy: 0,
              cx0: 0,
              cy0: 0,
              enterFromX: 0,
              enterFromY: 0,
              enterDelay: 0,
              tilt: 0,
              drag: null,
              prox: 0,
              seed: idx * 1.13,
              enterT: 1,
              enterDone: true,
            };
          });
          propsRef.current.onMarginalia({
            tag: 'Lab Libre · 8 Ingredientes',
            stampText: 'Alquimia Libre',
            stampTone: 'neutral',
            pills: ['4 sinergias cruzadas'],
            quote: '«Mezcla plantas de todo el códice para hallar 4 sinergias.»',
            sub: 'Toca un ingrediente para ver su molécula clave.',
            durationMs: 5500,
          });
        } else {
          const prod = PRODUCTS[prodKey];
          activePairs = {};
          for (const k of Object.keys(prod.pairs)) {
            activePairs[k] = { key: k, ...prod.pairs[k] };
          }
          nodes = prod.nodes.map((cfg, idx) => {
            const m = CUTOUT_META[cfg.id];
            return {
              ...cfg,
              name: m.name,
              sub: m.sub,
              molecule: m.molecule,
              col: INGREDIENT_COLORS[cfg.id],
              x: 0,
              y: 0,
              vx: 0,
              vy: 0,
              hx: 0,
              hy: 0,
              sx: 0,
              sy: 0,
              cx0: 0,
              cy0: 0,
              enterFromX: 0,
              enterFromY: 0,
              enterDelay: 0,
              tilt: 0,
              drag: null,
              prox: 0,
              seed: idx * 1.37,
              enterT: 1,
              enterDone: true,
            };
          });
        }

        S.lastDragActivityT = S.time;
        layoutPositions();
        for (const n of nodes) {
          n.x = n.hx;
          n.y = n.hy;
        }
        S.idleLook.x = eye.x + 80;
        S.idleLook.y = eye.y;
        if (animateEntrance) triggerStaggeredEntrance();
        updateHud(0.016, true);
        emitKeyboardNodes();
      };

      const bond = (key: string) => {
        if (S.bonds[key]) return;
        const p = activePairs[key];
        if (!p) return;
        S.bonds[key] = true;
        S.bondAt[key] = S.time;
        S.bondPop[key] = 0;
        S.hintTimer = 0;
        S.hintLevel = 0;
        S.lastDragActivityT = S.time;
        S.selectedNodeId = null;
        S.glideAnim = null;
        kbSelectedId = null;
        tapCandidate = null;
        organicAudio.bondArpeggio();

        const a = findNode(p.a);
        const b = findNode(p.b);
        if (a && b) {
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;
          spawnPollen(mx, my, a.col, 18, true);
          S.sunbursts.push({
            x: mx,
            y: my,
            R: 46,
            life: 0,
            dur: 1.25,
          });
        }
        S.forcedMood = 'bonded';
        S.moodTimer = 1.6;
        propsRef.current.rigRef.current?.triggerBond(false);
        propsRef.current.onMarginalia({
          tag: `Sinergia Verificada · ${p.resLabel}`,
          stampText: 'Verificado',
          stampTone: 'green',
          pairImgs: [p.a, p.b],
          pills: [p.axisLabel, p.moleculeBridge],
          quote: p.quote,
          sub: `${p.sub} Lleva ahora la pareja al ojo central.`,
          durationMs: 5500,
        });
        emitKeyboardNodes();
      };

      const startClimax = () => {
        const prod = PRODUCTS[propsRef.current.currentProd];
        S.complete = true;
        S.climaxT = S.time;
        for (const n of nodes) {
          n.cx0 = n.x;
          n.cy0 = n.y;
          n.drag = null;
        }
        pointers.clear();
        organicAudio.updateShimmer(0, false);
        organicAudio.climaxChord();
        S.mandalas.push({
          x: eye.x,
          y: eye.y,
          R: eye.r * 1.45,
          life: 0,
          dur: 4.2,
          accent: prod.accent,
        });
        S.forcedMood = 'synthesis';
        S.moodTimer = 4.2;
        propsRef.current.rigRef.current?.triggerBond(true);
        propsRef.current.onMarginalia({
          tag: `Síntesis Lograda · Lámina ${prod.num}`,
          stampText: 'Archivada',
          stampTone: 'green',
          quote: `«${prod.sku} sintetizado al 99.8% con pura lógica botánica.»`,
          sub: 'Lámina registrada en tu Recetario.',
          durationMs: 3200,
        });
      };

      const linkEye = (key: string) => {
        if (S.eyeLinks[key]) return;
        const p = activePairs[key];
        if (!p) return;
        const { currentProd: prodKey, labMode: isLab } = propsRef.current;

        S.bonds[key] = true;
        S.eyeLinks[key] = true;
        S.hintTimer = 0;
        S.hintLevel = 0;
        S.lastDragActivityT = S.time;
        S.selectedNodeId = null;
        S.eyeGlideKey = null;
        kbSelectedId = null;
        tapCandidate = null;
        for (const n of nodes) {
          const belongs = isLab ? n.id === p.a || n.id === p.b : n.pair === key;
          if (belongs && n.drag !== null) {
            pointers.delete(n.drag);
            n.drag = null;
          }
        }

        organicAudio.eyeSynthesis();
        organicAudio.happyChime();
        const accent = isLab ? '#00BFA6' : PRODUCTS[prodKey].accent;
        spawnPollen(eye.x, eye.y, accent, 22, true);
        S.mandalas.push({
          x: eye.x,
          y: eye.y,
          R: eye.r * 1.18,
          life: 0,
          dur: 2.8,
          accent,
        });
        S.forcedMood = 'synthesis';
        S.moodTimer = 2.6;
        propsRef.current.rigRef.current?.triggerBond(true);

        if (isLab) {
          S.labDiscovered.add(key);
          if (S.labDiscovered.size === LAB_PAIRINGS.length) {
            organicAudio.climaxChord();
            S.mandalas.push({
              x: eye.x,
              y: eye.y,
              R: eye.r * 1.45,
              life: 0,
              dur: 3.6,
              accent: '#00BFA6',
            });
            S.forcedMood = 'synthesis';
            S.moodTimer = 3.6;
            propsRef.current.onMarginalia({
              tag: `Lab Libre · ${LAB_PAIRINGS.length}/${LAB_PAIRINGS.length} Sinergias`,
              stampText: 'Completado',
              stampTone: 'green',
              quote:
                '«Todas las sinergias maestras de NotCo han sido descubiertas.»',
              sub: 'Has completado el laboratorio libre con lógica botánica.',
              durationMs: 5500,
            });
            window.clearTimeout(labCompleteT);
            labCompleteT = window.setTimeout(() => {
              if (!disposed) {
                propsRef.current.onLabComplete?.();
              }
            }, 1000);
          } else {
            propsRef.current.onMarginalia({
              tag: `Sinergia ${S.labDiscovered.size} · Lab Libre`,
              stampText: 'Integrada',
              stampTone: 'green',
              quote: p.quote,
              sub: `Descubiertas ${S.labDiscovered.size} de ${LAB_PAIRINGS.length} sinergias maestras.`,
              durationMs: 5500,
            });
          }
          emitKeyboardNodes();
          return;
        }

        const keys = Object.keys(activePairs);
        if (keys.every((k) => S.eyeLinks[k])) {
          startClimax();
        } else {
          const linkedCount = Object.keys(S.eyeLinks).length;
          propsRef.current.onMarginalia({
            tag: `Integrada al Núcleo · ${p.title}`,
            stampText: 'Integrada',
            stampTone: 'green',
            quote:
              linkedCount === 1
                ? '«Primera pareja integrada en Giuseppe. Busca ahora el segundo eje.»'
                : '«Segunda pareja integrada en Giuseppe.»',
            sub: 'Cada pareja aporta una propiedad esencial a la fórmula.',
            durationMs: 5500,
          });
        }
        emitKeyboardNodes();
      };

      const triggerAnomaly = (a: SimNode, b: SimNode) => {
        const { currentProd: prodKey, labMode: isLab } = propsRef.current;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d = Math.hypot(dx, dy) || 1;
        if (a.drag !== null) {
          pointers.delete(a.drag);
          a.drag = null;
        }
        if (b.drag !== null) {
          pointers.delete(b.drag);
          b.drag = null;
        }
        kbSelectedId = null;
        tapCandidate = null;
        S.selectedNodeId = null;
        S.glideAnim = null;
        S.anomaliesInRun += 1;
        S.anomalyCooldown = 0.65;
        S.anomShake = 1;
        S.stageShake = 1;
        S.lastDragActivityT = S.time;
        a.vx = (dx / d) * 520;
        a.vy = (dy / d) * 520;
        b.vx = -(dx / d) * 340;
        b.vy = -(dy / d) * 340;
        S.inkBlots.push({
          x: (a.x + b.x) / 2,
          y: (a.y + b.y) / 2,
          R: 24,
          life: 0,
          dur: 1.25,
          seed: S.time,
        });
        S.forcedMood = 'anomaly';
        S.moodTimer = 0.95;
        propsRef.current.rigRef.current?.triggerAnomaly();
        organicAudio.mismatchWoodblock();

        const { quote, sub, pills } = explainMismatch(
          a.id,
          b.id,
          !isLab && (a.role === 'distractor' || b.role === 'distractor'),
          prodKey
        );
        propsRef.current.onMarginalia({
          tag: 'Anomalía',
          stampText: 'No Compatible',
          stampTone: 'red',
          pairImgs: [a.id, b.id],
          pills,
          quote,
          sub,
          durationMs: 5500,
        });
        emitKeyboardNodes();
      };

      const triggerHint = () => {
        organicAudio.init();
        if (propsRef.current.labMode) {
          const unlinkedBonded = LAB_PAIRINGS.find(
            (p) => S.bonds[p.key] && !S.eyeLinks[p.key]
          );
          if (unlinkedBonded) {
            S.hintTimer = 4.5;
            propsRef.current.onMarginalia({
              tag: 'Pista · Lab Libre',
              stampText: 'Guía',
              stampTone: 'neutral',
              quote: `«Arrastra la pareja ${unlinkedBonded.title} hacia el ojo de Giuseppe.»`,
              sub: 'Intégrala en el centro para registrar esta sinergia.',
              durationMs: 4200,
            });
            return;
          }
          const next = LAB_PAIRINGS.find((p) => !S.bonds[p.key]);
          if (next) {
            S.hintTimer = 4.0;
            propsRef.current.onMarginalia({
              tag: 'Pista · Lab Libre',
              stampText: 'Guía',
              stampTone: 'neutral',
              quote: `«Prueba acercar ${CUTOUT_META[next.a].name} con ${CUTOUT_META[next.b].name}.»`,
              sub: 'Una línea dorada marca la combinación en el lienzo.',
              durationMs: 4200,
            });
          } else {
            propsRef.current.onMarginalia({
              tag: 'Pista · Lab Libre',
              stampText: 'Completa',
              stampTone: 'green',
              quote: '«Ya descubriste todas las sinergias del laboratorio.»',
              sub: 'Puedes reiniciar o explorar otra lámina.',
              durationMs: 3600,
            });
          }
          return;
        }

        const keys = Object.keys(activePairs);
        for (const k of keys) {
          const p = activePairs[k];
          if (!S.bonds[k]) {
            if (S.hintLevel === 0) {
              S.hintLevel = 1;
              propsRef.current.onMarginalia({
                tag: `Pista conceptual · ${p.axisLabel}`,
                stampText: 'Pista 1',
                stampTone: 'neutral',
                quote:
                  p.hintConcept ??
                  `«Busca los dos ingredientes que construyen ${p.axisLabel.toLowerCase()}.»`,
                sub: 'Pulsa Pista otra vez si quieres que marquemos la pareja en el papel.',
                durationMs: 5200,
              });
            } else {
              S.hintTimer = 4.5;
              propsRef.current.onMarginalia({
                tag: `Pista visual · ${p.resLabel}`,
                stampText: 'Pista 2',
                stampTone: 'neutral',
                quote: `«Acerca ${CUTOUT_META[p.a].name} con ${CUTOUT_META[p.b].name}.»`,
                sub: 'Sigue la línea punteada dorada sobre el papel.',
                durationMs: 4500,
              });
            }
            return;
          }
        }
        for (const k of keys) {
          const p = activePairs[k];
          if (!S.eyeLinks[k]) {
            S.hintTimer = 4.5;
            propsRef.current.onMarginalia({
              tag: 'Pista · Núcleo',
              stampText: 'Guía',
              stampTone: 'neutral',
              quote: `«Arrastra la pareja ${p.title} hacia el ojo de Giuseppe.»`,
              sub: 'Intégrala en el centro para avanzar en la síntesis.',
              durationMs: 4200,
            });
            return;
          }
        }
      };

      const selectKeyboardNode = (id: IngredientKey) => {
        if (!propsRef.current.started || S.complete) return;
        organicAudio.init();
        const isLab = propsRef.current.labMode;
        const node = findNode(id);
        if (!node || isNodeLinked(node, isLab)) return;

        if (isNodeBonded(node, isLab)) {
          kbSelectedId = null;
          const pairKey = isLab
            ? LAB_PAIRINGS.find((p) => p.a === id || p.b === id)?.key
            : node.pair;
          if (pairKey) linkEye(pairKey);
          return;
        }

        if (kbSelectedId === null) {
          kbSelectedId = id;
          organicAudio.tapInspect();
          S.lastCursorMoveT = S.time;
          S.lastDragActivityT = S.time;
          hoverPtr.x = node.x;
          hoverPtr.y = node.y;
          hoverPtr.active = true;
          const meta = CUTOUT_META[id];
          propsRef.current.onMarginalia({
            tag: `${node.fig} · ${meta.latin}`,
            stampText: meta.sub,
            stampTone: 'neutral',
            ingImg: id,
            pills: [meta.sub, meta.molecule],
            quote: `«${meta.name}: ${meta.why}»`,
            sub: 'Selecciona otra planta para probar su sinergia.',
            durationMs: 6000,
          });
          emitKeyboardNodes();
          return;
        }

        if (kbSelectedId === id) {
          kbSelectedId = null;
          emitKeyboardNodes();
          return;
        }

        const firstNode = findNode(kbSelectedId);
        kbSelectedId = null;
        if (!firstNode) {
          emitKeyboardNodes();
          return;
        }

        let matchedKey: string | null = null;
        for (const k of Object.keys(activePairs)) {
          const p = activePairs[k];
          if (
            (p.a === firstNode.id && p.b === node.id) ||
            (p.b === firstNode.id && p.a === node.id)
          ) {
            matchedKey = k;
            break;
          }
        }

        if (matchedKey) {
          bond(matchedKey);
        } else {
          triggerAnomaly(firstNode, node);
        }
      };

      const integrateBondedToEye = () => {
        if (!propsRef.current.started || S.complete) return;
        organicAudio.init();
        for (const k of Object.keys(activePairs)) {
          if (S.bonds[k] && !S.eyeLinks[k]) {
            linkEye(k);
            return;
          }
        }
      };

      const stepEntrance = (dt: number) => {
        for (const n of nodes) {
          if (n.enterDone) continue;
          n.enterT += dt;
          if (n.enterT <= 0) {
            n.x = n.enterFromX;
            n.y = n.enterFromY;
            continue;
          }
          const p = Math.min(1, n.enterT / 0.62);
          const e = easeOutBack(p);
          n.x = lerp(n.enterFromX, n.hx, e);
          n.y = lerp(n.enterFromY, n.hy, e);
          if (p >= 1) {
            n.enterDone = true;
            n.x = n.hx;
            n.y = n.hy;
          }
        }
      };

      const physics = (dt: number) => {
        if (S.complete) return;
        const isLab = propsRef.current.labMode;
        const reducedMotion = prefersReducedMotion();
        const floatAmp = reducedMotion ? 0.8 : 5;
        const floatAmpPartner = reducedMotion ? 0.8 : 5.5;

        S.anomalyCooldown = Math.max(0, S.anomalyCooldown - dt);
        S.anomShake = Math.max(0, S.anomShake - dt * 3.0);
        S.stageShake = Math.max(0, S.stageShake - dt * 4.5);
        S.hintTimer = Math.max(0, S.hintTimer - dt);

        // Step active 2-tap parabolic glide towards target partner
        if (S.glideAnim) {
          const g = S.glideAnim;
          const a = findNode(g.aId);
          const b = findNode(g.bId);
          if (!a || !b || isNodeBonded(a, isLab) || isNodeBonded(b, isLab)) {
            S.glideAnim = null;
          } else {
            g.t += dt;
            const u = clamp(g.t / g.dur, 0, 1);
            const ease = 1 - Math.pow(1 - u, 2.4);
            const dx = b.x - g.ax0;
            const dy = b.y - g.ay0;
            const len = Math.hypot(dx, dy) || 1;
            const arc = Math.sin(u * Math.PI) * Math.min(34, len * 0.16);
            a.x = lerp(g.ax0, b.x, ease) + (-dy / len) * arc;
            a.y = lerp(g.ay0, b.y, ease) + (dx / len) * arc;
            a.tilt = clamp(dx * 0.0005, -0.18, 0.18);
            if (Math.random() < 0.72) {
              spawnPollen(a.x, a.y, a.col, 1, false);
            }
            if (u >= 1) {
              S.glideAnim = null;
            }
          }
        }

        // Step smooth eyeGlideKey pulling bonded pair into Giuseppe's eye
        if (S.eyeGlideKey) {
          const p = activePairs[S.eyeGlideKey];
          const a = p ? findNode(p.a) : undefined;
          const b = p ? findNode(p.b) : undefined;
          if (!p || !a || !b || S.eyeLinks[S.eyeGlideKey]) {
            S.eyeGlideKey = null;
          } else {
            const kEye = 1 - Math.exp(-9.5 * dt);
            a.x = lerp(a.x, eye.x, kEye);
            a.y = lerp(a.y, eye.y, kEye);
            b.x = lerp(b.x, eye.x, kEye);
            b.y = lerp(b.y, eye.y, kEye);
            if (Math.random() < 0.65) {
              spawnPollen((a.x + b.x) / 2, (a.y + b.y) / 2, '#C59B43', 1, false);
            }
          }
        }

        for (const n of nodes) {
          if (!n.enterDone) continue;
          if (S.glideAnim && S.glideAnim.aId === n.id) continue;
          if (
            S.eyeGlideKey &&
            activePairs[S.eyeGlideKey] &&
            (activePairs[S.eyeGlideKey].a === n.id ||
              activePairs[S.eyeGlideKey].b === n.id)
          ) {
            continue;
          }
          n.prox = 0;
          if (n.drag !== null) {
            const p = pointers.get(n.drag);
            if (p) {
              const k = Math.min(1, dt * 24);
              const nx = lerp(n.x, p.x, k);
              const ny = lerp(n.y, p.y, k);
              n.vx = (nx - n.x) / Math.max(dt, 1e-3);
              n.vy = (ny - n.y) / Math.max(dt, 1e-3);
              n.x = nx;
              n.y = ny;
              n.tilt = clamp(n.vx * 0.00035, -0.16, 0.16);
              if (Math.hypot(n.vx, n.vy) > 45 && Math.random() < 0.42) {
                spawnPollen(n.x, n.y, n.col, 1, false);
              }
            }
            continue;
          }
          n.tilt *= Math.exp(-8 * dt);

          let fx = 0;
          let fy = 0;
          if (isLab) {
            const myPairKey = LAB_PAIRINGS.find(
              (p) => (p.a === n.id || p.b === n.id) && S.bonds[p.key]
            )?.key;
            if (myPairKey && S.eyeLinks[myPairKey]) {
              fx += (n.sx - n.x) * 36;
              fy += (n.sy - n.y) * 36;
            } else if (myPairKey) {
              const p = activePairs[myPairKey];
              const m = findNode(p.a === n.id ? p.b : p.a);
              if (m) {
                const dx = m.x - n.x;
                const dy = m.y - n.y;
                const d = Math.hypot(dx, dy) || 1;
                fx += (dx / d) * (d - nodeR * 3.95) * 60;
                fy += (dy / d) * (d - nodeR * 3.95) * 60;
              }
            } else {
              const tx = n.hx + Math.sin(S.time * 0.6 + n.seed) * floatAmp;
              const ty = n.hy + Math.cos(S.time * 0.5 + n.seed) * floatAmp;
              fx += (tx - n.x) * 8;
              fy += (ty - n.y) * 8;
            }
          } else {
            const key = n.pair;
            const bonded = S.bonds[key];
            const linked = S.eyeLinks[key];
            const m = partnerOf(n);

            if (linked) {
              fx += (n.sx - n.x) * 50;
              fy += (n.sy - n.y) * 50;
            } else if (bonded && m) {
              const dx = m.x - n.x;
              const dy = m.y - n.y;
              const d = Math.hypot(dx, dy) || 1;
              const rest = nodeR * 3.95;
              fx += (dx / d) * (d - rest) * 64;
              fy += (dy / d) * (d - rest) * 64;
            } else if (m) {
              const dx = m.x - n.x;
              const dy = m.y - n.y;
              const d = Math.hypot(dx, dy) || 1;
              const tx = n.hx + Math.sin(S.time * 0.6 + n.seed) * floatAmpPartner;
              const ty = n.hy + Math.cos(S.time * 0.5 + n.seed) * floatAmpPartner;
              const homeK = d < magnetR ? 0 : m.drag !== null ? 2.5 : 9;
              fx += (tx - n.x) * homeK;
              fy += (ty - n.y) * homeK;
              if (d < magnetR) {
                const p = 1 - d / magnetR;
                n.prox = p;
                const f = 720 * p * p + 65;
                fx += (dx / d) * f;
                fy += (dy / d) * f;
              }
            } else {
              const tx = n.hx + Math.sin(S.time * 0.6 + n.seed) * floatAmp;
              const ty = n.hy + Math.cos(S.time * 0.5 + n.seed) * floatAmp;
              fx += (tx - n.x) * 9;
              fy += (ty - n.y) * 9;
            }
          }

          for (const o of nodes) {
            if (o === n || !o.enterDone) continue;
            const sx = n.x - o.x;
            const sy = n.y - o.y;
            const sd = Math.hypot(sx, sy) || 1;
            const pairLinked =
              (!isLab && o.pair === n.pair && S.bonds[n.pair]) ||
              (isLab &&
                LAB_PAIRINGS.some(
                  (p) =>
                    S.bonds[p.key] &&
                    ((p.a === n.id && p.b === o.id) ||
                      (p.b === n.id && p.a === o.id))
                ));
            const min = pairLinked ? nodeR * 3.45 : nodeR * 2.25;
            if (sd < min) {
              const f = (min - sd) * 58;
              fx += (sx / sd) * f;
              fy += (sy / sd) * f;
            }
          }

          const ex = n.x - eye.x;
          const ey = n.y - eye.y;
          const de = Math.hypot(ex, ey) || 1;
          const minEye = eye.r + nodeR * 1.12;
          if (de < minEye && !isNodeBonded(n, isLab)) {
            const f = (minEye - de) * 78;
            fx += (ex / de) * f;
            fy += (ey / de) * f;
          }

          // Shy micro-drift away from non-compatible nodes while another plant is dragged close
          const activeMover = nodes.find((m) => m.drag !== null);
          if (activeMover && activeMover !== n && !isNodeBonded(n, isLab) && !isNodeBonded(activeMover, isLab)) {
            const compat = isLab
              ? LAB_PAIRINGS.some(
                  (p) =>
                    (p.a === activeMover.id && p.b === n.id) ||
                    (p.b === activeMover.id && p.a === n.id)
                )
              : n.pair === activeMover.pair;
            if (!compat) {
              const mx = n.x - activeMover.x;
              const my = n.y - activeMover.y;
              const md = Math.hypot(mx, my) || 1;
              if (md < nodeR * 3.1 && md > nodeR * 1.65) {
                const shyF = (1 - md / (nodeR * 3.1)) * 180;
                fx += (mx / md) * shyF;
                fy += (my / md) * shyF;
              }
            }
          }

          n.vx += fx * dt;
          n.vy += fy * dt;
          const damp = Math.exp(-6.5 * dt);
          n.vx *= damp;
          n.vy *= damp;
          const padX = Math.max(nodeR + 14, Math.min(50, area.w * 0.12));
          const padTop = nodeR * 0.85;
          const padBot = nodeR + 32;
          n.x = clamp(n.x + n.vx * dt, padX, Math.max(padX, area.w - padX));
          n.y = clamp(
            n.y + n.vy * dt,
            area.y + padTop,
            Math.max(area.y + padTop, area.y + area.h - padBot)
          );
        }

        for (const n of nodes) {
          if (n.drag === null) continue;
          if (isLab) {
            const bondedUnlinked = LAB_PAIRINGS.find(
              (p) =>
                (p.a === n.id || p.b === n.id) &&
                S.bonds[p.key] &&
                !S.eyeLinks[p.key]
            );
            if (bondedUnlinked) {
              const a = findNode(bondedUnlinked.a);
              const b = findNode(bondedUnlinked.b);
              if (a && b) {
                const de = Math.hypot(
                  (a.x + b.x) / 2 - eye.x,
                  (a.y + b.y) / 2 - eye.y
                );
                n.prox = Math.max(0.32, 1 - de / magnetR);
              }
            } else {
              let bestP = 0;
              for (const p of LAB_PAIRINGS) {
                if (S.bonds[p.key] || (p.a !== n.id && p.b !== n.id)) continue;
                const m = findNode(p.a === n.id ? p.b : p.a);
                if (!m) continue;
                const d = Math.hypot(m.x - n.x, m.y - n.y);
                bestP = Math.max(bestP, 1 - d / magnetR);
              }
              n.prox = clamp(bestP, 0, 1);
            }
          } else {
            const m = partnerOf(n);
            if (m && !S.bonds[n.pair]) {
              const d = Math.hypot(m.x - n.x, m.y - n.y);
              n.prox = Math.max(0.1, 1 - d / magnetR);
              m.prox = Math.max(m.prox, n.prox);
            } else if (S.bonds[n.pair] && !S.eyeLinks[n.pair]) {
              const p = activePairs[n.pair];
              const a = findNode(p.a);
              const b = findNode(p.b);
              if (a && b) {
                const de = Math.hypot(
                  (a.x + b.x) / 2 - eye.x,
                  (a.y + b.y) / 2 - eye.y
                );
                n.prox = Math.max(0.32, 1 - de / magnetR);
              }
            }
          }
        }

        if (S.anomalyCooldown <= 0) {
          for (const n of nodes) {
            const isMoving =
              n.drag !== null || (S.glideAnim !== null && S.glideAnim.aId === n.id);
            if (!isMoving || isNodeBonded(n, isLab)) continue;
            for (const o of nodes) {
              if (o === n || !o.enterDone || isNodeBonded(o, isLab)) continue;
              if (isLab) {
                const isAnyValid = LAB_PAIRINGS.some(
                  (p) =>
                    (p.a === n.id && p.b === o.id) ||
                    (p.b === n.id && p.a === o.id)
                );
                if (isAnyValid) continue;
              } else {
                if (o.pair === n.pair || S.eyeLinks[o.pair]) continue;
              }
              if (Math.hypot(n.x - o.x, n.y - o.y) < nodeR * 1.72) {
                triggerAnomaly(n, o);
                break;
              }
            }
            if (S.anomalyCooldown > 0) break;
          }
        }

        for (const k of Object.keys(activePairs)) {
          if (S.bonds[k]) {
            S.bondPop[k] = Math.min(1, (S.bondPop[k] || 0) + dt * 3.5);
          }
          const p = activePairs[k];
          const a = findNode(p.a);
          const b = findNode(p.b);
          if (!a || !b || !a.enterDone || !b.enterDone) continue;
          if (!S.bonds[k]) {
            if (Math.hypot(a.x - b.x, a.y - b.y) < nodeR * 2.75) bond(k);
          } else if (!S.eyeLinks[k]) {
            const da = Math.hypot(a.x - eye.x, a.y - eye.y);
            const db = Math.hypot(b.x - eye.x, b.y - eye.y);
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            const dm = Math.hypot(mx - eye.x, my - eye.y);
            if (
              S.time - S.bondAt[k] > 0.65 &&
              (Math.min(da, db) < eye.r + nodeR * 1.85 ||
                dm < eye.r + nodeR * 1.55)
            ) {
              linkEye(k);
            }
          }
        }
      };

      const pickHintTarget = (): HintArcTarget | null => {
        const keys = Object.keys(activePairs);
        const ordered = [
          ...keys.filter((k) => S.bonds[k] && !S.eyeLinks[k]),
          ...keys.filter((k) => !S.bonds[k]),
        ];
        for (const k of ordered) {
          const p = activePairs[k];
          const A = findNode(p.a);
          const B = findNode(p.b);
          if (!A || !B) continue;
          return {
            ax: A.x,
            ay: A.y,
            bx: B.x,
            by: B.y,
            colA: A.col,
            colB: B.col,
            bonded: Boolean(S.bonds[k]),
            linked: Boolean(S.eyeLinks[k]),
          };
        }
        return null;
      };

      const render = (dt: number) => {
        const { currentProd: prodKey, labMode: isLab } = propsRef.current;
        const reducedMotion = prefersReducedMotion();
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        if (bgCanvas) {
          ctx.drawImage(bgCanvas, 0, 0, W, H);
        } else {
          ctx.fillStyle = '#F4F1EA';
          ctx.fillRect(0, 0, W, H);
        }

        ctx.save();
        if (S.stageShake > 0 && !reducedMotion) {
          ctx.translate(
            Math.sin(S.time * 55) * 2.4 * S.stageShake,
            Math.cos(S.time * 48) * 2.0 * S.stageShake
          );
        }

        const tau = S.complete && S.climaxT !== null ? S.time - S.climaxT : 0;
        const imp = S.complete ? easeInCubic(clamp(tau / 1.15, 0, 1)) : 0;
        const accent = isLab ? '#00BFA6' : PRODUCTS[prodKey].accent;

        if (S.complete) {
          for (const n of nodes) {
            const rx = n.cx0 - eye.x;
            const ry = n.cy0 - eye.y;
            const ang = imp * Math.PI * 1.3;
            const k = 1 - imp;
            n.x = eye.x + (rx * Math.cos(ang) - ry * Math.sin(ang)) * k;
            n.y = eye.y + (rx * Math.sin(ang) + ry * Math.cos(ang)) * k;
          }
        }

        const prog = clamp(S.simShown / 99.8, 0, 1);
        if (prog > 0.01) {
          ctx.save();
          ctx.strokeStyle = '#C59B43';
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(
            eye.x,
            eye.y,
            eye.r * 1.46,
            -Math.PI / 2,
            -Math.PI / 2 + prog * Math.PI * 2
          );
          ctx.stroke();
          ctx.restore();
        }

        if (
          !S.complete &&
          Object.keys(activePairs).some((k) => S.bonds[k] && !S.eyeLinks[k])
        ) {
          const bPhase = (S.time * 0.68) % 1;
          ctx.save();
          ctx.strokeStyle = `rgba(197,155,67,${((1 - bPhase) * 0.48).toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(eye.x, eye.y, eye.r * (1.28 + bPhase * 0.72), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        for (let i = S.mandalas.length - 1; i >= 0; i--) {
          const m = S.mandalas[i];
          m.life += dt;
          if (m.life >= m.dur) {
            S.mandalas.splice(i, 1);
            continue;
          }
          const fade = m.life > m.dur - 0.6 ? (m.dur - m.life) / 0.6 : 1;
          ctx.save();
          ctx.globalAlpha = fade;
          drawMandala(
            ctx,
            m.x,
            m.y,
            m.R,
            m.accent || accent,
            Math.min(1, m.life / 0.45),
            S.time
          );
          ctx.restore();
        }

        for (let i = S.inkBlots.length - 1; i >= 0; i--) {
          const b = S.inkBlots[i];
          b.life += dt;
          if (b.life >= b.dur) {
            S.inkBlots.splice(i, 1);
            continue;
          }
          const fade = b.life > b.dur - 0.45 ? (b.dur - b.life) / 0.45 : 1;
          ctx.save();
          ctx.globalAlpha = fade;
          drawInkBlot(
            ctx,
            b.x,
            b.y,
            b.R,
            Math.min(1, b.life / 0.2),
            b.seed ?? 1
          );
          ctx.restore();
        }

        if (!S.complete || imp < 1) {
          if (!S.complete && S.hintTimer > 0) {
            drawHintArc(
              ctx,
              pickHintTarget(),
              eye.x,
              eye.y,
              accent,
              S.hintTimer,
              S.time
            );
          }
          for (const k of Object.keys(activePairs)) {
            const p = activePairs[k];
            const a = findNode(p.a);
            const b = findNode(p.b);
            if (!a || !b || !a.enterDone || !b.enterDone) continue;
            if (!S.bonds[k]) {
              if (isLab) {
                if (a.drag !== null || b.drag !== null) {
                  const pr = clamp(
                    1 - Math.hypot(a.x - b.x, a.y - b.y) / magnetR,
                    0,
                    1
                  );
                  if (pr > 0.16) {
                    drawCalligraphicLink(
                      ctx,
                      a.x,
                      a.y,
                      b.x,
                      b.y,
                      a.col,
                      b.col,
                      pr * 0.92,
                      a.seed,
                      S.time,
                      pr <= 0.35
                    );
                  }
                }
              } else {
                const pr = Math.max(a.prox, b.prox);
                if (pr > 0.14) {
                  drawCalligraphicLink(
                    ctx,
                    a.x,
                    a.y,
                    b.x,
                    b.y,
                    a.col,
                    b.col,
                    pr * 0.92,
                    a.seed,
                    S.time,
                    pr <= 0.35
                  );
                }
              }
            } else {
              drawCalligraphicLink(
                ctx,
                a.x,
                a.y,
                b.x,
                b.y,
                a.col,
                b.col,
                1 - imp,
                a.seed,
                S.time,
                false
              );
              if (!S.eyeLinks[k]) {
                drawCalligraphicLink(
                  ctx,
                  (a.x + b.x) / 2,
                  (a.y + b.y) / 2,
                  eye.x,
                  eye.y,
                  '#C59B43',
                  accent,
                  0.72,
                  a.seed + 2.1,
                  S.time,
                  true
                );
              }
            }
            if (S.eyeLinks[k]) {
              drawCalligraphicLink(
                ctx,
                a.x,
                a.y,
                eye.x,
                eye.y,
                a.col,
                accent,
                (1 - imp) * 0.94,
                b.seed,
                S.time,
                false
              );
              drawCalligraphicLink(
                ctx,
                b.x,
                b.y,
                eye.x,
                eye.y,
                b.col,
                accent,
                (1 - imp) * 0.94,
                a.seed + 1,
                S.time,
                false
              );
            }
          }
        }

        for (let i = S.sunbursts.length - 1; i >= 0; i--) {
          const s = S.sunbursts[i];
          s.life += dt;
          if (s.life >= s.dur) {
            S.sunbursts.splice(i, 1);
            continue;
          }
          const fade = s.life > s.dur - 0.45 ? (s.dur - s.life) / 0.45 : 1;
          ctx.save();
          ctx.globalAlpha = fade;
          drawSunburst(
            ctx,
            s.x,
            s.y,
            s.R,
            Math.min(1, s.life / 0.25),
            S.time
          );
          ctx.restore();
        }

        // Step & draw botanical pollen trails
        for (let i = S.pollen.length - 1; i >= 0; i--) {
          const pt = S.pollen[i];
          pt.life += dt;
          if (pt.life >= pt.dur) {
            S.pollen.splice(i, 1);
            continue;
          }
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vx *= Math.exp(-3.2 * dt);
          pt.vy *= Math.exp(-2.6 * dt);
          const aFade = Math.sin((pt.life / pt.dur) * Math.PI);
          ctx.save();
          ctx.globalAlpha = 0.72 * aFade;
          ctx.fillStyle = pt.col;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (!S.complete || imp < 1) {
          // Draw sympathetic partner aura when holding/selecting a plant for >0.85s
          const focusNode =
            nodes.find((n) => n.drag !== null) ??
            (S.selectedNodeId ? findNode(S.selectedNodeId) : undefined);
          if (
            focusNode &&
            !isNodeBonded(focusNode, isLab) &&
            (S.selectedNodeId === focusNode.id || S.holdTime > 0.85)
          ) {
            for (const cand of nodes) {
              if (cand === focusNode || isNodeBonded(cand, isLab)) continue;
              const compat = isLab
                ? LAB_PAIRINGS.some(
                    (p) =>
                      !S.bonds[p.key] &&
                      ((p.a === focusNode.id && p.b === cand.id) ||
                        (p.b === focusNode.id && p.a === cand.id))
                  )
                : cand.pair === focusNode.pair && focusNode.role === 'partner';
              if (compat) {
                const pulse = 0.5 + 0.5 * Math.sin(S.time * 4.5);
                ctx.save();
                ctx.strokeStyle = `rgba(197,155,67,${(0.24 + pulse * 0.24).toFixed(3)})`;
                ctx.lineWidth = 1.6;
                ctx.setLineDash([4, 4]);
                ctx.beginPath();
                ctx.arc(cand.x, cand.y, nodeR * (1.28 + pulse * 0.08), 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
              }
            }
          }

          if (S.selectedNodeId) {
            const sel = findNode(S.selectedNodeId);
            if (sel && !isNodeBonded(sel, isLab)) {
              ctx.save();
              ctx.translate(sel.x, sel.y);
              ctx.rotate(S.time * 1.1);
              ctx.strokeStyle = '#C59B43';
              ctx.lineWidth = 2;
              ctx.setLineDash([6, 4]);
              ctx.beginPath();
              ctx.arc(0, 0, nodeR * 1.24, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
          }

          if (
            !S.complete &&
            S.idleAct === 'lensCalibrate' &&
            S.inspectNodeId
          ) {
            const insp = findNode(S.inspectNodeId);
            if (insp) {
              const actP = clamp(S.idleActT / Math.max(0.1, S.idleActDur), 0, 1);
              const reticleFade = Math.sin(actP * Math.PI);
              ctx.save();
              ctx.translate(insp.x, insp.y);
              ctx.rotate(S.time * 0.9);
              ctx.strokeStyle = `rgba(197,155,67,${(0.62 * reticleFade).toFixed(3)})`;
              ctx.lineWidth = 1.25;
              ctx.setLineDash([4, 4]);
              ctx.beginPath();
              ctx.arc(0, 0, nodeR * 1.44, 0, Math.PI * 2);
              ctx.stroke();
              ctx.setLineDash([]);
              for (let tick = 0; tick < 4; tick++) {
                ctx.rotate(Math.PI / 2);
                ctx.beginPath();
                ctx.moveTo(nodeR * 1.32, 0);
                ctx.lineTo(nodeR * 1.56, 0);
                ctx.stroke();
              }
              ctx.restore();
            }
          }

          for (const n of nodes) {
            if (n.drag === null) {
              const isInspected =
                S.idleAct === 'lensCalibrate' && S.inspectNodeId === n.id;
              const inspScale = isInspected ? 1.04 : 1;
              drawBotanicalNode(ctx, n, {
                nodeR,
                alpha: 1 - imp * 0.75,
                scale: (1 - imp * 0.7) * inspScale,
                time: S.time,
                anomShake: S.anomShake,
                bonded: isNodeBonded(n, isLab),
                linked: isNodeLinked(n, isLab),
                complete: S.complete,
                img: cutouts[n.id],
                logicalW: W,
              });
            }
          }
          for (const n of nodes) {
            if (n.drag !== null) {
              drawBotanicalNode(ctx, n, {
                nodeR,
                alpha: 1,
                scale: 1,
                time: S.time,
                anomShake: S.anomShake,
                bonded: isNodeBonded(n, isLab),
                linked: isNodeLinked(n, isLab),
                complete: S.complete,
                img: cutouts[n.id],
                logicalW: W,
              });
            }
          }
        }

        if (!S.complete || imp < 0.85) {
          for (const k of Object.keys(activePairs)) {
            if (!S.bonds[k]) continue;
            const p = activePairs[k];
            const a = findNode(p.a);
            const b = findNode(p.b);
            if (!a || !b) continue;
            const { cx, cy } = linkControlPt(a.x, a.y, b.x, b.y, a.seed, S.time);
            const [mx, my] = quadPt(a.x, a.y, cx, cy, b.x, b.y, 0.5);
            const pT = S.bondPop[k] ?? 1;
            const pop =
              (pT < 1 ? 1 + 0.35 * Math.sin(pT * Math.PI) : 1) * (1 - imp * 0.9);
            drawWaxSeal(ctx, mx, my, 17, pop);
          }
        }

        if (!S.complete && !isLab) {
          for (const k of Object.keys(activePairs)) {
            if (S.bonds[k]) continue;
            const p = activePairs[k];
            const a = findNode(p.a);
            const b = findNode(p.b);
            if (!a || !b) continue;
            const pr = Math.max(a.prox, b.prox);
            if (pr > 0.22) {
              const mx = (a.x + b.x) / 2;
              const my = (a.y + b.y) / 2 - 26;
              const txt = `${p.resLabel} · ${Math.round(pr * 100)}%`;
              ctx.save();
              ctx.font = 'italic 600 13.5px "Fraunces", Georgia, serif';
              const tw = ctx.measureText(txt).width + 20;
              ctx.fillStyle = '#FAF8F3';
              ctx.strokeStyle = '#141210';
              ctx.lineWidth = 1;
              ctx.fillRect(mx - tw / 2, my - 11.5, tw, 23);
              ctx.strokeRect(mx - tw / 2, my - 11.5, tw, 23);
              ctx.fillStyle = '#C59B43';
              ctx.fillRect(mx - tw / 2, my + 8.5, tw * pr, 3);
              ctx.fillStyle = '#141210';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(txt, mx, my - 1);
              ctx.restore();
            }
          }
        }

        ctx.restore();

        if (S.complete) {
          const p = drawSynthesisWave(ctx, W, H, accent, tau, S.time);
          if (p > 0.35 && !S.rigFaded) {
            S.rigFaded = true;
            propsRef.current.rigRef.current?.setFaded(true);
          }
          if (p >= 1 && !S.waveOutDone) {
            S.waveOutDone = true;
            propsRef.current.onSynthesisReady(prodKey, S.anomaliesInRun === 0);
          }
        }
      };

      let last = performance.now();
      const frame = (now: number) => {
        if (disposed) return;
        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
        last = now;
        S.time += dt;

        if (S.moodTimer > 0) {
          S.moodTimer -= dt;
          if (S.moodTimer <= 0) S.forcedMood = null;
        }

        const { started: isStarted, labMode: isLab } = propsRef.current;

        if (isStarted) {
          stepEntrance(dt);
          physics(dt);
        } else {
          const floatAmp = prefersReducedMotion() ? 0.8 : 5.5;
          for (const n of nodes) {
            n.x = n.hx + Math.sin(S.time * 0.6 + n.seed) * floatAmp;
            n.y = n.hy + Math.cos(S.time * 0.5 + n.seed) * floatAmp;
          }
        }

        const draggedNode = nodes.find((n) => n.drag !== null);
        if (draggedNode) {
          S.holdTime += dt;
        } else {
          S.holdTime = 0;
        }
        const maxProx = draggedNode ? draggedNode.prox : 0;
        organicAudio.updateShimmer(maxProx, Boolean(draggedNode) && !S.complete);

        if (
          isStarted &&
          !S.complete &&
          !isLab &&
          !draggedNode &&
          S.time - S.lastDragActivityT >= 10.0 &&
          S.hintTimer <= 0
        ) {
          S.hintTimer = 2.8;
          S.lastDragActivityT = S.time - 3.5;
        }

        let anticipatingAnomaly = false;
        if (draggedNode && !isNodeBonded(draggedNode, isLab)) {
          for (const o of nodes) {
            if (o === draggedNode || !o.enterDone || isNodeBonded(o, isLab)) {
              continue;
            }
            const isCompatible = isLab
              ? LAB_PAIRINGS.some(
                  (p) =>
                    (p.a === draggedNode.id && p.b === o.id) ||
                    (p.b === draggedNode.id && p.a === o.id)
                )
              : o.pair === draggedNode.pair && !S.eyeLinks[o.pair];
            if (
              !isCompatible &&
              Math.hypot(draggedNode.x - o.x, draggedNode.y - o.y) < nodeR * 3.2
            ) {
              anticipatingAnomaly = true;
              break;
            }
          }
        }

        if (S.swirlCooldown > 0) {
          S.swirlCooldown = Math.max(0, S.swirlCooldown - dt);
        }

        // Playful cursor orbit detection around Giuseppe's eye
        const hoverNearEye =
          hoverPtr.active &&
          !draggedNode &&
          !S.complete &&
          Math.hypot(hoverPtr.x - eye.x, hoverPtr.y - eye.y) < eye.r * 1.35;

        if (hoverPtr.active && !draggedNode && !S.complete && S.swirlCooldown <= 0) {
          const distEye = Math.hypot(hoverPtr.x - eye.x, hoverPtr.y - eye.y);
          if (distEye > 18 && distEye < Math.min(W, H) * 0.42) {
            const ang = Math.atan2(hoverPtr.y - eye.y, hoverPtr.x - eye.x);
            if (S.swirlAngPrev !== null) {
              let delta = ang - S.swirlAngPrev;
              if (delta > Math.PI) delta -= Math.PI * 2;
              if (delta < -Math.PI) delta += Math.PI * 2;
              S.swirlAccum = S.swirlAccum * Math.exp(-1.4 * dt) + delta;
              if (Math.abs(S.swirlAccum) > 4.4) {
                S.swirlAccum = 0;
                S.swirlCooldown = 3.5;
                S.forcedMood = 'bonded';
                S.moodTimer = 1.35;
                S.sunbursts.push({
                  x: eye.x,
                  y: eye.y,
                  R: eye.r * 1.35,
                  life: 0,
                  dur: 1.15,
                });
                propsRef.current.rigRef.current?.triggerPlayfulSwirl?.();
                organicAudio.happyChime();
              }
            }
            S.swirlAngPrev = ang;
          } else {
            S.swirlAngPrev = null;
            S.swirlAccum *= Math.exp(-2.2 * dt);
          }
        } else {
          S.swirlAngPrev = null;
          S.swirlAccum = 0;
        }

        const cursorIdle =
          !draggedNode && (S.time - S.lastCursorMoveT >= 2.4 || !hoverPtr.active);

        if (draggedNode || S.complete || !cursorIdle) {
          if (draggedNode || S.complete) {
            S.idleAct = 'none';
            S.inspectNodeId = null;
          }
        } else if (isStarted) {
          if (S.idleAct !== 'none') {
            S.idleActT += dt;
            if (S.idleAct === 'curiousTilt' && S.inspectNodeId) {
              const nA = findNode(S.inspectNodeId);
              const partner = nA ? partnerOf(nA) : undefined;
              const focusNode =
                S.idleActT < S.idleActDur * 0.5 ? nA : (partner ?? nA);
              if (focusNode) {
                S.idleLook.x = focusNode.x;
                S.idleLook.y = focusNode.y;
              }
            } else if (S.idleAct === 'figureEight') {
              const fp = clamp(S.idleActT / Math.max(0.1, S.idleActDur), 0, 1);
              S.idleLook.x = eye.x + Math.sin(fp * Math.PI * 2) * Math.min(W * 0.22, 150);
              S.idleLook.y = eye.y + Math.sin(fp * Math.PI * 4) * Math.min(H * 0.14, 80);
            } else if (S.idleAct === 'friendlySmile') {
              S.idleLook.x = eye.x;
              S.idleLook.y = eye.y + 4;
            }
            if (S.idleActT >= S.idleActDur) {
              S.idleAct = 'none';
              S.inspectNodeId = null;
              S.nextIdleActT = 3.2 + Math.random() * 2.4;
            }
          } else {
            S.nextIdleActT -= dt;
            if (S.nextIdleActT <= 0) {
              const rot: IdleActName[] = [
                'lensCalibrate',
                'curiousTilt',
                'friendlySmile',
                'playfulSpin',
                'figureEight',
              ];
              const isSleepy = S.time - S.lastDragActivityT > 16 && Math.random() < 0.35;
              const picked: IdleActName = isSleepy
                ? 'sleepyNod'
                : rot[S.idleActIdx % rot.length];
              S.idleActIdx++;
              S.idleAct = picked;
              S.idleActT = 0;
              S.inspectNodeId = null;

              if (picked === 'lensCalibrate') {
                S.idleActDur = 2.2;
                const unlinked = nodes.filter(
                  (n) => n.enterDone && !isNodeLinked(n, isLab)
                );
                const pick =
                  unlinked[Math.floor(Math.random() * unlinked.length)] ?? nodes[0];
                if (pick) {
                  S.inspectNodeId = pick.id;
                  S.idleLook.x = pick.x;
                  S.idleLook.y = pick.y;
                  organicAudio.shutterClick();
                }
              } else if (picked === 'curiousTilt') {
                S.idleActDur = 2.4;
                const unbonded = nodes.filter(
                  (n) => n.enterDone && !isNodeBonded(n, isLab) && n.role === 'partner'
                );
                const pick = unbonded[Math.floor(Math.random() * unbonded.length)];
                if (pick) {
                  S.inspectNodeId = pick.id;
                  S.idleLook.x = pick.x;
                  S.idleLook.y = pick.y;
                }
              } else if (picked === 'playfulSpin') {
                S.idleActDur = 1.9;
                organicAudio.curiousChirp();
              } else if (picked === 'figureEight') {
                S.idleActDur = 2.9;
              } else if (picked === 'friendlySmile') {
                S.idleActDur = 2.2;
                S.idleLook.x = eye.x;
                S.idleLook.y = eye.y + 4;
              } else {
                S.idleActDur = 2.8;
              }
            }
          }
        }

        if (cursorIdle && S.idleAct === 'none' && S.time >= S.idleNextSwitchT) {
          S.idleNextSwitchT = S.time + 2.0 + Math.random() * 1.2;
          const pool = nodes.filter((n) => n.enterDone);
          if (pool.length && Math.random() < 0.72) {
            const pick = pool[Math.floor(Math.random() * pool.length)];
            S.idleLook.x = pick.x + (Math.random() - 0.5) * 16;
            S.idleLook.y = pick.y + (Math.random() - 0.5) * 12;
          } else {
            const a = Math.random() * Math.PI * 2;
            S.idleLook.x = eye.x + Math.cos(a) * Math.min(W * 0.25, 160);
            S.idleLook.y = eye.y + Math.sin(a) * Math.min(H * 0.2, 110);
          }
        }

        const lookX = draggedNode
          ? draggedNode.x
          : cursorIdle
          ? S.idleLook.x
          : hoverPtr.x;
        const lookY = draggedNode
          ? draggedNode.y
          : cursorIdle
          ? S.idleLook.y
          : hoverPtr.y;
        const analyzingDrag = Boolean(draggedNode) && maxProx > 0.22;
        const mood: EmotionName = S.complete
          ? 'synthesis'
          : S.forcedMood ||
            (anticipatingAnomaly
              ? 'suspicious'
              : analyzingDrag
              ? 'analyzing'
              : draggedNode || !cursorIdle
              ? 'curious'
              : 'idle');
        if (mood === 'analyzing' && prevMood !== 'analyzing') {
          organicAudio.shutterClick();
        }
        prevMood = mood;

        const pupilBoost =
          draggedNode && maxProx > 0.55 && !anticipatingAnomaly ? 0.14 : 0;
        const focusColor = draggedNode ? draggedNode.col : '#E8CE82';
        const idleActP =
          S.idleAct !== 'none'
            ? clamp(S.idleActT / Math.max(0.1, S.idleActDur), 0, 1)
            : 0;
        propsRef.current.rigRef.current?.update(
          dt,
          mood,
          lookX,
          lookY,
          S.time,
          pupilBoost,
          focusColor,
          S.idleAct,
          idleActP,
          hoverNearEye
        );

        render(dt);
        updateHud(dt);
        rafId = requestAnimationFrame(frame);
      };

      const toLocal = (e: PointerEvent) => {
        const r = cvs.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      };

      const onWindowPointerMove = (e: PointerEvent) => {
        const p = toLocal(e);
        hoverPtr.x = p.x;
        hoverPtr.y = p.y;
        hoverPtr.active = true;
        S.lastCursorMoveT = S.time;
      };

      const onWindowPointerLeave = () => {
        hoverPtr.active = false;
      };

      const triggerEyePokeReaction = () => {
        const { currentProd: prodKey, labMode: isLab } = propsRef.current;
        const bondedUnlinkedKey = Object.keys(activePairs).find(
          (k) => S.bonds[k] && !S.eyeLinks[k]
        );
        if (bondedUnlinkedKey) {
          S.eyeGlideKey = bondedUnlinkedKey;
          organicAudio.pickup(4);
          return;
        }

        propsRef.current.rigRef.current?.triggerPlayfulSwirl?.();
        organicAudio.curiousChirp();
        spawnPollen(eye.x, eye.y, '#C59B43', 14, true);
        S.sunbursts.push({
          x: eye.x,
          y: eye.y,
          R: eye.r * 1.2,
          life: 0,
          dur: 1.0,
        });

        const prod = PRODUCTS[prodKey];
        const missing = Object.values(prod.pairs).find(
          (p) => !S.bonds[Object.keys(prod.pairs).find((k) => prod.pairs[k] === p) ?? '']
        );
        const quips = isLab
          ? [
              {
                quote: '«¿Cosquillas en el astrolabio? Aquí conviven 8 plantas del códice.»',
                sub: 'Cruza ingredientes que compartan familia molecular.',
              },
              {
                quote: '«Toca una planta y luego otra para lanzar un enlace directo.»',
                sub: `Descubiertas ${S.labDiscovered.size} de ${LAB_PAIRINGS.length} sinergias.`,
              },
            ]
          : [
              {
                quote: missing
                  ? `«¿Buscas pistas? En ${prod.sku} aún falta sellar ${missing.axisLabel.toLowerCase()}.»`
                  : `«¡Ya tienes parejas selladas! Arrástralas o toca su sello rojo para absorberlas.»`,
                sub: 'Toca un ingrediente para leer su molécula clave.',
              },
              {
                quote: `«Ojo clínico: hay 1 ingrediente distractor infiltrado en ${prod.sku}.»`,
                sub: 'Giuseppe cruza moléculas inesperadas, no sustituciones obvias.',
              },
            ];
        const pick = quips[S.eyeQuipIdx % quips.length];
        S.eyeQuipIdx++;
        propsRef.current.onMarginalia({
          tag: 'Ojo de Giuseppe',
          stampText: 'En línea',
          stampTone: 'neutral',
          pills: [isLab ? 'Lab Libre' : prod.sku],
          quote: pick.quote,
          sub: pick.sub,
          actionLabel: 'Cómo piensa Giuseppe →',
          durationMs: 5500,
        });
      };

      const onCanvasPointerDown = (e: PointerEvent) => {
        if (!propsRef.current.started || S.complete) return;
        organicAudio.init();
        const p = toLocal(e);
        hoverPtr.x = p.x;
        hoverPtr.y = p.y;
        hoverPtr.active = true;
        S.lastCursorMoveT = S.time;
        S.lastDragActivityT = S.time;

        const isLab = propsRef.current.labMode;
        let best: SimNode | null = null;
        let bd = Infinity;
        for (const n of nodes) {
          if (!n.enterDone || n.drag !== null || isNodeLinked(n, isLab)) {
            continue;
          }
          const d = Math.hypot(n.x - p.x, n.y - p.y);
          if (d < hitR && d < bd) {
            bd = d;
            best = n;
          }
        }
        if (!best) {
          // Check if user tapped a bonded pair's crimson wax seal to send it to Giuseppe
          for (const k of Object.keys(activePairs)) {
            if (!S.bonds[k] || S.eyeLinks[k]) continue;
            const pair = activePairs[k];
            const a = findNode(pair.a);
            const b = findNode(pair.b);
            if (a && b) {
              const mx = (a.x + b.x) / 2;
              const my = (a.y + b.y) / 2;
              if (Math.hypot(p.x - mx, p.y - my) < 34) {
                S.eyeGlideKey = k;
                organicAudio.pickup(2);
                return;
              }
            }
          }
          if (Math.hypot(p.x - eye.x, p.y - eye.y) < eye.r * 1.28) {
            triggerEyePokeReaction();
          }
          return;
        }
        e.preventDefault();
        try {
          cvs.setPointerCapture(e.pointerId);
        } catch {
          // Ignore pointer capture errors on synthetic or unsupported events.
        }
        tapCandidate = {
          pointerId: e.pointerId,
          x: p.x,
          y: p.y,
          t: S.time,
          nodeId: best.id,
        };
        pointers.set(e.pointerId, p);
        best.drag = e.pointerId;
        const noteIdx = nodes.indexOf(best);
        organicAudio.pickup(noteIdx >= 0 ? noteIdx : 0);
      };

      const onCanvasPointerMove = (e: PointerEvent) => {
        if (!pointers.has(e.pointerId)) return;
        const p = toLocal(e);
        pointers.set(e.pointerId, p);
      };

      const releasePointer = (e: PointerEvent) => {
        const hadPointer = pointers.has(e.pointerId);
        const isLab = propsRef.current.labMode;
        let handledTap = false;

        if (
          e.type === 'pointerup' &&
          tapCandidate &&
          tapCandidate.pointerId === e.pointerId
        ) {
          const p = toLocal(e);
          const moved = Math.hypot(p.x - tapCandidate.x, p.y - tapCandidate.y);
          if (S.time - tapCandidate.t < 0.28 && moved < 10) {
            const n = findNode(tapCandidate.nodeId);
            const meta = CUTOUT_META[tapCandidate.nodeId];
            if (n && meta) {
              handledTap = true;
              if (isNodeBonded(n, isLab) && !isNodeLinked(n, isLab)) {
                const bKey = isLab
                  ? LAB_PAIRINGS.find(
                      (pair) =>
                        (pair.a === n.id || pair.b === n.id) &&
                        S.bonds[pair.key] &&
                        !S.eyeLinks[pair.key]
                    )?.key
                  : n.pair;
                if (bKey) {
                  S.eyeGlideKey = bKey;
                  S.selectedNodeId = null;
                }
              } else if (S.selectedNodeId && S.selectedNodeId !== n.id) {
                const prev = findNode(S.selectedNodeId);
                S.selectedNodeId = null;
                if (prev && !isNodeBonded(prev, isLab)) {
                  S.glideAnim = {
                    aId: prev.id,
                    bId: n.id,
                    ax0: prev.x,
                    ay0: prev.y,
                    t: 0,
                    dur: 0.28,
                  };
                }
              } else if (S.selectedNodeId === n.id) {
                S.selectedNodeId = null;
              } else {
                S.selectedNodeId = n.id;
                propsRef.current.onMarginalia({
                  tag: `${n.fig} · ${meta.latin}`,
                  stampText: meta.sub,
                  stampTone: 'neutral',
                  ingImg: n.id,
                  pills: [meta.sub, meta.molecule],
                  quote: `«${meta.name}: ${meta.why}»`,
                  sub: 'Toca otra planta para cruzarlas, o arrástrala directamente.',
                  durationMs: 6000,
                });
              }
            }
          }
          tapCandidate = null;
        } else if (tapCandidate && tapCandidate.pointerId === e.pointerId) {
          tapCandidate = null;
        }

        if (!hadPointer) return;
        pointers.delete(e.pointerId);
        for (let idx = 0; idx < nodes.length; idx++) {
          const n = nodes[idx];
          if (n.drag === e.pointerId) {
            n.drag = null;
            n.vx *= 0.4;
            n.vy *= 0.4;
            if (!handledTap && !isNodeBonded(n, isLab)) {
              S.selectedNodeId = null;
              organicAudio.putDown(idx);
            }
          }
        }
      };

      const onContextMenu = (e: MouseEvent) => e.preventDefault();

      const onResize = () => {
        window.clearTimeout(resizeT);
        resizeT = window.setTimeout(layoutPositions, 80);
      };

      const onOrientationChange = () => {
        window.clearTimeout(orientT);
        orientT = window.setTimeout(layoutPositions, 250);
      };

      controlsRef.current = {
        initLevelState,
        onGameStart: () => {
          S.lastCursorMoveT = S.time;
          S.lastDragActivityT = S.time;
          triggerStaggeredEntrance();
        },
        triggerHint,
        selectKeyboardNode,
        integrateBondedToEye,
      };

      initLevelState(propsRef.current.started);

      window.addEventListener('pointermove', onWindowPointerMove, {
        passive: true,
      });
      window.addEventListener('pointerleave', onWindowPointerLeave);
      cvs.addEventListener('pointerdown', onCanvasPointerDown, {
        passive: false,
      });
      cvs.addEventListener('pointermove', onCanvasPointerMove);
      cvs.addEventListener('pointerup', releasePointer);
      cvs.addEventListener('pointercancel', releasePointer);
      cvs.addEventListener('lostpointercapture', releasePointer);
      document.addEventListener('contextmenu', onContextMenu);
      window.addEventListener('resize', onResize);
      window.addEventListener('orientationchange', onOrientationChange);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          if (!disposed) layoutPositions();
        });
      }
      const mastElObs = document.getElementById('masthead');
      const botElObs = document.getElementById('bottomBar');
      const chromeRo =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(onResize)
          : null;
      if (chromeRo) {
        if (mastElObs) chromeRo.observe(mastElObs);
        if (botElObs) chromeRo.observe(botElObs);
      }

      rafId = requestAnimationFrame(frame);

      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        window.clearTimeout(resizeT);
        window.clearTimeout(orientT);
        window.clearTimeout(labCompleteT);
        controlsRef.current = null;
        chromeRo?.disconnect();
        window.removeEventListener('pointermove', onWindowPointerMove);
        window.removeEventListener('pointerleave', onWindowPointerLeave);
        cvs.removeEventListener('pointerdown', onCanvasPointerDown);
        cvs.removeEventListener('pointermove', onCanvasPointerMove);
        cvs.removeEventListener('pointerup', releasePointer);
        cvs.removeEventListener('pointercancel', releasePointer);
        cvs.removeEventListener('lostpointercapture', releasePointer);
        document.removeEventListener('contextmenu', onContextMenu);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('orientationchange', onOrientationChange);
      };
    }, []);

    useEffect(() => {
      const prev = prevPropsRef.current;
      if (!prev) {
        prevPropsRef.current = { prod: currentProd, lab: labMode, started };
        return;
      }
      const prodOrLabChanged =
        prev.prod !== currentProd || prev.lab !== labMode;
      const justStarted = !prev.started && started;
      prevPropsRef.current = { prod: currentProd, lab: labMode, started };

      if (prodOrLabChanged) {
        propsRef.current.rigRef.current?.triggerSwitchPulse();
        controlsRef.current?.initLevelState(true);
      } else if (justStarted) {
        controlsRef.current?.onGameStart();
      }
    }, [currentProd, labMode, started]);

    return (
      <canvas
        ref={canvasRef}
        id="stage"
        aria-label="Lienzo alquímico de Giuseppe"
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100dvh',
          display: 'block',
          touchAction: 'none',
        }}
      />
    );
  }
);


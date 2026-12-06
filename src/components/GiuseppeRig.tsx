import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { PRODUCTS } from '../data/catalog';
import type {
  EmotionName,
  IdleActName,
  ProductKey,
  RigHandle,
} from '../types/giuseppe';

interface SpringVar {
  x: number;
  v: number;
}

type RgbTuple = [number, number, number];

interface EmotionParams {
  cheek: number;
  pupil: number;
  ringSpd: number;
  irisY: number;
  shutter: number;
  wob: number;
  happy: number;
}

const EMOTIONS: Record<EmotionName, EmotionParams> = {
  idle: { cheek: 0.0, pupil: 1.08, ringSpd: 1.0, irisY: 1.0, shutter: 0.06, wob: 0, happy: 0.04 },
  curious: { cheek: 0.0, pupil: 1.2, ringSpd: 1.6, irisY: 1.03, shutter: 0.03, wob: 0, happy: 0.04 },
  suspicious: { cheek: 0.0, pupil: 0.9, ringSpd: -1.6, irisY: 0.92, shutter: 0.16, wob: 0, happy: 0.0 },
  analyzing: { cheek: 0.14, pupil: 1.22, ringSpd: 4.8, irisY: 1.04, shutter: 0.03, wob: 0, happy: 0.12 },
  bonded: { cheek: 0.72, pupil: 1.22, ringSpd: 2.5, irisY: 0.96, shutter: 0.14, wob: 0, happy: 0.65 },
  synthesis: { cheek: 0.94, pupil: 1.32, ringSpd: 3.8, irisY: 0.96, shutter: 0.16, wob: 0, happy: 1.0 },
  anomaly: { cheek: 0.0, pupil: 0.76, ringSpd: -3.2, irisY: 1.02, shutter: 0.26, wob: 1, happy: 0.0 },
};

interface RigState {
  eyeX: number;
  eyeY: number;
  gazeX: SpringVar;
  gazeY: SpringVar;
  cheek: SpringVar;
  pupil: SpringVar;
  irisY: SpringVar;
  shutter: SpringVar;
  happy: SpringVar;
  sx: SpringVar;
  sy: SpringVar;
  lidY: SpringVar;
  lidRot: SpringVar;
  headTilt: SpringVar;
  floatY: SpringVar;
  ringBurst: number;
  dizzyT: number;
  ringAng: number;
  blinkT: number;
  blinkDur: number;
  doubleBlink: number;
  blinkGap: number;
  nextBlink: number;
  moodTimer: number;
  forcedMood: EmotionName | null;
  nodT: number;
  shakeT: number;
  switchPulse: number;
  introScale: SpringVar;
  scanAng: number;
  scanOpacity: number;
  irisRgb0: RgbTuple;
  irisRgb1: RgbTuple;
  glintRgb: RgbTuple;
}

const clamp = (v: number, a: number, b: number): number =>
  Math.max(a, Math.min(b, v));

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

const spring = (
  s: SpringVar,
  target: number,
  k = 0.14,
  d = 0.72
): number => {
  s.v = (s.v + (target - s.x) * k) * d;
  s.x += s.v;
  return s.x;
};

const hexToRgb = (hex: string): RgbTuple => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const rgbCss = (c: RgbTuple): string =>
  `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`;

export interface GiuseppeRigProps {
  currentProd: ProductKey;
  labMode: boolean;
}

export const GiuseppeRig = forwardRef<RigHandle, GiuseppeRigProps>(
  function GiuseppeRig({ currentProd, labMode }, ref) {
    const [ringLoaded, setRingLoaded] = useState(false);

    const propsRef = useRef({ currentProd, labMode });
    propsRef.current = { currentProd, labMode };

    const svgRef = useRef<SVGSVGElement | null>(null);
    const ringWrapRef = useRef<SVGGElement | null>(null);
    const ringRef = useRef<SVGGElement | null>(null);
    const housingRef = useRef<SVGGElement | null>(null);
    const frameOilWrapRef = useRef<SVGGElement | null>(null);
    const blinkGateRef = useRef<SVGGElement | null>(null);
    const irisRef = useRef<SVGGElement | null>(null);
    const irisStop0Ref = useRef<SVGStopElement | null>(null);
    const irisStop1Ref = useRef<SVGStopElement | null>(null);
    const digitalGridRef = useRef<SVGGElement | null>(null);
    const pupilDotRef = useRef<SVGCircleElement | null>(null);
    const pupilRef = useRef<SVGGElement | null>(null);
    const scanTickRef = useRef<SVGGElement | null>(null);
    const upperLidRef = useRef<SVGGElement | null>(null);
    const cheekRef = useRef<SVGGElement | null>(null);
    const glintsRef = useRef<SVGGElement | null>(null);
    const glintAccentRef = useRef<SVGCircleElement | null>(null);
    const happyGlintsRef = useRef<SVGGElement | null>(null);
    const bladeRefs = useRef<(SVGGElement | null)[]>([]);

    const rigStateRef = useRef<RigState>({
      eyeX: 0,
      eyeY: 0,
      gazeX: { x: 0, v: 0 },
      gazeY: { x: 0, v: 0 },
      cheek: { x: 0, v: 0 },
      pupil: { x: 1, v: 0 },
      irisY: { x: 1, v: 0 },
      shutter: { x: 0.06, v: 0 },
      happy: { x: 0, v: 0 },
      sx: { x: 1, v: 0 },
      sy: { x: 1, v: 0 },
      lidY: { x: -22, v: 0 },
      lidRot: { x: 0, v: 0 },
      headTilt: { x: 0, v: 0 },
      floatY: { x: 0, v: 0 },
      ringBurst: 0,
      dizzyT: 0,
      ringAng: 0,
      blinkT: 0,
      blinkDur: 0.26,
      doubleBlink: 0,
      blinkGap: 0,
      nextBlink: 3.8,
      moodTimer: 0,
      forcedMood: null,
      nodT: 0,
      shakeT: 0,
      switchPulse: 0,
      introScale: { x: 1, v: 0 },
      scanAng: 0,
      scanOpacity: 0,
      irisRgb0: hexToRgb('#00BFA6'),
      irisRgb1: hexToRgb('#38BDF8'),
      glintRgb: hexToRgb('#E8CE82'),
    });

    useEffect(() => {
      rigStateRef.current.forcedMood = null;
      rigStateRef.current.moodTimer = 0;
    }, [currentProd, labMode]);

    useImperativeHandle(
      ref,
      () => ({
        layout(x: number, y: number, rigSz: number) {
          const s = rigStateRef.current;
          s.eyeX = x;
          s.eyeY = y;
          const svg = svgRef.current;
          if (!svg) return;
          svg.style.left = `${x}px`;
          svg.style.top = `${y}px`;
          svg.style.width = `${rigSz}px`;
          svg.style.height = `${rigSz}px`;
        },

        triggerBond(isSynthesis = false) {
          const s = rigStateRef.current;
          if (isSynthesis) {
            s.forcedMood = 'synthesis';
            s.moodTimer = 2.6;
            s.sx.v += 0.18;
            s.sy.v -= 0.18;
          } else {
            s.forcedMood = 'bonded';
            s.moodTimer = 1.6;
            s.blinkDur = 0.22;
            s.blinkT = 0.22;
            s.doubleBlink = 1;
            s.nodT = 0.52;
            s.sx.v += 0.14;
            s.sy.v -= 0.14;
          }
        },

        triggerAnomaly() {
          const s = rigStateRef.current;
          s.forcedMood = 'anomaly';
          s.moodTimer = 0.95;
          s.shakeT = 0.55;
          s.sy.v -= 0.24;
          s.sx.v += 0.16;
        },

        triggerSwitchPulse() {
          const s = rigStateRef.current;
          s.switchPulse = 1.0;
          s.forcedMood = null;
          s.moodTimer = 0;
        },

        triggerPlayfulSwirl() {
          const s = rigStateRef.current;
          s.dizzyT = 1.45;
          s.ringBurst = 5.8;
          s.forcedMood = 'bonded';
          s.moodTimer = 1.35;
          s.nodT = 0.48;
          s.sx.v += 0.12;
          s.sy.v -= 0.12;
        },

        setFaded(faded: boolean) {
          svgRef.current?.classList.toggle('faded', faded);
        },

        update(
          dt: number,
          emotion: EmotionName,
          targetX: number,
          targetY: number,
          tNow: number,
          pupilBoost = 0,
          focusColor = '#E8CE82',
          idleAct: IdleActName = 'none',
          idleActP = 0,
          hoverNearEye = false
        ) {
          const s = rigStateRef.current;
          const { currentProd: prod, labMode: isLab } = propsRef.current;

          if (s.moodTimer > 0) {
            s.moodTimer -= dt;
            if (s.moodTimer <= 0) s.forcedMood = null;
          }

          const activeEmotion: EmotionName =
            emotion === 'synthesis' ? 'synthesis' : (s.forcedMood ?? emotion);

          // Smooth iris RGB morphing
          const targetA = hexToRgb(isLab ? '#00BFA6' : PRODUCTS[prod].accent);
          const targetB = hexToRgb(isLab ? '#C59B43' : PRODUCTS[prod].accent2);
          const targetG = hexToRgb(focusColor);
          const k = 1 - Math.exp(-5.5 * dt);
          const kg = 1 - Math.exp(-8.0 * dt);
          for (let i = 0; i < 3; i++) {
            s.irisRgb0[i] = lerp(s.irisRgb0[i], targetA[i], k);
            s.irisRgb1[i] = lerp(s.irisRgb1[i], targetB[i], k);
            s.glintRgb[i] = lerp(s.glintRgb[i], targetG[i], kg);
          }
          irisStop0Ref.current?.setAttribute('stop-color', rgbCss(s.irisRgb0));
          irisStop1Ref.current?.setAttribute('stop-color', rgbCss(s.irisRgb1));
          pupilDotRef.current?.setAttribute('fill', rgbCss(s.irisRgb1));
          glintAccentRef.current?.setAttribute('fill', rgbCss(s.glintRgb));

          const reducedMotion = Boolean(
            window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
          );

          const e = EMOTIONS[activeEmotion] || EMOTIONS.idle;
          const dx = targetX - s.eyeX;
          const dy = targetY - s.eyeY;
          const dist = Math.hypot(dx, dy) || 1;
          const ang = Math.atan2(dy, dx);
          const minDim = Math.min(
            window.innerWidth || 1024,
            window.innerHeight || 768
          );
          const reach = Math.min(1, dist / Math.max(110, minDim * 0.26));
          const rCurve = Math.pow(reach, 0.72);

          if (s.switchPulse > 0) {
            s.switchPulse = Math.max(0, s.switchPulse - dt * 1.9);
          }
          if (s.ringBurst > 0) {
            s.ringBurst = Math.max(0, s.ringBurst - dt * 3.8);
          }
          if (s.dizzyT > 0) {
            s.dizzyT = Math.max(0, s.dizzyT - dt);
          }

          // Idle & playful expressive modifiers (only active when calm/curious)
          const canExpressIdle =
            !reducedMotion &&
            !s.forcedMood &&
            (activeEmotion === 'idle' || activeEmotion === 'curious');
          const act = canExpressIdle ? idleAct : 'none';
          const p = clamp(idleActP, 0, 1);

          let actPupil = 0;
          let actShutter = 0;
          let actCheek = 0;
          let actHappy = 0;
          let actScan = 0;
          let actLidY = 0;
          let actLidRot = 0;
          let actHeadTilt = Math.cos(tNow * 0.95) * (reducedMotion ? 0 : 1.35);
          let actFloatY = reducedMotion ? 0 : Math.sin(tNow * 1.45) * 3.1;
          let actRingExtra = 0;
          let actGridMul = -0.6;

          if (act === 'lensCalibrate') {
            const bell = Math.sin(p * Math.PI);
            actPupil = Math.sin(p * Math.PI * 2) * 0.24;
            actShutter = bell * 0.19;
            actScan = bell * 0.88;
            actHeadTilt = -4.6 * bell;
          } else if (act === 'curiousTilt') {
            const bell = Math.sin(p * Math.PI);
            actHeadTilt = 8.8 * bell;
            actLidY = 4.2 * bell;
            actLidRot = 5.4 * bell;
            actPupil = 0.15 * bell;
          } else if (act === 'playfulSpin') {
            const bell = Math.sin(p * Math.PI);
            if (p < 0.16 && Math.abs(s.sx.v) < 0.02) {
              s.sx.v += 0.035;
              s.sy.v -= 0.035;
            }
            actRingExtra = bell * 5.4;
            actGridMul = -1.35;
            actFloatY -= 5.5 * bell;
            actPupil = 0.14 * bell;
          } else if (act === 'figureEight') {
            actHeadTilt = Math.sin(p * Math.PI * 2) * 5.0;
            actFloatY += Math.sin(p * Math.PI * 4) * -3.5;
            actPupil = 0.12;
          } else if (act === 'friendlySmile') {
            const bell = Math.sin(p * Math.PI);
            actCheek = 0.64 * bell;
            actHappy = 0.45 * bell;
            actFloatY -= 2.8 * bell;
          } else if (act === 'sleepyNod') {
            if (p < 0.72) {
              const dP = p / 0.72;
              actLidY = 13.0 * dP;
              actFloatY += 6.2 * dP;
              actShutter = 0.12 * dP;
            } else {
              const wP = (p - 0.72) / 0.28;
              const wakeBell = Math.sin(wP * Math.PI);
              actFloatY -= 4.2 * wakeBell;
              actPupil = 0.18 * wakeBell;
            }
          }

          if (hoverNearEye && !reducedMotion) {
            actCheek = Math.max(actCheek, 0.36);
            actPupil += 0.14;
            actHeadTilt += 3.2;
          }

          const gx = spring(
            s.gazeX,
            Math.cos(ang) * 20 * rCurve,
            0.26,
            0.68
          );
          const gy = spring(
            s.gazeY,
            Math.sin(ang) * 13.5 * rCurve,
            0.26,
            0.68
          );
          const cheek = spring(s.cheek, Math.max(e.cheek, actCheek), 0.15, 0.72);
          const pupil = spring(
            s.pupil,
            e.pupil + pupilBoost + actPupil + s.switchPulse * 0.26,
            0.16,
            0.72
          );
          // Mechanical 8-blade iris shutter + blink cadence
          s.nextBlink -= dt;
          if (s.nextBlink <= 0) {
            s.blinkDur = 0.26;
            s.blinkT = 0.26;
            s.nextBlink = 3.2 + Math.random() * 2.2;
          }
          if (s.blinkT > 0) {
            s.blinkT = Math.max(0, s.blinkT - dt);
            if (s.blinkT === 0 && s.doubleBlink > 0) {
              s.blinkGap = 0.08;
            }
          } else if (s.blinkGap > 0) {
            s.blinkGap = Math.max(0, s.blinkGap - dt);
            if (s.blinkGap === 0 && s.doubleBlink > 0) {
              s.doubleBlink--;
              s.blinkDur = 0.22;
              s.blinkT = 0.22;
            }
          }
          const blinkCurve =
            s.blinkT > 0
              ? Math.pow(Math.sin((s.blinkT / Math.max(0.01, s.blinkDur)) * Math.PI), 0.72)
              : 0;
          const shutTarget = Math.max(
            e.shutter +
              actShutter +
              Math.sin(tNow * 1.7) * 0.015 +
              Math.sin(s.switchPulse * Math.PI) * 0.38,
            blinkCurve
          );
          const kShut = s.blinkT > 0 ? 0.48 : 0.2;
          const dShut = s.blinkT > 0 ? 0.58 : 0.72;
          const shut = spring(s.shutter, clamp(shutTarget, 0, 1), kShut, dShut);
          const happyAmt = spring(s.happy, Math.max(e.happy, actHappy), 0.14, 0.72);
          const enterSc = spring(
            s.introScale,
            hoverNearEye && !reducedMotion ? 1.045 : 1,
            0.14,
            0.68
          );
          const iy = spring(s.irisY, e.irisY, 0.22, 0.68);
          const headTilt = spring(s.headTilt, actHeadTilt, 0.12, 0.74);
          const floatY = spring(s.floatY, actFloatY, 0.12, 0.76);

          s.ringAng +=
            dt * (0.14 * (e.ringSpd + actRingExtra + s.ringBurst) + s.switchPulse * 3.2);
          const deg = ((s.ringAng * 180) / Math.PI) % 360;
          const breath =
            1 +
            (reducedMotion ? 0 : Math.sin(tNow * 1.9) * 0.014) +
            happyAmt * 0.035;
          const wobAng =
            !reducedMotion && e.wob ? Math.sin(tNow * 22) * 4.2 : 0;

          // Radial iris scanner in analyzing or lensCalibrate mode
          const isScan = activeEmotion === 'analyzing';
          const targetScan = isScan ? 0.92 : actScan;
          s.scanOpacity +=
            (targetScan - s.scanOpacity) * (1 - Math.exp(-10 * dt));
          s.scanAng = (s.scanAng + dt * 210) % 360;
          if (scanTickRef.current) {
            scanTickRef.current.style.opacity = s.scanOpacity.toFixed(3);
            scanTickRef.current.setAttribute(
              'transform',
              `rotate(${s.scanAng.toFixed(1)})`
            );
          }

          const happyBounceY =
            !reducedMotion && happyAmt > 0.02
              ? -Math.abs(Math.sin(tNow * 9.5)) * 5.2 * happyAmt
              : 0;
          const happyTilt =
            !reducedMotion && happyAmt > 0.02
              ? Math.sin(tNow * 7.5) * 4.2 * happyAmt
              : 0;

          // Squash & Stretch physical bounce
          const sx = spring(s.sx, 1, 0.22, 0.66);
          const sy = spring(s.sy, 1, 0.22, 0.66);

          // Approval nod & rejection head-shake
          if (s.nodT > 0) s.nodT = Math.max(0, s.nodT - dt);
          if (s.shakeT > 0) s.shakeT = Math.max(0, s.shakeT - dt);
          const nodY =
            !reducedMotion && s.nodT > 0
              ? Math.sin((s.nodT / 0.52) * Math.PI * 4) * 6.5 * (s.nodT / 0.52)
              : 0;
          const shakeX =
            !reducedMotion && s.shakeT > 0
              ? Math.sin((s.shakeT / 0.55) * Math.PI * 5) *
                9.0 *
                (s.shakeT / 0.55)
              : 0;

          // Asymmetric upper eyelid hood + sympathetic blink dip
          const baseLidY =
            activeEmotion === 'suspicious'
              ? 10
              : activeEmotion === 'analyzing'
                ? -8
                : -22 + actLidY;
          const tgtLidY = baseLidY + blinkCurve * 7;
          const tgtLidRot =
            activeEmotion === 'suspicious'
              ? targetX < s.eyeX
                ? -6.5
                : 6.5
              : actLidRot;
          const lidY = spring(s.lidY, tgtLidY, 0.2, 0.7);
          const lidRot = spring(s.lidRot, tgtLidRot, 0.2, 0.7);

          if (svgRef.current) {
            svgRef.current.style.transform = `translate(calc(-50% + ${shakeX.toFixed(2)}px), calc(-50% + ${(floatY + happyBounceY + nodY).toFixed(2)}px)) rotate(${(headTilt + wobAng + happyTilt).toFixed(2)}deg) scale(${(enterSc * sx).toFixed(4)}, ${(enterSc * sy).toFixed(4)})`;
          }

          ringWrapRef.current?.setAttribute(
            'transform',
            `translate(${(gx * 0.09).toFixed(2)} ${(gy * 0.09).toFixed(2)})`
          );
          ringRef.current?.setAttribute(
            'transform',
            `translate(110 110) rotate(${deg.toFixed(2)})`
          );

          const housingTf = `translate(${(gx * 0.16).toFixed(2)} ${(gy * 0.14).toFixed(2)}) scale(${breath.toFixed(4)})`;
          housingRef.current?.setAttribute('transform', housingTf);
          frameOilWrapRef.current?.setAttribute('transform', housingTf);

          if (blinkGateRef.current) {
            blinkGateRef.current.style.transform = `scaleY(${iy.toFixed(3)})`;
          }

          irisRef.current?.setAttribute(
            'transform',
            `translate(${(110 + gx).toFixed(2)} ${(110 + gy).toFixed(2)})`
          );
          digitalGridRef.current?.setAttribute(
            'transform',
            `rotate(${(deg * actGridMul).toFixed(2)})`
          );
          pupilRef.current?.setAttribute(
            'transform',
            `translate(${(gx * 0.28).toFixed(2)} ${(gy * 0.28).toFixed(2)}) scale(${pupil.toFixed(3)})`
          );
          upperLidRef.current?.setAttribute(
            'transform',
            `translate(0 ${lidY.toFixed(2)}) rotate(${lidRot.toFixed(2)} 110 44)`
          );
          cheekRef.current?.setAttribute(
            'transform',
            `translate(0 ${(38 - cheek * 36).toFixed(2)})`
          );
          if (glintsRef.current) {
            glintsRef.current.style.opacity = clamp(1 - shut * 1.25, 0, 1).toFixed(3);
            glintsRef.current.setAttribute(
              'transform',
              `translate(${(gx * 0.45).toFixed(2)} ${(gy * 0.45).toFixed(2)})`
            );
          }

          const starOpacity = clamp(happyAmt * 1.15, 0, 1);
          const starScale =
            0.72 + happyAmt * 0.36 + Math.sin(tNow * 8.0) * 0.08 * happyAmt;
          if (happyGlintsRef.current) {
            happyGlintsRef.current.style.opacity = starOpacity.toFixed(3);
            happyGlintsRef.current.setAttribute(
              'transform',
              `translate(${(gx * 0.25).toFixed(2)} ${(gy * 0.25).toFixed(2)}) scale(${starScale.toFixed(3)})`
            );
          }

          const alphaDeg = -108 + clamp(shut, 0, 1) * 94;
          for (let i = 0; i < 8; i++) {
            bladeRefs.current[i]?.setAttribute(
              'transform',
              `rotate(${alphaDeg.toFixed(2)})`
            );
          }
        },
      }),
      []
    );

    return (
      <svg
        ref={svgRef}
        id="giuseppe-rig"
        viewBox="0 0 220 220"
        role="img"
        aria-label="El Ojo de Giuseppe"
        style={{ overflow: 'visible' }}
      >
        <defs>
          <clipPath id="g-aperture-clip">
            <path
              id="g-aperture-path"
              d="M46 110 A64 44 0 1 0 174 110 A64 44 0 1 0 46 110 Z"
            />
          </clipPath>

          <radialGradient id="g-iris-mask-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="66%" stopColor="#ffffff" />
            <stop offset="85%" stopColor="#9a9a9a" />
            <stop offset="100%" stopColor="#000000" />
          </radialGradient>

          <mask id="g-iris-fade-mask">
            <circle cx="0" cy="0" r="66" fill="url(#g-iris-mask-grad)" />
          </mask>

          <radialGradient id="g-socket-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0E0D0C" stopOpacity="0" />
            <stop offset="64%" stopColor="#0E0D0C" stopOpacity="0" />
            <stop offset="84%" stopColor="#0E0D0C" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#141210" stopOpacity="0.76" />
          </radialGradient>

          <filter
            id="soft-cornea-glow"
            x="-50%"
            y="-50%"
            width="200%"
            height="200%"
          >
            <feGaussianBlur stdDeviation="3.2" />
          </filter>

          <filter id="oil-grain" x="-8%" y="-8%" width="116%" height="116%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.11"
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="0.9"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          <radialGradient id="g-iris-enamel" cx="42%" cy="38%" r="60%">
            <stop
              ref={irisStop1Ref}
              id="iris-stop-1"
              offset="0%"
              stopColor="#38BDF8"
            />
            <stop
              ref={irisStop0Ref}
              id="iris-stop-0"
              offset="55%"
              stopColor="#00BFA6"
            />
            <stop offset="86%" stopColor="#13262A" />
            <stop offset="100%" stopColor="#0E1318" />
          </radialGradient>

          <linearGradient id="g-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F2D98D" />
            <stop offset="50%" stopColor="#C59B43" />
            <stop offset="100%" stopColor="#8A6722" />
          </linearGradient>
        </defs>

        <g ref={ringWrapRef} id="g-ring-wrap">
          <g ref={ringRef} id="g-ring" transform="translate(110 110)">
            {!ringLoaded && (
              <g id="g-ring-vec">
                <circle
                  r="164"
                  fill="none"
                  stroke="url(#g-gold)"
                  strokeWidth="1.4"
                  opacity="0.82"
                />
                <circle
                  r="152"
                  fill="none"
                  stroke="url(#g-gold)"
                  strokeWidth="1"
                  strokeDasharray="3 7"
                  opacity="0.58"
                />
                <path
                  d="M0 -174 L4 -158 L-4 -158 Z M0 174 L4 158 L-4 158 Z M-174 0 L-158 4 L-158 -4 Z M174 0 L158 4 L158 -4 Z"
                  fill="url(#g-gold)"
                />
              </g>
            )}
            <image
              id="g-ring-oil"
              href="/assets/giuseppe-ring.webp"
              x="-218"
              y="-218"
              width="436"
              height="436"
              onLoad={() => setRingLoaded(true)}
            />
          </g>
        </g>

        <g
          ref={housingRef}
          id="g-housing"
          style={{ transformOrigin: '110px 110px' }}
        >
          <path
            d="M44 110 A66 46 0 1 0 176 110 A66 46 0 1 0 44 110 Z"
            fill="#0E0D0C"
          />
        </g>

        <g clipPath="url(#g-aperture-clip)">
          <g
            ref={blinkGateRef}
            id="g-blink-gate"
            style={{ transformOrigin: '110px 110px' }}
          >
            <g ref={irisRef} id="g-iris" transform="translate(110 110)">
              <g mask="url(#g-iris-fade-mask)">
                <circle r="66" fill="url(#g-iris-enamel)" />
                <image
                  id="g-iris-oil"
                  href="/assets/giuseppe-iris.webp"
                  x="-59"
                  y="-59"
                  width="118"
                  height="118"
                  style={{ mixBlendMode: 'multiply', opacity: 0.78 }}
                />
              </g>

              <g ref={digitalGridRef} id="g-digital-iris" aria-hidden="true">
                <circle
                  r="46"
                  fill="none"
                  stroke="#FAF8F3"
                  strokeWidth="0.75"
                  strokeDasharray="2 6"
                  opacity="0.42"
                />
                <circle
                  r="34"
                  fill="none"
                  stroke="#F2D98D"
                  strokeWidth="0.9"
                  opacity="0.48"
                />
                <polygon
                  points="0,-46 39.8,-23 39.8,23 0,46 -39.8,23 -39.8,-23"
                  fill="none"
                  stroke="#FAF8F3"
                  strokeWidth="0.55"
                  opacity="0.24"
                />
                <circle cx="0" cy="-46" r="1.5" fill="#FAF8F3" opacity="0.65" />
                <circle cx="39.8" cy="-23" r="1.5" fill="#FAF8F3" opacity="0.65" />
                <circle cx="39.8" cy="23" r="1.5" fill="#FAF8F3" opacity="0.65" />
                <circle cx="0" cy="46" r="1.5" fill="#FAF8F3" opacity="0.65" />
                <circle cx="-39.8" cy="23" r="1.5" fill="#FAF8F3" opacity="0.65" />
                <circle cx="-39.8" cy="-23" r="1.5" fill="#FAF8F3" opacity="0.65" />
              </g>

              <g ref={scanTickRef} id="g-scan-tick" style={{ opacity: 0 }}>
                <path
                  d="M-9 -40 A41 41 0 0 1 9 -40"
                  fill="none"
                  stroke="#F2D98D"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
                <circle cx="0" cy="-41" r="2.4" fill="#FAF8F3" />
              </g>

              <g ref={pupilRef} id="g-pupil">
                <circle
                  ref={pupilDotRef}
                  id="pupil-dot"
                  r="14"
                  fill="#38BDF8"
                  opacity="0.36"
                  filter="url(#soft-cornea-glow)"
                />
                <image
                  href="/assets/giuseppe-pupil.webp"
                  x="-31"
                  y="-31"
                  width="62"
                  height="62"
                />
              </g>
            </g>

            <ellipse
              id="g-socket-vignette"
              cx="110"
              cy="110"
              rx="66"
              ry="46"
              fill="url(#g-socket-grad)"
            />

            <g id="g-shutter" transform="translate(110 110)">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <g key={i} transform={`rotate(${i * 45}) translate(68 0)`}>
                  <g
                    ref={(el) => {
                      bladeRefs.current[i] = el;
                    }}
                    id={`g-blade-${i}`}
                  >
                    <image
                      href="/assets/giuseppe-blade.webp"
                      x="-86"
                      y="-44"
                      width="88"
                      height="88"
                    />
                  </g>
                </g>
              ))}
            </g>

            <g
              ref={upperLidRef}
              id="g-upper-lid"
              style={{ transformOrigin: '110px 44px' }}
            >
              <path d="M18 -24 L202 -24 L202 38 Q110 14 18 38 Z" fill="#181614" />
              <image
                href="/assets/giuseppe-eyelid.webp"
                x="22"
                y="14"
                width="176"
                height="68"
              />
            </g>

            <g ref={cheekRef} id="g-cheek">
              <image
                href="/assets/giuseppe-blade.webp"
                x="26"
                y="122"
                width="168"
                height="168"
              />
            </g>
          </g>
        </g>

        <g
          ref={frameOilWrapRef}
          id="g-frame-oil-wrap"
          style={{ transformOrigin: '110px 110px' }}
        >
          <image
            id="g-frame-oil"
            href="/assets/giuseppe-frame.webp"
            x="-18"
            y="-18"
            width="256"
            height="256"
          />
        </g>

        <g ref={glintsRef} id="g-glints">
          <circle
            ref={glintAccentRef}
            id="glint-accent"
            cx="129"
            cy="123"
            r="7"
            fill="#E8CE82"
            opacity="0.30"
            filter="url(#soft-cornea-glow)"
          />
          <image
            href="/assets/giuseppe-glint-main.webp"
            x="78"
            y="76"
            width="38"
            height="38"
          />
          <image
            href="/assets/giuseppe-glint-sec.webp"
            x="118"
            y="112"
            width="24"
            height="24"
          />
        </g>

        <g
          ref={happyGlintsRef}
          id="g-happy-glints"
          style={{ transformOrigin: '110px 110px', opacity: 0 }}
        >
          <image
            href="/assets/giuseppe-glint-star.webp"
            x="94"
            y="44"
            width="32"
            height="32"
          />
          <image
            href="/assets/giuseppe-glint-star.webp"
            x="42"
            y="94"
            width="28"
            height="28"
          />
          <image
            href="/assets/giuseppe-glint-star.webp"
            x="150"
            y="94"
            width="28"
            height="28"
          />
        </g>
      </svg>
    );
  }
);

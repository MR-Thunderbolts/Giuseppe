import { ASSET_KEYS } from '../data/catalog';
import type { IngredientKey } from '../types/giuseppe';
import { clamp, easeInOutSine, easeOutBack, lerp } from './math';

export const INGREDIENT_COLORS: Record<IngredientKey, string> = {
  pina: '#C59B43',
  repollo: '#6D437A',
  almendra: '#C83228',
  arveja: '#2F5D3A',
  girasol: '#D49B2A',
  cacao: '#6F3D28',
  durazno: '#E07A47',
  garbanzo: '#C89B4B',
  limon: '#D6B828',
  mostaza: '#B98C22',
  bambu: '#4E7A46',
  espinaca: '#2B5E38',
  choclo: '#D9A826',
};

export type CutoutImage = HTMLImageElement | HTMLCanvasElement;
export type CutoutMap = Partial<Record<IngredientKey, CutoutImage>>;

export interface BotanicalNodeView {
  id: IngredientKey;
  fig: string;
  name: string;
  sub: string;
  molecule?: string;
  col: string;
  x: number;
  y: number;
  tilt: number;
  drag: number | null;
  prox: number;
  seed: number;
  enterT: number;
  enterDone: boolean;
}

export interface HintArcTarget {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  colA: string;
  colB: string;
  bonded: boolean;
  linked: boolean;
}

export function makeBotanicalFallback(
  id: IngredientKey,
  size = 260
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (!g) return c;

  g.save();
  g.translate(size / 2, size / 2);
  g.scale(size / 120, size / 120);
  const paintStroke = (w = 1.8) => {
    g.strokeStyle = '#2E241C';
    g.lineWidth = w;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.stroke();
  };

  if (id === 'garbanzo') {
    const pea = (x: number, y: number, r: number, rot: number) => {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      const rg = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.1);
      rg.addColorStop(0, '#F5DC96');
      rg.addColorStop(0.55, '#CFA04A');
      rg.addColorStop(1, '#7A561F');
      g.fillStyle = rg;
      g.beginPath();
      g.moveTo(-r * 0.85, -r * 0.35);
      g.bezierCurveTo(-r * 0.2, -r * 1.1, r * 1.05, -r * 0.85, r * 0.95, 0.1 * r);
      g.bezierCurveTo(r * 0.9, r * 0.95, -r * 0.2, r * 1.05, -r * 0.85, r * 0.45);
      g.quadraticCurveTo(-r * 1.1, 0, -r * 0.85, -r * 0.35);
      g.closePath();
      g.fill();
      paintStroke(1.5);
      g.fillStyle = 'rgba(255,248,220,0.45)';
      g.beginPath();
      g.ellipse(-r * 0.25, -r * 0.35, r * 0.28, r * 0.14, -0.4, 0, Math.PI * 2);
      g.fill();
      g.restore();
    };
    pea(-16, -12, 16, -0.3);
    pea(16, -8, 17, 0.5);
    pea(-12, 16, 17, 0.2);
    pea(14, 15, 16, -0.7);
  } else if (id === 'limon') {
    g.save();
    g.translate(-22, -22);
    g.rotate(-0.5);
    g.fillStyle = '#3C7442';
    g.beginPath();
    g.ellipse(0, 0, 20, 9, 0, 0, Math.PI * 2);
    g.fill();
    paintStroke(1.4);
    g.restore();

    const rg = g.createRadialGradient(-10, -10, 4, 0, 0, 36);
    rg.addColorStop(0, '#FFF59D');
    rg.addColorStop(0.55, '#E5C229');
    rg.addColorStop(1, '#9A7812');
    g.fillStyle = rg;
    g.beginPath();
    g.moveTo(-34, 0);
    g.bezierCurveTo(-24, -28, 24, -28, 34, 0);
    g.bezierCurveTo(24, 28, -24, 28, -34, 0);
    g.closePath();
    g.fill();
    paintStroke(1.6);

    g.save();
    g.translate(16, 16);
    g.rotate(0.4);
    g.fillStyle = '#FAF3D2';
    g.beginPath();
    g.arc(0, 0, 17, 0, Math.PI);
    g.closePath();
    g.fill();
    paintStroke(1.3);
    g.fillStyle = '#F0D243';
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(0, 2);
      g.arc(0, 2, 12, i * 0.6 + 0.15, i * 0.6 + 0.5);
      g.closePath();
      g.fill();
    }
    g.restore();
  } else if (id === 'mostaza') {
    g.strokeStyle = '#486B38';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(-2, 36);
    g.quadraticCurveTo(-4, 0, 8, -32);
    g.stroke();

    const blossom = (x: number, y: number, s: number) => {
      g.save();
      g.translate(x, y);
      g.fillStyle = '#E8BD2E';
      for (let i = 0; i < 4; i++) {
        g.rotate(Math.PI / 2);
        g.beginPath();
        g.ellipse(0, -6 * s, 4.2 * s, 6 * s, 0, 0, Math.PI * 2);
        g.fill();
        paintStroke(1.0);
      }
      g.fillStyle = '#7C5916';
      g.beginPath();
      g.arc(0, 0, 2.5 * s, 0, Math.PI * 2);
      g.fill();
      g.restore();
    };
    blossom(8, -28, 1.15);
    blossom(-12, -14, 1.0);
    blossom(16, -6, 0.95);
    const seeds: [number, number][] = [
      [-8, 22],
      [0, 27],
      [8, 23],
      [-3, 18],
      [6, 15],
    ];
    for (const [sx, sy] of seeds) {
      g.fillStyle = '#B98422';
      g.beginPath();
      g.arc(sx, sy, 4.2, 0, Math.PI * 2);
      g.fill();
      paintStroke(1.1);
    }
  } else if (id === 'bambu') {
    const stalk = (x: number, rot: number, h: number) => {
      g.save();
      g.translate(x, 4);
      g.rotate(rot);
      const lg = g.createLinearGradient(-9, 0, 9, 0);
      lg.addColorStop(0, '#375A31');
      lg.addColorStop(0.45, '#89B05E');
      lg.addColorStop(1, '#2D4927');
      g.fillStyle = lg;
      g.beginPath();
      g.roundRect(-8, -h / 2, 16, h, 3);
      g.fill();
      paintStroke(1.5);
      for (let y = -h * 0.22; y <= h * 0.24; y += h * 0.38) {
        g.beginPath();
        g.moveTo(-9, y);
        g.lineTo(9, y);
        g.strokeStyle = '#2A3B1E';
        g.lineWidth = 2;
        g.stroke();
      }
      g.restore();
    };
    stalk(-12, -0.14, 68);
    stalk(12, 0.16, 60);
    g.save();
    g.translate(22, -22);
    g.rotate(-0.45);
    g.fillStyle = '#4C7D42';
    g.beginPath();
    g.ellipse(0, 0, 18, 5, 0, 0, Math.PI * 2);
    g.fill();
    paintStroke(1.2);
    g.restore();
  } else if (id === 'espinaca') {
    const leaf = (x: number, y: number, r: number, rot: number, shade: string) => {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      const rg = g.createRadialGradient(-4, -8, 4, 0, 0, 32 * r);
      rg.addColorStop(0, shade);
      rg.addColorStop(1, '#1B4226');
      g.fillStyle = rg;
      g.beginPath();
      g.moveTo(0, 26 * r);
      g.bezierCurveTo(-24 * r, 12 * r, -20 * r, -22 * r, 0, -28 * r);
      g.bezierCurveTo(20 * r, -22 * r, 24 * r, 12 * r, 0, 26 * r);
      g.closePath();
      g.fill();
      paintStroke(1.4);
      g.strokeStyle = 'rgba(195,228,175,0.5)';
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(0, 22 * r);
      g.lineTo(0, -18 * r);
      g.stroke();
      g.restore();
    };
    leaf(-14, 2, 0.95, -0.42, '#3C7E4B');
    leaf(15, 4, 0.92, 0.45, '#347042');
    leaf(0, -6, 1.08, 0.04, '#478E56');
  } else if (id === 'choclo') {
    g.save();
    g.rotate(-0.28);
    const cg = g.createLinearGradient(-15, -34, 15, 30);
    cg.addColorStop(0, '#FBE274');
    cg.addColorStop(0.55, '#DAA520');
    cg.addColorStop(1, '#9E6E0B');
    g.fillStyle = cg;
    g.beginPath();
    g.ellipse(0, -4, 14, 32, 0, 0, Math.PI * 2);
    g.fill();
    paintStroke(1.5);
    g.fillStyle = '#FFF2A6';
    for (let row = -24; row <= 16; row += 7) {
      const w = row < -12 || row > 8 ? 2 : 3;
      for (let col = -w + 0.5; col <= w - 0.5; col += 1) {
        g.beginPath();
        g.arc(col * 4.8, row, 1.9, 0, Math.PI * 2);
        g.fill();
      }
    }
    const husk = (sx: number) => {
      g.fillStyle = '#5A8746';
      g.beginPath();
      g.moveTo(0, 36);
      g.quadraticCurveTo(sx * 24, 12, sx * 18, -14);
      g.quadraticCurveTo(sx * 8, 12, 0, 28);
      g.closePath();
      g.fill();
      paintStroke(1.3);
    };
    husk(-1);
    husk(1);
    g.restore();
  } else {
    const col = INGREDIENT_COLORS[id] || '#C59B43';
    const rg = g.createRadialGradient(-10, -10, 4, 0, 0, 34);
    rg.addColorStop(0, '#FAF8F3');
    rg.addColorStop(0.35, col);
    rg.addColorStop(1, '#2E241C');
    g.fillStyle = rg;
    g.beginPath();
    g.arc(0, 0, 30, 0, Math.PI * 2);
    g.fill();
    paintStroke(1.5);
  }

  g.restore();
  return c;
}

function loadCutout(key: IngredientKey, size = 260): Promise<CutoutImage> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const nw = img.naturalWidth || img.width;
      const nh = img.naturalHeight || img.height;
      if (!nw || !nh) {
        resolve(img);
        return;
      }
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const g = c.getContext('2d');
      if (!g) {
        resolve(img);
        return;
      }
      const scale = Math.min(size / nw, size / nh);
      const dw = nw * scale;
      const dh = nh * scale;
      g.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
      resolve(c);
    };
    img.onerror = () => resolve(makeBotanicalFallback(key, size));
    img.src = `/assets/${key}.webp`;
  });
}

export async function preloadCutouts(
  size = 260,
  onEach?: (key: IngredientKey, img: CutoutImage) => void
): Promise<CutoutMap> {
  const map: CutoutMap = {};
  await Promise.all(
    ASSET_KEYS.map(async (k) => {
      const cutout = await loadCutout(k, size);
      map[k] = cutout;
      onEach?.(k, cutout);
    })
  );
  return map;
}

export function buildPaperBackground(
  w: number,
  h: number,
  dpr: number
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * dpr));
  c.height = Math.max(1, Math.round(h * dpr));
  const g = c.getContext('2d');
  if (!g) return c;

  g.scale(dpr, dpr);
  g.fillStyle = '#F4F1EA';
  g.fillRect(0, 0, w, h);

  g.fillStyle = 'rgba(20,18,16,0.042)';
  for (let y = 1; y < h; y += 16) {
    for (let x = 1; x < w; x += 16) {
      g.fillRect(x, y, 1, 1);
    }
  }

  g.strokeStyle = 'rgba(20,18,16,0.036)';
  g.lineWidth = 1;
  g.beginPath();
  for (let x = 0; x <= w; x += 72) {
    g.moveTo(x + 0.5, 0);
    g.lineTo(x + 0.5, h);
  }
  for (let y = 0; y <= h; y += 72) {
    g.moveTo(0, y + 0.5);
    g.lineTo(w, y + 0.5);
  }
  g.stroke();

  const rg = g.createRadialGradient(
    w / 2,
    h / 2,
    Math.min(w, h) * 0.28,
    w / 2,
    h / 2,
    Math.max(w, h) * 0.78
  );
  rg.addColorStop(0, 'rgba(244,241,234,0)');
  rg.addColorStop(1, 'rgba(20,18,16,0.065)');
  g.fillStyle = rg;
  g.fillRect(0, 0, w, h);

  return c;
}

export function quadPt(
  ax: number,
  ay: number,
  cx: number,
  cy: number,
  bx: number,
  by: number,
  u: number
): [number, number] {
  const iu = 1 - u;
  return [
    iu * iu * ax + 2 * iu * u * cx + u * u * bx,
    iu * iu * ay + 2 * iu * u * cy + u * u * by,
  ];
}

export function linkControlPt(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  seed: number,
  time: number
): { cx: number; cy: number; nx: number; ny: number } {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const bend = Math.sin(time * 0.7 + seed) * len * 0.11;
  return {
    cx: (ax + bx) / 2 + nx * bend,
    cy: (ay + by) / 2 + ny * bend,
    nx,
    ny,
  };
}

export function drawCalligraphicLink(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  colA: string,
  colB: string,
  strength: number,
  seed: number,
  time: number,
  dashedOnly = false
): void {
  const { cx, cy, nx, ny } = linkControlPt(ax, ay, bx, by, seed, time);
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.strokeStyle = `rgba(46,40,35,${0.24 * strength})`;
  ctx.lineWidth = 0.9;
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.quadraticCurveTo(cx, cy, bx, by);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.globalCompositeOperation = 'source-over';
  const moteN = dashedOnly ? 6 : 10;
  for (let k = 0; k < moteN; k++) {
    const dir = k % 2 === 0 ? 1 : -1;
    const u = (((time * 0.22 * dir + k / moteN + seed * 0.1) % 1) + 1) % 1;
    const [px, py] = quadPt(ax, ay, cx, cy, bx, by, u);
    const ea = Math.sin(u * Math.PI) * strength;
    const drift = Math.sin(time * 1.6 + k * 2.1) * 7 * ea;
    ctx.fillStyle =
      k % 2 === 0
        ? `rgba(197,155,67,${0.88 * ea})`
        : `rgba(36,31,27,${0.48 * ea})`;
    ctx.beginPath();
    ctx.ellipse(
      px + nx * drift,
      py + ny * drift,
      2.5,
      1.2,
      time + k,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  if (dashedOnly) {
    ctx.restore();
    return;
  }

  ctx.globalCompositeOperation = 'multiply';
  const wg = ctx.createLinearGradient(ax, ay, bx, by);
  wg.addColorStop(0, colA);
  wg.addColorStop(1, colB);
  ctx.strokeStyle = wg;
  ctx.lineCap = 'round';
  ctx.globalAlpha = 0.08 * strength;
  ctx.lineWidth = 16 * strength;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.quadraticCurveTo(cx + nx * 6, cy + ny * 6, bx, by);
  ctx.stroke();

  ctx.globalAlpha = 0.11 * strength;
  ctx.lineWidth = 8 * strength;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.quadraticCurveTo(cx - nx * 4, cy - ny * 4, bx, by);
  ctx.stroke();

  const N = 34;
  const left: [number, number][] = [];
  const right: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const iu = 1 - u;
    const x = iu * iu * ax + 2 * iu * u * cx + u * u * bx;
    const y = iu * iu * ay + 2 * iu * u * cy + u * u * by;
    const tx = 2 * iu * (cx - ax) + 2 * u * (bx - cx);
    const ty = 2 * iu * (cy - ay) + 2 * u * (by - cy);
    const tl = Math.hypot(tx, ty) || 1;
    const pnx = -ty / tl;
    const pny = tx / tl;
    const hw =
      2.1 *
      (0.22 + 0.78 * Math.sin(u * Math.PI)) *
      (0.55 + 0.45 * Math.abs(Math.sin(Math.atan2(ty, tx) - Math.PI / 4))) *
      strength;
    left.push([x + pnx * hw, y + pny * hw]);
    right.push([x - pnx * hw, y - pny * hw]);
  }
  ctx.globalAlpha = 0.74 * strength;
  ctx.fillStyle = '#241F1B';
  ctx.beginPath();
  ctx.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i <= N; i++) ctx.lineTo(left[i][0], left[i][1]);
  for (let i = N; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.save();
  const gold = ctx.createLinearGradient(ax, ay, bx, by);
  gold.addColorStop(0, '#9A7B26');
  gold.addColorStop(
    clamp(0.5 + 0.14 * Math.sin(time * 0.9), 0.1, 0.9),
    '#F3E3A8'
  );
  gold.addColorStop(1, '#8F6F1F');
  ctx.strokeStyle = gold;
  ctx.lineWidth = 1.35;
  ctx.globalAlpha = 0.92 * strength;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const iu = 1 - u;
    let [x, y] = quadPt(ax, ay, cx, cy, bx, by, u);
    const tx = 2 * iu * (cx - ax) + 2 * u * (bx - cx);
    const ty = 2 * iu * (cy - ay) + 2 * u * (by - cy);
    const tl = Math.hypot(tx, ty) || 1;
    const off =
      Math.sin(u * Math.PI * 5 - time * 1.2 + seed) *
      5.2 *
      strength *
      Math.sin(u * Math.PI);
    x += (-ty / tl) * off;
    y += (tx / tl) * off;
    if (i > 0) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawHintArc(
  ctx: CanvasRenderingContext2D,
  target: HintArcTarget | null,
  eyeX: number,
  eyeY: number,
  accent: string,
  hintTimer: number,
  time: number
): void {
  if (!target || hintTimer <= 0) return;
  const a = clamp(hintTimer, 0, 1) * (0.65 + 0.3 * Math.sin(time * 6));
  if (!target.bonded) {
    drawCalligraphicLink(
      ctx,
      target.ax,
      target.ay,
      target.bx,
      target.by,
      target.colA,
      target.colB,
      a * 0.85,
      1.7,
      time,
      true
    );
    return;
  }
  if (!target.linked) {
    drawCalligraphicLink(
      ctx,
      (target.ax + target.bx) / 2,
      (target.ay + target.by) / 2,
      eyeX,
      eyeY,
      '#C59B43',
      accent,
      a * 0.85,
      2.4,
      time,
      true
    );
  }
}

export function drawInkBlot(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R = 20,
  progress = 1,
  seed = 1
): void {
  ctx.save();
  ctx.translate(cx, cy);
  const s = 1 - Math.pow(1 - Math.min(1, progress), 3);
  ctx.globalCompositeOperation = 'multiply';
  const arm = R * 0.72 * Math.min(1, s * 1.25);

  const drawBrushStroke = (
    x0: number,
    y0: number,
    cx0: number,
    cy0: number,
    x1: number,
    y1: number,
    w: number
  ) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    ctx.beginPath();
    ctx.moveTo(x0 - nx * w * 0.38, y0 - ny * w * 0.38);
    ctx.quadraticCurveTo(
      cx0 - nx * w * 0.95,
      cy0 - ny * w * 0.95,
      x1 - nx * w * 0.28,
      y1 - ny * w * 0.28
    );
    ctx.lineTo(x1 + nx * w * 0.28, y1 + ny * w * 0.28);
    ctx.quadraticCurveTo(
      cx0 + nx * w * 0.85,
      cy0 + ny * w * 0.85,
      x0 + nx * w * 0.38,
      y0 + ny * w * 0.38
    );
    ctx.closePath();
    ctx.fill();
  };

  ctx.save();
  ctx.rotate(Math.sin(seed * 1.7) * 0.14);
  ctx.fillStyle = 'rgba(200,50,40,0.90)';
  drawBrushStroke(-arm, -arm * 0.92, -R * 0.08, R * 0.09, arm, arm * 0.95, 2.5);
  ctx.fillStyle = 'rgba(176,36,28,0.88)';
  drawBrushStroke(
    arm * 0.95,
    -arm * 0.96,
    R * 0.09,
    -R * 0.07,
    -arm * 0.96,
    arm * 0.92,
    2.3
  );
  ctx.restore();

  for (let i = 0; i < 9; i++) {
    const a = seed * 0.9 + (i / 9) * Math.PI * 2 + Math.sin(i * 3.7) * 0.28;
    const dist = R * (0.86 + (i % 3) * 0.34) * (0.28 + 0.72 * s);
    const dx = Math.cos(a) * dist;
    const dy = Math.sin(a) * dist;
    const dr = 2.0 - (i % 3) * 0.45;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(a);
    ctx.fillStyle = `rgba(200,50,40,${0.86 - (i % 2) * 0.16})`;
    ctx.beginPath();
    ctx.moveTo(-dr * 1.9, 0);
    ctx.quadraticCurveTo(0, -dr, dr * 1.15, 0);
    ctx.quadraticCurveTo(0, dr, -dr * 1.9, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

let waxSealImg: HTMLImageElement | null = null;
function getWaxSealImage(): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!waxSealImg) {
    waxSealImg = new Image();
    waxSealImg.decoding = 'async';
    waxSealImg.src = '/assets/wax-seal.webp';
  }
  return waxSealImg.complete && waxSealImg.naturalWidth > 0 ? waxSealImg : null;
}

export function drawWaxSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  sealR = 17,
  popScale = 1
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(popScale, popScale);
  const sealImg = getWaxSealImage();
  if (sealImg) {
    const sz = sealR * 2.55;
    ctx.shadowColor = 'rgba(20,18,16,0.28)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    ctx.drawImage(sealImg, -sz / 2, -sz / 2, sz, sz);
    ctx.restore();
    return;
  }
  ctx.beginPath();
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const r = sealR + Math.sin(14 * a) * 1.6 + Math.cos(5 * a) * 0.6;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const wg = ctx.createRadialGradient(
    -sealR * 0.3,
    -sealR * 0.35,
    1,
    0,
    0,
    sealR * 1.15
  );
  wg.addColorStop(0, '#DF5346');
  wg.addColorStop(0.55, '#B72B22');
  wg.addColorStop(1, '#7A1A14');
  ctx.fillStyle = wg;
  ctx.shadowColor = 'rgba(20,18,16,0.22)';
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 2;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.beginPath();
  ctx.arc(0, 0, sealR * 0.72, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(245,223,154,0.6)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#F5DF9A';
  ctx.beginPath();
  const sr = sealR * 0.38;
  ctx.moveTo(0, -sr);
  ctx.quadraticCurveTo(sr * 0.18, -sr * 0.18, sr, 0);
  ctx.quadraticCurveTo(sr * 0.18, sr * 0.18, 0, sr);
  ctx.quadraticCurveTo(-sr * 0.18, sr * 0.18, -sr, 0);
  ctx.quadraticCurveTo(-sr * 0.18, -sr * 0.18, 0, -sr);
  ctx.fill();
  ctx.restore();
}

export function drawSunburst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  progress = 1,
  t = 0
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * 0.18);
  const s = 1 - Math.pow(1 - Math.min(1, progress), 3);
  ctx.scale(s, s);
  const g = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R * 1.4);
  g.addColorStop(0, '#F5DF9A');
  g.addColorStop(0.55, '#C59B43');
  g.addColorStop(1, 'rgba(197,155,67,0.12)');
  ctx.fillStyle = g;
  for (let i = 0; i < 20; i++) {
    ctx.save();
    ctx.rotate((i / 20) * Math.PI * 2);
    ctx.beginPath();
    if (i % 2 === 0) {
      ctx.moveTo(R * 0.35, -2.2);
      ctx.lineTo(R * 1.35, 0);
      ctx.lineTo(R * 0.35, 2.2);
    } else {
      ctx.moveTo(R * 0.38, -1.8);
      ctx.bezierCurveTo(R * 0.6, -5, R * 0.85, 4.5, R * 1.05, 0);
      ctx.bezierCurveTo(R * 0.85, 2, R * 0.6, -2, R * 0.38, 1.8);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawMandala(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  accent: string,
  progress = 1,
  t = 0
): void {
  ctx.save();
  ctx.translate(cx, cy);
  const ease = 1 - Math.pow(1 - Math.min(1, progress), 3);

  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  const br = R * 1.85 * ease;
  const wg = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, br);
  wg.addColorStop(0, `${accent}44`);
  wg.addColorStop(0.55, '#C59B4333');
  wg.addColorStop(1, 'rgba(244,241,234,0)');
  ctx.fillStyle = wg;
  ctx.beginPath();
  ctx.arc(0, 0, br, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.rotate(t * 0.24);
  ctx.strokeStyle = '#C59B43';
  ctx.lineWidth = 1.15;
  ctx.globalAlpha = 0.82;
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i / 6) * Math.PI);
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 1.55 * ease, R * 0.68 * ease, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - t * 0.32;
    const sr = R * (1.38 + 0.14 * Math.sin(t * 2 + i)) * ease;
    const sx = Math.cos(a) * sr;
    const sy = Math.sin(a) * sr;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = i % 2 === 0 ? accent : '#C59B43';
    ctx.beginPath();
    ctx.moveTo(0, -4.5);
    ctx.quadraticCurveTo(1, -1, 4.5, 0);
    ctx.quadraticCurveTo(1, 1, 0, 4.5);
    ctx.quadraticCurveTo(-1, 1, -4.5, 0);
    ctx.quadraticCurveTo(-1, -1, 0, -4.5);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawSynthesisWave(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  accent: string,
  tau: number,
  time: number
): number {
  const p = clamp((tau - 1.35) / 2.6, 0, 1);
  if (p <= 0) return 0;

  const level = lerp(h + 60, -80, easeInOutSine(p));
  const layers = [
    { off: -28, col: `${accent}28`, A: 18, k: 0.011, s: 1.5, ph: 0 },
    { off: -14, col: 'rgba(232,206,130,0.48)', A: 14, k: 0.016, s: -2.0, ph: 1.3 },
    { off: 0, col: '#FAF8F3', A: 11, k: 0.021, s: 2.5, ph: 2.7 },
  ];
  const step = Math.max(6, w / 90);
  for (const L of layers) {
    ctx.fillStyle = L.col;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + step; x += step) {
      const y =
        level +
        L.off +
        Math.sin(x * L.k + time * L.s + L.ph) * L.A +
        Math.sin(x * L.k * 2.3 - time * L.s * 0.7) * L.A * 0.4;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }

  const ig = ctx.createLinearGradient(0, 0, w, 0);
  ig.addColorStop(0, '#C59B43');
  ig.addColorStop(0.5, accent);
  ig.addColorStop(1, '#C59B43');
  ctx.strokeStyle = ig;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 0; x <= w + step; x += step) {
    const y =
      level +
      Math.sin(x * 0.021 + time * 2.5 + 2.7) * 11 +
      Math.sin(x * 0.021 * 2.3 - time * 2.5 * 0.7) * 4.4;
    if (x > 0) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.stroke();

  return p;
}

export interface DrawBotanicalNodeOptions {
  nodeR: number;
  alpha: number;
  scale: number;
  time: number;
  anomShake: number;
  bonded: boolean;
  linked: boolean;
  complete: boolean;
  img?: CutoutImage;
  logicalW?: number;
}

export function drawBotanicalNode(
  ctx: CanvasRenderingContext2D,
  n: BotanicalNodeView,
  opts: DrawBotanicalNodeOptions
): void {
  if (!n.enterDone && n.enterT <= 0) return;
  const enterRatio = n.enterDone ? 1 : clamp(n.enterT / 0.62, 0, 1);
  const enterAlpha = n.enterDone ? 1 : clamp(enterRatio * 1.4, 0, 1);
  const enterScale = n.enterDone ? 1 : lerp(0.28, 1, easeOutBack(enterRatio));

  const { nodeR, alpha, scale, time, anomShake, bonded, linked, complete, img } =
    opts;
  const isDrag = n.drag !== null;
  const sz = nodeR * 2.06 * (isDrag ? 1.12 : 1.0) * scale * enterScale;
  const jit = !bonded && n.prox > 0.52 ? Math.sin(time * 26) * 1.5 * n.prox : 0;
  const shake =
    anomShake > 0 ? Math.sin(time * 48 + n.seed) * 3.5 * anomShake : 0;

  ctx.save();
  ctx.globalAlpha = alpha * enterAlpha;

  if (!bonded && n.prox > 0.16) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    const wr = sz * (0.62 + n.prox * 0.42);
    const wg = ctx.createRadialGradient(n.x, n.y, wr * 0.2, n.x, n.y, wr);
    wg.addColorStop(0, `${n.col}45`);
    wg.addColorStop(1, 'rgba(244,241,234,0)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(n.x, n.y, wr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(n.x + jit + shake, n.y);
  ctx.rotate(n.tilt);

  if (!bonded && n.prox > 0.2) {
    ctx.save();
    ctx.rotate(time * 0.45);
    ctx.strokeStyle = 'rgba(20,18,16,0.40)';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, sz * 0.64, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#C59B43';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, sz * 0.56, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * n.prox);
    ctx.stroke();
  }

  if (bonded) {
    ctx.strokeStyle = 'rgba(20,18,16,0.68)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, sz * 0.6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#C59B43';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, sz * 0.54, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.shadowColor = isDrag ? 'rgba(20,18,16,0.24)' : 'rgba(20,18,16,0.16)';
  ctx.shadowBlur = isDrag ? 16 : 6;
  ctx.shadowOffsetX = isDrag ? 4 : 1;
  ctx.shadowOffsetY = isDrag ? 11 : 3;

  if (img) {
    ctx.drawImage(img, -sz / 2, -sz / 2 - (isDrag ? 4 : 0), sz, sz);
  } else {
    ctx.fillStyle = n.col;
    ctx.beginPath();
    ctx.arc(0, 0, sz * 0.36, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (enterRatio > 0.45 && (!complete || scale > 0.45)) {
    const titlePx = nodeR < 28 ? 10.5 : nodeR < 34 ? 11.5 : 12.5;
    const subPx = nodeR < 28 ? 9 : 10;
    const label = `${n.fig} · ${n.name}`;
    const maxW = opts.logicalW ?? (ctx.canvas.clientWidth || 1024);

    if (isDrag && n.molecule) {
      ctx.save();
      ctx.font = '600 10.5px "Plus Jakarta Sans", system-ui, sans-serif';
      const mw = ctx.measureText(n.molecule).width + 14;
      const mx = clamp(n.x, mw / 2 + 5, Math.max(mw / 2 + 5, maxW - mw / 2 - 5));
      const my = Math.max(16, n.y - sz * 0.56);
      ctx.translate(mx, my);
      ctx.fillStyle = '#FAF8F3';
      ctx.strokeStyle = '#C59B43';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-mw / 2, -9, mw, 18);
      ctx.strokeRect(-mw / 2, -9, mw, 18);
      ctx.fillStyle = '#2F5D3A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.molecule, 0, 0);
      ctx.restore();
    }

    ctx.save();
    ctx.font = `italic 600 ${titlePx}px "Fraunces", Georgia, serif`;
    const tw = ctx.measureText(label).width + 12;
    const lx = clamp(n.x, tw / 2 + 5, Math.max(tw / 2 + 5, maxW - tw / 2 - 5));
    const ly = n.y + sz * 0.52;
    ctx.translate(lx, ly);
    ctx.fillStyle = isDrag ? '#141210' : '#FAF8F3';
    ctx.strokeStyle = 'rgba(20,18,16,0.26)';
    ctx.lineWidth = 1;
    ctx.fillRect(-tw / 2, -9.5, tw, 19);
    ctx.strokeRect(-tw / 2, -9.5, tw, 19);
    ctx.fillStyle = isDrag ? '#FAF8F3' : '#141210';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 0);
    if (!linked) {
      ctx.fillStyle = '#5A554C';
      ctx.font = `500 ${subPx}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillText(n.sub, 0, 17);
    }
    ctx.restore();
  }

  ctx.restore();
}


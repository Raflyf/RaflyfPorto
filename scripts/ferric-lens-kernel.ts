/**
 * Pure SDF displacement field kernel for Ferric Liquid Glass optical lenses.
 * Ported to Rust via fast-anything (napi-rs) and used at build time by
 * scripts/build-ferric-lenses.ts to pre-bake compressed lens PNG maps so the
 * browser does 0 ms of main-thread SDF math on startup.
 */

export const FERRIC_LENS_SPECS = [
  {
    id: 'ferric-lens-nav',
    width: 192,
    height: 32,
    radius: 16,
    refractionHeight: 12,
    refractionAmount: 9.5,
    blur: 2.8,
    saturation: 1.54,
    domeX: 0.032,
    domeY: 0.12,
  },
  {
    id: 'ferric-lens-pill',
    width: 128,
    height: 36,
    radius: 18,
    refractionHeight: 14,
    refractionAmount: 11.0,
    blur: 2.7,
    saturation: 1.56,
    domeX: 0.055,
    domeY: 0.15,
  },
  {
    id: 'ferric-lens-orb',
    width: 72,
    height: 72,
    radius: 36,
    refractionHeight: 24,
    refractionAmount: 15.0,
    blur: 2.6,
    saturation: 1.60,
    domeX: 0.15,
    domeY: 0.15,
  },
  {
    id: 'ferric-lens-rail',
    width: 40,
    height: 160,
    radius: 20,
    refractionHeight: 14,
    refractionAmount: 11.0,
    blur: 2.7,
    saturation: 1.56,
    domeX: 0.14,
    domeY: 0.035,
  },
  {
    id: 'ferric-lens-sheet',
    width: 160,
    height: 120,
    radius: 20,
    refractionHeight: 26,
    refractionAmount: 15.0,
    blur: 2.8,
    saturation: 1.54,
    domeX: 0.075,
    domeY: 0.095,
  },
];

/**
 * Computes the quantized R/G displacement channels and optical scale for a lens geometry.
 * Returns `"<scale>|<base64(RG bytes)>"` (single string output minimizes FFI overhead).
 */
function computeLensDisplacementFieldImpl(
  width: number,
  height: number,
  radius: number,
  refractionHeight: number,
  refractionAmount: number,
  domeX: number,
  domeY: number
): string {
  const SMOOTH_CIRCLE_CAP = 0.82;
  const SMOOTH_CIRCLE_NORM = 1 - Math.sqrt(1 - SMOOTH_CIRCLE_CAP * SMOOTH_CIRCLE_CAP);

  const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
  const smoothstep = (edge0: number, edge1: number, x: number): number => {
    const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const sdRoundedRect = (cx: number, cy: number, hx: number, hy: number, r: number): number => {
    const ax = Math.abs(cx) - (hx - r);
    const ay = Math.abs(cy) - (hy - r);
    const ox = Math.max(ax, 0);
    const oy = Math.max(ay, 0);
    return Math.hypot(ox, oy) - r + Math.min(Math.max(ax, ay), 0);
  };
  const gradSdRoundedRect = (cx: number, cy: number, hx: number, hy: number, r: number): [number, number] => {
    const ax = Math.abs(cx) - (hx - r);
    const ay = Math.abs(cy) - (hy - r);
    const sx = cx >= 0 ? 1 : -1;
    const sy = cy >= 0 ? 1 : -1;
    if (ax >= 0 || ay >= 0) {
      const ox = Math.max(ax, 0) + 1e-4;
      const oy = Math.max(ay, 0) + 1e-4;
      const len = Math.hypot(ox, oy) || 1;
      return [sx * (ox / len), sy * (oy / len)];
    }
    const band = Math.max(Math.min(hx, hy) * 0.62, 14);
    const w = smoothstep(-band, band, ax - ay);
    const gx = w + 1e-4;
    const gy = 1 - w + 1e-4;
    const len = Math.hypot(gx, gy) || 1;
    return [sx * (gx / len), sy * (gy / len)];
  };
  const smoothCircleMap = (x: number): number => {
    const c = clamp(x, 0, 1) * SMOOTH_CIRCLE_CAP;
    return (1 - Math.sqrt(1 - c * c)) / SMOOTH_CIRCLE_NORM;
  };

  const hx = width * 0.5;
  const hy = height * 0.5;
  const minHalf = Math.min(hx, hy);
  const clampedR = Math.min(radius, minHalf);
  const gradR = Math.min(clampedR * 1.25, minHalf);
  const boxRatio = clamp((minHalf - clampedR) / Math.max(minHalf * 0.35, 1), 0, 1);

  const count = width * height;
  const shiftsX = new Float32Array(count);
  const shiftsY = new Float32Array(count);
  let maxAbs = 1;

  for (let y = 0; y < height; y++) {
    const cy = y + 0.5 - hy;
    const ayNorm = cy / hy;
    for (let x = 0; x < width; x++) {
      const cx = x + 0.5 - hx;
      const axNorm = cx / hx;
      const idx = y * width + x;

      const sd = Math.min(sdRoundedRect(cx, cy, hx, hy, clampedR), 0);
      const distIn = -sd;
      const ellipseR = clamp(Math.hypot(axNorm, ayNorm), 0, 1);
      const u = clamp(distIn / Math.max(minHalf, 1), 0, 1);
      const edgeT = clamp(1 - distIn / Math.max(refractionHeight, 1), 0, 1);

      const s = (1 - u) * (1 - boxRatio * (1 - edgeT)) + ellipseR * (boxRatio * (1 - edgeT));
      const fullSurfaceCurve = Math.sin(s * 1.5707963);
      const rimCurve = smoothCircleMap(edgeT);
      const combinedCurve = fullSurfaceCurve * 0.78 + rimCurve * 0.22;

      const [gbx, gby] = gradSdRoundedRect(cx, cy, hx, hy, gradR);
      const radLen = Math.hypot(axNorm, ayNorm);
      const rdx = radLen > 1e-5 ? axNorm / radLen : 0;
      const rdy = radLen > 1e-5 ? ayNorm / radLen : 0;

      const pWeight = 0.35 * (1 - 0.30 * u);
      let pgx = gbx + rdx * pWeight;
      let pgy = gby + rdy * pWeight;
      const pgLen = Math.hypot(pgx, pgy) || 1;
      pgx /= pgLen;
      pgy /= pgLen;

      const bMix = clamp(0.92 * (1 - edgeT * 0.55), 0, 1);
      let bgx = gbx * (1 - bMix) + rdx * bMix;
      let bgy = gby * (1 - bMix) + rdy * bMix;
      const bgLen = Math.hypot(bgx, bgy) || 1;
      bgx /= bgLen;
      bgy /= bgLen;

      let gx = pgx * (1 - boxRatio) + bgx * boxRatio;
      let gy = pgy * (1 - boxRatio) + bgy * boxRatio;
      const gLen = Math.hypot(gx, gy) || 1;
      gx /= gLen;
      gy /= gLen;

      const pullX = cx * domeX * (0.55 + 0.45 * u);
      const pullY = cy * domeY * (0.50 + 0.50 * u);
      const shiftX = -(pullX + gx * (combinedCurve * refractionAmount));
      const shiftY = -(pullY + gy * (combinedCurve * refractionAmount));

      shiftsX[idx] = shiftX;
      shiftsY[idx] = shiftY;
      const absX = Math.abs(shiftX);
      const absY = Math.abs(shiftY);
      if (absX > maxAbs) maxAbs = absX;
      if (absY > maxAbs) maxAbs = absY;
    }
  }

  const rg = Buffer.allocUnsafe(count * 2);
  const invMax = 127 / maxAbs;
  for (let i = 0; i < count; i++) {
    rg[i * 2] = clamp(Math.round(128 + shiftsX[i] * invMax), 0, 255);
    rg[i * 2 + 1] = clamp(Math.round(128 + shiftsY[i] * invMax), 0, 255);
  }

  const scale = +(maxAbs * 2).toFixed(2);
  return `${scale}|${rg.toString('base64')}`;
}

export let computeLensDisplacementField = computeLensDisplacementFieldImpl;
// >>> fast-anything: scripts.ferric-lens-kernel.computeLensDisplacementField >>>
// Uses the verified Rust port. FAST_ANYTHING_DISABLE=1 runs the JavaScript above instead.
// Undo with:  fast-anything disable scripts.ferric-lens-kernel.computeLensDisplacementField
if (!process.env.FAST_ANYTHING_DISABLE) {
  try {
    computeLensDisplacementField = process.getBuiltinModule("node:module").createRequire(import.meta.url)("../native/lib/fa_scripts_ferric_lens_kernel_computelensdisplacementfield.node").computeLensDisplacementField;
  } catch {}
}
// <<< fast-anything: scripts.ferric-lens-kernel.computeLensDisplacementField <<<

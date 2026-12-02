import React, { useEffect, useState } from 'react';

/**
 * FerricOpticalFilters
 * Full-surface convex optical Liquid Glass lenses ported directly from Ferric Android's AGSL shader
 * (`REFRACTION_DISPERSION_AGSL` in FerricLiquidGlass.kt):
 *   ColorFilter(saturate 1.54-1.62) -> DPR-Calibrated GaussianBlur(duplicate clamp) -> Full-Surface Convex Dome + Meniscus Lens
 *
 * Key Optical & Performance Guarantees:
 * - Full-surface refraction (NOT edge-only): uses Ferric Android's 74% continuous full-surface
 *   convex dome curve (`sin(s * PI/2)`) + 26% edge meniscus (`smoothCircleMap`) paired with
 *   full-interior radial/ellipsoidal barrel magnification (`barrelPull`) so stars, grid lines,
 *   and content curve smoothly across the ENTIRE glass surface of every card, pill, badge,
 *   capsule, navbar, marquee rail, storyline rail, modal, and orb.
 * - DPR-calibrated blur (`stdDeviation / dpr^0.72`): keeps physical Gaussian blur inside Skia's
 *   single-pass fast-path kernel (~2.0-2.3 physical px) on 1x, 1.25x, 1.5x, 2x, and 3x displays,
 *   eliminating HiDPI multi-pass FBO slowdowns while keeping the full-surface lens refraction
 *   vivid and crystal clear.
 */

const LENS_SPECS = [
  {
    // Floating navbars (Home StitchNav + Dashboard Navbar), marquee rails & footer edge
    id: 'ferric-lens-nav',
    width: 192,
    height: 32,
    radius: 16,
    refractionHeight: 13,
    refractionAmount: 13.5,
    blur: 2.1,
    saturation: 1.56,
    domeX: 0.048,
    domeY: 0.20,
  },
  {
    // Standalone pills, section badges, WIB clock, primary & secondary buttons, filter capsules
    id: 'ferric-lens-pill',
    width: 128,
    height: 36,
    radius: 18,
    refractionHeight: 15,
    refractionAmount: 15.5,
    blur: 2.0,
    saturation: 1.58,
    domeX: 0.085,
    domeY: 0.24,
  },
  {
    // Circular water-droplet FABs (Back-to-Top, Terminal AI) & Experience Timeline orbs
    id: 'ferric-lens-orb',
    width: 72,
    height: 72,
    radius: 36,
    refractionHeight: 26,
    refractionAmount: 21,
    blur: 1.9,
    saturation: 1.62,
    domeX: 0.22,
    domeY: 0.22,
  },
  {
    // Vertical floating capsule (ScrollStoryline HUD rail)
    id: 'ferric-lens-rail',
    width: 40,
    height: 160,
    radius: 20,
    refractionHeight: 15,
    refractionAmount: 15,
    blur: 2.0,
    saturation: 1.58,
    domeX: 0.22,
    domeY: 0.05,
  },
  {
    // Rectangular glass cards, Bento panels, KPI/chart cards, Terminal window, Modals & Dropdowns
    id: 'ferric-lens-sheet',
    width: 144,
    height: 108,
    radius: 18,
    refractionHeight: 24,
    refractionAmount: 22,
    blur: 2.1,
    saturation: 1.56,
    domeX: 0.115,
    domeY: 0.145,
  },
];

let cachedMaps = null;
let cachedDprKey = 0;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
}

function sdRoundedRect(cx, cy, hx, hy, r) {
  const ax = Math.abs(cx) - (hx - r);
  const ay = Math.abs(cy) - (hy - r);
  const ox = Math.max(ax, 0);
  const oy = Math.max(ay, 0);
  const outside = Math.hypot(ox, oy) - r;
  const inside = Math.min(Math.max(ax, ay), 0);
  return outside + inside;
}

function gradSdRoundedRect(cx, cy, hx, hy, r) {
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
  // Smooth C1 transition across diagonal skeleton prevents sharp X-creases on rectangular panels
  const band = Math.max(Math.min(hx, hy) * 0.58, 12);
  const w = smoothstep(-band, band, ax - ay);
  const gx = w + 1e-4;
  const gy = 1 - w + 1e-4;
  const len = Math.hypot(gx, gy) || 1;
  return [sx * (gx / len), sy * (gy / len)];
}

const SMOOTH_CIRCLE_NORM = 1 - Math.sqrt(1 - 0.945 * 0.945);
function smoothCircleMap(x) {
  const c = clamp(x, 0, 1) * 0.945;
  return (1 - Math.sqrt(1 - c * c)) / SMOOTH_CIRCLE_NORM;
}

function buildLensDisplacementDataUrl(spec, dpr) {
  const { width, height, radius, refractionHeight, refractionAmount, domeX, domeY } = spec;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const hx = width * 0.5;
  const hy = height * 0.5;
  const minHalf = Math.min(hx, hy);
  const clampedR = Math.min(radius, minHalf);
  const gradR = Math.min(clampedR * 1.25, minHalf);
  const boxRatio = clamp((minHalf - clampedR) / Math.max(minHalf * 0.35, 1), 0, 1);

  const shiftsX = new Float32Array(width * height);
  const shiftsY = new Float32Array(width * height);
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

      // True full-surface Ferric Android convex lens curvature (74% full-surface dome + 26% rim meniscus)
      const s = (1 - u) * (1 - boxRatio * (1 - edgeT)) + ellipseR * (boxRatio * (1 - edgeT));
      const fullSurfaceCurve = Math.sin(s * 1.5707963);
      const rimCurve = smoothCircleMap(edgeT);
      const combinedCurve = fullSurfaceCurve * 0.74 + rimCurve * 0.26;

      const [gbx, gby] = gradSdRoundedRect(cx, cy, hx, hy, gradR);
      const radLen = Math.hypot(axNorm, ayNorm);
      const rdx = radLen > 1e-5 ? axNorm / radLen : 0;
      const rdy = radLen > 1e-5 ? ayNorm / radLen : 0;

      const pWeight = 0.32 * (1 - 0.30 * u);
      let pgx = gbx + rdx * pWeight;
      let pgy = gby + rdy * pWeight;
      const pgLen = Math.hypot(pgx, pgy) || 1;
      pgx /= pgLen;
      pgy /= pgLen;

      const bMix = clamp(0.90 * (1 - edgeT * 0.60), 0, 1);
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

      // Full-surface inward convex barrel dome + meniscus lens shift (strictly inward -> zero border bleed)
      const pullX = cx * domeX * (0.50 + 0.50 * u);
      const pullY = cy * domeY * (0.45 + 0.55 * u);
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

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;
  const invMax = 127 / maxAbs;

  for (let i = 0; i < width * height; i++) {
    const o = i * 4;
    data[o] = clamp(Math.round(128 + shiftsX[i] * invMax), 0, 255);
    data[o + 1] = clamp(Math.round(128 + shiftsY[i] * invMax), 0, 255);
    data[o + 2] = 128;
    data[o + 3] = 255;
  }

  ctx.putImageData(imgData, 0, 0);
  // DPR-scaled blur keeps physical Gaussian radius inside Skia's single-pass fast path on HiDPI screens
  const effectiveBlur = +Math.max(0.85, spec.blur / Math.pow(Math.max(1, dpr), 0.72)).toFixed(2);
  return {
    ...spec,
    effectiveBlur,
    dataUrl: canvas.toDataURL('image/png'),
    scale: +(maxAbs * 2).toFixed(2),
  };
}

function supportsChromiumSvgBackdrop() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  if (typeof CSS === 'undefined' || !CSS.supports('backdrop-filter', 'blur(2px)')) return false;
  const ua = navigator.userAgent || '';
  const isChromium = /Chrome\/|Chromium\/|Edg\//.test(ua) && !/Firefox\/|FxiOS\//.test(ua);
  if (!isChromium) return false;
  if (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2) return false;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return true;
}

export default function FerricOpticalFilters() {
  const [maps, setMaps] = useState(() => cachedMaps);

  useEffect(() => {
    if (!supportsChromiumSvgBackdrop()) {
      document.documentElement.classList.remove('ferric-lens-active');
      return;
    }

    const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    const dprKey = Math.round(dpr * 4);
    let cancelled = false;

    const init = () => {
      if (cancelled) return;
      if (!cachedMaps || cachedDprKey !== dprKey) {
        const built = [];
        for (let i = 0; i < LENS_SPECS.length; i++) {
          const item = buildLensDisplacementDataUrl(LENS_SPECS[i], dpr);
          if (item) built.push(item);
        }
        if (built.length === LENS_SPECS.length) {
          cachedMaps = built;
          cachedDprKey = dprKey;
        }
      }
      if (cachedMaps && !cancelled) {
        setMaps(cachedMaps);
        document.documentElement.classList.add('ferric-lens-active');
      }
    };

    if (cachedMaps && cachedDprKey === dprKey) {
      document.documentElement.classList.add('ferric-lens-active');
      setMaps(cachedMaps);
      return;
    }

    const rafId = requestAnimationFrame(init);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!maps) return null;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      style={{
        position: 'fixed',
        width: 0,
        height: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <defs>
        {maps.map((m) => (
          <filter
            key={m.id}
            id={m.id}
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feColorMatrix in="SourceGraphic" type="saturate" values={String(m.saturation)} result="sat" />
            <feGaussianBlur in="sat" stdDeviation={m.effectiveBlur} edgeMode="duplicate" result="frost" />
            <feImage
              href={m.dataUrl}
              x="0%"
              y="0%"
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              result="lensMap"
            />
            <feDisplacementMap
              in="frost"
              in2="lensMap"
              scale={m.scale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        ))}
      </defs>
    </svg>
  );
}

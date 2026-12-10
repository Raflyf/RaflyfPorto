import React, { useEffect, useState } from 'react';
import { FERRIC_LENS_MAPS } from './ferric-lens-maps.generated.ts';

/**
 * FerricOpticalFilters
 * Seam-free, full-surface convex optical Liquid Glass lenses ported from Ferric Android's AGSL shader
 * (`REFRACTION_DISPERSION_AGSL` in FerricLiquidGlass.kt):
 *   ColorFilter(saturate 1.54-1.60) -> DPR-Calibrated GaussianBlur(duplicate clamp) -> Full-Surface Convex Dome Lens
 *
 * Pre-baked Build Architecture:
 * - The 41,920-pixel SDF displacement maps are generated at build time by the Rust-accelerated
 *   `scripts/ferric-lens-kernel.ts` (ported via fast-anything) into compressed RGB PNGs
 *   (`ferric-lens-maps.generated.ts`, ~14.3 KB total).
 * - Browser runtime executes 0 ms of SDF pixel math and 0 `<canvas>` PNG encodes on page load,
 *   while still calibrating `feGaussianBlur` dynamically per DPR (`blur / dpr^0.72`).
 */

type FerricLensMap = (typeof FERRIC_LENS_MAPS)[number] & { effectiveBlur: number };

const cachedMapsByDpr = new Map<number, FerricLensMap[]>();

const FILTER_BOUNDS: Record<string, { x: string; y: string; width: string; height: string }> = {
  'ferric-lens-sheet': { x: '-10%', y: '-10%', width: '120%', height: '120%' },
  'ferric-lens-rail': { x: '-14%', y: '-10%', width: '128%', height: '120%' },
  'ferric-lens-nav': { x: '-14%', y: '-20%', width: '128%', height: '140%' },
  'ferric-lens-pill': { x: '-20%', y: '-22%', width: '140%', height: '144%' },
  'ferric-lens-orb': { x: '-24%', y: '-24%', width: '148%', height: '148%' },
};

function calibrateMapsForDpr(dpr: number) {
  const clampedDpr = Math.max(1, dpr);
  const scaleFactor = Math.pow(clampedDpr, 0.72);
  return FERRIC_LENS_MAPS.map((spec) => ({
    ...spec,
    effectiveBlur: +Math.max(1.1, spec.blur / scaleFactor).toFixed(2),
  }));
}

function supportsChromiumSvgBackdrop() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  if (typeof CSS === 'undefined' || !CSS.supports('backdrop-filter', 'blur(2px)')) return false;
  const ua = navigator.userAgent || '';
  const isChromium = /Chrome\/|Chromium\/|Edg\//.test(ua) && !/Firefox\/|FxiOS\//.test(ua);
  if (!isChromium) return false;
  const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (typeof deviceMemory === 'number' && deviceMemory <= 2) return false;
  return true;
}

export default function FerricOpticalFilters() {
  const [maps, setMaps] = useState<FerricLensMap[] | null>(null);

  useEffect(() => {
    if (!supportsChromiumSvgBackdrop()) {
      document.documentElement.classList.remove('ferric-lens-active');
      return;
    }

    const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    const dprKey = Math.round(dpr * 4);
    let calibrated = cachedMapsByDpr.get(dprKey);

    if (!calibrated) {
      calibrated = calibrateMapsForDpr(dpr);
      cachedMapsByDpr.set(dprKey, calibrated);
    }

    setMaps(calibrated);
    document.documentElement.classList.add('ferric-lens-active');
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
        {maps.map((m) => {
          const bounds = FILTER_BOUNDS[m.id] || FILTER_BOUNDS['ferric-lens-pill'];
          return (
            <filter
              key={m.id}
              id={m.id}
              x={bounds.x}
              y={bounds.y}
              width={bounds.width}
              height={bounds.height}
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
          );
        })}
      </defs>
    </svg>
  );
}

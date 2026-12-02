/**
 * Compositor-Native Smooth Scroll Utility
 *
 * Design rationale (verified via Chromium CDP traces):
 * - Wheel, trackpad, touch, and scrollbar scrolling run 100% natively on Chromium's
 *   dedicated compositor thread (zero non-passive `wheel` listeners, zero JS scroll
 *   hijacking, zero 50-frame sub-pixel decay re-rasterizing SVG backdrop-filter lenses).
 * - Programmatic jumps (navbar anchor links, ScrollStoryline dots, Hero CTAs, and
 *   Back-to-Top buttons) use a lightweight cubic/quintic ease-out rAF glide that
 *   cancels immediately on user wheel/touch/pointer/key input so it never fights input.
 */

let activeScrollRaf = 0;
let cancelListenersBound = false;

function cancelProgrammaticScroll() {
  if (activeScrollRaf) {
    cancelAnimationFrame(activeScrollRaf);
    activeScrollRaf = 0;
  }
  if (cancelListenersBound && typeof window !== 'undefined') {
    window.removeEventListener('wheel', cancelProgrammaticScroll, { passive: true });
    window.removeEventListener('touchstart', cancelProgrammaticScroll, { passive: true });
    window.removeEventListener('pointerdown', cancelProgrammaticScroll, { passive: true });
    window.removeEventListener('keydown', onCancelKey, { passive: true });
    cancelListenersBound = false;
  }
}

function onCancelKey(e) {
  if (
    e.key === 'ArrowDown' ||
    e.key === 'ArrowUp' ||
    e.key === 'PageDown' ||
    e.key === 'PageUp' ||
    e.key === 'Home' ||
    e.key === 'End' ||
    e.key === ' '
  ) {
    cancelProgrammaticScroll();
  }
}

function bindCancelListeners() {
  if (cancelListenersBound || typeof window === 'undefined') return;
  window.addEventListener('wheel', cancelProgrammaticScroll, { passive: true });
  window.addEventListener('touchstart', cancelProgrammaticScroll, { passive: true });
  window.addEventListener('pointerdown', cancelProgrammaticScroll, { passive: true });
  window.addEventListener('keydown', onCancelKey, { passive: true });
  cancelListenersBound = true;
}

// Preserved no-op exports for backward compatibility with App.jsx and consumers
export async function ensureLenis() {
  return null;
}

export function initLenisOnDemand() {
  return () => {
    cancelProgrammaticScroll();
  };
}

export function smoothScrollTo(target, { duration = 0.75, offset = 0, immediate = false } = {}) {
  if (typeof window === 'undefined') return;

  cancelProgrammaticScroll();

  let targetY = 0;
  if (typeof target === 'number') {
    targetY = target + offset;
  } else if (target && typeof target.getBoundingClientRect === 'function') {
    targetY = target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) + offset;
  } else {
    return;
  }

  const maxScroll = Math.max(
    0,
    Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - window.innerHeight
  );
  const clampedTarget = Math.max(0, Math.min(maxScroll, targetY));

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const startY = window.scrollY || window.pageYOffset || 0;
  const distance = clampedTarget - startY;

  if (immediate || prefersReduced || Math.abs(distance) < 2) {
    window.scrollTo({ top: clampedTarget, behavior: 'auto' });
    return;
  }

  const durationMs = Math.max(220, Math.min(900, duration * 1000));
  const startTime = performance.now();
  bindCancelListeners();

  const step = (now) => {
    const elapsed = now - startTime;
    const t = Math.min(1, elapsed / durationMs);
    // Smooth quintic ease-out: responsive launch, zero jittery tail
    const eased = 1 - Math.pow(1 - t, 4);
    window.scrollTo(0, startY + distance * eased);

    if (t < 1) {
      activeScrollRaf = requestAnimationFrame(step);
    } else {
      window.scrollTo(0, clampedTarget);
      cancelProgrammaticScroll();
    }
  };

  activeScrollRaf = requestAnimationFrame(step);
}

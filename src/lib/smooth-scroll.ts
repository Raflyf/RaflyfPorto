/**
 * Unified Smooth Scroll Engine (Lenis + Programmatic Ease-Out Glide)
 *
 * - Always-on smooth wheel physics via lazy-loaded Lenis (never disabled by OS
 *   reduced-motion preference), paused automatically when document.hidden is true.
 * - Exposes the single shared Lenis instance on `window.__lenis` so modals with
 *   `data-lenis-prevent` or `.stop()`/`.start()` lock background scrolling cleanly.
 * - Programmatic jumps (`smoothScrollTo`) delegate directly to the active Lenis
 *   instance so wheel inertia and anchor/showcase jumps never fight each other.
 */

interface LenisInstance {
  raf: (time: number) => void;
  scrollTo: (
    target: number | HTMLElement,
    options?: {
      offset?: number;
      duration?: number;
      immediate?: boolean;
      easing?: (t: number) => number;
      lock?: boolean;
    },
  ) => void;
  stop: () => void;
  start: () => void;
  destroy: () => void;
}

type LenisWindow = Window & { __lenis?: LenisInstance };

let lenisInstance: LenisInstance | null = null;
let lenisPromise: Promise<LenisInstance | null> | null = null;
let lenisRaf = 0;
let activeScrollRaf = 0;
let cancelListenersBound = false;

function startLenisLoop() {
  if (lenisRaf || !lenisInstance || typeof document === 'undefined' || document.hidden) return;
  const tick = (time: number) => {
    if (!lenisInstance || document.hidden) {
      lenisRaf = 0;
      return;
    }
    lenisInstance.raf(time);
    lenisRaf = requestAnimationFrame(tick);
  };
  lenisRaf = requestAnimationFrame(tick);
}

function stopLenisLoop() {
  if (lenisRaf) {
    cancelAnimationFrame(lenisRaf);
    lenisRaf = 0;
  }
}

function cancelProgrammaticScroll() {
  if (activeScrollRaf) {
    cancelAnimationFrame(activeScrollRaf);
    activeScrollRaf = 0;
  }
  if (cancelListenersBound && typeof window !== 'undefined') {
    window.removeEventListener('wheel', cancelProgrammaticScroll);
    window.removeEventListener('touchstart', cancelProgrammaticScroll);
    window.removeEventListener('pointerdown', cancelProgrammaticScroll);
    window.removeEventListener('keydown', onCancelKey);
    cancelListenersBound = false;
  }
}

function onCancelKey(e: KeyboardEvent) {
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

export async function ensureLenis(): Promise<LenisInstance | null> {
  if (typeof window === 'undefined') return null;
  if (lenisInstance) return lenisInstance;
  if (!lenisPromise) {
    lenisPromise = import('lenis')
      .then(({ default: Lenis }) => {
        if (lenisInstance) return lenisInstance;
        const instance = new Lenis({
          lerp: 0.11,
          wheelMultiplier: 1,
          smoothWheel: true,
          syncTouch: false,
          autoRaf: false,
        }) as unknown as LenisInstance;
        lenisInstance = instance;
        (window as LenisWindow).__lenis = instance;
        startLenisLoop();
        return instance;
      })
      .catch(() => {
        lenisPromise = null;
        return null;
      });
  }
  return lenisPromise;
}

export function initLenisOnDemand() {
  if (typeof window === 'undefined') return () => {};

  let disposed = false;
  const activate = () => {
    if (disposed) return;
    window.removeEventListener('wheel', activate);
    window.removeEventListener('keydown', onFirstKey);
    void ensureLenis().then((instance) => {
      if (disposed && instance) {
        stopLenisLoop();
        instance.destroy();
        if (lenisInstance === instance) lenisInstance = null;
        if ((window as LenisWindow).__lenis === instance) delete (window as LenisWindow).__lenis;
      }
    });
  };

  const onFirstKey = (e: KeyboardEvent) => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key)) {
      activate();
    }
  };

  const onVisibility = () => {
    if (document.hidden) {
      stopLenisLoop();
    } else if (lenisInstance) {
      startLenisLoop();
    }
  };

  window.addEventListener('wheel', activate, { passive: true, once: true });
  window.addEventListener('keydown', onFirstKey, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);

  // Also warm Lenis shortly after first paint so smooth wheel is ready immediately.
  const idleTimer = window.setTimeout(activate, 350);

  return () => {
    disposed = true;
    window.clearTimeout(idleTimer);
    window.removeEventListener('wheel', activate);
    window.removeEventListener('keydown', onFirstKey);
    document.removeEventListener('visibilitychange', onVisibility);
    cancelProgrammaticScroll();
    stopLenisLoop();
    if (lenisInstance) {
      lenisInstance.destroy();
      if ((window as LenisWindow).__lenis === lenisInstance) delete (window as LenisWindow).__lenis;
      lenisInstance = null;
      lenisPromise = null;
    }
  };
}

export interface SmoothScrollOptions {
  duration?: number;
  offset?: number;
  immediate?: boolean;
}

export function smoothScrollTo(target: number | Element, { duration = 0.75, offset = 0, immediate = false }: SmoothScrollOptions = {}) {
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

  if (lenisInstance) {
    lenisInstance.scrollTo(clampedTarget, {
      immediate,
      duration: Math.max(0.25, Math.min(1.1, duration)),
      easing: (t) => 1 - Math.pow(1 - t, 4),
    });
    return;
  }

  const startY = window.scrollY || window.pageYOffset || 0;
  const distance = clampedTarget - startY;

  if (immediate || Math.abs(distance) < 2) {
    window.scrollTo({ top: clampedTarget, behavior: 'auto' });
    return;
  }

  const durationMs = Math.max(220, Math.min(900, duration * 1000));
  const startTime = performance.now();
  bindCancelListeners();

  const step = (now: number) => {
    const elapsed = now - startTime;
    const t = Math.min(1, elapsed / durationMs);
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

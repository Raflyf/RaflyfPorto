let lenisInstance = null;
let lenisPromise = null;
let rafId = 0;
let idleFrames = 0;

function stopRaf() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

function wakeRaf() {
  idleFrames = 0;
  if (rafId || !lenisInstance) return;

  const raf = (time) => {
    if (!lenisInstance) {
      rafId = 0;
      return;
    }
    if (!document.hidden) {
      lenisInstance.raf(time);
      const vel = Math.abs(lenisInstance.velocity || 0);
      const delta = Math.abs((lenisInstance.targetScroll || 0) - (lenisInstance.animatedScroll || 0));
      if (lenisInstance.isScrolling || vel > 0.015 || delta > 0.2) {
        idleFrames = 0;
      } else {
        idleFrames++;
      }
      // Pause rAF cleanly after ~10 quiet frames so idle CPU/GPU cost is 0%.
      if (idleFrames > 10) {
        rafId = 0;
        return;
      }
    }
    rafId = requestAnimationFrame(raf);
  };

  rafId = requestAnimationFrame(raf);
}

export async function ensureLenis() {
  if (typeof window === 'undefined') return null;
  if (lenisInstance) {
    wakeRaf();
    return lenisInstance;
  }
  if (!lenisPromise) {
    lenisPromise = Promise.all([
      import('lenis'),
      import('lenis/dist/lenis.css'),
    ]).then(([mod]) => {
      const Lenis = mod.default || mod;
      if (!lenisInstance) {
        lenisInstance = new Lenis({
          lerp: 0.14,
          duration: 0.9,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          orientation: 'vertical',
          gestureOrientation: 'vertical',
          smoothWheel: true,
          syncTouch: false,
          touchInertiaMultiplier: 1.0,
          wheelMultiplier: 1.05,
          respectReducedMotion: false,
        });
        window.__lenis = lenisInstance;
        wakeRaf();
      }
      return lenisInstance;
    }).catch(() => {
      lenisPromise = null;
      return null;
    });
  }
  return lenisPromise;
}

export function initLenisOnDemand() {
  if (typeof window === 'undefined') return () => {};

  const onInput = () => {
    if (lenisInstance) {
      wakeRaf();
    } else {
      ensureLenis();
    }
  };

  const onVisibility = () => {
    if (document.hidden) {
      stopRaf();
    } else if (lenisInstance) {
      wakeRaf();
    }
  };

  window.addEventListener('wheel', onInput, { passive: true });
  window.addEventListener('keydown', onInput, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);

  // Warm the Lenis chunk quietly once initial paint settles so the first wheel flick never stalls.
  let idleId = 0;
  let timerId = 0;
  const preload = () => {
    if (!lenisInstance && !lenisPromise && window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
      ensureLenis();
    }
  };
  if (typeof window.requestIdleCallback === 'function') {
    idleId = window.requestIdleCallback(preload, { timeout: 1400 });
  } else {
    timerId = setTimeout(preload, 900);
  }

  return () => {
    if (idleId && typeof window.cancelIdleCallback === 'function') {
      window.cancelIdleCallback(idleId);
    }
    if (timerId) clearTimeout(timerId);
    window.removeEventListener('wheel', onInput);
    window.removeEventListener('keydown', onInput);
    document.removeEventListener('visibilitychange', onVisibility);
    stopRaf();
    if (lenisInstance) {
      lenisInstance.destroy();
      lenisInstance = null;
    }
    lenisPromise = null;
    delete window.__lenis;
  };
}

export function smoothScrollTo(target, { duration = 0.95, offset = 0, immediate = false } = {}) {
  if (typeof window === 'undefined') return;
  if (lenisInstance) {
    wakeRaf();
    lenisInstance.scrollTo(target, { duration, offset, immediate });
    return;
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
  } else if (target && typeof target.getBoundingClientRect === 'function') {
    const top = target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: immediate ? 'auto' : 'smooth' });
  }

  ensureLenis();
}

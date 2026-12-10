export interface ScrollProgressState {
  scrollY: number;
  progress: number;
}

export type ScrollProgressCallback = (state: ScrollProgressState) => void;

const subscribers = new Set<ScrollProgressCallback>();
let stopFn: (() => void) | null = null;
let lastState = { scrollY: 0, progress: 0 };

function start() {
  let scrollY = 0;
  let winH = 0;
  let bodyH = 0;
  let maxScroll = 1;
  let rafId = 0;
  let hasInteracted = false;

  const updateBounds = () => {
    winH = window.innerHeight || 1;
    bodyH = document.documentElement.scrollHeight;
    maxScroll = Math.max(1, bodyH - winH);
  };

  const emit = () => {
    rafId = 0;
    if (!hasInteracted) return;
    const progress = Math.min(1, Math.max(0, scrollY / maxScroll));
    if (lastState.scrollY === scrollY && lastState.progress === progress) return;
    lastState = { scrollY, progress };
    for (const fn of subscribers) fn(lastState);
  };

  const schedule = () => {
    if (!rafId) rafId = requestAnimationFrame(emit);
  };

  const onScroll = () => {
    hasInteracted = true;
    scrollY = window.scrollY || 0;
    if (!winH || !bodyH) updateBounds();
    schedule();
  };

  let resizeRaf = 0;
  const onResize = () => {
    hasInteracted = true;
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      scrollY = window.scrollY || 0;
      updateBounds();
      schedule();
    });
  };

  const resizeObserver = typeof ResizeObserver !== 'undefined' && document.body
    ? new ResizeObserver(onResize)
    : null;
  resizeObserver?.observe(document.body);

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.fonts?.addEventListener('loadingdone', onResize);

  // Handle mid-page reload scroll restoration only when browser sits idle after initial paint.
  const checkRestoredScroll = () => {
    if (hasInteracted) return;
    const currentY = window.scrollY || 0;
    if (currentY > 0) {
      hasInteracted = true;
      scrollY = currentY;
      updateBounds();
      schedule();
    }
  };

  let restoreIdleId = 0;
  let restoreTimer: ReturnType<typeof setTimeout> | 0 = 0;
  if (typeof window.requestIdleCallback === 'function') {
    restoreIdleId = window.requestIdleCallback(checkRestoredScroll, { timeout: 600 });
  } else {
    restoreTimer = setTimeout(checkRestoredScroll, 400);
  }

  return () => {
    if (restoreIdleId && typeof window.cancelIdleCallback === 'function') {
      window.cancelIdleCallback(restoreIdleId);
    }
    if (restoreTimer) clearTimeout(restoreTimer);
    if (rafId) cancelAnimationFrame(rafId);
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeObserver?.disconnect();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    document.fonts?.removeEventListener('loadingdone', onResize);
  };
}

export function subscribeScrollProgress(callback: ScrollProgressCallback): () => void {
  if (typeof window === 'undefined') return () => {};
  if (!subscribers.size) stopFn = start();
  subscribers.add(callback);
  if (lastState.scrollY > 0) callback(lastState);
  return () => {
    subscribers.delete(callback);
    if (!subscribers.size) {
      stopFn?.();
      stopFn = null;
    }
  };
}

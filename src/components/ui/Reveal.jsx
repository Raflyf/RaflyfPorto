import React, { useEffect, useRef } from 'react';

/**
 * Dual-Observer Hysteresis Scroll Reveal Pool (60/120fps Compositor-Only)
 * - `enterObserver` (`rootMargin: '0px 0px -40px 0px'`) triggers `.revealed` once the
 *   element crosses ~40px inside the visible viewport so entrance motion is clearly seen.
 * - `resetObserver` (`rootMargin: '180px 0px 180px 0px'`) resets `.revealed` only after
 *   the element has scrolled >180px completely off-screen, preserving smooth bidirectional
 *   (down & up) reveal motion while eliminating boundary jitter and mid-viewport churn.
 * - Marks `.reveal-settled` on `transitionend` so resting cards carry zero transition cost.
 */
let enterObserver = null;
let resetObserver = null;
const footerCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
const settleTimers = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
const pendingWrites = new Map();
let flushRaf = 0;

function clearSettleTimer(el) {
  if (!settleTimers) return;
  const prev = settleTimers.get(el);
  if (prev) {
    if (prev.timer) clearTimeout(prev.timer);
    if (prev.onDone) el.removeEventListener('transitionend', prev.onDone);
    settleTimers.delete(el);
  }
}

function markSettledOnFinish(el) {
  if (!el || el.classList.contains('reveal-settled')) return;
  clearSettleTimer(el);

  const onDone = (event) => {
    if (event && event.target !== el) return;
    clearSettleTimer(el);
    if (el.classList.contains('revealed')) {
      el.classList.add('reveal-settled');
    }
  };

  el.addEventListener('transitionend', onDone);
  let timer = 0;
  if (typeof window !== 'undefined' && typeof window.setTimeout === 'function') {
    timer = window.setTimeout(() => {
      if (!el.isConnected) return;
      clearSettleTimer(el);
      if (el.classList.contains('revealed')) {
        el.classList.add('reveal-settled');
      }
    }, 850);
  }
  if (settleTimers) {
    settleTimers.set(el, { timer, onDone });
  }
}

function flushWrites() {
  flushRaf = 0;
  pendingWrites.forEach(({ reveal, fromTop }, el) => {
    if (!el.isConnected) return;
    if (reveal) {
      if (!el.classList.contains('revealed')) {
        el.classList.remove('reveal-settled');
        el.classList.add('revealed');
        markSettledOnFinish(el);
      }
    } else {
      clearSettleTimer(el);
      if (el.classList.contains('revealed') || el.classList.contains('reveal-settled')) {
        el.classList.remove('revealed', 'reveal-settled');
      }
      const hasTop = el.classList.contains('reveal-from-top');
      if (hasTop !== fromTop) {
        el.classList.toggle('reveal-from-top', fromTop);
      }
    }
  });
  pendingWrites.clear();
}

function scheduleWrite(el, state) {
  pendingWrites.set(el, state);
  if (!flushRaf) {
    flushRaf = requestAnimationFrame(flushWrites);
  }
}

function getIsFooterItem(el) {
  if (footerCache && footerCache.has(el)) return footerCache.get(el);
  const val = Boolean(el.closest && el.closest('footer'));
  if (footerCache) footerCache.set(el, val);
  return val;
}

function getObservers() {
  if (enterObserver && resetObserver) {
    return { enter: enterObserver, reset: resetObserver };
  }

  enterObserver = new IntersectionObserver(
    (entries) => {
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        if (!entry.isIntersecting && entry.intersectionRatio <= 0) continue;

        const el = entry.target;
        const vh = entry.rootBounds ? entry.rootBounds.height : 800;
        const visiblePx = entry.intersectionRect ? entry.intersectionRect.height : 0;
        if (
          getIsFooterItem(el) ||
          entry.intersectionRatio >= 0.04 ||
          visiblePx >= 28 ||
          entry.boundingClientRect.height > vh * 0.45
        ) {
          scheduleWrite(el, { reveal: true, fromTop: false });
        }
      }
    },
    {
      threshold: [0, 0.04, 0.12],
      rootMargin: '0px 0px -40px 0px',
    }
  );

  resetObserver = new IntersectionObserver(
    (entries) => {
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        const el = entry.target;
        if (!entry.isIntersecting && entry.intersectionRatio <= 0) {
          scheduleWrite(el, {
            reveal: false,
            fromTop: entry.boundingClientRect.top < 0,
          });
        } else if (getIsFooterItem(el) && entry.boundingClientRect.top < (window.innerHeight || 800)) {
          scheduleWrite(el, { reveal: true, fromTop: false });
        }
      }
    },
    {
      threshold: 0,
      rootMargin: '180px 0px 180px 0px',
    }
  );

  return { enter: enterObserver, reset: resetObserver };
}

export default function Reveal({
  y = 40,
  x = 0,
  scale = null,
  fade = false,
  duration = 0.64,
  delay = 0,
  amount = 0.01,
  as: Tag = 'div',
  className = '',
  style,
  children,
  ...rest
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('revealed', 'reveal-settled');
      return undefined;
    }

    const { enter, reset } = getObservers();
    enter.observe(el);
    reset.observe(el);
    return () => {
      pendingWrites.delete(el);
      clearSettleTimer(el);
      enter.unobserve(el);
      reset.unobserve(el);
    };
  }, [amount]);

  const vars = {
    '--rv-duration': `${duration}s`,
    '--rv-delay': typeof delay === 'number' ? `${delay}s` : delay,
    '--rv-y': `${y}px`,
    '--rv-x': `${x}px`,
    ...(scale != null ? { '--rv-scale': scale } : {}),
  };

  return (
    <Tag
      ref={ref}
      className={`reveal-init${fade ? ' reveal-fade' : ''}${className ? ' ' + className : ''}`}
      style={{ ...vars, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

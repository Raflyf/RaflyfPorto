import React, { useEffect, useRef } from 'react';

/**
 * Compositor-Only Bidirectional Scroll Reveal Pool (60/120fps)
 * - Keeps content visible by default (never gates text existence at opacity: 0).
 * - Immediately marks elements already inside the initial viewport as `.revealed`.
 * - Always runs smooth GPU translate3d reveals regardless of OS reduced-motion settings.
 */
let enterObserver: IntersectionObserver | null = null;
let resetObserver: IntersectionObserver | null = null;
const footerCache: WeakMap<Element, boolean> | null = typeof WeakMap !== 'undefined' ? new WeakMap<Element, boolean>() : null;
const settleTimers: WeakMap<Element, { timer: number; onDone: (event: Event) => void }> | null = typeof WeakMap !== 'undefined' ? new WeakMap<Element, { timer: number; onDone: (event: Event) => void }>() : null;
const pendingWrites = new Map<Element, { reveal: boolean; fromTop: boolean }>();
let flushRaf = 0;

function clearSettleTimer(el: Element) {
  if (!settleTimers) return;
  const prev = settleTimers.get(el);
  if (prev) {
    if (prev.timer) clearTimeout(prev.timer);
    if (prev.onDone) el.removeEventListener('transitionend', prev.onDone);
    settleTimers.delete(el);
  }
}

function markSettledOnFinish(el: Element) {
  if (!el || el.classList.contains('reveal-settled')) return;
  clearSettleTimer(el);

  const onDone = (event: Event) => {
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

function scheduleWrite(el: Element, state: { reveal: boolean; fromTop: boolean }) {
  pendingWrites.set(el, state);
  if (!flushRaf) {
    flushRaf = requestAnimationFrame(flushWrites);
  }
}

function getIsFooterItem(el: Element) {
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
          visiblePx >= 24 ||
          entry.boundingClientRect.height > vh * 0.45
        ) {
          scheduleWrite(el, { reveal: true, fromTop: false });
        }
      }
    },
    {
      threshold: [0, 0.04, 0.12],
      rootMargin: '0px 0px -32px 0px',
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
      rootMargin: '200px 0px 200px 0px',
    }
  );

  return { enter: enterObserver, reset: resetObserver };
}

interface RevealProps {
  y?: number;
  x?: number;
  scale?: number | null;
  fade?: boolean;
  duration?: number;
  delay?: number | string;
  amount?: number;
  as?: React.ElementType;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  [key: string]: unknown;
}

export default function Reveal({
  y = 24,
  x = 0,
  scale = null,
  fade = false,
  duration = 0.56,
  delay = 0,
  amount = 0.01,
  as: Tag = 'div',
  className = '',
  style,
  children,
  ...rest
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('revealed', 'reveal-settled');
      return undefined;
    }

    document.documentElement.classList.add('js-reveal-ready');

    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    if (rect.top < vh * 0.96 && rect.bottom > 0) {
      el.classList.add('revealed', 'reveal-settled');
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

import React, { useEffect, useRef } from 'react';

/**
 * Shared One-Shot IntersectionObserver Pool with rAF-Batched Writes
 * - Uses one observer (`rootMargin: '140px 0px'`) across the page to pre-promote
 *   and smoothly reveal cards just before viewport entry.
 * - Latches `.revealed` once visible and immediately unobserves the element,
 *   eliminating offscreen layer teardown, GPU raster re-uploads, and scroll-back
 *   compositor flicker across both Chrome and Firefox WebRender.
 * - Marks `.reveal-settled` once the entrance transform finishes so settled cards
 *   incur zero transition checks during fast scrolling.
 */
let sharedObserver = null;
const footerCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
const revealedNodes = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
const pendingWrites = new Set();
let flushRaf = 0;

function markSettledOnFinish(el) {
  if (!el || el.classList.contains('reveal-settled')) return;
  const onDone = (event) => {
    if (event && event.target !== el) return;
    el.removeEventListener('transitionend', onDone);
    el.classList.add('reveal-settled');
  };
  el.addEventListener('transitionend', onDone);
  if (typeof window !== 'undefined' && typeof window.setTimeout === 'function') {
    window.setTimeout(() => {
      if (!el.isConnected) return;
      el.removeEventListener('transitionend', onDone);
      el.classList.add('reveal-settled');
    }, 900);
  }
}

function flushWrites() {
  flushRaf = 0;
  pendingWrites.forEach((el) => {
    if (!el.isConnected) return;
    if (revealedNodes) revealedNodes.add(el);
    if (!el.classList.contains('revealed')) {
      el.classList.add('revealed');
    }
    el.classList.remove('reveal-from-top');
    markSettledOnFinish(el);
    sharedObserver?.unobserve(el);
  });
  pendingWrites.clear();
}

function getIsFooterItem(el) {
  if (footerCache && footerCache.has(el)) return footerCache.get(el);
  const val = Boolean(el.closest && el.closest('footer'));
  if (footerCache) footerCache.set(el, val);
  return val;
}

function getSharedObserver() {
  if (sharedObserver) {
    return sharedObserver;
  }

  sharedObserver = new IntersectionObserver(
    (entries) => {
      let dirty = false;
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        const el = entry.target;

        if (entry.isIntersecting || entry.intersectionRatio > 0) {
          const vh = entry.rootBounds ? entry.rootBounds.height : 800;
          const visiblePx = entry.intersectionRect ? entry.intersectionRect.height : 0;
          if (
            getIsFooterItem(el) ||
            entry.intersectionRatio >= 0.02 ||
            visiblePx >= 16 ||
            entry.boundingClientRect.height > vh * 0.45
          ) {
            pendingWrites.add(el);
            dirty = true;
          }
        }
      }

      if (dirty && !flushRaf) {
        flushRaf = requestAnimationFrame(flushWrites);
      }
    },
    {
      threshold: [0, 0.02],
      rootMargin: '140px 0px',
    }
  );

  return sharedObserver;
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
    if (!el) return;

    if ((revealedNodes && revealedNodes.has(el)) || typeof IntersectionObserver === 'undefined') {
      el.classList.add('revealed', 'reveal-settled');
      return;
    }

    const io = getSharedObserver();
    io.observe(el);
    return () => {
      pendingWrites.delete(el);
      io.unobserve(el);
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

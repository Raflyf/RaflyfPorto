import React, { useEffect, useRef } from 'react';

/**
 * Shared IntersectionObserver Pool with rAF-Batched Writes (Zero React Re-Renders, 60/120fps Compositor-Only)
 * - Satu observer (`threshold: [0, 0.12]`) dipakai bersama seluruh halaman.
 * - Status footer di-cache di WeakMap agar tidak memanggil `el.closest('footer')` setiap scroll tick.
 * - Mutasi class digabung dalam satu `requestAnimationFrame` dan melewati node yang state-nya belum berubah.
 */
let sharedObserver = null;
const footerCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
const pendingWrites = new Map();
let flushRaf = 0;

function flushWrites() {
  flushRaf = 0;
  pendingWrites.forEach(({ reveal, fromTop }, el) => {
    if (reveal) {
      if (!el.classList.contains('revealed')) {
        el.classList.add('revealed');
      }
    } else {
      if (el.classList.contains('revealed')) {
        el.classList.remove('revealed');
      }
      const hasTop = el.classList.contains('reveal-from-top');
      if (hasTop !== fromTop) {
        el.classList.toggle('reveal-from-top', fromTop);
      }
    }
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

        if (!entry.isIntersecting || entry.intersectionRatio <= 0) {
          pendingWrites.set(el, { reveal: false, fromTop: entry.boundingClientRect.top < 0 });
          dirty = true;
        } else {
          const vh = entry.rootBounds ? entry.rootBounds.height : 800;
          const visiblePx = entry.intersectionRect ? entry.intersectionRect.height : 0;
          if (
            getIsFooterItem(el) ||
            entry.intersectionRatio >= 0.05 ||
            visiblePx >= 32 ||
            entry.boundingClientRect.height > vh * 0.5
          ) {
            pendingWrites.set(el, { reveal: true, fromTop: false });
            dirty = true;
          }
        }
      }

      if (dirty && !flushRaf) {
        flushRaf = requestAnimationFrame(flushWrites);
      }
    },
    {
      threshold: [0, 0.05],
      rootMargin: '48px 0px',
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
    if (!el || typeof IntersectionObserver === 'undefined') {
      if (el) el.classList.add('revealed');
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

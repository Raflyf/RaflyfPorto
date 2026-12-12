import React, { Suspense, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTerminal } from '../../context/TerminalContext.tsx';
import { useLanguage } from '../../context/LanguageContext.tsx';

const LazyTerminalAI = React.lazy(() => import('./TerminalAI.tsx'));

type WindowWithInitialTargetHash = Window & { __initialTargetHash?: string };

function TerminalPopupObserver({ onOpen }: { onOpen: () => void }) {
  const { isTerminalPopupOpen } = useTerminal();
  useEffect(() => {
    if (isTerminalPopupOpen) onOpen();
  }, [isTerminalPopupOpen, onOpen]);
  return null;
}

function TerminalShellFallback({ label, isPopup = false }: { label: string; isPopup?: boolean }) {
  const inner = (
    <div
      role="region"
      className={`w-full max-w-5xl mx-auto stitch-terminal-window flex flex-col justify-between overflow-hidden ${
        isPopup ? 'h-[90dvh] rounded-xl border border-white/15' : 'h-135 sm:h-150 lg:h-175 rounded-lg'
      }`}
      aria-busy="true"
      aria-label={label}
    >
      {/* Skeleton Header Bar */}
      <div className="stitch-terminal-header flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full t-skel-bar" />
          <span className="h-3 w-3 rounded-full t-skel-bar" />
          <span className="h-3 w-3 rounded-full t-skel-bar" />
          <span className="ml-2 h-3.5 w-36 t-skel-bar" />
        </div>
        <span className="h-6 w-20 rounded-full t-skel-bar" />
      </div>

      {/* Skeleton Control + Shimmer Rows */}
      <div className="flex-1 p-4 sm:p-6 space-y-4 overflow-hidden">
        <div className="flex flex-wrap gap-2">
          <span className="h-7 w-20 rounded-full t-skel-bar" />
          <span className="h-7 w-24 rounded-full t-skel-bar" />
          <span className="h-7 w-16 rounded-full t-skel-bar" />
        </div>
        <div className="space-y-2.5 pt-4">
          <span className="block h-3.5 w-3/4 t-skel-bar" />
          <span className="block h-3.5 w-1/2 t-skel-bar" />
          <span className="block h-3.5 w-2/3 t-skel-bar" />
        </div>
        <div className="pt-2 flex items-center gap-2.5">
          <span className="h-4 w-4 rounded-full border-2 border-[#d97757]/40 border-t-[#d97757] animate-spin" aria-hidden="true" />
          <span className="font-mono text-xs text-[#9e978c]">{label}</span>
        </div>
      </div>

      {/* Skeleton Input Dock */}
      <div className="stitch-terminal-dock p-3 sm:p-4 border-t border-white/10">
        <div className="h-11 w-full rounded-xl t-skel-bar" />
      </div>
    </div>
  );

  if (isPopup && typeof document !== 'undefined') {
    return createPortal(
      <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 p-3 sm:p-4">
        {inner}
      </div>,
      document.body,
    );
  }
  return inner;
}

/**
 * Defers loading the heavy TerminalAI + Markdown chunk until the #lab section
 * approaches the viewport, is targeted by hash, or the popup FAB is opened.
 */
export default function DeferredTerminalAI({
  eagerComponent: EagerComponent = null,
}: {
  eagerComponent?: React.ComponentType<{ onClose?: () => void }> | null;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const { language } = useLanguage();
  const { isTerminalPopupOpen } = useTerminal();
  const [shouldLoad, setShouldLoad] = useState(() => Boolean(EagerComponent));
  const loadingLabel = language === 'id' ? 'Memuat Terminal AI...' : 'Loading AI Terminal...';

  useEffect(() => {
    if (shouldLoad) return;

    if (typeof window !== 'undefined') {
      const target =
        (window as WindowWithInitialTargetHash).__initialTargetHash || window.location.hash.replace('#', '');
      if (target === 'lab') {
        setShouldLoad(true);
        return;
      }
    }

    const onAnchorClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href="#lab"], a[href="/#lab"]');
      if (link) setShouldLoad(true);
    };
    document.addEventListener('click', onAnchorClick, true);

    const el = hostRef.current;
    let observer: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setShouldLoad(true);
            observer?.disconnect();
          }
        },
        { rootMargin: '800px 0px' },
      );
      observer.observe(el);
    } else {
      setShouldLoad(true);
    }

    return () => {
      document.removeEventListener('click', onAnchorClick, true);
      observer?.disconnect();
    };
  }, [shouldLoad]);

  if (EagerComponent) {
    return <EagerComponent />;
  }

  return (
    <div ref={hostRef} className="w-full">
      {!shouldLoad && <TerminalPopupObserver onOpen={() => setShouldLoad(true)} />}
      {shouldLoad ? (
        <Suspense fallback={<TerminalShellFallback label={loadingLabel} isPopup={isTerminalPopupOpen} />}>
          <LazyTerminalAI />
        </Suspense>
      ) : (
        <TerminalShellFallback label={loadingLabel} />
      )}
    </div>
  );
}

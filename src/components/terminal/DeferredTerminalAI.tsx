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
      className={`w-full max-w-5xl mx-auto stitch-terminal-window flex flex-col items-center justify-center gap-3 bg-[#121110] text-[#c2bbb0] ${
        isPopup ? 'h-[90dvh] rounded-xl border border-white/15' : 'h-135 sm:h-150 lg:h-175 rounded-lg'
      }`}
      aria-busy="true"
      aria-label={label}
    >
      <div
        className="w-8 h-8 rounded-full border-2 border-[#d97757]/35 border-t-[#d97757] animate-spin"
        aria-hidden="true"
      />
      <span className="font-mono text-xs text-[#9e978c]">{label}</span>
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

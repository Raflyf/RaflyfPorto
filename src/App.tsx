import React, { useEffect, useState, useRef } from 'react';
import { Routes, Route, Link, useLocation } from './lib/router.tsx';
import { Terminal } from 'lucide-react';
const Home = React.lazy(() => import('./pages/Home'));
// Dashboard is heavy (Chart.js) - code-split so the landing bundle stays light.
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
import FlatLanding from './flat-landing/FlatLanding.tsx';
const StitchDashboard = React.lazy(() => import('./stitch-ui/StitchDashboard'));
const LegacyFloatingNavbar = React.lazy(() => import('./components/layout/LegacyFloatingNavbar'));
import { useTerminal } from './context/TerminalContext.tsx';
import { useLanguage, type LanguageContextValue } from './context/LanguageContext.tsx';
import { telemetry } from './lib/telemetry';
import { initLenisOnDemand, smoothScrollTo } from './lib/smooth-scroll.ts';
import { subscribeScrollProgress } from './lib/scroll-progress.ts';

function GlobalScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let lastProgress = -1;
    return subscribeScrollProgress(({ progress }) => {
      if (Math.abs(progress - lastProgress) < 0.0005) return;
      lastProgress = progress;
      if (barRef.current) {
        barRef.current.style.transform = `scale3d(${progress}, 1, 1)`;
      }
    });
  }, []);

  return (
    <div
      ref={barRef}
      style={{ transform: 'scale3d(0, 1, 1)' }}
      className="fixed top-0 left-0 right-0 h-[3px] bg-linear-to-r from-[#d97757] via-[#e6957a] to-[#a3b18a] z-100 origin-left will-change-transform pointer-events-none"
    />
  );
}

function BackToTopButton({ t }: { t: LanguageContextValue['t'] }) {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    return subscribeScrollProgress(({ scrollY }) => {
      const shouldShow = scrollY > 180;
      setShowBackToTop((prev) => (prev !== shouldShow ? shouldShow : prev));
    });
  }, []);

  return (
    <button 
      onClick={() => smoothScrollTo(0, { duration: 0.95 })}
      style={{
        opacity: showBackToTop ? 1 : 0,
        visibility: showBackToTop ? 'visible' : 'hidden',
        transform: showBackToTop ? 'translate3d(0, 0, 0) scale(1)' : 'translate3d(0, 14px, 0) scale(0.72)',
        pointerEvents: showBackToTop ? 'auto' : 'none',
        transition: showBackToTop
          ? 'opacity 320ms cubic-bezier(0.22, 1, 0.36, 1), transform 360ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear 0s'
          : 'opacity 220ms ease, transform 260ms ease, visibility 0s linear 260ms'
      }}
      className={`w-12 h-12 rounded-full stitch-floating-fab-backtotop flex items-center justify-center cursor-pointer select-none text-[#ece7dd] hover:text-white ${showBackToTop ? '' : 'fab-hidden'}`}
      aria-label={t('nav.backToTop')}
      title={t('nav.backToTop')}
      aria-hidden={!showBackToTop}
      tabIndex={showBackToTop ? 0 : -1}
    >
      <svg className="w-5 h-5 text-[#e6957a]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 15l7-7 7 7" /></svg>
    </button>
  );
}

// Keep per-keystroke terminal updates outside the page's render tree.
function TerminalLauncher({ t }: { t: LanguageContextValue['t'] }) {
  const { setIsTerminalPopupOpen } = useTerminal();
  return (
    <button
      onClick={() => {
        telemetry.logEvent('terminal_open', 'terminal_modal', 'Buka Jendela Terminal AI Modal');
        setIsTerminalPopupOpen(true);
      }}
      className="w-12 h-12 rounded-full stitch-floating-fab-terminal flex items-center justify-center cursor-pointer select-none text-[#ece7dd] hover:text-[#e6957a]"
      aria-label={t('nav.openTerminal')}
      title={t('nav.openTerminal')}
    >
      <Terminal className="w-5 h-5" aria-hidden="true" />
    </button>
  );
}

export default function App() {
  const { t } = useLanguage();
  const location = useLocation();

  // Load smooth-wheel physics (Lenis) on demand on first wheel/scroll action so mount stays free of reflows.
  useEffect(() => initLenisOnDemand(), []);

  const prevPathnameRef = useRef(location.pathname);
  const isLegacyArchiveRoute = location.pathname.startsWith('/archive-v1');

  useEffect(() => {
    document.documentElement.classList.toggle('stitch-active', !isLegacyArchiveRoute);
    if (!isLegacyArchiveRoute && !document.documentElement.classList.contains('dark')) {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    }
  }, [isLegacyArchiveRoute]);

  // Scroll to top on route change, or scroll to a pending deep-link hash target on landing mount
  useEffect(() => {
    const win = window as Window & { __initialTargetHash?: string };
    const initialTarget = win.__initialTargetHash || window.location.hash.replace(/^#/, '');
    if (initialTarget) {
      delete win.__initialTargetHash;
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.href.split('#')[0]);
      }
      let attempts = 0;
      let timerId = 0;
      const tryScroll = () => {
        const el = document.getElementById(initialTarget);
        if (el) {
          smoothScrollTo(el, { duration: 0.75, offset: -76 });
          return;
        }
        if (attempts < 8) {
          attempts += 1;
          timerId = window.setTimeout(tryScroll, 80);
        }
      };
      const rafId = window.requestAnimationFrame(tryScroll);
      return () => {
        window.cancelAnimationFrame(rafId);
        if (timerId) window.clearTimeout(timerId);
      };
    }

    if (prevPathnameRef.current === location.pathname) return undefined;
    prevPathnameRef.current = location.pathname;
    smoothScrollTo(0, { immediate: true });
    return undefined;
  }, [location.pathname]);

  // Global anchor click delegator to prevent appending '#' to browser address bar
  useEffect(() => {
    const cleanHash = () => {
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.href.split('#')[0]);
      }
    };

    window.addEventListener('hashchange', cleanHash);

    const handleAnchorClick = (e: Event) => {
      if (e.defaultPrevented) return;
      const anchor = (e.target as Element | null)?.closest('a[href^="#"]');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href || href === '#' || href.length <= 1) return;

      e.preventDefault();
      const targetId = href.slice(1);
      const targetEl = document.getElementById(targetId);

      if (targetEl) {
        smoothScrollTo(targetEl, { duration: 0.85, offset: -76 });
      }

      cleanHash();
    };

    document.addEventListener('click', handleAnchorClick);
    return () => {
      window.removeEventListener('hashchange', cleanHash);
      document.removeEventListener('click', handleAnchorClick);
    };
  }, []);

  return (
    <>
        {/* Root-Level Unobstructed Scroll Progress Bar (z-[100] always floats above navbar) */}
        <GlobalScrollProgressBar />

        <div className={`min-h-screen relative font-sans ${isLegacyArchiveRoute ? 'bg-background dark:bg-zinc-950 text-foreground selection:bg-cyan-500/20' : 'bg-[#0b0a09] text-[#ece7dd] selection:bg-[#d97757] selection:text-[#1a0c06]'}`}>
          {isLegacyArchiveRoute && (
            <React.Suspense fallback={null}>
              <LegacyFloatingNavbar />
            </React.Suspense>
          )}

          <Routes>
            <Route
              path="/"
              element={<FlatLanding />}
            />
            <Route
              path="/dashboard"
              element={
                <React.Suspense fallback={
                  <div className="min-h-screen flex items-center justify-center bg-[#0b0a09]">
                    <div className="w-9 h-9 rounded-full border-2 border-[#d97757]/35 border-t-[#d97757] animate-spin" aria-label="Memuat Dashboard" />
                  </div>
                }>
                  <StitchDashboard />
                </React.Suspense>
              }
            />
            <Route
              path="/archive-v1"
              element={
                <React.Suspense fallback={
                  <div className="min-h-screen flex items-center justify-center bg-[#0b0a09]">
                    <div className="w-9 h-9 rounded-full border-2 border-[#d97757]/35 border-t-[#d97757] animate-spin" aria-label="Memuat Archive V1" />
                  </div>
                }>
                  <Home />
                </React.Suspense>
              }
            />
            <Route
              path="/archive-v1/dashboard"
              element={
                <React.Suspense fallback={
                  <div className="min-h-screen flex items-center justify-center bg-background dark:bg-zinc-950">
                    <div className="w-9 h-9 rounded-full border-2 border-[#d97757]/35 border-t-[#d97757] animate-spin" aria-label="Memuat Dashboard V1" />
                  </div>
                }>
                  <Dashboard isStitch={false} />
                </React.Suspense>
              }
            />
            {/* Backwards compatibility aliases for preview links */}
            <Route
              path="/preview-stitch"
              element={<FlatLanding />}
            />
            <Route
              path="/preview-stitch/dashboard"
              element={
                <React.Suspense fallback={
                  <div className="min-h-screen flex items-center justify-center bg-[#0b0a09]">
                    <div className="w-9 h-9 rounded-full border-2 border-[#d97757]/35 border-t-[#d97757] animate-spin" aria-label="Memuat Stitch Dashboard" />
                  </div>
                }>
                  <StitchDashboard />
                </React.Suspense>
              }
            />
            <Route
              path="*"
              element={
                <main className="min-h-screen flex flex-col items-center justify-center bg-[#0b0a09] px-6 text-center text-[#ece7dd]">
                  <p className="font-mono text-xs uppercase tracking-widest text-[#d97757]">404</p>
                  <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">Halaman tidak ditemukan</h1>
                  <p className="mt-2 max-w-md text-sm text-[#c2bbb0]">Rute yang diminta tidak tersedia pada aplikasi ini.</p>
                  <Link to="/" className="mt-6 inline-flex items-center rounded-full bg-[#d97757] px-5 py-2.5 text-sm font-bold text-[#1a0c06] hover:bg-[#e6957a]">
                    Kembali ke Beranda
                  </Link>
                </main>
              }
            />
          </Routes>
        
          {/* Floating Action Buttons */}
          {!location.pathname.includes('dashboard') && (
            <div
              className="fixed bottom-6 right-6 z-50 flex flex-col items-center gap-3"
              style={{ bottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))' }}
            >
              <BackToTopButton t={t} />
              
              <TerminalLauncher t={t} />
            </div>
          )}
        </div>
    </>
  );
}

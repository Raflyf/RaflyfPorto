import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import { SECTION_IDS, subscribeScrollSpyDeferred } from '../../lib/scroll-spy.ts';
import { smoothScrollTo } from '../../lib/smooth-scroll.ts';

export default function ScrollStoryline() {
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState('hero');
  const [showActiveLabel, setShowActiveLabel] = useState(false);
  const prevSectionRef = useRef<string | null>(null);
  const percentRef = useRef<HTMLDivElement>(null);

  const sections = useMemo(() => SECTION_IDS.map(id => ({
    id,
    label: t(`storyline.${id}`)
  })), [t]);

  // Auto-hide label seksi: hanya tampil sejenak (1.8s) saat ada perpindahan seksi, lalu otomatis disembunyikan
  useEffect(() => {
    if (prevSectionRef.current !== null && prevSectionRef.current !== activeSection) {
      setShowActiveLabel(true);
      const timer = setTimeout(() => {
        setShowActiveLabel(false);
      }, 1800);
      prevSectionRef.current = activeSection;
      return () => clearTimeout(timer);
    }
    prevSectionRef.current = activeSection;
  }, [activeSection]);

  useEffect(() => {
    let lastPercent = -1;
    let lastWriteTime = 0;
    let settleTimer: ReturnType<typeof setTimeout> | undefined;

    const writePercent = (value: number) => {
      if (percentRef.current) {
        percentRef.current.textContent = `${value.toString().padStart(2, '0')}%`;
      }
      lastPercent = value;
      lastWriteTime = performance.now();
    };

    const unsub = subscribeScrollSpyDeferred(({ activeSection, percent, scrollY, width }) => {
      if (width < 1280) return;

      // Throttle numeric percentage text writes to 5Hz + exact settle value so scrolling
      // stays free of per-frame text layout passes while digits remain crisp and legible.
      if (percent !== lastPercent) {
        const now = performance.now();
        if (settleTimer) {
          clearTimeout(settleTimer);
          settleTimer = undefined;
        }
        if (now - lastWriteTime >= 200 || percent === 0 || percent === 100) {
          writePercent(percent);
        } else {
          settleTimer = setTimeout(() => {
            settleTimer = undefined;
            writePercent(percent);
          }, 160);
        }
      }

      const current = scrollY < 100 ? 'hero' : activeSection;
      setActiveSection(prev => (prev !== current ? current : prev));
    });

    return () => {
      if (settleTimer) clearTimeout(settleTimer);
      unsub();
    };
  }, []);

  const scrollTo = (e: React.MouseEvent<HTMLButtonElement>, id: string) => {
    if (e && e.currentTarget) {
      e.currentTarget.blur();
    }
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      smoothScrollTo(el, { duration: 0.95, offset: -70 });
    }
  };

  return (
    <aside
      className="fixed right-5 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col items-end gap-2 pointer-events-auto select-none"
      style={{ contain: 'layout style' }}
      aria-label="Navigasi Cerita"
    >
      <div className="stitch-storyline-rail relative flex flex-col items-center gap-0.5 p-1.5 rounded-full">
        {sections.map((sec) => {
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={(e) => scrollTo(e, sec.id)}
              className="stitch-raw-btn group relative flex items-center justify-center w-6 h-6 rounded-full focus:outline-none focus-visible:ring-1.5 focus-visible:ring-cyan-400/80 cursor-pointer"
              aria-label={`${t('storyline.scrollTo')} ${sec.label}`}
            >
              {/* Hover / Active Tooltip (zero nested backdrop-filter) */}
              <span className={`absolute right-7 px-2 py-0.5 rounded-md text-[10px] font-medium tracking-wide uppercase whitespace-nowrap transition-[opacity,transform] duration-200 pointer-events-none border ${
                isActive && showActiveLabel
                  ? 'opacity-100 bg-[#0b101d]/94 text-cyan-300 border-cyan-400/35 translate-x-0 shadow-lg'
                  : 'opacity-0 group-hover:opacity-100 bg-[#080c16]/94 text-zinc-200 border-white/15 translate-x-1 group-hover:translate-x-0'
              }`}>
                {sec.label}
              </span>

              {/* Fixed-geometry dot animated purely via transform scale (zero layout shift) */}
              <div
                className={`w-2.5 h-2.5 rounded-full transition-transform duration-300 ${
                  isActive
                    ? 'bg-linear-to-tr from-cyan-400 to-white shadow-[0_0_8px_rgba(34,211,238,0.85)] ring-1.5 ring-cyan-400/50 scale-110'
                    : 'bg-zinc-500 scale-[0.6] group-hover:bg-zinc-200 group-hover:scale-85'
                }`}
              />
            </button>
          );
        })}

        {/* Minimalist Live Scrubber Percentage Indicator (isolated strict containment + throttled ref write) */}
        <div
          ref={percentRef}
          className="pt-1 mt-0.5 border-t border-white/12 text-[8px] font-mono font-bold text-zinc-300 tracking-tighter tabular-nums text-center"
          style={{ contain: 'layout size style', width: '26px', height: '18px', lineHeight: '14px' }}
          title="Scroll Progress"
        >
          00%
        </div>
      </div>
    </aside>
  );
}

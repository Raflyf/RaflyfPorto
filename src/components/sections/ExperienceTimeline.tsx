import React, { useRef, useMemo, useState, useEffect } from 'react';
import { getTimelineData } from '../../data';
import { useLanguage } from '../../context/LanguageContext';
import { Briefcase, GraduationCap } from 'lucide-react';
import Reveal from '../ui/Reveal.tsx';
import { subscribeScrollProgress } from '../../lib/scroll-progress.ts';

function TimelineProgressBeam({ containerRef }: { containerRef: React.RefObject<HTMLElement | null> }) {
  const beamRef = useRef<HTMLDivElement>(null);
  const boundsRef = useRef({ top: 0, height: 1, winH: 0 });

  useEffect(() => {
    let lastProgress = -1;
    let resizeRaf = 0;

    const measureBounds = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      boundsRef.current = {
        top: rect.top + (window.scrollY || 0),
        height: Math.max(1, rect.height),
        winH: window.innerHeight || 0,
      };
    };

    const updateBeam = (scrollY: number) => {
      if (!beamRef.current) return;
      const { top, height, winH } = boundsRef.current;
      const progress = Math.min(1, Math.max(0, (scrollY + winH * 0.5 - top) / height));
      if (Math.abs(progress - lastProgress) < 0.0005) return;
      lastProgress = progress;
      beamRef.current.style.transform = `scale3d(1, ${progress}, 1)`;
    };

    const rafId = requestAnimationFrame(() => {
      measureBounds();
      updateBeam(window.scrollY || 0);
    });

    const onResize = () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        measureBounds();
        lastProgress = -1;
        updateBeam(window.scrollY || 0);
      });
    };

    window.addEventListener('resize', onResize, { passive: true });
    const unsub = subscribeScrollProgress(({ scrollY }) => updateBeam(scrollY));
    return () => {
      cancelAnimationFrame(rafId);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      window.removeEventListener('resize', onResize);
      unsub();
    };
  }, [containerRef]);

  return (
    <div
      ref={beamRef}
      style={{ transform: 'scale3d(1, 0, 1)' }}
      className="absolute left-8 sm:left-1/2 top-0 bottom-0 w-0.5 bg-linear-to-b from-cyan-400 via-indigo-500 to-emerald-400 origin-top will-change-transform sm:-translate-x-1/2 shadow-[0_0_10px_rgba(34,211,238,0.75)] z-0"
    />
  );
}

export default function ExperienceTimeline() {
  const { language, t } = useLanguage();
  const timelineData = useMemo(() => getTimelineData(language), [language]);
  const containerRef = useRef<HTMLElement>(null);
  const [beamActive, setBeamActive] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setBeamActive(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setBeamActive(true);
          observer.disconnect();
        }
      },
      { rootMargin: '400px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="timeline" ref={containerRef} className="relative px-4 sm:px-6 w-full max-w-4xl mx-auto pt-24 pb-24">
      <Reveal className="text-center space-y-4 mb-16">
        <div className="inline-flex items-center gap-2 rounded-full stitch-badge-crystal px-3.5 py-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">{t('timeline.badge')}</span>
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white">
          {t('timeline.title')}
        </h2>
        <p className="text-zinc-400 max-w-2xl mx-auto text-base sm:text-lg">
          {t('timeline.subtitle')}
        </p>
      </Reveal>

      <div className="relative pl-8 sm:pl-0">
        {/* Base Timeline Line (Gray) */}
        <div className="absolute left-8 sm:left-1/2 top-0 bottom-0 w-0.5 bg-white/10 transform sm:-translate-x-1/2" />

        {/* Scroll-Driven Light Beam Line (mounted only near viewport to avoid mount-time offsetParent reflow) */}
        {beamActive && <TimelineProgressBeam containerRef={containerRef} />}

        <div className="space-y-12">
          {timelineData.map((item, index) => {
            const isLeft = index % 2 === 0;
            const isEducation = item.type === 'education';

            return (
              <div
                key={index}
                className={`relative flex flex-col sm:flex-row items-start sm:items-center ${isLeft ? 'sm:justify-start' : 'sm:justify-end'} group`}
              >
                {/* Timeline Dot */}
                <div className="absolute left-0 sm:left-1/2 w-8 h-8 rounded-full stitch-timeline-orb flex items-center justify-center transform -translate-x-1/2 sm:-translate-x-1/2 z-10 group-hover:scale-125 transition-transform duration-300">
                  <div className={`w-3 h-3 rounded-full ${isEducation ? 'bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,1)]' : 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,1)]'}`} />
                </div>

                {/* Content Card */}
                <div className={`w-full sm:w-[45%] pl-8 sm:pl-0 ${isLeft ? 'sm:pr-12 sm:text-right' : 'sm:pl-12 sm:text-left'}`}>
                  <Reveal
                    delay={(index % 2) * 0.08}
                    className="liquid-glass liquid-glass-hover p-6 sm:p-7 relative overflow-hidden text-left"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <span className="px-3 py-1 text-[10px] font-semibold tracking-wider text-cyan-300 stitch-btn-glass rounded-full uppercase">
                        {item.period}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-bold text-white mb-1 flex items-center gap-2">
                      {isEducation ? <GraduationCap className="w-5 h-5 text-indigo-400 shrink-0" /> : <Briefcase className="w-5 h-5 text-cyan-400 shrink-0" />}
                      <span>{item.title}</span>
                    </h3>
                    <p className="text-xs sm:text-sm font-medium text-cyan-400/90 mb-3">{item.institution}</p>
                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      {item.description}
                    </p>
                  </Reveal>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

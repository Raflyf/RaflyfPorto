import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Globe,
  GraduationCap,
  LayoutDashboard,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Moon,
  Pause,
  Play,
  Plus,
  Send,
  Star,
  Sun,
  Terminal,
  X,
} from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { telemetry } from '../lib/telemetry.ts';
import { subscribeScrollSpyDeferred } from '../lib/scroll-spy.ts';
import { smoothScrollTo } from '../lib/smooth-scroll.ts';
import { spawnMicroParticles } from '../lib/micro-particles.ts';
import {
  CERTIFICATES_DATA,
  DEVELOPER_PROFILE,
  PROJECTS_DATA,
  getCertificatesData,
  getDeveloperProfile,
  getProjectsData,
  getTimelineData,
} from '../data.ts';
import Reveal from '../components/ui/Reveal.tsx';
import DeferredTerminalAI from '../components/terminal/DeferredTerminalAI.tsx';
import GithubIcon from '../stitch-ui/components/GithubIcon.tsx';
import HeroMagneticGrid from './HeroMagneticGrid.tsx';
import './flat.css';

type Project = (typeof PROJECTS_DATA)[number];
type Certificate = (typeof CERTIFICATES_DATA)[number];

const NAV_ITEMS: Array<{ id: string }> = [
  { id: 'about' },
  { id: 'skills' },
  { id: 'projects' },
  { id: 'certificates' },
  { id: 'timeline' },
  { id: 'lab' },
  { id: 'contact' },
];

function normalizePublicAssetUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (/^(?:https?:|data:|blob:|\/)/i.test(url)) return url;
  return `/${url}`;
}

function toCertThumbUrl(imageUrl: string): string {
  const normalized = normalizePublicAssetUrl(imageUrl);
  return normalized.replace(/^\/certificates\/images\//, '/certificates/thumbs/');
}

function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  smoothScrollTo(el, { duration: 0.85, offset: id === 'projects' ? 0 : -76 });
}

function copyTextSafe(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
  }
  return Promise.resolve(false);
}

function SectionHead({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <Reveal className="mb-12 max-w-3xl space-y-4">
      <span aria-hidden="true" className="mb-2 block h-1.5 w-14 bg-[#d97757]" />
      <h2 className="flat-section-title">{title}</h2>
      <p className="text-base leading-relaxed text-[#c2bbb0] sm:text-lg">{subtitle}</p>
    </Reveal>
  );
}

function CornerTicks() {
  return (
    <>
      <span aria-hidden="true" className="flat-corner-tick flat-corner-tl" />
      <span aria-hidden="true" className="flat-corner-tick flat-corner-tr" />
      <span aria-hidden="true" className="flat-corner-tick flat-corner-bl" />
      <span aria-hidden="true" className="flat-corner-tick flat-corner-br" />
    </>
  );
}

const CIPHER_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#_+';

function ScrambleText({ text, className = '' }: { text: string; className?: string }) {
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<number>(0);

  useEffect(() => {
    setDisplay(text);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [text]);

  const trigger = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    let step = 0;
    const total = text.length;
    timerRef.current = window.setInterval(() => {
      step += 0.65;
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '.' || ch === '@' || idx < step) return ch;
          return CIPHER_CHARS[(Math.floor(step * 7) + idx * 5) % CIPHER_CHARS.length];
        })
        .join('');
      setDisplay(next);
      if (step >= total) {
        window.clearInterval(timerRef.current);
        timerRef.current = 0;
        setDisplay(text);
      }
    }, 24);
  };

  return (
    <span onMouseEnter={trigger} className={className}>
      {display}
    </span>
  );
}

function CountUpMetric({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [shown, setShown] = useState(value);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const duration = 850;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setShown(Math.max(1, Math.round(value * eased)));
      if (progress < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [value]);

  return (
    <span className="tabular-nums">
      {shown}
      {suffix}
    </span>
  );
}

function LiveClock() {
  const [now, setNow] = useState('');
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const update = () => {
      if (!document.hidden) setNow(fmt.format(new Date()));
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);
  return <span className="tabular-nums">{now || '--:--:--'}</span>;
}

function FlatNav() {
  const { language, toggleLanguage, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const [activeSection, setActiveSection] = useState('hero');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);

  useEffect(
    () =>
      subscribeScrollSpyDeferred(({ activeSection: current }) => {
        if (current) setActiveSection(current);
      }),
    [],
  );

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        burgerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const goTo = (e: React.SyntheticEvent, id: string) => {
    e.preventDefault();
    setMobileOpen(false);
    setActiveSection(id);
    telemetry.logEvent('nav_click', `#${id}`, `Navigasi: ${id}`);
    scrollToId(id);
  };

  const copyEmail = (originEl?: HTMLElement | null) => {
    void copyTextSafe(DEVELOPER_PROFILE.email).then((ok) => {
      if (!ok) return;
      setCopied(true);
      spawnMicroParticles(originEl);
      telemetry.logEvent('email_copy', 'navbar_copy_email', 'Salin Email dari Navigasi');
      window.setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="flat-mobile-backdrop lg:hidden"
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <header className="flat-nav">
        <div className="flat-nav-inner">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              smoothScrollTo(0, { duration: 0.75 });
            }}
            className="flat-display mr-2 min-h-11 px-1 text-lg font-extrabold tracking-tight text-white cursor-pointer"
            aria-label={language === 'id' ? 'Rafly Firmansyah - kembali ke atas' : 'Rafly Firmansyah - back to top'}
          >
            RF<span className="text-[#d97757]">.dev</span>
          </button>

          <nav
            className="mx-auto hidden items-center gap-1 lg:flex"
            aria-label={language === 'id' ? 'Navigasi utama' : 'Primary navigation'}
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => goTo(e, item.id)}
                className={`flat-nav-link ${activeSection === item.id ? 'active' : ''}`}
                aria-current={activeSection === item.id ? 'true' : undefined}
              >
                {t(`nav.${item.id}`)}
              </a>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <Link
              to="/dashboard"
              className="flat-nav-iconbtn flat-hide-sm"
              aria-label={t('nav.dashboardFull')}
              title={t('nav.dashboardFull')}
            >
              <span className="hidden xl:inline">{t('nav.dashboard')}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="flat-nav-iconbtn !px-0"
              aria-label={isDark ? t('nav.lightMode') : t('nav.darkMode')}
              title={isDark ? t('nav.lightMode') : t('nav.darkMode')}
            >
              <span key={isDark ? 'sun' : 'moon'} className="t-icon-swap inline-flex items-center justify-center">
                {isDark ? <Sun className="h-4 w-4 text-[#e6957a]" aria-hidden="true" /> : <Moon className="h-4 w-4 text-[#b84d2b]" aria-hidden="true" />}
              </span>
            </button>
            <button
              type="button"
              onClick={toggleLanguage}
              className="flat-nav-iconbtn"
              aria-label={t('nav.switchLanguage')}
              title={t('nav.switchLanguage')}
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              <span>{language.toUpperCase()}</span>
            </button>
            <button
              type="button"
              onClick={(e) => copyEmail(e.currentTarget)}
              className="flat-nav-iconbtn flat-hide-sm"
              aria-label={copied ? t('contact.copied') : t('contact.copyEmail')}
              title={copied ? t('contact.copied') : t('contact.copyEmail')}
            >
              {copied ? <Check className="h-4 w-4 text-emerald-400 t-success-pop" aria-hidden="true" /> : <Mail className="h-4 w-4" aria-hidden="true" />}
            </button>
            <a
              href="#contact"
              onClick={(e) => goTo(e, 'contact')}
              className="flat-btn-primary flat-hide-md !min-h-10 !px-4 !py-2 text-sm"
              data-magnetic="true"
            >
              {language === 'id' ? 'Hubungi Saya' : 'Contact Me'}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <button
              ref={burgerRef}
              type="button"
              className="flat-nav-iconbtn flat-nav-burger"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="flat-mobile-nav-panel"
              aria-label={
                mobileOpen
                  ? language === 'id'
                    ? 'Tutup menu navigasi'
                    : 'Close navigation menu'
                  : language === 'id'
                    ? 'Buka menu navigasi'
                    : 'Open navigation menu'
              }
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            id="flat-mobile-nav-panel"
            className="flat-mobile-panel flat-rise flat-rise-fast lg:hidden"
            aria-label={language === 'id' ? 'Navigasi seluler' : 'Mobile navigation'}
          >
            <div className="space-y-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => goTo(e, item.id)}
                  className={`flat-nav-link ${activeSection === item.id ? 'active' : ''}`}
                  aria-current={activeSection === item.id ? 'true' : undefined}
                >
                  {t(`nav.${item.id}`)}
                </a>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-4">
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flat-btn-ghost !px-3 !py-2.5 text-xs"
              >
                <LayoutDashboard className="h-4 w-4 text-[#d97757]" aria-hidden="true" />
                {t('nav.dashboard')}
              </Link>
              <button
                type="button"
                onClick={(e) => {
                  copyEmail(e.currentTarget);
                }}
                className="flat-btn-ghost !px-3 !py-2.5 text-xs"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400 t-success-pop" aria-hidden="true" /> : <Mail className="h-4 w-4 text-[#d97757]" aria-hidden="true" />}
                {copied ? t('contact.copied') : t('contact.copyEmail')}
              </button>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="flat-btn-ghost mt-2 w-full !py-2 text-xs"
            >
              {isDark ? <Sun className="h-4 w-4 text-[#d97757]" aria-hidden="true" /> : <Moon className="h-4 w-4 text-[#b84d2b]" aria-hidden="true" />}
              <span>{isDark ? t('nav.lightMode') : t('nav.darkMode')}</span>
            </button>

            <a
              href="#contact"
              onClick={(e) => goTo(e, 'contact')}
              className="flat-btn-primary mt-3 w-full text-sm"
            >
              {language === 'id' ? 'Hubungi Saya' : 'Contact Me'}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </nav>
        )}
      </header>
    </>
  );
}

function HeroDeck({
  projects,
  language,
  getStars,
}: {
  projects: Project[];
  language: string;
  getStars: (project: Project) => number;
}) {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [manualPaused, setManualPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(() => (typeof document !== 'undefined' ? document.hidden : false));
  const deckTouchStartXRef = useRef<number | null>(null);
  const isPaused = manualPaused || hoverPaused || focusPaused || tabHidden;
  const project = projects[index] ?? projects[0];

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  if (!project) return null;
  const selectIndex = (nextIndex: number) => {
    setIndex(nextIndex);
    setCycle((value) => value + 1);
  };
  const prev = () => selectIndex((index - 1 + projects.length) % projects.length);
  const next = () => selectIndex((index + 1) % projects.length);
  const handleProgressEnd = (e: React.AnimationEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || projects.length <= 1) return;
    setIndex((value) => (value + 1) % projects.length);
    setCycle((value) => value + 1);
  };
  const pauseLabel = manualPaused ? t('hero.resumeAuto') : t('hero.pauseAuto');

  return (
    <div
      className="flat-card flat-spotlight flat-instrument p-5 sm:p-7"
      data-tilt="true"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setHoverPaused(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setHoverPaused(false);
      }}
      onFocus={(e) => {
        if ((e.target as HTMLElement).matches?.(':focus-visible')) {
          setFocusPaused(true);
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocusPaused(false);
        }
      }}
      onTouchStart={(e) => {
        deckTouchStartXRef.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const startX = deckTouchStartXRef.current;
        deckTouchStartXRef.current = null;
        if (startX === null || projects.length <= 1) return;
        const endX = e.changedTouches[0]?.clientX ?? startX;
        const dx = endX - startX;
        if (Math.abs(dx) > 44) {
          if (dx < 0) next();
          else prev();
        }
      }}
    >
      <CornerTicks />
      <div className="flex flex-wrap items-center gap-2">
        <span className="min-w-0 flex-1 truncate font-mono text-xs uppercase tracking-wider text-[#9e978c]">
          {language === 'id' ? 'Sorotan Karya' : 'Featured Work'}
        </span>
        <span className="flat-chip !normal-case !tracking-normal tabular-nums">
          {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setManualPaused((value) => !value)}
            className="flat-nav-iconbtn !h-10 !min-w-10 !px-0"
            aria-label={pauseLabel}
            aria-pressed={manualPaused}
            title={pauseLabel}
          >
            {manualPaused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={prev}
            className="flat-nav-iconbtn !h-10 !min-w-10 !px-0"
            aria-label={t('hero.prevProject')}
            title={t('hero.prevProject')}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={next}
            className="flat-nav-iconbtn !h-10 !min-w-10 !px-0"
            aria-label={t('hero.nextProject')}
            title={t('hero.nextProject')}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div key={`slide-${project.id}`} className="flat-rise flat-rise-fast mt-5 flex min-h-[296px] flex-col">
        <div className="flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flat-chip !border-transparent !bg-[#d97757] !normal-case !tracking-normal !text-[#1a0c06]">
              {project.badge}
            </span>
            <span className="text-xs font-medium text-[#9e978c]">{project.categoryLabel}</span>
          </div>
          <h2 className="flat-display mt-4 break-words text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {project.title}
          </h2>
          <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-[#c2bbb0]">{project.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {project.techStack.slice(0, 5).map((tech) => (
              <span key={tech} className="flat-tag">
                {tech}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-white tabular-nums">
            <Star className="h-4 w-4 fill-amber-300 text-amber-300" aria-hidden="true" />
            {getStars(project)}
            <span className="font-normal text-[#9e978c]">{t('projects.stars')}</span>
          </span>
          <span className="flex flex-wrap items-center gap-2">
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => telemetry.logEvent('project_click', `${project.id}_demo`, `Demo: ${project.title}`)}
                className="flat-btn-ghost !min-h-10 !px-4 !py-2 text-xs"
              >
                {t('projects.liveDemo')}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => telemetry.logEvent('project_click', project.id, `Repo: ${project.title}`)}
              className="flat-btn-primary !min-h-10 !px-4 !py-2 text-xs"
            >
              <GithubIcon className="h-3.5 w-3.5" />
              {t('projects.viewRepo')}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </span>
        </div>
      </div>

      <div className="flat-deck-progress mt-5" aria-hidden="true" key={`progress-${index}-${cycle}-${project.id}`}>
        <div
          className="flat-deck-progress-fill"
          style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
          onAnimationEnd={handleProgressEnd}
        />
      </div>

      <div
        className="mt-2 flex flex-wrap items-center gap-0.5"
        role="group"
        aria-label={language === 'id' ? 'Pilih proyek unggulan' : 'Select featured project'}
      >
        {projects.map((item, itemIndex) => (
          <button
            key={item.id}
            type="button"
            aria-current={itemIndex === index ? 'true' : undefined}
            aria-label={item.title}
            title={item.title}
            onClick={() => selectIndex(itemIndex)}
            className="flex min-h-10 items-center px-1 cursor-pointer"
          >
            <span
              className={`block h-2 rounded-full transition-all duration-300 ${
                itemIndex === index ? 'w-7 bg-[#d97757]' : 'w-2.5 bg-white/25 hover:bg-white/50'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function EditorialTechBand({ terms }: { terms: string[] }) {
  return (
    <div className="flat-marquee-wrap" aria-hidden="true">
      <div className="flat-marquee-band">
        <div className="flat-marquee-track" data-marquee-track="">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flat-marquee-list">
              {terms.map((term) => (
                <li key={`${copy}-${term}`}>{term}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProjectsSection({
  language,
  getStars,
}: {
  language: string;
  getStars: (project: Project) => number;
}) {
  const { t } = useLanguage();
  const projects = useMemo(() => getProjectsData(language as 'id' | 'en'), [language]);
  const [filter, setFilter] = useState('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true,
  );
  const pinRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const watermarkRef = useRef<HTMLSpanElement>(null);
  const activeIndexRef = useRef(0);
  const directionRef = useRef<1 | -1>(1);
  const programmaticJumpUntilRef = useRef(0);
  const touchStartXRef = useRef<number | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(projects.map((project) => project.category))),
    [projects],
  );

  const filterLabel = (category: string): string => {
    if (category === 'all') return t('projects.tabAll');
    if (category === 'ai-ml') return t('projects.tabAi');
    if (category === 'tools') return t('projects.tabTools');
    if (category === 'web') return t('projects.tabWeb');
    return projects.find((project) => project.category === category)?.categoryLabel ?? category;
  };

  const countFor = (category: string): number => {
    if (category === 'all') return projects.length;
    if (category === 'tools') return projects.filter((p) => p.category === 'tools' || p.category === 'cv-tools').length;
    return projects.filter((p) => p.category === category).length;
  };

  const filtered = useMemo(
    () =>
      projects.filter((project) => {
        if (filter === 'all') return true;
        if (filter === 'tools') return project.category === 'tools' || project.category === 'cv-tools';
        return project.category === filter;
      }),
    [projects, filter],
  );

  const safeIndex = Math.min(activeIndex, Math.max(0, filtered.length - 1));
  const activeProject = filtered[safeIndex] ?? filtered[0];
  const nextProject = filtered.length > 1 ? filtered[(safeIndex + 1) % filtered.length] : null;

  useEffect(() => {
    activeIndexRef.current = safeIndex;
  }, [safeIndex]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Scroll-craft timeline scrubbing across desktop AND mobile: updates GPU progress bar
  // directly in rAF and only calls setState when the active chapter crosses a boundary.
  useEffect(() => {
    let rafId = 0;
    const updateFromScroll = () => {
      rafId = 0;
      const pin = pinRef.current;
      if (!pin || document.hidden) return;
      const rect = pin.getBoundingClientRect();
      const totalScrollable = Math.max(0, pin.offsetHeight - window.innerHeight);
      const count = filtered.length;
      const clamped = totalScrollable <= 1 ? 0 : Math.max(0, Math.min(1, -rect.top / totalScrollable));

      if (progressBarRef.current) {
        const visualScale = count <= 1 ? 1 : clamped;
        progressBarRef.current.style.transform = `scaleX(${visualScale.toFixed(4)})`;
      }

      if (watermarkRef.current) {
        const shiftX = (0.5 - clamped) * 44;
        watermarkRef.current.style.transform = `translate3d(${shiftX.toFixed(1)}px, 0, 0)`;
      }

      if (performance.now() >= programmaticJumpUntilRef.current) {
        const nextIdx = count <= 1 ? 0 : Math.min(count - 1, Math.round(clamped * (count - 1)));
        if (nextIdx !== activeIndexRef.current) {
          directionRef.current = nextIdx >= activeIndexRef.current ? 1 : -1;
          activeIndexRef.current = nextIdx;
          setActiveIndex(nextIdx);
        }
      }
    };

    const onScroll = () => {
      if (rafId || document.hidden) return;
      rafId = requestAnimationFrame(updateFromScroll);
    };

    const releaseJumpLock = () => {
      programmaticJumpUntilRef.current = 0;
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('wheel', releaseJumpLock, { passive: true });
    window.addEventListener('touchstart', releaseJumpLock, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('wheel', releaseJumpLock);
      window.removeEventListener('touchstart', releaseJumpLock);
    };
  }, [filtered.length]);

  const jumpToProject = useCallback(
    (targetIndex: number) => {
      const count = filtered.length;
      if (count === 0) return;
      const clampedIdx = Math.max(0, Math.min(count - 1, targetIndex));
      directionRef.current = clampedIdx >= activeIndexRef.current ? 1 : -1;
      activeIndexRef.current = clampedIdx;
      setActiveIndex(clampedIdx);

      const pin = pinRef.current;
      if (!pin) return;
      const pinTop = pin.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
      const totalScrollable = Math.max(0, pin.offsetHeight - window.innerHeight);
      const fraction = count <= 1 ? 0 : clampedIdx / (count - 1);
      const targetY = pinTop + fraction * totalScrollable;
      programmaticJumpUntilRef.current = performance.now() + 720;
      smoothScrollTo(targetY, { duration: 0.65 });
    },
    [filtered.length],
  );

  const handleFilterChange = (category: string) => {
    // Re-anchor scrollY to pinTop IMMEDIATELY BEFORE shrinking runway height so the sticky
    // viewport stays pixel-locked with zero jump or reverse-scroll glitch.
    if (pinRef.current) {
      const rect = pinRef.current.getBoundingClientRect();
      if (rect.top < 0) {
        const pinTop = Math.round(rect.top + (window.scrollY || window.pageYOffset || 0));
        programmaticJumpUntilRef.current = performance.now() + 260;
        smoothScrollTo(pinTop, { immediate: true });
      }
    }

    directionRef.current = 1;
    activeIndexRef.current = 0;
    setFilter(category);
    setActiveIndex(0);
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'scaleX(0)';
    }
    if (watermarkRef.current) {
      watermarkRef.current.style.transform = 'translate3d(22px, 0, 0)';
    }
    telemetry.logEvent('filter_click', `project_${category}`, `Filter Proyek: ${filterLabel(category)}`);
  };

  const runwayStepSvh = isDesktop ? 58 : 44;
  const runwayHeight =
    filtered.length > 1 ? `calc(100svh + ${(filtered.length - 1) * runwayStepSvh}svh)` : undefined;

  return (
    <section id="projects" className="flat-section flat-field-cool">
      <div
        ref={pinRef}
        className="flat-showcase-pin"
        style={runwayHeight ? { minHeight: runwayHeight } : undefined}
      >
        <div className="flat-section-inner flat-showcase-sticky mx-auto w-full max-w-7xl px-4 sm:px-6">
          {/* Header + category filter bar */}
          <div className="mb-3 flex flex-col gap-2.5 lg:mb-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl space-y-1">
              <span aria-hidden="true" className="block h-1 w-10 bg-[#d97757]" />
              <h2 className="flat-display text-xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-[2.15rem]">
                {t('projects.title')}
              </h2>
              <p className="hidden text-xs leading-relaxed text-[#c2bbb0] sm:block sm:text-sm">{t('projects.subtitle')}</p>
            </div>

            <div
              className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-0.5 lg:flex-wrap lg:overflow-visible"
              role="group"
              aria-label={language === 'id' ? 'Filter kategori proyek' : 'Filter project categories'}
            >
              {['all', ...categories].map((category) => {
                const active = filter === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleFilterChange(category)}
                    aria-pressed={active}
                    className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors duration-200 cursor-pointer ${
                      active
                        ? 'bg-[#d97757] text-[#1a0c06]'
                        : 'border border-white/12 bg-[#171512] text-[#c2bbb0] hover:border-[#d97757]/60 hover:text-white'
                    }`}
                  >
                    <span>{filterLabel(category)}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                        active ? 'bg-black/15 text-[#1a0c06]' : 'bg-white/8 text-[#9e978c]'
                      }`}
                    >
                      {countFor(category)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active scroll-craft showcase stage (single card mounted: zero ghost overlap, locked height prevents layout bounce) */}
          {activeProject && (
            <div
              className="flat-card flat-spotlight flat-instrument p-4 sm:p-6 lg:min-h-[348px] lg:p-6"
              tabIndex={0}
              onKeyDown={(e) => {
                if (filtered.length <= 1) return;
                if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  jumpToProject((safeIndex + 1) % filtered.length);
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  jumpToProject((safeIndex - 1 + filtered.length) % filtered.length);
                }
              }}
              onTouchStart={(e) => {
                touchStartXRef.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                const startX = touchStartXRef.current;
                touchStartXRef.current = null;
                if (startX === null || filtered.length <= 1) return;
                const endX = e.changedTouches[0]?.clientX ?? startX;
                const dx = endX - startX;
                if (Math.abs(dx) > 48) {
                  jumpToProject(dx < 0 ? (safeIndex + 1) % filtered.length : (safeIndex - 1 + filtered.length) % filtered.length);
                }
              }}
            >
              <CornerTicks />
              <span
                ref={watermarkRef}
                aria-hidden="true"
                data-chapter={String(safeIndex + 1).padStart(2, '0')}
                className="flat-showcase-watermark"
              />
              <div
                key={`showcase-${activeProject.id}`}
                className={`${directionRef.current >= 0 ? 'flat-showcase-enter-next' : 'flat-showcase-enter-prev'} grid gap-4 lg:grid-cols-12 lg:items-start lg:gap-7`}
              >
                <div className="min-w-0 lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flat-chip !normal-case !tracking-normal tabular-nums">
                      {String(safeIndex + 1).padStart(2, '0')} / {String(filtered.length).padStart(2, '0')}
                    </span>
                    <span className="flat-chip !border-transparent !bg-[#d97757] !normal-case !tracking-normal !text-[#1a0c06]">
                      {activeProject.badge}
                    </span>
                    <span className="hidden text-[11px] font-semibold uppercase tracking-wider text-[#e6957a] sm:inline">
                      {activeProject.categoryLabel}
                    </span>
                  </div>

                  <h3 className="flat-display mt-2.5 break-words text-xl font-extrabold leading-[1.08] tracking-tight text-white sm:mt-3 sm:text-3xl lg:text-[2.05rem]">
                    {activeProject.title}
                  </h3>

                  <p className="mt-2 max-w-[62ch] line-clamp-3 text-xs leading-relaxed text-[#c2bbb0] sm:mt-2.5 sm:text-sm">
                    {activeProject.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-3.5">
                    {activeProject.techStack.map((tech, techIdx) => (
                      <span
                        key={tech}
                        className={`flat-tag flat-tag-interactive !py-0.5 !text-[11px] ${techIdx >= 4 ? 'hidden sm:inline-flex' : ''}`}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-3 sm:mt-4 sm:pt-3.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white tabular-nums sm:text-sm">
                      <Star className="h-4 w-4 fill-amber-300 text-amber-300" aria-hidden="true" />
                      {getStars(activeProject)}
                      <span className="font-normal text-[#9e978c]">{t('projects.stars')}</span>
                    </span>
                    <span className="flex flex-wrap items-center gap-2">
                      <a
                        href={activeProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => telemetry.logEvent('project_click', activeProject.id, `Repo: ${activeProject.title}`)}
                        className="flat-btn-ghost !min-h-9 !px-3.5 !py-1.5 text-xs"
                        aria-label={`${t('projects.viewRepo')} ${activeProject.title}`}
                      >
                        <GithubIcon className="h-3.5 w-3.5" />
                        {t('projects.viewRepo')}
                      </a>
                      {activeProject.demoUrl && (
                        <a
                          href={activeProject.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => telemetry.logEvent('project_click', `${activeProject.id}_demo`, `Demo: ${activeProject.title}`)}
                          className="flat-btn-primary !min-h-9 !px-3.5 !py-1.5 text-xs"
                          aria-label={`${t('projects.liveDemo')} ${activeProject.title}`}
                        >
                          {t('projects.liveDemo')}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </span>
                  </div>
                </div>

                <div className="min-w-0 border-t border-white/10 pt-3 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9e978c]">
                    {t('projects.indexedDbs')}
                  </p>
                  <ul className="mt-2 space-y-1.5 sm:mt-2.5 sm:space-y-2">
                    {activeProject.keyFeatures.slice(0, 4).map((feature, featIdx) => (
                      <li
                        key={feature}
                        className={`gap-2 text-xs leading-snug text-[#c2bbb0] sm:gap-2.5 sm:text-[13px] ${
                          featIdx >= 2 ? 'hidden lg:flex' : 'flex'
                        }`}
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d97757]" aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {nextProject && (
                    <button
                      type="button"
                      onClick={() => jumpToProject((safeIndex + 1) % filtered.length)}
                      className="mt-3 flex w-full items-center justify-between gap-3 rounded-md border border-white/10 bg-[#100f0d] px-3 py-2 text-left transition-colors hover:border-[#d97757]/55 hover:bg-[#171512] cursor-pointer sm:mt-3.5 sm:px-3.5"
                    >
                      <span className="min-w-0">
                        <span className="block font-mono text-[11px] uppercase tracking-wider text-[#9e978c]">
                          {language === 'id' ? 'Berikutnya di Showcase' : 'Next in Showcase'}
                        </span>
                        <span className="block truncate text-xs font-bold text-white sm:text-sm">
                          {nextProject.title}
                        </span>
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#d97757]" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Scroll-craft timeline scrubber HUD: continuous GPU rail + dots + Prev/Next */}
          {filtered.length > 1 && (
            <div className="mt-3.5 space-y-2">
              <div className="flat-showcase-rail" aria-hidden="true">
                <div ref={progressBarRef} className="flat-showcase-rail-fill" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  className="flex flex-wrap items-center gap-0.5"
                  role="group"
                  aria-label={language === 'id' ? 'Navigasi urutan proyek' : 'Project timeline navigation'}
                >
                  {filtered.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => jumpToProject(idx)}
                      aria-current={idx === safeIndex ? 'true' : undefined}
                      aria-label={`${String(idx + 1).padStart(2, '0')}: ${item.title}`}
                      title={`${String(idx + 1).padStart(2, '0')} - ${item.title}`}
                      className="flex min-h-9 items-center px-1.5 cursor-pointer"
                    >
                      <span
                        className={`block h-2 rounded-full transition-all duration-300 ${
                          idx === safeIndex ? 'w-7 bg-[#d97757]' : 'w-2 bg-white/25 hover:bg-white/55'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <span className="hidden font-mono text-xs text-[#9e978c] lg:inline">
                    {language === 'id' ? 'Gulir atau klik untuk berpindah proyek' : 'Scroll or click to scrub projects'}
                  </span>
                  <button
                    type="button"
                    onClick={() => jumpToProject((safeIndex - 1 + filtered.length) % filtered.length)}
                    className="flat-nav-iconbtn !h-9 !min-w-9 !px-0"
                    aria-label={t('hero.prevProject')}
                    title={t('hero.prevProject')}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToProject((safeIndex + 1) % filtered.length)}
                    className="flat-nav-iconbtn !h-9 !min-w-9 !px-0"
                    aria-label={t('hero.nextProject')}
                    title={t('hero.nextProject')}
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Static SSR / crawler index so all project titles & canonical GitHub links exist without JS */}
          <ul className="sr-only">
            {projects.map((project) => (
              <li key={`ssr-${project.id}`}>
                <a href={project.githubUrl} tabIndex={-1}>
                  {project.title}
                </a>
                <span>{project.description}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function CertificatesSection({ language }: { language: string }) {
  const { t } = useLanguage();
  const certificates = useMemo(() => getCertificatesData(language as 'id' | 'en'), [language]);
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [shortlistIds, setShortlistIds] = useState<string[]>([]);
  const [pageIndex, setPageIndex] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [railElasticX, setRailElasticX] = useState(0);
  const [isRailDragging, setIsRailDragging] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const certRailRef = useRef<HTMLDivElement>(null);
  const dlgTouchStartXRef = useRef<number | null>(null);
  const railDragRef = useRef<{ active: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const selected: Certificate | null = useMemo(
    () => (selectedId ? certificates.find((c) => c.id === selectedId) ?? null : null),
    [certificates, selectedId],
  );
  const shortlistCerts = useMemo(
    () => shortlistIds.map((id) => certificates.find((c) => c.id === id)).filter((c): c is Certificate => Boolean(c)),
    [certificates, shortlistIds],
  );

  const toggleShortlist = (certId: string, originEl?: HTMLElement | null) => {
    setShortlistIds((prev) => {
      const exists = prev.includes(certId);
      if (!exists) spawnMicroParticles(originEl, true);
      return exists ? prev.filter((id) => id !== certId) : [...prev, certId];
    });
  };

  const filteredCerts = useMemo(
    () =>
      certificates.filter((cert) => {
        if (filter === 'all') return true;
        if (filter === 'security') return cert.category === 'security' || cert.category === 'network';
        return cert.category === filter;
      }),
    [certificates, filter],
  );

  const certTabs = useMemo(
    () => [
      { id: 'all', label: t('certificates.tabAll') },
      { id: 'ai-ml', label: t('certificates.tabAi') },
      { id: 'security', label: t('certificates.tabSecurity') },
      { id: 'web', label: t('certificates.tabWeb') },
      { id: 'cloud', label: t('certificates.tabCloud') },
    ],
    [t],
  );

  const updateRailBounds = useCallback(() => {
    const rail = certRailRef.current;
    if (!rail) return;
    setCanScrollLeft(rail.scrollLeft > 4);
    setCanScrollRight(rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const rail = certRailRef.current;
    if (!rail) return undefined;
    rail.scrollTo({ left: 0, behavior: 'auto' });
    updateRailBounds();
    rail.addEventListener('scroll', updateRailBounds, { passive: true });
    window.addEventListener('resize', updateRailBounds, { passive: true });
    return () => {
      rail.removeEventListener('scroll', updateRailBounds);
      window.removeEventListener('resize', updateRailBounds);
    };
  }, [filteredCerts.length, updateRailBounds]);

  useEffect(() => {
    const dlg = dialogRef.current;
    const win = window as Window & { __lenis?: { stop: () => void; start: () => void } };
    if (selected && dlg && !dlg.open) {
      dlg.showModal();
      win.__lenis?.stop();
    } else if (!selected) {
      win.__lenis?.start();
    }
    return () => {
      if (selected) win.__lenis?.start();
    };
  }, [selected]);

  const pages = useMemo(() => {
    if (!selected) return [];
    if (selected.images && selected.images.length > 0) {
      return selected.images.map(normalizePublicAssetUrl);
    }
    return selected.imageUrl ? [normalizePublicAssetUrl(selected.imageUrl)] : [];
  }, [selected]);

  const openCert = (cert: Certificate) => {
    setSelectedId(cert.id);
    setPageIndex(0);
    telemetry.logEvent('cert_view', cert.id, `Buka Pratinjau Sertifikat: ${cert.title}`);
  };

  return (
    <section id="certificates" className="flat-section">
      <div className="flat-section-inner mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:py-28">
        <SectionHead title={t('certificates.title')} subtitle={t('certificates.subtitle')} />

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label={language === 'id' ? 'Filter kategori sertifikat' : 'Filter certificate categories'}
          >
            {certTabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setFilter(tab.id);
                    telemetry.logEvent('filter_click', `cert_${tab.id}`, `Filter Sertifikat: ${tab.label}`);
                  }}
                  aria-pressed={active}
                  className={`min-h-10 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                    active
                      ? 'bg-[#d97757] text-[#1a0c06]'
                      : 'border border-white/12 bg-[#171512] text-[#c2bbb0] hover:border-[#d97757]/60 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!canScrollLeft}
              className="flat-nav-iconbtn !px-0"
              aria-label={t('certificates.prevPage')}
              onClick={() => certRailRef.current?.scrollBy({ left: -360, behavior: 'smooth' })}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={!canScrollRight}
              className="flat-nav-iconbtn !px-0"
              aria-label={t('certificates.nextPage')}
              onClick={() => certRailRef.current?.scrollBy({ left: 360, behavior: 'smooth' })}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="overflow-hidden">
          <div
            ref={certRailRef}
            className="flat-cert-rail flex gap-5 overflow-x-auto pb-2"
            style={{
              transform: railElasticX !== 0 ? `translate3d(${railElasticX.toFixed(1)}px, 0, 0)` : undefined,
              transition: isRailDragging ? 'none' : 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            onPointerDown={(e) => {
              if (e.button !== 0 || !certRailRef.current) return;
              railDragRef.current = {
                active: true,
                startX: e.clientX,
                scrollLeft: certRailRef.current.scrollLeft,
                moved: false,
              };
              setIsRailDragging(true);
              certRailRef.current.classList.add('dragging');
            }}
            onPointerMove={(e) => {
              if (!railDragRef.current.active || !certRailRef.current) return;
              const rail = certRailRef.current;
              const dx = e.clientX - railDragRef.current.startX;
              if (Math.abs(dx) > 6) railDragRef.current.moved = true;
              if (railDragRef.current.moved) {
                const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
                const nextScroll = railDragRef.current.scrollLeft - dx * 1.15;
                if (nextScroll < 0) {
                  rail.scrollLeft = 0;
                  setRailElasticX(Math.min(40, Math.abs(nextScroll) * 0.28));
                } else if (nextScroll > maxScroll) {
                  rail.scrollLeft = maxScroll;
                  setRailElasticX(-Math.min(40, (nextScroll - maxScroll) * 0.28));
                } else {
                  rail.scrollLeft = nextScroll;
                  if (railElasticX !== 0) setRailElasticX(0);
                }
              }
            }}
            onPointerUp={() => {
              railDragRef.current.active = false;
              setIsRailDragging(false);
              setRailElasticX(0);
              certRailRef.current?.classList.remove('dragging');
            }}
            onPointerCancel={() => {
              railDragRef.current.active = false;
              setIsRailDragging(false);
              setRailElasticX(0);
              certRailRef.current?.classList.remove('dragging');
            }}
            onPointerLeave={() => {
              if (!railDragRef.current.active) return;
              railDragRef.current.active = false;
              setIsRailDragging(false);
              setRailElasticX(0);
              certRailRef.current?.classList.remove('dragging');
            }}
            onClickCapture={(e) => {
              if (railDragRef.current.moved) {
                e.preventDefault();
                e.stopPropagation();
                railDragRef.current.moved = false;
              }
            }}
          >
            {filteredCerts.map((cert, index) => {
              const isPicked = shortlistIds.includes(cert.id);
              return (
                <Reveal
                  key={cert.id}
                  delay={(index % 3) * 0.05}
                  data-tilt="true"
                  className={`flat-card flat-spotlight flat-cert-card group flex w-[300px] shrink-0 flex-col p-5 sm:w-[340px] ${
                    isPicked ? '!border-[#d97757]/75' : ''
                  }`}
                >
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => openCert(cert)}
                      className="relative block h-44 w-full overflow-hidden rounded-md bg-[#100f0d] cursor-pointer"
                      aria-label={`${t('certificates.previewTitle')} ${cert.title}`}
                    >
                      {cert.imageUrl ? (
                        <img
                          src={toCertThumbUrl(cert.imageUrl)}
                          alt=""
                          width={640}
                          height={352}
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            if (!e.currentTarget.dataset.fallback) {
                              e.currentTarget.dataset.fallback = '1';
                              e.currentTarget.src = normalizePublicAssetUrl(cert.imageUrl);
                            }
                          }}
                          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center text-[#9e978c]">
                          <Award className="h-10 w-10" aria-hidden="true" />
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleShortlist(cert.id, e.currentTarget);
                      }}
                      aria-pressed={isPicked}
                      aria-label={
                        isPicked
                          ? language === 'id'
                            ? `Hapus ${cert.title} dari pilihan`
                            : `Remove ${cert.title} from selection`
                          : language === 'id'
                            ? `Pilih ${cert.title} untuk dilampirkan`
                            : `Select ${cert.title} to attach`
                      }
                      className={`absolute right-2.5 top-2.5 z-10 inline-flex min-h-8 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                        isPicked
                          ? 'bg-[#d97757] text-[#1a0c06] shadow-md'
                          : 'border border-white/20 bg-black/70 text-[#ece7dd] hover:border-[#d97757] hover:text-white'
                      }`}
                      data-cert-pick={isPicked ? 'picked' : 'idle'}
                      data-theme-inverted={isPicked ? 'true' : undefined}
                    >
                      {isPicked ? <Check className="h-3 w-3 t-success-pop" aria-hidden="true" /> : <Plus className="h-3 w-3" aria-hidden="true" />}
                      <span>{isPicked ? (language === 'id' ? 'Dipilih' : 'Picked') : (language === 'id' ? 'Pilih' : 'Pick')}</span>
                    </button>
                  </div>
                  <div className="flex flex-1 flex-col pt-5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#e6957a]">
                      {cert.categoryLabel}
                    </span>
                    <h3 className="mt-2 text-base font-bold leading-snug text-white">{cert.title}</h3>
                    <p className="mt-2 text-sm text-[#9e978c]">
                      {cert.issuer} - {cert.date}
                    </p>
                    <button
                      type="button"
                      onClick={() => openCert(cert)}
                      className="flat-btn-ghost mt-auto !min-h-10 !px-4 !py-2 pt-2 text-xs"
                      style={{ marginTop: '1.25rem' }}
                    >
                      {t('certificates.previewTitle')}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        {shortlistCerts.length > 0 && (
          <div
            data-floating-toolbar="true"
            role="region"
            aria-label={language === 'id' ? 'Toolbar pilihan sertifikat' : 'Selected credentials toolbar'}
            className="t-floating-toolbar fixed bottom-5 left-1/2 z-40 flex max-w-[94vw] -translate-x-1/2 items-center gap-3 rounded-full border border-white/15 bg-[#171512]/96 px-3.5 py-2 shadow-2xl"
          >
            {/* Multi-selection card stacking */}
            <div className="flex items-center pl-1" aria-hidden="true">
              {shortlistCerts.slice(-4).map((item, stackIdx, arr) => {
                const offsetFromTop = arr.length - 1 - stackIdx;
                const rot = offsetFromTop === 0 ? 0 : offsetFromTop % 2 === 1 ? -5 : 4;
                return (
                  <div
                    key={item.id}
                    className="t-stack-item flex h-8 w-8 items-center justify-center rounded-md border border-[#d97757]/55 bg-[#201d1a] text-[10px] font-bold text-[#e6957a] shadow-sm"
                    style={{
                      marginLeft: stackIdx === 0 ? 0 : '-12px',
                      transform: `translate3d(0, ${offsetFromTop * -1}px, 0) rotate(${rot}deg) scale(${1 - offsetFromTop * 0.04})`,
                      zIndex: stackIdx + 1,
                    }}
                    title={item.title}
                  >
                    {item.issuer.slice(0, 2).toUpperCase()}
                  </div>
                );
              })}
            </div>

            <span className="whitespace-nowrap font-mono text-xs font-semibold text-white">
              {shortlistCerts.length} {language === 'id' ? 'sertifikat' : 'picked'}
            </span>

            <button
              type="button"
              onClick={() => {
                const titles = shortlistCerts.map((c) => `- ${c.title} (${c.issuer})`).join('\n');
                const note =
                  language === 'id'
                    ? `Halo Rafly, saya tertarik berdiskusi terkait kredensial berikut:\n${titles}`
                    : `Hi Rafly, I would like to connect regarding these credentials:\n${titles}`;
                window.dispatchEvent(new CustomEvent('portfolio:prefill-contact', { detail: { message: note } }));
                scrollToId('contact');
              }}
              className="flat-btn-primary !min-h-8 !px-3.5 !py-1 text-xs"
            >
              <span>{language === 'id' ? 'Lampirkan ke Kontak' : 'Attach to Contact'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setShortlistIds([])}
              aria-label={language === 'id' ? 'Bersihkan pilihan' : 'Clear selection'}
              className="flat-nav-iconbtn !h-8 !min-w-8 !px-0"
              title={language === 'id' ? 'Bersihkan pilihan' : 'Clear selection'}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        <dialog
          ref={dialogRef}
          className="flat-dialog"
          data-lenis-prevent="true"
          aria-label={selected ? `${t('certificates.previewTitle')} ${selected.title}` : undefined}
          onClose={() => setSelectedId(null)}
          onKeyDown={(e) => {
            if (pages.length <= 1) return;
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              setPageIndex((value) => (value - 1 + pages.length) % pages.length);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              setPageIndex((value) => (value + 1) % pages.length);
            }
          }}
          onClick={(e) => {
            if (e.target === dialogRef.current) dialogRef.current?.close();
          }}
        >
          {selected && (
            <div className="grid max-h-[88dvh] overflow-y-auto md:grid-cols-12 md:overflow-hidden">
              <div
                className="relative flex items-center justify-center bg-[#0b0a09] p-4 sm:p-6 md:col-span-7"
                onTouchStart={(e) => {
                  dlgTouchStartXRef.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  const startX = dlgTouchStartXRef.current;
                  dlgTouchStartXRef.current = null;
                  if (startX === null || pages.length <= 1) return;
                  const endX = e.changedTouches[0]?.clientX ?? startX;
                  const dx = endX - startX;
                  if (Math.abs(dx) > 40) {
                    setPageIndex((value) =>
                      dx < 0 ? (value + 1) % pages.length : (value - 1 + pages.length) % pages.length,
                    );
                  }
                }}
              >
                {pages[pageIndex] && (
                  <img
                    src={pages[pageIndex]}
                    alt={`${selected.title} - ${t('certificates.page')} ${pageIndex + 1}`}
                    className="max-h-[52dvh] w-full object-contain md:max-h-[76dvh]"
                  />
                )}
                {pages.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="flat-nav-iconbtn absolute left-3 top-1/2 -translate-y-1/2 !px-0"
                      aria-label={t('certificates.prevPage')}
                      onClick={() => setPageIndex((value) => (value - 1 + pages.length) % pages.length)}
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="flat-nav-iconbtn absolute right-3 top-1/2 -translate-y-1/2 !px-0"
                      aria-label={t('certificates.nextPage')}
                      onClick={() => setPageIndex((value) => (value + 1) % pages.length)}
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="flat-chip absolute bottom-3 right-3 !normal-case !tracking-normal tabular-nums">
                      {t('certificates.page')} {pageIndex + 1} / {pages.length}
                    </span>
                  </>
                )}
              </div>

              <div className="relative overflow-y-auto p-6 sm:p-7 md:col-span-5 md:max-h-[88dvh]">
                <button
                  type="button"
                  className="flat-nav-iconbtn absolute right-4 top-4 !px-0"
                  aria-label={t('certificates.close')}
                  onClick={() => dialogRef.current?.close()}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="flat-chip">{selected.categoryLabel}</span>
                <h3 className="flat-display mt-4 pr-12 text-2xl font-extrabold leading-tight text-white">
                  {selected.title}
                </h3>
                <p className="mt-2 text-sm font-medium text-[#e6957a]">
                  {selected.issuer} - {selected.date}
                </p>
                <p className="mt-1 text-sm text-[#c2bbb0]">{selected.institution}</p>
                {selected.credentialId && (
                  <p className="mt-1.5 font-mono text-xs text-[#9e978c]">
                    {t('certificates.credentialId')}: {selected.credentialId}
                  </p>
                )}
                <p className="mt-4 text-sm leading-relaxed text-[#c2bbb0]">{selected.description}</p>
                {selected.skillsGained && selected.skillsGained.length > 0 && (
                  <div className="mt-5">
                    <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9e978c]">
                      {t('certificates.skillsTitle')}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selected.skillsGained.map((skill) => (
                        <span key={skill} className="flat-tag">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="mt-7 flex flex-wrap gap-3">
                  <a
                    href={normalizePublicAssetUrl(selected.pdfUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => telemetry.logEvent('cert_view', `${selected.id}_pdf`, `Buka PDF: ${selected.title}`)}
                    className="flat-btn-primary !px-5 !py-2.5 text-sm"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    {t('certificates.viewPdf')}
                  </a>
                  {selected.verificationUrl && (
                    <a
                      href={selected.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flat-btn-ghost !px-5 !py-2.5 text-sm"
                    >
                      {t('certificates.verify')}
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </dialog>
      </div>
    </section>
  );
}

function FlatContact() {
  const { language, t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [formState, setFormState] = useState({ name: '', email: '', message: '', _honeypot: '' });
  const [fieldErrors, setFieldErrors] = useState<{ name?: boolean; email?: boolean; message?: boolean }>({});
  const [shakeKey, setShakeKey] = useState(0);
  const [status, setStatus] = useState<{ type: string; message: string; waUrl?: string }>({
    type: '',
    message: '',
    waUrl: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitBtnRef = useRef<HTMLButtonElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const onPrefill = (e: Event) => {
      const detail = (e as CustomEvent<{ message?: string }>).detail;
      if (!detail?.message) return;
      setFormState((prev) => ({
        ...prev,
        message: prev.message.trim() ? `${prev.message.trim()}\n\n${detail.message}` : detail.message!,
      }));
      setFieldErrors((prev) => ({ ...prev, message: false }));
      window.setTimeout(() => messageInputRef.current?.focus({ preventScroll: true }), 420);
    };
    window.addEventListener('portfolio:prefill-contact', onPrefill);
    return () => window.removeEventListener('portfolio:prefill-contact', onPrefill);
  }, []);

  const handleCopyEmail = (originEl?: HTMLElement | null) => {
    void copyTextSafe(DEVELOPER_PROFILE.email).then((ok) => {
      if (!ok) return;
      setCopied(true);
      spawnMicroParticles(originEl);
      telemetry.logEvent('email_copy', 'contact_copy_email', 'Salin Email dari Kontak');
      window.setTimeout(() => setCopied(false), 2500);
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const fieldName = e.target.name;
    setFormState((prev) => ({ ...prev, [fieldName]: e.target.value }));
    if (fieldName === 'name' || fieldName === 'email' || fieldName === 'message') {
      setFieldErrors((prev) => (prev[fieldName] ? { ...prev, [fieldName]: false } : prev));
    }
    if (status.message) setStatus({ type: '', message: '', waUrl: '' });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (formState._honeypot) return;
    const { name, email, message } = formState;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const missingName = !name.trim();
    const missingEmail = !email.trim();
    const missingMsg = !message.trim();
    if (missingName || missingEmail || missingMsg) {
      setFieldErrors({ name: missingName, email: missingEmail, message: missingMsg });
      setShakeKey((k) => k + 1);
      setStatus({ type: 'error', message: t('contact.errorRequired') });
      return;
    }
    if (!emailPattern.test(email.trim())) {
      setFieldErrors({ email: true });
      setShakeKey((k) => k + 1);
      setStatus({ type: 'error', message: t('contact.errorEmail') });
      return;
    }
    setFieldErrors({});
    let lastSubmit: string | null = null;
    try {
      lastSubmit = localStorage.getItem('portfolio_last_submit');
    } catch {}
    const now = Date.now();
    if (lastSubmit && now - parseInt(lastSubmit, 10) < 30000) {
      const remainingSec = Math.ceil((30000 - (now - parseInt(lastSubmit, 10))) / 1000);
      setStatus({
        type: 'error',
        message:
          language === 'id'
            ? `Mohon menunggu ${remainingSec} detik sebelum mengirimkan pesan kembali demi mencegah spam.`
            : `Please wait ${remainingSec} seconds before sending another message to prevent spam.`,
      });
      return;
    }
    setIsSubmitting(true);
    setStatus({ type: '', message: '' });
    const waGreeting = language === 'id' ? 'Halo Rafly, saya' : 'Hello Rafly, I am';
    const waLabel = language === 'id' ? 'Pesan:' : 'Message:';
    const waUrl = `${DEVELOPER_PROFILE.whatsappUrl}?text=${encodeURIComponent(
      `${waGreeting} ${name.trim()} (${email.trim()}). ${waLabel} ${message.trim()}`,
    )}`;
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        _honeypot: formState._honeypot,
      };
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 12000);
      let response: Response;
      try {
        response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
      } finally {
        window.clearTimeout(timeoutId);
      }
      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        delivered?: boolean;
        message?: string;
        rateLimited?: boolean;
        retry_after_seconds?: number;
      } | null;
      const isOk = response.ok && data?.success === true;

      if (isOk) {
        try {
          localStorage.setItem('portfolio_last_submit', Date.now().toString());
        } catch {}
        spawnMicroParticles(submitBtnRef.current);
        telemetry.logEvent('contact_submit', 'contact_form', 'Kirim Formulir Pesan Kontak');
        setStatus({ type: 'success', message: t('contact.successMsg'), waUrl });
        setFormState({ name: '', email: '', message: '', _honeypot: '' });
      } else if (response.status === 429 && data?.retry_after_seconds) {
        setStatus({
          type: 'error',
          message:
            language === 'id'
              ? `Terlalu banyak pesan dikirim. Mohon coba lagi dalam ${data.retry_after_seconds} detik atau hubungi via WhatsApp.`
              : `Too many messages sent. Please retry in ${data.retry_after_seconds} seconds or reach out via WhatsApp.`,
          waUrl,
        });
      } else {
        throw new Error(data?.message || (language === 'id' ? 'Gagal mengirimkan pesan' : 'Failed to send message'));
      }
    } catch (err) {
      const isTimeout = err instanceof DOMException && err.name === 'AbortError';
      const detail = err instanceof Error && !isTimeout && err.message && err.message !== 'Failed to fetch' ? err.message : '';
      setStatus({
        type: 'error',
        message:
          detail ||
          (language === 'id'
            ? 'Pengiriman formulir email mengalami kendala jaringan. Anda dapat mengirimkan pesan secara instan via WhatsApp berikut.'
            : 'Email form submission encountered a network issue. You can send your message directly via WhatsApp below.'),
        waUrl,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const directCards = [
    {
      key: 'email',
      icon: <Mail className="h-4 w-4 text-[#d97757]" aria-hidden="true" />,
      badge: language === 'id' ? 'Respon Cepat' : 'Fast Response',
      label: t('contact.emailDirect'),
      value: DEVELOPER_PROFILE.email,
      action: (
        <button type="button" onClick={(e) => handleCopyEmail(e.currentTarget)} className="flat-btn-ghost w-full !min-h-10 !py-2 text-xs">
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-400 t-success-pop" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5 text-[#d97757]" aria-hidden="true" />
          )}
          <span className={copied ? 'text-emerald-300' : ''}>
            {copied ? (language === 'id' ? 'Tersalin ke Clipboard' : 'Copied to Clipboard') : t('contact.copyEmail')}
          </span>
        </button>
      ),
    },
    {
      key: 'whatsapp',
      icon: <MessageSquare className="h-4 w-4 text-[#a3b18a]" aria-hidden="true" />,
      badge: 'WhatsApp',
      label: t('contact.whatsappDirect'),
      value: DEVELOPER_PROFILE.whatsapp,
      action: (
        <a
          href={DEVELOPER_PROFILE.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => telemetry.logEvent('link_click', 'whatsapp', 'Klik Tombol Chat WhatsApp')}
          className="flat-btn-ghost w-full !min-h-10 !border-[#a3b18a]/40 !py-2 text-xs !text-[#c5d1ae]"
        >
          {t('contact.openWhatsapp')}
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      ),
    },
    {
      key: 'github',
      icon: <GithubIcon className="h-4 w-4 text-[#ece7dd]" />,
      badge: language === 'id' ? 'Repositori Publik' : 'Public Repositories',
      label: language === 'id' ? 'Profil Developer' : 'Developer Profile',
      value: 'github.com/Raflyf',
      action: (
        <a
          href={DEVELOPER_PROFILE.github}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => telemetry.logEvent('link_click', 'github_profile', 'Klik Profil GitHub')}
          className="flat-btn-ghost w-full !min-h-10 !py-2 text-xs"
        >
          {language === 'id' ? 'Kunjungi Profil GitHub' : 'Visit GitHub Profile'}
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      ),
    },
  ];

  return (
    <section id="contact" className="flat-section flat-field-cool">
      <div className="flat-section-inner mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:py-28">
        <SectionHead title={t('contact.title')} subtitle={t('contact.subtitle')} />

        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
            {directCards.map((card, index) => (
              <Reveal key={card.key} delay={index * 0.05} data-tilt="true" className="flat-card flat-spotlight p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-[#100f0d]">
                    {card.icon}
                  </span>
                  <span className="flat-tag !text-[11px] uppercase">{card.badge}</span>
                </div>
                <div className="mt-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9e978c]">
                    {card.label}
                  </span>
                  <p className="mt-1 break-all font-mono text-sm font-bold text-white sm:text-base">{card.value}</p>
                </div>
                <div className="mt-4">{card.action}</div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.06} className="flat-card p-6 sm:p-8 lg:col-span-7">
            <h3 className="flat-display text-xl font-extrabold text-white sm:text-2xl">
              {language === 'id' ? 'Kirimkan Pesan Langsung' : 'Send a Direct Message'}
            </h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#c2bbb0]">
              {language === 'id'
                ? 'Formulir akan dikirimkan secara langsung ke kotak masuk email saya melalui integrasi API aman.'
                : 'Messages are transmitted directly to my email inbox via secure API integration.'}
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
              <input
                type="text"
                name="_honeypot"
                value={formState._honeypot}
                onChange={handleChange}
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="flat-contact-name" className="block text-xs font-semibold uppercase tracking-wider text-[#c2bbb0]">
                    {t('contact.formName')}
                  </label>
                  <input
                    key={`name-${fieldErrors.name ? shakeKey : 0}`}
                    id="flat-contact-name"
                    type="text"
                    name="name"
                    required
                    aria-invalid={fieldErrors.name || undefined}
                    value={formState.name}
                    onChange={handleChange}
                    placeholder={t('contact.formNamePlaceholder')}
                    className={`flat-input ${fieldErrors.name ? 't-input-shake' : ''}`}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="flat-contact-email" className="block text-xs font-semibold uppercase tracking-wider text-[#c2bbb0]">
                      {t('contact.formEmail')}
                    </label>
                    {/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim()) && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 t-success-pop">
                        <Check className="h-3 w-3" aria-hidden="true" />
                        <span>Valid</span>
                      </span>
                    )}
                  </div>
                  <input
                    key={`email-${fieldErrors.email ? shakeKey : 0}`}
                    id="flat-contact-email"
                    type="email"
                    name="email"
                    required
                    aria-invalid={fieldErrors.email || undefined}
                    value={formState.email}
                    onChange={handleChange}
                    placeholder={t('contact.formEmailPlaceholder')}
                    className={`flat-input ${fieldErrors.email ? 't-input-shake' : ''}`}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="flat-contact-message" className="block text-xs font-semibold uppercase tracking-wider text-[#c2bbb0]">
                  {t('contact.formMessage')}
                </label>
                <textarea
                  ref={messageInputRef}
                  key={`msg-${fieldErrors.message ? shakeKey : 0}`}
                  id="flat-contact-message"
                  name="message"
                  required
                  aria-invalid={fieldErrors.message || undefined}
                  rows={5}
                  value={formState.message}
                  onChange={handleChange}
                  placeholder={t('contact.formMessagePlaceholder')}
                  className={`flat-input resize-y ${fieldErrors.message ? 't-input-shake' : ''}`}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <button ref={submitBtnRef} type="submit" disabled={isSubmitting} className="flat-btn-primary w-full sm:w-auto" data-magnetic="true">
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {isSubmitting ? t('contact.sending') : t('contact.sendBtn')}
                </button>
                <span className="text-xs text-[#9e978c]">{t('contact.securityBadge')}</span>
              </div>

              {status.message && (
                <div
                  role="status"
                  className={`t-empty-enter flex items-start gap-3 rounded-md border p-4 text-sm leading-relaxed ${
                    status.type === 'success'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  {status.type === 'success' ? (
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300 t-success-pop" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
                  )}
                  <div>
                    <p>{status.message}</p>
                    {status.waUrl && (
                      <a
                        href={status.waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flat-btn-ghost mt-3 !min-h-10 !px-4 !py-2 text-xs"
                      >
                        <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        {t('contact.openWhatsapp')}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const PILLARS: Array<{ titleKey: string; descKey: string }> = [
  { titleKey: 'about.pillarAiTitle', descKey: 'about.pillarAiDesc' },
  { titleKey: 'about.pillarNetTitle', descKey: 'about.pillarNetDesc' },
  { titleKey: 'about.pillarVisionTitle', descKey: 'about.pillarVisionDesc' },
  { titleKey: 'about.pillarFullstackTitle', descKey: 'about.pillarFullstackDesc' },
];

const SKILL_GROUPS: Array<{ titleKey: string; items: string[] }> = [
  {
    titleKey: 'skills.catMl',
    items: [
      'Prompt Engineering',
      'LLM APIs (Gemini/Groq/OpenRouter)',
      'RAG Workflows',
      'PyTorch',
      'Sentence-Transformers',
      'Scikit-Learn & XGBoost',
      'Naive Bayes',
      'OpenAI Whisper',
      'Python 3',
    ],
  },
  {
    titleKey: 'skills.catNet',
    items: [
      'API Testing (Postman)',
      'Manual & Integration Testing',
      'Test Case & Bug Reporting',
      'MikroTik RouterOS (MTCNA)',
      'Windows / Linux Admin',
      'Workspace & Sheets Automation',
    ],
  },
  {
    titleKey: 'skills.catFullstack',
    items: [
      'React 19 & TypeScript',
      'JavaScript & Vite',
      'Tailwind CSS',
      'Flask & Node.js',
      'Vercel Serverless',
      'SQL & Supabase PostgreSQL',
      'Git & GitHub',
    ],
  },
  {
    titleKey: 'skills.catVision',
    items: [
      'Rust (Win32 / D3D11)',
      'Makepad & Jetpack Compose',
      'libmpv & Oboe',
      'MediaPipe Tasks Vision',
      'OpenCV Python',
      'Three.js & GLSL',
      'Flask-SocketIO & WebSockets',
      'PyAutoGUI',
    ],
  },
];

export default function FlatLanding() {
  const { language, t } = useLanguage();
  const rootRef = useRef<HTMLDivElement>(null);
  const profile = getDeveloperProfile(language);
  const projects = useMemo(() => getProjectsData(language), [language]);
  const timeline = useMemo(() => getTimelineData(language), [language]);
  const techTermsAll = useMemo(
    () => Array.from(new Set(PROJECTS_DATA.flatMap((project) => project.techStack))),
    [],
  );
  const marqueeTerms = useMemo(() => techTermsAll.slice(0, 18), [techTermsAll]);
  const [openSkill, setOpenSkill] = useState(0);
  const [starsMap, setStarsMap] = useState<Record<string, number>>({});
  const nameParts = profile.name.split(' ');
  const firstName = nameParts[0] ?? profile.name;
  const restName = nameParts.slice(1).join(' ');

  useEffect(() => {
    telemetry.init();
    document.title = 'Rafly Firmansyah | Portofolio Web Developer & AI';
  }, []);

  // Single normalized GitHub stars fetch shared between HeroDeck and ProjectsSection
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await fetch('/api/github-stars');
        if (!res.ok) throw new Error('stars endpoint failed');
        const json = (await res.json()) as { stars?: Record<string, unknown> };
        if (mounted && json.stars) {
          const mapped: Record<string, number> = {};
          for (const [key, value] of Object.entries(json.stars)) {
            if (typeof value === 'number') mapped[key.toLowerCase()] = value;
          }
          setStarsMap(mapped);
          return;
        }
        throw new Error('stars payload empty');
      } catch {
        try {
          const res = await fetch('https://api.github.com/users/Raflyf/repos?per_page=100');
          if (!res.ok || !mounted) return;
          const repos = (await res.json()) as Array<{ name: string; stargazers_count?: number }>;
          const mapped: Record<string, number> = {};
          repos.forEach((repo) => {
            if (repo.name) mapped[repo.name.toLowerCase()] = repo.stargazers_count ?? 0;
          });
          setStarsMap(mapped);
        } catch {
          // Fallback to static snapshot stars from src/data.ts
        }
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const getStars = useCallback(
    (project: Project) => {
      const repoName = project.githubUrl.split('/').pop()?.toLowerCase();
      if (repoName && typeof starsMap[repoName] === 'number') return starsMap[repoName];
      return Number(project.stars) || 0;
    },
    [starsMap],
  );

  // Interactive motion engine (zero idle CPU): visibility-gated kinetic marquee, scroll-scrubbed
  // timeline beam + node ignition, and rAF-coalesced pointer spotlight, subtle 3D tilt, and magnets.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    const beamFills = Array.from(root.querySelectorAll<HTMLElement>('[data-beam-fill]'));
    const timelineItems = Array.from(root.querySelectorAll<HTMLElement>('[data-timeline-item]'));
    const marqueeTrack = root.querySelector<HTMLElement>('[data-marquee-track]');
    const marqueeBand = marqueeTrack?.parentElement ?? null;
    const heroFrame = root.querySelector<HTMLElement>('[data-hero-frame]');
    const heroSec = root.querySelector<HTMLElement>('#hero');
    const heroScrollLeft = root.querySelector<HTMLElement>('[data-hero-scroll-left]');
    const heroScrollRight = root.querySelector<HTMLElement>('[data-hero-scroll-right]');

    let scrollRaf = 0;
    let marqueeRaf = 0;
    let pointerRaf = 0;
    let lastScrollY = window.scrollY || 0;
    let marqueeOffset = 0;
    let marqueeVelocity = 0.52;
    let marqueeDir = 1;
    let marqueeHovered = false;
    let marqueeInView = true;

    const onMarqueeEnter = () => {
      marqueeHovered = true;
    };
    const onMarqueeLeave = () => {
      marqueeHovered = false;
    };
    marqueeBand?.addEventListener('pointerenter', onMarqueeEnter, { passive: true });
    marqueeBand?.addEventListener('pointerleave', onMarqueeLeave, { passive: true });

    const tickMarquee = () => {
      if (document.hidden || !marqueeTrack || !marqueeInView) {
        marqueeRaf = 0;
        return;
      }
      const halfWidth = Math.max(1, marqueeTrack.scrollWidth / 2);
      const baseSpeed = marqueeHovered ? 0.12 : 0.52;
      marqueeVelocity += (baseSpeed - marqueeVelocity) * 0.08;
      marqueeOffset = (marqueeOffset + marqueeVelocity * marqueeDir + halfWidth) % halfWidth;
      marqueeTrack.style.transform = `translate3d(${(-marqueeOffset).toFixed(2)}px, 0, 0)`;
      marqueeRaf = requestAnimationFrame(tickMarquee);
    };

    const startMarquee = () => {
      if (!marqueeRaf && marqueeTrack && marqueeInView && !document.hidden) {
        marqueeRaf = requestAnimationFrame(tickMarquee);
      }
    };

    const marqueeObserver =
      typeof IntersectionObserver !== 'undefined' && marqueeBand
        ? new IntersectionObserver(
            (entries) => {
              marqueeInView = entries.some((entry) => entry.isIntersecting);
              if (marqueeInView) startMarquee();
              else if (marqueeRaf) {
                cancelAnimationFrame(marqueeRaf);
                marqueeRaf = 0;
              }
            },
            { threshold: 0.01 },
          )
        : null;
    if (marqueeBand && marqueeObserver) marqueeObserver.observe(marqueeBand);

    const updateScrollFx = () => {
      scrollRaf = 0;
      if (document.hidden) return;
      const curY = window.scrollY || 0;
      const deltaY = curY - lastScrollY;
      lastScrollY = curY;

      if (marqueeInView && Math.abs(deltaY) > 0.5) {
        marqueeDir = deltaY >= 0 ? 1 : -1;
        marqueeVelocity = Math.min(6.2, Math.max(marqueeVelocity, Math.abs(deltaY) * 0.22));
      }

      // 2-plane GPU scroll parallax inside #hero while scrolling through the top fold
      if (heroSec && (heroScrollLeft || heroScrollRight)) {
        const heroH = heroSec.offsetHeight || 720;
        if (curY <= heroH + 120) {
          const leftY = curY <= 1 ? 0 : -(curY * 0.075);
          const rightY = curY <= 1 ? 0 : -(curY * 0.135);
          if (heroScrollLeft) heroScrollLeft.style.transform = `translate3d(0, ${leftY.toFixed(1)}px, 0)`;
          if (heroScrollRight) heroScrollRight.style.transform = `translate3d(0, ${rightY.toFixed(1)}px, 0)`;
        }
      }

      const vh = window.innerHeight || 1;
      const beamLine = vh * 0.72;
      beamFills.forEach((fill) => {
        const box = fill.parentElement;
        if (!box) return;
        const rect = box.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (beamLine - rect.top) / Math.max(1, rect.height)));
        fill.style.transform = `scaleY(${progress.toFixed(3)})`;
      });

      timelineItems.forEach((item) => {
        const rect = item.getBoundingClientRect();
        const lit = rect.top <= beamLine;
        if (item.dataset.lit !== String(lit)) {
          item.dataset.lit = String(lit);
        }
      });
    };

    const onScroll = () => {
      if (scrollRaf || document.hidden) return;
      scrollRaf = requestAnimationFrame(updateScrollFx);
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (scrollRaf) {
          cancelAnimationFrame(scrollRaf);
          scrollRaf = 0;
        }
        if (marqueeRaf) {
          cancelAnimationFrame(marqueeRaf);
          marqueeRaf = 0;
        }
        if (pointerRaf) {
          cancelAnimationFrame(pointerRaf);
          pointerRaf = 0;
        }
      } else {
        onScroll();
        startMarquee();
      }
    };

    updateScrollFx();
    startMarquee();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    if (!finePointer) {
      return () => {
        if (scrollRaf) cancelAnimationFrame(scrollRaf);
        if (marqueeRaf) cancelAnimationFrame(marqueeRaf);
        marqueeObserver?.disconnect();
        marqueeBand?.removeEventListener('pointerenter', onMarqueeEnter);
        marqueeBand?.removeEventListener('pointerleave', onMarqueeLeave);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        document.removeEventListener('visibilitychange', onVisibility);
      };
    }

    let magnet: HTMLElement | null = null;
    let tilted: HTMLElement | null = null;
    let pendingPointer: { x: number; y: number; target: Element | null } | null = null;

    const resetMagnet = () => {
      if (magnet) {
        magnet.style.transform = '';
        magnet = null;
      }
    };

    const resetTilt = () => {
      if (tilted) {
        tilted.style.transform = '';
        tilted = null;
      }
    };

    // Coalesce high-frequency pointer events into a single rAF frame to avoid layout thrashing.
    const flushPointer = () => {
      pointerRaf = 0;
      const sample = pendingPointer;
      pendingPointer = null;
      if (!sample || !sample.target || document.hidden) return;
      const { x, y, target: targetEl } = sample;

      if (heroFrame && heroSec) {
        const hr = heroSec.getBoundingClientRect();
        if (y >= hr.top && y <= hr.bottom) {
          const nx = (x / Math.max(1, window.innerWidth) - 0.5) * -18;
          const ny = (y / Math.max(1, window.innerHeight) - 0.5) * -14;
          heroFrame.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0) rotate(8deg)`;
        }
      }

      const spot = targetEl.closest<HTMLElement>('.flat-spotlight');
      if (spot) {
        const sr = spot.getBoundingClientRect();
        spot.style.setProperty('--mx', `${(x - sr.left).toFixed(1)}px`);
        spot.style.setProperty('--my', `${(y - sr.top).toFixed(1)}px`);
      }

      const tiltCard = targetEl.closest<HTMLElement>('[data-tilt]');
      if (tiltCard) {
        if (tilted && tilted !== tiltCard) resetTilt();
        const tr = tiltCard.getBoundingClientRect();
        const px = (x - tr.left) / Math.max(1, tr.width) - 0.5;
        const py = (y - tr.top) / Math.max(1, tr.height) - 0.5;
        const rotY = px * 3.4;
        const rotX = -py * 3.0;
        tiltCard.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(0, -2px, 0)`;
        tilted = tiltCard;
      } else {
        resetTilt();
      }

      const mag = targetEl.closest<HTMLElement>('[data-magnetic]');
      if (mag) {
        if (magnet && magnet !== mag) resetMagnet();
        const rect = mag.getBoundingClientRect();
        const dx = x - (rect.left + rect.width / 2);
        const dy = y - (rect.top + rect.height / 2);
        mag.style.transform = `translate3d(${(dx * 0.16).toFixed(1)}px, ${(dy * 0.2).toFixed(1)}px, 0)`;
        magnet = mag;
      } else {
        resetMagnet();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pendingPointer = {
        x: e.clientX,
        y: e.clientY,
        target: e.target instanceof Element ? e.target : null,
      };
      if (!pointerRaf && !document.hidden) {
        pointerRaf = requestAnimationFrame(flushPointer);
      }
    };

    const onPointerOut = (e: PointerEvent) => {
      const related = e.relatedTarget instanceof Element ? e.relatedTarget : null;
      if (magnet && !(related && magnet.contains(related))) resetMagnet();
      if (tilted && !(related && tilted.contains(related))) resetTilt();
    };

    const footerEl = root.querySelector<HTMLElement>('footer');
    let edgeStretch = 0;
    let edgeTarget: HTMLElement | null = null;
    let edgeTimer = 0;

    const releaseEdgeOverscroll = () => {
      if (!edgeTarget) return;
      const releasing = edgeTarget;
      releasing.style.transition = 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)';
      releasing.style.transform = '';
      window.setTimeout(() => {
        releasing.style.transition = '';
      }, 360);
      edgeStretch = 0;
      edgeTarget = null;
    };

    const onEdgeWheel = (e: WheelEvent) => {
      if (document.hidden || e.ctrlKey) return;
      const curY = window.scrollY || 0;
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      let nextEl: HTMLElement | null = null;
      let delta = 0;
      if (curY <= 1 && e.deltaY < 0 && heroSec) {
        nextEl = heroSec;
        delta = Math.min(18, Math.max(2, -e.deltaY * 0.14));
      } else if (curY >= maxY - 2 && e.deltaY > 0 && footerEl) {
        nextEl = footerEl;
        delta = -Math.min(16, Math.max(2, e.deltaY * 0.12));
      } else {
        if (edgeTarget) releaseEdgeOverscroll();
        return;
      }

      if (edgeTarget && edgeTarget !== nextEl) releaseEdgeOverscroll();
      edgeTarget = nextEl;
      edgeStretch = Math.max(-18, Math.min(18, edgeStretch * 0.72 + delta));
      edgeTarget.style.transition = 'transform 70ms ease-out';
      edgeTarget.style.transform = `translate3d(0, ${edgeStretch.toFixed(1)}px, 0)`;
      if (edgeTimer) window.clearTimeout(edgeTimer);
      edgeTimer = window.setTimeout(releaseEdgeOverscroll, 160);
    };

    root.addEventListener('pointermove', onPointerMove, { passive: true });
    root.addEventListener('pointerout', onPointerOut, { passive: true });
    window.addEventListener('wheel', onEdgeWheel, { passive: true });
    return () => {
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      if (marqueeRaf) cancelAnimationFrame(marqueeRaf);
      if (pointerRaf) cancelAnimationFrame(pointerRaf);
      if (edgeTimer) window.clearTimeout(edgeTimer);
      marqueeObserver?.disconnect();
      marqueeBand?.removeEventListener('pointerenter', onMarqueeEnter);
      marqueeBand?.removeEventListener('pointerleave', onMarqueeLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('wheel', onEdgeWheel);
      root.removeEventListener('pointermove', onPointerMove);
      root.removeEventListener('pointerout', onPointerOut);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div ref={rootRef} className="flat-landing">
      <FlatNav />

      <main>
        {/* Hero */}
        <section id="hero" className="relative overflow-hidden pb-14 pt-28 sm:pt-32 lg:pb-20 lg:pt-36">
          <div className="flat-hero-glow" aria-hidden="true" />
          <HeroMagneticGrid />
          <div className="flat-accent-block" data-hero-frame="" aria-hidden="true" />

          <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8">
            <div className="min-w-0 lg:col-span-7" data-hero-scroll-left="">
              <Reveal y={26} delay={0}>
                <div className="flat-rise" style={{ animationDelay: '0.03s' }}>
                  <span className="flex items-start gap-2.5 text-sm font-medium text-[#c2bbb0]">
                    <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                    <span className="min-w-0">{profile.status}</span>
                  </span>
                </div>
              </Reveal>
              <Reveal y={36} delay={0.04}>
                <h1 className="flat-hero-title flat-curtain-rise mt-5" style={{ animationDelay: '0.08s' }}>
                  {firstName}
                  <br />
                  <span className="accent">{restName}</span>
                </h1>
              </Reveal>
              <Reveal y={30} delay={0.08}>
                <p className="flat-rise mt-5 text-lg font-semibold text-white sm:text-xl" style={{ animationDelay: '0.16s' }}>
                  {profile.title}
                </p>
              </Reveal>
              <Reveal y={30} delay={0.12}>
                <p className="flat-rise mt-3.5 max-w-xl text-base leading-relaxed text-[#c2bbb0] sm:text-lg" style={{ animationDelay: '0.22s' }}>
                  {t('hero.tagline')}
                </p>
              </Reveal>
              <Reveal y={28} delay={0.16}>
                <div className="flat-rise mt-7 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: '0.28s' }}>
                  <a
                    href="#projects"
                    data-magnetic="true"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToId('projects');
                    }}
                    className="flat-btn-primary"
                  >
                    {t('hero.exploreBtn')}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#lab"
                    data-magnetic="true"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToId('lab');
                    }}
                    className="flat-btn-ghost"
                  >
                    <Terminal className="h-4 w-4 text-[#d97757]" aria-hidden="true" />
                    {t('hero.terminalBtn')}
                  </a>
                </div>
              </Reveal>
              <Reveal y={26} delay={0.2}>
                <div className="flat-rise mt-7 flex flex-wrap gap-2" style={{ animationDelay: '0.34s' }}>
                  <span className="flat-chip !normal-case !tracking-normal">
                    WIB (UTC+7) - <LiveClock />
                  </span>
                  <span className="flat-chip !normal-case !tracking-normal">
                    <ScrambleText text={profile.name} />
                  </span>
                </div>
              </Reveal>

              {/* Interactive metric tiles: click any tile to jump smoothly to its section */}
              <Reveal y={28} delay={0.24}>
                <div className="flat-rise mt-6 grid max-w-lg grid-cols-3 gap-2.5" style={{ animationDelay: '0.4s' }}>
                  {[
                    { id: 'projects', value: PROJECTS_DATA.length, suffix: '', label: language === 'id' ? 'Proyek Aktif' : 'Shipped Builds' },
                    { id: 'certificates', value: CERTIFICATES_DATA.length, suffix: '', label: language === 'id' ? 'Sertifikasi' : 'Credentials' },
                    { id: 'skills', value: techTermsAll.length, suffix: '+', label: language === 'id' ? 'Stack Terindeks' : 'Indexed Tech' },
                  ].map((stat) => (
                    <button
                      key={stat.id}
                      type="button"
                      onClick={() => scrollToId(stat.id)}
                      className="flat-card flat-spotlight group px-3.5 py-3 text-left transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
                    >
                      <span className="flat-display block text-xl font-extrabold text-white transition-colors group-hover:text-[#e6957a] sm:text-2xl">
                        <CountUpMetric value={stat.value} suffix={stat.suffix} />
                      </span>
                      <span className="mt-0.5 block font-mono text-[11px] text-[#9e978c]">
                        {stat.label}
                      </span>
                    </button>
                  ))}
                </div>
              </Reveal>
            </div>

            <div className="min-w-0 lg:col-span-5" data-hero-scroll-right="">
              <Reveal x={28} y={24} delay={0.08}>
                <div className="flat-rise" style={{ animationDelay: '0.14s' }}>
                  <HeroDeck projects={projects} language={language} getStars={getStars} />
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <EditorialTechBand terms={marqueeTerms} />

        {/* About */}
        <section id="about" className="flat-section flat-field-warm">
          <div className="flat-section-inner mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:py-28">
            <SectionHead title={t('about.title')} subtitle={t('about.subtitle')} />
            <div className="grid gap-10 lg:grid-cols-12">
              <Reveal className="lg:col-span-5">
                <div className="space-y-5">
                  <p className="flat-display text-2xl font-bold leading-snug text-white sm:text-[1.65rem]">
                    {t('about.bioP1')}
                  </p>
                  <p className="text-base leading-relaxed text-[#c2bbb0]">{t('about.bioP2')}</p>
                </div>
                <div className="mt-8 space-y-4">
                  {[
                    { icon: GraduationCap, label: profile.degree, value: profile.institution },
                    { icon: MapPin, label: profile.location, value: profile.name },
                  ].map((row) => (
                    <div key={row.label} className="flat-card flex items-start gap-4 p-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#d97757]/35 bg-[#d97757]/12 text-[#e6957a]">
                        <row.icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-white">{row.label}</span>
                        <span className="mt-0.5 block text-sm text-[#9e978c]">{row.value}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </Reveal>

              <div className="lg:col-span-7">
                {PILLARS.map((pillar, index) => (
                  <Reveal
                    key={pillar.titleKey}
                    delay={index * 0.06}
                    className="flat-pillar-row group border-t border-white/12 py-6 first:border-t-0 first:pt-0"
                  >
                    <h3 className="text-lg font-bold text-white transition-colors group-hover:text-[#e6957a]">
                      {t(pillar.titleKey)}
                    </h3>
                    <p className="mt-1.5 max-w-[65ch] text-sm leading-relaxed text-[#c2bbb0]">{t(pillar.descKey)}</p>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Skills */}
        <section id="skills" className="flat-section">
          <div className="flat-section-inner mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:py-28">
            <SectionHead title={t('skills.title')} subtitle={t('skills.subtitle')} />
            <div>
              {SKILL_GROUPS.map((group, index) => {
                const open = openSkill === index;
                const panelId = `skill-panel-${index}`;
                return (
                  <Reveal key={group.titleKey} delay={0.04 * index} className="border-t border-white/12 last:border-b">
                    <button
                      type="button"
                      onClick={() => setOpenSkill(open ? -1 : index)}
                      aria-expanded={open}
                      aria-controls={panelId}
                      className="group flex w-full items-center gap-4 py-6 text-left cursor-pointer"
                    >
                      <span className="flat-display flex-1 text-xl font-extrabold tracking-tight text-white transition-colors group-hover:text-[#e6957a] sm:text-3xl">
                        {t(group.titleKey)}
                      </span>
                      <span className="hidden font-mono text-xs text-[#9e978c] sm:inline tabular-nums">
                        {language === 'id' ? `${group.items.length} keahlian` : `${group.items.length} skills`}
                      </span>
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                          open
                            ? 'rotate-45 border-transparent bg-[#d97757] text-[#1a0c06]'
                            : 'border-white/15 text-[#c2bbb0] group-hover:border-[#d97757]/60'
                        }`}
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </button>
                    <div id={panelId} className={`flat-acc-panel ${open ? 'open' : ''}`} aria-hidden={!open}>
                      <div className="flat-acc-panel-inner">
                        <div className="flex flex-wrap gap-2 pb-7">
                          {group.items.map((item, itemIdx) => (
                            <span
                              key={item}
                              className="flat-tag flat-tag-interactive flat-tag-pop"
                              style={{ animationDelay: `${itemIdx * 28}ms` }}
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <ProjectsSection language={language} getStars={getStars} />

        <CertificatesSection language={language} />

        {/* Experience Timeline */}
        <section id="timeline" className="flat-section flat-field-warm">
          <div className="flat-section-inner mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:py-28">
            <SectionHead title={t('timeline.title')} subtitle={t('timeline.subtitle')} />
            <div className="relative pl-10 md:pl-14">
              <div className="flat-beam" aria-hidden="true">
                <div className="flat-beam-fill" data-beam-fill="" />
              </div>
              <div className="space-y-5">
                {timeline.map((entry, index) => {
                  const isEdu = entry.type === 'education';
                  return (
                    <Reveal
                      key={`${entry.period}-${entry.title}`}
                      delay={0.05 * (index % 3)}
                      data-timeline-item=""
                      data-type={entry.type}
                      className="flat-timeline-item group relative border-t border-white/12 py-7 first:border-t-0 first:pt-0"
                    >
                      <span
                        aria-hidden="true"
                        className={`flat-timeline-node absolute -left-10 flex h-6 w-6 items-center justify-center rounded-full border-2 bg-[#100f0d] md:-left-[3.375rem] md:h-7 md:w-7 ${
                          index === 0 ? 'top-1' : 'top-7'
                        } ${
                          isEdu ? 'border-[#d97757]' : 'border-[#a3b18a]'
                        }`}
                      >
                        <span className={`h-2 w-2 rounded-full ${isEdu ? 'bg-[#d97757]' : 'bg-[#a3b18a]'}`} />
                      </span>
                      <div className="grid gap-2 md:grid-cols-12 md:gap-6">
                        <div className="md:col-span-4">
                          <span
                            className={`flat-display text-2xl font-extrabold tracking-tight ${
                              isEdu ? 'text-[#e6957a]' : 'text-[#a3b18a]'
                            }`}
                          >
                            {entry.period}
                          </span>
                          <p className="mt-1.5 text-sm font-semibold text-[#ece7dd]">{entry.institution}</p>
                        </div>
                        <div className="md:col-span-8">
                          <h3 className="text-xl font-bold text-white transition-colors group-hover:text-[#e6957a]">
                            {entry.title}
                          </h3>
                          <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[#c2bbb0]">{entry.description}</p>
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* AI Lab Terminal */}
        <section id="lab" className="flat-section">
          <div className="flat-section-inner mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:py-28">
            <SectionHead title={t('lab.title')} subtitle={t('lab.subtitle')} />
            <Reveal>
              <div className="flat-terminal-island">
                <DeferredTerminalAI />
              </div>
            </Reveal>
          </div>
        </section>

        <FlatContact />
      </main>

      <footer className="relative border-t border-white/10 bg-[#0b0a09]">
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-9">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="flat-display text-2xl font-extrabold tracking-tight text-white sm:text-[1.75rem]">
                {profile.name}
                <span className="text-[#d97757]">.</span>
              </div>
              <p className="mt-1 text-xs text-[#9e978c]">
                {profile.handle} - {profile.title}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 lg:justify-end">
              <nav aria-label={language === 'id' ? 'Navigasi footer' : 'Footer navigation'} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-[#c2bbb0]">
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToId(item.id);
                    }}
                    className="py-1 transition-colors hover:text-[#e6957a]"
                  >
                    {t(`nav.${item.id}`)}
                  </a>
                ))}
                <Link
                  to="/dashboard"
                  className="py-1 transition-colors hover:text-[#e6957a]"
                >
                  {t('nav.dashboard')}
                </Link>
              </nav>
              <a
                href="/contoh-portfolio-react-tailwind"
                className="flat-btn-primary !min-h-9 !px-4 !py-1.5 text-xs"
              >
                {language === 'id' ? 'Studi Kasus React' : 'React Case Study'}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 pr-16 text-xs text-[#9e978c]">
            <span>
              © {new Date().getFullYear()} {profile.name}. {t('footer.rights')}
            </span>
            <span>React 19 - TypeScript - Tailwind CSS v4 - Rust</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

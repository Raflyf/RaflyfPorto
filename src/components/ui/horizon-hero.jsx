import React, { useState, useEffect, useRef } from "react";
import { subscribeScrollProgress } from "../../lib/scroll-progress.js";
import {
  ArrowRight,
  Terminal,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Hexagon,
  Triangle,
  Command,
  Ghost,
  Gem,
  Cpu,
  Sparkles,
  Clock
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext.jsx";
import Reveal from "./Reveal.jsx";

const HERO_SHOWCASE_PROJECTS_I18N = {
  id: [
    {
      id: "open-plagiarism-checker",
      tag: "NLP · Riset Mandiri",
      title: "OpenPlagiarismChecker",
      desc: "Mesin riset pemeriksa dokumen akademik lokal berbasis N-Gram Shingling dan Sentence Transformers.",
      spec: "IndoBERT & N-Gram"
    },
    {
      id: "spam-email-classifier",
      tag: "Machine Learning · Skripsi S1",
      title: "Spam-Email Detection System",
      desc: "Evaluasi komparatif Complement Naive Bayes (CNB) vs XGBoost dengan mitigasi Concept Drift.",
      spec: "CNB vs XGBoost"
    },
    {
      id: "laser-pointer-ppt",
      tag: "Computer Vision / IoT",
      title: "laser_pointer_PPT",
      desc: "Pengendali presentasi PowerPoint nirsentuh dari smartphone menggunakan sensor gyroscope dan WebSocket.",
      spec: "Gyroscope & WebSockets"
    },
    {
      id: "fotokita-blur",
      tag: "Edge AI / Vision",
      title: "FotoKitaBlur",
      desc: "Deteksi gestur tangan realtime berbasis browser menggunakan MediaPipe Tasks Vision dan OpenCV.",
      spec: "MediaPipe & OpenCV"
    },
    {
      id: "chat-bot",
      tag: "AI Agent · WhatsApp & Telegram",
      title: "FreeAiBot (chat-bot)",
      desc: "Asisten AI multimodal 24/7 di WhatsApp & Telegram dengan failover otomatis 6-tier Cloud LLM + Local AI VPS, Whisper STT, dan balasan suara TTS.",
      spec: "TypeScript & 6-Tier LLM"
    },
    {
      id: "ferric",
      tag: "Rust Desktop · DirectX 11",
      title: "Ferric",
      desc: "Pemutar musik desktop native Windows berbasis Rust & Makepad dengan mesin audio dual-deck lossless serta integrasi Spotify, YT Music, dan OpenSubsonic.",
      spec: "Rust & DirectX 11"
    },
    {
      id: "solar-system",
      tag: "Computational Astronomy / WebGL",
      title: "Tata Surya 3D - Skala 1:1",
      desc: "Simulator tata surya 3D berskala 1:1 dengan tekstur asli NASA/USGS/Hubble dan efemeris JPL terverifikasi (selisih sudut 0,0005°–0,15°).",
      spec: "Three.js & JPL Horizons"
    },
    {
      id: "web-portofolio",
      tag: "Frontend & Systems",
      title: "Web Portofolio & AI Platform",
      desc: "Arsitektur antarmuka web modern React 19, Vite, Tailwind CSS v4, SSR prerender, observabilitas telemetri, dan integrasi 6-tier AI Lab.",
      spec: "React 19 & Tailwind v4"
    }
  ],
  en: [
    {
      id: "open-plagiarism-checker",
      tag: "NLP · Independent Research",
      title: "OpenPlagiarismChecker",
      desc: "Local research document similarity engine powered by 5-word N-Gram Shingling and Sentence Transformers.",
      spec: "IndoBERT & N-Gram"
    },
    {
      id: "spam-email-classifier",
      tag: "Machine Learning · Bachelor Thesis",
      title: "Spam-Email Detection System",
      desc: "Comparative benchmark of Complement Naive Bayes vs XGBoost with Concept Drift Domain Adaptation.",
      spec: "CNB vs XGBoost"
    },
    {
      id: "laser-pointer-ppt",
      tag: "Computer Vision / IoT",
      title: "laser_pointer_PPT",
      desc: "Contactless presentation remote using mobile gyroscope orientation and WebSockets.",
      spec: "Gyroscope & WebSockets"
    },
    {
      id: "fotokita-blur",
      tag: "Edge AI / Vision",
      title: "FotoKitaBlur",
      desc: "Real-time client-side hand gesture and facial tracking via MediaPipe Tasks Vision & OpenCV.",
      spec: "MediaPipe & OpenCV"
    },
    {
      id: "chat-bot",
      tag: "AI Agent · WhatsApp & Telegram",
      title: "FreeAiBot (chat-bot)",
      desc: "24/7 multimodal AI assistant on WhatsApp & Telegram with 6-tier Cloud LLM failover + optional Local AI VPS, Whisper STT, and TTS voice notes.",
      spec: "TypeScript & 6-Tier LLM"
    },
    {
      id: "ferric",
      tag: "Rust Desktop · DirectX 11",
      title: "Ferric",
      desc: "Native Rust Windows music player powered by DirectX 11 Makepad UI, pure-Rust dual-deck lossless audio, and Spotify, YT Music & OpenSubsonic sync.",
      spec: "Rust & DirectX 11"
    },
    {
      id: "solar-system",
      tag: "Computational Astronomy / WebGL",
      title: "3D Solar System - 1:1 Scale",
      desc: "True 1:1-scale solar system simulator with authentic NASA/USGS/Hubble textures and verified JPL ephemerides (0.0005°–0.15° angular deviation).",
      spec: "Three.js & JPL Horizons"
    },
    {
      id: "web-portofolio",
      tag: "Frontend & Systems",
      title: "Web Portfolio & AI Platform",
      desc: "Modern bespoke web architecture built with React 19, Vite, Tailwind CSS v4, static SSR prerender, integrated 6-tier AI lab, and real-time telemetry.",
      spec: "React 19 & Tailwind v4"
    }
  ]
};

const STACK_BADGES = [
  { name: "PyTorch", icon: Hexagon },
  { name: "Transformers", icon: Triangle },
  { name: "Rust & DirectX 11", icon: Cpu },
  { name: "MikroTik", icon: Command },
  { name: "OpenCV", icon: Ghost },
  { name: "Supabase", icon: Gem },
  { name: "React 19", icon: Cpu },
  { name: "Multi-Tier LLM", icon: Sparkles },
  { name: "Flask & WebSockets", icon: Command }
];

// Isolated clock sub-component so 1-second ticks never re-render HorizonHero during scroll
const formatClockPlaceholder = (language) =>
  language === "id" ? "WIB (UTC+7) • --:--:--" : "UTC+7 (WIB) • --:--:--";

const LiveWibClock = React.memo(function LiveWibClock({ language, active }) {
  const [clockTime, setClockTime] = useState(() => formatClockPlaceholder(language));

  useEffect(() => {
    if (!active) return;

    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
    const tzLabel = language === "id" ? "WIB (UTC+7)" : "UTC+7 (WIB)";

    const updateClock = () => {
      if (document.hidden) return;
      const timeStr = formatter.format(new Date()).replace(/\./g, ":");
      setClockTime(`${tzLabel} • ${timeStr}`);
    };

    const initialTimer = setTimeout(updateClock, 200);
    const timer = setInterval(updateClock, 1000);
    const onVisibility = () => {
      if (!document.hidden) updateClock();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [language, active]);

  return (
    <div className="inline-flex items-center gap-2 rounded-full stitch-badge-crystal px-3.5 py-1.5">
      <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
      <span className="text-[11px] sm:text-xs font-mono font-semibold text-cyan-300 tabular-nums inline-block min-w-[22ch]">
        {clockTime}
      </span>
    </div>
  );
});

export default function HorizonHero() {
  const { language, t } = useLanguage();
  const containerRef = useRef(null);
  const heroTextRef = useRef(null);
  const showcaseRef = useRef(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHeroInView, setIsHeroInView] = useState(true);

  const showcaseProjects = HERO_SHOWCASE_PROJECTS_I18N[language] || HERO_SHOWCASE_PROJECTS_I18N.id;

  // Pause hero timers and marquee when scrolled out of view
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setIsHeroInView(entry.isIntersecting);
      },
      { threshold: 0.02 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Drive subtle hero parallax on composite transform only without framer-motion bundle weight.
  useEffect(() => {
    let lastProgress = -1;
    return subscribeScrollProgress(({ scrollY }) => {
      const progress = Math.min(1, Math.max(0, scrollY / 800));
      if (Math.abs(progress - lastProgress) < 0.0005) return;
      lastProgress = progress;
      if (heroTextRef.current) {
        heroTextRef.current.style.transform = progress <= 0.001 ? "" : `translate3d(0, ${(progress * 56).toFixed(2)}px, 0)`;
      }
      if (showcaseRef.current) {
        showcaseRef.current.style.transform = progress <= 0.001 ? "" : `translate3d(0, ${(progress * -40).toFixed(2)}px, 0)`;
      }
    });
  }, []);

  // Auto slide interval (paused when hovered or when hero is scrolled out of view)
  useEffect(() => {
    if (isPaused || !isHeroInView) return;
    const timer = setInterval(() => {
      if (!document.hidden) {
        setCurrentSlide((prev) => (prev + 1) % showcaseProjects.length);
      }
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused, isHeroInView, showcaseProjects.length]);

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev === 0 ? showcaseProjects.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % showcaseProjects.length);
  };

  const activeProject = showcaseProjects[currentSlide] || showcaseProjects[0];

  return (
    <div 
      ref={containerRef}
      className="relative w-full min-h-[105vh] flex flex-col justify-center items-center bg-transparent text-zinc-900 dark:text-white overflow-hidden font-sans pt-20 pb-24"
    >
      {/* Main Grid Container */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full pt-10 md:pt-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8 items-center">
          
          {/* Left Column: Hero Content */}
          <div 
            ref={heroTextRef}
            className="lg:col-span-7"
          >
            <Reveal className="flex flex-col justify-center space-y-8">
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <div className="inline-flex items-center gap-2 rounded-full stitch-badge-crystal px-3.5 py-1.5">
                  <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-zinc-200 flex items-center gap-2">
                    {t('hero.badge')}
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse will-change-opacity shadow-[0_0_8px_#22d3ee]" />
                  </span>
                </div>
                <LiveWibClock language={language} active={isHeroInView} />
              </div>

              <h1 
                className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-medium tracking-tighter leading-[0.95]"
              >
                Rafly<br />
                <span className="bg-linear-to-br from-white via-zinc-100 to-zinc-500 bg-clip-text text-transparent">
                  Firmansyah
                </span>
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-zinc-300 leading-relaxed font-normal">
                {t('hero.tagline')}
              </p>

              {/* Pristine 3D Tactile Liquid Glass Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <a 
                  href="#projects"
                  className="inline-flex items-center justify-center gap-3 px-7 py-3.5 rounded-full stitch-btn-primary font-semibold tracking-wide text-sm liquid-press transition-all group"
                >
                  <span>{t('hero.exploreBtn')}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </a>
                
                <a 
                  href="#lab"
                  className="inline-flex items-center justify-center gap-3 px-7 py-3.5 rounded-full stitch-btn-glass font-semibold tracking-wide text-sm liquid-press transition-all group"
                >
                  <Terminal className="w-4 h-4 text-cyan-400 transition-transform group-hover:scale-110" />
                  <span>{t('hero.terminalBtn')}</span>
                </a>
              </div>
            </Reveal>
          </div>

          {/* Right Column: Dynamic Project Showcase Deck & Carousel */}
          <div 
            ref={showcaseRef}
            className="lg:col-span-5 space-y-6"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
          >
            {/* Dynamic Project Showcase Canvas */}
            <Reveal delay={0.08} className="relative overflow-hidden liquid-glass-strong stitch-hero-lens-card liquid-glass-hover p-6 sm:p-7 rounded-3xl">
              {/* Showcase Window Header */}
              <div className="flex items-center justify-between gap-2 pb-5 border-b border-white/10 mb-5 relative z-10">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex gap-1.5 shrink-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block shadow-[0_0_6px_rgba(244,63,94,0.6)]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block shadow-[0_0_6px_rgba(245,158,11,0.6)]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block shadow-[0_0_6px_rgba(16,185,129,0.6)]" />
                  </div>
                  <div className="text-[11px] font-mono font-semibold text-emerald-400 tracking-tight truncate">
                    rafly@node-ubsi-s1: ~/research-deck
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full stitch-btn-glass text-zinc-300 font-medium whitespace-nowrap">
                    0{currentSlide + 1} / 0{showcaseProjects.length}
                  </span>
                  <div className="flex gap-1.5">
                    {/* Visible pause/play control for the auto-slide */}
                    <button
                      type="button"
                      onClick={() => setIsPaused(prev => !prev)}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                        isPaused
                          ? "stitch-btn-primary text-cyan-300"
                          : "stitch-btn-glass text-zinc-300 hover:text-white"
                      }`}
                      title={isPaused ? t('hero.resumeAuto') : t('hero.pauseAuto')}
                      aria-label={isPaused ? t('hero.resumeAuto') : t('hero.pauseAuto')}
                      aria-pressed={isPaused}
                    >
                      {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={handlePrev}
                      className="w-7 h-7 rounded-full stitch-btn-glass flex items-center justify-center text-zinc-300 hover:text-white transition-all cursor-pointer"
                      title={t('hero.prevProject')}
                      aria-label={t('hero.prevProject')}
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={handleNext}
                      className="w-7 h-7 rounded-full stitch-btn-glass flex items-center justify-center text-zinc-300 hover:text-white transition-all cursor-pointer"
                      title={t('hero.nextProject')}
                      aria-label={t('hero.nextProject')}
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Dynamic Animated Card Content */}
              <div className="relative min-h-42.5 flex flex-col justify-between z-10">
                <div
                  key={activeProject.id}
                  className="space-y-3 hero-slide-in"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-block px-3 py-1 rounded-full text-[11px] font-medium tracking-wide stitch-btn-glass text-cyan-300">
                      {activeProject.tag}
                    </span>
                    <span className="text-[11px] font-mono text-zinc-400">
                      {activeProject.spec}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-white tracking-tight hover:text-cyan-300 transition-colors">
                    <a href="#projects" className="flex items-center gap-2 group">
                      {activeProject.title}
                      <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0 text-cyan-400" />
                    </a>
                  </h2>

                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                    {activeProject.desc}
                  </p>
                </div>

                <div className="pt-4 mt-2 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-zinc-400 font-mono text-[11px]">
                    Live Interactive Gateway
                  </span>
                  <a 
                    href="#projects" 
                    className="px-3.5 py-1.5 rounded-full stitch-btn-glass text-cyan-300 hover:text-white font-medium text-xs inline-flex items-center gap-1 transition-all"
                  >
                    {language === 'id' ? 'Detail Proyek' : 'Project Details'} &rarr;
                  </a>
                </div>
              </div>
            </Reveal>

            {/* Marquee Tech Brand Pod */}
            <Reveal delay={0.16} className="relative overflow-hidden liquid-glass py-4 rounded-2xl">
              <div className="mb-2.5 px-6 flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Core Engineering Stack</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
              </div>
              
              <div className="relative flex overflow-hidden marquee-mask-x">
                <div
                  className="animate-marquee-left flex gap-8 whitespace-nowrap px-4 py-1"
                  style={{ animationPlayState: isHeroInView ? "running" : "paused" }}
                >
                  {[...STACK_BADGES, ...STACK_BADGES].map((tech, i) => (
                    <div 
                      key={i}
                      className="flex items-center gap-2 opacity-80 transition-[opacity,transform] duration-200 hover:opacity-100 hover:scale-105 cursor-default"
                    >
                      <tech.icon className="h-4 w-4 text-cyan-300" />
                      <span className="text-xs font-semibold text-zinc-200 tracking-tight">
                        {tech.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

          </div>
        </div>
      </div>
    </div>
  );
}

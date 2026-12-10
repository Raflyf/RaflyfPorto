import React, { useEffect } from 'react';
import './stitch.css';
import { useLanguage } from '../context/LanguageContext.tsx';
import { telemetry } from '../lib/telemetry.ts';
import StitchCausticsBackdrop from './components/StitchCausticsBackdrop.tsx';
import FerricOpticalFilters from './components/FerricOpticalFilters.tsx';
import StitchNav from './components/StitchNav.tsx';
import ScrollStoryline from '../components/ui/scroll-storyline.tsx';
import HorizonHero from '../components/ui/horizon-hero.tsx';
import AboutSection from '../components/sections/AboutSection.tsx';
import SkillsBento from '../components/sections/SkillsBento.tsx';
import ProjectsGrid from '../components/sections/ProjectsGrid.tsx';
import CertificatesGrid from '../components/sections/CertificatesGrid.tsx';
import ExperienceTimeline from '../components/sections/ExperienceTimeline.tsx';
import DeferredTerminalAI from '../components/terminal/DeferredTerminalAI.tsx';
import ContactSection from '../components/sections/ContactSection.tsx';
import Footer from '../components/layout/Footer.tsx';
import Reveal from '../components/ui/Reveal.tsx';

export default function StitchPortfolio({ terminalComponent = null } = {}) {
  const { t } = useLanguage();

  useEffect(() => {
    telemetry.init();
    document.title = 'Rafly Firmansyah | Portofolio Web Developer & AI';
  }, []);

  useEffect(() => {
    const isFirefox = typeof CSS !== 'undefined' && CSS.supports('-moz-appearance', 'none');
    if (!isFirefox) return undefined;

    const root = document.documentElement;
    let idleTimer = 0;
    const onScroll = () => {
      if (!root.classList.contains('ff-scrolling')) {
        root.classList.add('ff-scrolling');
      }
      if (idleTimer) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        root.classList.remove('ff-scrolling');
        idleTimer = 0;
      }, 140);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (idleTimer) window.clearTimeout(idleTimer);
      root.classList.remove('ff-scrolling');
    };
  }, []);


  return (
    <div className="stitch-liquid-theme min-h-screen bg-[#06080d] text-slate-100 selection:bg-cyan-500/20 font-sans relative overflow-x-clip">
      {/* 1. Liquid Caustics & Organic Mesh Backdrop + Procedural Ferric Optical Lenses */}
      <StitchCausticsBackdrop />
      <FerricOpticalFilters />

      {/* 2. Floating Refractive Navigation Pill */}
      <StitchNav />

      {/* 3. Main Authentic Content Sections in Exact Layout & Order */}
      <main className="w-full relative z-10 flex flex-col space-y-24 overflow-x-clip pt-6">
        {/* Scrollytelling Progress & HUD */}
        <ScrollStoryline />

        {/* Horizon Parallax Hero with Project Showcase Deck */}
        <div id="hero">
          <HorizonHero />
        </div>

        {/* Main Sections with Unified Bidirectional Scroll Reveal */}
        <div className="section-contain"><AboutSection /></div>
        <div className="section-contain"><SkillsBento /></div>
        <div className="section-contain"><ProjectsGrid /></div>
        <div className="section-contain"><CertificatesGrid /></div>
        <div className="section-contain"><ExperienceTimeline /></div>

        {/* Terminal & Interactive AI Lab */}
        <section className="relative px-4 sm:px-6 w-full max-w-7xl mx-auto pt-12 pb-24 section-contain" id="lab">
          <Reveal className="text-center space-y-4 mb-12">
            <div className="inline-flex items-center gap-2 stitch-badge-crystal px-3.5 py-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300 font-mono">{t('lab.badge')}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white">
              {t('lab.title')}
            </h2>
            <p className="text-zinc-400 max-w-2xl mx-auto text-base sm:text-lg">
              {t('lab.subtitle')}
            </p>
          </Reveal>
          
          <Reveal delay={0.08}>
            <DeferredTerminalAI eagerComponent={terminalComponent} />
          </Reveal>
        </section>

        {/* Contact Form & Information */}
        <div className="section-contain"><ContactSection /></div>
      </main>

      {/* 4. Footer */}
      <Footer />
    </div>
  );
}

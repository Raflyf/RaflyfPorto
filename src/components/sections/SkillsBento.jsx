import React, { useState, useEffect, useRef } from 'react';
import { Cpu, Network, Server, Eye } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import Reveal from '../ui/Reveal.jsx';

const MARQUEE_ROW_1 = [
  "Prompt Engineering",
  "Gemini, Groq & OpenRouter",
  "RAG & Context Architecture",
  "PyTorch & Sentence-Transformers",
  "OpenAI Whisper STT",
  "Scikit-Learn & XGBoost",
  "MediaPipe Tasks Vision",
  "OpenCV Python",
  "Three.js & GLSL Shaders",
  "Pandas & NumPy",
];

const MARQUEE_ROW_2 = [
  "React 19 & TypeScript",
  "Tailwind CSS & Vite",
  "Vercel Serverless",
  "Supabase PostgreSQL",
  "Rust (Win32, D3D11, Oboe)",
  "API Testing (Postman)",
  "Manual & Integration QA",
  "MikroTik RouterOS (MTCNA)",
  "Google Sheets Automation",
  "Windows / Linux Admin",
  "Git & GitHub",
];

export default function SkillsBento() {
  const { t } = useLanguage();
  const sectionRef = useRef(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    if (!sectionRef.current || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { rootMargin: '200px 0px' }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="skills" className="relative px-4 sm:px-6 w-full max-w-7xl mx-auto pt-24">
      <Reveal className="text-center space-y-4 mb-14">
        <div className="inline-flex items-center gap-2 rounded-full stitch-badge-crystal px-3.5 py-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">{t('skills.badge')}</span>
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white">
          {t('skills.title')}
        </h2>
        <p className="text-zinc-400 max-w-2xl mx-auto text-base sm:text-lg">
          {t('skills.subtitle')}
        </p>
      </Reveal>

      {/* Infinite Marquee 1 (Decoupled static Ferric lens rail + pure GPU compositor track, zero mask-image FBO) */}
      <Reveal delay={0.04} className="stitch-marquee-rail relative w-full mb-4 overflow-hidden rounded-full py-2 px-2 select-none">
        <div className="stitch-marquee-rail-glass absolute inset-0 rounded-full pointer-events-none" aria-hidden="true" />
        <div className="relative z-10 overflow-hidden flex w-full rounded-full">
          <div
            className="animate-marquee-left flex gap-2.5 whitespace-nowrap py-0.5 pr-2.5"
            style={{
              animationDuration: '34s',
              animationPlayState: isInView ? 'running' : 'paused',
            }}
          >
            {[0, 1].map((i) => (
              <React.Fragment key={i}>
                {MARQUEE_ROW_1.map((skill, j) => (
                  <div
                    key={`${i}-${j}`}
                    className="inline-flex items-center gap-2 rounded-full stitch-marquee-pill px-4 py-1.5"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    <span className="text-xs sm:text-sm font-medium text-zinc-100">{skill}</span>
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Infinite Marquee 2 (Reverse decoupled static Ferric lens rail + pure GPU compositor track) */}
      <Reveal delay={0.10} className="stitch-marquee-rail relative w-full mb-16 overflow-hidden rounded-full py-2 px-2 select-none">
        <div className="stitch-marquee-rail-glass absolute inset-0 rounded-full pointer-events-none" aria-hidden="true" />
        <div className="relative z-10 overflow-hidden flex w-full rounded-full">
          <div
            className="animate-marquee-right flex gap-2.5 whitespace-nowrap py-0.5 pr-2.5"
            style={{
              animationDuration: '36s',
              animationPlayState: isInView ? 'running' : 'paused',
            }}
          >
            {[0, 1].map((i) => (
              <React.Fragment key={i}>
                {MARQUEE_ROW_2.map((skill, j) => (
                  <div
                    key={`${i}-${j}`}
                    className="inline-flex items-center gap-2 rounded-full stitch-marquee-pill px-4 py-1.5"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span className="text-xs sm:text-sm font-medium text-zinc-100">{skill}</span>
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Bento Grid with Ferric Optical Liquid Glass & Lucide SVG Icons */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Machine Learning & NLP */}
        <Reveal 
          className="md:col-span-7 liquid-glass liquid-glass-hover p-7 sm:p-8 relative overflow-hidden group"
        >
          <h3 className="text-lg sm:text-xl font-bold text-white mb-6 relative z-10 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]">
              <Cpu className="w-5 h-5" />
            </div>
            {t('skills.catMl')}
          </h3>
          <div className="flex flex-wrap gap-2 relative z-10">
            {["Prompt Engineering", "LLM APIs (Gemini/Groq/OpenRouter)", "RAG Workflows", "PyTorch", "Sentence-Transformers", "Scikit-Learn & XGBoost", "Naive Bayes", "OpenAI Whisper", "Python 3"].map((tech, i) => (
              <span key={i} className="px-3.5 py-1.5 rounded-full stitch-skill-tag text-xs sm:text-sm text-zinc-200 font-medium">
                {tech}
              </span>
            ))}
          </div>
        </Reveal>

        {/* Testing, QA & IT Infrastructure */}
        <Reveal 
          delay={0.08}
          className="md:col-span-5 liquid-glass liquid-glass-hover p-7 sm:p-8 relative overflow-hidden group"
        >
          <h3 className="text-lg sm:text-xl font-bold text-white mb-6 relative z-10 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]">
              <Network className="w-5 h-5" />
            </div>
            {t('skills.catNet')}
          </h3>
          <div className="flex flex-wrap gap-2 relative z-10">
            {["API Testing (Postman)", "Manual & Integration Testing", "Test Case & Bug Reporting", "MikroTik RouterOS (MTCNA)", "Windows / Linux Admin", "Workspace & Sheets Automation"].map((tech, i) => (
              <span key={i} className="px-3.5 py-1.5 rounded-full stitch-skill-tag text-xs sm:text-sm text-zinc-200 font-medium">
                {tech}
              </span>
            ))}
          </div>
        </Reveal>

        {/* Backend & Full-Stack */}
        <Reveal 
          className="md:col-span-5 liquid-glass liquid-glass-hover p-7 sm:p-8 relative overflow-hidden group"
        >
          <h3 className="text-lg sm:text-xl font-bold text-white mb-6 relative z-10 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]">
              <Server className="w-5 h-5" />
            </div>
            {t('skills.catFullstack')}
          </h3>
          <div className="flex flex-wrap gap-2 relative z-10">
            {["React 19 & TypeScript", "JavaScript & Vite", "Tailwind CSS", "Flask & Node.js", "Vercel Serverless", "SQL & Supabase PostgreSQL", "Git & GitHub"].map((tech, i) => (
              <span key={i} className="px-3.5 py-1.5 rounded-full stitch-skill-tag text-xs sm:text-sm text-zinc-200 font-medium">
                {tech}
              </span>
            ))}
          </div>
        </Reveal>

        {/* Native Rust, Vision & Realtime Tools */}
        <Reveal 
          delay={0.08}
          className="md:col-span-7 liquid-glass liquid-glass-hover p-7 sm:p-8 relative overflow-hidden group"
        >
          <h3 className="text-lg sm:text-xl font-bold text-white mb-6 relative z-10 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]">
              <Eye className="w-5 h-5" />
            </div>
            {t('skills.catVision')}
          </h3>
          <div className="flex flex-wrap gap-2 relative z-10">
            {["Rust (Win32 / D3D11)", "Makepad & Jetpack Compose", "libmpv & Oboe", "MediaPipe Tasks Vision", "OpenCV Python", "Three.js & GLSL", "Flask-SocketIO & WebSockets", "PyAutoGUI"].map((tech, i) => (
              <span key={i} className="px-3.5 py-1.5 rounded-full stitch-skill-tag text-xs sm:text-sm text-zinc-200 font-medium">
                {tech}
              </span>
            ))}
          </div>
        </Reveal>

      </div>
    </section>
  );
}

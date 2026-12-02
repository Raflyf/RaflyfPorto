import React from 'react';
import { getDeveloperProfile } from '../../data';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { Brain, Network, Eye, ShieldCheck } from 'lucide-react';
import Reveal from '../ui/Reveal.jsx';

export default function AboutSection() {
  const { language, t } = useLanguage();
  const profile = getDeveloperProfile(language);

  const pillars = [
    {
      icon: Brain,
      title: t('about.pillarAiTitle'),
      desc: t('about.pillarAiDesc'),
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/15',
      border: 'border-indigo-500/30'
    },
    {
      icon: Network,
      title: t('about.pillarNetTitle'),
      desc: t('about.pillarNetDesc'),
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/15',
      border: 'border-cyan-500/30'
    },
    {
      icon: Eye,
      title: t('about.pillarVisionTitle'),
      desc: t('about.pillarVisionDesc'),
      color: 'text-purple-400',
      bg: 'bg-purple-500/15',
      border: 'border-purple-500/30'
    },
    {
      icon: ShieldCheck,
      title: t('about.pillarFullstackTitle'),
      desc: t('about.pillarFullstackDesc'),
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/15',
      border: 'border-emerald-500/30'
    }
  ];

  return (
    <section id="about" className="relative px-4 sm:px-6 w-full max-w-7xl mx-auto pt-24">
      <Reveal className="text-center space-y-4 mb-16">
        <div className="inline-flex items-center gap-2 rounded-full stitch-badge-crystal px-3.5 py-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">{t('about.badge')}</span>
        </div>
        
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white">
          {t('about.title')}
        </h2>
        
        <p className="text-zinc-400 max-w-2xl mx-auto text-base sm:text-lg">
          {t('about.subtitle')}
        </p>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Main Bio Card */}
        <Reveal 
          className="lg:col-span-6 space-y-6 text-base sm:text-lg text-zinc-300 leading-relaxed p-8 sm:p-10 liquid-glass-strong liquid-glass-hover relative overflow-hidden flex flex-col justify-center"
        >
          <p className="relative z-10">
            {language === 'id' ? (
              <>
                Saya adalah seorang AI Application & Software Engineer dan lulusan <strong>{profile.degree}</strong> di <strong>{profile.institution}</strong>, pemegang sertifikasi <strong>BNSP Analis Program</strong> serta <strong>MikroTik MTCNA</strong>. Saya berfokus membangun aplikasi berbantuan AI (<em>AI-powered applications</em>) dan otomatisasi alur kerja dengan <strong>Python, TypeScript, React, SQL, dan Rust</strong>.
              </>
            ) : (
              <>
                I am an AI Application & Software Engineer and graduate of <strong>{profile.degree}</strong> at <strong>{profile.institution}</strong>, holding <strong>BNSP Program Analyst</strong> and <strong>MikroTik MTCNA</strong> credentials. I focus on building AI-powered applications and automation workflows using <strong>Python, TypeScript, React, SQL, and Rust</strong>.
              </>
            )}
          </p>
          <p className="relative z-10">
            {language === 'id' ? (
              <>
                Sebagian besar proyek saya dikembangkan memakai pendekatan <em>Prompt Engineering</em> yang terarah serta integrasi multi-provider LLM: mulai dari agen multimodal <strong>FreeAiBot</strong>, riset lokal <strong>OpenPlagiarismChecker</strong> &amp; <strong>Spam-Email</strong>, hingga portal web <strong>LivelyDesk</strong> dan aplikasi native Rust (<strong>Ferric</strong>, <strong>WallpaperLive</strong>, <strong>TransparentBar</strong>).
              </>
            ) : (
              <>
                Most of my builds leverage structured <em>Prompt Engineering</em> and multi-provider LLM integrations, spanning the multimodal agent <strong>FreeAiBot</strong>, local NLP/ML engines (<strong>OpenPlagiarismChecker</strong> &amp; <strong>Spam-Email</strong>), the <strong>LivelyDesk</strong> portal, and native Rust apps (<strong>Ferric</strong>, <strong>WallpaperLive</strong>, <strong>TransparentBar</strong>).
              </>
            )}
          </p>
        </Reveal>

        {/* Pillars Cards - Liquid Glass 2x2 Grid */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {pillars.map((pillar, i) => (
            <Reveal 
              key={i} 
              delay={(i % 2) * 0.08}
              className="p-6 liquid-glass liquid-glass-hover group cursor-default relative overflow-hidden flex flex-col justify-between"
            >
              <div className="relative z-10">
                <div className={`w-10 h-10 rounded-xl ${pillar.bg} border ${pillar.border} flex items-center justify-center ${pillar.color} mb-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]`}>
                  <pillar.icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">
                  {pillar.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

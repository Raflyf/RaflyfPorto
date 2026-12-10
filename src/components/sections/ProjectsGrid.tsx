import React, { useState, useEffect, useRef } from 'react';
import { getProjectsData } from '../../data';
import { useLanguage } from '../../context/LanguageContext.tsx';
import { Star, ExternalLink } from 'lucide-react';
import { telemetry } from '../../lib/telemetry';
import Reveal from '../ui/Reveal.tsx';

const GithubIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
  </svg>
);

const GITHUB_STARS_CACHE_KEY = 'portfolio_github_stars_v2';

export default function ProjectsGrid() {
  const { language, t } = useLanguage();
  const [filter, setFilter] = useState('all');
  const sectionRef = useRef<HTMLElement>(null);

  const projects = getProjectsData(language);

  const filteredProjects = projects.filter(project => {
    if (filter === 'all') return true;
    if (filter === 'tools') return project.category === 'tools' || project.category === 'cv-tools';
    return project.category === filter;
  });

  const isAllFilter = filter === 'all';
  const featuredProject = isAllFilter ? (projects[0] || null) : null;

  const displayProjects = isAllFilter
    ? filteredProjects.slice(1)
    : filteredProjects;

  // Real-time Dynamic GitHub Stars State with hydration-safe SWR Cache
  const [starsMap, setStarsMap] = useState<Record<string, number>>({});

  useEffect(() => {
    let isMounted = true;

    try {
      const cached = localStorage.getItem(GITHUB_STARS_CACHE_KEY);
      if (cached) {
        const { data } = JSON.parse(cached);
        if (data && typeof data === 'object') {
          setStarsMap(data);
        }
      }
    } catch {}

    async function fetchStars() {
      // 1. Coba fetch dari endpoint internal /api/github-stars (Bebas rate-limit browser & di-cache di Vercel Edge)
      try {
        const res = await fetch('/api/github-stars');
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (res.ok && ct.includes('application/json')) {
          const json = await res.json();
          if (json && json.stars && typeof json.stars === 'object' && isMounted) {
            setStarsMap(json.stars);
            try {
              localStorage.setItem(GITHUB_STARS_CACHE_KEY, JSON.stringify({
                data: json.stars,
                timestamp: Date.now()
              }));
            } catch {}
            return;
          }
        }
      } catch {
        // Fallthrough ke direct GitHub API jika serverless endpoint belum aktif / offline
      }

      // 2. Fallback: Direct GitHub API fetch
      try {
        const res = await fetch('https://api.github.com/users/Raflyf/repos?per_page=100', {
          headers: { 'Accept': 'application/vnd.github.v3+json' }
        });
        if (!res.ok) return;
        const repos = await res.json();
        if (Array.isArray(repos) && isMounted) {
          const map: Record<string, number> = {};
          repos.forEach(repo => {
            if (repo && repo.name && typeof repo.stargazers_count === 'number') {
              map[repo.name.toLowerCase()] = repo.stargazers_count;
            }
          });
          setStarsMap(map);
          try {
            localStorage.setItem(GITHUB_STARS_CACHE_KEY, JSON.stringify({
              data: map,
              timestamp: Date.now()
            }));
          } catch {}
        }
      } catch {
        // Fallback otomatis ke data project.stars default jika kedua fetch gagal
      }
    }

    let started = false;
    const triggerFetch = () => {
      if (started) return;
      started = true;
      fetchStars();
    };

    const el = sectionRef.current;
    if (el && typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer.disconnect();
            triggerFetch();
          }
        },
        { rootMargin: '600px 0px' }
      );
      observer.observe(el);
      return () => {
        isMounted = false;
        observer.disconnect();
      };
    }

    triggerFetch();
    return () => { isMounted = false; };
  }, []);

  const getProjectStars = (project: { githubUrl?: string; stars?: number } | null | undefined) => {
    if (!project) return 0;
    if (!project.githubUrl) return Number(project.stars) || 0;
    const repoName = project.githubUrl.replace(/\.git$/i, '').split('/').pop()?.toLowerCase();
    if (repoName && typeof starsMap[repoName] === 'number') {
      return starsMap[repoName];
    }
    return Number(project.stars) || 0;
  };

  return (
    <section ref={sectionRef} id="projects" className="relative px-4 sm:px-6 w-full max-w-7xl mx-auto pt-24">
      <Reveal className="text-center space-y-4 mb-12">
        <div className="inline-flex items-center gap-2 rounded-full stitch-badge-crystal px-3.5 py-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">{t('projects.badge')}</span>
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white">
          {t('projects.title')}
        </h2>
        <p className="text-zinc-400 max-w-2xl mx-auto text-base sm:text-lg">
          {t('projects.subtitle')}
        </p>
      </Reveal>

      {/* Filter Tabs (Reveal directly on capsule -> zero transforming ancestor over SVG backdrop-filter) */}
      <div className="flex justify-center mb-12">
        <Reveal delay={0.06} className="stitch-capsule-group">
          {[
            { id: 'all', label: t('projects.tabAll') },
            { id: 'ai-ml', label: t('projects.tabAi') },
            { id: 'tools', label: t('projects.tabTools') },
            { id: 'web', label: t('projects.tabWeb') }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setFilter(tab.id);
                telemetry.logEvent('filter_click', tab.id, `Filter Proyek: ${tab.label}`);
              }}
              className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                filter === tab.id 
                  ? 'stitch-tab-active text-white' 
                  : 'stitch-tab-flat'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </Reveal>
      </div>

      {/* Featured Project Showcase Card (HANYA tampil pada tab 'Semua Proyek') */}
      {featuredProject && (
        <Reveal className="mb-12 p-8 sm:p-12 liquid-glass-strong liquid-glass-hover relative overflow-hidden group">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-8 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3.5 py-1 text-xs font-semibold tracking-wider text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 rounded-full uppercase">
                  {featuredProject.badge}
                </span>
                <span className="px-3.5 py-1 text-xs font-medium text-zinc-300 bg-white/5 border border-white/10 rounded-full">
                  {featuredProject.categoryLabel}
                </span>
                <div className="flex items-center gap-1.5 text-amber-400 font-semibold text-xs bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>{getProjectStars(featuredProject)} {t('projects.stars')}</span>
                </div>
              </div>

              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
                {featuredProject.title}
              </h3>

              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-3xl">
                {featuredProject.description}
              </p>

              <div className="space-y-2 pt-1">
                {featuredProject.keyFeatures.slice(0, 3).map((feat, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-xs sm:text-sm text-zinc-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#22d3ee]" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {featuredProject.techStack.map((tech, i) => (
                  <span key={i} className="px-3 py-1 rounded-lg text-xs font-medium text-zinc-300 border border-white/10 bg-white/5">
                    {tech}
                  </span>
                ))}
              </div>

              <div className="pt-4 flex flex-wrap gap-4">
                <a
                  href={featuredProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => telemetry.logEvent('link_click', `github_${featuredProject.id}`, `Kunjungi Repositori: ${featuredProject.title}`)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full stitch-btn-primary font-semibold text-sm transition-all shadow-md"
                >
                  <GithubIcon className="w-4 h-4" />
                  {t('projects.viewRepo')}
                </a>
                {featuredProject.demoUrl && (
                  <a
                    href={featuredProject.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => telemetry.logEvent('link_click', `demo_${featuredProject.id}`, `Buka Demo: ${featuredProject.title}`)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full stitch-btn-glass font-semibold text-sm text-cyan-300 hover:text-white transition-all shadow-md"
                  >
                    <span>{t('projects.liveDemo')}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-4 liquid-glass-inset p-6 space-y-4">
              <div className="text-xs font-mono font-semibold text-emerald-400 uppercase tracking-wider">
                {t('projects.indexedDbs')}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-zinc-300 font-mono">
                {featuredProject.id === 'livelydesk' ? (
                  <>
                    <span className="p-2 rounded bg-white/5 border border-white/5">WallpaperLive (Rust)</span>
                    <span className="p-2 rounded bg-white/5 border border-white/5">TransparentBar (Win32)</span>
                    <span className="p-2 rounded bg-white/5 border border-white/5">Ferric Desktop (DX11)</span>
                    <span className="p-2 rounded bg-white/5 border border-white/5">Ferric Android (Oboe)</span>
                    <span className="p-2 rounded bg-white/5 border border-white/5">GitHub Releases Sync</span>
                    <span className="p-2 rounded bg-white/5 border border-white/5">Prompt-Built Web</span>
                  </>
                ) : (
                  featuredProject.techStack.slice(0, 6).map((item, idx) => (
                    <span key={idx} className="p-2 rounded bg-white/5 border border-white/5">{item}</span>
                  ))
                )}
              </div>
            </div>
          </div>
        </Reveal>
      )}

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {displayProjects.map((project, index) => (
          <Reveal 
            key={project.id}
            delay={(index % 2) * 0.08}
            className="liquid-glass liquid-glass-hover p-7 relative overflow-hidden group flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 text-[11px] font-semibold text-cyan-300 bg-cyan-500/10 border border-cyan-500/25 rounded-full">
                    {project.categoryLabel}
                  </span>
                  {project.badge && (
                    <span className="hidden sm:inline-block px-2.5 py-0.5 text-[10px] font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                      {project.badge}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 text-zinc-400 text-xs">
                  <Star className="w-3.5 h-3.5 fill-current text-amber-400" />
                  <span>{getProjectStars(project)}</span>
                </div>
              </div>

              <h3 className="text-xl font-bold text-white group-hover:text-cyan-300 transition-colors">
                {project.title}
              </h3>

              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {project.description}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-2">
                {project.techStack.map((tech, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-md text-[11px] font-medium text-zinc-300 bg-white/5 border border-white/10">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-6 mt-4 border-t border-white/10 flex items-center justify-between gap-2">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => telemetry.logEvent('link_click', `github_${project.id}`, `Kunjungi Repositori: ${project.title}`)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full stitch-btn-glass text-xs font-semibold text-zinc-200 hover:text-white transition-all"
              >
                <GithubIcon className="w-3.5 h-3.5" />
                <span>{t('projects.githubRepo')}</span>
              </a>
              
              {project.demoUrl ? (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => telemetry.logEvent('link_click', `demo_${project.id}`, `Buka Demo: ${project.title}`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full stitch-btn-glass text-xs font-semibold text-cyan-300 hover:text-white transition-all"
                >
                  <span>{t('projects.liveDemo')}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span className="text-[11px] font-mono text-zinc-500">{t('projects.standaloneApp')}</span>
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

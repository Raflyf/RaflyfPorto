import React, { useState, useRef, useEffect } from 'react';
import '../../styles/terminal-markdown.css';
import { createPortal } from 'react-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Send, Loader2, X, Clock, Plus, ChevronDown, Copy, Download, Paperclip, User, Cpu, Maximize2, Check, Trash2, Radio, Sparkles, Globe, BookOpen, ShieldCheck, Code, ExternalLink, Search, Database, Square, RotateCcw, History, Terminal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTerminal, type TerminalMessage } from '../../context/TerminalContext.tsx';
import { useLanguage } from '../../context/LanguageContext.tsx';
import { DEVELOPER_PROFILE, CERTIFICATES_DATA, PROJECTS_DATA } from '../../data';
import { telemetry } from '../../lib/telemetry';

interface TerminalAttachment {
  name: string;
  type: string;
  data: string;
  isImage?: boolean;
  _bytes?: number;
}

interface TerminalStep {
  tool?: string;
  label?: string;
  topic?: string;
  query?: string;
  sources?: string[];
  sourcesCount?: number;
  [key: string]: unknown;
}

interface TerminalMessageExt extends TerminalMessage {
  attachments?: TerminalAttachment[];
  steps?: TerminalStep[];
  modelName?: string;
  providerName?: string;
  effort?: string;
  isStatic?: boolean;
  isTyping?: boolean;
  id?: string | number;
}

interface TerminalCheckpoint {
  id: string;
  time: string;
  timestamp: number;
  label: string;
  messageCount: number;
  messages: TerminalMessage[];
}

interface PipelineStep {
  delay: number;
  badge: string;
  text: string;
  color: string;
  icon: string;
}

interface RemarkNode {
  type: string;
  value?: string;
  children?: RemarkNode[];
}

interface LenisLike {
  stop: () => void;
  start: () => void;
}

type WindowWithLenis = Window & { __lenis?: LenisLike };

interface TranscriptHandlers {
  rollbackToMessage: (index: number) => void;
  handleDownload: (content: string) => void;
}

interface CustomSelectEffortProps {
  value: string;
  onChange: (value: string) => void;
}

interface TerminalHoldButtonProps {
  onConfirm: () => void;
  durationMs?: number;
  className?: string;
  title?: string;
  ariaLabel?: string;
  holdHint?: string;
  children: React.ReactNode;
}

function TerminalHoldButton({
  onConfirm,
  durationMs = 620,
  className = '',
  title,
  ariaLabel,
  holdHint = 'Tahan...',
  children,
}: TerminalHoldButtonProps) {
  const [holding, setHolding] = useState(false);
  const [nudge, setNudge] = useState(false);
  const timerRef = useRef<number>(0);
  const nudgeTimerRef = useRef<number>(0);
  const startedAtRef = useRef(0);
  const confirmedRef = useRef(false);

  const stopHold = (quickTapCheck: boolean) => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = 0;
    }
    const elapsed = performance.now() - startedAtRef.current;
    const isShort = quickTapCheck && !confirmedRef.current && startedAtRef.current > 0 && elapsed < durationMs;
    startedAtRef.current = 0;
    setHolding(false);
    if (isShort) {
      setNudge(true);
      if (nudgeTimerRef.current) window.clearTimeout(nudgeTimerRef.current);
      nudgeTimerRef.current = window.setTimeout(() => {
        setNudge(false);
        nudgeTimerRef.current = 0;
      }, 900);
    }
  };

  const beginHold = () => {
    if (timerRef.current) return;
    confirmedRef.current = false;
    startedAtRef.current = performance.now();
    setNudge(false);
    setHolding(true);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = 0;
      confirmedRef.current = true;
      startedAtRef.current = 0;
      setHolding(false);
      onConfirm();
    }, durationMs);
  };

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (nudgeTimerRef.current) window.clearTimeout(nudgeTimerRef.current);
    },
    [],
  );

  return (
    <button
      type="button"
      title={title}
      aria-label={ariaLabel || title}
      onPointerDown={(e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        beginHold();
      }}
      onPointerUp={() => stopHold(true)}
      onPointerLeave={() => stopHold(false)}
      onPointerCancel={() => stopHold(false)}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
          e.preventDefault();
          beginHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          stopHold(true);
        }
      }}
      className={`relative overflow-hidden select-none ${nudge ? 't-hold-nudge' : ''} ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 origin-left bg-rose-500/35"
        style={{
          transform: holding ? 'scaleX(1)' : 'scaleX(0)',
          transition: holding ? `transform ${durationMs}ms linear` : 'transform 140ms ease-out',
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-1.5">
        {nudge ? <span>{holdHint}</span> : children}
      </span>
    </button>
  );
}

const COMMAND_REGISTRY: Record<string, () => string[]> = {
  about: () => [
    "--- ABOUT ME ---",
    "Rafly Firmansyah",
    "AI Application & Software Engineer | S1 Informatika UBSI (IPK 3.93/4.00)",
    "Fokus: AI-Powered Apps, Prompt Engineering, Multi-Provider LLM, NLP/ML, QA & Web/Native Rust."
  ],
  skills: () => [
    "--- TECH SKILLS ---",
    "AI & Prompting: Prompt Engineering, LLM APIs (Gemini, Groq, OpenRouter), RAG, PyTorch, Sentence-Transformers, Scikit-Learn, XGBoost, Whisper",
    "Web & Systems: React 19, TypeScript, JavaScript, Tailwind CSS v4, Vite, Flask, Node.js, Vercel Serverless, SQL & Supabase PostgreSQL",
    "Native & Vision: Rust (Win32, D3D11, Makepad), Kotlin Jetpack Compose/Oboe, libmpv, Three.js/GLSL, MediaPipe, OpenCV, Flask-SocketIO",
    "QA & Infrastructure: API Testing (Postman), Manual & Integration Testing, MikroTik RouterOS (MTCNA), Windows/Linux Admin, Workspace Automation"
  ],
  projects: () => [
    "--- OPEN SOURCE PROJECTS & RESEARCH ---",
    ...PROJECTS_DATA.map((project, index) => `${index + 1}. ${project.title} - ${project.description}`),
    "Cek selengkapnya di GitHub: https://github.com/Raflyf"
  ],
  certifs: () => [
    "--- CREDENTIALS ---",
    ...CERTIFICATES_DATA.map(cert => `- ${cert.title} (${cert.date}) - ${cert.issuer}`)
  ],
  benchmarks: () => [
    "--- AI ENGINE BENCHMARKS (SYNCED WITH FREEAIBOT 6-TIER + LOCAL VPS) ---",
    "Optional Local AI VPS (Ternary Bonsai 2 9B): Self-Hosted Fail-Closed (Primary / Fallback)",
    "Tier 1 OpenCode Inference (DeepSeek V4.1 Flash / MiMo v2.6 Flash): opencode.ai/inference/v1",
    "Tier 2 Cloudflare Workers AI (Qwen 3.8 27B / Gemma 4 26B): Global Edge 10K Neuron/hari",
    "Tier 3 Groq Cloud API (Qwen 3.8 27B / GPT-OSS 120B): LPU Ultra-Fast (1K RPD, 200K TPD)",
    "Tier 4 DreamPrompting (groq/qwen/qwen3.8-27b): 100 RPM / 500K Token per hari",
    "Tier 5 OpenRouter Free Pool (Nemotron 3.5 Super VL / Ultra 550B): :free Multimodal & MoE",
    "Tier 6 Google Gemini API (Gemini 2.5 Flash / Flash Lite): 1M Context & Vision (1.5K RPD)"
  ],
  models: () => [
    "[RANTAI FAILOVER 6-TIER CLOUD + OPTIONAL LOCAL AI VPS (SINKRON CHATBOT)]",
    "----------------------------------------------------------------",
    "Mode Default: AUTO (Balapan Model aktif saat tier memiliki >1 key & >1 model,",
    "jeda 400ms dengan rotasi key terpisah; cooldown per-key & per-neuron adaptif)",
    "",
    "0. OPTIONAL: Self-Hosted Local AI VPS (LOCAL_AI_URL + LOCAL_AI_API_KEY)",
    "   - Model: ternary-bonsai-2-9b (Text & Vision, priority: primary atau fallback)",
    "",
    "1. TIER 1: OpenCode Inference (https://opencode.ai/inference/v1/chat/completions)",
    "   - Utama: deepseek-v4.1-flash-free | Cadangan: mimo-v2.6-flash-free",
    "",
    "2. TIER 2: Cloudflare Workers AI (Global Edge Inference)",
    "   - Utama: @cf/qwen/qwen3.8-27b | Cadangan: @cf/google/gemma-4-26b-a4b-it",
    "   - Vision: @cf/qwen/qwen3.8-27b, @cf/meta/llama-3.2-11b-vision-instruct, @cf/meta/llama-4-scout-17b-16e-instruct",
    "",
    "3. TIER 3: Groq Cloud API (https://api.groq.com/openai/v1)",
    "   - Utama: qwen/qwen3.8-27b | Cadangan: openai/gpt-oss-120b",
    "",
    "4. TIER 4: DreamPrompting (https://dreamprompting.com/api/v1)",
    "   - Utama: groq/qwen/qwen3.8-27b (single model, tanpa race)",
    "",
    "5. TIER 5: OpenRouter Free Pool (https://openrouter.ai/api/v1)",
    "   - Utama: nvidia/nemotron-3.5-super-vl:free | Cadangan: nvidia/nemotron-3-ultra-550b-a55b:free",
    "",
    "6. TIER 6: Google Gemini API (generativelanguage.googleapis.com/v1beta)",
    "   - Utama: gemini-2.5-flash | Cadangan: gemini-flash-lite-latest",
    "",
    "Perintah Penggantian: Ketik 'model <nama>' (contoh: model opencode / model groq / model gemini / model auto)."
  ],
  'ai-status': () => [
    "--- AI ENGINE STATUS ---",
    "Engine: 6-Tier Cloud Failover + Optional Self-Hosted Local AI VPS (Synced with FreeAiBot)",
    "Primary Tier: Tier 1 OpenCode Inference -> Tier 2 Cloudflare -> Tier 3 Groq -> Tier 4 DreamPrompting -> Tier 5 OpenRouter -> Tier 6 Gemini",
    "Status: ONLINE"
  ],
  contact: () => [
    "--- CONTACT ---",
    `Email: ${DEVELOPER_PROFILE.email}`,
    "GitHub: github.com/Raflyf"
  ],
  clear: () => []
};

const CustomSelectEffort = ({ value, onChange }: CustomSelectEffortProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const options = [
    { value: 'auto', label: 'Auto (Balanced)' },
    { value: 'thinking', label: 'Thinking CoT (Deep)' },
    { value: 'high', label: 'High (Research)' },
    { value: 'medium', label: 'Medium (Standard)' },
    { value: 'low', label: 'Low (Fast)' }
  ];

  const computeMenuPosition = () => {
    if (!buttonRef.current) return null;
    const rect = buttonRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const menuWidth = 208;
    const estHeight = 236;
    const left = Math.max(8, Math.min(rect.right - menuWidth, vw - menuWidth - 8));
    const openAbove = rect.bottom + estHeight + 12 > vh && rect.top > estHeight;
    const top = openAbove ? Math.max(8, rect.top - estHeight - 6) : rect.bottom + 6;
    return { top, left, width: menuWidth };
  };

  useEffect(() => {
    if (!isOpen) return;

    const updatePosition = () => {
      const next = computeMenuPosition();
      if (next) setMenuPos(next);
    };

    updatePosition();
    window.addEventListener('scroll', updatePosition, { capture: true, passive: true });
    window.addEventListener('resize', updatePosition, { passive: true });

    const handlePointerDown = (e: PointerEvent) => {
      if (
        containerRef.current && !containerRef.current.contains(e.target as Node) &&
        (!menuRef.current || !menuRef.current.contains(e.target as Node))
      ) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setIsOpen(false);
        buttonRef.current?.focus();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const curIdx = Math.max(0, options.findIndex(o => o.value === value));
        const nextIdx = e.key === 'ArrowDown'
          ? (curIdx + 1) % options.length
          : (curIdx - 1 + options.length) % options.length;
        onChange(options[nextIdx].value);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('scroll', updatePosition, { capture: true });
      window.removeEventListener('resize', updatePosition);
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen, value, onChange]);

  const selected = options.find(o => o.value === value) || options[0];

  return (
    <div className={`relative inline-block text-left ${isOpen ? 'z-100' : 'z-20'}`} ref={containerRef}>
      <button 
        ref={buttonRef}
        type="button"
        onClick={() => {
          if (isOpen) {
            setIsOpen(false);
          } else {
            const next = computeMenuPosition();
            if (next) setMenuPos(next);
            setIsOpen(true);
          }
        }}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Reasoning Effort: ${selected.label}`}
        className={`stitch-btn-glass flex items-center justify-between gap-2 px-3 py-1 min-h-6 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer outline-none ${
          isOpen 
            ? 'border-orange-400 text-orange-300 ring-1 ring-orange-400/40' 
            : 'text-zinc-200 hover:text-white'
        }`}
      >
        <span className="truncate">{selected.label}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180 text-orange-400' : 'text-zinc-400'}`} />
      </button>
      
      {isOpen && menuPos && typeof document !== 'undefined' && createPortal(
        <div 
          ref={menuRef}
          role="listbox"
          data-lenis-prevent="true"
          style={{
            position: 'fixed',
            top: `${menuPos.top}px`,
            left: `${menuPos.left}px`,
            width: `${menuPos.width}px`,
            zIndex: 9999
          }}
          className="rounded-2xl liquid-glass stitch-dropdown-panel shadow-2xl overflow-hidden font-mono"
        >
          <div className="px-3.5 py-2 text-[10px] font-mono text-orange-400/90 uppercase tracking-wider border-b border-white/10 font-semibold">
            Reasoning Effort
          </div>
          <div 
            data-lenis-prevent="true"
            className="max-h-72 overflow-y-auto overscroll-contain divide-y divide-white/8 scrollbar-thin scrollbar-thumb-orange-500/30 scrollbar-track-transparent"
          >
            {options.map(opt => (
              <button
                key={opt.value}
                role="option"
                aria-selected={value === opt.value}
                type="button"
                onClick={() => { onChange(opt.value); setIsOpen(false); }}
                className={`w-full text-left px-3.5 py-2.5 text-xs flex items-center justify-between cursor-pointer transition-colors ${
                  value === opt.value 
                    ? 'bg-orange-500/20 text-orange-300 font-bold' 
                    : 'text-zinc-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span>{opt.label}</span>
                {value === opt.value && <Check className="w-3.5 h-3.5 text-orange-400 shrink-0" />}
              </button>
            ))}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

/**
 * Rekonstruksi & Perbaikan Tabel Markdown:
 * Mengidentifikasi tabel yang baris datanya menyatu dalam satu baris horizontal,
 * menghitung kolom header, dan memecah sel-sel data ke baris-baris GFM yang valid.
 */
function repairMarkdownTables(content: string): string {
  if (!content) return content;
  let out = content;

  // 1. Rekonstruksi tabel standar yang baris datanya menyatu setelah divider
  const tableRegex = /(\|[^\n|]+(?:\|[^\n|]+)+\|?)\s*\n*\s*(\|[-: ]+(?:\|[-: ]+)+\|?)\s*([^\n#]+)/g;
  out = out.replace(tableRegex, (match: string, headerRaw: string, dividerRaw: string, dataRaw: string) => {
    const headerCols = headerRaw.split('|').map(s => s.trim()).filter(Boolean);
    const numCols = headerCols.length;
    if (numCols === 0) return match;

    const dividerCols = dividerRaw.split('|').map(s => s.trim()).filter(Boolean);
    const standardDivider = '| ' + headerCols.map((_, idx) => dividerCols[idx] || '-----------').join(' | ') + ' |';
    const standardHeader = '| ' + headerCols.join(' | ') + ' |';

    const rawCells = dataRaw.split('|').map(s => s.trim()).filter(s => s.length > 0);
    const rowLines = [];
    for (let i = 0; i < rawCells.length; i += numCols) {
      const chunk = rawCells.slice(i, i + numCols);
      if (chunk.length > 0) {
        while (chunk.length < numCols) chunk.push('-');
        rowLines.push('| ' + chunk.join(' | ') + ' |');
      }
    }

    return `\n\n${standardHeader}\n${standardDivider}\n${rowLines.join('\n')}\n\n`;
  });

  // 2. Rekonstruksi baris data orphan yang menggunakan format tab atau sel horizontal tanpa divider
  const lines = out.split('\n');
  const outLines = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // A. Ubah baris bertab (tab-separated) menjadi baris tabel GFM resmi
    if (line.includes('\t')) {
      const tabParts = line.split('\t').map(s => s.trim()).filter(Boolean);
      if (tabParts.length >= 2) {
        const isHeader = /komponen|teknologi|aspek|keterbatasan|fitur|layer|kategori/i.test(tabParts[0] + ' ' + tabParts[1]);
        outLines.push('| ' + tabParts.join(' | ') + ' |');
        if (isHeader) {
          outLines.push('| ' + tabParts.map(() => '---').join(' | ') + ' |');
        }
        continue;
      }
    }

    // B. Deteksi baris yang diawali '|' dan memiliki banyak pipe (>= 4 sel terpisah)
    if (line.startsWith('|') && (line.match(/\|/g) || []).length >= 4) {
      const cells = line.split('|').map(s => s.trim()).filter(Boolean);
      const prevLine = (outLines[outLines.length - 1] || '').trim();
      const prevPrevLine = (outLines[outLines.length - 2] || '').trim();

      let numCols = 2; // Default 2 kolom
      if (cells.length % 3 === 0 && (cells.length % 2 !== 0 || /solusi|potensial|penjelasan|deskripsi/i.test(prevLine + ' ' + prevPrevLine))) {
        numCols = 3;
      } else if (cells.length % 2 === 0) {
        numCols = 2;
      }

      for (let c = 0; c < cells.length; c += numCols) {
        const rowChunk = cells.slice(c, c + numCols);
        while (rowChunk.length < numCols) rowChunk.push('-');
        outLines.push('| ' + rowChunk.join(' | ') + ' |');
      }
    } else {
      outLines.push(lines[i]);
    }
  }

  return outLines.join('\n');
}

/**
 * Normalizer Struktur Markdown:
 * Membersihkan artefak strip sebelum heading/nomor, menyusun numbered list,
 * dan merekonstruksi tabel menjadi format CommonMark yang rapi.
 */
function normalizeStructuredMarkdown(str: string): string {
  if (!str) return str;
  // Preserve fenced code blocks untouched so code/YAML/JSON is never rewritten into headings or tables.
  const segments = str.split(/(```[\s\S]*?```)/g);
  return segments
    .map((segment, segIdx) => {
      if (segIdx % 2 === 1) return segment;
      let out = segment;

      out = out.replace(/([.:?!])\s*(\d+)\.\s*\n+\s*([A-Za-z*])/g, '$1\n\n$2. $3');
      out = out.replace(/(?:^|\n)\s*(\d+)\.\s*\n+\s*([A-Za-z*])/g, '\n$1. $2');

      out = out.replace(/(?:^|\n)\s*(?:[-*•]\s*)?([A-Z][a-zA-Z0-9\s/&-]{2,35}):\s*(?=\n|$)/g, (_match, title) => {
        const cleanTitle = title.trim();
        return `\n\n### ${cleanTitle}\n\n`;
      });

      out = out.replace(/(?:^|\n)\s*[-–\u2014•\s]{2,}\s*(#{1,6}\s+)/g, '\n\n$1');
      out = out.replace(/([^#\n\r])\s*(#{1,6}\s+)/g, '$1\n\n$2');

      out = out.replace(/(#{1,6}\s+[^\n]+?)\s+([-*•]\s+\*\*|\d+\.\s+\*\*)/g, '$1\n\n$2');
      out = out.replace(/(#{1,6}\s+[^\n]+?)\s+([-*•]\s+[A-Za-z0-9])/g, '$1\n\n$2');

      out = out.replace(/(?:^|\n)\s*[-–\u2014•\s]{2,}\s*(\d+\.\s+[A-Za-z*])/g, '\n\n$1');
      out = out.replace(/([.:?!])\s+(\d+\.\s+(?:\*\*|[A-Za-z]))/g, '$1\n\n$2');

      out = out.replace(/([.:?!]|\b)\s+[-*•]\s+(\*\*[^*]+\*\*:?)/g, '$1\n- $2');
      out = out.replace(/([.:?!])\s+[-*•]\s+([A-Za-z0-9])/g, '$1\n\n- $2');

      out = out.replace(/(?:^|\n)\s*[-–\u2014•\s]{2,}\s*([A-Z][a-z0-9])/g, '\n\n$1');
      out = out.replace(/\n(?![#\d\s\-*•])([A-Z][a-zA-Z0-9 -]+(?:\([^)]*\))?:\s+[^\n]+)/g, '\n- $1');
      out = out.replace(/\n\s*[-*•]\s*(\d+\.\s+)/g, '\n$1');

      out = repairMarkdownTables(out);

      out = out.replace(/(\.\s*)(Dengan struktur ini|Kesimpulannya|Secara keseluruhan|Jika ada|Untuk informasi)/gi, '.\n\n$2');
      out = out.replace(/\s*\(@?Raflyf\)/gi, '');
      out = out.replace(/\s*@Raflyf\b/gi, '');

      out = out.replace(/(?:Jadi,?\s*(?:secara\s*singkat,?\s*)?)?saya\s+(?:bukan|tidak\s+memiliki|tidak\s+berafiliasi)\s+(?:model\s+dengan\s+)?(?:nama\s+)?(?:brand|merek|perusahaan)\s+tertentu[^.!?\n]*[.!?]/gi, '');
      out = out.replace(/(?:Jadi,?\s*(?:secara\s*singkat,?\s*)?)?saya\s+adalah\s+asisten\s+cerdas\s+yang\s+bekerja\s+untuk\s+membantu\s+(?:kamu|anda)\s+dalam\s+menjelajahi[^.!?\n]*[.!?]/gi, '');
      out = out.replace(/\b(?:Sebagai\s+(?:model\s+bahasa(?:\s+besar)?|asisten\s+(?:AI|virtual)|AI|LLM)[^,.\n]*,?\s*)/gi, '');
      out = out.replace(/\b(?:Perlu\s+(?:diingat|dicatat|diketahui)\s+bahwa\s+(?:saya\s+adalah|ini\s+adalah|saya\s+hanyalah)[^.!?\n]*[.!?])/gi, '');
      out = out.replace(/\b(?:saya\s+hanya\s+(?:sebuah|merupakan)\s+(?:model\s+bahasa|program|AI|asisten)[^.!?\n]*[.!?])/gi, '');

      return out.replace(/\n{3,}/g, '\n\n');
    })
    .join('')
    .trim();
}

/**
 * Dynamic Multi-Stage Backend Pipeline Progress Generator
 * Memetakan intensi kueri pengguna dan menghasilkan tahapan progress interaktif
 * yang mencerminkan fase-fase riil yang sedang berlangsung di backend:
 * - Intent Classification / Query Parsing
 * - Web Scraping & Live Internet Search / Local Portfolio Ground Truth RAG
 * - Payload Grounding & API Gateway Connection
 * - Model Deep Reasoning & Thinking
 * - Output Synthesis, Faktualitas & CommonMark Formatting
 */
function getDynamicLoadingPipeline(query: string): PipelineStep[] {
  const qClean = (query || '').toLowerCase();
  
  const isIdentity = /^(kamu siapa|siapa kamu|kamu model apa|model apa kamu|model apa ini|siapa namamu|namamu siapa|who are you|what model|kamu ai apa|kamu ini apa|anda siapa)/i.test(qClean);
  const isTime = /(?:jam berapa|waktu sekarang|tanggal berapa|hari apa|sekarang jam|sekarang tanggal|pukul berapa|wib\b)/i.test(qClean);
  const isSiteAnatomy = /(?:(?:isi|konten|bagian|menu|fitur|halaman|seksi|ada apa)\s*(?:di\s*)?(?:web|website|situs|porto|portofolio)|sedang dibuka|web porto ini)/i.test(qClean);
  const isPortfolio = isSiteAnatomy || /(?:spam|plagiarism|openplagiarism|plagiarisme|skripsi|laser|gesture|presenter|fotokitablur|foto kita|portofolio|portfolio|porto\b|sertif|sertifikasi|bnsp|mtcna|cisco|rafly|firmansyah|proyek|project|riset|research|kendala|cv|resume)/i.test(qClean);
  const isCode = /(?:kode|coding|code|fungsi|function|script|komponen|component|react|python|javascript|bug|error|refactor|algoritma|sql|database|query|api|backend|frontend)/i.test(qClean);
  const isWebSearch = /(?:terbaru|terkini|rilis|release|kapan|berita|news|hari ini|tahun ini|saat ini|sekarang|harga|siapa presiden|apa itu|cuaca|update|2026|flagship|skor|benchmark)/i.test(qClean);

  if (isIdentity) {
    return [
      { delay: 0, badge: 'System Route', text: 'Memverifikasi status model & identitas asisten...', color: 'violet', icon: 'cpu' },
      { delay: 550, badge: 'API Gateway', text: 'Menghubungkan ke gateway model AI aktif...', color: 'indigo', icon: 'radio' },
      { delay: 1400, badge: 'Thinking', text: 'Model merespons (OK), sedang menyusun perkenalan dinamis...', color: 'cyan', icon: 'loader' }
    ];
  }

  if (isTime) {
    return [
      { delay: 0, badge: 'Clock Sync', text: 'Mengambil waktu presisi server & zona WIB (UTC+7)...', color: 'emerald', icon: 'clock' },
      { delay: 400, badge: 'Formatting', text: 'Memvalidasi timestamp & menyusun format waktu...', color: 'cyan', icon: 'loader' }
    ];
  }

  if (isPortfolio) {
    return [
      { delay: 0, badge: 'Query Parser', text: 'Menganalisis kueri & mendeteksi domain proyek portofolio...', color: 'violet', icon: 'search' },
      { delay: 650, badge: 'Portfolio RAG', text: 'Mengambil arsitektur & Ground Truth proyek dari indeks lokal (0ms bypass)...', color: 'emerald', icon: 'database' },
      { delay: 1500, badge: 'API Gateway', text: 'Mengirimkan payload konteks resmi ke gateway model AI...', color: 'indigo', icon: 'radio' },
      { delay: 2700, badge: 'Thinking', text: 'Model merespons (OK), sedang berpikir & menganalisis arsitektur...', color: 'cyan', icon: 'loader' },
      { delay: 5000, badge: 'Synthesis', text: 'Menyusun intisari jawaban padat & memvalidasi fakta...', color: 'sky', icon: 'sparkles' }
    ];
  }

  if (isCode) {
    return [
      { delay: 0, badge: 'Syntax Analyzer', text: 'Menganalisis dependensi kode, struktur data & algoritma...', color: 'violet', icon: 'code' },
      { delay: 750, badge: 'API Gateway', text: 'Mengirimkan prompt rekayasa perangkat lunak ke gateway AI...', color: 'indigo', icon: 'radio' },
      { delay: 1900, badge: 'Deep Reasoning', text: 'Model merespons (OK), sedang merancang logika & struktur kode...', color: 'cyan', icon: 'loader' },
      { delay: 4200, badge: 'Code Synthesis', text: 'Menyusun blok kode, formatting markdown & memverifikasi sintaksis...', color: 'sky', icon: 'sparkles' }
    ];
  }

  if (isWebSearch) {
    return [
      { delay: 0, badge: 'Agentic Intent', text: 'Menganalisis kueri & mendeteksi kebutuhan data eksternal...', color: 'violet', icon: 'search' },
      { delay: 700, badge: 'Web Search', text: 'Mencari informasi live di internet, Google News & ensiklopedia...', color: 'amber', icon: 'globe' },
      { delay: 1800, badge: 'Scraping & Rerank', text: 'Mengekstrak snippet web, memfilter noise & reranking BM25...', color: 'emerald', icon: 'database' },
      { delay: 3000, badge: 'API Gateway', text: 'Mengirimkan payload ter-grounding ke gateway model AI...', color: 'indigo', icon: 'radio' },
      { delay: 4500, badge: 'Thinking', text: 'Model merespons (OK), sedang berpikir mendalam & bernalar...', color: 'cyan', icon: 'loader' },
      { delay: 6800, badge: 'Synthesis', text: 'Menyusun intisari padat, memvalidasi bukti & memformat respons...', color: 'sky', icon: 'sparkles' }
    ];
  }

  // General / Default Chat Flow
  return [
    { delay: 0, badge: 'Agentic Router', text: 'Menganalisis intensi kueri & memvalidasi konteks percakapan...', color: 'violet', icon: 'search' },
    { delay: 650, badge: 'API Gateway', text: 'Menghubungkan 6-Tier AI Gateway (OpenCode / Cloudflare / Groq)...', color: 'indigo', icon: 'radio' },
    { delay: 1600, badge: 'Thinking', text: 'Model merespons (OK), sedang berpikir & menyusun respons...', color: 'cyan', icon: 'loader' },
    { delay: 4000, badge: 'Synthesis', text: 'Menyaring output, memvalidasi faktualitas & memformat jawaban...', color: 'sky', icon: 'sparkles' }
  ];
}

function formatMessageContent(content: string): string {
  if (!content || typeof content !== 'string') return '';
  let text = content;

  // Anti-Inline Broken List: Rekonstruksi daftar nomor/peringkat yang terdesak sebaris (misal '• *1. A: - *2. B')
  if (/(?:^|\n|:\s*)(?:[•\-\*]\s*\*?)+\s*(?<!\d|\.)\d{1,2}\.(?!\d)\s/i.test(text) || /\s+[-–\u2014]\s*\*?(?<!\d|\.)\d{1,2}\.(?!\d)\s/i.test(text)) {
    text = text.replace(/(:\s*)(?:[•\-\*]\s*\*?)+\s*(?=1\.\s)/g, ':\n\n');
    text = text.replace(/^[•\-\*]\s*\*?\s*(?=(?<!\d|\.)\d{1,2}\.(?!\d)\s)/gm, '');
    text = text.replace(/(?::\s*)?(?:\s+(?:[-–\u2014]|;)\s*|\s*[;•]\s*)\*?(?<!\d|\.)(\d{1,2})\.(?!\d)\s*\*?\s*/g, '\n$1. ');
    text = text.replace(/(?:^|\n)\s*\*+(?<!\d|\.)(\d{1,2})\.(?!\d)\s*\*?/g, '\n$1. ');

    const itemLines = text.split('\n');
    const formattedItems = [];
    for (let i = 0; i < itemLines.length; i++) {
      let line = itemLines[i].trim();
      if (!line) {
        if (formattedItems.length > 0 && formattedItems[formattedItems.length - 1] !== '') formattedItems.push('');
        continue;
      }
      const numMatch = line.match(/^(?<!\d|\.)(\d{1,2})\.(?!\d)\s*(.+)$/);
      if (numMatch) {
        const num = numMatch[1];
        let rest = numMatch[2].trim().replace(/:\s*$/, '').replace(/^\*+|\*+$/g, '').trim();
        if (!rest.startsWith('**')) {
          const descMatch = rest.match(/^([^-–\u2014:]+?)\s*[-–\u2014:]\s+(.+)$/);
          if (descMatch) {
            formattedItems.push(`${num}. **${descMatch[1].trim()}**: ${descMatch[2].trim()}`);
          } else {
            formattedItems.push(`${num}. **${rest}**`);
          }
        } else {
          formattedItems.push(`${num}. ${rest}`);
        }
      } else {
        formattedItems.push(line);
      }
    }
    text = formattedItems.join('\n');
  }

  // Bersihkan karakter pembuka yatim di akhir teks jika respons terpotong sebelum ditutup
  text = text.replace(/([A-Za-z0-9\s._\-]+)\s*\(\s*$/m, '$1');
  text = text.replace(/([a-zA-Z0-9\s._\-]+)\s*\[\s*$/m, '$1');
  text = text.replace(/[-–\u2014:;,]\s*$/m, '').trim();

  return text;
}

function remarkPlainDashes(): (tree: RemarkNode) => void {
  // Text nodes exclude code samples and link destinations; entities are already decoded.
  return function visit(node: RemarkNode): void {
    if (node.type === 'text') node.value = (node.value as string).replace(/[\t ]*\u2014[\t ]*/g, ' - ');
    node.children?.forEach(visit);
  };
}

const MARKDOWN_PLUGINS = [remarkGfm, remarkPlainDashes];

const MessageMarkdown = React.memo(function MessageMarkdown({ content }: { content: string }) {
  return <ReactMarkdown remarkPlugins={MARKDOWN_PLUGINS}>{formatMessageContent(content)}</ReactMarkdown>;
});

export default function TerminalAI({ onClose }: { onClose?: () => void } = {}) {
  const { 
    isTerminalPopupOpen, setIsTerminalPopupOpen,
    messages, setMessages,
    input, setInput,
    isLoading, setIsLoading,
    historyList, setHistoryList,
    effort, setEffort,
    getCurrentTime, initialMsg
  } = useTerminal();

  const typedMessages = messages as TerminalMessageExt[];
  
  const VALID_MODELS = [
    'auto',
    'localai', 'bonsai',
    'opencode', 'deepseek', 'mimo',
    'cloudflare', 'qwen', 'gemma', 'scout',
    'groq', 'gpt-oss',
    'dreamprompting',
    'openrouter', 'nemotron', 'super', 'ultra',
    'gemini', 'flash-lite',
    'vision',
    // Backwards compatibility aliases
    'nano', 'lightning', 'omni', 'free', 'codex', 'antigravity', 'opencode-mimo'
  ];

  const langCtx = typeof useLanguage === 'function' ? useLanguage() : null;
  const language = langCtx?.language ?? 'id';
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState<PipelineStep | null>(null); // { badge, text, color, icon }
  const phaseTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const typeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTypewriter = () => {
    if (typeTimerRef.current) {
      clearInterval(typeTimerRef.current);
      typeTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopTypewriter();
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      phaseTimersRef.current.forEach(t => clearTimeout(t));
      phaseTimersRef.current = [];
    };
  }, []);

  const [selectedModel, setSelectedModel] = useState(() => {
    try {
      const saved = localStorage.getItem('ai_selected_model');
      if (saved && VALID_MODELS.includes(saved)) {
        return saved;
      }
      localStorage.setItem('ai_selected_model', 'auto');
      return 'auto';
    } catch {
      return 'auto';
    }
  });
  const scrollRef = useRef<HTMLDivElement>(null);

  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [slashFilter, setSlashFilter] = useState('');
  const [slashSelectedIndex, setSlashSelectedIndex] = useState(0);
  const [slashMenuPos, setSlashMenuPos] = useState<{ left: number; bottom: number } | null>(null);

  // FIX M4: file attachment support (paperclip button was dead UI).
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  const [attachments, setAttachments] = useState<TerminalAttachment[]>([]);
  const [attachError, setAttachError] = useState('');
  const abortControllerRef = useRef<AbortController | null>(null);
  const [selectedImagePreview, setSelectedImagePreview] = useState<string | null>(null);
  const [showCheckpointModal, setShowCheckpointModal] = useState(false);

  // Lock body scroll whenever ANY terminal overlay modal is open
  const anyModalOpen = isTerminalPopupOpen || showHistoryModal || showCheckpointModal || Boolean(selectedImagePreview);
  useEffect(() => {
    if (!anyModalOpen) return undefined;
    if ((window as WindowWithLenis).__lenis) {
      try { (window as WindowWithLenis).__lenis!.stop(); } catch (_) {}
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      if ((window as WindowWithLenis).__lenis) {
        try { (window as WindowWithLenis).__lenis!.start(); } catch (_) {}
      }
      document.body.style.overflow = prevOverflow;
    };
  }, [anyModalOpen]);

  useEffect(() => {
    if (!showSlashMenu) {
      setSlashMenuPos(null);
      return undefined;
    }
    const updateSlashPos = () => {
      if (!textInputRef.current) return;
      const rect = textInputRef.current.getBoundingClientRect();
      const left = Math.max(8, Math.min(rect.left - 36, window.innerWidth - 264));
      const bottom = window.innerHeight - rect.top + 10;
      setSlashMenuPos({ left, bottom });
    };
    updateSlashPos();
    window.addEventListener('scroll', updateSlashPos, { capture: true, passive: true });
    window.addEventListener('resize', updateSlashPos, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateSlashPos, { capture: true });
      window.removeEventListener('resize', updateSlashPos);
    };
  }, [showSlashMenu]);
  const [checkpoints, setCheckpoints] = useState<TerminalCheckpoint[]>(() => {
    try {
      const saved = localStorage.getItem('terminal_checkpoints');
      if (saved) return JSON.parse(saved) as TerminalCheckpoint[];
    } catch {}
    return [];
  });

  // Terminal Command History Navigation (ArrowUp / ArrowDown like Bash / PowerShell)
  const [commandHistory, setCommandHistory] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('terminal_cmd_history');
      if (saved) return JSON.parse(saved) as string[];
    } catch {}
    return [];
  });
  const [historyIndex, setHistoryIndex] = useState(-1);
  const draftInputRef = useRef('');

  useEffect(() => {
    try {
      localStorage.setItem('terminal_cmd_history', JSON.stringify(commandHistory.slice(-50)));
    } catch {}
  }, [commandHistory]);

  const availableCommands = Object.keys(COMMAND_REGISTRY).filter(cmd => cmd.startsWith(slashFilter));

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedImagePreview) {
          setSelectedImagePreview(null);
        } else if (showCheckpointModal) {
          setShowCheckpointModal(false);
        } else if (showHistoryModal) {
          setShowHistoryModal(false);
        } else if (isTerminalPopupOpen) {
          setIsTerminalPopupOpen(false);
          if (onClose) onClose();
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isTerminalPopupOpen, showHistoryModal, showCheckpointModal, selectedImagePreview, setIsTerminalPopupOpen, onClose]);

  // Helper mengekstrak judul cerdas berbasis pertanyaan pertama pengguna
  const getSessionTitle = (msgs: TerminalMessage[]): string => {
    if (!msgs || !Array.isArray(msgs) || msgs.length === 0) return "Percakapan Baru";
    const firstUserMsg = msgs.find(m => m.role === 'user' && typeof m.content === 'string' && m.content.trim());
    if (firstUserMsg) {
      const cleanText = firstUserMsg.content.trim().replace(/^['"`]+|['"`]+$/g, '');
      if (cleanText.length > 55) {
        return cleanText.substring(0, 55) + "...";
      }
      return cleanText.charAt(0).toUpperCase() + cleanText.slice(1);
    }
    return "Percakapan Baru";
  };

  // Helper mengekstrak ringkasan isi chat dari respons asisten / pesan pengguna
  const getSessionSnippet = (msgs: TerminalMessage[]): string => {
    if (!msgs || !Array.isArray(msgs) || msgs.length === 0) return "Belum ada interaksi...";
    const assistantMsg = msgs.find(m => (m.role === 'ai' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim());
    if (assistantMsg) {
      const clean = assistantMsg.content
        .replace(/[#*`_~\[\]]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      return clean.length > 95 ? clean.substring(0, 95) + "..." : clean;
    }
    const userMsg = msgs.find(m => m.role === 'user' && typeof m.content === 'string' && m.content.trim());
    if (userMsg) {
      return userMsg.content.trim();
    }
    return "Menunggu respons asisten...";
  };

  const abortInFlight = () => {
    stopTypewriter();
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    phaseTimersRef.current.forEach(t => clearTimeout(t));
    phaseTimersRef.current = [];
    setIsLoading(false);
    setLoadingStatus(null);
  };

  const handleNewChat = () => {
    abortInFlight();
    if (messages.length > 1) {
      setHistoryList(prev => [{ id: Date.now(), messages: [...messages], timestamp: new Date().toLocaleTimeString() }, ...prev].slice(0, 50));
    }
    setMessages([initialMsg]);
    setShowHistoryModal(false);
  };

  const handleDeleteHistoryItem = (id: number, e?: React.MouseEvent): void => {
    if (e) e.stopPropagation();
    setHistoryList(prev => {
      const updated = prev.filter(item => item.id !== id);
      localStorage.setItem('terminal_history_list', JSON.stringify(updated));
      return updated;
    });
  };

  const handleClearAllHistory = () => {
    setHistoryList([]);
    localStorage.removeItem('terminal_history_list');
  };

  const saveCheckpoint = (currentMessages: TerminalMessage[], customLabel: string = ''): void => {
    if (!currentMessages || currentMessages.length <= 1) return;
    const lastUserMsg = [...currentMessages].reverse().find(m => m.role === 'user');
    const label = customLabel || (lastUserMsg ? (lastUserMsg.content || 'Pesan Lampiran').slice(0, 35) : `Checkpoint ${getCurrentTime()}`);
    const newCp = {
      id: 'cp_' + Date.now(),
      time: getCurrentTime(),
      timestamp: Date.now(),
      label: label || 'Titik Percakapan',
      messageCount: currentMessages.length,
      messages: currentMessages.map(m => ({ ...m }))
    };
    setCheckpoints(prev => {
      const updated = [newCp, ...prev.filter(c => c.label !== label)].slice(0, 20);
      try { localStorage.setItem('terminal_checkpoints', JSON.stringify(updated)); } catch {}
      return updated;
    });
  };

  const restoreCheckpoint = (cp: TerminalCheckpoint): void => {
    if (!cp || !Array.isArray(cp.messages)) return;
    abortInFlight();
    setMessages(cp.messages.map(m => ({ ...m })));
    setShowCheckpointModal(false);
  };

  const rollbackToMessage = (index: number): void => {
    if (index < 0 || index >= messages.length) return;
    abortInFlight();
    saveCheckpoint(messages, 'Sebelum Rollback');

    const target = typedMessages[index];
    let sliceIndex = index;
    let textToRestore = '';
    let attachmentsToRestore: TerminalAttachment[] = [];

    if (target.role === 'user') {
      textToRestore = target.content || '';
      attachmentsToRestore = Array.isArray(target.attachments) ? target.attachments : [];
      sliceIndex = index; // Potong sebelum pesan user ini agar pesan ini hilang dari obrolan
    } else if (target.role === 'ai') {
      // Jika tombol rollback diklik pada bubble AI, cari pesan user yang memicu jawaban AI ini
      let userIdx = -1;
      for (let i = index - 1; i >= 0; i--) {
        if (messages[i].role === 'user') {
          userIdx = i;
          break;
        }
      }
      if (userIdx !== -1) {
        textToRestore = typedMessages[userIdx].content || '';
        attachmentsToRestore = Array.isArray(typedMessages[userIdx].attachments) ? (typedMessages[userIdx].attachments as TerminalAttachment[]) : [];
        sliceIndex = userIdx; // Potong sebelum pesan user tersebut
      } else {
        sliceIndex = index;
      }
    }

    // Kembalikan teks dan lampiran ke kotak input
    if (textToRestore) {
      setInput(textToRestore);
      draftInputRef.current = textToRestore;
    }
    if (attachmentsToRestore.length > 0) {
      setAttachments([...attachmentsToRestore]);
    }

    // Hapus seluruh chat mulai dari pesan yang di-rollback ke bawah
    const nextMsgs = messages.slice(0, sliceIndex);
    setMessages(nextMsgs.length > 0 ? nextMsgs : [initialMsg]);

    // Arahkan kursor fokus kembali ke kotak ketikan pada perangkat desktop/mouse (hindari popup keyboard paksa di mobile)
    setTimeout(() => {
      if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
        textInputRef.current?.focus();
      }
    }, 50);
  };

  const cancelGeneration = () => {
    abortInFlight();
    setMessages(prev => [
      ...prev,
      {
        role: 'system',
        content: language === 'en' ? 'Request cancelled by user.' : 'Permintaan pengiriman dibatalkan oleh pengguna.',
        time: getCurrentTime()
      }
    ]);
  };

  const sendMessage = async (text: string): Promise<void> => {
    // FIX M4: allow sending when only attachments are present (server accepts
    // attachments-only requests).
    if ((!text.trim() && attachments.length === 0) || isLoading) return;
    
    let userQuery = text.trim();
    const isSlash = userQuery.startsWith('/');
    const cmdNormalized = isSlash ? userQuery.substring(1).toLowerCase() : userQuery.toLowerCase();
    
    if (userQuery) {
      setCommandHistory(prev => {
        const filtered = prev.filter(c => c !== userQuery);
        return [...filtered, userQuery].slice(-50);
      });
    }
    setHistoryIndex(-1);
    draftInputRef.current = '';
    setInput('');
    setShowSlashMenu(false);

    if (COMMAND_REGISTRY[cmdNormalized]) {
       if (cmdNormalized === 'clear') {
         setMessages([{ role: 'system', content: 'Console cleared.', time: getCurrentTime() }]);
         return;
       }
       setMessages(prev => [
         ...prev, 
         { role: 'user', content: userQuery, time: getCurrentTime() },
         { role: 'ai', content: COMMAND_REGISTRY[cmdNormalized]().join('\n\n'), time: getCurrentTime(), isStatic: true }
       ]);
       return;
    }

    // Command ganti model HANYA dieksekusi jika:
    // 1. Pengguna mengetik persis 'model' (reset ke auto)
    // 2. ATAU pengguna mengetik persis 2 token: 'model <valid_model>' (misal: 'model nano', 'model deepseek')
    // Jika kalimat mengandung lebih dari 2 kata (contoh: "model apa kamu", "model apa yang dipakai"), itu pertanyaan chat biasa!
    const cmdTokens = cmdNormalized.trim().split(/\s+/);
    if (cmdTokens[0] === 'model' && (cmdTokens.length === 1 || (cmdTokens.length === 2 && VALID_MODELS.includes(cmdTokens[1])))) {
      const chosen = cmdTokens[1] || 'auto';
      const finalModel = VALID_MODELS.includes(chosen) ? chosen : 'auto';
      localStorage.setItem('ai_selected_model', finalModel);
      setSelectedModel(finalModel);
      telemetry.logEvent('model_select', finalModel, `Pilihan Model: ${finalModel}`);

      setMessages(prev => [
        ...prev, 
        { role: 'user', content: userQuery, time: getCurrentTime() },
        { role: 'system', content: `[AI Model Manager] Model aktif berhasil diubah ke: ${finalModel.toUpperCase()}`, time: getCurrentTime() }
      ]);
      return;
    }

    // Capture snapshot lampiran dan langsung kosongkan kotak input
    const currentAttachments = [...attachments];
    const payloadAttachments = currentAttachments.map(({ _bytes, ...att }) => att);
    setAttachments([]);
    setAttachError('');

    const msgUuid =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `msg_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

    const newUserMsg = { 
      id: msgUuid,
      role: 'user', 
      content: userQuery, 
      attachments: currentAttachments, 
      time: getCurrentTime() 
    };

    const updatedMessages = [...messages, newUserMsg];
    setMessages(updatedMessages);
    saveCheckpoint(updatedMessages, (userQuery || 'Lampiran Gambar/Berkas').slice(0, 35));
    
    // Dynamic Multi-Stage Backend Progress Pipeline
    const pipeline = getDynamicLoadingPipeline(userQuery);
    setLoadingStatus(pipeline[0]);
    setIsLoading(true);

    phaseTimersRef.current.forEach(t => clearTimeout(t));
    phaseTimersRef.current = [];
    pipeline.slice(1).forEach(step => {
      const timer = setTimeout(() => {
        setLoadingStatus(step);
      }, step.delay);
      phaseTimersRef.current.push(timer);
    });

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      const rawChosen = selectedModel || localStorage.getItem('ai_selected_model') || 'auto';
      const currentChosenModel = VALID_MODELS.includes(rawChosen) ? rawChosen : 'auto';
      const res = await fetch('/api/chat', {
        method: 'POST',
        signal: abortControllerRef.current!.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: userQuery,
          model: currentChosenModel,
          reasoningEffort: effort,
          sessionId: String(updatedMessages.find(m => m.role === 'user')?.id || telemetry.sessionId || 'default'),
          sessionLanguage: (typeof document !== 'undefined' && document.documentElement.lang === 'en') ? 'en' : 'id',
          history: messages.filter(m => m.role !== 'system').slice(-8).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.content || '').slice(0, 20000) })),
          attachments: payloadAttachments
        })
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const errorDetail = data?.error || data?.message || `HTTP ${res.status} Error Gateway`;
        throw new Error(errorDetail);
      }
      
      let finalResponse = data?.response || "Maaf, terjadi kesalahan atau antrean penuh.";
      // Strip internal scratchpad, chain-of-thought, or constraints reflection leaks
      finalResponse = finalResponse
        .replace(/["']?\s*[-–\u2014*•]?\s*(?:Check constraints|Response structure|Final plan|Draft:|Checking constraints|Let's check constraints|Check against|Response plan:)[\s\S]*/i, '')
        .replace(/\b(?:Draft|Final plan|Response plan):\s*["']?([\s\S]+?)["']?(?=\s*[-–\u2014*•]?\s*(?:Check|Response structure|Final plan|$))/i, '$1')
        .replace(/^["']|["']$/g, '')
        .trim();

      // Clean memory tags & AI punctuation artifacts (remove robotic em-dashes and non-breaking hyphens)
      finalResponse = finalResponse.replace(/\[SAVE_MEMORY:\s*[\s\S]*?\]/gi, '').trim();
      finalResponse = finalResponse
        .replace(/[\u2010\u2011]/g, '-')
        .replace(/[\u202F\u00A0]/g, ' ')
        .replace(/(\*\*[^*:\n]+\*\*)\s*[\u2013\u2014-]\s*/g, '$1: ')
        .replace(/(\b[A-Za-z0-9_]+)\s*[\u2013\u2014]\s*(seperti|misalnya|contohnya|yakni|yaitu|termasuk)\b/gi, '$1, $2')
        .replace(/([a-zA-Z0-9_]+)[\u2013\u2014]([a-zA-Z0-9_]+)/g, '$1, $2')
        .replace(/\s*[\u2013\u2014]\s*/g, ' - ')
        .replace(/,\s*,+/g, ',')
        .replace(/[^\S\r\n]{2,}/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

      // Auto-Format Markdown Structure & Table Reconstruction (CommonMark GFM)
      finalResponse = normalizeStructuredMarkdown(finalResponse);

      // Telemetry Chat Logging (Kueri dicatat ke telemetry event, bukan ke basis data RAG)
      telemetry.logEvent('ai_query_sent', currentChosenModel, userQuery.slice(0, 100));

      // Format model name & provider for message header
      const actualModel = data.model || currentChosenModel || 'opencode/deepseek-v4.1-flash-free';
      const providerName = data.provider || 'OpenCode Inference';
      const isAuto = !currentChosenModel || currentChosenModel === 'auto';
      const headerModelName = isAuto
        ? `Auto Router -> ${actualModel.toUpperCase().replace(/^NVIDIA\//i, '')}`
        : actualModel.toUpperCase();

      // Log accurate multi-model event to telemetry with auto prefix for smart cascade routing
      const targetModel = isAuto ? `auto:${actualModel}` : actualModel;
      const routeLabel = isAuto
        ? `[Auto Router -> ${actualModel}] [${providerName}] effort:${effort}`
        : `[Direct -> ${actualModel}] [${providerName}] effort:${effort}`;
      telemetry.logEvent('ai_chat', targetModel, routeLabel);

      // Typewriter Effect Streaming
      const aiMsgId = Date.now();
      const newAiMsg = {
        id: aiMsgId,
        role: 'ai',
        content: '',
        modelName: headerModelName,
        providerName: `(${providerName})`,
        effort: effort,
        steps: Array.isArray(data?.steps) ? data.steps : [],
        sources: Array.isArray(data?.webMemories) ? data.webMemories : [],
        time: getCurrentTime(),
        isTyping: true
      };

      const completedMessages = [...updatedMessages, { ...newAiMsg, content: finalResponse, isTyping: false }];

      // Stream characters at high speed with auto-scroll
      stopTypewriter();

      if (finalResponse.length <= 20) {
        setMessages(completedMessages);
        saveCheckpoint(completedMessages);
        setIsLoading(false);
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      } else {
        setMessages(prev => [...prev, newAiMsg]);
        let charIndex = 0;
        const totalLen = finalResponse.length;
        const chunkSize = Math.max(3, Math.ceil(totalLen / 75));

        typeTimerRef.current = setInterval(() => {
          charIndex += chunkSize;
          if (charIndex >= totalLen) {
            stopTypewriter();
            setMessages(prev =>
              prev.map(m => (m.id === aiMsgId ? { ...m, content: finalResponse, isTyping: false } : m)),
            );
            saveCheckpoint(completedMessages);
            setIsLoading(false);
            if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
          } else {
            const partial = finalResponse.substring(0, charIndex);
            setMessages(prev => prev.map(m => (m.id === aiMsgId ? { ...m, content: partial } : m)));
            if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
          }
        }, 16);
      }

    } catch (err) {
      const errInfo = err as { name?: string; message?: string };
      if (errInfo.name === 'AbortError') {
        setIsLoading(false);
        return; // Dibatalkan pengguna secara eksplisit
      }
      const errMsg = errInfo?.message && errInfo.message !== 'API Error' 
        ? errInfo.message 
        : (language === 'en' ? 'Failed to connect to API Gateway. Verify network or server status.' : 'Gagal terhubung ke API Gateway. Pastikan koneksi atau server dev aktif.');
      setMessages(prev => [...prev, { role: 'ai', content: errMsg, time: getCurrentTime() }]);
      setIsLoading(false);
    } finally {
      phaseTimersRef.current.forEach(t => clearTimeout(t));
      phaseTimersRef.current = [];
      setLoadingStatus(null);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const val = e.target.value;
    setInput(val);
    if (historyIndex !== -1) {
      setHistoryIndex(-1);
    }
    
    if (val.startsWith('/')) {
      const filter = val.substring(1).toLowerCase();
      setSlashFilter(filter);
      setShowSlashMenu(true);
      setSlashSelectedIndex(0);
    } else {
      setShowSlashMenu(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    // 1. Navigasi menu slash command bila aktif
    if (showSlashMenu && availableCommands.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSlashSelectedIndex(prev => (prev + 1) % availableCommands.length);
        return;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSlashSelectedIndex(prev => (prev - 1 + availableCommands.length) % availableCommands.length);
        return;
      } else if (e.key === 'Tab' || (e.key === 'Enter' && !e.shiftKey)) {
        e.preventDefault();
        const chosen = availableCommands[slashSelectedIndex];
        if (chosen) {
           sendMessage(`/${chosen}`);
        }
        return;
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setShowSlashMenu(false);
        return;
      }
    }

    // 2. Navigasi riwayat perintah (ArrowUp / ArrowDown ala Terminal & PowerShell)
    if (!showSlashMenu && commandHistory.length > 0) {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (historyIndex === -1) {
          draftInputRef.current = input; // simpan draf sebelum menavigasi riwayat
          const nextIdx = commandHistory.length - 1;
          setHistoryIndex(nextIdx);
          setInput(commandHistory[nextIdx]);
        } else if (historyIndex > 0) {
          const nextIdx = historyIndex - 1;
          setHistoryIndex(nextIdx);
          setInput(commandHistory[nextIdx]);
        }
      } else if (e.key === 'ArrowDown') {
        if (historyIndex !== -1) {
          e.preventDefault();
          if (historyIndex < commandHistory.length - 1) {
            const nextIdx = historyIndex + 1;
            setHistoryIndex(nextIdx);
            setInput(commandHistory[nextIdx]);
          } else {
            // Sudah di perintah paling baru, kembalikan ke draf ketikan awal
            setHistoryIndex(-1);
            setInput(draftInputRef.current);
          }
        }
      }
    }
  };

  const handleShortcutClick = (cmd: string): void => {
    sendMessage(cmd);
  };

  // FIX M4: paperclip handler - read text/code files as text and images as
  // base64 data URLs, cap total size, show friendly message for PDFs.
  const MAX_ATTACHMENT_BYTES = 12 * 1024 * 1024;
  const MAX_ATTACHMENTS = 5;

  const readAttachmentFile = (file: File): Promise<TerminalAttachment | null> => new Promise((resolve) => {
    const isImage = file.type.startsWith('image/');
    if (isImage) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const MAX_DIM = 1280;
          let width = img.width;
          let height = img.height;
          if (width > MAX_DIM || height > MAX_DIM) {
            if (width > height) {
              height = Math.round((height * MAX_DIM) / width);
              width = MAX_DIM;
            } else {
              width = Math.round((width * MAX_DIM) / height);
              height = MAX_DIM;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({ name: file.name, type: file.type || 'image/jpeg', data: reader.result as string, isImage: true });
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
          resolve({
            name: file.name,
            type: 'image/jpeg',
            data: compressedDataUrl,
            isImage: true
          });
        };
        img.onerror = () => {
          resolve({ name: file.name, type: file.type || 'image/jpeg', data: reader.result as string, isImage: true });
        };
        img.src = (event.target as FileReader).result as string;
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({ name: file.name, type: file.type || 'text/plain', data: String(reader.result || '') });
      };
      reader.onerror = () => resolve(null);
      reader.readAsText(file);
    }
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    setAttachError('');

    // PDFs would need pdf.js (not installed) - friendly message instead.
    if (files.some(f => f.type === 'application/pdf' || /\.pdf$/i.test(f.name))) {
      setAttachError('Lampiran PDF belum didukung. Silakan lampirkan file teks/kode atau gambar.');
      return;
    }

    const currentBytes = attachments.reduce((s, a) => s + (a._bytes || 0), 0);
    const totalBytes = currentBytes + files.reduce((s, f) => s + f.size, 0);
    if (totalBytes > MAX_ATTACHMENT_BYTES) {
      setAttachError('Total ukuran lampiran melebihi batas 12MB.');
      return;
    }

    if (attachments.length + files.length > MAX_ATTACHMENTS) {
      setAttachError(`Maksimal ${MAX_ATTACHMENTS} lampiran per pesan.`);
      return;
    }

    const next = [...attachments];
    for (const file of files) {
      const att = await readAttachmentFile(file);
      if (att) next.push({ ...att, _bytes: file.size });
    }
    setAttachments(next);
  };

  const removeAttachment = (idx: number): void => {
    setAttachments(prev => prev.filter((_, i) => i !== idx));
    setAttachError('');
  };

  const handleDownload = (content: string): void => {
    const element = document.createElement("a");
    const file = new Blob([content], { type: 'text/markdown' });
    const blobUrl = URL.createObjectURL(file);
    element.href = blobUrl;
    element.download = "response.md";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    if (typeof URL.revokeObjectURL === 'function') {
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    }
  };

  // Cached rows must call handlers from the latest committed render.
  const transcriptHandlers = useRef<TranscriptHandlers | null>(null);
  React.useLayoutEffect(() => {
    transcriptHandlers.current = { rollbackToMessage, handleDownload };
  });
  const hasUntimedMessages = React.useMemo(() => messages.some(msg => msg.role !== 'system' && !msg.time), [messages]);
  const fallbackTime = hasUntimedMessages ? getCurrentTime() : null;

  const terminalContent = (
    <div 
      role={isTerminalPopupOpen ? 'dialog' : undefined}
      aria-modal={isTerminalPopupOpen ? 'true' : undefined}
      aria-label={isTerminalPopupOpen ? (language === 'en' ? 'AI Lab Terminal' : 'Terminal AI Lab') : undefined}
      data-lenis-prevent={isTerminalPopupOpen ? 'true' : undefined}
      className={cn(
        isTerminalPopupOpen ? "stitch-liquid-theme fixed inset-0 z-100 flex items-center justify-center bg-black/80 glass-backdrop-in p-2 sm:p-4" : "relative w-full bg-transparent"
      )}
      onClick={(e) => {
        if (isTerminalPopupOpen && e.target === e.currentTarget) {
          setIsTerminalPopupOpen(false);
          if (onClose) onClose();
        }
      }}
    >
      <div className={cn(
        "w-full max-w-5xl mx-auto flex flex-col overflow-hidden stitch-terminal-window font-mono text-sm relative transition-all duration-300",
        isTerminalPopupOpen ? "h-[92dvh] glass-spring-in rounded-xl" : "h-135 sm:h-150 lg:h-175 rounded-lg"
      )}>
        
        {/* Terminal App Header */}
        <div className="flex items-center justify-between px-3.5 sm:px-4 py-2 border-b border-white/10 stitch-terminal-header shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {/* macOS Style Window Action Controls (Top-Left Standard Alignment) */}
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (isTerminalPopupOpen) {
                    setIsTerminalPopupOpen(false);
                    if (onClose) onClose();
                  } else {
                    handleNewChat();
                  }
                }}
                className="stitch-raw-btn w-6 h-6 rounded-full flex items-center justify-center transition cursor-pointer group/dot focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                title={isTerminalPopupOpen ? "Tutup Modal Terminal" : "Bersihkan Percakapan / Reset"}
                aria-label={isTerminalPopupOpen ? "Tutup Modal" : "Reset Percakapan"}
              >
                <span className="w-3 h-3 rounded-full bg-rose-500/90 group-hover/dot:bg-rose-500 flex items-center justify-center transition">
                  <X className="w-2 h-2 text-rose-950 opacity-0 group-hover/dot:opacity-100 transition-opacity stroke-3" />
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowCheckpointModal(true)}
                className="stitch-raw-btn w-6 h-6 rounded-full flex items-center justify-center transition cursor-pointer group/dot focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                title="Buka Checkpoint & Snapshot Sesi"
                aria-label="Checkpoint Sesi"
              >
                <span className="w-3 h-3 rounded-full bg-amber-400/90 group-hover/dot:bg-amber-400 flex items-center justify-center transition">
                  <span className="w-1.5 h-0.5 bg-amber-950 opacity-0 group-hover/dot:opacity-100 transition-opacity" />
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIsTerminalPopupOpen(!isTerminalPopupOpen)}
                className="stitch-raw-btn w-6 h-6 rounded-full flex items-center justify-center transition cursor-pointer group/dot focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                title={isTerminalPopupOpen ? "Kembalikan Ukuran Normal" : "Buka Mode Pop-up Layar Penuh"}
                aria-label="Toggle Fullscreen Pop-up"
              >
                <span className="w-3 h-3 rounded-full bg-emerald-400/90 group-hover/dot:bg-emerald-400 flex items-center justify-center transition">
                  <Maximize2 className="w-1.5 h-1.5 text-emerald-950 opacity-0 group-hover/dot:opacity-100 transition-opacity stroke-3" />
                </span>
              </button>
            </div>

            <div className="h-3.5 w-px bg-white/15 mx-0.5 shrink-0 hidden sm:block" />

            <div className="flex items-center gap-2 min-w-0">
              <Terminal className="w-3.5 h-3.5 text-orange-400 shrink-0" />
              <span className="text-[10px] sm:text-xs font-semibold tracking-wider text-slate-300 uppercase truncate font-mono">
                Terminal Developer Lab & AI Assistant
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
             {isTerminalPopupOpen ? (
               <button 
                 type="button"
                 onClick={() => { setIsTerminalPopupOpen(false); if (onClose) onClose(); }} 
                 className="stitch-raw-btn p-1.5 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition cursor-pointer" 
                 title="Tutup Modal" 
                 aria-label="Tutup Modal"
               >
                 <X className="w-4 h-4" />
               </button>
             ) : (
               <button 
                 type="button"
                 onClick={() => setIsTerminalPopupOpen(true)} 
                 className="stitch-raw-btn p-1.5 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition cursor-pointer" 
                 title="Buka Pop-up Jendela Terminal" 
                 aria-label="Buka Pop-up"
               >
                 <Maximize2 className="w-3.5 h-3.5" />
               </button>
             )}
          </div>
        </div>
  
        {/* Control Bar (Prompt, Riwayat, Baru, Model, Effort) */}
        <div className="flex flex-wrap items-center justify-between px-3 sm:px-4 py-2 border-b border-white/10 stitch-terminal-control-bar gap-2 shrink-0 relative z-30 overflow-visible">
          <div className="flex items-center gap-2 shrink-0 min-w-0 font-mono">
            <span className="text-[#d97757] text-xs font-semibold whitespace-nowrap">rafly@portfolio-lab:~$</span>
            <span className="hidden sm:inline text-[#9e978c] text-[11px] font-normal">(bash/AI)</span>
          </div>
          
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs text-[#ece7dd] font-medium max-w-full">
            <button 
              type="button"
              onClick={() => setShowHistoryModal(true)} 
              aria-label={language === 'en' ? 'Conversation History' : 'Riwayat Percakapan'}
              title={language === 'en' ? 'Conversation History' : 'Riwayat Percakapan'}
              className="stitch-btn-glass flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-8 text-[11px] shrink-0 cursor-pointer"
            >
              <Clock className="w-3 h-3 text-[#d97757]" /> 
              <span className="hidden sm:inline">{language === 'en' ? 'History' : 'Riwayat'}</span>
            </button>
            <button 
              type="button"
              onClick={() => setShowCheckpointModal(true)} 
              aria-label={language === 'en' ? 'Session Checkpoints' : 'Checkpoint Sesi'}
              className="stitch-btn-glass flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-8 text-amber-200 text-[11px] shrink-0 cursor-pointer" 
              title={language === 'en' ? 'Restore / Rollback to Checkpoint' : 'Pulihkan / Rollback ke Checkpoint'}
            >
              <RotateCcw className="w-3 h-3 text-amber-300" /> 
              <span className="hidden sm:inline">Checkpoint</span>
              {checkpoints.length > 0 && <span className="text-[10px] font-mono px-1.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-500/30">{checkpoints.length}</span>}
            </button>
            <button 
              type="button"
              onClick={handleNewChat} 
              aria-label={language === 'en' ? 'New Conversation' : 'Percakapan Baru'}
              title={language === 'en' ? 'New Conversation' : 'Percakapan Baru'}
              className="stitch-btn-glass flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-8 text-[#c5d1ae] hover:text-white text-[11px] shrink-0 cursor-pointer"
            >
              <Plus className="w-3 h-3 text-[#a3b18a]" /> 
              <span className="hidden sm:inline">{language === 'en' ? 'New' : 'Baru'}</span>
            </button>
            
            <div className="hidden sm:block h-3.5 w-px bg-white/15 mx-0.5 shrink-0"></div>
            
            <div className="stitch-capsule-badge relative flex items-center gap-1.5 px-2.5 py-1 text-[11px] shrink-0" title={`Active AI Model: ${selectedModel.toUpperCase()}`}>
              <span className="text-[#9e978c] hidden sm:inline">Model:</span> 
              <span className="bg-[#d97757]/20 text-[#e6957a] font-bold px-1.5 py-0.5 rounded text-[10px] uppercase border border-[#d97757]/35">
                {selectedModel === 'auto' ? 'AUTO' : selectedModel}
              </span>
            </div>

            <div className="hidden sm:block h-3.5 w-px bg-white/15 mx-0.5 shrink-0"></div>

            <div className="flex items-center gap-1 shrink-0" title={language === 'en' ? 'Select Reasoning Effort' : 'Pilih Reasoning Effort & Thinking Mode'}>
              <span className="text-[#9e978c] text-[11px] hidden sm:inline">Effort:</span>
              <CustomSelectEffort value={effort} onChange={(val) => setEffort(val)} />
            </div>
          </div>
        </div>

      {/* Shortcut Bar */}
      <div className="flex items-center gap-1.5 px-3 sm:px-4 py-1.5 border-b border-white/6 stitch-terminal-shortcut-bar overflow-x-auto no-scrollbar whitespace-nowrap shrink-0">
        <span className="text-[11px] text-[#9e978c] font-medium mr-1 font-mono">{language === 'en' ? 'Shortcuts:' : 'Pintasan:'}</span>
        {["skills", "projects", "certifs", "benchmarks", "models", "ai-status", "about", "contact"].map(cmd => (
          <button 
            key={cmd}
            type="button"
            onClick={() => handleShortcutClick(`/${cmd}`)}
            className="stitch-raw-btn text-[11px] font-mono px-2.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[#c2bbb0] hover:text-white border border-white/10 hover:border-[#d97757]/50 transition-colors shrink-0 cursor-pointer"
          >
            {cmd}
          </button>
        ))}
        <TerminalHoldButton
          onConfirm={() => {
            abortInFlight();
            setMessages([{ role: 'system', content: 'Console cleared.', time: getCurrentTime() }]);
          }}
          holdHint={language === 'en' ? 'Hold 0.6s' : 'Tahan...'}
          title={language === 'en' ? 'Hold 0.6s to clear console' : 'Tahan 0.6 detik untuk bersihkan konsol'}
          className="stitch-raw-btn text-[11px] font-mono px-2.5 py-1.5 rounded-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 hover:text-rose-200 border border-rose-500/25 hover:border-rose-500/45 transition-colors ml-auto shrink-0 cursor-pointer"
        >
          <span>clear</span>
        </TerminalHoldButton>
      </div>

      {/* Terminal Body (Messages) */}
      <div ref={scrollRef} data-lenis-prevent="true" className="flex-1 overflow-y-auto overscroll-contain no-scrollbar p-3 sm:p-4 space-y-3 scroll-smooth bg-transparent">
        {React.useMemo(() => typedMessages.map((msg, idx) => (
          <div key={idx} className={cn("flex flex-col w-full mb-1.5", msg.role === 'user' ? "items-end" : "items-start")}>
            
            {msg.role === 'user' ? (
              // User Bubble
              <div className="flex flex-col items-end max-w-[92%] sm:max-w-3/4 group">
                <div className="flex items-center gap-2 mb-1.5">
                  <button
                    onClick={() => transcriptHandlers.current!.rollbackToMessage(idx)}
                    title="Rollback percakapan ke sebelum pesan ini"
                    className="opacity-0 group-hover:opacity-100 flex items-center gap-1 text-[10px] text-zinc-400 hover:text-amber-300 px-1.5 py-0.5 rounded bg-white/5 border border-white/10 transition cursor-pointer"
                  >
                    <RotateCcw className="w-2.5 h-2.5" /> <span className="hidden sm:inline">Rollback</span>
                  </button>
                  <span className="text-[10px] sm:text-xs text-zinc-500 font-medium">{msg.time || fallbackTime}</span>
                  <span className="text-xs font-semibold text-emerald-400">You (Pengunjung)</span>
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                    <User className="w-3 h-3 text-emerald-400" />
                  </div>
                </div>
                <div className="w-fit max-w-full rounded-2xl rounded-tr-sm px-3 py-2 text-[12px] sm:text-[13px] text-emerald-100 backdrop-blur-md border border-emerald-400/35 shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.40),inset_0_-1.2px_1.5px_rgba(0,0,0,0.50),0_6px_20px_-2px_rgba(0,0,0,0.55),0_0_22px_rgba(144,169,85,0.22)] bg-linear-to-b from-emerald-500/22 via-emerald-950/45 to-slate-950/75">
                  {/* Render attachments preview if present */}
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-2">
                      {msg.attachments.map((att, aIdx) => {
                        const isImg = att.isImage || (att.type && att.type.startsWith('image/')) || (att.data && att.data.startsWith('data:image/'));
                        return isImg ? (
                          <div key={aIdx} className="relative group/img overflow-hidden rounded-lg border border-emerald-500/30 bg-black/40">
                            <img
                              src={att.data}
                              alt={att.name || 'lampiran'}
                              className="max-h-48 max-w-xs sm:max-w-sm rounded-lg object-contain cursor-pointer hover:scale-[1.02] transition-transform"
                              onClick={() => setSelectedImagePreview(att.data)}
                            />
                            <span className="absolute bottom-1 right-1 px-1.5 py-0.5 text-[9px] font-mono bg-black/75 text-emerald-300 rounded backdrop-blur-xs">
                              {att.name || 'Image'}
                            </span>
                          </div>
                        ) : (
                          <div key={aIdx} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/40 border border-emerald-500/30 text-xs text-emerald-200">
                            <Paperclip className="w-3 h-3 text-emerald-400" />
                            <span className="truncate max-w-37.5">{att.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {msg.content && <div className="font-sans font-medium text-[13px] sm:text-[14px] text-emerald-50 leading-relaxed whitespace-pre-wrap wrap-break-word">{msg.content}</div>}
                </div>
              </div>
            ) : msg.role === 'system' ? (
              // System Message
              <div className="w-full flex justify-center my-2">
                <span className="stitch-pill-glass text-xs text-zinc-300 font-medium px-4 py-1.5 shadow-md">
                  {msg.content}
                </span>
              </div>
            ) : (
              // AI Bubble
              <div className="flex flex-col items-start w-full max-w-[95%] sm:max-w-[85%] group">
                <div className="flex flex-wrap items-center gap-2 mb-2 w-full">
                  <div className="w-5 h-5 rounded-full bg-orange-500/20 flex items-center justify-center border border-orange-500/30 shrink-0">
                    <Cpu className="w-3 h-3 text-orange-400" />
                  </div>
                  <span className="text-[10px] sm:text-xs font-semibold text-orange-400">
                    {msg.modelName || (msg.isStatic ? "System Engine" : "Auto Router -> NEMOTRON 3 NANO")}
                    {!msg.isStatic && <span className="text-zinc-500 mx-1 uppercase">[Effort: {msg.effort || effort}]</span>}
                  </span>
                  {!msg.isStatic && <span className="hidden lg:inline text-[10px] text-zinc-500">{msg.providerName || "(Ollama Cloud SOTA Engine)"}</span>}
                  <span className="text-[10px] sm:text-xs text-zinc-500 font-medium sm:ml-2">{msg.time || fallbackTime}</span>
                  
                  <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
                    <button 
                      onClick={() => transcriptHandlers.current!.rollbackToMessage(idx)}
                      title="Kembalikan pertanyaan ke kotak ketikan dan hapus jawaban ini (Rollback)"
                      className="flex items-center gap-1 text-[10px] sm:text-xs text-zinc-400 hover:text-amber-300 px-2 py-1 rounded bg-white/5 border border-white/10 transition cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> <span className="hidden sm:inline">Rollback</span>
                    </button>
                    <button 
                      onClick={() => navigator.clipboard.writeText(msg.content)}
                      className="flex items-center gap-1 text-[10px] sm:text-xs text-zinc-400 hover:text-white px-2 py-1 rounded bg-white/5 border border-white/10 transition cursor-pointer"
                    >
                      <Copy className="w-3 h-3" /> <span className="hidden sm:inline">Salin</span>
                    </button>
                    <button 
                      onClick={() => transcriptHandlers.current!.handleDownload(msg.content)}
                      className="flex items-center gap-1 text-[10px] sm:text-xs text-zinc-400 hover:text-white px-2 py-1 rounded bg-white/5 border border-white/10 transition cursor-pointer"
                    >
                      <Download className="w-3 h-3" /> <span className="hidden sm:inline">Unduh .md</span>
                    </button>
                  </div>
                </div>
                
                {msg.steps && msg.steps.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 mb-2 px-0.5">
                    {msg.steps.map((step, sIdx) => {
                      const isSearch = step.tool === 'google_search' || step.tool === 'web_search';
                      const isWiki = step.tool === 'wikipedia_lookup' || step.tool === 'encyclopedia_lookup';
                      const isRag = step.tool === 'portfolio_rag';
                      const isGithub = step.tool === 'github_inspector';
                      const isScraper = step.tool === 'web_scraper';

                      return (
                        <span 
                          key={sIdx} 
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium tracking-tight bg-white/5 border border-white/10 text-zinc-300 shadow-2xs hover:border-white/20 transition-colors"
                          title={Array.isArray(step.sources) ? step.sources.join(', ') : (step.topic || step.query || step.label)}
                        >
                          {isSearch && <Globe className="w-2.5 h-2.5 text-amber-400" />}
                          {isWiki && <BookOpen className="w-2.5 h-2.5 text-amber-400" />}
                          {isRag && <ShieldCheck className="w-2.5 h-2.5 text-emerald-400" />}
                          {isGithub && <Code className="w-2.5 h-2.5 text-yellow-400" />}
                          {isScraper && <ExternalLink className="w-2.5 h-2.5 text-orange-400" />}
                          <span>{step.label || (isSearch ? 'Google Search & Live Web' : isWiki ? 'Wikipedia Verified' : isRag ? 'Verified Ground Truth' : isGithub ? 'GitHub Live Repo' : 'Web Reader')}</span>
                          {step.sourcesCount ? <span className="text-zinc-500 text-[9px] font-mono">({step.sourcesCount})</span> : null}
                        </span>
                      );
                    })}
                  </div>
                )}
                
                <div className="w-fit max-w-full stitch-ai-bubble rounded-2xl rounded-tl-sm px-4 py-3 sm:px-5 sm:py-3.5 text-slate-100 font-sans">
                  <div className="markdown-body font-sans max-w-none leading-relaxed">
                    <MessageMarkdown content={msg.content} />
                    {msg.isTyping && (
                      <span className="inline-block w-2 h-4 bg-orange-400 animate-pulse ml-1 align-middle" />
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )), [messages, effort, fallbackTime])}
        {isLoading && (
          <div className="flex flex-col items-start w-full my-2 animate-in fade-in duration-200">
             <div className="flex items-center gap-2.5 w-full">
                <div className={cn(
                  "w-5 h-5 rounded-full flex items-center justify-center border shrink-0 transition-all duration-300",
                  loadingStatus?.color === 'amber' && "bg-amber-500/20 border-amber-500/30 text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.2)]",
                  loadingStatus?.color === 'violet' && "bg-yellow-500/20 border-yellow-500/30 text-yellow-400 shadow-[0_0_10px_rgba(245,158,11,0.2)]",
                  loadingStatus?.color === 'emerald' && "bg-emerald-500/20 border-emerald-500/30 text-emerald-400 shadow-[0_0_10px_rgba(144,169,85,0.2)]",
                  loadingStatus?.color === 'indigo' && "bg-amber-500/20 border-amber-500/30 text-amber-400 shadow-[0_0_10px_rgba(217,119,87,0.2)]",
                  loadingStatus?.color === 'sky' && "bg-amber-500/20 border-amber-500/30 text-amber-400 shadow-[0_0_10px_rgba(217,119,87,0.2)]",
                  (!loadingStatus || loadingStatus?.color === 'cyan') && "bg-[#d97757]/20 border-[#d97757]/40 text-[#e6957a]"
                )}>
                  {loadingStatus?.icon === 'loader' ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : loadingStatus?.icon === 'globe' ? (
                    <Globe className="w-3 h-3 animate-pulse" />
                  ) : loadingStatus?.icon === 'database' ? (
                    <Database className="w-3 h-3 animate-pulse" />
                  ) : loadingStatus?.icon === 'radio' ? (
                    <Radio className="w-3 h-3 animate-pulse" />
                  ) : loadingStatus?.icon === 'code' ? (
                    <Code className="w-3 h-3 animate-pulse" />
                  ) : loadingStatus?.icon === 'sparkles' ? (
                    <Sparkles className="w-3 h-3 animate-pulse" />
                  ) : loadingStatus?.icon === 'clock' ? (
                    <Clock className="w-3 h-3 animate-pulse" />
                  ) : loadingStatus?.icon === 'cpu' ? (
                    <Cpu className="w-3 h-3 animate-pulse" />
                  ) : (
                    <Search className="w-3 h-3 animate-pulse" />
                  )}
                </div>
                <div className={cn(
                  "flex items-center gap-2 text-xs font-semibold transition-colors duration-300 min-w-0 flex-1",
                  loadingStatus?.color === 'amber' && "text-amber-300",
                  loadingStatus?.color === 'violet' && "text-yellow-300",
                  loadingStatus?.color === 'emerald' && "text-emerald-300",
                  loadingStatus?.color === 'indigo' && "text-amber-300",
                  loadingStatus?.color === 'sky' && "text-amber-300",
                  (!loadingStatus || loadingStatus?.color === 'cyan') && "text-orange-300"
                )}>
                  <span className={cn(
                    "px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wider font-mono border transition-all duration-300 shrink-0",
                    loadingStatus?.color === 'amber' && "bg-amber-500/15 border-amber-500/30",
                    loadingStatus?.color === 'violet' && "bg-yellow-500/15 border-yellow-500/30",
                    loadingStatus?.color === 'emerald' && "bg-emerald-500/15 border-emerald-500/30",
                    loadingStatus?.color === 'indigo' && "bg-amber-500/15 border-amber-500/30",
                    loadingStatus?.color === 'sky' && "bg-amber-500/15 border-amber-500/30",
                    (!loadingStatus || loadingStatus?.color === 'cyan') && "bg-orange-500/15 border-orange-500/30"
                  )}>
                    {loadingStatus?.badge || 'Processing'}
                  </span>
                  <span className="animate-pulse truncate">{loadingStatus?.text || 'Memproses permintaan di backend...'}</span>
                </div>
                <button
                  type="button"
                  onClick={cancelGeneration}
                  title="Batalkan pengiriman"
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 text-[11px] font-medium transition cursor-pointer shrink-0 ml-auto"
                >
                  <Square className="w-3 h-3 fill-red-400 animate-pulse" />
                  <span>Batal</span>
                </button>
             </div>
          </div>
        )}
      </div>

      {/* History Modal (Top-Level Portal agar fixed terhadap layar saat ini) */}
      {showHistoryModal && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Riwayat Percakapan"
          data-lenis-prevent="true"
          className="stitch-liquid-theme fixed inset-0 z-150 flex items-center justify-center glass-backdrop-in p-4"
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowHistoryModal(false);
            }
          }}
        >
          <div 
            data-lenis-prevent="true"
            className="w-full max-w-2xl stitch-terminal-window rounded-2xl overflow-hidden font-mono glass-spring-in border border-white/20"
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4 p-6">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2"><Clock className="w-5 h-5 text-orange-400" /> Riwayat Percakapan</h3>
              <div className="flex items-center gap-2">
                {historyList.length > 0 && (
                  <TerminalHoldButton
                    onConfirm={handleClearAllHistory}
                    holdHint={language === 'en' ? 'Hold 0.6s' : 'Tahan 0.6s'}
                    title={language === 'en' ? 'Hold to clear all history' : 'Tahan untuk hapus semua riwayat'}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 text-xs transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Semua</span>
                  </TerminalHoldButton>
                )}
                <button type="button" onClick={() => setShowHistoryModal(false)} aria-label="Tutup Riwayat Percakapan" className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition cursor-pointer">
                  <X className="w-4 h-4 text-zinc-400 hover:text-white" />
                </button>
              </div>
            </div>
            <div 
              data-lenis-prevent="true"
              className="flex-1 overflow-y-auto overscroll-contain max-h-[60vh] no-scrollbar space-y-3 p-6 pt-0"
              onWheel={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
            >
               {/* Sesi Aktif */}
               <button
                 type="button"
                 onClick={() => setShowHistoryModal(false)}
                 className="w-full text-left p-4 bg-[#1b1815] border border-[#d97757]/45 hover:border-[#d97757] rounded-xl cursor-pointer transition group relative"
               >
                 <div className="flex items-center justify-between gap-2 mb-1.5">
                   <div className="flex items-center gap-2 min-w-0">
                     <span className="px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase rounded bg-[#d97757]/20 text-[#e6957a] border border-[#d97757]/40 shrink-0">
                       {language === 'en' ? 'Active Session' : 'Sesi Aktif'}
                     </span>
                     <h4 className="text-white font-semibold text-sm sm:text-base truncate group-hover:text-[#e6957a] transition-colors">
                       {getSessionTitle(messages)}
                     </h4>
                   </div>
                   <span className="text-[11px] font-mono font-medium text-[#c2bbb0] bg-white/8 px-2 py-0.5 rounded border border-white/12 shrink-0">
                     {language === 'en' ? 'Now' : 'Sekarang'}
                   </span>
                 </div>
                 <p className="text-[#c2bbb0] text-xs sm:text-[13px] leading-relaxed line-clamp-2">
                   {getSessionSnippet(messages)}
                 </p>
               </button>

               {/* Daftar Sesi Terdahulu Berbasis Pertanyaan / Rangkuman Chat */}
               {historyList.map((hist) => (
                 <div 
                   key={hist.id} 
                   className="p-3 bg-[#171512] border border-white/10 hover:border-[#d97757]/45 rounded-xl transition group flex items-center justify-between gap-2"
                 >
                   <button
                     type="button"
                     onClick={() => {
                       abortInFlight();
                       setMessages(hist.messages);
                       setShowHistoryModal(false);
                     }}
                     className="flex-1 min-w-0 text-left p-1 cursor-pointer"
                   >
                     <div className="flex items-center justify-between gap-2 mb-1.5">
                       <h4 className="text-white font-semibold text-sm sm:text-base truncate group-hover:text-[#e6957a] transition-colors">
                         {getSessionTitle(hist.messages)}
                       </h4>
                       <span className="text-[11px] font-mono font-medium text-[#c2bbb0] bg-white/8 px-2 py-0.5 rounded border border-white/12 shrink-0">
                         {new Date(hist.id).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                       </span>
                     </div>
                     <p className="text-[#c2bbb0] text-xs sm:text-[13px] leading-relaxed line-clamp-2">
                       {getSessionSnippet(hist.messages)}
                     </p>
                   </button>
                   <button
                     type="button"
                     onClick={(e) => handleDeleteHistoryItem(hist.id, e)}
                     aria-label={language === 'en' ? 'Delete session' : 'Hapus sesi ini'}
                     title={language === 'en' ? 'Delete session' : 'Hapus sesi ini'}
                     className="p-2.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 hover:text-rose-100 border border-rose-500/30 transition cursor-pointer shrink-0"
                   >
                     <Trash2 className="w-4 h-4" />
                   </button>
                 </div>
               ))}

               {historyList.length === 0 && (
                 <div className="t-empty-enter flex flex-col items-center justify-center gap-2 text-center py-10 mt-6 border border-dashed border-white/10 rounded-xl bg-white/2">
                    <History className="w-7 h-7 text-[#9e978c]" aria-hidden="true" />
                    <p className="text-sm text-zinc-300 font-medium">
                      {language === 'en' ? 'No saved conversation sessions yet.' : 'Belum ada riwayat sesi terdahulu tersimpan.'}
                    </p>
                 </div>
               )}
            </div>
        </div>
      </div>,
      document.body
    )}

      {/* Checkpoint & Restore Modal (Top-Level Portal agar fixed terhadap layar saat ini) */}
      {showCheckpointModal && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Checkpoint & Restore State"
          data-lenis-prevent="true"
          className="stitch-liquid-theme fixed inset-0 z-150 flex items-center justify-center glass-backdrop-in p-4"
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowCheckpointModal(false);
            }
          }}
        >
          <div 
            data-lenis-prevent="true"
            className="w-full max-w-2xl stitch-terminal-window rounded-2xl overflow-hidden font-mono glass-spring-in border border-amber-500/30"
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4 p-6">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-amber-400" /> Checkpoint & Restore State
              </h3>
              <div className="flex items-center gap-2">
                {checkpoints.length > 0 && (
                  <TerminalHoldButton
                    onConfirm={() => {
                      setCheckpoints([]);
                      localStorage.removeItem('terminal_checkpoints');
                    }}
                    holdHint={language === 'en' ? 'Hold 0.6s' : 'Tahan 0.6s'}
                    title={language === 'en' ? 'Hold to clear all checkpoints' : 'Tahan untuk hapus semua checkpoint'}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 text-xs transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Semua</span>
                  </TerminalHoldButton>
                )}
                <button type="button" onClick={() => setShowCheckpointModal(false)} aria-label="Tutup Checkpoint" className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition cursor-pointer">
                  <X className="w-4 h-4 text-zinc-400 hover:text-white" />
                </button>
              </div>
            </div>
            <div 
              data-lenis-prevent="true"
              className="flex-1 overflow-y-auto overscroll-contain max-h-[60vh] no-scrollbar space-y-3 p-6 pt-0"
              onWheel={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
            >
              <p className="text-xs text-zinc-300 leading-relaxed mb-3">
                Setiap interaksi obrolan dicatat sebagai checkpoint aman. Anda dapat memulihkan (restore) obrolan ke titik mana pun di bawah ini jika ingin mengulang pertanyaan atau membuang respons yang keliru.
              </p>
              {checkpoints.map((cp) => (
                <div 
                  key={cp.id} 
                  className="p-4 bg-white/5 backdrop-blur-md border border-amber-500/20 hover:border-amber-400/50 rounded-xl transition group flex items-center justify-between shadow-sm"
                >
                  <div className="flex-1 min-w-0 pr-3">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-2 py-0.5 text-[9px] font-bold tracking-wide uppercase rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                          {cp.messageCount} Pesan
                        </span>
                        <h4 className="text-white font-semibold text-sm truncate group-hover:text-amber-300 transition-colors">
                          {cp.label}
                        </h4>
                      </div>
                      <span className="text-[11px] font-mono font-medium text-zinc-400 bg-white/10 px-2 py-0.5 rounded shrink-0">
                        {cp.time}
                      </span>
                    </div>
                    <p className="text-zinc-400 text-xs truncate">
                      Snapshot sesi tersimpan ({cp.messageCount} interaksi)
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => restoreCheckpoint(cp)}
                      className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 hover:text-white border border-amber-500/40 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-sm"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restore</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCheckpoints(prev => {
                          const updated = prev.filter(c => c.id !== cp.id);
                          try { localStorage.setItem('terminal_checkpoints', JSON.stringify(updated)); } catch {}
                          return updated;
                        });
                      }}
                      aria-label="Hapus checkpoint ini"
                      title="Hapus checkpoint ini"
                      className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/25 text-red-300 border border-red-500/20 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {checkpoints.length === 0 && (
                <div className="t-empty-enter flex flex-col items-center justify-center gap-2 text-center py-10 border border-dashed border-white/10 rounded-xl bg-white/2">
                  <RotateCcw className="w-7 h-7 text-[#9e978c]" aria-hidden="true" />
                  <p className="text-sm text-zinc-300 font-medium">
                    {language === 'en' ? 'No conversation checkpoints saved yet.' : 'Belum ada checkpoint percakapan tersimpan.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Fullscreen Image Preview Modal (Top-Level Portal agar fixed terhadap layar saat ini) */}
      {selectedImagePreview && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Preview Gambar Lampiran"
          data-lenis-prevent="true"
          className="stitch-liquid-theme fixed inset-0 z-200 flex items-center justify-center glass-backdrop-in p-4"
          onClick={() => setSelectedImagePreview(null)}
        >
          <div className="relative max-w-4xl max-h-[85vh] p-3 liquid-glass-strong rounded-2xl overflow-hidden shadow-2xl flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <button 
              type="button"
              onClick={() => setSelectedImagePreview(null)}
              className="absolute top-3 right-3 p-2 rounded-full stitch-btn-glass text-white transition cursor-pointer z-10"
              aria-label="Tutup Preview Gambar"
              title="Tutup Preview"
            >
              <X className="w-4 h-4" />
            </button>
            <img 
              src={selectedImagePreview} 
              alt="Preview Gambar Lampiran" 
              className="max-h-[78vh] max-w-full object-contain rounded-lg shadow-md"
            />
          </div>
        </div>,
        document.body
      )}

      {/* Terminal Input Area */}
      <div className="p-2.5 sm:p-3 px-3 sm:px-4 stitch-terminal-dock relative z-10 shrink-0">
        <form onSubmit={handleSubmit} className="flex flex-col gap-1.5">
          {/* FIX M4: attachment chips row */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {attachments.map((att, idx) => (
                <span
                  key={`${att.name}-${idx}`}
                  className="inline-flex items-center gap-1.5 max-w-47.5 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono text-zinc-300"
                >
                  <span className="truncate">{att.name}</span>
                  <button
                    type="button"
                    onClick={() => removeAttachment(idx)}
                    className="stitch-raw-btn text-zinc-400 hover:text-rose-400 transition-colors cursor-pointer"
                    aria-label={`Hapus lampiran ${att.name}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
          {attachError && (
            <p className="text-[10px] font-medium text-rose-400" role="alert">{attachError}</p>
          )}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full relative">
            <span className="hidden sm:block text-orange-400 font-semibold text-xs whitespace-nowrap pl-1 font-mono">rafly@Lab:~$</span>
            <div className="flex-1 relative flex items-center w-full rounded-2xl bg-white/[0.06] border border-white/15 focus-within:border-orange-400/60 focus-within:ring-1 focus-within:ring-orange-400/40 transition-all pl-2 pr-1.5 py-1 shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.12),0_4px_16px_rgba(0,0,0,0.4)]">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="stitch-raw-btn p-1.5 text-zinc-400 hover:text-orange-300 transition-colors cursor-pointer shrink-0"
                aria-label="Lampirkan file"
                title="Lampirkan file (teks/kode/gambar)"
              >
                <Paperclip className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="text/*,image/*"
                onChange={handleFileSelect}
                className="hidden"
                aria-hidden="true"
                tabIndex={-1}
              />
              <input
                ref={textInputRef}
                type="text"
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder={
                  attachments.length > 0
                    ? language === 'en'
                      ? 'Add a message or send attachments directly...'
                      : 'Tambahkan pesan atau langsung kirim lampiran...'
                    : language === 'en'
                      ? "Type a command or ask anything... (e.g., '/projects')"
                      : "Ketik perintah atau tanya sesuatu... (misal: '/projects')"
                }
                className="flex-1 min-w-0 bg-transparent border-none text-[#ece7dd] px-2.5 py-1.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#d97757] placeholder-[#a8a094] text-xs sm:text-sm font-sans"
                disabled={isLoading}
              />
              
              {showSlashMenu && availableCommands.length > 0 && slashMenuPos && typeof document !== 'undefined' && createPortal(
                <div
                  role="listbox"
                  aria-label={language === 'en' ? 'Slash commands' : 'Perintah pintasan'}
                  data-lenis-prevent="true"
                  style={{
                    position: 'fixed',
                    left: `${slashMenuPos.left}px`,
                    bottom: `${slashMenuPos.bottom}px`,
                    width: '256px',
                    zIndex: 9999
                  }}
                  className="max-h-48 overflow-y-auto overscroll-contain no-scrollbar liquid-glass stitch-dropdown-panel border border-white/20 rounded-xl shadow-2xl py-1 font-mono"
                >
                  {availableCommands.map((cmd, idx) => (
                    <div 
                      key={cmd} 
                      role="option"
                      aria-selected={idx === slashSelectedIndex}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        sendMessage(`/${cmd}`);
                      }}
                      className={cn(
                        "px-4 py-2 cursor-pointer transition-colors font-mono text-xs",
                        idx === slashSelectedIndex ? "bg-[#d97757]/20 text-[#e6957a] font-semibold" : "text-[#ece7dd] hover:bg-white/10 hover:text-white"
                      )}
                    >
                      /{cmd}
                    </div>
                  ))}
                </div>,
                document.body
              )}
              {isLoading ? (
                <button
                  type="button"
                  onClick={cancelGeneration}
                  aria-label={language === 'en' ? 'Cancel generation' : 'Batalkan pengiriman'}
                  title={language === 'en' ? 'Cancel generation' : 'Batalkan pengiriman (Cancel)'}
                  className="w-8 h-8 rounded-full bg-rose-600 hover:bg-rose-500 text-white transition-colors cursor-pointer flex items-center justify-center shrink-0"
                >
                  <Square className="w-3.5 h-3.5 fill-white" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={(!input.trim() && attachments.length === 0) || isLoading}
                  aria-label={language === 'en' ? 'Send message' : 'Kirim pesan'}
                  title={language === 'en' ? 'Send message' : 'Kirim pesan'}
                  className="w-8 h-8 rounded-full stitch-btn-glass text-[#e6957a] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer flex items-center justify-center shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
          <p className="text-center text-[11px] text-[#9e978c] mt-1">
            {language === 'en'
              ? 'Note: Responses are generated automatically by AI models. Verify critical details independently.'
              : 'Catatan: Jawaban dihasilkan otomatis oleh AI Model. Harap verifikasi informasi penting secara mandiri.'}
          </p>
        </form>
      </div>
    </div>
    </div>
  );

  if (isTerminalPopupOpen) {
    return createPortal(terminalContent, document.body);
  }

  return terminalContent;
}

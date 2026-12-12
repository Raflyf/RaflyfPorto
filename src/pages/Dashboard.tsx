import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '../lib/router.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { telemetry } from '../lib/telemetry';
import { smoothScrollTo } from '../lib/smooth-scroll.ts';
import HoldConfirmButton from '../components/ui/HoldConfirmButton.tsx';
import {
  Lock,
  ArrowRight,
  ArrowLeft,
  Activity,
  Users,
  MousePointerClick,
  MessageSquare,
  Radar,
  Shield,
  Database,
  RefreshCw,
  Search,
  LogOut,
  ChevronDown,
  Cpu,
  KeyRound,
  Mail,
  CheckCircle2,
  Check,
  AlertCircle,
  TrendingUp,
  Download,
  Zap,
  Globe,
  Award,
  Layers,
  Sparkles,
  Smartphone,
  Monitor,
  Tablet,
  Sun,
  Moon,
  X
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import type { Plugin as ChartJsPlugin } from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import Reveal from '../components/ui/Reveal.tsx';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const SESSION_AUTH_KEY = "dash_admin_auth_session";
const CACHE_EVENTS_KEY = 'portfolio_dashboard_cached_events';
const CACHE_MEMORIES_KEY = 'portfolio_dashboard_cached_memories';

interface DashboardEvent {
  id?: string | number;
  event_type?: string;
  event_target?: string;
  event_label?: string;
  device_type?: string;
  screen_resolution?: string;
  referrer?: string;
  session_id?: string;
  created_at?: string;
}

interface DashboardMemory {
  id?: string | number;
  fact_text?: string;
  memory_text?: string;
  content?: string;
  session_id?: string;
  created_at?: string;
}

interface AiStatusTier {
  tier?: number;
  kind?: string;
  displayName?: string;
  endpoint?: string;
  primaryModel?: string;
  backupModels?: string[];
  keyCount?: number;
}

interface AiStatusMeta {
  architecture?: string;
  localAiEnabled?: boolean;
  tiers?: AiStatusTier[];
}

interface IndividualModel {
  id: string;
  name: string;
  desc: string;
  provider: string;
  tier: number;
  endpoint: string;
  badgeClass: string;
  iconColor: string;
  matcher: (s: string) => boolean;
}

interface CustomSelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: CustomSelectOption[];
  ariaLabel?: string;
}

interface DataLabelChartContext {
  font: string;
  textAlign: string;
  textBaseline: string;
  fillStyle: string | CanvasGradient | CanvasPattern;
  save?: () => void;
  restore?: () => void;
  fillText(text: string | number, x: number, y: number): void;
}

interface DataLabelChart {
  ctx: DataLabelChartContext;
  data: { datasets: Array<{ data: number[]; backgroundColor?: string[] }> };
  getDatasetMeta: (index: number) => { hidden?: boolean; data: Array<{ x: number; y: number }> };
}

interface DataLabelPlugin {
  id: string;
  afterDatasetsDraw(chart: DataLabelChart): void;
}

function storedAdminSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(SESSION_AUTH_KEY) || 'null');
    const expiry = Number(session?.expires_at) || Number(session?.timestamp) + 24 * 60 * 60 * 1000;
    return session?.auth && /^adm_[a-f0-9]{64}$/.test(session.session_token || '') && expiry > Date.now()
      ? { ...session, expires_at: expiry } : null;
  } catch { return null; }
}

// 16 Individual -> Synced 1:1 with FreeAiBot (chat-bot v0.93.0) 6-Tier Cloud + Optional Local AI VPS Matrix
const INDIVIDUAL_MODELS: IndividualModel[] = [
  // ==========================================================================
  // KATALOG MODEL AKTIF (Sinkron 1:1 dengan api/_providers.js & chat-bot)
  //   [Opsional] Local AI VPS (Ternary Bonsai 2 9B - primary/fallback)
  //   Tier 1: OpenCode Inference (https://opencode.ai/inference/v1/chat/completions)
  //   Tier 2: Cloudflare Workers AI (https://api.cloudflare.com/client/v4/accounts/{id}/ai/v1)
  //   Tier 3: Groq Cloud API (https://api.groq.com/openai/v1)
  //   Tier 4: DreamPrompting (https://dreamprompting.com/api/v1)
  //   Tier 5: OpenRouter Free Pool (https://openrouter.ai/api/v1)
  //   Tier 6: Google Gemini API (https://generativelanguage.googleapis.com/v1beta)
  // Matcher mendukung format "provider/model" (chatbot) maupun "provider:model" (legacy).
  // ==========================================================================

  // --- TIER 1: OpenCode Inference (DeepSeek V4.1 Flash + MiMo V2.6 Flash) ---
  {
    id: 'opencode/deepseek-v4.1-flash-free',
    name: 'DeepSeek V4.1 Flash (OpenCode)',
    desc: 'Tier 1 Primary - opencode.ai/inference/v1 (Text, Code & Vision)',
    provider: 'OPENCODE',
    tier: 1,
    endpoint: 'opencode.ai/inference/v1',
    badgeClass: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    matcher: (s) => s.includes('deepseek-v4.1-flash') || s.includes('deepseek-v4-flash') || (s.includes('opencode') && s.includes('deepseek'))
  },
  {
    id: 'opencode/mimo-v2.6-flash-free',
    name: 'MiMo v2.6 Flash (OpenCode)',
    desc: 'Tier 1 Backup - opencode.ai/inference/v1 (Fast Multimodal)',
    provider: 'OPENCODE',
    tier: 1,
    endpoint: 'opencode.ai/inference/v1',
    badgeClass: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    matcher: (s) => s.includes('mimo-v2.6') || s.includes('mimo-v2.5') || (s.includes('opencode') && s.includes('mimo')) || s.includes('muse-spark')
  },

  // --- TIER 2: Cloudflare Workers AI (Global Edge + Native Vision) ---
  {
    id: 'cloudflare/@cf/qwen/qwen3.8-27b',
    name: 'Qwen 3.8 27B (Cloudflare Edge)',
    desc: 'Tier 2 Primary - Workers AI Edge 10K Neuron/hari (Text & Vision)',
    provider: 'CLOUDFLARE',
    tier: 2,
    endpoint: 'api.cloudflare.com/.../ai/v1',
    badgeClass: 'bg-orange-100 dark:bg-orange-500/20 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-500/30',
    iconColor: 'text-orange-600 dark:text-orange-400',
    matcher: (s) => s.includes('@cf/qwen/qwen3.8') || s.includes('@cf/qwen') || (s.includes('cloudflare') && s.includes('qwen'))
  },
  {
    id: 'cloudflare/@cf/google/gemma-4-26b-a4b-it',
    name: 'Gemma 4 26B (Cloudflare Edge)',
    desc: 'Tier 2 Backup - Workers AI Gemma 4 26B MoE Serverless',
    provider: 'CLOUDFLARE',
    tier: 2,
    endpoint: 'api.cloudflare.com/.../ai/v1',
    badgeClass: 'bg-orange-100 dark:bg-orange-500/20 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-500/30',
    iconColor: 'text-orange-600 dark:text-orange-400',
    matcher: (s) => s.includes('@cf/google/gemma-4') || (s.includes('cloudflare') && (s.includes('gemma') || s.includes('nemotron')))
  },
  {
    id: 'cloudflare/@cf/meta/llama-3.2-11b-vision-instruct',
    name: 'Llama 3.2 11B Vision (Cloudflare)',
    desc: 'Tier 2 Vision - Workers AI /ai/run Native Multimodal OCR',
    provider: 'CLOUDFLARE',
    tier: 2,
    endpoint: 'api.cloudflare.com/.../ai/run',
    badgeClass: 'bg-orange-100 dark:bg-orange-500/20 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-500/30',
    iconColor: 'text-orange-600 dark:text-orange-400',
    matcher: (s) => s.includes('llama-3.2-11b-vision')
  },
  {
    id: 'cloudflare/@cf/meta/llama-4-scout-17b-16e-instruct',
    name: 'Llama 4 Scout 17B (Cloudflare)',
    desc: 'Tier 2 Vision - Workers AI Llama 4 Scout Multimodal Backup',
    provider: 'CLOUDFLARE',
    tier: 2,
    endpoint: 'api.cloudflare.com/.../ai/v1',
    badgeClass: 'bg-orange-100 dark:bg-orange-500/20 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-500/30',
    iconColor: 'text-orange-600 dark:text-orange-400',
    matcher: (s) => s.includes('llama-4-scout') || s.includes('scout')
  },

  // --- TIER 3: Groq Cloud API (LPU Ultra-Fast Inference) ---
  {
    id: 'groq/qwen/qwen3.8-27b',
    name: 'Qwen 3.8 27B (Groq LPU)',
    desc: 'Tier 3 Primary - api.groq.com/openai/v1 (Text & Vision, 1K RPD)',
    provider: 'GROQ',
    tier: 3,
    endpoint: 'api.groq.com/openai/v1',
    badgeClass: 'bg-orange-100 dark:bg-orange-500/20 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-500/30',
    iconColor: 'text-orange-600 dark:text-orange-400',
    matcher: (s) => (s.includes('groq/qwen/qwen3.8') || (s.includes('groq') && s.includes('qwen3.8') && !s.includes('dreamprompting'))) || (s.includes('groq:') && s.includes('qwen'))
  },
  {
    id: 'groq/openai/gpt-oss-120b',
    name: 'GPT-OSS 120B (Groq LPU)',
    desc: 'Tier 3 Backup - Open-weight 120B Reasoning LPU Acceleration',
    provider: 'GROQ',
    tier: 3,
    endpoint: 'api.groq.com/openai/v1',
    badgeClass: 'bg-orange-100 dark:bg-orange-500/20 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-500/30',
    iconColor: 'text-orange-600 dark:text-orange-400',
    matcher: (s) => s.includes('gpt-oss-120b') || s.includes('gpt-oss')
  },

  // --- TIER 4: DreamPrompting (Account-Scoped 100 RPM Gateway) ---
  {
    id: 'dreamprompting/groq/qwen/qwen3.8-27b',
    name: 'Qwen 3.8 27B (DreamPrompting)',
    desc: 'Tier 4 Primary - dreamprompting.com/api/v1 (500K Token/hari)',
    provider: 'DREAMPROMPTING',
    tier: 4,
    endpoint: 'dreamprompting.com/api/v1',
    badgeClass: 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/30',
    iconColor: 'text-amber-600 dark:text-amber-400',
    matcher: (s) => s.includes('dreamprompting') || s.includes('qwen3.6-27b')
  },

  // --- TIER 5: OpenRouter Free Pool ---
  {
    id: 'openrouter/nvidia/nemotron-3.5-super-vl:free',
    name: 'Nemotron 3.5 Super VL (OpenRouter)',
    desc: 'Tier 5 Primary - openrouter.ai/api/v1 (:free Multimodal VL)',
    provider: 'OPENROUTER',
    tier: 5,
    endpoint: 'openrouter.ai/api/v1',
    badgeClass: 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-800 dark:text-yellow-300 border-yellow-300 dark:border-yellow-500/30',
    iconColor: 'text-yellow-600 dark:text-yellow-400',
    matcher: (s) => s.includes('nemotron-3.5-super-vl') || s.includes('nemotron-3-nano') || s.includes('nemotron-3.5-lightning') || s.includes('nemotron-3-super')
  },
  {
    id: 'openrouter/nvidia/nemotron-3-ultra-550b-a55b:free',
    name: 'Nemotron 3 Ultra 550B (OpenRouter)',
    desc: 'Tier 5 Backup - Frontier MoE 550B (:free Pool, 50 RPD/key)',
    provider: 'OPENROUTER',
    tier: 5,
    endpoint: 'openrouter.ai/api/v1',
    badgeClass: 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-800 dark:text-yellow-300 border-yellow-300 dark:border-yellow-500/30',
    iconColor: 'text-yellow-600 dark:text-yellow-400',
    matcher: (s) => s.includes('nemotron-3-ultra') || s.includes('ultra-550b') || (s.includes('openrouter') && !s.includes('super-vl'))
  },

  // --- TIER 6: Google Gemini API (1M Context Multimodal) ---
  {
    id: 'gemini/gemini-2.5-flash',
    name: 'Gemini 2.5 Flash (Google)',
    desc: 'Tier 6 Primary - generativelanguage.googleapis.com (1M Context & Vision)',
    provider: 'GEMINI',
    tier: 6,
    endpoint: 'generativelanguage.googleapis.com/v1beta',
    badgeClass: 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/30',
    iconColor: 'text-amber-600 dark:text-amber-400',
    matcher: (s) => s.includes('gemini-2.5-flash') || s.includes('gemini-3.8-flash') || (s.includes('gemini') && !s.includes('lite'))
  },
  {
    id: 'gemini/gemini-flash-lite-latest',
    name: 'Gemini Flash Lite (Google)',
    desc: 'Tier 6 Backup - Low-latency Google Gemini Multimodal (1.5K RPD)',
    provider: 'GEMINI',
    tier: 6,
    endpoint: 'generativelanguage.googleapis.com/v1beta',
    badgeClass: 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/30',
    iconColor: 'text-amber-600 dark:text-amber-400',
    matcher: (s) => s.includes('gemini-flash-lite') || s.includes('flash-lite')
  },

  // --- OPTIONAL SELF-HOSTED LOCAL AI VPS (Primary or Last Fallback) ---
  {
    id: 'localai/ternary-bonsai-2-9b',
    name: 'Ternary Bonsai 2 9B (Local AI VPS)',
    desc: 'Optional Local VPS - Fail-closed Self-Hosted Endpoint (Text & Vision)',
    provider: 'LOCAL AI VPS',
    tier: 0,
    endpoint: 'LOCAL_AI_URL/chat/completions',
    badgeClass: 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/30',
    iconColor: 'text-amber-600 dark:text-amber-400',
    matcher: (s) => s.includes('localai') || s.includes('ternary-bonsai') || s.includes('bonsai')
  }
];

const CustomSelect = ({ value, onChange, options, ariaLabel }: CustomSelectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const computePosition = () => {
    if (!buttonRef.current) return null;
    const rect = buttonRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const menuWidth = vw < 640 ? Math.min(220, vw - 24) : 224;
    const estHeight = Math.min(288, options.length * 40 + 12);
    const left = Math.max(8, Math.min(rect.right - menuWidth, vw - menuWidth - 8));
    const openAbove = rect.bottom + estHeight + 12 > vh && rect.top > estHeight;
    const top = openAbove ? Math.max(8, rect.top - estHeight - 6) : rect.bottom + 6;
    return { top, left, width: menuWidth };
  };

  useEffect(() => {
    if (!isOpen) return;

    const updatePosition = () => {
      const next = computePosition();
      if (next) setMenuPos(next);
    };

    updatePosition();
    window.addEventListener("scroll", updatePosition, { capture: true, passive: true });
    window.addEventListener("resize", updatePosition, { passive: true });

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current && !containerRef.current.contains(event.target as Node) &&
        (!menuRef.current || !menuRef.current.contains(event.target as Node))
      ) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsOpen(false);
        buttonRef.current?.focus();
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        const curIdx = Math.max(0, options.findIndex(opt => opt.value === value));
        const nextIdx =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? options.length - 1
              : event.key === 'ArrowDown'
                ? (curIdx + 1) % options.length
                : (curIdx - 1 + options.length) % options.length;
        onChange(options[nextIdx].value);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("scroll", updatePosition, { capture: true });
      window.removeEventListener("resize", updatePosition);
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, options, value, onChange]);

  const selectedOption = options.find(opt => opt.value === value) || options[0];

  return (
    <div ref={containerRef} className={`relative inline-block w-full sm:w-auto text-left ${isOpen ? 'z-100' : 'z-10'}`}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          if (isOpen) {
            setIsOpen(false);
          } else {
            const next = computePosition();
            if (next) setMenuPos(next);
            setIsOpen(true);
          }
        }}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel ? `${ariaLabel}: ${selectedOption?.label || ''}` : selectedOption?.label}
        className={`flex items-center justify-between w-full sm:w-48 px-3.5 py-2 liquid-glass-inset rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer border border-white/12 ${
          isOpen 
            ? 'border-[#d97757] text-[#e6957a]' 
            : 'hover:border-[#d97757]/55 text-[#ece7dd]'
        }`}
      >
        <span className="truncate">{selectedOption?.label}</span>
        <ChevronDown className={`w-3.5 h-3.5 ml-1 transition-transform duration-200 shrink-0 ${isOpen ? "rotate-180 text-[#d97757]" : "rotate-0 text-[#9e978c]"}`} />
      </button>

      {isOpen && menuPos && typeof document !== 'undefined' && createPortal(
        <div
          ref={menuRef}
          role="listbox"
          aria-label={ariaLabel}
          data-dash-flat-listbox="true"
          data-lenis-prevent="true"
          style={{
            position: 'fixed',
            top: `${menuPos.top}px`,
            left: `${menuPos.left}px`,
            width: `${menuPos.width}px`,
            zIndex: 9999
          }}
          className="rounded-xl border border-white/15 shadow-2xl overflow-hidden"
        >
          <div 
            data-lenis-prevent="true" 
            className="max-h-72 overflow-y-auto overscroll-contain divide-y divide-white/8"
          >
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={value === option.value}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                  buttonRef.current?.focus();
                }}
                className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer"
              >
                <span className="truncate pr-2">{option.label}</span>
                {value === option.value && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            ))}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

// Plugin kustom untuk selalu menampilkan label data di atas grafik batang
const alwaysShowDataLabelPlugin: DataLabelPlugin = {
  id: 'alwaysShowDataLabel',
  afterDatasetsDraw(chart) {
    const { ctx } = chart;
    ctx.save?.();
    ctx.font = 'bold 11px "Schibsted Grotesk", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    
    chart.data.datasets.forEach((dataset, i) => {
      const meta = chart.getDatasetMeta(i);
      if (meta.hidden) return;
      meta.data.forEach((bar, index) => {
        const data = dataset.data[index];
        if (data > 0) {
          const color = dataset.backgroundColor?.[index] || '#c2bbb0';
          ctx.fillStyle = color;
          ctx.fillText(data, bar.x, Math.max(14, bar.y - 6));
        }
      });
    });
    ctx.restore?.();
  }
};

export default function Dashboard({ isStitch = true } = {}) {
  const { language, setLanguage, toggleLanguage, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();

  const [isAuthenticated, setIsAuthenticated] = useState(() => typeof window !== 'undefined' && Boolean(storedAdminSession()));
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [pinShakeKey, setPinShakeKey] = useState(0);
  const [otpShakeKey, setOtpShakeKey] = useState(0);
  const [selectedEventKeys, setSelectedEventKeys] = useState<string[]>([]);

  // Modals State
  const [isForgotPinOpen, setIsForgotPinOpen] = useState(false);
  const [isChangePinOpen, setIsChangePinOpen] = useState(false);

  // Forgot PIN / OTP State
  const [otpStep, setOtpStep] = useState(1);
  const [otpInput, setOtpInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [otpMessage, setOtpMessage] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);

  // Change PIN State
  const [currentPinChange, setCurrentPinChange] = useState('');
  const [newPinChange, setNewPinChange] = useState('');
  const [confirmPinChange, setConfirmPinChange] = useState('');
  const [changePinMessage, setChangePinMessage] = useState('');

  const [events, setEvents] = useState<DashboardEvent[]>([]);
  const [memories, setMemories] = useState<DashboardMemory[]>([]);
  const [aiStatusMeta, setAiStatusMeta] = useState<AiStatusMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiveConnected, setIsLiveConnected] = useState(true);

  // Range Filters
  const [kpiRange, setKpiRange] = useState('all');
  const [chartRange, setChartRange] = useState('7d');
  const [gridRange, setGridRange] = useState('all');
  const [aiModelsRange, setAiModelsRange] = useState('all');
  const [ragMemoriesRange, setRagMemoriesRange] = useState('all');
  const [ragSearchTerm, setRagSearchTerm] = useState('');
  const [tableRange, setTableRange] = useState('all');

  // Activity Table State
  const [selectedEventType, setSelectedEventType] = useState('all');
  const [tableSearchTerm, setTableSearchTerm] = useState('');
  const [tableCurrentPage, setTableCurrentPage] = useState(1);
  const tablePageSize = 8;

  // Memories Pagination State
  const [memoryCurrentPage, setMemoryCurrentPage] = useState(1);
  const memoryPageSize = 5;

  // Ping Toast
  const [pingStatus, setPingStatus] = useState('');

  // Smart Auto-Hide Dashboard Header & Scroll to Top on Scroll
  const [dashboardNavVisible, setDashboardNavVisible] = useState(true);
  const [showDashboardBackToTop, setShowDashboardBackToTop] = useState(false);
  const lastDashboardScrollY = useRef(0);

  useEffect(() => {
    const threshold = 10;
    let ticking = false;

    const handleDashboardScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentY = window.scrollY || document.documentElement.scrollTop || 0;
          const delta = currentY - lastDashboardScrollY.current;

          setShowDashboardBackToTop(currentY > 180);

          if (currentY < 70) {
            setDashboardNavVisible(true);
            lastDashboardScrollY.current = currentY;
          } else if (Math.abs(delta) > threshold) {
            if (delta > 0) {
              setDashboardNavVisible(false); // Scroll down -> hide
            } else {
              setDashboardNavVisible(true);  // Scroll up -> reveal
            }
            lastDashboardScrollY.current = currentY;
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleDashboardScroll, { passive: true });
    handleDashboardScroll();
    return () => window.removeEventListener('scroll', handleDashboardScroll);
  }, []);

  // 0. Telemetry: record dashboard visit
  useEffect(() => {
    telemetry.init();
  }, []);

  useEffect(() => {
    localStorage.removeItem(CACHE_EVENTS_KEY);
    localStorage.removeItem(CACHE_MEMORIES_KEY);
    if (!storedAdminSession()) clearAdminSession();
  }, []);

  // Lockout Countdown Timer
  useEffect(() => {
    if (lockoutSeconds > 0) {
      const timer = setInterval(() => {
        setLockoutSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [lockoutSeconds]);

  // 2. Fetch Telemetry Loop
  // FIX M3: all fetch triggers (interval + telemetry_update event) go through a
  // single throttled wrapper with an in-flight guard, so overlapping async
  // requests and out-of-order state overwrites are prevented.
  const isFetchingRef = useRef(false);
  // Delta-poll watermark (server_max created_at). Polls send ?since= and merge by id,
  // so the 15s realtime cadence transfers bytes instead of the full 90-day dataset.
  const watermarkRef = useRef('');
  const eventsRef = useRef<DashboardEvent[]>([]);
  const memoriesRef = useRef<DashboardMemory[]>([]);
  function mergeById<T extends { id?: string | number }>(prev: T[], next: T[]): T[] {
    if (!Array.isArray(next) || next.length === 0) return prev;
    const seen = new Set<string | number>();
    for (const e of prev) { if (e && e.id) seen.add(e.id); }
    const merged = prev.slice();
    for (let i = next.length - 1; i >= 0; i--) {
      const item = next[i];
      if (item && item.id) {
        if (!seen.has(item.id)) { seen.add(item.id); merged.unshift(item); }
      } else {
        merged.unshift(item);
      }
    }
    return merged;
  }
  // FIX M3: pending timers + in-flight fetch are tracked in refs so they can be
  // cleaned up on unmount (no leaked setTimeout / dangling fetch callbacks).
  const timeoutsRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const abortControllerRef = useRef<AbortController | null>(null);
  const authGenerationRef = useRef(0);
  const mountedRef = useRef(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isChangingPin, setIsChangingPin] = useState(false);

  const closeChangePinModal = () => {
    setIsChangePinOpen(false);
    setCurrentPinChange('');
    setNewPinChange('');
    setConfirmPinChange('');
    setChangePinMessage('');
  };

  useEffect(() => {
    if (!isChangePinOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeChangePinModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isChangePinOpen]);

  const clearAdminSession = () => {
    authGenerationRef.current += 1;
    sessionStorage.removeItem(SESSION_AUTH_KEY);
    localStorage.removeItem(CACHE_EVENTS_KEY);
    localStorage.removeItem(CACHE_MEMORIES_KEY);
    timeoutsRef.current.forEach(timer => clearTimeout(timer));
    timeoutsRef.current = [];
    abortControllerRef.current?.abort();
    watermarkRef.current = '';
    eventsRef.current = [];
    memoriesRef.current = [];
    isFetchingRef.current = false;
    setEvents([]);
    setMemories([]);
    setIsAuthenticated(false);
    setIsLiveConnected(false);
    setIsLoading(false);
    setPinInput('');
    setCurrentPinChange('');
    setNewPinChange('');
    setConfirmPinChange('');
    setOtpInput('');
    setNewPinInput('');
    setIsChangePinOpen(false);
    setIsForgotPinOpen(false);
    setOtpStep(1);
    setOtpMessage('');
    setChangePinMessage('');
  };

  const handleLogout = async () => {
    const session = storedAdminSession();
    clearAdminSession();
    if (!session) return;
    try {
      const res = await fetch('/api/admin-otp', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Admin-Token': session.session_token },
        body: JSON.stringify({ action: 'logout' }),
      });
      if (!res.ok && res.status !== 401) throw new Error('Sesi server belum berhasil diakhiri.');
    } catch {
      setAuthError('Logout lokal selesai, tetapi sesi server belum terhapus. Coba lagi saat koneksi pulih.');
    }
  };

  const fetchTelemetryData = useMemo(() => {
    const run = async (): Promise<boolean> => {
      const session = storedAdminSession();
      if (!session) { clearAdminSession(); return false; }
      if (isFetchingRef.current) return false;
      const generation = authGenerationRef.current;
      isFetchingRef.current = true;
      setIsLoading(true);
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      try {
        const since = watermarkRef.current ? `?since=${encodeURIComponent(watermarkRef.current)}` : '';
        const res = await fetch(`/api/dashboard-data${since}`, {
          method: 'GET', headers: { Accept: 'application/json', 'X-Admin-Token': session.session_token },
          signal: controller.signal,
        });
        if (!mountedRef.current || generation !== authGenerationRef.current) return false;
        if (res.status === 401 || res.status === 403) {
          clearAdminSession();
          setAuthError('Sesi admin tidak valid atau telah kedaluwarsa. Silakan login ulang.');
          return false;
        }
        if (!res.ok) throw new Error('Data dashboard tidak dapat diverifikasi.');
        const payload = await res.json();
        if (!mountedRef.current || generation !== authGenerationRef.current) return false;
        if (!payload?.success || !Array.isArray(payload.events) || !Array.isArray(payload.memories)) throw new Error('Data dashboard tidak valid.');
        const nextEvents = payload.incremental ? mergeById(eventsRef.current, payload.events) : payload.events;
        const nextMemories = payload.incremental ? mergeById(memoriesRef.current, payload.memories) : payload.memories;
        eventsRef.current = nextEvents;
        memoriesRef.current = nextMemories;
        watermarkRef.current = payload.server_max || watermarkRef.current;
        setEvents(nextEvents);
        setMemories(nextMemories);
        if (payload.ai_status && typeof setAiStatusMeta === 'function') {
          setAiStatusMeta(payload.ai_status);
        }
        setIsLiveConnected(true);
        return true;
      } catch (error) {
        if (mountedRef.current && generation === authGenerationRef.current && (error as { name?: unknown })?.name !== 'AbortError') {
          setIsLiveConnected(false);
        }
        return false;
      } finally {
        if (mountedRef.current && generation === authGenerationRef.current) {
          setIsLoading(false);
          isFetchingRef.current = false;
        }
      }
    };
    return run;
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchTelemetryData();
      // Realtime cadence set to 30s to conserve Supabase Egress bandwidth quota.
      // Hidden tabs skip polling and refetch immediately when visible again.
      const interval = setInterval(() => {
        if (document.hidden) return;
        fetchTelemetryData();
      }, 30000);
      window.addEventListener('telemetry_update', fetchTelemetryData);
      const onVisible = () => { if (!document.hidden) fetchTelemetryData(); };
      document.addEventListener('visibilitychange', onVisible);

      return () => {
        clearInterval(interval);
        window.removeEventListener('telemetry_update', fetchTelemetryData);
        document.removeEventListener('visibilitychange', onVisible);
      };
    }
  }, [isAuthenticated, fetchTelemetryData]);

  // FIX M3: on unmount, clear all pending timers and abort the in-flight fetch.
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      authGenerationRef.current += 1;
      isFetchingRef.current = false;
      timeoutsRef.current.forEach((t) => clearTimeout(t));
      timeoutsRef.current = [];
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  // Helper Filter by Range
  const filterByRange = <T extends { created_at?: string }>(items: T[], range: string): T[] => {
    if (!Array.isArray(items)) return [];
    if (range === 'all') return items;
    const now = Date.now();
    let cutoff = 0;
    if (range === 'today') {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      cutoff = startOfDay.getTime();
    } else if (range === '7d') {
      cutoff = now - 7 * 86400000;
    } else if (range === '14d') {
      cutoff = now - 14 * 86400000;
    } else if (range === '30d') {
      cutoff = now - 30 * 86400000;
    }
    return items.filter((item) => {
      const ts = new Date(item.created_at || 0).getTime();
      return ts >= cutoff;
    });
  };

  // 3. Login Authentication Handler
  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (lockoutSeconds > 0 || (typeof isLoggingIn === 'boolean' && isLoggingIn)) return;
    if (!/^\d{4,8}$/.test(pinInput)) {
      setAuthError('PIN harus 4-8 digit angka.');
      if (typeof setPinShakeKey === 'function') setPinShakeKey((k) => k + 1);
      return;
    }
    const generation = authGenerationRef.current;
    if (typeof setIsLoggingIn === 'function') setIsLoggingIn(true);
    if (typeof setAuthNotice === 'function') setAuthNotice('');
    try {
      const res = await fetch('/api/admin-otp', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify_pin', pin: pinInput }),
      });
      const data = await res.json().catch(() => null);
      if (!mountedRef.current || generation !== authGenerationRef.current) return;
      if (!res.ok || data?.verified !== true || !/^adm_[a-f0-9]{64}$/.test(data.session_token || '')
          || !Number.isSafeInteger(data.expires_at) || data.expires_at <= Date.now()) {
        if (res.status === 429) setLockoutSeconds(Math.max(1, Number(data?.retry_after_seconds) || 60));
        setAuthError(data?.message || 'Autentikasi gagal. Coba lagi.');
        if (typeof setPinShakeKey === 'function') setPinShakeKey((k) => k + 1);
        return;
      }
      sessionStorage.setItem(SESSION_AUTH_KEY, JSON.stringify({ auth: true, session_token: data.session_token, expires_at: data.expires_at }));
      authGenerationRef.current += 1;
      setIsAuthenticated(true);
      setPinInput('');
      setAuthError('');
      setLockoutSeconds(0);
    } catch {
      if (mountedRef.current) {
        setAuthError('Layanan autentikasi tidak tersedia. Coba lagi.');
        if (typeof setPinShakeKey === 'function') setPinShakeKey((k) => k + 1);
      }
    } finally {
      if (mountedRef.current && typeof setIsLoggingIn === 'function') setIsLoggingIn(false);
    }
  };

  // 4. Change PIN Handler
  const handleChangePin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isChangingPin) return;
    setChangePinMessage('');
    if (!/^\d{4,8}$/.test(newPinChange) || !/^\d{4,8}$/.test(currentPinChange)) {
      setChangePinMessage(language === 'en' ? 'PIN must be 4-8 digits.' : 'PIN harus 4-8 digit angka.');
      return;
    }
    if (newPinChange !== confirmPinChange) {
      setChangePinMessage(language === 'en' ? 'New PIN confirmation does not match.' : 'Konfirmasi PIN baru tidak cocok.');
      return;
    }
    const session = storedAdminSession();
    if (!session) { clearAdminSession(); return; }
    setIsChangingPin(true);
    try {
      const res = await fetch('/api/admin-otp', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Admin-Token': session.session_token },
        body: JSON.stringify({ action: 'update_pin', current_pin: currentPinChange, new_pin: newPinChange }),
      });
      const data = await res.json().catch(() => null);
      if (!mountedRef.current) return;
      if (!res.ok || data?.success !== true) {
        if (res.status === 401) {
          clearAdminSession();
          setAuthError(data?.message || (language === 'en' ? 'Session expired. Please log in again.' : 'Sesi kedaluwarsa. Silakan masuk kembali.'));
        } else {
          setChangePinMessage(data?.message || (language === 'en' ? 'Failed to update PIN.' : 'Gagal mengubah PIN.'));
        }
        return;
      }
      clearAdminSession();
      setAuthError('');
      setAuthNotice(language === 'en' ? 'Master PIN updated. Please sign in with your new PIN.' : 'Master PIN diperbarui. Silakan login dengan PIN baru.');
    } catch {
      if (mountedRef.current) setChangePinMessage(language === 'en' ? 'Failed to update PIN. Try again when online.' : 'Gagal mengubah PIN. Coba lagi saat koneksi pulih.');
    } finally {
      if (mountedRef.current) setIsChangingPin(false);
    }
  };

  // 5. (removed) Obsolete Supabase Config modal - data path is /api/dashboard-data.

  // 6. OTP Reset Handlers
  const handleRequestOtp = async () => {
    setOtpLoading(true);
    setOtpMessage('');
    try {
      const res = await fetch('/api/admin-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send_otp' }),
        signal: AbortSignal.timeout(15000),
      });
      const data = await res.json().catch(() => null);
      if (!mountedRef.current) return;
      if (res.ok && data?.success && (data.dispatched === true || data.pending === true)) {
        setOtpStep(2);
        setOtpMessage(data.pending
          ? (language === 'en' ? 'An OTP is already active. Use the previous code.' : 'OTP masih aktif. Gunakan kode sebelumnya.')
          : (language === 'en' ? 'OTP dispatched to registered administrator email.' : 'Permintaan OTP diterima penyedia email. Periksa inbox Anda.'));
      } else {
        setOtpMessage(data?.message || data?.error || (language === 'en' ? 'Failed to send recovery OTP.' : 'Gagal mengirim OTP pemulihan.'));
      }
    } catch {
      if (mountedRef.current) setOtpMessage(language === 'en' ? 'OTP API connection failed.' : 'Koneksi ke API OTP terganggu.');
    } finally {
      if (mountedRef.current) setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    setOtpLoading(true);
    setOtpMessage('');
    if (!/^\d{4,8}$/.test(newPinInput) || !/^\d{6}$/.test(otpInput)) {
      setOtpMessage(language === 'en' ? 'OTP must be 6 digits and new PIN 4-8 digits.' : 'OTP harus 6 digit dan PIN baru 4-8 digit angka.');
      setOtpShakeKey((k) => k + 1);
      setOtpLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/admin-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify_otp_and_reset_pin', otp_code: otpInput, new_pin: newPinInput }),
        signal: AbortSignal.timeout(15000),
      });
      const data = await res.json().catch(() => null);
      if (!mountedRef.current) return;
      if (res.ok && data?.success) {
        clearAdminSession();
        setAuthError('');
        setAuthNotice(language === 'en' ? 'Master PIN reset. Sign in with your new PIN.' : 'Master PIN berhasil direset. Silakan masuk dengan PIN baru.');
      } else {
        setOtpMessage(data?.message || data?.error || (language === 'en' ? 'Invalid or expired OTP code.' : 'Kode OTP salah atau kedaluwarsa.'));
        setOtpShakeKey((k) => k + 1);
      }
    } catch {
      if (mountedRef.current) {
        setOtpMessage(language === 'en' ? 'Failed to verify OTP.' : 'Gagal memverifikasi OTP.');
        setOtpShakeKey((k) => k + 1);
      }
    } finally {
      if (mountedRef.current) setOtpLoading(false);
    }
  };

  // 7. Ping Test Handler
  const handleSendPing = async () => {
    setPingStatus(language === 'en' ? 'Sending telemetry ping...' : 'Mengirim Ping Telemetri...');
    telemetry.logEvent('ping_test', 'Admin Dashboard', 'Observability Manual Ping Test');
    await new Promise((resolve) => {
      const timer = setTimeout(resolve, 1150);
      timeoutsRef.current.push(timer);
    });
    if (!mountedRef.current) return;
    const synced = await fetchTelemetryData();
    if (!mountedRef.current) return;
    setPingStatus(
      synced
        ? (language === 'en' ? 'Ping sent and telemetry refreshed.' : 'Ping terkirim dan telemetri diperbarui.')
        : (language === 'en' ? 'Ping logged, but live sync failed.' : 'Ping dicatat, tetapi sinkronisasi live gagal.'),
    );
    timeoutsRef.current.push(setTimeout(() => { if (mountedRef.current) setPingStatus(''); }, 4000));
  };

  // 8. Export CSV & JSON (formula-injection safe)
  const sanitizeCsvCell = (val: unknown): string => {
    const raw = String(val ?? '');
    const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return `"${safe.replace(/"/g, '""')}"`;
  };

  const exportCsvRows = (targetEvents: DashboardEvent[]) => {
    if (targetEvents.length === 0) return;
    const headers = ['id', 'created_at', 'event_type', 'event_target', 'event_label', 'device_type', 'session_id'];
    const csvRows = [headers.join(',')];
    targetEvents.forEach(e => {
      const row = [
        sanitizeCsvCell(e.id),
        sanitizeCsvCell(e.created_at),
        sanitizeCsvCell(e.event_type),
        sanitizeCsvCell(e.event_target),
        sanitizeCsvCell(e.event_label),
        sanitizeCsvCell(e.device_type),
        sanitizeCsvCell(e.session_id),
      ];
      csvRows.push(row.join(','));
    });
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rafly_portfolio_telemetry_${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExportCsv = () => exportCsvRows(events);

  const exportJsonRows = (targetEvents: DashboardEvent[]) => {
    if (targetEvents.length === 0) return;
    const blob = new Blob([JSON.stringify(targetEvents, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rafly_portfolio_telemetry_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExportJson = () => exportJsonRows(events);

  // ==========================================
  // METRICS & COMPUTATIONS
  // ==========================================

  // KPI Metrics Computed
  const kpiFilteredEvents = useMemo(() => filterByRange(events, kpiRange), [events, kpiRange]);
  const totalViews = useMemo(() => kpiFilteredEvents.filter(e => e.event_type === 'page_view').length, [kpiFilteredEvents]);
  const uniqueVisitors = useMemo(() => {
    const set = new Set(kpiFilteredEvents.map(e => e.session_id).filter(Boolean));
    return set.size;
  }, [kpiFilteredEvents]);
  const totalClicks = useMemo(() => kpiFilteredEvents.filter(e => e.event_type !== 'page_view').length, [kpiFilteredEvents]);
  const contactSubmissions = useMemo(() => kpiFilteredEvents.filter(e => e.event_type === 'contact_submit' || e.event_target?.toLowerCase().includes('contact') || e.event_target?.toLowerCase().includes('whatsapp')).length, [kpiFilteredEvents]);
  const interactivityRatio = useMemo(() => {
    if (totalViews === 0) return '0%';
    const ratio = Math.min((totalClicks / totalViews) * 100, 100);
    return `${ratio.toFixed(1)}%`;
  }, [totalViews, totalClicks]);

  // Chart 1: Traffic Velocity Line Chart
  const chartFilteredEvents = useMemo(() => filterByRange(events, chartRange), [events, chartRange]);
  const lineChartData = useMemo(() => {
    let daysCount = 7;
    if (chartRange === '14d') daysCount = 14;
    else if (chartRange === '30d') daysCount = 30;
    else if (chartRange === 'all') {
      if (events.length > 0) {
        const oldestTs = Math.min(...events.map(e => new Date(e.created_at || 0).getTime()).filter(t => !isNaN(t) && t > 0));
        const diffDays = Math.ceil((Date.now() - oldestTs) / 86400000);
        daysCount = Math.max(30, Math.min(diffDays + 1, 90));
      } else {
        daysCount = 30;
      }
    }

    const labels: string[] = [];
    const dayKeyToSlot = new Map<string, number>();
    const viewsPerDay = Array.from({ length: daysCount }, () => 0);
    const toLocalDateKey = (date: Date) =>
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const slot = (daysCount - 1) - i;
      dayKeyToSlot.set(toLocalDateKey(d), slot);
      labels.push(d.toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US', { weekday: 'short', day: 'numeric' }));
    }

    const uniqueSessionsPerDay = Array.from({ length: daysCount }, () => new Set<string>());

    chartFilteredEvents.forEach(e => {
      const eDate = new Date(e.created_at || 0);
      if (isNaN(eDate.getTime())) return;
      const slot = dayKeyToSlot.get(toLocalDateKey(eDate));
      if (slot !== undefined) {
        if (e.event_type === 'page_view') viewsPerDay[slot]++;
        if (e.session_id) uniqueSessionsPerDay[slot].add(e.session_id);
      }
    });
    
    const finalVisitors = uniqueSessionsPerDay.map(set => set.size);
    const finalViews = viewsPerDay;

    return {
      labels: labels,
      datasets: [
        {
          label: language === 'id' ? 'Total Kunjungan (Page Views)' : 'Total Visits (Page Views)',
          data: finalViews,
          borderColor: '#d97757',
          backgroundColor: 'rgba(217, 119, 87, 0.14)',
          fill: true,
          tension: 0.35,
          pointBackgroundColor: '#d97757',
          pointBorderColor: '#ea580c',
          pointRadius: 3.5,
          pointHoverRadius: 5.5
        },
        {
          label: language === 'id' ? 'Pengunjung Unik (Unique Sessions)' : 'Unique Visitors (Unique Sessions)',
          data: finalVisitors,
          borderColor: '#a3b18a',
          backgroundColor: 'rgba(163, 177, 138, 0.14)',
          fill: true,
          tension: 0.35,
          pointBackgroundColor: '#a3b18a',
          pointBorderColor: '#588157',
          pointRadius: 3.5,
          pointHoverRadius: 5.5
        }
      ]
    };
  }, [chartFilteredEvents, chartRange, events, language]);

  // Chart 2: Link Click & Action Distribution (9 Categories)
  const barChartData = useMemo(() => {
    const categories = ['WhatsApp', 'GitHub', 'Plagiarism', 'Spam-Email', 'Laser PPT', 'FotoKita', 'Portfolio', language === 'id' ? 'Sertifikat' : 'Certificate', 'Terminal'];
    const counts = [0, 0, 0, 0, 0, 0, 0, 0, 0];

    chartFilteredEvents.forEach(e => {
      const combined = `${e.event_target || ''} ${e.event_label || ''} ${e.event_type || ''}`.toLowerCase();
      if (/\b(wa|whatsapp)\b/.test(combined)) counts[0]++;
      else if (/\b(github|git)\b/.test(combined)) counts[1]++;
      else if (/\b(plagiarism|skripsi)\b/.test(combined)) counts[2]++;
      else if (/\b(spam|email)\b/.test(combined)) counts[3]++;
      else if (/\b(laser|ppt)\b/.test(combined)) counts[4]++;
      else if (/\b(fotokita|foto)\b/.test(combined)) counts[5]++;
      else if (/\b(portfolio|web)\b/.test(combined)) counts[6]++;
      else if (/\b(cert|sertifikat)\b/.test(combined)) counts[7]++;
      else if (/\b(terminal)\b/.test(combined) || combined.includes('ai_')) counts[8]++;
    });

    return {
      labels: categories,
      datasets: [
        {
          label: language === 'id' ? 'Total Klik / Aksi' : 'Total Clicks / Actions',
          data: counts,
          backgroundColor: [
            'rgba(217, 119, 87, 0.7)',
            'rgba(245, 158, 11, 0.7)',
            'rgba(144, 169, 85, 0.7)',
            'rgba(231, 111, 81, 0.7)',
            'rgba(251, 191, 36, 0.7)',
            'rgba(217, 119, 87, 0.7)',
            'rgba(224, 138, 109, 0.7)',
            'rgba(245, 158, 11, 0.75)',
            'rgba(230, 185, 128, 0.78)'
          ],
          borderRadius: 8,
          borderWidth: 1,
          borderColor: 'rgba(255, 255, 255, 0.15)'
        }
      ]
    };
  }, [chartFilteredEvents, language]);

  // Intelligence Grid Computations
  const gridFilteredEvents = useMemo(() => filterByRange(events, gridRange), [events, gridRange]);

  // 1. Device Ratio
  const deviceStats = useMemo(() => {
    let desktop = 0, mobile = 0, tablet = 0;
    gridFilteredEvents.forEach(e => {
      const dev = (e.device_type || '').toLowerCase();
      if (dev.includes('mob')) mobile++;
      else if (dev.includes('tab')) tablet++;
      else desktop++;
    });
    const total = desktop + mobile + tablet;
    // m-5: guard division-by-zero so an empty dashboard shows 0% instead of NaN%.
    const pct = (n: number) => (total > 0 ? ((n / total) * 100).toFixed(0) : '0');
    return {
      desktop,
      mobile,
      tablet,
      desktopPct: pct(desktop),
      mobilePct: pct(mobile),
      tabletPct: pct(tablet)
    };
  }, [gridFilteredEvents]);

  // FIX M4: stabilize the doughnut data object with useMemo keyed on the actual
  // values so the chart does not re-init on every unrelated render.
  const deviceDoughnutData = useMemo(() => ({
    labels: ['Desktop', 'Mobile', 'Tablet'],
    datasets: [
      {
        data: [deviceStats.desktop, deviceStats.mobile, deviceStats.tablet],
        backgroundColor: ['#d97757', '#a3b18a', '#90a955'],
        borderWidth: 0
      }
    ]
  }), [deviceStats]);

  // 2. Top Projects Ranked (Synced with latest public GitHub repos)
  const topProjects = useMemo(() => {
    const projMap = {
      'OpenPlagiarismChecker': 0,
      'Spam-Email Detection System': 0,
      'FreeAiBot (chat-bot)': 0,
      'Tata Surya 3D (1:1 Scale)': 0,
      'Ferric & LivelyDesk Suite': 0,
      'Laser PPT & FotoKitaBlur': 0,
      'Web Portfolio & AI Lab': 0
    };

    gridFilteredEvents.forEach(e => {
      const target = `${e.event_target || ''} ${e.event_label || ''}`.toLowerCase();
      if (target.includes('plagiarism') || target.includes('skripsi')) projMap['OpenPlagiarismChecker']++;
      else if (target.includes('spam') || target.includes('email-classifier')) projMap['Spam-Email Detection System']++;
      else if (target.includes('chat-bot') || target.includes('freeaibot')) projMap['FreeAiBot (chat-bot)']++;
      else if (target.includes('solar')) projMap['Tata Surya 3D (1:1 Scale)']++;
      else if (target.includes('ferric') || target.includes('wallpaper') || target.includes('transparent') || target.includes('livelydesk')) projMap['Ferric & LivelyDesk Suite']++;
      else if (target.includes('laser') || target.includes('ppt') || target.includes('fotokita')) projMap['Laser PPT & FotoKitaBlur']++;
      else if (target.includes('web-portofolio') || target.includes('raflyfporto') || target.includes('portofolio') || target.includes('portfolio') || target.includes('dashboard') || target.includes('telemetry')) projMap['Web Portfolio & AI Lab']++;
    });

    const sorted = Object.entries(projMap).map(([name, count]) => ({
      name,
      count
    })).sort((a, b) => b.count - a.count);

    const maxCount = sorted[0]?.count || 1;
    return sorted.map(item => ({
      ...item,
      pct: Math.round((item.count / maxCount) * 100)
    }));
  }, [gridFilteredEvents]);

  // 3. Top Certificates Ranked (Synced with authentic credentials in src/data.js)
  const topCertificates = useMemo(() => {
    const certMap = {
      'BNSP Analis Program (2025)': 0,
      'MikroTik MTCNA (2025)': 0,
      'Cisco PCAP Python (2024)': 0,
      'IT Bootcamp Software & Security': 0,
      'Kominfo Digital Talent & Cloud': 0
    };

    gridFilteredEvents.forEach(e => {
      const target = `${e.event_target || ''} ${e.event_label || ''}`.toLowerCase();
      if (target.includes('bnsp') || target.includes('analis')) certMap['BNSP Analis Program (2025)']++;
      else if (target.includes('mtcna') || target.includes('mikrotik')) certMap['MikroTik MTCNA (2025)']++;
      else if (target.includes('pcap') || target.includes('python') || target.includes('cisco')) certMap['Cisco PCAP Python (2024)']++;
      else if (target.includes('bootcamp') || target.includes('security')) certMap['IT Bootcamp Software & Security']++;
      else if (target.includes('kominfo') || target.includes('cloud') || target.includes('harisenin') || target.includes('tailwind')) certMap['Kominfo Digital Talent & Cloud']++;
    });

    const sorted = Object.entries(certMap).map(([name, count]) => ({
      name,
      count
    })).sort((a, b) => b.count - a.count);

    const maxCount = sorted[0]?.count || 1;
    return sorted.map(item => ({
      ...item,
      pct: Math.round((item.count / maxCount) * 100)
    }));
  }, [gridFilteredEvents]);

  // 4. Top Referrers
  const topReferrers = useMemo(() => {
    const refMap = {
      'Direct Navigation / URL': 0,
      'GitHub Repository': 0,
      'Instagram Profile': 0,
      'Google Search': 0,
      'WhatsApp Share': 0
    };

    gridFilteredEvents.forEach(e => {
      const ref = (e.referrer || '').toLowerCase();
      if (ref.includes('github')) refMap['GitHub Repository']++;
      else if (ref.includes('instagram')) refMap['Instagram Profile']++;
      else if (ref.includes('google')) refMap['Google Search']++;
      else if (ref.includes('whatsapp') || ref.includes('wa.me')) refMap['WhatsApp Share']++;
      else refMap['Direct Navigation / URL']++;
    });

    const sorted = Object.entries(refMap).map(([name, count]) => ({
      name,
      count
    })).sort((a, b) => b.count - a.count);

    const maxCount = sorted[0]?.count || 1;
    return sorted.map(item => ({
      ...item,
      pct: Math.round((item.count / maxCount) * 100)
    }));
  }, [gridFilteredEvents]);

  // AI Models Execution Matrix Computation
  const aiModelsStats = useMemo(() => {
    const aiFilteredEvents = filterByRange(events, aiModelsRange);
    let totalAIQueries = 0;
    const modelCounts: Record<string, number> = {};
    const modelLastUsed: Record<string, number> = {};

    INDIVIDUAL_MODELS.forEach(m => {
      modelCounts[m.id] = 0;
      modelLastUsed[m.id] = 0;
    });

    aiFilteredEvents.forEach(e => {
      const type = (e.event_type || '').toLowerCase();
      const target = (e.event_target || '').toLowerCase();
      const label = (e.event_label || '').toLowerCase();
      const combined = `${target} ${label} ${type}`;
      const ts = new Date(e.created_at || 0).getTime();

      // Count resolved AI executions (`ai_chat`, `ai_query_resolved`) and explicit
      // `model_select`; skip pre-flight `ai_query_sent` so one prompt is never double-counted.
      const isAIExecution =
        type === 'ai_chat' ||
        type === 'ai_query_resolved' ||
        type === 'ai_query' ||
        type === 'model_select' ||
        (type === 'terminal_cmd' && (target.startsWith('ai:') || target.startsWith('chat:') || target.startsWith('ask:') || target.startsWith('model')));

      if (isAIExecution) {
        totalAIQueries++;

        let matched = false;
        for (const m of INDIVIDUAL_MODELS) {
          if (m.matcher(combined)) {
            modelCounts[m.id]++;
            if (ts > modelLastUsed[m.id]) modelLastUsed[m.id] = ts;
            matched = true;
            break;
          }
        }
        if (!matched && target !== 'auto') {
          const fallbackId = INDIVIDUAL_MODELS[0].id;
          modelCounts[fallbackId]++;
          if (ts > modelLastUsed[fallbackId]) modelLastUsed[fallbackId] = ts;
        }
      }
    });

    const sortedModels = [...INDIVIDUAL_MODELS].map(m => ({
      ...m,
      count: modelCounts[m.id] || 0,
      lastUsedAt: modelLastUsed[m.id] || 0
    })).sort((a, b) => {
      if (b.lastUsedAt !== a.lastUsedAt) return b.lastUsedAt - a.lastUsedAt;
      return b.count - a.count;
    });

    // autoRouterCount = jumlah total seluruh eksekusi model (sinkron dengan jumlah semua card)
    const autoRouterCount = Object.values(modelCounts).reduce((sum, c) => sum + c, 0);

    return {
      totalAIQueries,
      autoRouterCount,
      models: sortedModels
    };
  }, [events, aiModelsRange]);

  // Dedicated Continuous RAG Knowledge (Murni dari tabel Supabase ai_memories: kumpulan pengetahuan, scraping, dan fakta tersimpan)
  const allDerivedMemories = useMemo(() => {
    if (!Array.isArray(memories)) return [];
    
    // Deduplikasi dan urutkan berdasarkan waktu fakta pengetahuan tersimpan di Supabase ai_memories
    const seen = new Set();
    const cleanList: DashboardMemory[] = [];
    for (const m of memories) {
      const text = (m.fact_text || m.memory_text || m.content || '').trim();
      if (!text) continue;
      const lower = text.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      cleanList.push(m);
    }
    return cleanList.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
  }, [memories]);

  const filteredMemories = useMemo(() => {
    let list = filterByRange(allDerivedMemories, ragMemoriesRange);
    if (ragSearchTerm.trim()) {
      const term = ragSearchTerm.toLowerCase();
      list = list.filter(m => (m.fact_text || m.memory_text || m.content || '').toLowerCase().includes(term));
    }
    return list;
  }, [allDerivedMemories, ragMemoriesRange, ragSearchTerm]);

  const memoryTotalPages = Math.ceil(filteredMemories.length / memoryPageSize) || 1;
  const safeMemoryPage = Math.min(memoryCurrentPage, memoryTotalPages);
  const currentMemories = useMemo(() => {
    const start = (safeMemoryPage - 1) * memoryPageSize;
    return filteredMemories.slice(start, start + memoryPageSize);
  }, [filteredMemories, safeMemoryPage, memoryPageSize]);

  // Real-Time Activity Stream Filter & Pagination
  const filteredActivityEvents = useMemo(() => {
    let list = filterByRange(events, tableRange);
    if (selectedEventType !== 'all') {
      list = list.filter(e => e.event_type === selectedEventType);
    }
    if (tableSearchTerm) {
      const q = tableSearchTerm.toLowerCase();
      list = list.filter(e => {
        const target = (e.event_target || '').toLowerCase();
        const label = (e.event_label || '').toLowerCase();
        const sid = (e.session_id || '').toLowerCase();
        return target.includes(q) || label.includes(q) || sid.includes(q);
      });
    }
    return list;
  }, [events, tableRange, selectedEventType, tableSearchTerm]);

  const activityTotalPages = Math.ceil(filteredActivityEvents.length / tablePageSize) || 1;
  const safeTablePage = Math.min(tableCurrentPage, activityTotalPages);
  const currentActivityEvents = useMemo(() => {
    const start = (safeTablePage - 1) * tablePageSize;
    return filteredActivityEvents.slice(start, start + tablePageSize);
  }, [filteredActivityEvents, safeTablePage, tablePageSize]);

  const getEventRowKey = (ev: DashboardEvent, fallbackIdx: number) =>
    String(ev.id || `${ev.created_at || ''}_${ev.event_type || ''}_${fallbackIdx}`);

  const selectedActivityEvents = useMemo(
    () =>
      filteredActivityEvents.filter((ev, idx) => selectedEventKeys.includes(getEventRowKey(ev, idx))),
    [filteredActivityEvents, selectedEventKeys],
  );

  // Memoized chart options & plugins to prevent Chart.js churn on unrelated renders
  const barChartPlugins = useMemo(() => [alwaysShowDataLabelPlugin as ChartJsPlugin<'bar'>], []);
  const doughnutOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: false as const,
    plugins: { legend: { display: false } }
  }), []);

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: false as const,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: { color: isDark ? '#c2bbb0' : '#44403a', font: { size: 11, family: 'monospace' } }
      }
    },
    scales: {
      x: { grid: { color: isDark ? 'rgba(236,231,221,0.06)' : 'rgba(22,20,18,0.08)' }, ticks: { color: isDark ? '#9e978c' : '#5e5850', font: { size: 10 } } },
      y: { beginAtZero: true, grid: { color: isDark ? 'rgba(236,231,221,0.06)' : 'rgba(22,20,18,0.08)' }, ticks: { color: isDark ? '#9e978c' : '#5e5850', font: { size: 10 } } }
    }
  }), [isDark]);

  const barChartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: false as const,
    layout: { padding: { top: 24 } },
    plugins: {
      legend: { display: false }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: isDark ? '#c2bbb0' : '#44403a', font: { size: 10 } } },
      y: { beginAtZero: true, grace: '15%', grid: { color: isDark ? 'rgba(236,231,221,0.06)' : 'rgba(22,20,18,0.08)' }, ticks: { color: isDark ? '#9e978c' : '#5e5850', font: { size: 10 } } }
    }
  }), [isDark]);

  // ==========================================
  // RENDER AUTH GATEWAY (IF NOT AUTHENTICATED)
  // ==========================================
  if (!isAuthenticated) {
    return (
      <>
        <main key="dash-auth-stage" className="route-stage-enter w-full min-h-screen relative z-10 flex items-center justify-center p-4 pt-24 bg-transparent text-zinc-900 dark:text-white font-sans">
          {/* Auth Card */}
        <div className="dash-card-enter w-full max-w-md liquid-glass-strong p-8 relative overflow-hidden group">
          
          {/* Top-Left Back to Home Button Pill */}
          <div className="absolute top-4 left-4 z-20">
            <Link
              to="/"
              className="stitch-btn-glass px-2.5 py-1 rounded-full text-[11px] font-mono font-medium text-zinc-300 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer group/back"
              title={t('dashboard.auth.backToHome')}
              aria-label={t('dashboard.auth.backToHome')}
            >
              <ArrowLeft className="w-3 h-3 text-orange-400 transition-transform group-hover/back:-translate-x-0.5" />
              <span>{language === 'id' ? 'Beranda' : 'Home'}</span>
            </Link>
          </div>

          {/* Top-Right Language & Theme Switcher Pills */}
          <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="stitch-btn-glass p-1.5 rounded-full text-[11px] font-mono text-zinc-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
              title={isDark ? t('nav.lightMode') : t('nav.darkMode')}
              aria-label={isDark ? t('nav.lightMode') : t('nav.darkMode')}
            >
              <span key={isDark ? 'sun' : 'moon'} className="t-icon-swap inline-flex items-center justify-center">
                {isDark ? <Sun className="w-3.5 h-3.5 text-[#e6957a]" /> : <Moon className="w-3.5 h-3.5 text-[#b84d2b]" />}
              </span>
            </button>
            <button
              type="button"
              onClick={toggleLanguage}
              className="stitch-btn-glass px-2.5 py-1 rounded-full text-[11px] font-mono font-bold text-zinc-300 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer"
              title={t('dashboard.header.switchLang')}
              aria-label={t('dashboard.header.switchLang')}
            >
              <Globe className="w-3 h-3 text-orange-400" />
              <span>{language === 'id' ? 'ID' : 'EN'}</span>
            </button>
          </div>

          <div className="flex justify-center mb-6 relative z-10">
            <div className="w-16 h-16 rounded-2xl bg-orange-500/10 border border-orange-400/30 flex items-center justify-center text-orange-400 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]">
              <Shield className="w-8 h-8" />
            </div>
          </div>
          
          <div className="text-center mb-8 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#d97757]/12 border border-[#d97757]/30 text-[#e6957a] text-xs font-mono mb-3">
              <Lock className="w-3 h-3" />
              <span>{t('dashboard.auth.restricted')}</span>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2 tracking-tight">{t('dashboard.auth.gatewayTitle')}</h1>
            <p className="text-xs text-zinc-400">{t('dashboard.auth.gatewayDesc')}</p>
          </div>

          {!isForgotPinOpen ? (
            <form onSubmit={handleLogin} className="space-y-5 relative z-10">
              <div>
                <input
                  key={`pin-${pinShakeKey}`}
                  type="password"
                  inputMode="numeric"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder={t('dashboard.auth.pinPlaceholder')}
                  aria-label={language === 'en' ? 'Master Security PIN' : 'Master PIN Keamanan'}
                  autoComplete="current-password"
                  maxLength={8}
                  disabled={lockoutSeconds > 0 || isLoggingIn}
                  autoFocus
                  className={`w-full liquid-glass-inset border border-white/15 rounded-xl px-4 py-3.5 text-center text-2xl tracking-[0.5em] text-white focus:border-[#d97757] transition-colors placeholder:text-[#8c857b] disabled:opacity-50 ${pinShakeKey > 0 && authError ? 't-input-shake' : ''}`}
                />
              </div>

              {authNotice && !authError && (
                <div role="status" className="text-emerald-200 text-xs text-center font-medium bg-emerald-500/10 border border-emerald-500/35 p-2.5 rounded-xl flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-300" />
                  <span>{authNotice}</span>
                </div>
              )}

              {authError && (
                <div role="alert" className="text-rose-300 text-xs text-center font-medium bg-rose-500/10 border border-rose-500/30 p-2.5 rounded-xl flex items-center justify-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              {lockoutSeconds > 0 && (
                <div className="text-amber-300 text-xs text-center font-mono">
                  {t('dashboard.auth.lockout', { sec: lockoutSeconds })}
                </div>
              )}
              
              <button 
                type="submit" 
                disabled={lockoutSeconds > 0 || isLoggingIn}
                className="w-full py-3.5 px-6 rounded-full bg-[#d97757] hover:bg-[#e6957a] border border-transparent text-[#1a0c06] font-bold text-sm flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer disabled:opacity-50"
              >
                <span>{isLoggingIn ? t('dashboard.auth.verifying') : t('dashboard.auth.openPanel')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setIsForgotPinOpen(true)}
                  className="stitch-raw-btn text-xs text-[#c2bbb0] hover:text-[#e6957a] transition-colors cursor-pointer bg-transparent border-0 p-1"
                >
                  {t('dashboard.auth.forgotPin')}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 relative z-10">
              {otpStep === 1 ? (
                <div className="space-y-4">
                  <p className="text-xs text-[#c2bbb0] leading-relaxed">
                    {t('dashboard.auth.otpDesc')} <strong className="text-[#e6957a] font-mono">r***2@gmail.com</strong>
                  </p>
                  <button
                    type="button"
                    onClick={handleRequestOtp}
                    disabled={otpLoading}
                    className="w-full py-3 px-4 rounded-full bg-[#d97757] hover:bg-[#e6957a] border border-transparent text-[#1a0c06] font-bold text-xs flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer disabled:opacity-50"
                  >
                    <Mail className="w-4 h-4" />
                    {otpLoading ? t('dashboard.auth.sendingOtp') : t('dashboard.auth.sendOtp')}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-3">
                  <input
                    key={`otp-${otpShakeKey}`}
                    type="text"
                    inputMode="numeric"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder={t('dashboard.auth.otpPlaceholder')}
                    aria-label={t('dashboard.auth.otpPlaceholder')}
                    autoComplete="one-time-code"
                    maxLength={6}
                    className={`w-full liquid-glass-inset border border-white/15 rounded-xl px-4 py-2.5 text-center font-mono text-sm text-white focus:border-[#d97757] ${otpShakeKey > 0 ? 't-input-shake' : ''}`}
                  />
                  <input
                    key={`newpin-${otpShakeKey}`}
                    type="password"
                    inputMode="numeric"
                    value={newPinInput}
                    onChange={(e) => setNewPinInput(e.target.value)}
                    placeholder={t('dashboard.auth.newPinPlaceholder')}
                    aria-label={t('dashboard.auth.newPinPlaceholder')}
                    autoComplete="new-password"
                    maxLength={8}
                    className={`w-full liquid-glass-inset border border-white/15 rounded-xl px-4 py-2.5 text-center font-mono text-sm text-white focus:border-[#d97757] ${otpShakeKey > 0 ? 't-input-shake' : ''}`}
                  />
                  <button
                    type="submit"
                    disabled={otpLoading}
                    className="w-full py-3 px-4 rounded-full bg-[#d97757] hover:bg-[#e6957a] border border-transparent text-[#1a0c06] font-bold text-xs flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {otpLoading ? t('dashboard.auth.verifying') : t('dashboard.auth.resetPin')}
                  </button>
                </form>
              )}

              {otpMessage && (
                <div role="status" className="text-xs text-center text-[#ece7dd] bg-white/5 p-2.5 rounded-xl border border-white/12">
                  {otpMessage}
                </div>
              )}

              <button
                type="button"
                onClick={() => { setIsForgotPinOpen(false); setOtpStep(1); setOtpMessage(''); setOtpInput(''); setNewPinInput(''); }}
                className="w-full text-center text-xs text-[#9e978c] hover:text-white pt-2 cursor-pointer"
              >
                {t('dashboard.auth.backToLogin')}
              </button>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-white/10 flex justify-center items-center gap-2 text-xs font-mono text-[#9e978c] relative z-10">
            <Database className="w-3 h-3 text-[#d97757]" />
            <span>{t('dashboard.auth.dbSecurity')}</span>
          </div>
        </div>
      </main>
    </>
  );
}

  // ==========================================
  // MAIN AUTHENTICATED OBSERVABILITY DASHBOARD
  // ==========================================
  return (
    <div key="dash-main-stage" className="route-stage-enter">
      {/* Top Header Controls Bar (Floating Ferric Liquid Glass Pill - outside <main> to prevent overflow-x: clip lens clipping) */}
      <header
        className={`fixed top-0 inset-x-0 z-50 flex flex-col items-center pt-2 sm:pt-3 px-3 sm:px-6 pointer-events-none transition-transform duration-300 ease-out ${
          dashboardNavVisible ? 'translate-y-0' : '-translate-y-[120%]'
        }`}
      >
        <div
          className={`pointer-events-auto h-13 max-w-7xl w-full rounded-full px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-3 relative ${
            isStitch ? 'stitch-glass-nav' : 'liquid-glass-nav border border-white/10'
          }`}
        >
          <div className="flex items-center gap-2 sm:gap-3 relative z-10 min-w-0 flex-1">
            <Link
              to="/"
              className="stitch-btn-glass px-2.5 py-1.5 sm:px-3 rounded-full text-[11px] font-mono font-medium text-[#ece7dd] hover:text-white flex items-center gap-1.5 transition-all cursor-pointer group/back shrink-0"
              title={language === 'id' ? 'Kembali ke Beranda' : 'Back to Home'}
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#d97757] transition-transform group-hover/back:-translate-x-0.5" />
              <span className="hidden sm:inline">{language === 'id' ? 'Beranda' : 'Home'}</span>
            </Link>
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span className={`w-2 h-2 rounded-full shrink-0 ${isLiveConnected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              <h1 className="text-xs sm:text-sm font-bold tracking-tight text-zinc-900 dark:text-white flex items-center gap-1.5 whitespace-nowrap truncate">
                {t('dashboard.header.title')}
              </h1>
            </div>
            <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/6 border border-white/12 text-[10px] font-mono text-[#c2bbb0] shrink-0">
              {isLiveConnected ? t('dashboard.header.live') : (language === 'id' ? 'Sinkron Tertunda' : 'Sync Pending')}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 relative z-10 overflow-x-auto no-scrollbar py-0.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="stitch-btn-glass p-2 rounded-full text-[11px] font-mono text-[#ece7dd] hover:text-white flex items-center justify-center transition-all cursor-pointer shrink-0"
              title={isDark ? t('nav.lightMode') : t('nav.darkMode')}
              aria-label={isDark ? t('nav.lightMode') : t('nav.darkMode')}
            >
              <span key={isDark ? 'sun' : 'moon'} className="t-icon-swap inline-flex items-center justify-center">
                {isDark ? <Sun className="w-3.5 h-3.5 text-[#e6957a]" /> : <Moon className="w-3.5 h-3.5 text-[#b84d2b]" />}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              className="stitch-btn-glass px-2.5 py-1.5 rounded-full text-[11px] font-mono font-bold text-[#ece7dd] hover:text-white flex items-center gap-1 sm:gap-1.5 transition-all cursor-pointer shrink-0"
              title={t('dashboard.header.switchLang')}
              aria-label={t('dashboard.header.switchLang')}
            >
              <Globe className="w-3.5 h-3.5 text-[#d97757]" />
              <span>{language === 'id' ? 'ID' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsChangePinOpen(true)}
              className="stitch-btn-glass p-2 sm:px-3 sm:py-1.5 rounded-full text-[11px] font-medium text-[#ece7dd] hover:text-white flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
              title={t('dashboard.header.changePinTitle')}
              aria-label={t('dashboard.header.changePinTitle')}
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">{t('dashboard.header.changePin')}</span>
            </button>

            <button
              type="button"
              onClick={handleSendPing}
              className="stitch-btn-primary p-2 sm:px-3 sm:py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
              title={t('dashboard.header.testPingTitle')}
              aria-label={t('dashboard.header.testPingTitle')}
            >
              <Zap className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('dashboard.header.testPing')}</span>
            </button>

            <button
              type="button"
              onClick={() => { void fetchTelemetryData(); }}
              disabled={isLoading}
              className="stitch-btn-glass p-2 sm:px-3 sm:py-1.5 rounded-full text-[11px] font-medium text-[#ece7dd] hover:text-white flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 shrink-0"
              title={t('dashboard.header.refreshTitle')}
              aria-label={t('dashboard.header.refreshTitle')}
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#d97757] ${isLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{t('dashboard.header.refresh')}</span>
            </button>

            <HoldConfirmButton
              onConfirm={handleLogout}
              durationMs={650}
              holdHint={language === 'en' ? 'Hold...' : 'Tahan...'}
              className="stitch-btn-danger px-2.5 py-1.5 sm:px-3 rounded-full text-[11px] font-medium flex items-center gap-1 sm:gap-1.5 transition-all cursor-pointer shrink-0"
              title={language === 'en' ? 'Hold 0.6s to logout cleanly' : 'Tahan 0.6 detik untuk keluar dari sesi admin'}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('dashboard.header.logout')}</span>
            </HoldConfirmButton>
          </div>
        </div>
      </header>

      <main className="w-full min-h-screen relative z-10 pb-20 bg-transparent text-zinc-900 dark:text-white font-sans">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-22 pb-8 space-y-8">

        {pingStatus && (
          <div className="p-3 rounded-2xl bg-orange-500/15 border border-orange-500/30 text-xs font-mono text-orange-300 text-center animate-fade-in">
            {pingStatus}
          </div>
        )}

        {isLoading && events.length === 0 && (
          <div role="status" className="space-y-4" aria-busy="true">
            <div className="p-3.5 rounded-xl bg-[#171512] border border-white/10 text-xs font-mono text-[#c2bbb0] flex items-center justify-center gap-3">
              <RefreshCw className="w-4 h-4 text-[#d97757] animate-spin" />
              <span>{language === 'id' ? 'Memuat telemetri terbaru dari Supabase...' : 'Loading live telemetry from Supabase...'}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {[0, 1, 2, 3, 4].map((slot) => (
                <div key={slot} className="p-5 liquid-glass space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="h-3 w-20 t-skel-bar" />
                    <span className="h-8 w-8 rounded-xl t-skel-bar" />
                  </div>
                  <span className="block h-7 w-16 t-skel-bar" />
                  <span className="block h-3 w-28 t-skel-bar" />
                </div>
              ))}
            </div>
          </div>
        )}

        {!isLiveConnected && !isLoading && (
          <div role="alert" className="p-3.5 sm:p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 text-xs font-mono text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 text-amber-300 mt-0.5 sm:mt-0" />
              <div>
                <p className="font-semibold text-amber-100">
                  {language === 'id' ? 'Sinkronisasi Supabase Terputus' : 'Supabase Live Sync Interrupted'}
                </p>
                <p className="text-[11px] text-amber-200/90 mt-0.5 leading-relaxed">
                  {events.length > 0
                    ? (language === 'id'
                        ? 'Menampilkan data snapshot terakhir yang berhasil dimuat di sesi ini. Coba muat ulang untuk menyinkronkan ulang.'
                        : 'Showing the last verified snapshot from this session. Retry to synchronize live telemetry.')
                    : (language === 'id'
                        ? 'Gagal mengambil data telemetri dari server. Periksa koneksi jaringan atau coba muat ulang.'
                        : 'Unable to fetch telemetry from the server. Check your connection or retry.')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => { void fetchTelemetryData(); }}
              className="px-3.5 py-2 rounded-lg bg-[#d97757] hover:bg-[#e6957a] text-[11px] font-bold text-[#1a0c06] cursor-pointer self-start sm:self-auto shrink-0 transition-colors"
            >
              {language === 'id' ? 'Coba Muat Ulang' : 'Retry Sync'}
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 1. 5 BENTO KPI METRIC CARDS WITH TIME RANGE FILTER */}
        {/* ========================================================================= */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-orange-400" />
              <h2 className="text-base font-bold text-white">{t('dashboard.kpi.title')}</h2>
            </div>
            <Reveal style={{}} className={isStitch ? 'stitch-capsule-group text-[11px] font-mono' : 'flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10 text-[11px] font-mono'}>
              {[
                { id: 'today', label: t('dashboard.ranges.today') },
                { id: '7d', label: t('dashboard.ranges.7d') },
                { id: '14d', label: t('dashboard.ranges.14d') },
                { id: '30d', label: t('dashboard.ranges.30d') },
                { id: 'all', label: t('dashboard.ranges.all') }
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setKpiRange(tab.id)}
                  className={isStitch
                    ? `px-2.5 py-1 rounded-full transition-colors cursor-pointer ${kpiRange === tab.id ? 'stitch-tab-active' : 'stitch-tab-flat'}`
                    : `px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${kpiRange === tab.id ? 'bg-orange-500/20 text-orange-300 font-semibold border border-orange-500/30' : 'text-zinc-400 hover:text-white'}`
                  }
                >
                  {tab.label}
                </button>
              ))}
            </Reveal>
          </div>

          {!(isLoading && events.length === 0) && (
            <div className="t-skel-reveal grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Card 1: Page Views */}
            <Reveal style={{}} delay={0} className="p-5 liquid-glass liquid-glass-hover flex flex-col justify-between relative overflow-hidden group">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-zinc-400">{t('dashboard.kpi.views')}</span>
                <div className="w-9 h-9 rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400">
                  <Activity className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-white tracking-tight">{totalViews}</div>
              <div className="text-[10px] font-mono text-[#a3b18a] mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> {language === 'id' ? 'Tayangan Langsung' : 'Live Visitor Impressions'}
              </div>
            </Reveal>

            {/* Card 2: Unique Visitors */}
            <Reveal style={{}} delay={0.04} className="p-5 liquid-glass liquid-glass-hover flex flex-col justify-between relative overflow-hidden group">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#c2bbb0]">{t('dashboard.kpi.visitors')}</span>
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-300">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-white tracking-tight tabular-nums">{uniqueVisitors}</div>
              <div className="text-[10px] font-mono text-amber-300 mt-1 flex items-center gap-1">
                <Users className="w-3 h-3" /> {language === 'id' ? 'Sesi Pengunjung Unik' : 'Unique Session IDs'}
              </div>
            </Reveal>

            {/* Card 3: Link Clicks */}
            <Reveal style={{}} delay={0.08} className="p-5 liquid-glass liquid-glass-hover flex flex-col justify-between relative overflow-hidden group">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#c2bbb0]">{t('dashboard.kpi.clicks')}</span>
                <div className="w-9 h-9 rounded-xl bg-[#a3b18a]/15 border border-[#a3b18a]/30 flex items-center justify-center text-[#a3b18a]">
                  <MousePointerClick className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-white tracking-tight tabular-nums">{totalClicks}</div>
              <div className="text-[10px] font-mono text-[#a3b18a] mt-1 flex items-center gap-1">
                <MousePointerClick className="w-3 h-3" /> {language === 'id' ? 'Aksi Tautan & UI' : 'External & UI Actions'}
              </div>
            </Reveal>

            {/* Card 4: Contact Conversions */}
            <Reveal style={{}} delay={0.12} className="p-5 liquid-glass liquid-glass-hover flex flex-col justify-between relative overflow-hidden group">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#c2bbb0]">{t('dashboard.kpi.conversions')}</span>
                <div className="w-9 h-9 rounded-xl bg-[#d97757]/15 border border-[#d97757]/30 flex items-center justify-center text-[#e6957a]">
                  <MessageSquare className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-white tracking-tight tabular-nums">{contactSubmissions}</div>
              <div className="text-[10px] font-mono text-[#e6957a] mt-1 flex items-center gap-1">
                <MessageSquare className="w-3 h-3" /> {language === 'id' ? 'Pesan WA & Email' : 'WA & Email Inquiries'}
              </div>
            </Reveal>

            {/* Card 5: Interactivity Ratio */}
            <Reveal style={{}} delay={0.16} className="p-5 liquid-glass liquid-glass-hover flex flex-col justify-between relative overflow-hidden group">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#c2bbb0]">{language === 'id' ? 'Rasio Interaktivitas' : 'Interactivity Ratio'}</span>
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-300">
                  <Sparkles className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-white tracking-tight tabular-nums">{interactivityRatio}</div>
              <div className="text-[10px] font-mono text-amber-300 mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> {language === 'id' ? 'Rasio Aksi per Tayangan' : 'Action to View Rate'}
              </div>
            </Reveal>
            </div>
          )}
        </section>

        {/* ========================================================================= */}
        {/* 2. TOP ROW CHARTS: TRAFFIC VELOCITY & CLICK DISTRIBUTION */}
        {/* ========================================================================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Chart 1: Traffic Velocity Line Chart */}
          <Reveal style={{}} className="lg:col-span-7 p-6 liquid-glass space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-orange-400" />
                  <span>{t('dashboard.charts.trafficTitle')}</span>
                </h3>
                <p className="text-[11px] text-zinc-400">{t('dashboard.charts.trafficSub')}</p>
              </div>
              <div className={isStitch ? 'stitch-capsule-group text-[10px] font-mono' : 'flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10 text-[10px] font-mono'}>
                {[
                  { id: '7d', label: t('dashboard.ranges.7d') },
                  { id: '14d', label: t('dashboard.ranges.14d') },
                  { id: '30d', label: t('dashboard.ranges.30d') },
                  { id: 'all', label: t('dashboard.ranges.all') }
                ].map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setChartRange(tab.id)}
                    className={isStitch
                      ? `px-2.5 py-1 rounded-full transition-colors cursor-pointer ${chartRange === tab.id ? 'stitch-tab-active' : 'stitch-tab-flat'}`
                      : `px-2 py-0.5 rounded-md transition-colors cursor-pointer ${chartRange === tab.id ? 'bg-orange-500/20 text-orange-300 font-semibold border border-orange-500/30' : 'text-zinc-400 hover:text-white'}`
                    }
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-64 w-full">
              <Line data={lineChartData} options={chartOptions} />
            </div>
          </Reveal>

          {/* Chart 2: Link Click Distribution Bar Chart */}
          <Reveal style={{}} delay={0.06} className="lg:col-span-5 p-6 liquid-glass space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <MousePointerClick className="w-4 h-4 text-yellow-400" />
                  <span>{language === 'id' ? 'Distribusi Klik Tautan & Aksi' : 'Link Click & Action Distribution'}</span>
                </h3>
                <p className="text-[11px] text-zinc-400">{language === 'id' ? '9 Kategori Interaksi Utama Pengguna' : '9 Primary User Interaction Categories'}</p>
              </div>
            </div>

            <div className="h-64 w-full">
              <Bar data={barChartData} options={barChartOptions} plugins={barChartPlugins} />
            </div>
          </Reveal>
        </section>

        {/* ========================================================================= */}
        {/* 3. 4-CARD INTELLIGENCE GRID: PLATFORM, PROJECTS, CERTS, REFERRERS */}
        {/* ========================================================================= */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div className="flex items-center gap-2">
              <Radar className="w-4 h-4 text-amber-500 dark:text-amber-400" />
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">{language === 'id' ? 'Analisis Intelijen Platform & Konten' : 'Platform & Content Intelligence'}</h2>
            </div>
            <Reveal style={{}} className={isStitch ? 'stitch-capsule-group text-[11px] font-mono' : 'flex items-center gap-1 bg-zinc-200/80 dark:bg-black/40 p-1 rounded-xl border border-zinc-300/80 dark:border-white/10 text-[11px] font-mono'}>
              {[
                { id: 'today', label: t('dashboard.ranges.today') },
                { id: '7d', label: t('dashboard.ranges.7d') },
                { id: '30d', label: t('dashboard.ranges.30d') },
                { id: 'all', label: t('dashboard.ranges.all') }
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGridRange(tab.id)}
                  className={isStitch
                    ? `px-2.5 py-1 rounded-full transition-colors cursor-pointer ${gridRange === tab.id ? 'stitch-tab-active' : 'stitch-tab-flat'}`
                    : `px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${gridRange === tab.id ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 font-semibold border border-amber-300 dark:border-amber-500/30' : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'}`
                  }
                >
                  {tab.label}
                </button>
              ))}
            </Reveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Intel Card 1: Rasio Perangkat */}
            <Reveal style={{}} delay={0} className="p-6 liquid-glass flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-orange-500 dark:text-orange-400" />
                  <span>{language === 'id' ? 'Rasio Perangkat' : 'Device Ratio'}</span>
                </h3>
              </div>

              <div className="h-36 w-full flex items-center justify-center">
                {deviceStats.desktop + deviceStats.mobile + deviceStats.tablet > 0 ? (
                  <Doughnut data={deviceDoughnutData} options={doughnutOptions} />
                ) : (
                  <span className="text-xs font-mono text-[#9e978c]">
                    {language === 'id' ? 'Belum ada data perangkat' : 'No device data yet'}
                  </span>
                )}
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between items-center text-zinc-700 dark:text-zinc-300">
                  <span className="flex items-center gap-1.5"><Monitor className="w-3 h-3 text-orange-500 dark:text-orange-400" /> Desktop</span>
                  <span className="font-mono text-orange-700 dark:text-orange-300 font-semibold">{deviceStats.desktopPct}% ({deviceStats.desktop})</span>
                </div>
                <div className="flex justify-between items-center text-zinc-700 dark:text-zinc-300">
                  <span className="flex items-center gap-1.5"><Smartphone className="w-3 h-3 text-yellow-500 dark:text-yellow-400" /> Mobile</span>
                  <span className="font-mono text-yellow-700 dark:text-yellow-300 font-semibold">{deviceStats.mobilePct}% ({deviceStats.mobile})</span>
                </div>
                <div className="flex justify-between items-center text-zinc-700 dark:text-zinc-300">
                  <span className="flex items-center gap-1.5"><Tablet className="w-3 h-3 text-emerald-500 dark:text-emerald-400" /> Tablet</span>
                  <span className="font-mono text-emerald-700 dark:text-emerald-300 font-semibold">{deviceStats.tabletPct}% ({deviceStats.tablet})</span>
                </div>
              </div>
            </Reveal>

            {/* Intel Card 2: Repositori Proyek Unggulan */}
            <Reveal style={{}} delay={0.05} className="p-6 liquid-glass flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-yellow-500 dark:text-yellow-400" />
                  <span>{language === 'id' ? 'Proyek Terpopuler' : 'Top Projects'}</span>
                </h3>
              </div>

              <div className="space-y-3">
                {topProjects.map((proj, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-zinc-800 dark:text-zinc-300 truncate max-w-42.5">{proj.name}</span>
                      <span className="font-mono text-yellow-700 dark:text-yellow-300 font-semibold">{proj.count}x</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-white/5 overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-500" 
                        style={{ 
                          width: `${proj.count > 0 ? Math.max(proj.pct, 6) : 0}%`,
                          background: 'linear-gradient(90deg, #a3b18a 0%, #d97757 100%)' 
                        }} 
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            {/* Intel Card 3: Sertifikat Paling Diminati */}
            <Reveal style={{}} delay={0.10} className="p-6 liquid-glass flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                  <span>{language === 'id' ? 'Sertifikat Diminati' : 'Top Certificates'}</span>
                </h3>
              </div>

              <div className="space-y-3">
                {topCertificates.map((cert, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-zinc-800 dark:text-zinc-300 truncate max-w-42.5">{cert.name}</span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-300 font-semibold">{cert.count}x</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-white/5 overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-500" 
                        style={{ 
                          width: `${cert.count > 0 ? Math.max(cert.pct, 6) : 0}%`,
                          background: 'linear-gradient(90deg, #7f9c4a 0%, #a3b18a 100%)' 
                        }} 
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            {/* Intel Card 4: Saluran Trafik & Referrer */}
            <Reveal style={{}} delay={0.15} className="p-6 liquid-glass flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                  <span>{language === 'id' ? 'Saluran Trafik (Referrer)' : 'Traffic Referrers'}</span>
                </h3>
              </div>

              <div className="space-y-3">
                {topReferrers.map((ref, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-zinc-800 dark:text-zinc-300 truncate max-w-42.5">{ref.name}</span>
                      <span className="font-mono text-amber-700 dark:text-amber-300 font-semibold">{ref.count}x</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-white/5 overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-500" 
                        style={{ 
                          width: `${ref.count > 0 ? Math.max(ref.pct, 6) : 0}%`,
                          background: 'linear-gradient(90deg, #d97757 0%, #e6957a 100%)' 
                        }} 
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 4. AI MODELS MULTI-TIER MATRIX & INFERENCE MONITORING */}
        {/* ========================================================================= */}
        <Reveal style={{}} as="section" className="p-6 liquid-glass space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-orange-500 dark:text-orange-400" />
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white">{t('dashboard.models.title')}</h2>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                {t('dashboard.models.subtitle')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-mono px-3 py-1 rounded-full bg-[#d97757]/12 border border-[#d97757]/35 text-[#e6957a]">
                {t('dashboard.models.totalInferences')}: <strong>{aiModelsStats.totalAIQueries}x</strong>
              </span>

              <div className={isStitch ? 'stitch-capsule-group text-[10px] font-mono' : 'flex items-center gap-1 bg-zinc-200/80 dark:bg-black/40 p-1 rounded-xl border border-zinc-300/80 dark:border-white/10 text-[10px] font-mono'}>
                {[
                  { id: 'today', label: t('dashboard.ranges.today') },
                  { id: '7d', label: t('dashboard.ranges.7d') },
                  { id: '30d', label: t('dashboard.ranges.30d') },
                  { id: 'all', label: t('dashboard.ranges.all') }
                ].map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAiModelsRange(tab.id)}
                    className={isStitch
                      ? `px-2.5 py-1 rounded-full transition-colors cursor-pointer ${aiModelsRange === tab.id ? 'stitch-tab-active' : 'stitch-tab-flat'}`
                      : `px-2 py-0.5 rounded-md transition-colors cursor-pointer ${aiModelsRange === tab.id ? 'bg-orange-100 dark:bg-orange-500/20 text-orange-800 dark:text-orange-300 font-semibold border border-orange-300 dark:border-orange-500/30' : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'}`
                    }
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Standalone Full-Width Auto Gateway Router Banner */}
          <div className="p-5 rounded-2xl border border-orange-300 dark:border-orange-500/30 auto-gateway-router-banner bg-linear-to-r from-orange-50 dark:from-orange-950/40 via-amber-50 dark:via-slate-900/50 to-yellow-50 dark:to-amber-950/40 backdrop-blur-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30">
                  SMART AUTO GATEWAY
                </span>
                <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
                  {aiStatusMeta?.tiers?.length
                    ? `${aiStatusMeta.tiers.length} Active Tiers${aiStatusMeta.localAiEnabled ? ' (incl. Local AI VPS)' : ' (6-Tier Cloud Failover)'}`
                    : '6-Tier Cloud + Optional Local AI VPS Failover'}
                </span>
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">Auto Gateway Router (Smart Cascades)</h3>
              <p className="text-xs text-zinc-700 dark:text-zinc-300 max-w-2xl">
                {language === 'id'
                  ? 'Sinkron dengan FreeAiBot: OpenCode Inference -> Cloudflare Edge -> Groq LPU -> DreamPrompting -> OpenRouter -> Google Gemini (+ Local AI VPS opsional).'
                  : 'Synced with FreeAiBot: OpenCode Inference -> Cloudflare Edge -> Groq LPU -> DreamPrompting -> OpenRouter -> Google Gemini (+ optional Local AI VPS).'}
              </p>
            </div>

            <div className="text-right shrink-0 bg-white/80 dark:bg-black/40 px-5 py-3 rounded-xl border border-zinc-200 dark:border-white/10 shadow-sm">
              <div className="text-[10px] uppercase font-mono text-zinc-500 dark:text-zinc-400">{language === 'id' ? 'Total Resolusi Router' : 'Total Router Resolutions'}</div>
              <div className="text-2xl font-bold font-mono text-orange-700 dark:text-orange-300">{aiModelsStats.autoRouterCount}x</div>
            </div>
          </div>

          {/* Dynamic 16-Model Sorted Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {aiModelsStats.models.map((m, idx) => {
              const isLatestUsed = idx === 0 && (m.count > 0 || m.lastUsedAt > 0);
              return (
                <div 
                  key={m.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                    isLatestUsed 
                      ? 'border-orange-300 dark:border-orange-400/50 bg-orange-50 dark:bg-orange-950/30 shadow-[0_10px_30px_rgba(249,115,22,0.15)] ring-1 ring-orange-300 dark:ring-orange-500/40' 
                      : 'bg-white/70 dark:bg-white/3 border-zinc-200/80 dark:border-white/10 hover:border-orange-300 dark:hover:border-orange-500/40 hover:shadow-md'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-zinc-500 dark:text-zinc-400">#{idx + 1}</span>
                      <div className="flex items-center gap-1.5">
                        {isLatestUsed && (
                          <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-mono font-bold bg-orange-100 dark:bg-orange-500/20 text-orange-800 dark:text-orange-300 border border-orange-300 dark:border-orange-500/40 animate-pulse">
                            <span className="w-1.5 h-1.5 rounded-full bg-orange-600 dark:bg-orange-400" /> {language === 'id' ? 'AKTIF TERBARU' : 'LATEST ACTIVE'}
                          </span>
                        )}
                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-mono font-semibold border ${m.badgeClass}`}>
                          {m.provider}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-white tracking-tight">{m.name}</h4>
                      <p className="text-[10px] text-zinc-600 dark:text-zinc-400 line-clamp-2 mt-0.5">{m.desc}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-200/60 dark:border-white/5 flex justify-between items-center text-[11px]">
                    <span className="text-zinc-500 dark:text-zinc-400 font-mono text-[10px]">{language === 'id' ? 'Total Eksekusi' : 'Total Inferences'}</span>
                    <span className="font-mono text-orange-700 dark:text-orange-300 font-bold">{m.count}x</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>

        {/* ========================================================================= */}
        {/* 5. AI LONG-TERM MEMORY EXPLORER (Supabase Continuous RAG) */}
        {/* ========================================================================= */}
        <Reveal style={{}} as="section" className="p-6 liquid-glass space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white">{t('dashboard.rag.title')}</h2>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                {t('dashboard.rag.subtitle')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={t('dashboard.rag.searchPlaceholder')}
                  value={ragSearchTerm}
                  onChange={(e) => { setRagSearchTerm(e.target.value); setMemoryCurrentPage(1); }}
                  className="pl-8 pr-3 py-1.5 liquid-glass-inset border border-zinc-300 dark:border-white/10 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500 w-full sm:w-56"
                />
              </div>

              <span className="text-xs font-mono px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 shrink-0">
                {filteredMemories.length} {language === 'id' ? 'Fakta Aktif' : 'Active Facts'}
              </span>

              <div className={isStitch ? 'stitch-capsule-group text-[10px] font-mono' : 'flex items-center gap-1 bg-zinc-200/80 dark:bg-black/40 p-1 rounded-xl border border-zinc-300/80 dark:border-white/10 text-[10px] font-mono'}>
                {[
                  { id: 'today', label: t('dashboard.ranges.today') },
                  { id: '7d', label: t('dashboard.ranges.7d') },
                  { id: 'all', label: t('dashboard.ranges.all') }
                ].map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => { setRagMemoriesRange(tab.id); setMemoryCurrentPage(1); }}
                    className={isStitch
                      ? `px-2.5 py-1 rounded-full transition-colors cursor-pointer ${ragMemoriesRange === tab.id ? 'stitch-tab-active' : 'stitch-tab-flat'}`
                      : `px-2 py-0.5 rounded-md transition-colors cursor-pointer ${ragMemoriesRange === tab.id ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 font-semibold border border-emerald-300 dark:border-emerald-500/30' : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'}`
                    }
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-700 dark:text-zinc-300">
              <thead className="text-[11px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400 border-b border-zinc-200 dark:border-white/10 bg-zinc-100/70 dark:bg-white/5">
                <tr>
                  <th className="py-3 px-4">{language === 'id' ? 'Waktu (WIB)' : 'Timestamp (UTC+7)'}</th>
                  <th className="py-3 px-4">{language === 'id' ? 'Tipe Memori' : 'Memory Type'}</th>
                  <th className="py-3 px-4">{language === 'id' ? 'Fakta / Pengetahuan Kontekstual' : 'Contextual Fact / Knowledge'}</th>
                  <th className="py-3 px-4">Session ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/60 dark:divide-white/5">
                {currentMemories.length > 0 ? (
                  currentMemories.map((m, i) => (
                    <tr key={m.id || i} className="hover:bg-zinc-100/70 dark:hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4 font-mono text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        {m.created_at ? new Date(m.created_at).toLocaleString(language === 'id' ? 'id-ID' : 'en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : (language === 'id' ? 'Baru saja' : 'Just now')}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-medium bg-emerald-100 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300">
                          RAG KNOWLEDGE
                        </span>
                      </td>
                      <td className="py-3 px-4 font-medium text-zinc-900 dark:text-white max-w-lg">
                        {m.fact_text || m.memory_text || m.content || '-'}
                      </td>
                      <td className="py-3 px-4 font-mono text-[#9e978c] text-[10px] whitespace-nowrap">
                        {(m.session_id || 'anon').substring(0, 16)}...
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-10 text-center">
                      <div className="t-empty-enter inline-flex flex-col items-center gap-2.5 text-[#9e978c]">
                        <Database className="w-7 h-7 opacity-70" aria-hidden="true" />
                        <span className="text-xs font-medium">{t('dashboard.rag.empty')}</span>
                        {(ragSearchTerm || ragMemoriesRange !== 'all') && (
                          <button
                            type="button"
                            onClick={() => { setRagSearchTerm(''); setRagMemoriesRange('all'); setMemoryCurrentPage(1); }}
                            className="px-3 py-1 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-[11px] font-mono text-[#ece7dd] transition-colors cursor-pointer"
                          >
                            {language === 'id' ? 'Reset Filter' : 'Reset Filter'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Memories Pagination */}
          <div className="flex items-center justify-between pt-3 border-t border-zinc-200 dark:border-white/10 text-xs">
            <span className="text-zinc-600 dark:text-[#c2bbb0] text-[11px] font-mono tabular-nums">
              {language === 'id'
                ? `Halaman ${safeMemoryPage} dari ${memoryTotalPages} (${filteredMemories.length} entri)`
                : `Page ${safeMemoryPage} of ${memoryTotalPages} (${filteredMemories.length} entries)`}
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setMemoryCurrentPage(Math.max(1, safeMemoryPage - 1))}
                disabled={safeMemoryPage <= 1}
                className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 border border-zinc-300 dark:border-white/10 text-zinc-700 dark:text-[#ece7dd] disabled:opacity-30 cursor-pointer text-xs"
              >
                &lsaquo; {t('dashboard.rag.prev')}
              </button>
              <button
                type="button"
                onClick={() => setMemoryCurrentPage(Math.min(memoryTotalPages, safeMemoryPage + 1))}
                disabled={safeMemoryPage >= memoryTotalPages}
                className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 border border-zinc-300 dark:border-white/10 text-zinc-700 dark:text-[#ece7dd] disabled:opacity-30 cursor-pointer text-xs"
              >
                {t('dashboard.rag.next')} &rsaquo;
              </button>
            </div>
          </div>
        </Reveal>

        {/* ========================================================================= */}
        {/* 6. REAL-TIME ACTIVITY STREAM TABLE & EXPORT */}
        {/* ========================================================================= */}
        <Reveal style={{}} as="section" className="p-6 liquid-glass space-y-5 relative z-20">
          <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Activity className="w-4 h-4 text-orange-500 dark:text-orange-400 shrink-0" />
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white truncate">{t('dashboard.table.title')}</h2>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-white/5 border border-zinc-300 dark:border-white/10 text-zinc-700 dark:text-zinc-400 shrink-0">
                  {filteredActivityEvents.length} {language === 'id' ? 'entri' : 'entries'}
                </span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 line-clamp-2">
                {t('dashboard.table.subtitle')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleExportCsv}
                  className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 border border-zinc-300 dark:border-white/10 text-xs text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 transition-all cursor-pointer"
                  title={t('dashboard.table.exportCsv')}
                >
                  <Download className="w-3.5 h-3.5 text-orange-500 dark:text-orange-400" />
                  <span>CSV</span>
                </button>

                <button
                  onClick={handleExportJson}
                  className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 border border-zinc-300 dark:border-white/10 text-xs text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 transition-all cursor-pointer"
                  title={t('dashboard.table.exportJson')}
                >
                  <Download className="w-3.5 h-3.5 text-yellow-500 dark:text-yellow-400" />
                  <span>JSON</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 flex-1 sm:flex-none w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-none">
                  <Search className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder={t('dashboard.table.searchPlaceholder')}
                    value={tableSearchTerm}
                    onChange={(e) => { setTableSearchTerm(e.target.value); setTableCurrentPage(1); }}
                    className="pl-8 pr-3 py-1.5 liquid-glass-inset border border-zinc-300 dark:border-white/10 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 w-full sm:w-56"
                  />
                </div>

                <CustomSelect 
                  value={selectedEventType}
                  onChange={(val) => { setSelectedEventType(val); setTableCurrentPage(1); }}
                  ariaLabel={t('dashboard.table.colType')}
                  options={[
                    { value: 'all', label: t('dashboard.table.allTypes') },
                    { value: 'page_view', label: 'Page View' },
                    { value: 'project_click', label: 'Project Click' },
                    { value: 'cert_view', label: 'Certificate View' },
                    { value: 'link_click', label: 'Link Click' },
                    { value: 'ai_chat', label: 'AI Chat' },
                    { value: 'ai_query_sent', label: 'AI Query Sent' },
                    { value: 'terminal_open', label: 'Terminal Open' },
                    { value: 'contact_submit', label: 'Contact Submit' },
                    { value: 'filter_click', label: 'Filter Click' },
                    { value: 'nav_click', label: 'Nav Click' },
                    { value: 'ping_test', label: 'Ping Test' },
                  ]}
                />

                <CustomSelect 
                  value={tableRange}
                  onChange={(val) => { setTableRange(val); setTableCurrentPage(1); }}
                  ariaLabel={language === 'id' ? 'Rentang Waktu' : 'Time Range'}
                  options={[
                    { value: 'all', label: t('dashboard.ranges.all') },
                    { value: 'today', label: t('dashboard.ranges.today') },
                    { value: '7d', label: t('dashboard.ranges.7d') },
                    { value: '14d', label: t('dashboard.ranges.14d') },
                    { value: '30d', label: t('dashboard.ranges.30d') },
                  ]}
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-700 dark:text-zinc-300">
              <thead className="text-[11px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400 border-b border-zinc-200 dark:border-white/10 bg-zinc-100/70 dark:bg-white/5">
                <tr>
                  <th className="py-3 pl-4 pr-2 w-9">
                    <input
                      type="checkbox"
                      aria-label={language === 'id' ? 'Pilih semua baris di halaman ini' : 'Select all rows on page'}
                      checked={currentActivityEvents.length > 0 && currentActivityEvents.every((ev, idx) => selectedEventKeys.includes(getEventRowKey(ev, (safeTablePage - 1) * tablePageSize + idx)))}
                      onChange={(e) => {
                        const pageKeys = currentActivityEvents.map((ev, idx) => getEventRowKey(ev, (safeTablePage - 1) * tablePageSize + idx));
                        setSelectedEventKeys((prev) =>
                          e.target.checked
                            ? Array.from(new Set([...prev, ...pageKeys]))
                            : prev.filter((k) => !pageKeys.includes(k)),
                        );
                      }}
                      className="h-3.5 w-3.5 rounded accent-[#d97757] cursor-pointer"
                    />
                  </th>
                  <th className="py-3 px-4">{language === 'id' ? 'Waktu (WIB)' : 'Timestamp (UTC+7)'}</th>
                  <th className="py-3 px-4">{t('dashboard.table.colType')}</th>
                  <th className="py-3 px-4">{t('dashboard.table.colTarget')}</th>
                  <th className="py-3 px-4">{language === 'id' ? 'Perangkat' : 'Device'}</th>
                  <th className="py-3 px-4">{language === 'id' ? 'Sesi ID' : 'Session ID'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/60 dark:divide-white/5">
                {currentActivityEvents.length > 0 ? (
                  currentActivityEvents.map((ev, i) => {
                    const rowKey = getEventRowKey(ev, (safeTablePage - 1) * tablePageSize + i);
                    const isRowSelected = selectedEventKeys.includes(rowKey);
                    const targetText = ev.event_label ? `${ev.event_target} (${ev.event_label})` : (ev.event_target || '-');
                    return (
                      <tr key={rowKey} className={`hover:bg-zinc-100/70 dark:hover:bg-white/5 transition-colors ${isRowSelected ? 'bg-[#d97757]/10' : ''}`}>
                        <td className="py-3 pl-4 pr-2">
                          <input
                            type="checkbox"
                            aria-label={`${ev.event_type || 'event'} ${targetText}`}
                            checked={isRowSelected}
                            onChange={(e) => {
                              setSelectedEventKeys((prev) =>
                                e.target.checked ? [...prev, rowKey] : prev.filter((k) => k !== rowKey),
                              );
                            }}
                            className="h-3.5 w-3.5 rounded accent-[#d97757] cursor-pointer"
                          />
                        </td>
                        <td className="py-3 px-4 font-mono text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                          {ev.created_at ? new Date(ev.created_at).toLocaleString(language === 'id' ? 'id-ID' : 'en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '-'}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-medium bg-orange-100 dark:bg-orange-500/10 border border-orange-300 dark:border-orange-500/20 text-orange-800 dark:text-orange-300">
                            {ev.event_type || 'event'}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-medium text-zinc-900 dark:text-white max-w-md">
                          {targetText}
                        </td>
                        <td className="py-3 px-4 font-mono text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                          {ev.device_type || 'desktop'}
                        </td>
                        <td className="py-3 px-4 font-mono text-[#9e978c] text-[10px] whitespace-nowrap">
                          {(ev.session_id || 'sess').substring(0, 16)}...
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="py-10 text-center">
                      <div className="t-empty-enter inline-flex flex-col items-center gap-2.5 text-[#9e978c]">
                        <Activity className="w-7 h-7 opacity-70" aria-hidden="true" />
                        <span className="text-xs font-medium">{t('dashboard.table.empty')}</span>
                        {(tableSearchTerm || selectedEventType !== 'all' || tableRange !== 'all') && (
                          <button
                            type="button"
                            onClick={() => {
                              setTableSearchTerm('');
                              setSelectedEventType('all');
                              setTableRange('all');
                              setTableCurrentPage(1);
                            }}
                            className="px-3 py-1 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-[11px] font-mono text-[#ece7dd] transition-colors cursor-pointer"
                          >
                            {language === 'id' ? 'Reset Filter' : 'Reset Filter'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Activity Table Pagination */}
          <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-white/10 text-xs">
            <span className="text-zinc-600 dark:text-[#c2bbb0] text-[11px] font-mono tabular-nums">
              {language === 'id' 
                ? `Halaman ${safeTablePage} dari ${activityTotalPages} (${filteredActivityEvents.length} entri)`
                : `Page ${safeTablePage} of ${activityTotalPages} (${filteredActivityEvents.length} entries)`}
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setTableCurrentPage(Math.max(1, safeTablePage - 1))}
                disabled={safeTablePage <= 1}
                className="px-3 py-1 rounded-lg bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 border border-zinc-300 dark:border-white/10 text-zinc-700 dark:text-[#ece7dd] disabled:opacity-30 cursor-pointer text-xs"
              >
                &lsaquo; {t('dashboard.table.prev')}
              </button>
              <button
                type="button"
                onClick={() => setTableCurrentPage(Math.min(activityTotalPages, safeTablePage + 1))}
                disabled={safeTablePage >= activityTotalPages}
                className="px-3 py-1 rounded-lg bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 border border-zinc-300 dark:border-white/10 text-zinc-700 dark:text-[#ece7dd] disabled:opacity-30 cursor-pointer text-xs"
              >
                {t('dashboard.table.next')} &rsaquo;
              </button>
            </div>
          </div>
        </Reveal>

      </div>

      {selectedActivityEvents.length > 0 && (
        <div
          data-dash-toolbar="true"
          role="region"
          aria-label={language === 'id' ? 'Toolbar seleksi aktivitas' : 'Activity selection toolbar'}
          className="t-floating-toolbar fixed bottom-5 left-1/2 z-50 flex max-w-[94vw] -translate-x-1/2 items-center gap-3 rounded-full border border-white/15 bg-[#171512]/96 px-4 py-2 shadow-2xl"
        >
          {/* Multi-selection stacked cards */}
          <div className="flex items-center pl-1" aria-hidden="true">
            {selectedActivityEvents.slice(-4).map((ev, stackIdx, arr) => {
              const offsetFromTop = arr.length - 1 - stackIdx;
              const rot = offsetFromTop === 0 ? 0 : offsetFromTop % 2 === 1 ? -5 : 4;
              return (
                <div
                  key={getEventRowKey(ev, stackIdx)}
                  className="t-stack-item flex h-7 w-7 items-center justify-center rounded-md border border-[#d97757]/55 bg-[#201d1a] text-[9px] font-mono font-bold text-[#e6957a] shadow-sm"
                  style={{
                    marginLeft: stackIdx === 0 ? 0 : '-10px',
                    transform: `translate3d(0, ${offsetFromTop * -1}px, 0) rotate(${rot}deg) scale(${1 - offsetFromTop * 0.04})`,
                    zIndex: stackIdx + 1,
                  }}
                >
                  {(ev.event_type || 'EV').slice(0, 2).toUpperCase()}
                </div>
              );
            })}
          </div>

          <span className="whitespace-nowrap font-mono text-xs font-semibold text-white">
            {selectedActivityEvents.length} {language === 'id' ? 'dipilih' : 'selected'}
          </span>

          <button
            type="button"
            onClick={() => exportCsvRows(selectedActivityEvents)}
            className="stitch-btn-primary px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={() => exportJsonRows(selectedActivityEvents)}
            className="stitch-btn-glass px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span>JSON</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedEventKeys([])}
            aria-label={language === 'id' ? 'Hapus seleksi' : 'Clear selection'}
            className="stitch-btn-glass p-1.5 rounded-full text-xs cursor-pointer"
            title={language === 'id' ? 'Hapus seleksi' : 'Clear selection'}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: UBAH MASTER PIN (Portaled to body for clean stacking & a11y)       */}
      {/* ========================================================================= */}
      {isChangePinOpen && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('dashboard.modals.changePinTitle')}
          className={`${isStitch ? 'dash-flat stitch-dashboard-container' : ''} fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/80`}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeChangePinModal();
          }}
        >
          <div className="w-full max-w-md liquid-glass-strong p-6 space-y-5 relative">
            <div className="flex justify-between items-center pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-[#d97757]" />
                <h3 className="text-base font-bold text-white">{t('dashboard.modals.changePinTitle')}</h3>
              </div>
              <button
                type="button"
                onClick={closeChangePinModal}
                aria-label={t('dashboard.modals.cancel')}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#c2bbb0] hover:text-white hover:bg-white/10 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleChangePin} className="space-y-4">
              <div>
                <label className="text-xs text-[#c2bbb0] block mb-1">{t('dashboard.modals.currentPin')}</label>
                <input
                  type="password"
                  inputMode="numeric"
                  value={currentPinChange}
                  onChange={(e) => setCurrentPinChange(e.target.value)}
                  placeholder={t('dashboard.modals.currentPin')}
                  aria-label={t('dashboard.modals.currentPin')}
                  autoComplete="current-password"
                  maxLength={8}
                  className="w-full liquid-glass-inset border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:border-[#d97757] font-mono"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-[#c2bbb0] block mb-1">{t('dashboard.modals.newPin')}</label>
                <input
                  type="password"
                  inputMode="numeric"
                  value={newPinChange}
                  onChange={(e) => setNewPinChange(e.target.value)}
                  placeholder={t('dashboard.modals.newPin')}
                  aria-label={t('dashboard.modals.newPin')}
                  autoComplete="new-password"
                  maxLength={8}
                  className="w-full liquid-glass-inset border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:border-[#d97757] font-mono"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-[#c2bbb0] block mb-1">{t('dashboard.modals.confirmPin')}</label>
                <input
                  type="password"
                  inputMode="numeric"
                  value={confirmPinChange}
                  onChange={(e) => setConfirmPinChange(e.target.value)}
                  placeholder={t('dashboard.modals.confirmPin')}
                  aria-label={t('dashboard.modals.confirmPin')}
                  autoComplete="new-password"
                  maxLength={8}
                  className="w-full liquid-glass-inset border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:border-[#d97757] font-mono"
                  required
                />
              </div>

              {changePinMessage && (
                <div role="alert" className="text-xs text-center text-[#ece7dd] bg-white/5 p-2.5 rounded-xl border border-white/12">
                  {changePinMessage}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeChangePinModal}
                  className="w-1/2 py-2.5 rounded-full stitch-btn-glass text-xs font-semibold cursor-pointer"
                >
                  {t('dashboard.modals.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isChangingPin}
                  className="w-1/2 py-2.5 rounded-full bg-[#d97757] hover:bg-[#e6957a] text-[#1a0c06] text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {isChangingPin ? t('dashboard.auth.verifying') : t('dashboard.modals.savePin')}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

    </main>

      {/* Floating Smooth Scroll to Top Button for Admin & Mobile (outside <main>, fixed to viewport) */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          smoothScrollTo(0, { duration: 0.8 });
        }}
        style={{
          bottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))',
          opacity: showDashboardBackToTop ? 1 : 0,
          visibility: showDashboardBackToTop ? 'visible' : 'hidden',
          transform: showDashboardBackToTop ? 'translate3d(0, 0, 0) scale(1)' : 'translate3d(0, 14px, 0) scale(0.72)',
          pointerEvents: showDashboardBackToTop ? 'auto' : 'none',
          transition: showDashboardBackToTop
            ? 'opacity 320ms cubic-bezier(0.22, 1, 0.36, 1), transform 360ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear 0s'
            : 'opacity 220ms ease, transform 260ms ease, visibility 0s linear 260ms'
        }}
        className={`fixed right-5 sm:right-8 z-50 w-12 h-12 rounded-full stitch-floating-fab-backtotop flex items-center justify-center cursor-pointer select-none text-[#ece7dd] hover:text-white ${showDashboardBackToTop ? '' : 'fab-hidden'}`}
        aria-label={t('dashboard.backToTop')}
        title={t('dashboard.backToTop')}
        aria-hidden={!showDashboardBackToTop}
        tabIndex={showDashboardBackToTop ? 0 : -1}
      >
        <svg className="w-5 h-5 text-[#e6957a]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 15l7-7 7 7" />
        </svg>
      </button>
    </div>
  );
}

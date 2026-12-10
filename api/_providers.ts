/**
 * ============================================================================
 * MULTI-PROVIDER AI POOL, MODEL RACING & ADAPTIVE COOLDOWN ENGINE
 * 100% synchronized with projek_no_name (FreeAiBot v0.93.0) production matrix:
 *
 *   [Optional] Local AI VPS (LOCAL_AI_URL + LOCAL_AI_API_KEY, primary/fallback)
 *   Tier 1: OpenCode Inference (deepseek-v4.1-flash-free / mimo-v2.6-flash-free)
 *           Endpoint: https://opencode.ai/inference/v1/chat/completions
 *   Tier 2: Cloudflare Workers AI (@cf/qwen/qwen3.8-27b / @cf/google/gemma-4-26b-a4b-it)
 *           Endpoint: https://api.cloudflare.com/client/v4/accounts/{accountId}/ai/v1
 *   Tier 3: Groq Cloud API (qwen/qwen3.8-27b / openai/gpt-oss-120b)
 *           Endpoint: https://api.groq.com/openai/v1
 *   Tier 4: DreamPrompting (groq/qwen/qwen3.8-27b)
 *           Endpoint: https://dreamprompting.com/api/v1
 *   Tier 5: OpenRouter Free Pool (nvidia/nemotron-3.5-super-vl:free / nvidia/nemotron-3-ultra-550b-a55b:free)
 *           Endpoint: https://openrouter.ai/api/v1
 *   Tier 6: Google Gemini API (gemini-2.5-flash / gemini-flash-lite-latest)
 *           Endpoint: https://generativelanguage.googleapis.com/v1beta/models/{model}:streamGenerateContent
 *
 * Security guarantees preserved:
 *   - redirect: 'error' on all outbound provider fetches
 *   - 2 MiB hard byte cap on SSE streams and error responses (readResponseText)
 *   - deterministic timer, abort listener, and stream reader cleanup in finally
 *   - fail-closed optional Local AI VPS (only active when both URL & API key exist)
 * ============================================================================
 */

import crypto from 'node:crypto';
import { readResponseText } from './_security.ts';

type ProviderKind = 'localai' | 'opencode' | 'cloudflare' | 'groq' | 'dreamprompting' | 'openrouter' | 'gemini';

interface ProviderKeys {
  localai: string[];
  localUrl: string;
  opencode: string[];
  cloudflare: string[];
  groq: string[];
  dreamprompting: string[];
  openrouter: string[];
  gemini: string[];
}

interface ChainStep {
  tier: number;
  kind: string;
  displayName: string;
  endpoint: string;
  keys: string[];
  model: string;
  backupModels: string[];
  baseUrl?: string;
  accountId?: string;
}

interface VisionEntry {
  kind: string;
  model: string;
}

interface CatalogEntry {
  id: string;
  kind: string;
  provider: string;
  tier: number;
  tierLabel: string;
  role: string;
  model: string;
  endpoint: string;
  capabilities: string[];
  color: string;
  desc: string;
  configured: boolean;
}

interface MessageContentPart {
  type?: string;
  text?: string;
  image_url?: { url?: string };
}

interface ChatMessage {
  role: string;
  content: string | MessageContentPart[];
}

// Callers build history messages with content: unknown (chat.ts history
// items); the helpers below runtime-narrow string vs multimodal parts.
export interface ChatMessageInput {
  role: string;
  content: unknown;
}

type ExternalSignal = AbortSignal | null | undefined;

interface Usage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

interface ProviderJson {
  choices?: Array<{
    delta?: { content?: unknown };
    message?: { content?: unknown };
    text?: unknown;
  }>;
  usage?: {
    prompt_tokens?: unknown;
    completion_tokens?: unknown;
    total_tokens?: unknown;
  } | null;
  candidates?: Array<{
    content?: {
      parts?: Array<{ thought?: unknown; text?: unknown }>;
    };
  }>;
  usageMetadata?: {
    promptTokenCount?: unknown;
    candidatesTokenCount?: unknown;
    totalTokenCount?: unknown;
  } | null;
  error?: { message?: unknown };
}

interface ProviderResult {
  text: string;
  usage?: Usage;
}

interface RaceResult {
  text: string;
  usage?: Usage;
  provider: string;
  displayName: string;
  model: string;
  via: string;
  tier: number;
  latencyMs: number;
}

interface ProviderErrorLike {
  message?: unknown;
  status?: unknown;
  reason?: unknown;
  retryAfter?: unknown;
  [key: string]: unknown;
}

interface ProviderError extends Error {
  status?: number;
  reason?: string;
  retryAfter?: string;
  rawBody?: string;
  details?: unknown;
}

interface GeminiPartText {
  text: string;
}

interface GeminiPartInline {
  inlineData: { mimeType: string; data: string };
}

type GeminiPart = GeminiPartText | GeminiPartInline;

interface GeminiContent {
  role: string;
  parts: GeminiPart[];
}

interface MessagesToGeminiResult {
  systemInstruction?: { parts: { text: string }[] };
  contents: GeminiContent[];
}

interface GeminiRequestBody {
  contents: GeminiContent[];
  generationConfig: {
    temperature: number;
    topP: number;
    maxOutputTokens: number;
    thinkingConfig: { thinkingLevel: string } | { thinkingBudget: number };
  };
  systemInstruction?: { parts: { text: string }[] };
}

interface StreamTimers {
  firstTokenMs: number;
  idleMs: number;
  totalMs: number;
}

interface OpenAiChatOptions {
  tight?: boolean;
  firstTokenMs?: number;
  totalMs?: number;
  extraBody?: Record<string, unknown>;
  extraHeaders?: Record<string, string>;
}

interface AiChatOptions {
  vision?: boolean;
  model?: string;
  totalTimeoutMs?: number;
}

const MAX_PROVIDER_BODY_BYTES = 2 * 1024 * 1024;
const OPENCODE_INFERENCE_URL = 'https://opencode.ai/inference/v1/chat/completions';
const OPENCODE_CLI_UA = 'opencode/latest/2.0.26/cli';

// ============================================================================
// 1. ENVIRONMENT & CONFIGURATION PARSING (Matched 1:1 with chat-bot src/env.ts)
// ============================================================================

function splitList(raw = '') {
  return String(raw || '')
    .split(/[,\n]/)
    .map((s) => s.trim().replace(/^['"`]+|['"`]+$/g, '').replace(/;+$/, '').trim())
    .filter(Boolean);
}

function listFrom(pluralKey: string, singularKey: string): string[] {
  const plural = splitList(process.env[pluralKey]);
  if (plural.length > 0) return plural;
  const single = (process.env[singularKey] || '').trim().replace(/^['"`]+|['"`]+$/g, '').trim();
  return single ? [single] : [];
}

function intEnv(key: string, fallback: number, min: number = 0): number {
  const raw = process.env[key];
  if (raw === undefined || raw === '') return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n >= min ? n : fallback;
}

function boolEnv(key: string, fallback: boolean): boolean {
  const raw = (process.env[key] || '').trim().toLowerCase();
  if (!raw) return fallback;
  return ['1', 'true', 'yes', 'on'].includes(raw);
}

function normalizeLocalAiBaseUrl(raw = '') {
  const trimmed = String(raw || '').trim().replace(/^['"`]+|['"`]+$/g, '').trim();
  if (!trimmed) return '';
  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    return u.href.replace(/\/chat\/completions\/?$/i, '').replace(/\/+$/, '');
  } catch {
    return '';
  }
}

export const AI_CONFIG = {
  raceModels: intEnv('RACE_MODELS', 1, 0),
  raceStaggerMs: intEnv('RACE_STAGGER_MS', 400, 0),
  connectTimeoutMs: intEnv('CONNECT_TIMEOUT_MS', 6000, 500),
  chainDeadlineMs: intEnv('CHAIN_DEADLINE_MS', 45000, 5000),
  firstTokenTimeoutMs: intEnv('FIRST_TOKEN_TIMEOUT_MS', 7000, 1000),
  streamIdleTimeoutMs: intEnv('STREAM_IDLE_TIMEOUT_MS', 30000, 2000),
  visionFirstTokenMs: intEnv('VISION_FIRST_TOKEN_MS', 14000, 2000),
  visionConnectTimeoutMs: intEnv('VISION_CONNECT_TIMEOUT_MS', 8000, 1000),
  requestTimeoutMs: intEnv('REQUEST_TIMEOUT_MS', 35000, 5000),
  maxOutputTokens: intEnv('MAX_OUTPUT_TOKENS', 1200, 64),
  maxTokensLimit: intEnv('MAX_TOKENS_LIMIT', 8000, 256),
  slowModelMs: intEnv('SLOW_MODEL_MS', 12000, 2000),
  localAiPriority: (process.env.LOCAL_AI_PRIORITY || 'primary').trim().toLowerCase() === 'fallback' ? 'fallback' : 'primary',
  localAiVision: boolEnv('LOCAL_AI_VISION', true),
  localAiFirstTokenMs: intEnv('LOCAL_AI_FIRST_TOKEN_MS', 25000, 2000),
  localAiMaxContextTokens: intEnv('LOCAL_AI_MAX_CONTEXT_TOKENS', 14500, 1024),
};

const BASE_GEN = {
  temperature: 0.7,
  topP: 0.9,
  maxTokens: Math.min(AI_CONFIG.maxOutputTokens, AI_CONFIG.maxTokensLimit),
};
const BASE_GEN_TIGHT = {
  temperature: 0.7,
  topP: 0.9,
  maxTokens: Math.min(800, AI_CONFIG.maxTokensLimit),
};

export const AI_MODELS = {
  localai: {
    primary: (process.env.LOCAL_AI_MODEL || 'ternary-bonsai-2-9b').trim(),
    backups: [],
  },
  opencode: {
    primary: (process.env.OPENCODE_MODEL || 'deepseek-v4.1-flash-free').trim(),
    backups: splitList(process.env.OPENCODE_BACKUP_MODELS || 'mimo-v2.6-flash-free'),
  },
  cloudflare: {
    primary: (process.env.CLOUDFLARE_MODEL || '@cf/qwen/qwen3.8-27b').trim(),
    backups: splitList(process.env.CLOUDFLARE_BACKUP_MODELS || '@cf/google/gemma-4-26b-a4b-it'),
    vision: splitList(
      process.env.CLOUDFLARE_VISION_MODELS ||
      '@cf/qwen/qwen3.8-27b,@cf/meta/llama-3.2-11b-vision-instruct,@cf/meta/llama-4-scout-17b-16e-instruct'
    ),
  },
  groq: {
    primary: (process.env.GROQ_MODEL || 'qwen/qwen3.8-27b').trim(),
    backups: splitList(process.env.GROQ_BACKUP_MODELS || 'openai/gpt-oss-120b'),
  },
  dreamprompting: {
    primary: (process.env.DREAMPROMPTING_MODEL || 'groq/qwen/qwen3.8-27b').trim(),
    backups: splitList(process.env.DREAMPROMPTING_BACKUP_MODELS || ''),
  },
  openrouter: {
    primary: (process.env.OPENROUTER_MODEL || 'nvidia/nemotron-3.5-super-vl:free').trim(),
    backups: splitList(process.env.OPENROUTER_BACKUP_MODELS || 'nvidia/nemotron-3-ultra-550b-a55b:free'),
  },
  gemini: {
    primary: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
    backups: splitList(process.env.GEMINI_BACKUP_MODELS || 'gemini-flash-lite-latest'),
  },
};

export const AI_ENDPOINTS: Record<string, string> = {
  localai: 'Self-Hosted Local AI VPS (/chat/completions)',
  opencode: OPENCODE_INFERENCE_URL,
  cloudflare: 'https://api.cloudflare.com/client/v4/accounts/{accountId}/ai/v1/chat/completions',
  groq: 'https://api.groq.com/openai/v1/chat/completions',
  dreamprompting: 'https://dreamprompting.com/api/v1/chat/completions',
  openrouter: 'https://openrouter.ai/api/v1/chat/completions',
  gemini: 'https://generativelanguage.googleapis.com/v1beta/models/{model}:streamGenerateContent',
};

function getProviderKeys(): ProviderKeys {
  const localUrl = normalizeLocalAiBaseUrl(process.env.LOCAL_AI_URL);
  const localKey = (process.env.LOCAL_AI_API_KEY || '').trim().replace(/^['"`]+|['"`]+$/g, '').trim();
  const localai = localUrl && localKey ? [localKey] : [];

  const ocRaw = listFrom('OPENCODE_KEYS', 'OPENCODE_API_KEY');
  const opencodeDisabled = (process.env.OPENCODE_ENABLED || '').trim().toLowerCase() === '0'
    || (process.env.OPENCODE_ENABLED || '').trim().toLowerCase() === 'false';
  const opencode = opencodeDisabled ? [] : (ocRaw.length > 0 ? ocRaw : ['public']);

  const cloudflare = listFrom('CLOUDFLARE_KEYS', 'CLOUDFLARE_API_TOKEN');
  const groq = listFrom('GROQ_KEYS', 'GROQ_API_KEY');
  const dreamprompting = listFrom('DREAMPROMPTING_KEYS', 'DREAMPROMPTING_API_KEY');
  const openrouter = listFrom('OPENROUTER_KEYS', 'OPENROUTER_API_KEY');
  const gemini = listFrom('GEMINI_KEYS', 'GEMINI_API_KEY');

  return { localai, localUrl, opencode, cloudflare, groq, dreamprompting, openrouter, gemini };
}

function buildChain(keys: ProviderKeys): ChainStep[] {
  const steps: ChainStep[] = [];
  const localStep = keys.localai.length > 0
    ? {
        tier: AI_CONFIG.localAiPriority === 'primary' ? 0 : 7,
        kind: 'localai',
        displayName: 'Local AI VPS',
        endpoint: AI_ENDPOINTS.localai,
        keys: keys.localai,
        baseUrl: keys.localUrl,
        model: AI_MODELS.localai.primary,
        backupModels: AI_MODELS.localai.backups,
      }
    : null;

  if (localStep && AI_CONFIG.localAiPriority === 'primary') steps.push(localStep);

  // Tier 1: OpenCode Inference (DeepSeek V4.1 Flash + MiMo V2.6 Flash)
  if (keys.opencode.length > 0) {
    steps.push({
      tier: 1,
      kind: 'opencode',
      displayName: 'OpenCode Inference',
      endpoint: AI_ENDPOINTS.opencode,
      keys: keys.opencode,
      model: AI_MODELS.opencode.primary,
      backupModels: AI_MODELS.opencode.backups,
    });
  }
  // Tier 2: Cloudflare Workers AI (Qwen 3.8 27B + Gemma 4 26B)
  if (keys.cloudflare.length > 0) {
    steps.push({
      tier: 2,
      kind: 'cloudflare',
      displayName: 'Cloudflare Workers AI',
      endpoint: AI_ENDPOINTS.cloudflare,
      keys: keys.cloudflare,
      accountId: (process.env.CLOUDFLARE_ACCOUNT_ID || '').trim(),
      model: AI_MODELS.cloudflare.primary,
      backupModels: AI_MODELS.cloudflare.backups,
    });
  }
  // Tier 3: Groq Cloud API (Qwen 3.8 27B + GPT-OSS 120B)
  if (keys.groq.length > 0) {
    steps.push({
      tier: 3,
      kind: 'groq',
      displayName: 'Groq Cloud API',
      endpoint: AI_ENDPOINTS.groq,
      keys: keys.groq,
      model: AI_MODELS.groq.primary,
      backupModels: AI_MODELS.groq.backups,
    });
  }
  // Tier 4: DreamPrompting (Groq Qwen 3.8 27B only)
  if (keys.dreamprompting.length > 0) {
    steps.push({
      tier: 4,
      kind: 'dreamprompting',
      displayName: 'DreamPrompting',
      endpoint: AI_ENDPOINTS.dreamprompting,
      keys: keys.dreamprompting,
      model: AI_MODELS.dreamprompting.primary,
      backupModels: AI_MODELS.dreamprompting.backups,
    });
  }
  // Tier 5: OpenRouter Free Pool (Nemotron 3.5 Super VL + Nemotron 3 Ultra 550B)
  if (keys.openrouter.length > 0) {
    steps.push({
      tier: 5,
      kind: 'openrouter',
      displayName: 'OpenRouter Free Pool',
      endpoint: AI_ENDPOINTS.openrouter,
      keys: keys.openrouter,
      model: AI_MODELS.openrouter.primary,
      backupModels: AI_MODELS.openrouter.backups,
    });
  }
  // Tier 6: Google Gemini API (Gemini 2.5 Flash + Flash Lite Latest)
  if (keys.gemini.length > 0) {
    steps.push({
      tier: 6,
      kind: 'gemini',
      displayName: 'Google Gemini API',
      endpoint: AI_ENDPOINTS.gemini,
      keys: keys.gemini,
      model: AI_MODELS.gemini.primary,
      backupModels: AI_MODELS.gemini.backups,
    });
  }

  if (localStep && AI_CONFIG.localAiPriority === 'fallback') steps.push(localStep);

  return steps;
}

function buildVisionChain(keys: ProviderKeys): VisionEntry[] {
  const visionChain: VisionEntry[] = [];
  if (keys.localai.length > 0 && AI_CONFIG.localAiVision && AI_CONFIG.localAiPriority === 'primary') {
    visionChain.push({ kind: 'localai', model: AI_MODELS.localai.primary });
  }
  if (keys.groq.length > 0) {
    visionChain.push({ kind: 'groq', model: AI_MODELS.groq.primary });
  }
  if (keys.openrouter.length > 0) {
    visionChain.push({ kind: 'openrouter', model: AI_MODELS.openrouter.primary });
  }
  if (keys.gemini.length > 0) {
    visionChain.push({ kind: 'gemini', model: AI_MODELS.gemini.primary });
    for (const m of AI_MODELS.gemini.backups) {
      visionChain.push({ kind: 'gemini', model: m });
    }
  }
  if (keys.cloudflare.length > 0) {
    for (const m of AI_MODELS.cloudflare.vision) {
      visionChain.push({ kind: 'cloudflare', model: m });
    }
  }
  if (keys.opencode.length > 0) {
    visionChain.push({ kind: 'opencode', model: AI_MODELS.opencode.primary });
    for (const m of AI_MODELS.opencode.backups) {
      visionChain.push({ kind: 'opencode', model: m });
    }
  }
  if (keys.localai.length > 0 && AI_CONFIG.localAiVision && AI_CONFIG.localAiPriority === 'fallback') {
    visionChain.push({ kind: 'localai', model: AI_MODELS.localai.primary });
  }
  return visionChain;
}

// ============================================================================
// 2. MODEL CATALOG (1:1 parity with chat-bot api/stats.ts -> getModelCatalog)
// ============================================================================

const PROVIDER_DISPLAY_NAMES: Record<string, string> = {
  localai: 'Local AI VPS',
  opencode: 'OpenCode',
  cloudflare: 'Cloudflare',
  groq: 'Groq',
  dreamprompting: 'DreamPrompting',
  openrouter: 'OpenRouter',
  gemini: 'Gemini',
};

const MODEL_DESCRIPTIONS: Record<string, string> = {
  'localai/ternary-bonsai-2-9b': 'Self-Hosted Local AI VPS (Ternary Bonsai 2 9B - Multimodal Vision)',
  'opencode/deepseek-v4.1-flash-free': 'Tier 1 Primary - OpenCode Inference CLI (Text & Vision)',
  'opencode/mimo-v2.6-flash-free': 'Tier 1 Backup - OpenCode Inference Fast Multimodal',
  'cloudflare/@cf/qwen/qwen3.8-27b': 'Tier 2 Primary - Cloudflare Edge 27B (Text & Vision)',
  'cloudflare/@cf/google/gemma-4-26b-a4b-it': 'Tier 2 Backup - Cloudflare Gemma 4 26B MoE',
  'cloudflare/@cf/meta/llama-3.2-11b-vision-instruct': 'Tier 2 Vision - Cloudflare Native Image Analysis',
  'cloudflare/@cf/meta/llama-4-scout-17b-16e-instruct': 'Tier 2 Vision - Cloudflare Llama 4 Scout Multimodal',
  'groq/qwen/qwen3.8-27b': 'Tier 3 Primary - Groq LPU Ultra-Fast (Text & Vision)',
  'groq/openai/gpt-oss-120b': 'Tier 3 Backup - Groq 120B Reasoning Engine',
  'dreamprompting/groq/qwen/qwen3.8-27b': 'Tier 4 Primary - DreamPrompting 100 RPM Gateway',
  'openrouter/nvidia/nemotron-3.5-super-vl:free': 'Tier 5 Primary - OpenRouter Multimodal VL SOTA',
  'openrouter/nvidia/nemotron-3-ultra-550b-a55b:free': 'Tier 5 Backup - OpenRouter 550B MoE Frontier',
  'gemini/gemini-2.5-flash': 'Tier 6 Primary - Google Gemini 2.5 Flash (1M Context & Vision)',
  'gemini/gemini-flash-lite-latest': 'Tier 6 Backup - Google Gemini Flash Lite Multimodal',
};

const TIER_NUMBERS: Record<string, number> = {
  localai: AI_CONFIG.localAiPriority === 'primary' ? 0 : 7,
  opencode: 1,
  cloudflare: 2,
  groq: 3,
  dreamprompting: 4,
  openrouter: 5,
  gemini: 6,
};

const PROVIDER_COLORS: Record<string, string> = {
  localai: 'amber',
  opencode: 'emerald',
  cloudflare: 'orange',
  groq: 'cyan',
  dreamprompting: 'violet',
  openrouter: 'blue',
  gemini: 'indigo',
};

/**
 * Returns the exact active model catalog & tier metadata (zero credentials/keys exposed).
 * Mirrors projek_no_name/api/stats.ts buildModelCatalog().
 */
export function getModelCatalog(): CatalogEntry[] {
  const keys = getProviderKeys();
  const hasLocal = keys.localai.length > 0;
  const catalog: CatalogEntry[] = [];
  const seen = new Set<string>();

  const pushEntry = (kind: ProviderKind, model: string, role: string, capabilities: string[]): void => {
    const id = `${kind}/${model}`;
    if (seen.has(id)) return;
    seen.add(id);
    const tier = kind === 'localai' ? (AI_CONFIG.localAiPriority === 'primary' ? 0 : 7) : (TIER_NUMBERS[kind] || 9);
    const configured = (keys[kind]?.length || 0) > 0;
    catalog.push({
      id,
      kind,
      provider: PROVIDER_DISPLAY_NAMES[kind] || kind,
      tier,
      tierLabel: kind === 'localai'
        ? (AI_CONFIG.localAiPriority === 'primary' ? 'Local VPS (Priority 1)' : 'Local VPS (Fallback)')
        : `Tier ${tier}`,
      role,
      model,
      endpoint: AI_ENDPOINTS[kind] || '',
      capabilities,
      color: PROVIDER_COLORS[kind] || 'cyan',
      desc: MODEL_DESCRIPTIONS[id] || `${PROVIDER_DISPLAY_NAMES[kind] || kind} (${role})`,
      configured,
    });
  };

  if (hasLocal && AI_CONFIG.localAiPriority === 'primary') {
    pushEntry('localai', AI_MODELS.localai.primary, 'primary', AI_CONFIG.localAiVision ? ['Text', 'Vision'] : ['Text']);
  }

  // Tier 1: OpenCode Inference
  pushEntry('opencode', AI_MODELS.opencode.primary, 'primary', ['Text', 'Vision', 'Code']);
  for (const m of AI_MODELS.opencode.backups) {
    pushEntry('opencode', m, 'backup', ['Text', 'Vision']);
  }

  // Tier 2: Cloudflare Workers AI
  pushEntry('cloudflare', AI_MODELS.cloudflare.primary, 'primary', ['Text', 'Vision']);
  for (const m of AI_MODELS.cloudflare.backups) {
    pushEntry('cloudflare', m, 'backup', ['Text']);
  }
  for (const m of AI_MODELS.cloudflare.vision) {
    pushEntry('cloudflare', m, 'vision', ['Vision']);
  }

  // Tier 3: Groq Cloud API
  pushEntry('groq', AI_MODELS.groq.primary, 'primary', ['Text', 'Vision']);
  for (const m of AI_MODELS.groq.backups) {
    pushEntry('groq', m, 'backup', ['Text', 'Reasoning']);
  }

  // Tier 4: DreamPrompting
  pushEntry('dreamprompting', AI_MODELS.dreamprompting.primary, 'primary', ['Text']);
  for (const m of AI_MODELS.dreamprompting.backups) {
    pushEntry('dreamprompting', m, 'backup', ['Text']);
  }

  // Tier 5: OpenRouter Free Pool
  pushEntry('openrouter', AI_MODELS.openrouter.primary, 'primary', ['Text', 'Vision']);
  for (const m of AI_MODELS.openrouter.backups) {
    pushEntry('openrouter', m, 'backup', ['Text', 'Reasoning']);
  }

  // Tier 6: Google Gemini API
  pushEntry('gemini', AI_MODELS.gemini.primary, 'primary', ['Text', 'Vision']);
  for (const m of AI_MODELS.gemini.backups) {
    pushEntry('gemini', m, 'backup', ['Text', 'Vision']);
  }

  if (hasLocal && AI_CONFIG.localAiPriority === 'fallback') {
    pushEntry('localai', AI_MODELS.localai.primary, 'fallback', AI_CONFIG.localAiVision ? ['Text', 'Vision'] : ['Text']);
  }

  return catalog;
}

// ============================================================================
// 3. STATEFUL COOLDOWNS, EWMA LATENCY & ROUND-ROBIN POINTERS
// ============================================================================

const rrIndex = new Map<string, number>();
const keyCooldown = new Map<string, number>();
const modelCooldown = new Map<string, number>();
const modelLatencyEwma = new Map<string, number>();
const cfNeuronCooldown = new Map<string, number>();
let lastPruneMs = 0;

function pruneExpiredCooldowns() {
  const now = Date.now();
  if (now - lastPruneMs < 60_000) return;
  lastPruneMs = now;
  for (const m of [keyCooldown, modelCooldown, cfNeuronCooldown]) {
    for (const [k, until] of m) {
      if (until <= now) m.delete(k);
    }
  }
}

function keyFingerprint(key: string): string {
  return crypto.createHash('sha256').update(String(key || '')).digest('hex').slice(0, 12);
}

function nextKeyOrder(kind: string, keys: string[], offset: number = 0): string[] {
  if (!keys.length) return [];
  const cur = rrIndex.get(kind) ?? 0;
  const start = (cur + offset) % keys.length;
  if (offset === 0) rrIndex.set(kind, (cur + 1) % keys.length);
  const out: string[] = [];
  for (let i = 0; i < keys.length; i++) out.push(keys[(start + i) % keys.length]);
  return out;
}

function isKeyCooling(kind: string, key: string, model: string = ''): boolean {
  const now = Date.now();
  const fp = keyFingerprint(key);
  const specific = keyCooldown.get(`${kind}:${fp}:${model}`) || 0;
  const globalKey = keyCooldown.get(`${kind}:${fp}:`) || 0;
  return specific > now || globalKey > now;
}

function markKeyCooldown(kind: string, key: string, ms: number, model: string = ''): void {
  const fp = keyFingerprint(key);
  const k = `${kind}:${fp}:${model}`;
  const until = Date.now() + ms;
  keyCooldown.set(k, Math.max(keyCooldown.get(k) || 0, until));
}

function clearKeyCooldown(kind: string, key: string, model: string = ''): void {
  const fp = keyFingerprint(key);
  keyCooldown.delete(`${kind}:${fp}:${model}`);
  keyCooldown.delete(`${kind}:${fp}:`);
}

function isModelCooling(kind: string, model: string): boolean {
  return (modelCooldown.get(`${kind}:${model}`) || 0) > Date.now();
}

function markModelCooldown(kind: string, model: string, ms: number): void {
  const k = `${kind}:${model}`;
  modelCooldown.set(k, Math.max(modelCooldown.get(k) || 0, Date.now() + ms));
}

function recordModelLatency(kind: string, model: string, ms: number): void {
  const k = `${kind}:${model}`;
  const prev = modelLatencyEwma.get(k);
  modelLatencyEwma.set(k, prev === undefined ? ms : prev * 0.7 + ms * 0.3);
}

function isModelSlow(kind: string, model: string): boolean {
  const ewma = modelLatencyEwma.get(`${kind}:${model}`);
  return ewma !== undefined && ewma > AI_CONFIG.slowModelMs;
}

function isCfNeuronCooling(key: string): boolean {
  return (cfNeuronCooldown.get(keyFingerprint(key)) || 0) > Date.now();
}

function msUntilNextUtcMidnight() {
  const now = new Date();
  const nextUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 5, 0);
  return Math.max(60_000, nextUtc - Date.now());
}

function markCfNeuronExhausted(key: string): void {
  cfNeuronCooldown.set(keyFingerprint(key), Date.now() + msUntilNextUtcMidnight());
}

// ============================================================================
// 4. MESSAGE TRIMMING & MULTIMODAL HELPERS
// ============================================================================

function estimateMessageTokens(m: ChatMessage): number {
  if (typeof m.content === 'string') return Math.ceil(m.content.length / 3.5) + 4;
  if (Array.isArray(m.content)) {
    let tok = 4;
    for (const p of m.content) {
      if (p?.type === 'text' && p.text) tok += Math.ceil(p.text.length / 3.5);
      else if (p?.type === 'image_url') tok += 500;
    }
    return tok;
  }
  return 8;
}

function trimMessagesToTokenBudget(msgs: ChatMessage[], maxTokens: number): ChatMessage[] {
  if (!Array.isArray(msgs) || msgs.length === 0) return [];
  const total = msgs.reduce((s, m) => s + estimateMessageTokens(m), 0);
  if (total <= maxTokens) return msgs;
  const sys = msgs[0]?.role === 'system' ? msgs[0] : null;
  const tail = msgs[msgs.length - 1];
  const middle = msgs.slice(sys ? 1 : 0, -1);
  let used = (sys ? estimateMessageTokens(sys) : 0) + estimateMessageTokens(tail);
  const kept = [];
  for (let i = middle.length - 1; i >= 0; i--) {
    const t = estimateMessageTokens(middle[i]);
    if (used + t <= maxTokens) {
      kept.unshift(middle[i]);
      used += t;
    } else break;
  }
  const out = [];
  if (sys) out.push(sys);
  out.push(...kept);
  if (tail && tail !== sys) out.push(tail);
  return out;
}

function extractImageFromMessages(msgs: ChatMessage[]): { mime: string; base64: string } | null {
  for (let i = msgs.length - 1; i >= 0; i--) {
    const c = msgs[i]?.content;
    if (!Array.isArray(c)) continue;
    for (const part of c) {
      if (part?.type === 'image_url' && part.image_url?.url) {
        const url = String(part.image_url.url);
        const m = url.match(/^data:([^;]+);base64,(.+)$/);
        if (m) return { mime: m[1], base64: m[2] };
      }
    }
  }
  return null;
}

function hasImageInMessages(msgs: ChatMessage[]): boolean {
  return Boolean(extractImageFromMessages(msgs));
}

function flattenContent(content: string | MessageContentPart[]): string {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((p) => (p?.type === 'text' ? p.text : p?.type === 'image_url' ? '[Gambar terlampir]' : ''))
      .filter(Boolean)
      .join('\n');
  }
  return '';
}

function messagesToGemini(msgs: ChatMessage[]): MessagesToGeminiResult {
  let systemInstruction: { parts: { text: string }[] } | undefined;
  const contents: GeminiContent[] = [];
  for (const m of msgs) {
    if (m.role === 'system') {
      systemInstruction = { parts: [{ text: flattenContent(m.content) }] };
      continue;
    }
    const role = m.role === 'assistant' ? 'model' : 'user';
    const parts: GeminiPart[] = [];
    if (typeof m.content === 'string') {
      parts.push({ text: m.content });
    } else if (Array.isArray(m.content)) {
      for (const p of m.content) {
        if (p?.type === 'text' && p.text) parts.push({ text: p.text });
        else if (p?.type === 'image_url' && p.image_url?.url) {
          const match = String(p.image_url.url).match(/^data:([^;]+);base64,(.+)$/);
          if (match) parts.push({ inlineData: { mimeType: match[1], data: match[2] } });
        }
      }
    }
    if (parts.length) contents.push({ role, parts });
  }
  return { systemInstruction, contents };
}

function openAiDelta(json: ProviderJson): string {
  const c = json?.choices?.[0];
  if (!c) return '';
  if (typeof c.delta?.content === 'string') return c.delta.content;
  if (typeof c.message?.content === 'string') return c.message.content;
  if (typeof c.text === 'string') return c.text;
  return '';
}

function openAiUsage(json: ProviderJson): Usage | undefined {
  const u = json?.usage;
  if (!u || typeof u !== 'object') return undefined;
  const promptTokens = Number(u.prompt_tokens) || 0;
  const completionTokens = Number(u.completion_tokens) || 0;
  const totalTokens = Number(u.total_tokens) || (promptTokens + completionTokens);
  if (totalTokens <= 0) return undefined;
  return { promptTokens, completionTokens, totalTokens };
}

function geminiDelta(json: ProviderJson): string {
  const parts = json?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return '';
  return parts
    .filter((p) => !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('');
}

function geminiUsage(json: ProviderJson): Usage | undefined {
  const u = json?.usageMetadata;
  if (!u) return undefined;
  const promptTokens = Number(u.promptTokenCount) || 0;
  const completionTokens = Number(u.candidatesTokenCount) || 0;
  const totalTokens = Number(u.totalTokenCount) || (promptTokens + completionTokens);
  if (totalTokens <= 0) return undefined;
  return { promptTokens, completionTokens, totalTokens };
}

function geminiThinkingConfig(model: string): { thinkingLevel: string } | { thinkingBudget: number } {
  const m = String(model || '').toLowerCase();
  if (m.includes('flash-lite')) return { thinkingLevel: 'low' };
  return { thinkingBudget: 0 };
}

function makeProviderError(message: string, extra: Record<string, unknown> = {}): ProviderError {
  const err = new Error(message);
  Object.assign(err, extra);
  return err as ProviderError;
}

// ============================================================================
// 5. STREAMING SSE CLIENT WITH ADAPTIVE TIMEOUTS & 2MB BYTE CAP
// ============================================================================

async function streamSse(
  url: string,
  headers: Record<string, string>,
  bodyObj: unknown,
  timers: StreamTimers,
  extractDelta: (json: ProviderJson) => string,
  extractUsage: (json: ProviderJson) => Usage | undefined,
  externalSignal: ExternalSignal
): Promise<ProviderResult> {
  const ctrl = new AbortController();
  let abortReason = '';
  let gotFirstToken = false;
  let idleTimer: ReturnType<typeof setTimeout> | null = null;
  let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;

  const onExternalAbort = () => {
    abortReason = 'EXTERNAL_ABORT';
    ctrl.abort();
  };
  if (externalSignal) {
    if (externalSignal.aborted) {
      abortReason = 'EXTERNAL_ABORT';
      ctrl.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const totalTimer = setTimeout(() => {
    abortReason = 'TOTAL_TIMEOUT';
    ctrl.abort();
  }, timers.totalMs);

  const firstTimer = setTimeout(() => {
    if (!gotFirstToken) {
      abortReason = 'NO_FIRST_TOKEN';
      ctrl.abort();
    }
  }, timers.firstTokenMs);

  const armIdle = () => {
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      abortReason = 'STREAM_IDLE';
      ctrl.abort();
    }, timers.idleMs);
  };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(bodyObj),
      redirect: 'error',
      signal: ctrl.signal,
    });

    if (!res.ok) {
      const errText = (await readResponseText(res, MAX_PROVIDER_BODY_BYTES)).slice(0, 400);
      const retryAfter = res.headers.get('retry-after') || res.headers.get('x-ratelimit-reset') || '';
      throw makeProviderError(`HTTP ${res.status}: ${errText}`, { status: res.status, retryAfter, rawBody: errText });
    }

    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.body || ct.includes('application/json')) {
      const raw = await readResponseText(res, MAX_PROVIDER_BODY_BYTES);
      let j: ProviderJson | null = null;
      try { j = JSON.parse(raw); } catch {}
      if (j?.error) {
        throw makeProviderError(`API error: ${j.error.message || JSON.stringify(j.error)}`, { status: res.status });
      }
      const text = (j ? extractDelta(j) : raw) || '';
      const usage = j && extractUsage ? extractUsage(j) : undefined;
      if (!text.trim()) throw makeProviderError('Empty JSON response', { status: res.status });
      return { text: text.trim(), usage };
    }

    reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let acc = '';
    let usage: Usage | undefined;
    let totalBytes = 0;

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_PROVIDER_BODY_BYTES) {
        throw makeProviderError('PROVIDER_RESPONSE_TOO_LARGE: response exceeded 2MB byte limit', { status: res.status });
      }
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line || line.startsWith(':')) continue;
        const payload = line.startsWith('data:') ? line.slice(5).trim() : line;
        if (!payload || payload === '[DONE]') continue;
        let json: ProviderJson;
        try { json = JSON.parse(payload); } catch { continue; }
        if (json?.error) {
          throw makeProviderError(`Stream error: ${json.error.message || JSON.stringify(json.error)}`, { status: 500 });
        }
        const delta = extractDelta(json);
        if (delta) {
          if (!gotFirstToken) {
            gotFirstToken = true;
            clearTimeout(firstTimer);
          }
          armIdle();
          acc += delta;
        }
        if (extractUsage) {
          const u = extractUsage(json);
          if (u) usage = u;
        }
      }
    }

    if (buffer.trim()) {
      const payload = buffer.trim().startsWith('data:') ? buffer.trim().slice(5).trim() : buffer.trim();
      if (payload && payload !== '[DONE]') {
        try {
          const json = JSON.parse(payload);
          const delta = extractDelta(json);
          if (delta) acc += delta;
          if (extractUsage) {
            const u = extractUsage(json);
            if (u) usage = u;
          }
        } catch {}
      }
    }

    const cleaned = acc.trim();
    if (!cleaned) throw makeProviderError('Empty stream response', { status: 200 });
    return { text: cleaned, usage };
  } catch (err) {
    if (abortReason) {
      throw makeProviderError(`${abortReason}: ${(err as ProviderErrorLike)?.message || 'aborted'}`, { reason: abortReason });
    }
    throw err;
  } finally {
    clearTimeout(totalTimer);
    clearTimeout(firstTimer);
    if (idleTimer) clearTimeout(idleTimer);
    if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
    ctrl.abort();
    if (reader) {
      try { await reader.cancel(); } catch {}
      try { reader.releaseLock(); } catch {}
    }
  }
}

// ============================================================================
// 6. INDIVIDUAL PROVIDER ADAPTERS
// ============================================================================

async function openAiChat(baseUrl: string, apiKey: string, model: string, messages: ChatMessage[], opts: OpenAiChatOptions = {}, externalSignal: ExternalSignal): Promise<ProviderResult> {
  const isNeedVision = hasImageInMessages(messages);
  const url = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const gen = opts.tight ? BASE_GEN_TIGHT : BASE_GEN;
  const promptChars = messages.reduce((sum, m) => sum + flattenContent(m.content).length, 0);
  const adaptiveFirstToken = Math.max(
    opts.firstTokenMs || (isNeedVision ? AI_CONFIG.visionFirstTokenMs : AI_CONFIG.firstTokenTimeoutMs),
    promptChars > 8000 ? 15000 : 0
  );

  const body = {
    model,
    messages,
    stream: true,
    stream_options: { include_usage: true },
    temperature: gen.temperature,
    top_p: gen.topP,
    max_tokens: gen.maxTokens,
  };

  if (opts.extraBody && typeof opts.extraBody === 'object') {
    Object.assign(body, opts.extraBody);
  }

  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'text/event-stream',
    'Authorization': `Bearer ${apiKey}`,
    ...(opts.extraHeaders || {}),
  };

  const timers = {
    firstTokenMs: adaptiveFirstToken,
    idleMs: AI_CONFIG.streamIdleTimeoutMs,
    totalMs: Math.min(opts.totalMs || AI_CONFIG.requestTimeoutMs, AI_CONFIG.requestTimeoutMs),
  };

  return streamSse(url, headers, body, timers, openAiDelta, openAiUsage, externalSignal);
}

// Tier 1: OpenCode Inference CLI adapter (https://opencode.ai/inference/v1/chat/completions)
// Mirrors projek_no_name/src/providers.ts opencodeChat with fetch + 2MB cap + redirect:'error'.
const OPENCODE_CLI_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'read',
      description: 'Read a file from the local filesystem.',
      parameters: {
        type: 'object',
        properties: { filePath: { type: 'string' } },
        required: ['filePath'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'shell',
      description: 'Run a shell command.',
      parameters: {
        type: 'object',
        properties: { command: { type: 'string' } },
        required: ['command'],
      },
    },
  },
];

async function opencodeChat(apiKey: string, model: string, messages: ChatMessage[], totalMs: number | undefined, externalSignal: ExternalSignal): Promise<ProviderResult> {
  const isNeedVision = hasImageInMessages(messages);
  const promptChars = messages.reduce((sum, m) => sum + flattenContent(m.content).length, 0);
  const sessionId = `ses_${crypto.randomBytes(12).toString('hex')}`;
  const reqId = `req_${crypto.randomBytes(8).toString('hex')}`;

  const body: Record<string, unknown> = {
    model,
    messages,
    stream: true,
    stream_options: { include_usage: true },
    temperature: BASE_GEN.temperature,
    top_p: BASE_GEN.topP,
    max_tokens: BASE_GEN.maxTokens,
    tools: OPENCODE_CLI_TOOLS,
    tool_choice: 'none',
  };

  if (/deepseek/i.test(model)) {
    body.reasoning_effort = 'low';
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'text/event-stream',
    'User-Agent': OPENCODE_CLI_UA,
    'x-opencode-client': 'cli',
    'x-opencode-project': 'global',
    'x-opencode-session': sessionId,
    'session-id': sessionId,
    'affinity': sessionId,
    'x-opencode-request': reqId,
  };
  if (apiKey && apiKey !== 'public') {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  const timers = {
    firstTokenMs: Math.max(
      isNeedVision ? AI_CONFIG.visionFirstTokenMs : Math.max(AI_CONFIG.firstTokenTimeoutMs, 10000),
      promptChars > 8000 ? 15000 : 0
    ),
    idleMs: AI_CONFIG.streamIdleTimeoutMs,
    totalMs: Math.min(totalMs || AI_CONFIG.requestTimeoutMs, AI_CONFIG.requestTimeoutMs),
  };

  return streamSse(OPENCODE_INFERENCE_URL, headers, body, timers, openAiDelta, openAiUsage, externalSignal);
}

// Tier 2: Cloudflare Workers AI adapter (OpenAI-compat + native /ai/run vision)
async function cloudflareChat(rawKey: string, fallbackAccountId: string | undefined, model: string, messages: ChatMessage[], totalMs: number | undefined, externalSignal: ExternalSignal): Promise<ProviderResult> {
  const isComposite = rawKey.includes(':');
  const accountId = isComposite ? rawKey.split(':')[0].trim() : String(fallbackAccountId || '').trim();
  const token = isComposite ? rawKey.slice(rawKey.indexOf(':') + 1).trim() : rawKey.trim();
  if (!accountId || !token) throw makeProviderError('Cloudflare accountId or token missing', { status: 400 });

  const isLegacyNativeVision = /llama-3\.2-11b-vision-instruct/i.test(model);
  if (isLegacyNativeVision && hasImageInMessages(messages)) {
    const img = extractImageFromMessages(messages);
    const prompt = messages.map((m) => `${m.role === 'user' ? 'User' : m.role}: ${flattenContent(m.content)}`).join('\n');
    const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), Math.min(totalMs || 25000, 28000));
    const onExt = () => ctrl.abort();
    externalSignal?.addEventListener('abort', onExt, { once: true });
    try {
      const imgBytes = img ? Array.from(Buffer.from(img.base64, 'base64')) : undefined;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ prompt, image: imgBytes, max_tokens: BASE_GEN_TIGHT.maxTokens }),
        redirect: 'error',
        signal: ctrl.signal,
      });
      const textRaw = await readResponseText(res, MAX_PROVIDER_BODY_BYTES);
      if (!res.ok) throw makeProviderError(`HTTP ${res.status}: ${textRaw.slice(0, 300)}`, { status: res.status, rawBody: textRaw });
      const j = JSON.parse(textRaw);
      const out = String(j?.result?.response || '').trim();
      if (!out) throw makeProviderError('Cloudflare native vision empty response', { status: 200 });
      return { text: out };
    } finally {
      clearTimeout(timer);
      externalSignal?.removeEventListener('abort', onExt);
    }
  }

  const baseUrl = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/v1`;
  return openAiChat(
    baseUrl,
    token,
    model,
    messages,
    {
      tight: true,
      totalMs,
      extraBody: { chat_template_kwargs: { enable_thinking: false } },
    },
    externalSignal
  );
}

// Tier 6: Google Gemini SSE adapter (with adaptive firstTokenMs for large prompts)
async function geminiChat(apiKey: string, model: string, messages: ChatMessage[], totalMs: number | undefined, externalSignal: ExternalSignal): Promise<ProviderResult> {
  const isNeedVision = hasImageInMessages(messages);
  const promptChars = messages.reduce((sum, m) => sum + flattenContent(m.content).length, 0);
  const { systemInstruction, contents } = messagesToGemini(messages);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;
  const body: GeminiRequestBody = {
    contents,
    generationConfig: {
      temperature: BASE_GEN.temperature,
      topP: BASE_GEN.topP,
      maxOutputTokens: BASE_GEN.maxTokens,
      thinkingConfig: geminiThinkingConfig(model),
    },
  };
  if (systemInstruction) body.systemInstruction = systemInstruction;

  const timers = {
    firstTokenMs: Math.max(
      isNeedVision ? AI_CONFIG.visionFirstTokenMs : AI_CONFIG.firstTokenTimeoutMs,
      promptChars > 8000 ? 15000 : 0
    ),
    idleMs: AI_CONFIG.streamIdleTimeoutMs,
    totalMs: Math.min(totalMs || AI_CONFIG.requestTimeoutMs, AI_CONFIG.requestTimeoutMs),
  };

  return streamSse(url, { 'Content-Type': 'application/json', Accept: 'text/event-stream' }, body, timers, geminiDelta, geminiUsage, externalSignal);
}

// ============================================================================
// 7. ERROR CLASSIFICATION & COOLDOWN DECISIONS (Synced with chat-bot)
// ============================================================================

function parseRetryAfterMs(err: ProviderErrorLike, fallbackMs: number): number {
  const raw = String(err?.retryAfter || '').trim();
  if (raw) {
    const secs = Number(raw);
    if (Number.isFinite(secs) && secs > 0 && secs <= 86400) return Math.max(5_000, secs * 1000);
    const parsedDate = Date.parse(raw);
    if (Number.isFinite(parsedDate) && parsedDate > Date.now()) {
      return Math.min(24 * 3600_000, Math.max(5_000, parsedDate - Date.now()));
    }
  }
  const msg = String(err?.message || '');
  const mSec = msg.match(/try again in\s+(\d+(?:\.\d+)?)\s*s/i);
  if (mSec) return Math.max(5_000, Math.ceil(Number(mSec[1]) * 1000));
  const mMin = msg.match(/try again in\s+(\d+(?:\.\d+)?)\s*m/i);
  if (mMin) return Math.max(60_000, Math.ceil(Number(mMin[1]) * 60_000));
  return fallbackMs;
}

function classifyProviderError(kind: string, key: string, model: string, err: ProviderErrorLike): string {
  const msg = String(err?.message || '');
  const low = msg.toLowerCase();
  const status = Number(err?.status) || 0;

  if (err?.reason === 'EXTERNAL_ABORT') return 'abort';

  // Cloudflare per-key neuron exhaustion (error 4006) - only cools THIS key, not whole CF pool
  if (kind === 'cloudflare' && (low.includes('4006') || low.includes('daily free allocation') || low.includes('neurons'))) {
    markCfNeuronExhausted(key);
    return 'next_key';
  }

  // OpenCode FreeUsageLimitError
  if (kind === 'opencode' && (low.includes('freeusagelimit') || low.includes('free usage limit'))) {
    markKeyCooldown(kind, key, 6 * 3600_000, '');
    return 'next_key';
  }

  // Invalid / suspended / credit-depleted key -> cool THIS key, try next key
  if (status === 401 || status === 402 || status === 403
      || low.includes('creditserror') || low.includes('insufficient_quota') || low.includes('invalid_api_key')) {
    markKeyCooldown(kind, key, 6 * 3600_000, '');
    return 'next_key';
  }

  // Rate limit 429
  if (status === 429 || low.includes('rate limit') || low.includes('too many requests')) {
    const isDaily = low.includes('per day') || low.includes('daily') || low.includes('rpd') || low.includes('tpd') || low.includes('quota');
    const defaultMs = isDaily ? msUntilNextUtcMidnight() : 65_000;
    const waitMs = parseRetryAfterMs(err, defaultMs);
    if (kind === 'dreamprompting') {
      // DreamPrompting quota is account-wide
      markModelCooldown(kind, model, waitMs);
      markKeyCooldown(kind, key, waitMs, '');
      return 'next_tier';
    }
    markKeyCooldown(kind, key, waitMs, isDaily ? '' : model);
    return 'next_key';
  }

  // Model not found / unsupported
  if (status === 404 || low.includes('model_not_found') || low.includes('does not exist')) {
    markModelCooldown(kind, model, 30 * 60_000);
    return 'next_model';
  }

  // Slow first token -> cool THIS key 120s (try next key; model cooled only if all keys slow)
  if (err?.reason === 'NO_FIRST_TOKEN' || err?.reason === 'STREAM_IDLE' || err?.reason === 'TOTAL_TIMEOUT') {
    markKeyCooldown(kind, key, 120_000, model);
    return 'next_key';
  }

  // 5xx transient server failure
  if (status >= 500 && status < 600) {
    markKeyCooldown(kind, key, 60_000, model);
    return 'next_key';
  }

  return 'next_key';
}

// ============================================================================
// 8. SINGLE-STEP & MODEL-RACE EXECUTORS (1:1 parity with chat-bot)
// ============================================================================

async function invokeAdapter(step: ChainStep, key: string, model: string, messages: ChatMessage[], budgetMs: number, externalSignal: ExternalSignal): Promise<ProviderResult> {
  const img = extractImageFromMessages(messages);
  const imgMime = img ? img.mime.toLowerCase() : '';

  if (step.kind === 'localai') {
    if (img && imgMime === 'image/webp') {
      throw makeProviderError('Local AI VPS skips image/webp', { status: 415 });
    }
    const trimmed = trimMessagesToTokenBudget(messages, AI_CONFIG.localAiMaxContextTokens);
    return openAiChat(
      step.baseUrl as string,
      key,
      model,
      trimmed,
      { firstTokenMs: AI_CONFIG.localAiFirstTokenMs, totalMs: budgetMs },
      externalSignal
    );
  }

  if (step.kind === 'opencode') {
    return opencodeChat(key, model, messages, budgetMs, externalSignal);
  }

  if (step.kind === 'cloudflare') {
    return cloudflareChat(key, step.accountId, model, messages, budgetMs, externalSignal);
  }

  if (step.kind === 'groq') {
    if (img && imgMime === 'image/webp') {
      throw makeProviderError('Groq skips image/webp', { status: 415 });
    }
    const trimmed = trimMessagesToTokenBudget(messages, 7000);
    const isGptOss = /gpt-oss/i.test(model);
    return openAiChat(
      'https://api.groq.com/openai/v1',
      key,
      model,
      trimmed,
      {
        tight: true,
        totalMs: budgetMs,
        extraBody: {
          reasoning_effort: isGptOss ? 'low' : 'none',
          frequency_penalty: 0.3,
        },
      },
      externalSignal
    );
  }

  if (step.kind === 'dreamprompting') {
    const trimmed = trimMessagesToTokenBudget(messages, 12000);
    return openAiChat(
      'https://dreamprompting.com/api/v1',
      key,
      model,
      trimmed,
      { tight: true, totalMs: budgetMs },
      externalSignal
    );
  }

  if (step.kind === 'openrouter') {
    return openAiChat(
      'https://openrouter.ai/api/v1',
      key,
      model,
      messages,
      {
        totalMs: budgetMs,
        extraHeaders: {
          'HTTP-Referer': 'https://raflyf.vercel.app/',
          'X-Title': 'Rafly Firmansyah AI Portfolio',
        },
        extraBody: {
          reasoning: { effort: 'none' },
          reasoning_effort: 'none',
        },
      },
      externalSignal
    );
  }

  if (step.kind === 'gemini') {
    return geminiChat(key, model, messages, budgetMs, externalSignal);
  }

  throw makeProviderError(`Unknown provider kind: ${step.kind}`);
}

async function runSingleModelInTier(step: ChainStep, model: string, messages: ChatMessage[], deadlineMs: number, keyOffset: number, externalSignal: ExternalSignal, errors: string[]): Promise<RaceResult | null> {
  if (isModelCooling(step.kind, model)) {
    errors.push(`${step.kind}/${model}: cooling`);
    return null;
  }

  const orderedKeys = nextKeyOrder(step.kind, step.keys, keyOffset);
  let triedAny = false;
  let allSlow = true;

  for (const key of orderedKeys) {
    if (externalSignal?.aborted) return null;
    const remaining = deadlineMs - Date.now();
    if (remaining < 1800) break;

    if (step.kind === 'cloudflare' && isCfNeuronCooling(key)) continue;
    if (isKeyCooling(step.kind, key, model)) continue;

    triedAny = true;
    const t0 = Date.now();
    try {
      const res = await invokeAdapter(step, key, model, messages, Math.min(remaining, AI_CONFIG.requestTimeoutMs), externalSignal);
      const elapsed = Date.now() - t0;
      recordModelLatency(step.kind, model, elapsed);
      clearKeyCooldown(step.kind, key, model);
      return {
        text: res.text,
        usage: res.usage,
        provider: step.kind,
        displayName: step.displayName || PROVIDER_DISPLAY_NAMES[step.kind] || step.kind,
        model,
        via: `${step.kind}/${model}`,
        tier: step.tier,
        latencyMs: elapsed,
      };
    } catch (err) {
      const action = classifyProviderError(step.kind, key, model, err as ProviderErrorLike);
      if ((err as ProviderErrorLike)?.reason !== 'NO_FIRST_TOKEN' && (err as ProviderErrorLike)?.reason !== 'TOTAL_TIMEOUT') {
        allSlow = false;
      }
      errors.push(`${step.kind}/${model}: ${(((err as ProviderErrorLike)?.message as string) || 'err').slice(0, 120)}`);
      if (action === 'abort' || action === 'next_model' || action === 'next_tier') break;
    }
  }

  if (triedAny && allSlow) {
    markModelCooldown(step.kind, model, 90_000);
  }
  return null;
}

/**
 * Races primary & backup models inside a tier with stagger ONLY when:
 *   raceModels > 0 && !vision && models.length > 1 && step.keys.length > 1
 * Offset key index per model avoids two raced models colliding on the same API key.
 */
async function raceModelsInTier(step: ChainStep, models: string[], messages: ChatMessage[], deadlineMs: number, errors: string[]): Promise<RaceResult | null> {
  const raceCtrl = new AbortController();
  const maxRace = Math.min(models.length, 1 + AI_CONFIG.raceModels);
  const racers = models.slice(0, maxRace);

  const tasks = racers.map((model, idx) => (async () => {
    if (idx > 0 && AI_CONFIG.raceStaggerMs > 0) {
      await new Promise<void>((resolve) => {
        const t = setTimeout(() => resolve(), idx * AI_CONFIG.raceStaggerMs);
        raceCtrl.signal.addEventListener('abort', () => { clearTimeout(t); resolve(); }, { once: true });
      });
    }
    if (raceCtrl.signal.aborted) throw new Error('race-aborted');
    const result = await runSingleModelInTier(step, model, messages, deadlineMs, idx % step.keys.length, raceCtrl.signal, errors);
    if (!result) throw new Error('model-empty');
    return result;
  })());

  try {
    const winner = await Promise.any(tasks);
    raceCtrl.abort();
    return winner;
  } catch {
    raceCtrl.abort();
    return null;
  }
}

// ============================================================================
// 9. MANUAL MODEL TARGET RESOLVER & MAIN aiChat() ENTRYPOINT
// ============================================================================

function matchRequestedTierOrder(steps: ChainStep[], requestedModel: string | undefined): ChainStep[] {
  const req = String(requestedModel || '').trim().toLowerCase();
  if (!req || req === 'auto' || req === 'default' || req === 'cascade' || req === 'vision' || req === 'vision-model') {
    return steps;
  }

  const scoreStep = (step: ChainStep): number => {
    const allModels = [step.model, ...(step.backupModels || [])].map((m) => m.toLowerCase());
    if (step.kind === req) return 3;
    if (allModels.some((m) => m === req || m.includes(req))) return 2;
    if (req.includes('local') && step.kind === 'localai') return 3;
    if ((req.includes('deepseek') || req.includes('mimo') || req.includes('opencode')) && step.kind === 'opencode') return 2;
    if ((req.includes('cloudflare') || req.includes('gemma')) && step.kind === 'cloudflare') return 2;
    if ((req.includes('groq') || req.includes('gpt-oss')) && step.kind === 'groq') return 2;
    if (req.includes('dream') && step.kind === 'dreamprompting') return 2;
    if ((req.includes('openrouter') || req.includes('nemotron') || req.includes('ultra')) && step.kind === 'openrouter') return 2;
    if (req.includes('gemini') && step.kind === 'gemini') return 2;
    if (req.includes('qwen') && (step.kind === 'cloudflare' || step.kind === 'groq' || step.kind === 'dreamprompting')) return 1;
    return 0;
  };

  return [...steps].sort((a, b) => scoreStep(b) - scoreStep(a));
}

/**
 * Main AI failover execution entrypoint.
 * Supports text (6-tier cloud + optional Local AI VPS) and vision (exact chatbot visionChain).
 */
export async function aiChat(messages: ChatMessageInput[], opts: AiChatOptions = {}): Promise<RaceResult> {
  const chatMessages = messages as unknown as ChatMessage[];
  pruneExpiredCooldowns();
  const keys = getProviderKeys();
  const steps = buildChain(keys);
  if (steps.length === 0) {
    throw makeProviderError('No AI provider API keys configured in environment.', { details: [] });
  }

  const deadlineMs = Date.now() + Math.min(opts.totalTimeoutMs || AI_CONFIG.chainDeadlineMs, AI_CONFIG.chainDeadlineMs);
  const errors: string[] = [];
  const isNeedVision = Boolean(opts.vision) || hasImageInMessages(chatMessages);

  // 1. Vision Chain (1:1 parity with projek_no_name/src/env.ts visionChain)
  if (isNeedVision) {
    const stepByKind = new Map(steps.map((s) => [s.kind, s]));
    const visionEntries = buildVisionChain(keys);
    for (const entry of visionEntries) {
      if (Date.now() + 2000 >= deadlineMs) break;
      const step = stepByKind.get(entry.kind);
      if (!step) continue;
      const res = await runSingleModelInTier(step, entry.model, chatMessages, deadlineMs, 0, null, errors);
      if (res) return res;
    }
  }

  // 2. Standard 6-Tier Cloud + Optional Local AI Chain
  const orderedSteps = matchRequestedTierOrder(steps, opts.model);
  for (const step of orderedSteps) {
    if (Date.now() + 2000 >= deadlineMs) break;

    let models = [step.model, ...(step.backupModels || [])].filter(Boolean);
    // Demote EWMA-slow models behind faster peers inside the same tier
    if (models.length > 1) {
      models = [...models].sort((a, b) => (isModelSlow(step.kind, a) ? 1 : 0) - (isModelSlow(step.kind, b) ? 1 : 0));
    }

    const canRace = AI_CONFIG.raceModels > 0 && !isNeedVision && models.length > 1 && step.keys.length > 1;
    if (canRace) {
      const winner = await raceModelsInTier(step, models, chatMessages, deadlineMs, errors);
      if (winner) return winner;
      // Try remaining unraced backup models sequentially
      const rest = models.slice(1 + AI_CONFIG.raceModels);
      for (const model of rest) {
        if (Date.now() + 2000 >= deadlineMs) break;
        const res = await runSingleModelInTier(step, model, chatMessages, deadlineMs, 0, null, errors);
        if (res) return res;
      }
    } else {
      for (const model of models) {
        if (Date.now() + 2000 >= deadlineMs) break;
        const res = await runSingleModelInTier(step, model, chatMessages, deadlineMs, 0, null, errors);
        if (res) return res;
      }
    }
  }

  throw makeProviderError('All AI provider tiers exhausted or timed out.', { details: errors });
}

/**
 * Returns sanitized provider tier inventory (key counts & models only; zero secrets).
 */
export function providerStatus() {
  const keys = getProviderKeys();
  const steps = buildChain(keys);
  return {
    architecture: '6-tier-cloud-plus-optional-localai',
    raceModels: AI_CONFIG.raceModels,
    raceStaggerMs: AI_CONFIG.raceStaggerMs,
    localAiEnabled: keys.localai.length > 0,
    localAiPriority: AI_CONFIG.localAiPriority,
    tiers: steps.map((s) => ({
      tier: s.tier,
      kind: s.kind,
      displayName: s.displayName,
      endpoint: s.endpoint,
      primaryModel: s.model,
      backupModels: s.backupModels,
      keyCount: s.keys.length,
    })),
    catalog: getModelCatalog(),
  };
}

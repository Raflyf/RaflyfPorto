import { databaseRequest, safeEqual, signValue } from './_security.ts';

export interface SaveMessageInput {
  sessionId: string;
  role: string;
  content: string;
  via?: string | null;
  tokens?: { prompt?: number; completion?: number; total?: number } | null;
  latencyMs?: number | null;
}

export interface ChatContext {
  messages: Array<{ role: string; content: string }>;
  summary: string;
  corrections: string[];
}

interface MessageRow {
  role: string;
  content: string;
  via?: unknown;
  created_at?: unknown;
}

interface SummaryRow {
  summary: string;
}

interface CorrectionRow {
  correction: string;
}

interface MemoryRow {
  fact_text: string;
  session_id: string;
}

interface MessageInsertBody {
  platform: string;
  chat_id: string;
  role: string;
  content: string;
  via: string | null;
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  latency_ms?: number;
}

const SESSION_ID = /^web_v2_[A-Za-z0-9_-]{43}$/;
const chatId = (value: unknown): string => {
  if (typeof value !== 'string' || !SESSION_ID.test(value)) throw new Error('Identitas sesi tidak valid.');
  return encodeURIComponent(value);
};

export async function saveMessage({ sessionId, role, content, via = null, tokens = null, latencyMs = null }: SaveMessageInput): Promise<boolean> {
  chatId(sessionId);
  if (!['user', 'assistant'].includes(role) || typeof content !== 'string' || !content) return false;
  const body: MessageInsertBody = { platform: 'web', chat_id: sessionId, role, content: content.slice(0, 20000), via };
  if (tokens) {
    for (const [key, column] of [['prompt', 'prompt_tokens'], ['completion', 'completion_tokens'], ['total', 'total_tokens']] as const) {
      if (Number.isSafeInteger(tokens[key]) && (tokens[key] as number) >= 0) body[column] = tokens[key] as number;
    }
  }
  if (Number.isFinite(latencyMs)) body.latency_ms = Math.max(0, Math.round(latencyMs as number));
  await databaseRequest('messages', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(body) });
  return true;
}

export async function getContext(sessionId: string, limit = 24): Promise<ChatContext> {
  const id = chatId(sessionId);
  const [messages, summaries, corrections] = await Promise.all([
    databaseRequest(`messages?chat_id=eq.${id}&platform=eq.web&select=role,content,via,created_at&order=created_at.desc&limit=${Math.max(1, Math.min(24, limit))}`),
    databaseRequest(`summaries?chat_id=eq.${id}&select=summary&limit=1`),
    databaseRequest(`corrections?chat_id=eq.${id}&select=correction&order=created_at.desc&limit=5`),
  ]);
  if (![messages, summaries, corrections].every(Array.isArray)) throw new Error('Konteks database tidak valid.');
  const messageRows = messages as MessageRow[];
  const summaryRows = summaries as SummaryRow[];
  const correctionRows = corrections as CorrectionRow[];
  return {
    messages: messageRows.reverse().filter(m => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string').map(m => ({role:m.role, content:m.content})),
    summary: typeof summaryRows[0]?.summary === 'string' ? summaryRows[0].summary : '',
    corrections: correctionRows.map(c => c.correction).filter(c => typeof c === 'string'),
  };
}

export async function saveSummary(sessionId: string, summary: string): Promise<boolean> {
  chatId(sessionId);
  if (typeof summary !== 'string' || !summary) return false;
  await databaseRequest('summaries', { method:'POST', headers:{Prefer:'resolution=merge-duplicates,return=minimal'}, body:JSON.stringify({chat_id:sessionId,summary:summary.slice(0,4000),updated_at:new Date().toISOString()}) });
  return true;
}

export async function countMessages(sessionId: string): Promise<number> {
  const rows = await databaseRequest(`messages?chat_id=eq.${chatId(sessionId)}&platform=eq.web&select=id&order=created_at.desc&limit=24`);
  if (!Array.isArray(rows)) throw new Error('Riwayat database tidak valid.');
  return rows.length;
}

export async function fetchMemories(limit = 25): Promise<string[]> {
  const rows = await databaseRequest(`ai_memories?session_id=like.trusted_v1%3A*&select=fact_text,session_id&order=created_at.desc&limit=${Math.max(1,Math.min(50,limit))}`);
  if (!Array.isArray(rows)) throw new Error('Memori database tidak valid.');
  const memoryRows = rows as MemoryRow[];
  return memoryRows.filter(row => typeof row.fact_text === 'string' && row.fact_text.length >= 5 && row.fact_text.length <= 1000
    && safeEqual(row.session_id, `trusted_v1:${signValue('shared-memory:v1',row.fact_text)}`)).map(row => row.fact_text);
}

export function isResetCommand(text: unknown): boolean {
  return ['/reset', '/clear', '/new', 'reset percakapan', 'mulai baru'].includes(String(text || '').trim().toLowerCase());
}

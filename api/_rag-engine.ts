/**
 * Pure server-side RAG memory ranking & HTML Fit-Markdown extraction engine.
 * Extracted from api/chat.js so heavy pure-compute loops can be accelerated
 * natively via fast-anything (Rust/napi-rs) with automatic pure-JS fallback
 * on platforms without a local native build (e.g., Vercel Linux) or when
 * FAST_ANYTHING_DISABLE=1 is set.
 */

export type RagMemory = string;

interface ScoredMemory {
  mem: string;
  score: number;
}

function extractFitMarkdownContentImpl(rawHtml: string, sourceUrl = ''): string {
  if (!rawHtml || typeof rawHtml !== 'string') return '';

  if (
    !rawHtml.includes('<html') &&
    !rawHtml.includes('<body') &&
    !rawHtml.includes('<div') &&
    !rawHtml.includes('<p')
  ) {
    return rawHtml.slice(0, 4500).trim();
  }

  let html = rawHtml;

  // 1. Isolate primary semantic content container if present
  const semanticContainers = [
    /<article\b[^>]*>([\s\S]*?)<\/article>/i,
    /<main\b[^>]*>([\s\S]*?)<\/main>/i,
    /<div\b[^>]*(?:id|class)=["'][^"']*(?:main-content|post-content|article-body|entry-content|markdown-body|documentation|docs-content)[^"']*["'][^>]*>([\s\S]*?)<\/div>/i,
    /<section\b[^>]*(?:id|class)=["'][^"']*(?:content|article|docs)[^"']*["'][^>]*>([\s\S]*?)<\/section>/i,
  ];

  for (const regex of semanticContainers) {
    const match = html.match(regex);
    if (match && match[1] && match[1].length > 300) {
      html = match[1];
      break;
    }
  }

  // 2. Prune Noise & Non-Content Nodes (Fit-Markdown Heuristic Pruning)
  html = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
    .replace(/<noscript\b[^<]*(?:(?!<\/noscript>)<[^<]*)*<\/noscript>/gi, ' ')
    .replace(/<svg\b[^<]*(?:(?!<\/svg>)<[^<]*)*<\/svg>/gi, ' ')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, ' ')
    .replace(/<nav\b[^<]*(?:(?!<\/nav>)<[^<]*)*<\/nav>/gi, ' ')
    .replace(/<header\b[^<]*(?:(?!<\/header>)<[^<]*)*<\/header>/gi, ' ')
    .replace(/<footer\b[^<]*(?:(?!<\/footer>)<[^<]*)*<\/footer>/gi, ' ')
    .replace(/<aside\b[^<]*(?:(?!<\/aside>)<[^<]*)*<\/aside>/gi, ' ')
    .replace(/<form\b[^<]*(?:(?!<\/form>)<[^<]*)*<\/form>/gi, ' ')
    .replace(/<button\b[^<]*(?:(?!<\/button>)<[^<]*)*<\/button>/gi, ' ')
    .replace(/<dialog\b[^<]*(?:(?!<\/dialog>)<[^<]*)*<\/dialog>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');

  // 3. Convert HTML Structure into Clean Markdown (Tables, Headings, Lists, Code)
  html = html.replace(
    /<pre\b[^>]*><code\b[^>]*>([\s\S]*?)<\/code><\/pre>/gi,
    (m, code) => `\n\`\`\`\n${code.replace(/<[^>]+>/g, '').trim()}\n\`\`\`\n`
  );
  html = html.replace(
    /<code\b[^>]*>([\s\S]*?)<\/code>/gi,
    (m, code) => ` \`${code.replace(/<[^>]+>/g, '').trim()}\` `
  );

  html = html.replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi, '\n\n# $1\n');
  html = html.replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi, '\n\n## $1\n');
  html = html.replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi, '\n\n### $1\n');
  html = html.replace(/<h[4-6]\b[^>]*>([\s\S]*?)<\/h[4-6]>/gi, '\n\n#### $1\n');

  html = html.replace(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi, '\n> $1\n');

  html = html.replace(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi, (m, row) => {
    const cells: string[] = [];
    const cellRegex = /<(?:td|th)\b[^>]*>([\s\S]*?)<\/(?:td|th)>/gi;
    let match;
    while ((match = cellRegex.exec(row)) !== null) {
      cells.push(match[1].replace(/<[^>]+>/g, '').trim());
    }
    return cells.length > 0 ? `| ${cells.join(' | ')} |\n` : '';
  });

  html = html.replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, '\n- $1');
  html = html.replace(/<(?:strong|b)\b[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, '**$1**');
  html = html.replace(/<(?:em|i)\b[^>]*>([\s\S]*?)<\/(?:em|i)>/gi, '*$1*');

  html = html.replace(/<br\s*\/?>/gi, '\n');
  html = html.replace(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, '\n\n$1\n');
  html = html.replace(/<\/(?:div|section|article)>/gi, '\n');

  html = html.replace(/<[^>]+>/g, ' ');

  const entityMap: Record<string, string> = {
    '&quot;': '"',
    '&#39;': "'",
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&nbsp;': ' ',
    '&mdash;': ' - ',
    '&ndash;': '\u2013',
    '&bull;': '\u2022',
    '&hellip;': '...',
  };
  html = html.replace(/&(?:#0*8212|#x0*2014);/gi, ' - ');
  html = html.replace(
    /&(?:quot|#39|amp|lt|gt|nbsp|mdash|ndash|bull|hellip);/g,
    (m) => entityMap[m] || ' '
  );

  const lines = html
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length > 0);

  const cleanMarkdown = lines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return cleanMarkdown.slice(0, 4500);
}

function filterRelevantMemoriesImpl(allMemories: RagMemory[], userQuery: string, isSpecialQuery = false): string[] {
  if (isSpecialQuery || !allMemories || allMemories.length === 0 || !userQuery) return [];

  const stopWords = new Set([
    'apa', 'apakah', 'siapa', 'bagaimana', 'gimana', 'kenapa', 'mengapa', 'kapan', 'dimana',
    'yang', 'dan', 'di', 'ke', 'dari', 'pada', 'untuk', 'dengan', 'adalah', 'yaitu', 'ini',
    'itu', 'saya', 'kamu', 'anda', 'kita', 'mereka', 'bisa', 'tolong', 'coba', 'buat', 'bikin',
    'halo', 'hai', 'tes', 'test', 'ada', 'tidak', 'nggak', 'gak', 'mau', 'dong', 'sih', 'kah',
    'model', 'ai', 'assistant', 'terbaru', 'info', 'tentang', 'soal', 'seperti', 'kayak', 'akan',
    'tau', 'tahu', 'kasih', 'beri', 'tolong', 'mohon', 'punya', 'ada', 'bisa', 'dapat',
    'the', 'is', 'at', 'which', 'on', 'in', 'a', 'an', 'to', 'for', 'of', 'and', 'or', 'by',
  ]);

  const rawTokens = String(userQuery)
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !stopWords.has(t));

  if (rawTokens.length === 0) return [];

  const highSpecificityTerms = new Set([
    'cnb', 'xgboost', 'sbert', 'shingling', 'mediapipe', 'mtcna', 'bnsp', 'cisco', 'pcap',
    'plagiarism', 'plagiarisme', 'covariate', 'drift', 'benchmark', 'weights', 'confusion',
    'matrix', 'claude', 'gemini', 'deepseek', 'nemotron', 'gemma', 'openai', 'anthropic',
    'llama', 'qwen', 'mistral', 'flask', 'pytorch', 'scikit', 'supabase', 'vercel', 'rag', 'ragflow',
  ]);

  const tokenWeights = rawTokens.map((tok) => {
    let weight = 1.0;
    if (highSpecificityTerms.has(tok)) weight = 3.5;
    else if (tok.length >= 6) weight = 2.0;
    else if (tok.length >= 4) weight = 1.5;
    return { token: tok, weight };
  });

  const phrases: string[] = [];
  for (let i = 0; i < rawTokens.length - 1; i++) {
    phrases.push(`${rawTokens[i]} ${rawTokens[i + 1]}`);
    if (i < rawTokens.length - 2) {
      phrases.push(`${rawTokens[i]} ${rawTokens[i + 1]} ${rawTokens[i + 2]}`);
    }
  }

  const lowQuery = String(userQuery).toLowerCase();
  let queryCategory = '';
  if (/\b(llm|model|ai|gpt|claude|gemini|deepseek|nemotron|gemma|qwen|transformer|inference|prompt|rag|ragflow)\b/i.test(lowQuery)) {
    queryCategory = 'ai systems';
  } else if (/\b(react|next|vite|tailwind|javascript|typescript|python|flask|api|serverless|docker|frontend|backend)\b/i.test(lowQuery)) {
    queryCategory = 'software engineering';
  } else if (/\b(gpu|cuda|rtx|server|network|mikrotik|cisco|supabase|database|postgres|sql)\b/i.test(lowQuery)) {
    queryCategory = 'infrastructure';
  } else if (/\b(skripsi|paper|jurnal|penelitian|akurasi|f1|dataset|covariate|drift|shingling|sbert|cnb|xgboost)\b/i.test(lowQuery)) {
    queryCategory = 'research & science';
  }

  const cleanRows = allMemories.filter((m) => {
    const txt = String(m || '').trim();
    if (txt.startsWith('Kueri Pengunjung:') || txt.startsWith('Query:') || txt.includes('[SAVE_MEMORY:')) return false;
    if (txt.length < 15) return false;
    return true;
  });

  const candidates: ScoredMemory[] = [];
  const totalRows = cleanRows.length;

  for (let idx = 0; idx < totalRows; idx++) {
    const mem = cleanRows[idx];
    const lowMem = mem.toLowerCase();
    let score = 0;
    const matchedPositions: number[] = [];

    for (const { token, weight } of tokenWeights) {
      if (lowMem.includes(token)) {
        let count = 0;
        let pos = lowMem.indexOf(token);
        while (pos !== -1) {
          count++;
          matchedPositions.push(pos);
          pos = lowMem.indexOf(token, pos + token.length);
        }
        score += weight * (1 + Math.log(count));
      }
    }

    if (score === 0) continue;

    for (const phrase of phrases) {
      if (lowMem.includes(phrase)) {
        score += phrase.split(' ').length >= 3 ? 7.0 : 5.0;
      }
    }

    if (matchedPositions.length >= 2) {
      matchedPositions.sort((a, b) => a - b);
      let minSpan = Infinity;
      for (let p = 0; p < matchedPositions.length - 1; p++) {
        const span = matchedPositions[p + 1] - matchedPositions[p];
        if (span > 0 && span < minSpan) minSpan = span;
      }
      if (minSpan < 40) score += 4.0;
      else if (minSpan < 80) score += 2.0;
    }

    const contextMatch = mem.match(/\[Context:\s*([^\]]+)\]/i);
    if (contextMatch) {
      const tagContent = contextMatch[1].toLowerCase();
      if (queryCategory && tagContent.includes(queryCategory)) {
        score += 4.5;
      }
      for (const { token } of tokenWeights) {
        if (tagContent.includes(token)) {
          score += 2.5;
        }
      }
    }

    const recencyBonus = 2.0 * Math.exp(-idx / 12);
    score += recencyBonus;

    if (score >= 3.0) {
      candidates.push({ mem, score });
    }
  }

  if (candidates.length === 0) return [];
  candidates.sort((a, b) => b.score - a.score);

  const selected: string[] = [];
  const candidatePool = candidates.slice(0, 8);

  function tokenJaccard(s1: string, s2: string): number {
    const set1 = new Set(s1.toLowerCase().split(/\s+/));
    const set2 = new Set(s2.toLowerCase().split(/\s+/));
    let intersection = 0;
    for (const w of set1) {
      if (set2.has(w)) intersection++;
    }
    const union = set1.size + set2.size - intersection;
    return union === 0 ? 0 : intersection / union;
  }

  while (selected.length < 3 && candidatePool.length > 0) {
    if (selected.length === 0) {
      selected.push(candidatePool.shift()!.mem);
      continue;
    }

    let bestIdx = 0;
    let bestMmrScore = -Infinity;

    for (let c = 0; c < candidatePool.length; c++) {
      const cand = candidatePool[c];
      let maxSim = 0;
      for (const sel of selected) {
        const sim = tokenJaccard(cand.mem, sel);
        if (sim > maxSim) maxSim = sim;
      }

      const mmr = (0.6 * cand.score) - (0.4 * maxSim * 10);
      if (mmr > bestMmrScore) {
        bestMmrScore = mmr;
        bestIdx = c;
      }
    }

    selected.push(candidatePool[bestIdx].mem);
    candidatePool.splice(bestIdx, 1);
  }

  return selected;
}

export let filterRelevantMemories = filterRelevantMemoriesImpl;
// >>> fast-anything: api._rag-engine.filterRelevantMemories >>>
// Uses the verified Rust port. FAST_ANYTHING_DISABLE=1 runs the JavaScript above instead.
// Undo with:  fast-anything disable api._rag-engine.filterRelevantMemories
if (!process.env.FAST_ANYTHING_DISABLE) {
  try {
    filterRelevantMemories = process.getBuiltinModule("node:module").createRequire(import.meta.url)("../native/lib/fa_api__rag_engine_filterrelevantmemories.node").filterRelevantMemories;
  } catch {}
}
// <<< fast-anything: api._rag-engine.filterRelevantMemories <<<

export let extractFitMarkdownContent = extractFitMarkdownContentImpl;
// >>> fast-anything: api._rag-engine.extractFitMarkdownContent >>>
// Uses the verified Rust port. FAST_ANYTHING_DISABLE=1 runs the JavaScript above instead.
// Undo with:  fast-anything disable api._rag-engine.extractFitMarkdownContent
if (!process.env.FAST_ANYTHING_DISABLE) {
  try {
    extractFitMarkdownContent = process.getBuiltinModule("node:module").createRequire(import.meta.url)("../native/lib/fa_api__rag_engine_extractfitmarkdowncontent.node").extractFitMarkdownContent;
  } catch {}
}
// <<< fast-anything: api._rag-engine.extractFitMarkdownContent <<<

# Port `api._rag-engine.filterRelevantMemories` to Rust

You're in a Rust crate (napi-rs) fast-anything generated for this: `D:\code\project\portofolio landing page\.fast\ports\api._rag-engine.filterRelevantMemories`.
Write `filterRelevantMemories` in `src/lib.rs` so it behaves **exactly** like the JavaScript below, and runs fast.
Only edit files in this folder. Don't touch the JavaScript project.

## The original (api/_rag-engine.js:123)

```js
export function filterRelevantMemories(allMemories, userQuery, isSpecialQuery = false) {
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

  const phrases = [];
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

  const candidates = [];
  const totalRows = cleanRows.length;

  for (let idx = 0; idx < totalRows; idx++) {
    const mem = cleanRows[idx];
    const lowMem = mem.toLowerCase();
    let score = 0;
    const matchedPositions = [];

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

  const selected = [];
  const candidatePool = candidates.slice(0, 8);

  function tokenJaccard(s1, s2) {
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
      selected.push(candidatePool.shift().mem);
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
```

## Real calls

fast-anything recorded 29 real calls (out of 36 while the app ran). A few:

```
filterRelevantMemories(["[Context: Research & Science] Skripsi Spam-Email Detection System menggunakan Comple…  ->  ["[Context: Research & Science] Skripsi Spam-Email Detectio…
filterRelevantMemories(["[Context: Research & Science] Skripsi Spam-Email Detection System menggunakan Comple…  ->  ["[Context: AI Systems] Multi-provider LLM failover 6-tier …
filterRelevantMemories(["[Context: Research & Science] Skripsi Spam-Email Detection System menggunakan Comple…  ->  ["[Context: Software Engineering] Web portfolio dibangun de…
filterRelevantMemories(["[Context: Research & Science] Skripsi Spam-Email Detection System menggunakan Comple…  ->  ["[Context: Infrastructure] Sertifikasi MikroTik MTCNA Rout…
filterRelevantMemories(["[Context: Research & Science] Skripsi Spam-Email Detection System menggunakan Comple…  ->  ["[Context: Software Engineering] Ferric Android wallpaper …
filterRelevantMemories(["[Context: Research & Science] Skripsi Spam-Email Detection System menggunakan Comple…  ->  ["[Context: Research & Science] Skripsi Spam-Email Detectio…
filterRelevantMemories(["[Context: Research & Science] Skripsi Spam-Email Detection System menggunakan Comple…  ->  ["[Context: AI Systems] Multi-provider LLM failover 6-tier …
filterRelevantMemories(["[Context: Research & Science] Skripsi Spam-Email Detection System menggunakan Comple…  ->  ["[Context: Software Engineering] Web portfolio dibangun de…
```

7 more recorded calls are held out: verify checks them too and reports a mismatch there without the values.

## Rules

- Same result for every input, edge cases included: empty input, zero, negatives, NaN and infinity, non-ASCII text, very long input. verify tests these too.
- JavaScript strings are UTF-16: `.length`, indexing and `charCodeAt` count UTF-16 code units. Use `s.encode_utf16()` for anything index- or length-based (bytes are fine after checking `is_ascii()`).
- JavaScript numbers are f64. Integer math is exact only up to 2^53; use `f64` unless the values are clearly small integers.
- Numbers must match within 1e-9 of their size (or of the largest value in the same array), and zeros keep their sign: -0 is not 0. Keep the same order of float operations.
- `.sum()` of an empty float iterator is -0.0 in Rust: start float sums with `fold(0.0, |a, x| a + x)`.
- Where JavaScript throws, return `Err(Error::from_reason(...))`.
- Each call crosses from JavaScript into Rust: keep conversions cheap, don't clone big inputs.
- Make it fast: no needless allocation, borrow, `with_capacity`, fast paths for common cases.
- Keep `#[napi(js_name = "filterRelevantMemories", catch_unwind)]` as it is.
- Note: no TypeScript types, types are inferred from recorded calls.

## Check

Run `cargo check` here. Then fast-anything builds the crate in release mode and replays all 36 recorded calls against it
(`fast-anything verify api._rag-engine.filterRelevantMemories`).

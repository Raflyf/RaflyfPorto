/**
 * Representative pure-compute workload for fast-anything profiling and benchmarking.
 * Exercises the repository's three heaviest pure CPU pipelines:
 * 1. RAG memory ranking & MMR diversity selection (api/_rag-engine.js)
 * 2. HTML Fit-Markdown boilerplate pruning & conversion (api/_rag-engine.js)
 * 3. Ferric Liquid Glass SDF optical displacement field kernel (scripts/ferric-lens-kernel.ts)
 */
import { extractFitMarkdownContent, filterRelevantMemories } from '../api/_rag-engine.ts';
import { FERRIC_LENS_SPECS, computeLensDisplacementField } from './ferric-lens-kernel.ts';

const memoryTemplates = [
  '[Context: Research & Science] Skripsi Spam-Email Detection System menggunakan Complement Naive Bayes (CNB) dan XGBoost mengatasi Covariate Shift dengan domain adaptation pada dataset Kaggle dan email modern.',
  '[Context: AI Systems] Multi-provider LLM failover 6-tier memakai OpenCode DeepSeek V4.1 Flash, Cloudflare Qwen 3.8 27B, Groq, DreamPrompting, OpenRouter Nemotron, dan Gemini 2.5 Flash.',
  '[Context: Software Engineering] Web portfolio dibangun dengan React 19, Vite, Tailwind CSS v4, Framer Motion, Vercel Serverless Functions, dan Supabase PostgreSQL RLS.',
  '[Context: Infrastructure] Sertifikasi MikroTik MTCNA RouterOS v7 meliputi static routing, dynamic OSPF, firewall filter rules, VLAN, tunnel, dan QoS queues.',
  '[Context: Research & Science] OpenPlagiarismChecker menggabungkan N-Gram shingling dengan Sentence-Transformers SBERT untuk mendeteksi plagiarisme semantik dan parafrase.',
  '[Context: Software Engineering] Ferric Android wallpaper engine dan LivelyDesk Rust Win32 DirectX 11 mendukung refractive liquid glass shader dan GPU video loop.',
  '[Context: AI Systems] RAGFlow pipeline memadukan BM25 lexical weighting, proximity density bonus, taxonomy alignment, dan Maximal Marginal Relevance diversity.',
  '[Context: Infrastructure] Supabase Row Level Security membatasi akses anonim dan mengisolasi token sesi admin melalui SHA-256 hash verification.',
];

const memories = Array.from({ length: 1200 }, (_, i) => {
  const base = memoryTemplates[i % memoryTemplates.length];
  return `${base} [entry=${i}, latency=${(i % 47) + 14}ms, f1=${(91 + (i % 8))}.${i % 10}%]`;
});

const queries = [
  'bagaimana performa cnb dan xgboost mengatasi covariate shift skripsi spam email',
  'arsitektur multi provider llm failover deepseek qwen nemotron gemini ragflow',
  'react vite tailwind vercel serverless supabase postgresql rls keamanan web',
  'mikrotik mtcna routeros firewall vlan routing infrastruktur jaringan',
  'openplagiarismchecker ngram shingling sbert sentence transformers deteksi parafrase',
  'ferric android liquid glass shader livelydesk rust win32 directx11',
];

const sectionHtml = `
  <section>
    <h2>Multi-Tier RAG &amp; Failover Architecture</h2>
    <script>window.__BOOT__ = { payload: "${'a'.repeat(260)}" };</script>
    <style>.glass { backdrop-filter: blur(12px); }</style>
    <nav><a href="/">Home</a><a href="/docs">Docs</a><button>Menu</button></nav>
    <p>Sistem <strong>RAGFlow</strong> menggabungkan <em>BM25 lexical scoring</em> &mdash; serta MMR diversity.</p>
    <pre><code class="language-js">const score = weight * (1 + Math.log(count)); // &lt;fast&gt;</code></pre>
    <table>
      <tr><th>Tier</th><th>Provider</th><th>Model</th><th>Latency</th></tr>
      <tr><td>Tier 1</td><td>OpenCode</td><td>deepseek-v4.1-flash</td><td>420ms</td></tr>
      <tr><td>Tier 2</td><td>Cloudflare</td><td>qwen3.8-27b</td><td>680ms</td></tr>
    </table>
    <ul><li>Item alpha &bull; benchmark</li><li>Item beta &hellip; production</li></ul>
    <blockquote>Deterministic parity verified across recorded inputs.</blockquote>
    <!-- stripped comment ${'c'.repeat(140)} -->
  </section>`;

const htmlPages = [
  `<html><body><header>Header</header><article class="docs">${sectionHtml.repeat(90)}</article><footer>Footer</footer></body></html>`,
  `<html><body><nav>Nav</nav><main>${sectionHtml.repeat(75)}</main><aside>Sidebar</aside></body></html>`,
  `<html><body><div class="markdown-body">${sectionHtml.repeat(60)}</div></body></html>`,
  `<p>Ringkasan singkat &mdash; tanpa container artikel &#8212; verifikasi &#x2014; selesai.</p>`,
];

let sink = 0;

// 1. Ferric Liquid Glass SDF optical displacement field generation (60 lens builds)
for (let round = 0; round < 12; round++) {
  for (const spec of FERRIC_LENS_SPECS) {
    const out = computeLensDisplacementField(
      spec.width,
      spec.height,
      spec.radius,
      spec.refractionHeight,
      spec.refractionAmount,
      spec.domeX,
      spec.domeY
    );
    sink += out.length;
  }
}

// 2. RAG memory filtering & MMR diversity selection (36 queries x 1,200 memories)
for (let round = 0; round < 6; round++) {
  for (const q of queries) {
    const top = filterRelevantMemories(memories, q, false);
    sink += top.length;
  }
}

// 3. HTML Fit-Markdown boilerplate extraction (48 pages)
for (let round = 0; round < 12; round++) {
  for (let i = 0; i < htmlPages.length; i++) {
    const md = extractFitMarkdownContent(htmlPages[i], `https://example.test/doc-${i}`);
    sink += md.length;
  }
}

console.log(`workload_complete sink=${sink}`);

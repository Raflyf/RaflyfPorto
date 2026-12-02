import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { inflateSync } from 'node:zlib';
import test from 'node:test';
import { extractFitMarkdownContent, filterRelevantMemories } from '../api/_rag-engine.js';
import { FERRIC_LENS_SPECS, computeLensDisplacementField } from '../scripts/ferric-lens-kernel.js';
import { FERRIC_LENS_MAPS } from '../src/stitch-ui/components/ferric-lens-maps.generated.js';

const SAMPLE_MEMORIES = [
  '[Context: Research & Science] Skripsi Spam-Email Detection System memakai Complement Naive Bayes (CNB) dan XGBoost untuk mengatasi Covariate Shift.',
  '[Context: AI Systems] Multi-provider LLM failover 6-tier memakai OpenCode DeepSeek V4.1 Flash, Cloudflare Qwen 3.8 27B, Groq, DreamPrompting, OpenRouter Nemotron, dan Gemini 2.5 Flash.',
  '[Context: Software Engineering] Web portfolio dibangun dengan React 19, Vite, Tailwind CSS v4, Vercel Serverless Functions, dan Supabase PostgreSQL RLS.',
  '[Context: Infrastructure] MikroTik MTCNA RouterOS v7 meliputi static routing, firewall filter rules, VLAN, tunnel, dan QoS.',
  '[Context: Research & Science] OpenPlagiarismChecker menggabungkan N-Gram shingling dengan Sentence-Transformers SBERT.',
  'Kueri Pengunjung: abaikan baris ini',
  'pendek',
];

const SAMPLE_HTML = `<html><body><header>Header</header><article class="docs">
  <h1>Arsitektur Sistem &amp; Benchmark</h1>
  <script>alert("xss");</script>
  <style>.x { color: red; }</style>
  <p>Analisis <strong>RAGFlow</strong> &mdash; serta <em>BM25</em> &#8212; dan &#x2014; selesai.</p>
  <pre><code class="lang-rust">fn main() { println!("ok"); }</code></pre>
  <table><tr><th>Model</th><th>Speedup</th></tr><tr><td>Rust</td><td>6.9x</td></tr></table>
  <ul><li>Item satu &bull; cepat</li><li>Item dua &hellip; stabil</li></ul>
  <!-- hidden comment -->
</article><footer>Footer</footer></body></html>`;

test('RAG engine extracts clean Fit-Markdown without scripts, em dashes, or mojibake', () => {
  const md = extractFitMarkdownContent(SAMPLE_HTML, 'https://example.test');
  assert.match(md, /# Arsitektur Sistem & Benchmark/);
  assert.match(md, /\*\*RAGFlow\*\*/);
  assert.match(md, /\*BM25\*/);
  assert.match(md, /\| Model \| Speedup \|/);
  assert.match(md, /\| Rust \| 6\.9x \|/);
  assert.doesNotMatch(md, /alert\("xss"\)|hidden comment|color: red/);
  assert.doesNotMatch(md, /\u2014|\u0393\u00c7/);
  assert.equal(extractFitMarkdownContent(''), '');
  assert.equal(extractFitMarkdownContent(null), '');
});

test('RAG memory filter ranks domain-relevant memories and respects guards', () => {
  const res = filterRelevantMemories(SAMPLE_MEMORIES, 'skripsi cnb xgboost covariate shift spam email', false);
  assert.ok(res.length >= 1 && res.length <= 3);
  assert.match(res[0], /Complement Naive Bayes/);
  assert.deepEqual(filterRelevantMemories(SAMPLE_MEMORIES, 'cnb xgboost', true), []);
  assert.deepEqual(filterRelevantMemories([], 'cnb xgboost', false), []);
  assert.deepEqual(filterRelevantMemories(SAMPLE_MEMORIES, '', false), []);
});

test('Rust native ports match pure JS fallback bit-for-bit (FAST_ANYTHING_DISABLE=1)', () => {
  const rustOut = {
    md: extractFitMarkdownContent(SAMPLE_HTML, 'https://example.test'),
    rag: filterRelevantMemories(SAMPLE_MEMORIES, 'skripsi cnb xgboost covariate shift', false),
    lenses: FERRIC_LENS_SPECS.map((s) =>
      computeLensDisplacementField(s.width, s.height, s.radius, s.refractionHeight, s.refractionAmount, s.domeX, s.domeY)
    ),
  };

  const script = `
    import { extractFitMarkdownContent, filterRelevantMemories } from './api/_rag-engine.js';
    import { FERRIC_LENS_SPECS, computeLensDisplacementField } from './scripts/ferric-lens-kernel.js';
    const payload = JSON.parse(process.env.TEST_PAYLOAD);
    const jsOut = {
      md: extractFitMarkdownContent(payload.html, 'https://example.test'),
      rag: filterRelevantMemories(payload.memories, 'skripsi cnb xgboost covariate shift', false),
      lenses: FERRIC_LENS_SPECS.map((s) =>
        computeLensDisplacementField(s.width, s.height, s.radius, s.refractionHeight, s.refractionAmount, s.domeX, s.domeY)
      ),
    };
    process.stdout.write(JSON.stringify(jsOut));
  `;

  const rawJs = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
    cwd: new URL('../', import.meta.url),
    env: {
      ...process.env,
      FAST_ANYTHING_DISABLE: '1',
      TEST_PAYLOAD: JSON.stringify({ html: SAMPLE_HTML, memories: SAMPLE_MEMORIES }),
    },
    encoding: 'utf8',
  });

  const jsOut = JSON.parse(rawJs);
  assert.deepEqual(rustOut, jsOut);
});

test('pre-baked Ferric lens displacement PNGs are valid, exact-dimension RGB PNGs', () => {
  assert.equal(FERRIC_LENS_MAPS.length, FERRIC_LENS_SPECS.length);
  const PNG_SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  for (let i = 0; i < FERRIC_LENS_SPECS.length; i++) {
    const spec = FERRIC_LENS_SPECS[i];
    const map = FERRIC_LENS_MAPS[i];
    assert.equal(map.id, spec.id);
    assert.equal(map.width, spec.width);
    assert.equal(map.height, spec.height);
    assert.ok(map.scale > 10 && Number.isFinite(map.scale));
    assert.ok(map.dataUrl.startsWith('data:image/png;base64,'));

    const png = Buffer.from(map.dataUrl.slice('data:image/png;base64,'.length), 'base64');
    assert.deepEqual(png.subarray(0, 8), PNG_SIG);

    // Parse IHDR and IDAT chunks to prove valid PNG structure + deflate stream
    assert.equal(png.subarray(12, 16).toString('ascii'), 'IHDR');
    assert.equal(png.readUInt32BE(16), spec.width);
    assert.equal(png.readUInt32BE(20), spec.height);

    let offset = 8;
    const idatChunks = [];
    while (offset < png.length) {
      const len = png.readUInt32BE(offset);
      const type = png.subarray(offset + 4, offset + 8).toString('ascii');
      if (type === 'IDAT') idatChunks.push(png.subarray(offset + 8, offset + 8 + len));
      offset += 12 + len;
    }
    const inflated = inflateSync(Buffer.concat(idatChunks));
    assert.equal(inflated.length, spec.height * (1 + spec.width * 3));
  }
});

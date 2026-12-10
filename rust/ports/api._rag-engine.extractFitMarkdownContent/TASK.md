# Port `api._rag-engine.extractFitMarkdownContent` to Rust

You're in a Rust crate (napi-rs) fast-anything generated for this: `D:\code\project\portofolio landing page\.fast\ports\api._rag-engine.extractFitMarkdownContent`.
Write `extractFitMarkdownContent` in `src/lib.rs` so it behaves **exactly** like the JavaScript below, and runs fast.
Only edit files in this folder. Don't touch the JavaScript project.

## The original (api/_rag-engine.js:9)

```js
export function extractFitMarkdownContent(rawHtml, sourceUrl = '') {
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
    const cells = [];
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

  const entityMap = {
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
```

## Real calls

fast-anything recorded 39 real calls (out of 48 while the app ran). A few:

```
extractFitMarkdownContent("<html><body><header>Header</header><article class=\"docs\">\n  <section>\n    <h2>…  ->  "## Multi-Tier RAG & Failover Architecture\nSistem **RAGFlo…
extractFitMarkdownContent("<html><body><nav>Nav</nav><main>\n  <section>\n    <h2>Multi-Tier RAG &amp; Failov…  ->  "## Multi-Tier RAG & Failover Architecture\nSistem **RAGFlo…
extractFitMarkdownContent("<html><body><div class=\"markdown-body\">\n  <section>\n    <h2>Multi-Tier RAG &am…  ->  "## Multi-Tier RAG & Failover Architecture\nSistem **RAGFlo…
extractFitMarkdownContent("<p>Ringkasan singkat &mdash; tanpa container artikel &#8212; verifikasi &#x2014; s…  ->  "Ringkasan singkat - tanpa container artikel - verifikasi -…
extractFitMarkdownContent("<html><body><nav>Nav</nav><main>\n  <section>\n    <h2>Multi-Tier RAG &amp; Failov…  ->  "## Multi-Tier RAG & Failover Architecture\nSistem **RAGFlo…
extractFitMarkdownContent("<html><body><div class=\"markdown-body\">\n  <section>\n    <h2>Multi-Tier RAG &am…  ->  "## Multi-Tier RAG & Failover Architecture\nSistem **RAGFlo…
extractFitMarkdownContent("<p>Ringkasan singkat &mdash; tanpa container artikel &#8212; verifikasi &#x2014; s…  ->  "Ringkasan singkat - tanpa container artikel - verifikasi -…
extractFitMarkdownContent("<html><body><header>Header</header><article class=\"docs\">\n  <section>\n    <h2>…  ->  "## Multi-Tier RAG & Failover Architecture\nSistem **RAGFlo…
```

9 more recorded calls are held out: verify checks them too and reports a mismatch there without the values.

## Rules

- Same result for every input, edge cases included: empty input, zero, negatives, NaN and infinity, non-ASCII text, very long input. verify tests these too.
- JavaScript strings are UTF-16: `.length`, indexing and `charCodeAt` count UTF-16 code units. Use `s.encode_utf16()` for anything index- or length-based (bytes are fine after checking `is_ascii()`).
- JavaScript numbers are f64. Integer math is exact only up to 2^53; use `f64` unless the values are clearly small integers.
- Numbers must match within 1e-9 of their size (or of the largest value in the same array), and zeros keep their sign: -0 is not 0. Keep the same order of float operations.
- `.sum()` of an empty float iterator is -0.0 in Rust: start float sums with `fold(0.0, |a, x| a + x)`.
- Where JavaScript throws, return `Err(Error::from_reason(...))`.
- Each call crosses from JavaScript into Rust: keep conversions cheap, don't clone big inputs.
- Make it fast: no needless allocation, borrow, `with_capacity`, fast paths for common cases.
- Keep `#[napi(js_name = "extractFitMarkdownContent", catch_unwind)]` as it is.
- Note: no TypeScript types, types are inferred from recorded calls.

## Check

Run `cargo check` here. Then fast-anything builds the crate in release mode and replays all 48 recorded calls against it
(`fast-anything verify api._rag-engine.extractFitMarkdownContent`).

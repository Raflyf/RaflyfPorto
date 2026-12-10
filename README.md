<p align="center">
  <img src="public/favicon.svg" alt="Rafly Firmansyah Portfolio" width="88" height="88">
</p>

<h1 align="center">Rafly Firmansyah - Portfolio &amp; AI Developer Lab</h1>

<p align="center">
  <strong>Editorial dark-mode software engineering portfolio, interactive multi-provider AI Lab terminal, and private observability dashboard.</strong><br>
  Live at <a href="https://raflyf.vercel.app/">raflyf.vercel.app</a> · Case Study at <a href="https://raflyf.vercel.app/contoh-portfolio-react-tailwind">/contoh-portfolio-react-tailwind</a>
</p>

<p align="center">
  <a href="https://raflyf.vercel.app/"><img src="https://img.shields.io/badge/Vercel-Production%20Ready-0B0A09?style=flat&logo=vercel&logoColor=ECE7DD" alt="Vercel Production"></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19-D97757?style=flat&logo=react&logoColor=1A0C06" alt="React 19"></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript"></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind%20CSS-v4-0B0A09?style=flat&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS v4"></a>
  <a href="https://www.rust-lang.org/"><img src="https://img.shields.io/badge/Rust-napi--rs-A3B18A?style=flat&logo=rust&logoColor=0B0A09" alt="Rust napi-rs"></a>
  <a href="tests/"><img src="https://img.shields.io/badge/Tests-120%20Passing-A3B18A?style=flat" alt="120 Tests Passing"></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-MIT-586575?style=flat" alt="MIT License"></a>
</p>

<p align="center">
  <a href="#overview">Overview</a> ·
  <a href="#preview">Preview</a> ·
  <a href="#features">Features</a> ·
  <a href="#design-identity">Design Identity</a> ·
  <a href="#serverless-apis">Serverless APIs</a> ·
  <a href="#tech-stack">Tech Stack</a> ·
  <a href="#project-structure">Project Structure</a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="#environment-variables">Environment</a> ·
  <a href="#security--seo">Security &amp; SEO</a> ·
  <a href="#deploy-to-vercel">Vercel Deploy</a> ·
  <a href="#license">License</a>
</p>

---

## Overview

**RaflyfPorto** is the production portfolio and interactive engineering lab for **Rafly Firmansyah** ([@Raflyf](https://github.com/Raflyf)) - Bachelor of Informatics graduate (UBSI, GPA 3.93/4.00), BNSP-certified Program Analyst, and AI Application & Software Engineer.

Beyond presenting 11 active software builds (including [LivelyDesk](https://github.com/Raflyf/LivelyDesk), [Ferric](https://github.com/Raflyf/Ferric), [WallpaperLive](https://github.com/Raflyf/WallpaperLive), [TransparentBar](https://github.com/Raflyf/TransparentBar), [FreeAiBot](https://github.com/Raflyf/FreeAiBot), and [OpenPlagiarismChecker](https://github.com/Raflyf/OpenPlagiarismChecker)) and 10 verified technical credentials, the repository ships a full-stack serverless architecture on Vercel and Supabase:

1. **Editorial Portfolio & Scroll-Craft (`/`):** High-contrast warm obsidian layout with demand-driven `HeroMagneticGrid` canvas, synchronized `HeroDeck` spotlight, sticky scroll-scrubbed project showcase across desktop and mobile, bilingual ID/EN support, and build-time SSR prerendering.
2. **Interactive AI Lab Terminal (`/api/chat`):** Multi-provider LLM gateway synchronized with FreeAiBot's 6-tier cloud failover matrix plus optional self-hosted Local AI VPS, ground-truth portfolio retrieval, DNS-pinned web RAG, and persistent per-session memory.
3. **Observability & RAG Dashboard (`/dashboard`):** Fail-closed administrative console protected by `scrypt` Master PIN verification, atomic session rotation, 6-digit Email OTP PIN recovery via Resend, live telemetry charts, and Long-Term RAG Memory inspection.
4. **First-Party Direct Contact (`/api/contact`):** Same-origin email delivery powered by Resend (`reply_to` enabled, HTML-escaped body, honeypot trap, and distributed per-IP rate limiting) with instant WhatsApp fallback.
5. **Technical Case Study (`/contoh-portfolio-react-tailwind`):** Standalone SEO-indexed breakdown covering architecture, desktop/mobile captures, bundle strategy, and live source references.

---

## Preview

| Desktop (`1440px`) | Mobile (`390px`) |
| :---: | :---: |
| <img src="public/assets/portfolio-desktop.webp" alt="Rafly Firmansyah Portfolio Desktop View" width="560"> | <img src="public/assets/portfolio-mobile.webp" alt="Rafly Firmansyah Portfolio Mobile View" width="210"> |

---

## Features

### Editorial UI & Motion
- **Demand-Driven Interactive Canvas:** `HeroMagneticGrid` runs strictly on pointer interaction and rests at 0% idle CPU when inactive or backgrounded.
- **Scroll-Craft Project Showcase:** Sticky viewport project scrubbing synchronized with `Lenis` smooth scrolling on both desktop and mobile viewports, plus zero-glitch category filter re-anchoring (`All`, `Web Systems`, `Rust & Tools`, `AI & Machine Learning`).
- **Synchronized Hero Deck:** Progress bar and slide transitions run from a single CSS `animationend` clock with clean mouse-hover, keyboard `:focus-visible`, and `document.hidden` pause/resume.
- **GPU Compositor Reveals:** Bidirectional transform-only scroll reveals, route transition staging, and interactive modal/dropdown portals with zero layout shift.
- **Bilingual Content (ID / EN):** Instant Indonesian and English switching across sections, showcase copy, terminal prompts, and dashboard labels.

### AI Lab Terminal
- **6-Tier Cloud Failover + Optional Local AI VPS:** Automatic model racing and failover across OpenCode, Cloudflare Workers AI, Groq, DreamPrompting, OpenRouter, and Google Gemini, with key rotation and quota awareness.
- **Ground-Truth Portfolio Context:** Queries about projects, research, education, and certifications resolve directly from verified structured data (`src/data.ts`).
- **Real-Time Web RAG:** Live URL fetching protected by DNS-pinned SSRF validation (`api/_public-fetch.ts`) and Fit-Markdown extraction (`api/_rag-engine.ts`), optionally accelerated by Rust `napi-rs` modules (`rust/ports/`) with transparent TypeScript fallback.
- **Session-Isolated Memory:** Visitor conversation history is bound to server-signed `HttpOnly` cookies; shared knowledge writes require verified admin sessions.

### Admin Observability Dashboard
- **Layered PIN & OTP Security:** Master PINs are derived with `scrypt` (`N=32768, r=8, p=3`) and random salts; active sessions are stored strictly as SHA-256 hashes with atomic Compare-And-Swap (CAS) updates in Supabase.
- **Email OTP Recovery:** 6-digit CSPRNG recovery codes dispatched via Resend (`/api/admin-otp`) with 10-minute TTL, 5-attempt lockout, 5-minute delivery cooldown, and global daily cap.
- **Private Telemetry & Export:** Public reads on telemetry and memories are blocked at the PostgreSQL RLS layer; authenticated admins can inspect live traffic charts, RAG knowledge records, and export sanitized JSON/CSV logs protected against spreadsheet formula injection.

---

## Design Identity

The interface follows a matte editorial palette built for WCAG 2.2 AA legibility (`4.5:1+` contrast) with restrained terracotta focal points and sage secondary indicators:

| Role | Name | Hex Code | Usage |
| :--- | :--- | :--- | :--- |
| **Background** | Matte Obsidian | `#0B0A09` | Primary page canvas and hero backdrop |
| **Surface** | Warm Charcoal | `#141210` / `#1B1916` | Elevated cards, terminal frame, and modal panels |
| **Foreground** | Warm Parchment | `#ECE7DD` | Primary headings, display type, and high-contrast ink |
| **Muted Ink** | Warm Stone | `#C2BBB0` / `#9E978C` | Secondary body copy, metadata labels, and subtle captions |
| **Primary Accent** | Terracotta | `#D97757` / `#E6957A` | Primary CTAs, active nav pills, deck progress, and focal highlights |
| **Secondary Accent** | Muted Sage | `#A3B18A` | Experience timeline markers, live telemetry states, and WhatsApp accents |

**Typography:** `Bricolage Grotesque` (display headings), `Plus Jakarta Sans` (body and interface copy), and `JetBrains Mono` (metrics, timestamps, and terminal output).

---

## Serverless APIs

All backend endpoints run under `api/` on Vercel Node.js `24.x` (and locally via the Vite dev/preview API middleware in `vite.config.ts`):

| Endpoint | Method | Purpose | Protection |
| :--- | :--- | :--- | :--- |
| `/api/chat` | `GET`, `POST` | AI Lab gateway, 6-tier LLM failover, live web RAG, session memory | CORS allowlist, signed `HttpOnly` session cookie, SSRF gate, rate limits |
| `/api/contact` | `POST` | First-party direct message delivery to inbox via Resend | CORS allowlist, 8 KB JSON cap, honeypot, HTML escaping, 3 req / 10 min IP limit |
| `/api/admin-otp` | `POST` | Master PIN verification, PIN rotation, Email OTP send & reset, logout | `scrypt`, CAS updates, per-IP + global rate limits, 5-attempt OTP cap |
| `/api/dashboard-data` | `GET` | Private telemetry events, AI status metrics, and RAG memory entries | `X-Admin-Token` / `Bearer` hashed session validation, `no-store` headers |
| `/api/save-memory` | `POST` | Curated shared RAG knowledge ingestion | Admin session required (`requireAdmin`), JSON schema validation |
| `/api/github-stars` | `GET` | Synchronized public GitHub repository star counts | Read-only public GitHub proxy with safe fallback |

---

## Tech Stack

- **Frontend:** [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) (strict mode)
- **Bundler:** [Vite 8](https://vite.dev/) + Rolldown + build-time static prerendering (`scripts/prerender.ts`)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) + custom design tokens (`src/flat-landing/flat.css`)
- **Motion & Scrolling:** [Lenis](https://lenis.darkroom.engineering/) (lazy-loaded on desktop) + GPU compositor CSS keyframes + [Framer Motion](https://motion.dev/)
- **Data Visualization:** [Chart.js](https://www.chartjs.org/) (`react-chartjs-2`)
- **Native Acceleration:** [Rust](https://www.rust-lang.org/) (`napi-rs` ports for Ferric lens kernel and RAG engine, with automatic TypeScript fallback)
- **Backend & Storage:** [Vercel Serverless Functions](https://vercel.com/docs/functions) (Node.js `24.x`) + [Supabase PostgreSQL](https://supabase.com/) (RLS) + [Resend](https://resend.com/)
- **Testing:** Built-in `node:test` runner (`120` unit, security, SSRF, SEO, and performance regression tests)

---

## Project Structure

```text
.
├── api/                    # Vercel Serverless Functions (chat, contact, admin-otp, dashboard-data, etc.)
├── database/               # Supabase PostgreSQL schema, RLS policies, and memory migrations
├── native/lib/             # Optional compiled Rust napi-rs .node binaries (TS fallback automatic)
├── public/                 # Static assets (favicon, og-cover.jpg, portfolio WebP captures, sitemap, case study)
├── rust/ports/             # Rust crates for compute-heavy RAG extraction and lens displacement kernels
├── scripts/                # Build scripts (build-ferric-lenses.ts, build-rust.ts, prerender.ts)
├── src/
│   ├── flat-landing/       # Main editorial landing page, HeroMagneticGrid, and flat.css design system
│   ├── components/         # Interactive TerminalAI, Reveal, and shared UI primitives
│   ├── pages/              # Admin observability Dashboard and route views
│   ├── context/            # Bilingual LanguageContext (ID/EN)
│   ├── lib/                # Telemetry client, shared scroll-spy, Lenis wrapper, router helpers
│   └── data.ts             # Ground-truth profile, 11 projects, 10 certificates, and timeline registry
├── tests/                  # 120 automated node:test specs (security, auth, SSRF, contact, SEO, performance)
├── package.json            # Scripts, dependencies, and Node.js 24.x runtime alignment
├── vercel.json             # Production rewrites, CSP/security headers, legacy domain 301 redirect
└── vite.config.ts          # Vite 8 config + local Vercel API dev/preview middleware
```

---

## Quick Start

**Prerequisites:** [Node.js 24.x LTS](https://nodejs.org/) (native TypeScript type stripping for scripts and `node:test`) and npm. A Rust toolchain (`cargo`) is optional and only required if rebuilding native `.node` artifacts via `npm run build:rust`.

```bash
# 1. Clone the repository
git clone https://github.com/Raflyf/RaflyfPorto.git
cd RaflyfPorto

# 2. Install dependencies
npm install

# 3. Configure local environment variables
cp .env.example .env.local
# Populate Supabase, Resend, and AI provider keys in .env.local

# 4. Start the local development server (frontend + local /api/* middleware)
npm run dev
```

The development server runs at `http://localhost:5173`.

### Verification & Production Commands

```bash
npm run typecheck   # Strict TypeScript check (tsc --noEmit)
npm run build       # Build Ferric lenses, Vite production bundle, and SSR prerender into dist/
npm run preview     # Preview dist/ locally with live /api/* middleware
npm test            # Execute full 120-test suite (auth, SSRF, contact, SEO, punctuation, render)
npm run build:rust  # Optional: recompile Rust napi-rs modules into native/lib/
```

---

## Environment Variables

Configure these keys in `.env.local` for local development and in **Vercel Project Settings > Environment Variables** for production. See [.env.example](.env.example) for the complete AI failover matrix template.

### Client Variables (`VITE_` prefix)

| Variable | Description |
| :--- | :--- |
| `VITE_SUPABASE_URL` | Supabase project URL used for public client telemetry logging. |
| `VITE_SUPABASE_ANON_KEY` | Public anon key restricted by PostgreSQL RLS to `INSERT`-only on `portfolio_telemetry`. |

### Server Variables (Private - Never Exposed to Client)

| Variable | Description |
| :--- | :--- |
| `SUPABASE_URL` | Supabase project URL for serverless API functions. |
| `SUPABASE_SERVICE_ROLE_KEY` | Private service role key used strictly inside `api/` for admin auth, rate limits, and private reads. |
| `RESEND_API_KEY` | Resend sending API key powering both `/api/contact` direct messages and `/api/admin-otp` PIN recovery. |
| `RESEND_FROM` | Sender address for transactional emails (defaults to `onboarding@resend.dev`). |
| `ALLOWED_ORIGIN` | Canonical production origin (`https://raflyf.vercel.app`) enforced by CORS checks. |
| `OPENCODE_KEYS`, `CLOUDFLARE_KEYS`, `GROQ_KEYS`, `DREAMPROMPTING_KEYS`, `OPENROUTER_KEYS`, `GEMINI_KEYS` | Multi-provider LLM failover keys for `/api/chat`. |

---

## Security & SEO

### Application Security
- **Fail-Closed Access Control:** Missing credentials, invalid origins, malformed JSON, or upstream database failures return explicit `400`/`401`/`403`/`502`/`503` responses without silently degrading to unauthenticated success.
- **Zero-Trust Auth & Rate Limiting:** Admin PIN verification, OTP consumption, and logout execute atomic CAS writes on `admin_auth_config`, while distributed per-IP and global quotas persist in Supabase `rate_limits`.
- **SSRF & Content Protection:** Outbound RAG fetches validate DNS records before opening sockets, pin resolved IPs without weakening TLS/SNI verification, and enforce strict byte/time caps. Production CSP blocks inline scripts (`script-src 'self'`), wildcard Supabase origins, and untrusted frame embedding (`frame-ancestors 'self'`).

### Search Visibility & Prerendering
- **Build-Time Static HTML (`scripts/prerender.ts`):** `npm run build` prerenders the portfolio snapshot directly into `dist/index.html` so crawlers and initial paint receive full headings, bio, project links, and structured metadata before JavaScript hydrates.
- **Canonical & Structured Metadata:** Configured with canonical links, `og-cover.jpg` (`1200x630`), JSON-LD (`WebSite`, `ProfilePage`, `ItemList`), `public/robots.txt`, and `public/sitemap.xml` covering `/` and `/contoh-portfolio-react-tailwind`.
- **Legacy Domain Continuity:** Requests to the previous domain (`raflyfirmansyah-portofolio.vercel.app`) issue path-preserving `301` redirects to `https://raflyf.vercel.app/`, while `/dashboard` serves `X-Robots-Tag: noindex` and unknown paths return real `404` status codes.

---

## Deploy to Vercel

1. Connect `Raflyf/RaflyfPorto` to Vercel with Production Branch set to `main`.
2. Use the **Vite** framework preset, build command `npm run build`, output directory `dist`, and Node.js version `24.x`.
3. Add required server and client environment variables in **Project Settings > Environment Variables**.
4. Push to `main` and verify deployment readiness along with `/api/chat`, `/api/contact`, and `/api/admin-otp` health checks.

---

## License

This project is licensed under the [MIT License](https://opensource.org/licenses/MIT).

Copyright (c) 2026 **Rafly Firmansyah**. All rights reserved.

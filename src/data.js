/**
 * ============================================================================
 * RAFLY FIRMANSYAH - CENTRAL DATA STORE (BILINGUAL ID / EN)
 * Projects from GitHub (@Raflyf) & Authentic Certificates Registry
 * ============================================================================
 */

export const DEVELOPER_PROFILE_I18N = {
  id: {
    name: "Rafly Firmansyah",
    handle: "@Raflyf",
    title: "Software & AI Application Engineer",
    degree: "Program Sarjana (S1) Informatika (IPK 3.93/4.00)",
    institution: "Universitas Bina Sarana Informatika (UBSI), Sukabumi",
    location: "Cianjur / Sukabumi, Indonesia",
    status: "Tersedia untuk proyek & kolaborasi AI/ML",
    bio: "Lulusan Program Sarjana (S1) Informatika di Universitas Bina Sarana Informatika (UBSI) dengan IPK 3.93/4.00 dan Software & AI Application Engineer. Berfokus pada integrasi multi-provider LLM, riset kecerdasan buatan (NLP, Machine Learning, Computer Vision), aplikasi desktop native Rust, arsitektur jaringan MikroTik (MTCNA), serta sistem web modern yang cepat dan mengutamakan privasi.",
    github: "https://github.com/Raflyf",
    email: "raflyfirmansyah02@gmail.com",
    whatsapp: "08991333323",
    whatsappUrl: "https://wa.me/628991333323",
    repoUrl: "https://github.com/Raflyf/RaflyfPorto"
  },
  en: {
    name: "Rafly Firmansyah",
    handle: "@Raflyf",
    title: "Software & AI Application Engineer",
    degree: "B.Sc. in Informatics (GPA 3.93/4.00)",
    institution: "Bina Sarana Informatika University (UBSI), Sukabumi",
    location: "Cianjur / Sukabumi, Indonesia",
    status: "Available for projects & AI/ML collaborations",
    bio: "B.Sc. in Informatics graduate from Bina Sarana Informatika University (UBSI) with a 3.93/4.00 GPA and Software & AI Application Engineer. Focused on multi-provider LLM systems, artificial intelligence research (NLP, Machine Learning, Computer Vision), native Rust Windows applications, MikroTik networking (MTCNA), and fast privacy-first web systems.",
    github: "https://github.com/Raflyf",
    email: "raflyfirmansyah02@gmail.com",
    whatsapp: "08991333323",
    whatsappUrl: "https://wa.me/628991333323",
    repoUrl: "https://github.com/Raflyf/RaflyfPorto"
  }
};

export const PROJECTS_DATA_I18N = {
  id: [
    {
      id: "open-plagiarism-checker",
      title: "OpenPlagiarismChecker",
      category: "ai-ml",
      categoryLabel: "AI / NLP Research",
      badge: "Open Source Engine",
      description: "Mesin pemeriksa kesamaan teks akademik lokal mengutamakan privasi. Menggabungkan 5-word N-Gram Shingling dan Multilingual Sentence Transformers untuk deteksi kecocokan persis dan parafrasa kontekstual.",
      longDescription: "OpenPlagiarismChecker adalah mesin riset pemeriksa kesamaan dokumen lokal yang memproses file PDF, DOCX, dan TXT secara terisolasi. Sistem merujuk silang dokumen ke lebih dari 15 pangkalan data akademik terbuka (GARUDA, Indonesia OneSearch/Neliti, BASE, OpenAlex, Semantic Scholar) dengan perbandingan struktural dan semantik transparan.",
      keyFeatures: [
        "5-Word N-Gram Shingling untuk pencocokan teks persis",
        "Multilingual Sentence Transformers untuk deteksi parafrasa",
        "Ekstraksi teks otomatis dari file PDF, DOCX, dan TXT",
        "Pencarian konkuren ke 15+ basis data literatur riset publik",
        "Arsitektur terisolasi lokal demi keamanan dan privasi data dokumen"
      ],
      techStack: ["Python", "Flask", "PyTorch", "Sentence-Transformers", "N-Gram", "Web Scraping"],
      githubUrl: "https://github.com/Raflyf/OpenPlagiarismChecker",
      demoUrl: null,
      stars: 4
    },
    {
      id: "spam-email-classifier",
      title: "Spam-Email Detection System",
      category: "ai-ml",
      categoryLabel: "Machine Learning",
      badge: "Skripsi / ML Research",
      description: "Aplikasi web evaluasi dan klasifikasi email spam berbasis Machine Learning. Membandingkan performa Complement Naive Bayes (CNB) vs XGBoost dengan penerapan Domain Adaptation untuk mengatasi fenomena Concept Drift pada dataset email modern.",
      longDescription: "Aplikasi web penelitian untuk mengklasifikasikan email spam vs ham yang dibangun dengan Flask dan antarmuka web modern. Mengkomparasikan Complement Naive Bayes (CNB) yang dirancang khusus untuk dataset teks tidak seimbang dengan XGBoost, dilengkapi metode Domain Adaptation untuk memitigasi Concept Drift, pengujian massal via file .csv, serta visualisasi Confusion Matrix interaktif.",
      keyFeatures: [
        "Komparasi performa: Complement Naive Bayes (CNB) vs XGBoost",
        "Penerapan Domain Adaptation dalam mengatasi fenomena Concept Drift",
        "Mode evaluasi batch dataset via file .csv untuk pengujian massal",
        "Tuning fleksibel rasio kelas data (10:90 hingga 90:10)",
        "Visualisasi interaktif Confusion Matrix, Precision, Recall, & F1-Score"
      ],
      techStack: ["Python", "Scikit-Learn", "XGBoost", "Flask", "Pandas", "Chart.js"],
      githubUrl: "https://github.com/Raflyf/Spam-Email",
      demoUrl: null,
      stars: 1
    },
    {
      id: "solar-system",
      title: "Tata Surya 3D - Simulasi Skala 1:1",
      category: "tools",
      categoryLabel: "Computational Astronomy / WebGL",
      badge: "Real-Scale NASA Simulation",
      description: "Simulator tata surya 3D berskala 1:1 sebenarnya dengan tekstur asli NASA/USGS/Hubble. Dilengkapi dengan efemeris JPL terverifikasi untuk pergerakan benda langit yang akurat.",
      longDescription: "Proyek edukasi astronomi berbasis three.js yang memodelkan Matahari, 8 planet, 12 satelit alami, cincin Saturnus ber-Divisi Cassini, sabuk asteroid 2.400 batuan, serta Bima Sakti nyata sebagai latar. Seluruh jarak dan radius memakai skala 1:1 tanpa pembesaran - diverifikasi langsung terhadap JPL Horizons, IAU WGCCRE, dan katalog HYG v3.8. Posisi planet cocok dalam selisih 0,0005°–0,15°, Bulan dalam 3–13 detik busur, dan 16 gerhana terdeteksi penuh vs katalog NASA.",
      keyFeatures: [
        "Skala 1:1 murni tanpa pembesaran - verifikasi terukur vs JPL Horizons (selisih sudut 0,0005°–0,15°)",
        "Tekstur permukaan asli NASA/USGS/Hubble resolusi tinggi + normal map relief kawah",
        "Shader khusus Bumi siang/malam dengan lampu kota & awan 8K bergerak",
        "Cincin Saturnus dengan Divisi Cassini (ketebalan, pencahayaan, bayangan planet)",
        "Efemeris Keplerian valid 1800–2050 + resonansi Laplace Io-Europa-Ganymede (simpangan maks 0,018°)",
        "Tur terpandu keliling tata surya dengan navigasi ruang angkasa"
      ],
      techStack: ["JavaScript ES Modules", "Three.js", "GLSL Shader", "JPL Horizons DE441", "IAU WGCCRE 2015", "Katalog HYG v3.8", "Node.js Build Pipeline"],
      githubUrl: "https://github.com/Raflyf/solar_system",
      demoUrl: "https://solarsystem3d-simulation.vercel.app/",
      stars: 1
    },
    {
      id: "chat-bot",
      title: "FreeAiBot (chat-bot)",
      category: "ai-ml",
      categoryLabel: "AI Agent & Multimodal",
      badge: "WhatsApp & Telegram Agent",
      description: "Asisten AI multimodal 24/7 di WhatsApp dan Telegram dengan rantai failover 6-tier Cloud LLM + opsional Self-Hosted Local AI VPS, transkripsi Whisper STT, balasan suara TTS, dan analisis dokumen.",
      longDescription: "FreeAiBot adalah agen kecerdasan buatan multimodal mandiri yang beroperasi 24/7 di WhatsApp (Baileys & Meta Cloud API) serta Telegram Bot API dengan backend TypeScript, Vercel Serverless, dan Supabase PostgreSQL. Dilengkapi rantai failover otomatis 6-tier Cloud (OpenCode Inference, Cloudflare Workers AI, Groq, DreamPrompting, OpenRouter, Google Gemini) plus dukungan opsional Self-Hosted Local AI VPS (Ternary Bonsai 2 9B), memori percakapan kontekstual dengan koreksi /salah, transkripsi suara Whisper STT, balasan suara Supertonic 3 / Gemini TTS, serta ekspor dataset fine-tuning JSONL/CSV.",
      keyFeatures: [
        "Rantai failover 6-tier Cloud LLM (OpenCode, Cloudflare, Groq, DreamPrompting, OpenRouter, Gemini) + Local AI VPS opsional",
        "Multimodal lengkap: gambar Vision, dokumen PDF/Word, transkripsi Whisper STT, dan balasan suara TTS",
        "Pipeline ekspor dataset prompt-completion (JSONL/CSV) siap pakai untuk fine-tuning LLM",
        "Memori percakapan berkelanjutan lintas sesi dengan perintah koreksi interaktif /salah",
        "Observabilitas kuota live per-key, cooldown adaptif, dan dashboard telemetri Supabase PostgreSQL"
      ],
      techStack: ["TypeScript", "Vercel Serverless", "Supabase PostgreSQL", "WhatsApp Baileys", "Telegram API", "Whisper AI"],
      githubUrl: "https://github.com/Raflyf/chat-bot",
      demoUrl: "https://free-chatbot-ai.vercel.app",
      stars: 2
    },
    {
      id: "laser-pointer-ppt",
      title: "laser_pointer_PPT",
      category: "tools",
      categoryLabel: "Computer Vision / IoT",
      badge: "Interactive Remote",
      description: "Pengendali presentasi PowerPoint nirsentuh dari smartphone menggunakan sensor gyroscope dan touchpad web via WebSocket (Flask-SocketIO) dan PyAutoGUI.",
      longDescription: "Aplikasi yang mengubah laptop menjadi server presentasi dan smartphone menjadi touchpad serta laser pointer virtual di layar slide PowerPoint. Memanfaatkan DeviceOrientationEvent pada peramban mobile tanpa perlu memasang aplikasi tambahan pada handphone pengguna.",
      keyFeatures: [
        "Touchpad virtual dan sensor orientasi gyroscope mobile",
        "Transmisi real-time ultra-low-latency via Flask-SocketIO",
        "Sistem pairing cepat berbasis pemindaian QR-code lokal",
        "Keamanan akses dengan token dinamis (secrets.token_urlsafe)"
      ],
      techStack: ["Python", "Flask-SocketIO", "PyAutoGUI", "WebSockets", "JavaScript DeviceOrientation"],
      githubUrl: "https://github.com/Raflyf/laser_pointer_PPT",
      demoUrl: null,
      stars: 2
    },
    {
      id: "fotokita-blur",
      title: "FotoKitaBlur",
      category: "tools",
      categoryLabel: "Edge AI / Vision",
      badge: "Interactive Privacy",
      description: "Sistem deteksi gestur tangan realtime berbasis browser menggunakan MediaPipe Tasks Vision dan OpenCV untuk privasi kamera dan filter visual interaktif.",
      longDescription: "Aplikasi deteksi gestur tangan langsung di browser (Edge AI inference). Gestur dua jari (V-Sign) secara otomatis mendeteksi dan menyamarkan wajah demi privasi kamera, dilengkapi kamus gestur interaktif dan modul mandiri Python OpenCV.",
      keyFeatures: [
        "Deteksi landmark tangan dan wajah lokal via MediaPipe Tasks Vision",
        "Preservasi privasi: frame kamera diproses di sisi klien tanpa pengiriman data",
        "Kamus gestur interaktif terintegrasi",
        "Fallback mandiri menggunakan script CLI OpenCV"
      ],
      techStack: ["JavaScript", "MediaPipe Vision", "OpenCV", "Flask", "WebRTC"],
      githubUrl: "https://github.com/Raflyf/FotoKitaBlur",
      demoUrl: null,
      stars: 2
    },
    {
      id: "web-portofolio",
      title: "Bespoke Web Portfolio & AI Platform",
      category: "web",
      categoryLabel: "Frontend & Systems",
      badge: "Live Production",
      description: "Platform portofolio web modern dan riset interaktif. Dibangun dengan React 19, Vite, Tailwind CSS v4 (Liquid Glassmorphism), Vercel Serverless Functions, 6-Tier AI Gateway, dan Supabase Telemetry & RAG Memory.",
      longDescription: "Situs web portofolio profesional berarsitektur modern dengan integrasi AI interaktif dan prerender SSR statis. Menggabungkan frontend React 19 berkinerja tinggi, desain Liquid Glassmorphism 60fps, Terminal AI dengan rantai failover 6-tier Cloud + Local AI VPS, backend serverless Node.js di Vercel, serta dashboard observabilitas telemetri real-time di Supabase PostgreSQL.",
      keyFeatures: [
        "Arsitektur modern: React 19, Vite, Tailwind CSS v4, dan SSR Prerender instan",
        "Terminal AI interaktif dengan 6-Tier Cloud Failover + Local AI VPS & RAG Memory",
        "Backend serverless Vercel Node.js untuk inferensi multi-provider & pencarian live",
        "Database Supabase PostgreSQL untuk telemetri pengunjung dan audit observabilitas",
        "Desain Liquid Glassmorphism 60fps, Horizon Scrollytelling, dan kepatuhan WCAG 2.2 AA"
      ],
      techStack: ["React 19", "Vite", "Tailwind CSS", "Vercel Serverless", "Supabase PostgreSQL", "SSR Prerender"],
      githubUrl: "https://github.com/Raflyf/RaflyfPorto",
      demoUrl: "https://raflyf.vercel.app/",
      stars: 2
    },
    {
      id: "wallpaper-live",
      title: "WallpaperLive",
      category: "tools",
      categoryLabel: "Aplikasi Desktop Windows",
      badge: "Wallpaper Media Lokal",
      description: "Aplikasi Windows native untuk menjadikan video, GIF, dan gambar lokal sebagai wallpaper. Mendukung pengaturan per layar, kontrol FPS, dan jeda otomatis saat aplikasi fullscreen atau dimaksimalkan.",
      longDescription: "WallpaperLive memakai Rust, Win32, dan libmpv untuk memutar media lokal di desktop. Pengguna dapat mengatur wallpaper berbeda pada tiap layar, memilih media dari library thumbnail, serta mengatur FPS, penempatan, dan suara. Pemutaran dapat dijeda otomatis saat memakai baterai, sesi terkunci, atau aplikasi lain memenuhi layar. File media asli tetap tersimpan di lokasinya.",
      keyFeatures: [
        "Wallpaper video, GIF, dan gambar dari file lokal",
        "Pengaturan wallpaper terpisah untuk setiap layar",
        "Library thumbnail dengan pencarian dan filter folder",
        "Kontrol FPS, penempatan Fill/Fit, dan suara",
        "Jeda otomatis untuk fullscreen, baterai, dan sesi terkunci"
      ],
      techStack: ["Rust", "Win32", "libmpv", "D3D11"],
      githubUrl: "https://github.com/Raflyf/WallpaperLive",
      demoUrl: "https://livelydesk.vercel.app/wallpaperlive",
      stars: 2
    },
    {
      id: "transparent-bar",
      title: "TransparentBar",
      category: "tools",
      categoryLabel: "Utilitas Desktop Windows",
      badge: "Taskbar Transparan",
      description: "Utilitas Rust native yang membuat taskbar Windows 10 dan 11 transparan. Menyediakan connector gradasi yang mengikuti warna tepi jendela maximized, kontrol tray, dan startup opsional.",
      longDescription: "TransparentBar berjalan di system tray dan menangani taskbar legacy maupun XAML pada Windows x64. Connector opsional mencocokkan warna tepi jendela yang dimaksimalkan, sementara menu tray menyediakan pengaturan startup dan pemeriksaan rilis GitHub. Memilih Exit memulihkan tampilan taskbar yang tersimpan. Dukungan bergantung pada versi Windows dan konfigurasi taskbar.",
      keyFeatures: [
        "Transparansi taskbar Windows 10 dan 11 x64",
        "Connector gradasi mengikuti warna tepi jendela maximized",
        "Menu tray native dan startup saat sign-in yang opsional",
        "Pemeriksaan pembaruan melalui GitHub Releases",
        "Pemulihan tampilan taskbar saat memilih Exit"
      ],
      techStack: ["Rust", "Win32", "Windows XAML", "Inno Setup"],
      githubUrl: "https://github.com/Raflyf/TransparentBar",
      demoUrl: "https://livelydesk.vercel.app/transparentbar",
      stars: 1
    },
    {
      id: "livelydesk",
      title: "LivelyDesk",
      category: "web",
      categoryLabel: "Portal Produk Web",
      badge: "Desktop Suite Portal",
      description: "Portal produk web untuk ekosistem aplikasi desktop Rust (WallpaperLive, TransparentBar, dan Ferric) dengan pratinjau interaktif, bahasa ID/EN, tema terang/gelap, dan unduhan otomatis rilis GitHub.",
      longDescription: "LivelyDesk menyatukan informasi tiga aplikasi desktop Windows native (WallpaperLive, TransparentBar, dan Ferric) dalam situs React 19 dan TypeScript. Pengunjung dapat menonton video demo, melihat screenshot aplikasi, membaca fitur, dan membuka tautan unduhan yang mengikuti metadata rilis GitHub secara real-time.",
      keyFeatures: [
        "Halaman produk, demo, dan screenshot untuk WallpaperLive, TransparentBar, dan Ferric",
        "Pergantian bahasa Indonesia dan Inggris",
        "Pilihan tema terang dan gelap",
        "Versi dan tautan unduhan mengikuti metadata GitHub Releases",
        "Smooth scrolling dan kontrol visibilitas video"
      ],
      techStack: ["React 19", "TypeScript", "Vite", "Tailwind CSS", "Lenis"],
      githubUrl: "https://github.com/Raflyf/LivelyDesk",
      demoUrl: "https://livelydesk.vercel.app",
      stars: 1
    },
    {
      id: "ferric",
      title: "Ferric",
      category: "tools",
      categoryLabel: "Aplikasi Desktop Windows",
      badge: "Rust Music Player",
      description: "Pemutar musik desktop native Windows berbasis Rust dengan rendering GPU DirectX 11 (Makepad), mesin audio dual-deck pure-Rust (lossless FLAC/Opus/AAC/MP3), lirik sinkron, serta integrasi Spotify, YouTube Music, dan OpenSubsonic.",
      longDescription: "Ferric adalah pemutar musik desktop native untuk Windows yang dibangun penuh dengan Rust tanpa Electron/WebView. Menggabungkan antarmuka GPU DirectX 11 berbasis Makepad dengan material Windows 11 Acrylic, engine audio dual-deck gapless pure-Rust, indeks pustaka SQLite lokal, tampilan lirik tersinkronisasi, serta dukungan sign-in Spotify Free & Premium, YouTube Music, dan server OpenSubsonic/Navidrome.",
      keyFeatures: [
        "Antarmuka GPU DirectX 11 native berbasis Rust & Makepad dengan Windows 11 Acrylic",
        "Mesin audio dual-deck pure-Rust mendukung FLAC lossless, MP3, Opus, dan AAC",
        "Integrasi pustaka Spotify (Free & Premium), YouTube Music, dan OpenSubsonic/Navidrome",
        "Pencarian pustaka cepat berbasis SQLite dan tampilan lirik tersinkronisasi real-time",
        "Integrasi kontrol media Windows SMTC dan instalasi ringan tanpa runtime browser"
      ],
      techStack: ["Rust", "DirectX 11", "Makepad", "SQLite", "Spotify API", "OpenSubsonic"],
      githubUrl: "https://github.com/Raflyf/Ferric",
      demoUrl: "https://livelydesk.vercel.app/ferric",
      stars: 1
    }
  ],
  en: [
    {
      id: "open-plagiarism-checker",
      title: "OpenPlagiarismChecker",
      category: "ai-ml",
      categoryLabel: "AI / NLP Research",
      badge: "Open Source Engine",
      description: "Privacy-first local academic document similarity engine. Combines 5-word N-Gram Shingling and Multilingual Sentence Transformers for exact string matching and contextual paraphrase detection.",
      longDescription: "OpenPlagiarismChecker is a local research engine for document similarity analysis processing PDF, DOCX, and TXT files in total isolation. The system cross-references submissions against 15+ open academic repositories (GARUDA, Neliti/OneSearch, BASE, OpenAlex, Semantic Scholar) with transparent structural and semantic scoring.",
      keyFeatures: [
        "5-Word N-Gram Shingling for deterministic exact-text overlap",
        "Multilingual Sentence Transformers for deep semantic paraphrase detection",
        "Automated text extraction from PDF, DOCX, and TXT formats",
        "Concurrent querying across 15+ open academic literature sources",
        "Isolated local execution guaranteeing zero document data leakage"
      ],
      techStack: ["Python", "Flask", "PyTorch", "Sentence-Transformers", "N-Gram", "Web Scraping"],
      githubUrl: "https://github.com/Raflyf/OpenPlagiarismChecker",
      demoUrl: null,
      stars: 4
    },
    {
      id: "spam-email-classifier",
      title: "Spam-Email Detection System",
      category: "ai-ml",
      categoryLabel: "Machine Learning",
      badge: "Thesis / ML Research",
      description: "Machine Learning email classification and evaluation web platform. Compares Complement Naive Bayes (CNB) against XGBoost with Domain Adaptation to resolve Concept Drift in modern email datasets.",
      longDescription: "Empirical research web application classifying spam vs ham emails built with Flask and modern web interfaces. Evaluates Complement Naive Bayes (tailored for imbalanced textual corpora) against gradient-boosted trees (XGBoost), featuring Domain Adaptation to mitigate Concept Drift, batch CSV evaluation, and interactive Confusion Matrix visualization.",
      keyFeatures: [
        "Performance benchmark: Complement Naive Bayes (CNB) vs XGBoost",
        "Domain Adaptation implementation to mitigate Concept Drift phenomena",
        "Batch dataset evaluation mode via .csv files for large-scale tests",
        "Configurable class distribution tuning (10:90 up to 90:10 ratios)",
        "Interactive Confusion Matrix, Precision, Recall, & F1-Score analytics"
      ],
      techStack: ["Python", "Scikit-Learn", "XGBoost", "Flask", "Pandas", "Chart.js"],
      githubUrl: "https://github.com/Raflyf/Spam-Email",
      demoUrl: null,
      stars: 1
    },
    {
      id: "solar-system",
      title: "Tata Surya 3D - Simulasi Skala 1:1",
      category: "tools",
      categoryLabel: "Computational Astronomy / WebGL",
      badge: "Real-Scale NASA Simulation",
      description: "True 1:1-scale 3D solar system simulator with authentic NASA/USGS/Hubble surface textures, backed by verified JPL ephemerides for accurate celestial motion.",
      longDescription: "Educational astronomy project built on three.js modelling the Sun, 8 planets, 12 natural satellites, Saturn's rings with Cassini Division, a 2,400-rock asteroid belt, and a real Milky Way backdrop. Every distance and radius uses true 1:1 scale without enlargement - verified directly against JPL Horizons, IAU WGCCRE, and the HYG v3.8 catalogue. Planetary positions match within 0.0005°–0.15°, the Moon within 3–13 arcseconds, and all 16 eclipses are detected versus the NASA eclipse catalogue.",
      keyFeatures: [
        "Pure 1:1 scale with zero enlargement - measured verification vs JPL Horizons (angular deviation 0.0005°–0.15°)",
        "Authentic high-resolution NASA/USGS/Hubble surface textures + crater-relief normal maps",
        "Custom day/night Earth shader with city lights and drifting 8K cloud layer",
        "Saturn's rings with Cassini Division (thickness, illumination, planet shadowing)",
        "Keplerian ephemeris valid 1800–2050 + Laplace resonance Io-Europa-Ganymede (max deviation 0.018°)",
        "Guided tour of the solar system with space navigation controls"
      ],
      techStack: ["JavaScript ES Modules", "Three.js", "GLSL Shader", "JPL Horizons DE441", "IAU WGCCRE 2015", "HYG v3.8 Catalogue", "Node.js Build Pipeline"],
      githubUrl: "https://github.com/Raflyf/solar_system",
      demoUrl: "https://solarsystem3d-simulation.vercel.app/",
      stars: 1
    },
    {
      id: "chat-bot",
      title: "FreeAiBot (chat-bot)",
      category: "ai-ml",
      categoryLabel: "AI Agent & Multimodal",
      badge: "WhatsApp & Telegram Agent",
      description: "24/7 multimodal AI assistant on WhatsApp and Telegram featuring a 6-tier Cloud LLM failover chain plus optional Self-Hosted Local AI VPS, Whisper STT, TTS voice replies, and document analysis.",
      longDescription: "FreeAiBot is a self-hosted multimodal AI agent built for 24/7 reliability across WhatsApp (Baileys & Meta Cloud API) and Telegram Bot API, powered by TypeScript, Vercel Serverless, and Supabase PostgreSQL. Features include a 6-tier Cloud failover chain (OpenCode Inference, Cloudflare Workers AI, Groq, DreamPrompting, OpenRouter, Google Gemini) plus optional Self-Hosted Local AI VPS (Ternary Bonsai 2 9B), persistent conversational memory with /salah corrections, Whisper STT transcription, Supertonic 3 / Gemini TTS voice notes, and JSONL/CSV fine-tuning dataset export.",
      keyFeatures: [
        "6-tier Cloud LLM failover (OpenCode, Cloudflare, Groq, DreamPrompting, OpenRouter, Gemini) + optional Local AI VPS",
        "Full multimodality: vision image analysis, PDF/Word parsing, Whisper STT, and TTS voice replies",
        "Prompt-completion dataset export pipeline (JSONL/CSV) ready for LLM fine-tuning",
        "Persistent cross-session memory with real-time /salah interactive correction",
        "Live per-key quota observability, adaptive cooldowns, and Supabase PostgreSQL telemetry dashboard"
      ],
      techStack: ["TypeScript", "Vercel Serverless", "Supabase PostgreSQL", "WhatsApp Baileys", "Telegram API", "Whisper AI"],
      githubUrl: "https://github.com/Raflyf/chat-bot",
      demoUrl: "https://free-chatbot-ai.vercel.app",
      stars: 2
    },
    {
      id: "laser-pointer-ppt",
      title: "laser_pointer_PPT",
      category: "tools",
      categoryLabel: "Computer Vision / IoT",
      badge: "Interactive Remote",
      description: "Contactless smartphone presentation remote controller using hardware gyroscope sensors and virtual touchpad via WebSockets (Flask-SocketIO) and PyAutoGUI.",
      longDescription: "Transforms a laptop into an interactive presentation server and any modern smartphone into a low-latency touchpad and virtual laser pointer for PowerPoint slides. Uses native browser DeviceOrientationEvent without requiring external client app installations.",
      keyFeatures: [
        "Virtual touchpad and mobile gyroscope orientation tracking",
        "Ultra-low-latency real-time transmission over Flask-SocketIO",
        "Rapid device pairing via local QR-code scanning",
        "Access security enforced by dynamic cryptographically strong tokens"
      ],
      techStack: ["Python", "Flask-SocketIO", "PyAutoGUI", "WebSockets", "JavaScript DeviceOrientation"],
      githubUrl: "https://github.com/Raflyf/laser_pointer_PPT",
      demoUrl: null,
      stars: 2
    },
    {
      id: "fotokita-blur",
      title: "FotoKitaBlur",
      category: "tools",
      categoryLabel: "Edge AI / Vision",
      badge: "Interactive Privacy",
      description: "Real-time browser-based hand gesture detection using MediaPipe Tasks Vision and OpenCV for camera privacy protection and interactive visual filters.",
      longDescription: "Client-side Edge AI computer vision application operating entirely within the browser. Recognizes 2-finger gestures (V-Sign) to instantly obscure facial identity for video privacy, featuring an interactive gesture dictionary and a standalone Python OpenCV CLI.",
      keyFeatures: [
        "Local hand landmark and face tracking via MediaPipe Tasks Vision",
        "Zero-leakage privacy: video frames processed locally without server upload",
        "Integrated interactive gesture dictionary",
        "Standalone fallback scripts powered by Python OpenCV"
      ],
      techStack: ["JavaScript", "MediaPipe Vision", "OpenCV", "Flask", "WebRTC"],
      githubUrl: "https://github.com/Raflyf/FotoKitaBlur",
      demoUrl: null,
      stars: 2
    },
    {
      id: "web-portofolio",
      title: "Bespoke Web Portfolio & AI Platform",
      category: "web",
      categoryLabel: "Frontend & Systems",
      badge: "Live Production",
      description: "Modern portfolio platform and interactive research lab built with React 19, Vite, Tailwind CSS v4 (Liquid Glassmorphism), Vercel Serverless, 6-Tier AI Gateway, and Supabase Telemetry & RAG Memory.",
      longDescription: "High-performance bespoke portfolio web system with embedded AI intelligence and static SSR prerendering. Combines responsive React 19 components, 60fps Liquid Glassmorphism UI, interactive Terminal AI backed by a 6-tier Cloud + Local AI VPS failover router, Node.js serverless endpoints, and Supabase PostgreSQL observability telemetry.",
      keyFeatures: [
        "Modern architecture: React 19, Vite, Tailwind CSS v4, and instant static SSR prerendering",
        "Interactive Terminal AI with 6-Tier Cloud Failover + Local AI VPS & Continuous RAG Memory",
        "Vercel Node.js serverless endpoints for multi-provider inference routing and live search",
        "Supabase PostgreSQL database for visitor telemetry and forensic audit observability",
        "60fps Liquid Glassmorphism aesthetic, Horizon Scrollytelling, and WCAG 2.2 AA compliance"
      ],
      techStack: ["React 19", "Vite", "Tailwind CSS", "Vercel Serverless", "Supabase PostgreSQL", "SSR Prerender"],
      githubUrl: "https://github.com/Raflyf/RaflyfPorto",
      demoUrl: "https://raflyf.vercel.app/",
      stars: 2
    },
    {
      id: "wallpaper-live",
      title: "WallpaperLive",
      category: "tools",
      categoryLabel: "Windows Desktop App",
      badge: "Local Media Wallpapers",
      description: "Native Windows app that turns local videos, GIFs, and images into desktop wallpapers. Supports per-display assignments, FPS controls, and automatic pause for fullscreen or maximized apps.",
      longDescription: "WallpaperLive uses Rust, Win32, and libmpv to play local media on the desktop. Users can assign different wallpapers to each display, choose media from a thumbnail library, and control FPS, placement, and sound. Playback can pause automatically on battery power, session lock, or when another app fills the screen. Original media files stay in their existing locations.",
      keyFeatures: [
        "Video, GIF, and image wallpapers from local files",
        "Independent wallpaper assignments for each display",
        "Thumbnail library with search and folder filtering",
        "FPS, Fill/Fit placement, and sound controls",
        "Automatic pause for fullscreen apps, battery power, and session lock"
      ],
      techStack: ["Rust", "Win32", "libmpv", "D3D11"],
      githubUrl: "https://github.com/Raflyf/WallpaperLive",
      demoUrl: "https://livelydesk.vercel.app/wallpaperlive",
      stars: 2
    },
    {
      id: "transparent-bar",
      title: "TransparentBar",
      category: "tools",
      categoryLabel: "Windows Desktop Utility",
      badge: "Transparent Taskbar",
      description: "Native Rust utility that makes the Windows 10 and 11 taskbar transparent. Includes a gradient connector matching the edge of maximized windows, tray controls, and optional startup.",
      longDescription: "TransparentBar runs in the system tray and handles legacy and XAML taskbars on x64 Windows. Its optional connector matches the colors along the edge of maximized windows, while the tray menu provides startup settings and GitHub release checks. Choosing Exit restores the saved taskbar appearance. Support depends on the Windows version and taskbar configuration.",
      keyFeatures: [
        "Taskbar transparency on Windows 10 and 11 x64",
        "Gradient connector matching maximized-window edge colors",
        "Native tray menu and optional startup at sign-in",
        "Update checks through GitHub Releases",
        "Saved taskbar appearance restored when choosing Exit"
      ],
      techStack: ["Rust", "Win32", "Windows XAML", "Inno Setup"],
      githubUrl: "https://github.com/Raflyf/TransparentBar",
      demoUrl: "https://livelydesk.vercel.app/transparentbar",
      stars: 1
    },
    {
      id: "livelydesk",
      title: "LivelyDesk",
      category: "web",
      categoryLabel: "Web Product Portal",
      badge: "Desktop Suite Portal",
      description: "Web product portal for the native Rust desktop suite (WallpaperLive, TransparentBar, and Ferric) with interactive previews, ID/EN localization, light/dark themes, and GitHub release downloads.",
      longDescription: "LivelyDesk brings all three native Windows desktop applications (WallpaperLive, TransparentBar, and Ferric) into one React 19 and TypeScript portal. Visitors can watch demo videos, inspect app screenshots, explore features, and access downloads backed live by GitHub release metadata.",
      keyFeatures: [
        "Product pages, demos, and screenshots for WallpaperLive, TransparentBar, and Ferric",
        "Indonesian and English language switching",
        "Light and dark theme options",
        "Versions and download links sourced live from GitHub Releases",
        "Smooth scrolling and video visibility controls"
      ],
      techStack: ["React 19", "TypeScript", "Vite", "Tailwind CSS", "Lenis"],
      githubUrl: "https://github.com/Raflyf/LivelyDesk",
      demoUrl: "https://livelydesk.vercel.app",
      stars: 1
    },
    {
      id: "ferric",
      title: "Ferric",
      category: "tools",
      categoryLabel: "Windows Desktop App",
      badge: "Rust Music Player",
      description: "Native Rust Windows desktop music player powered by DirectX 11 GPU rendering (Makepad), a pure-Rust dual-deck lossless audio engine (FLAC/Opus/AAC/MP3), synced lyrics, and Spotify, YouTube Music, and OpenSubsonic integration.",
      longDescription: "Ferric is a native Windows music player built entirely in Rust without Electron or WebView overhead. It pairs a DirectX 11 GPU-accelerated Makepad interface and Windows 11 Acrylic styling with a pure-Rust gapless dual-deck audio engine, SQLite library index, real-time synced lyrics, and integrated Spotify Free & Premium, YouTube Music, and OpenSubsonic/Navidrome streaming.",
      keyFeatures: [
        "Native Rust DirectX 11 GPU UI via Makepad with Windows 11 Acrylic backdrop",
        "Pure-Rust dual-deck audio engine supporting lossless FLAC, MP3, Opus, and AAC",
        "Unified library integration for Spotify (Free & Premium), YouTube Music, and OpenSubsonic/Navidrome",
        "Fast SQLite library indexing with real-time synced lyrics display",
        "Native Windows SMTC media controls with lightweight non-Electron footprint"
      ],
      techStack: ["Rust", "DirectX 11", "Makepad", "SQLite", "Spotify API", "OpenSubsonic"],
      githubUrl: "https://github.com/Raflyf/Ferric",
      demoUrl: "https://livelydesk.vercel.app/ferric",
      stars: 1
    }
  ]
};

export const CERTIFICATES_DATA_I18N = {
  id: [
    {
      id: "cert-bnsp-analis-program",
      title: "Sertifikat Kompetensi: Analis Program (Program Analyst)",
      issuer: "Badan Nasional Sertifikasi Profesi (BNSP)",
      institution: "LSP Universitas Bina Sarana Informatika (LSP UBSI)",
      instructor: "Firmansyah, M.Kom (Direktur) & Rachmat Hidayat, M.Kom",
      category: "web",
      categoryLabel: "Software Engineering / BNSP",
      date: "15 Sep 2025",
      credentialId: "62010 2514 0005487 2025",
      verificationUrl: "https://bnsp.go.id",
      pdfUrl: "certificates/bnsp-analis-program.pdf",
      images: [
        "certificates/images/bnsp-analis-program-1.webp",
        "certificates/images/bnsp-analis-program-2.webp"
      ],
      imageUrl: "certificates/images/bnsp-analis-program-1.webp",
      description: "Sertifikasi Kompetensi Nasional resmi dari Badan Nasional Sertifikasi Profesi (BNSP) bidang Pengembang Perangkat Lunak (Software Development) kualifikasi Analis Program (Program Analyst). Memvalidasi 10 unit kompetensi standar industri mencakup analisis skalabilitas perangkat lunak, SQL, akses basis data, implementasi algoritma pemrograman, dokumentasi kode, debugging, profiling, code review, pengujian unit, dan pengujian integrasi program.",
      skillsGained: [
        "Analisis Skalabilitas",
        "SQL & Database Access",
        "Algoritma Pemrograman",
        "Debugging & Profiling",
        "Code Review",
        "Unit & Integration Testing"
      ]
    },
    {
      id: "cert-mikrotik-mtcna",
      title: "MTCNA: MikroTik Certified Network Associate",
      issuer: "Mikrotikls SIA (Riga, Latvia)",
      institution: "MikroTik Academy / UBSI",
      category: "security",
      categoryLabel: "Network & Security",
      date: "14 Feb 2025",
      credentialId: "2502NA6383",
      verificationUrl: "https://mikrotik.com/certificates",
      pdfUrl: "certificates/mikrotik-mtcna-2025.pdf",
      images: ["certificates/images/mikrotik-mtcna-2025.webp"],
      imageUrl: "certificates/images/mikrotik-mtcna-2025.webp",
      description: "Sertifikasi internasional resmi MikroTik Network Associate yang memvalidasi kompetensi konfigurasi jaringan, routing, firewall security, bandwidth management, wireless networking, dan tunnel interface.",
      skillsGained: ["MikroTik RouterOS", "Network Routing", "Firewall & Security", "Bandwidth Queues", "Wireless & Tunnels"]
    },
    {
      id: "cert-python-pcap",
      title: "PCAP: Programming Essentials in Python",
      issuer: "Cisco Networking Academy & OpenEDG Python Institute",
      institution: "Universitas Bina Sarana Informatika (UBSI)",
      instructor: "Tommi Alfian Armawan Sandi",
      category: "ai-ml",
      categoryLabel: "Python & Programming",
      date: "22 Jan 2024",
      credentialId: "CISCO-OPENEDG-PCAP-2024",
      verificationUrl: "https://www.netacad.com",
      pdfUrl: "certificates/python-essentials-pcap-cisco.pdf",
      images: ["certificates/images/python-essentials-pcap-cisco.webp"],
      imageUrl: "certificates/images/python-essentials-pcap-cisco.webp",
      description: "Penguasaan konsep universal pemrograman, sintaks & semantik Python 3, manipulasi struktur data dan algoritma, penanganan eksepsi, pemrograman berorientasi objek (OOP), pemrosesan teks dan berkas biner, serta generator dan closures.",
      skillsGained: ["Python 3", "Data Structures", "Algorithms", "OOP", "File Processing", "Generators & Closures"]
    },
    {
      id: "cert-cloud-blockchain",
      title: "Seminar Cloud Computing and Blockchain",
      issuer: "Fakultas Teknik & Informatika, Universitas Bina Sarana Informatika (UBSI)",
      institution: "UBSI Kampus Sukabumi",
      instructor: "Jeffry Lukman (Speaker)",
      category: "cloud",
      categoryLabel: "Cloud & Blockchain",
      date: "17 Des 2024",
      credentialId: "UBSI-FTI-CC-BC-2024",
      verificationUrl: "https://www.bsi.ac.id",
      pdfUrl: "certificates/seminar-cloud-computing-blockchain-ubsi.pdf",
      images: ["certificates/images/seminar-cloud-computing-blockchain-ubsi.webp"],
      imageUrl: "certificates/images/seminar-cloud-computing-blockchain-ubsi.webp",
      description: "Pemahaman arsitektur komputasi awan modern (Cloud Computing Infrastructure), desentralisasi sistem Blockchain, konsensus terdistribusi, dan implementasi teknologi awan pada skala industri.",
      skillsGained: ["Cloud Computing", "Blockchain Architecture", "Distributed Systems", "Cloud Infrastructure"]
    },
    {
      id: "cert-it-bootcamp-sec",
      title: "IT Bootcamp: Software Development & Network Security",
      issuer: "Fakultas Teknik & Informatika, Universitas Bina Sarana Informatika (UBSI)",
      institution: "Sentul Bogor & UBSI",
      instructor: "Tim Instruktur FTI UBSI",
      category: "security",
      categoryLabel: "Software Dev & Security",
      date: "7 Jun 2024",
      credentialId: "UBSI-BOOTCAMP-SDNS-2024",
      verificationUrl: "https://www.bsi.ac.id",
      pdfUrl: "certificates/bootcamp-software-dev-network-security.pdf",
      images: ["certificates/images/bootcamp-software-dev-network-security.webp"],
      imageUrl: "certificates/images/bootcamp-software-dev-network-security.webp",
      description: "Pelatihan intensif (Workshop 2.5 jam, Project 7 jam, Presentasi 3 jam) mengenai rekayasa perangkat lunak terintegrasi, mitigasi kerentanan keamanan jaringan, serta penyusunan dan presentasi proyek teknis.",
      skillsGained: ["Software Development", "Network Security", "Project Execution", "Technical Presentation"]
    },
    {
      id: "cert-cloud-specialist",
      title: "Seminar How to be a Cloud Computing Specialist",
      issuer: "Fakultas Teknik & Informatika, Universitas Bina Sarana Informatika (UBSI)",
      institution: "UBSI Kampus Sukabumi",
      instructor: "Rendy Fransiskus Cundawan, ST (Speaker)",
      category: "cloud",
      categoryLabel: "Cloud Computing",
      date: "6 Des 2023",
      credentialId: "UBSI-FTI-CCS-2023",
      verificationUrl: "https://www.bsi.ac.id",
      pdfUrl: "certificates/seminar-cloud-computing-specialist.pdf",
      images: ["certificates/images/seminar-cloud-computing-specialist.webp"],
      imageUrl: "certificates/images/seminar-cloud-computing-specialist.webp",
      description: "Pendalaman jalur spesialisasi komputasi awan, perencanaan infrastruktur server scalable, deployment aplikasi, serta standar kompetensi cloud engineer di industri.",
      skillsGained: ["Cloud Specialist Roadmap", "Server Infrastructure", "Scalability", "DevOps Fundamentals"]
    },
    {
      id: "cert-google-profil-bisnis",
      title: "Google Profil Bisnis dan E-Commerce",
      issuer: "Digital Entrepreneurship Academy - Kominfo Digital Talent Scholarship 2023",
      institution: "Kementerian Komunikasi dan Informatika RI (Kominfo)",
      instructor: "Hary Budiarto (Kepala Badan Litbang & SDM)",
      category: "web",
      categoryLabel: "Digital & E-Commerce",
      date: "6 Jul 2023",
      credentialId: "1966871850-43/DEA/BLSDM.Kominfo/2023",
      verificationUrl: "https://digitalent.kominfo.go.id",
      pdfUrl: "certificates/google-profil-bisnis-ecommerce-kominfo.pdf",
      images: [
        "certificates/images/google-profil-bisnis-ecommerce-kominfo-1.webp",
        "certificates/images/google-profil-bisnis-ecommerce-kominfo-2.webp"
      ],
      imageUrl: "certificates/images/google-profil-bisnis-ecommerce-kominfo-1.webp",
      description: "Pelatihan resmi standardisasi digital presence, optimasi Google Business profile, integrasi platform e-commerce, dan strategi visibilitas digital (Sertifikat & Transkrip Materi).",
      skillsGained: ["Digital Presence", "Google Business Profile", "E-Commerce Integration", "SEO Basics"]
    },
    {
      id: "cert-slicing-tailwind",
      title: "Workshop Slicing UI with Tailwind CSS",
      issuer: "HIMA-SI & Program Studi Ilmu Komputer UBSI",
      institution: "UBSI Kampus Sukabumi",
      instructor: "Yogi Firdaus, S.Kom (Speaker)",
      category: "web",
      categoryLabel: "Web Development",
      date: "10 Okt 2023",
      credentialId: "UBSI-HIMASI-TAILWIND-2023",
      verificationUrl: "https://www.bsi.ac.id",
      pdfUrl: "certificates/workshop-slicing-ui-tailwind.pdf",
      images: ["certificates/images/workshop-slicing-ui-tailwind.webp"],
      imageUrl: "certificates/images/workshop-slicing-ui-tailwind.webp",
      description: "Praktek pembuatan antarmuka pengguna responsif (UI Slicing), implementasi utility-first CSS, standardisasi layout modern, dan transisi elemen antarmuka.",
      skillsGained: ["UI Slicing", "Tailwind CSS", "Responsive Layouts", "Modern Frontend"]
    },
    {
      id: "cert-simk-fullstack",
      title: "Simulasi Kerja (SiM-K) Full-Stack Web Developer",
      issuer: "Harisenin.com (Rise)",
      institution: "Harisenin.com",
      instructor: "Kezia Bernadeth Manege, S.E., M.Sc.",
      category: "web",
      categoryLabel: "Full-Stack Web",
      date: "2023",
      credentialId: "HARISENIN-SIMK-FSW-2023",
      verificationUrl: "https://harisenin.com",
      pdfUrl: "certificates/simulasi-kerja-fullstack-harisenin.pdf",
      images: ["certificates/images/simulasi-kerja-fullstack-harisenin.webp"],
      imageUrl: "certificates/images/simulasi-kerja-fullstack-harisenin.webp",
      description: "Simulasi kerja intensif peran Full-Stack Web Developer, arsitektur client-server, kolaborasi git workflow, dan implementasi endpoint API terstruktur.",
      skillsGained: ["Full-Stack Workflow", "Client-Server Architecture", "Git Collaboration", "Web APIs"]
    },
    {
      id: "cert-coding-camp-js",
      title: "Coding Camp: Introduction to Javascript for Beginners",
      issuer: "Harisenin.com (Rise)",
      institution: "Harisenin.com",
      instructor: "Kezia Bernadeth Manege, S.E., M.Sc.",
      category: "web",
      categoryLabel: "JavaScript",
      date: "2023",
      credentialId: "HARISENIN-CC-JS-2023",
      verificationUrl: "https://harisenin.com",
      pdfUrl: "certificates/coding-camp-javascript-harisenin.pdf",
      images: ["certificates/images/coding-camp-javascript-harisenin.webp"],
      imageUrl: "certificates/images/coding-camp-javascript-harisenin.webp",
      description: "Dasar-dasar logika pemrograman JavaScript, manipulasi DOM interaktif, penanganan event peramban, dan asynchronous JavaScript.",
      skillsGained: ["JavaScript Fundamentals", "DOM Manipulation", "Event Handling", "Async JS"]
    }
  ],
  en: [
    {
      id: "cert-bnsp-analis-program",
      title: "Competency Certificate: Program Analyst",
      issuer: "National Professional Certification Agency (BNSP)",
      institution: "LSP Bina Sarana Informatika University (LSP UBSI)",
      instructor: "Firmansyah, M.Kom (Director) & Rachmat Hidayat, M.Kom",
      category: "web",
      categoryLabel: "Software Engineering / BNSP",
      date: "15 Sep 2025",
      credentialId: "62010 2514 0005487 2025",
      verificationUrl: "https://bnsp.go.id",
      pdfUrl: "certificates/bnsp-analis-program.pdf",
      images: [
        "certificates/images/bnsp-analis-program-1.webp",
        "certificates/images/bnsp-analis-program-2.webp"
      ],
      imageUrl: "certificates/images/bnsp-analis-program-1.webp",
      description: "Official National Competency Certification from BNSP in Software Development qualification Program Analyst. Validates 10 industry standard units: software scalability analysis, SQL, database querying, programming algorithm implementation, technical documentation, debugging, profiling, code review, unit testing, and integration testing.",
      skillsGained: [
        "Scalability Analysis",
        "SQL & Database Access",
        "Programming Algorithms",
        "Debugging & Profiling",
        "Code Review",
        "Unit & Integration Testing"
      ]
    },
    {
      id: "cert-mikrotik-mtcna",
      title: "MTCNA: MikroTik Certified Network Associate",
      issuer: "Mikrotikls SIA (Riga, Latvia)",
      institution: "MikroTik Academy / UBSI",
      category: "security",
      categoryLabel: "Network & Security",
      date: "14 Feb 2025",
      credentialId: "2502NA6383",
      verificationUrl: "https://mikrotik.com/certificates",
      pdfUrl: "certificates/mikrotik-mtcna-2025.pdf",
      images: ["certificates/images/mikrotik-mtcna-2025.webp"],
      imageUrl: "certificates/images/mikrotik-mtcna-2025.webp",
      description: "Official international certification from MikroTik validating competencies in network routing, firewall security, bandwidth queue management, wireless administration, and tunnel interfaces.",
      skillsGained: ["MikroTik RouterOS", "Network Routing", "Firewall & Security", "Bandwidth Queues", "Wireless & Tunnels"]
    },
    {
      id: "cert-python-pcap",
      title: "PCAP: Programming Essentials in Python",
      issuer: "Cisco Networking Academy & OpenEDG Python Institute",
      institution: "Bina Sarana Informatika University (UBSI)",
      instructor: "Tommi Alfian Armawan Sandi",
      category: "ai-ml",
      categoryLabel: "Python & Programming",
      date: "22 Jan 2024",
      credentialId: "CISCO-OPENEDG-PCAP-2024",
      verificationUrl: "https://www.netacad.com",
      pdfUrl: "certificates/python-essentials-pcap-cisco.pdf",
      images: ["certificates/images/python-essentials-pcap-cisco.webp"],
      imageUrl: "certificates/images/python-essentials-pcap-cisco.webp",
      description: "Mastery of Python 3 syntax & semantics, data structures, algorithm design, exception handling, Object-Oriented Programming (OOP), file streams, generators, and closures.",
      skillsGained: ["Python 3", "Data Structures", "Algorithms", "OOP", "File Processing", "Generators & Closures"]
    },
    {
      id: "cert-cloud-blockchain",
      title: "Seminar Cloud Computing and Blockchain",
      issuer: "Faculty of Engineering & Informatics, UBSI",
      institution: "UBSI Sukabumi Campus",
      instructor: "Jeffry Lukman (Speaker)",
      category: "cloud",
      categoryLabel: "Cloud & Blockchain",
      date: "17 Dec 2024",
      credentialId: "UBSI-FTI-CC-BC-2024",
      verificationUrl: "https://www.bsi.ac.id",
      pdfUrl: "certificates/seminar-cloud-computing-blockchain-ubsi.pdf",
      images: ["certificates/images/seminar-cloud-computing-blockchain-ubsi.webp"],
      imageUrl: "certificates/images/seminar-cloud-computing-blockchain-ubsi.webp",
      description: "Exploration of modern cloud infrastructure architectures, blockchain decentralization mechanisms, distributed consensus protocols, and enterprise cloud deployments.",
      skillsGained: ["Cloud Computing", "Blockchain Architecture", "Distributed Systems", "Cloud Infrastructure"]
    },
    {
      id: "cert-it-bootcamp-sec",
      title: "IT Bootcamp: Software Development & Network Security",
      issuer: "Faculty of Engineering & Informatics, UBSI",
      institution: "Sentul Bogor & UBSI",
      instructor: "FTI UBSI Instructor Team",
      category: "security",
      categoryLabel: "Software Dev & Security",
      date: "7 Jun 2024",
      credentialId: "UBSI-BOOTCAMP-SDNS-2024",
      verificationUrl: "https://www.bsi.ac.id",
      pdfUrl: "certificates/bootcamp-software-dev-network-security.pdf",
      images: ["certificates/images/bootcamp-software-dev-network-security.webp"],
      imageUrl: "certificates/images/bootcamp-software-dev-network-security.webp",
      description: "Intensive training program covering end-to-end software development lifecycles, network vulnerability mitigation strategies, and practical technical project presentations.",
      skillsGained: ["Software Development", "Network Security", "Project Execution", "Technical Presentation"]
    },
    {
      id: "cert-cloud-specialist",
      title: "Seminar How to be a Cloud Computing Specialist",
      issuer: "Faculty of Engineering & Informatics, UBSI",
      institution: "UBSI Sukabumi Campus",
      instructor: "Rendy Fransiskus Cundawan, ST (Speaker)",
      category: "cloud",
      categoryLabel: "Cloud Computing",
      date: "6 Dec 2023",
      credentialId: "UBSI-FTI-CCS-2023",
      verificationUrl: "https://www.bsi.ac.id",
      pdfUrl: "certificates/seminar-cloud-computing-specialist.pdf",
      images: ["certificates/images/seminar-cloud-computing-specialist.webp"],
      imageUrl: "certificates/images/seminar-cloud-computing-specialist.webp",
      description: "In-depth insights into cloud engineering specializations, scalable server infrastructure planning, modern application deployments, and industry qualification standards.",
      skillsGained: ["Cloud Specialist Roadmap", "Server Infrastructure", "Scalability", "DevOps Fundamentals"]
    },
    {
      id: "cert-google-profil-bisnis",
      title: "Google Business Profile and E-Commerce",
      issuer: "Digital Entrepreneurship Academy - Kominfo Digital Talent Scholarship 2023",
      institution: "Ministry of Communication and Information Technology RI (Kominfo)",
      instructor: "Hary Budiarto (Head of R&D and HR Agency)",
      category: "web",
      categoryLabel: "Digital & E-Commerce",
      date: "6 Jul 2023",
      credentialId: "1966871850-43/DEA/BLSDM.Kominfo/2023",
      verificationUrl: "https://digitalent.kominfo.go.id",
      pdfUrl: "certificates/google-profil-bisnis-ecommerce-kominfo.pdf",
      images: [
        "certificates/images/google-profil-bisnis-ecommerce-kominfo-1.webp",
        "certificates/images/google-profil-bisnis-ecommerce-kominfo-2.webp"
      ],
      imageUrl: "certificates/images/google-profil-bisnis-ecommerce-kominfo-1.webp",
      description: "Accredited training on standardized digital presence, Google Business optimization, e-commerce platform integrations, and organic search visibility strategies.",
      skillsGained: ["Digital Presence", "Google Business Profile", "E-Commerce Integration", "SEO Basics"]
    },
    {
      id: "cert-slicing-tailwind",
      title: "Workshop Slicing UI with Tailwind CSS",
      issuer: "HIMA-SI & Computer Science Department UBSI",
      institution: "UBSI Sukabumi Campus",
      instructor: "Yogi Firdaus, S.Kom (Speaker)",
      category: "web",
      categoryLabel: "Web Development",
      date: "10 Oct 2023",
      credentialId: "UBSI-HIMASI-TAILWIND-2023",
      verificationUrl: "https://www.bsi.ac.id",
      pdfUrl: "certificates/workshop-slicing-ui-tailwind.pdf",
      images: ["certificates/images/workshop-slicing-ui-tailwind.webp"],
      imageUrl: "certificates/images/workshop-slicing-ui-tailwind.webp",
      description: "Hands-on responsive interface creation (UI slicing), utility-first CSS implementation, modern layout architectures, and interactive micro-transitions.",
      skillsGained: ["UI Slicing", "Tailwind CSS", "Responsive Layouts", "Modern Frontend"]
    },
    {
      id: "cert-simk-fullstack",
      title: "Job Simulation (SiM-K) Full-Stack Web Developer",
      issuer: "Harisenin.com (Rise)",
      institution: "Harisenin.com",
      instructor: "Kezia Bernadeth Manege, S.E., M.Sc.",
      category: "web",
      categoryLabel: "Full-Stack Web",
      date: "2023",
      credentialId: "HARISENIN-SIMK-FSW-2023",
      verificationUrl: "https://harisenin.com",
      pdfUrl: "certificates/simulasi-kerja-fullstack-harisenin.pdf",
      images: ["certificates/images/simulasi-kerja-fullstack-harisenin.webp"],
      imageUrl: "certificates/images/simulasi-kerja-fullstack-harisenin.webp",
      description: "Intensive workplace simulation of full-stack developer roles, client-server architectures, collaborative Git branching models, and RESTful API endpoints.",
      skillsGained: ["Full-Stack Workflow", "Client-Server Architecture", "Git Collaboration", "Web APIs"]
    },
    {
      id: "cert-coding-camp-js",
      title: "Coding Camp: Introduction to Javascript for Beginners",
      issuer: "Harisenin.com (Rise)",
      institution: "Harisenin.com",
      instructor: "Kezia Bernadeth Manege, S.E., M.Sc.",
      category: "web",
      categoryLabel: "JavaScript",
      date: "2023",
      credentialId: "HARISENIN-CC-JS-2023",
      verificationUrl: "https://harisenin.com",
      pdfUrl: "certificates/coding-camp-javascript-harisenin.pdf",
      images: ["certificates/images/coding-camp-javascript-harisenin.webp"],
      imageUrl: "certificates/images/coding-camp-javascript-harisenin.webp",
      description: "Foundations of JavaScript programming logic, interactive DOM manipulation, event lifecycle handling, and asynchronous JavaScript patterns.",
      skillsGained: ["JavaScript Fundamentals", "DOM Manipulation", "Event Handling", "Async JS"]
    }
  ]
};

export const TIMELINE_DATA_I18N = {
  id: [
    {
      type: "education",
      period: "2022 - 2026",
      title: "Sarjana Komputer (S1 Informatika - IPK 3.93/4.00)",
      institution: "Universitas Bina Sarana Informatika (UBSI), Kampus Sukabumi",
      description: "Lulus dengan fokus riset kecerdasan buatan (NLP, Machine Learning, Computer Vision), arsitektur jaringan MikroTik (MTCNA), pemrograman Python & Rust, arsitektur basis data, dan rekayasa perangkat lunak."
    },
    {
      period: "Feb - Jun 2024",
      title: "Program Kampus Mengajar - Angkatan 7",
      institution: "Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi (Kemendikbudristek RI)",
      description: "Menyusun program kerja pelaksanaan kegiatan edukasi dan literasi digital selama 4 bulan, serta bertindak sebagai seksi dokumentasi media."
    },
    {
      period: "2023 - 2024",
      title: "Anggota Divisi Pendidikan - HIMAIF UBSI",
      institution: "Himpunan Mahasiswa Informatika (HIMAIF)",
      description: "Berpartisipasi merancang dan mengeksekusi kegiatan edukatif untuk mahasiswa informatika serta koordinasi seminar ke sekolah-sekolah."
    },
    {
      period: "Agu - Sep 2023",
      title: "Staf Magang Divisi Keuangan & Sistem",
      institution: "Dinas Kelautan, Perikanan, dan Peternakan",
      description: "Mengelola pembukuan kas data digital, riset alur keuangan instansi, dan sinkronisasi sistem administrasi pemerintahan."
    },
    {
      period: "2023 - Sekarang",
      title: "Freelance IT Support & System Optimization",
      institution: "Jasa Mandiri / Komunitas Lokal",
      description: "Melayani instalasi sistem operasi, pengecekan, perbaikan, dan optimasi performa perangkat keras/lunak komputer."
    }
  ],
  en: [
    {
      type: "education",
      period: "2022 - 2026",
      title: "B.Sc. in Informatics (GPA 3.93/4.00)",
      institution: "Bina Sarana Informatika University (UBSI), Sukabumi Campus",
      description: "Graduated with research focus on Artificial Intelligence (NLP, Machine Learning, Computer Vision), MikroTik network architecture (MTCNA), Python & Rust systems programming, database design, and software engineering."
    },
    {
      period: "Feb - Jun 2024",
      title: "Kampus Mengajar Program - Batch 7",
      institution: "Ministry of Education, Culture, Research, and Technology (Kemendikbudristek RI)",
      description: "Formulated educational programs and digital literacy activities across 4 months, while managing technical media documentation."
    },
    {
      period: "2023 - 2024",
      title: "Education Division Member - HIMAIF UBSI",
      institution: "Informatics Student Association (HIMAIF)",
      description: "Participated in designing and executing educational workshops for informatics students and coordinating tech seminars for local schools."
    },
    {
      period: "Aug - Sep 2023",
      title: "Finance & Systems Division Intern",
      institution: "Department of Marine Fisheries and Livestock",
      description: "Managed digital bookkeeping workflows, audited administrative fund flow processes, and assisted local government administrative systems."
    },
    {
      period: "2023 - Present",
      title: "Freelance IT Support & System Optimization",
      institution: "Independent Services / Local Community",
      description: "Delivering operating system deployments, hardware diagnostics, repairs, and performance tuning for computing workstations."
    }
  ]
};

// Helper getter functions for localized data access
export const getDeveloperProfile = (lang = 'id') => DEVELOPER_PROFILE_I18N[lang] || DEVELOPER_PROFILE_I18N.id;
export const getProjectsData = (lang = 'id') => PROJECTS_DATA_I18N[lang] || PROJECTS_DATA_I18N.id;
export const getCertificatesData = (lang = 'id') => CERTIFICATES_DATA_I18N[lang] || CERTIFICATES_DATA_I18N.id;
export const getTimelineData = (lang = 'id') => TIMELINE_DATA_I18N[lang] || TIMELINE_DATA_I18N.id;

// Backwards-compatible default exports (defaults to Indonesian)
export const DEVELOPER_PROFILE = DEVELOPER_PROFILE_I18N.id;
export const PROJECTS_DATA = PROJECTS_DATA_I18N.id;
export const CERTIFICATES_DATA = CERTIFICATES_DATA_I18N.id;
export const TIMELINE_DATA = TIMELINE_DATA_I18N.id;

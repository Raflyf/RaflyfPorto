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
    title: "AI Application & Software Engineer",
    degree: "Program Sarjana (S1) Informatika (IPK 3.93/4.00)",
    institution: "Universitas Bina Sarana Informatika (UBSI), Sukabumi",
    location: "Cianjur / Sukabumi, Indonesia",
    status: "Tersedia untuk proyek AI-powered & kolaborasi Software Engineering",
    bio: "Lulusan S1 Informatika UBSI (IPK 3.93/4.00) dan AI Application & Software Engineer yang berfokus membangun aplikasi berbasis AI (AI-powered apps), Prompt Engineering, integrasi multi-provider LLM, riset NLP/ML, serta sistem web dan utilitas desktop/mobile native (TypeScript, React, Python, SQL, dan Rust) bersama infrastruktur IT terstandar BNSP Analis Program & MikroTik MTCNA.",
    github: "https://github.com/Raflyf",
    email: "raflyfirmansyah02@gmail.com",
    whatsapp: "08991333323",
    whatsappUrl: "https://wa.me/628991333323",
    repoUrl: "https://github.com/Raflyf/RaflyfPorto"
  },
  en: {
    name: "Rafly Firmansyah",
    handle: "@Raflyf",
    title: "AI Application & Software Engineer",
    degree: "Bachelor of Informatics (S.Kom), GPA 3.93/4.00",
    institution: "Bina Sarana Informatika University (UBSI), Sukabumi",
    location: "Cianjur / Sukabumi, Indonesia",
    status: "Available for AI-powered applications & Software Engineering roles",
    bio: "Informatics Bachelor graduate (GPA 3.93/4.00) and AI Application & Software Engineer focused on building AI-powered applications, Prompt Engineering, multi-provider LLM integrations, NLP/ML workflows, and responsive web or native Rust utilities using Python, TypeScript, React, SQL, and Rust alongside BNSP Program Analyst and MikroTik MTCNA fundamentals.",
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
      id: "livelydesk",
      title: "LivelyDesk",
      category: "web",
      categoryLabel: "Web Product Portal & Showcase",
      badge: "Ecosystem Portal",
      description: "Portal web resmi untuk ekosistem aplikasi native Rust lintas Windows dan Android (WallpaperLive, TransparentBar, Ferric, dan Ferric Android). Dirancang melalui alur Prompt Engineering dan React 19 + TypeScript dengan rilis GitHub tersinkronisasi.",
      longDescription: "LivelyDesk menyatukan dokumentasi, pratinjau visual, dan pusat unduhan untuk empat aplikasi native Rust buatan mandiri: WallpaperLive, TransparentBar, Ferric Desktop, serta Ferric Android. Portal ini dibangun menggunakan React 19, TypeScript, dan Tailwind CSS v4 dengan bantuan rekayasa prompt terstruktur, menghadirkan halaman bilingual ID/EN, mode tema ganda, serta metadata rilis GitHub secara langsung.",
      keyFeatures: [
        "Halaman showcase dan dokumentasi terpadu untuk WallpaperLive, TransparentBar, Ferric Desktop, dan Ferric Android",
        "Sinkronisasi versi dan tautan unduhan installer/APK langsung dari GitHub Releases API",
        "Dukungan penuh bilingual Indonesia/Inggris dengan rute statis ramah SEO",
        "Switch tema Terang & Gelap (Cream & Ink Black) serta kontrol visibilitas pratinjau media",
        "Komparasi interaktif penggunaan RAM/GPU antara mode pemutaran native vs software"
      ],
      techStack: ["React 19", "TypeScript", "Vite", "Tailwind CSS v4", "Vercel Serverless", "Prompt Engineering"],
      githubUrl: "https://github.com/Raflyf/LivelyDesk",
      demoUrl: "https://livelydesk.vercel.app",
      stars: 1
    },
    {
      id: "ferric",
      title: "Ferric",
      category: "tools",
      categoryLabel: "Native Rust Desktop & Android",
      badge: "Windows + Android Audio",
      description: "Pemutar musik local-first untuk Windows dan Android di atas satu inti audio Rust bersama. Dikembangkan dengan bantuan AI-assisted engineering: rendering DirectX 11 & Jetpack Compose AGSL, dual-deck lossless, serta sinkronisasi Spotify & YT Music.",
      longDescription: "Ferric menggabungkan klien desktop native Windows berbasis Makepad (DirectX 11 & Windows 11 Acrylic) dan klien pendamping Android 9+ berbasis Jetpack Compose + Oboe + AGSL di atas satu shared Rust audio core (v0.1.4). Melalui pendekatan AI-assisted system design dan iterasi prompt engineering yang terarah, Ferric mengintegrasikan pemutaran FLAC/Opus/AAC/MP3 gapless, EQ parametrik 10-band 64-bit, sinkronisasi dua arah Spotify & YouTube Music, server OpenSubsonic, lirik tersinkronisasi, Share Studio, serta Ferric Connect terenkripsi E2EE.",
      keyFeatures: [
        "Arsitektur lintas platform Windows (Makepad DirectX 11) + Android 9+ (Jetpack Compose, Oboe, AGSL) pada satu inti Rust",
        "Mesin audio dual-deck gapless dengan EQ parametrik 10-band 64-bit dan 256-tap sinc resampling",
        "Sinkronisasi pustaka dua arah Spotify (Free & Premium), YouTube Music, folder lokal lossless, dan OpenSubsonic/Navidrome",
        "Ferric Connect lintas perangkat terenkripsi TOFU X25519 via QR pairing + Share Studio (Photo, Video lirik MP4, Poster 3D)",
        "Dibangun secara bertahap lewat AI-assisted Rust/Kotlin prototyping dan indeks SQLite lokal tanpa beban Electron"
      ],
      techStack: ["Rust", "DirectX 11 / Makepad", "Kotlin / Jetpack Compose", "SQLite", "Spotify & YT Music Sync", "AI-Assisted Dev"],
      githubUrl: "https://github.com/Raflyf/Ferric",
      demoUrl: "https://livelydesk.vercel.app/ferric",
      stars: 1
    },
    {
      id: "wallpaper-live",
      title: "WallpaperLive",
      category: "tools",
      categoryLabel: "Aplikasi Desktop Windows",
      badge: "Live Wallpaper Rust",
      description: "Aplikasi Windows native berbahasa Rust untuk menjadikan video, GIF, dan gambar lokal sebagai wallpaper bergerak per layar. Memakai libmpv D3D11, transcode cache GPU SDR opsional, dan jeda otomatis saat fullscreen atau baterai.",
      longDescription: "WallpaperLive adalah engine live wallpaper Windows ringan berbasis Rust, Win32, dan libmpv yang dibangun dengan bantuan alur pengembangan berbantuan AI. Pengguna dapat menetapkan media lokal berbeda di setiap monitor, mengelola galeri thumbnail 3x3, mengoptimalkan video 4K ke profil SDR ramah VRAM via NVENC/AMF/QSV atau libx264, mengatur FPS dan penempatan Fill/Fit, serta mengandalkan jeda otomatis ketika jendela lain fullscreen, baterai aktif, atau sesi Windows terkunci.",
      keyFeatures: [
        "Pemutaran video, GIF, dan gambar lokal per monitor melalui dekode hardware D3D11 (libmpv)",
        "Pipeline cache GPU opsional (NVENC, AMF, QSV, serta fallback libx264) dengan 5 preset kualitas",
        "Perpustakaan thumbnail 3x3 dengan pencarian cepat dan filter folder lokal",
        "Jeda otomatis berbasis status fullscreen/maximized app, daya baterai, dan lock screen",
        "Antarmuka Smoked Acrylic + opsi Desktop Day Clock serta integrasi menuju TransparentBar"
      ],
      techStack: ["Rust", "Win32 API", "libmpv", "D3D11", "NVENC / AMF / QSV", "AI-Assisted Dev"],
      githubUrl: "https://github.com/Raflyf/WallpaperLive",
      demoUrl: "https://livelydesk.vercel.app/wallpaperlive",
      stars: 3
    },
    {
      id: "transparent-bar",
      title: "TransparentBar",
      category: "tools",
      categoryLabel: "Utilitas Desktop Windows",
      badge: "Transparent Taskbar",
      description: "Utilitas Rust ringan di system tray untuk membuat taskbar Windows 10 dan 11 transparan bersih. Dilengkapi connector gradasi tepi jendela maximized, dukungan legacy & XAML taskbar, serta pemulihan otomatis saat keluar.",
      longDescription: "TransparentBar menghapus latar belakang solid pada taskbar Windows 10 & 11 x64 sambil menjaga seluruh ikon dan kontrol sistem tetap utuh. Dikembangkan dalam Rust dan Win32/Windows XAML dengan dukungan installer WiX berversikan bridge DLL bebas konflik, utilitas ini menyediakan connector opsional yang menyesuaikan warna tepi jendela termaksimalkan, pengaturan startup dari system tray, pengecekan rilis GitHub, dan pemulihan tampilan asli saat Exit.",
      keyFeatures: [
        "Transparansi taskbar Windows 10 dan 11 x64 untuk taskbar legacy maupun Windows XAML",
        "Connector gradasi opsional dengan pola grid yang menyesuaikan warna tepi jendela maximized",
        "Menu system tray ringkas, startup sign-in opsional, dan pemulihan taskbar bersih saat Exit",
        "Pemeriksaan pembaruan rilis GitHub secara langsung serta paket installer WiX .msi dan ZIP portabel",
        "Dikembangkan via iterasi AI-assisted Win32 systems debugging dan pengujian kompatibilitas tray"
      ],
      techStack: ["Rust", "Win32 API", "Windows XAML", "System Tray", "WiX MSI", "AI-Assisted Dev"],
      githubUrl: "https://github.com/Raflyf/TransparentBar",
      demoUrl: "https://livelydesk.vercel.app/transparentbar",
      stars: 1
    },
    {
      id: "chat-bot",
      title: "FreeAiBot (chat-bot)",
      category: "ai-ml",
      categoryLabel: "AI-Powered Agent & Multimodal",
      badge: "WhatsApp & Telegram Bot",
      description: "Agen AI multimodal berbasis LLM untuk WhatsApp dan Telegram dengan TypeScript, Vercel Serverless, dan Supabase PostgreSQL. Menggabungkan prompt engineering kontekstual, 6-tier LLM failover, ~500ms Whisper STT, dan analisis dokumen.",
      longDescription: "FreeAiBot adalah asisten AI percakapan multimodal 24/7 yang terintegrasi ke WhatsApp (Meta Cloud API & Baileys + tray watchdog Rust Windows Baileys Backup) dan Telegram Bot API di atas TypeScript, Vercel Serverless, serta Supabase PostgreSQL. Proyek ini mengandalkan desain prompt terstruktur, rantai failover otomatis 6-tier Cloud LLM + node AI lokal opsional, memori percakapan kontekstual dengan koreksi /salah, transkripsi Whisper ~500ms, balasan suara TTS, pembaca PDF/Word/Excel, dan ekspor JSONL/CSV.",
      keyFeatures: [
        "Integrasi multi-provider 6-tier Cloud LLM (OpenCode, Cloudflare, Groq, DreamPrompting, OpenRouter, Gemini) + Local VPS opsional",
        "Prompt engineering terstruktur untuk persona adaptif, mode grup terisolasi (/mention, /nimbrung), dan memori /salah",
        "Pemrosesan multimodal lengkap: foto, dokumen PDF/Word/Excel/PPT, transkripsi audio Whisper (~500ms), dan TTS",
        "Failover Baileys lokal dengan aplikasi system tray Windows native Rust (Baileys Backup) serta cron pengingat Vercel",
        "Ekspor percakapan ke format JSONL/CSV dan konsol monitoring kuota per-key di Supabase"
      ],
      techStack: ["TypeScript", "Prompt Engineering", "Multi-LLM Failover", "Whisper AI", "Vercel Serverless", "Supabase PostgreSQL"],
      githubUrl: "https://github.com/Raflyf/chat-bot",
      demoUrl: "https://free-chatbot-ai.vercel.app",
      stars: 2
    },
    {
      id: "open-plagiarism-checker",
      title: "OpenPlagiarismChecker",
      category: "ai-ml",
      categoryLabel: "AI / NLP Research",
      badge: "Local NLP Engine",
      description: "Mesin riset pemeriksa kesamaan dokumen akademik lokal berbasis privasi (PDF, DOCX, TXT). Mengombinasikan 5-word N-Gram Shingling dan Multilingual Sentence Transformers untuk mendeteksi kecocokan eksak dan parafrasa.",
      longDescription: "OpenPlagiarismChecker adalah proyek riset open-source independen untuk menganalisis kesamaan teks akademik tanpa mengirim dokumen pengguna ke layanan pihak ketiga. Dibangun dengan Python, Flask, dan PyTorch, sistem mengekstrak teks dari file PDF, DOCX, serta TXT secara lokal, lalu memadukan pencocokan eksak 5-word N-Gram Shingling dan embedding semantik Multilingual Sentence Transformers untuk melakukan rujukan silang konkuren ke lebih dari 15 repositori literatur terbuka.",
      keyFeatures: [
        "Dual-engine lokal: 5-Word N-Gram Shingling (eksak) + Multilingual Sentence Transformers (parafrasa semantik)",
        "Ekstraksi dokumen otomatis langsung dari format PDF, DOCX, dan TXT",
        "Kueri konkuren ke 15+ indeks akademik terbuka (GARUDA, OneSearch/Neliti, BASE, OpenAlex, Semantic Scholar)",
        "Transparansi skor kemiripan per fragmen kalimat tanpa ketergantungan layanan berbayar tertutup",
        "Pemrosesan lokal untuk menjaga kerahasiaan draf dokumen riset"
      ],
      techStack: ["Python", "Flask", "PyTorch", "Sentence-Transformers", "N-Gram Shingling", "NLP"],
      githubUrl: "https://github.com/Raflyf/OpenPlagiarismChecker",
      demoUrl: null,
      stars: 4
    },
    {
      id: "web-portofolio",
      title: "RaflyfPorto - AI Web Portfolio",
      category: "web",
      categoryLabel: "AI-Powered Web Platform",
      badge: "Live Production",
      description: "Platform portofolio interaktif yang memadukan React 19, Vite, Tailwind CSS v4, Vercel Serverless Functions, dan Supabase PostgreSQL. Dilengkapi Terminal AI berbantuan Prompt Engineering, RAG memory, dan dashboard telemetri.",
      longDescription: "RaflyfPorto adalah portofolio web modern sekaligus laboratorium AI interaktif yang dibangun dengan React 19, Vite, Tailwind CSS v4, dan SSR prerender. Sistem dilengkapi Terminal AI ber-routing multi-provider dengan pengayaan prompt tergrounding, Continuous RAG Memory berbasis Supabase PostgreSQL, dashboard observabilitas terproteksi PIN/OTP, serta antarmuka Ferric Liquid Glass yang dioptimalkan lewat pipeline pengujian regresi terisolasi.",
      keyFeatures: [
        "Frontend React 19 + Vite + Tailwind CSS v4 dengan SSR static prerendering dan standar aksesibilitas WCAG 2.2 AA",
        "Terminal AI interaktif berarsitektur AI-powered router + Continuous RAG Memory dan grounded portfolio context",
        "Vercel Serverless Functions dengan proteksi CORS fail-closed, rate limit, dan validasi skrip pengujian API/UI",
        "Dashboard observabilitas real-time pada Supabase PostgreSQL beserta kontrol autentikasi scrypt & Email OTP",
        "Antarmuka editorial obsidian matte terkalibrasi WCAG AA dengan akselerasi Rust untuk kernel ekstraksi RAG & memori"
      ],
      techStack: ["React 19", "Prompt Engineering", "RAG Memory", "Tailwind CSS v4", "Vercel Serverless", "Supabase PostgreSQL"],
      githubUrl: "https://github.com/Raflyf/RaflyfPorto",
      demoUrl: "https://raflyf.vercel.app/",
      stars: 2
    },
    {
      id: "spam-email-classifier",
      title: "Spam-Email Detection System",
      category: "ai-ml",
      categoryLabel: "Machine Learning Research",
      badge: "Thesis / ML Experiment",
      description: "Aplikasi web evaluasi dan klasifikasi email spam skripsi S1 dengan Python, Flask, Scikit-Learn, dan XGBoost. Membandingkan Complement Naive Bayes vs XGBoost serta Domain Adaptation untuk mengatasi Concept Drift.",
      longDescription: "Dikembangkan sebagai luaran riset skripsi S1 Informatika, aplikasi web berbasis Flask ini menguji dua model klasifikasi teks secara langsung: Complement Naive Bayes (CNB) yang dirancang untuk distribusi kelas tak seimbang dan XGBoost pada dataset email lintas era. Sistem mengimplementasikan Domain Adaptation untuk menekan penurunan akurasi akibat Concept Drift, mendukung evaluasi batch CSV, pengaturan rasio kelas, serta visualisasi Confusion Matrix dan F1-Score.",
      keyFeatures: [
        "Benchmark terpisah Complement Naive Bayes (CNB) vs XGBoost tanpa mencampur model secara keliru",
        "Penerapan Domain Adaptation untuk memitigasi Concept Drift antara dataset historis dan email modern",
        "Mode pengujian teks instan (Quick Examples) serta evaluasi massal file dataset .csv",
        "Penyesuaian fleksibel proporsi kelas data (10:90 hingga 90:10) saat eksperimen",
        "Grafik interaktif Confusion Matrix, Precision, Recall, Akurasi, dan F1-Score berbasis Chart.js"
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
      categoryLabel: "3D WebGL & Prompt-Built",
      badge: "Real-Scale Simulation",
      description: "Simulator tata surya 3D berskala 1:1 di browser dengan Three.js ES Modules, tekstur permukaan NASA/USGS/Hubble, dan custom shader GLSL. Posisi benda langit diverifikasi terhadap efemeris JPL Horizons DE441 serta katalog HYG v3.8.",
      longDescription: "Simulator astronomi berbasis Three.js dan JavaScript ES Modules yang dikembangkan menggunakan alur iterasi AI-assisted coding & prompt engineering untuk memodelkan Matahari, 8 planet, 12 satelit utama, cincin Saturnus dengan Divisi Cassini, serta sabuk 2.400 asteroid pada skala 1:1 sebenarnya. Shader GLSL kustom menangani transisi siang-malam Bumi, lampu kota, dan lapisan awan bergerak, dengan deviasi sudut planet 0,0005 sampai 0,15 derajat terhadap data JPL Horizons DE441.",
      keyFeatures: [
        "Proporsi jarak dan radius skala 1:1 tanpa pembesaran dengan validasi terhadap efemeris JPL Horizons DE441 (0,0005-0,15 deg)",
        "Tekstur permukaan asli NASA/USGS/Hubble resolusi tinggi serta normal map relief permukaan planet",
        "Shader GLSL khusus Bumi siang/malam lengkap dengan efek pencahayaan kota dan atmosfer",
        "Pemodelan cincin Saturnus ber-Divisi Cassini, sabuk 2.400 asteroid, dan latar bintang katalog HYG v3.8",
        "Navigasi kamera bebas WASD + zoom permukaan ala penjelajah antariksa dan tur terpandu"
      ],
      techStack: ["JavaScript ES Modules", "Three.js", "GLSL Shaders", "JPL Horizons DE441", "HYG v3.8", "AI-Assisted Dev"],
      githubUrl: "https://github.com/Raflyf/solar_system",
      demoUrl: "https://solarsystem3d-simulation.vercel.app/",
      stars: 1
    },
    {
      id: "laser-pointer-ppt",
      title: "laser_pointer_PPT",
      category: "tools",
      categoryLabel: "Interactive Remote / WebSockets",
      badge: "Touchless PPT Control",
      description: "Pengendali presentasi PowerPoint dari browser smartphone tanpa kabel maupun aplikasi tambahan. Memakai Flask-SocketIO, PyAutoGUI, sensor gyroscope mobile, touchpad dua jari, pairing QR-code, dan token akses acak.",
      longDescription: "Aplikasi berbasis Python Flask-SocketIO dan PyAutoGUI yang mengubah browser HP menjadi touchpad natural, pengendali slide, serta laser pointer virtual di layar laptop Windows. Dibangun untuk keperluan presentasi praktis dengan pemindaian QR-code lokal, kontrol gyroscope melalui DeviceOrientationEvent, dua mode laser pointer (Ctrl+L PowerPoint maupun overlay layar), dan token keamanan acak per sesi.",
      keyFeatures: [
        "Touchpad responsif 1-jari & scroll 2-jari dari browser HP tanpa instalasi aplikasi tambahan",
        "Transmisi kontrol real-time berlatensi rendah menggunakan WebSocket (Flask-SocketIO) dan PyAutoGUI",
        "Kontrol kursor berbasis sensor orientasi gyroscope mobile dan navigasi slide Next/Prev/F5/Esc",
        "Dua mode laser pointer: shortcut PowerPoint (Ctrl+L) serta mode overlay laser layar penuh",
        "Pairing instan via QR code lokal dengan validasi token dinamis (secrets.token_urlsafe)"
      ],
      techStack: ["Python", "Flask-SocketIO", "PyAutoGUI", "WebSockets", "DeviceOrientation API", "HTML/JS"],
      githubUrl: "https://github.com/Raflyf/laser_pointer_PPT",
      demoUrl: null,
      stars: 2
    },
    {
      id: "fotokita-blur",
      title: "FotoKitaBlur",
      category: "tools",
      categoryLabel: "Computer Vision / Privacy",
      badge: "Edge Vision Tool",
      description: "Aplikasi deteksi gestur tangan via webcam untuk efek visual interaktif dan privasi wajah otomatis. Berjalan lokal di sisi klien menggunakan MediaPipe Tasks Vision (tanpa upload frame) serta dilengkapi aplikasi GUI Python/OpenCV.",
      longDescription: "FotoKitaBlur mendeteksi gestur tangan secara langsung di perangkat pengguna memakai MediaPipe Tasks Vision di browser dan opsi aplikasi desktop Python/OpenCV (`gui_app.py`). Saat gestur dua jari (V-Sign / peace) terdeteksi, wajah di depan kamera disamarkan secara lokal demi privasi tanpa mengunggah frame ke server mana pun, sementara gestur hati satu/dua tangan atau gestur lain memicu animasi dan panel Kamus Gestur berbahasa Indonesia.",
      keyFeatures: [
        "Deteksi landmark tangan dan wajah real-time secara lokal via MediaPipe Tasks Vision",
        "Privasi terjaga: seluruh pemrosesan frame webcam berlangsung di perangkat tanpa unggah ke server",
        "Sensor gestur interaktif: V-Sign (blur wajah otomatis) serta efek partikel emoji interaktif",
        "Panel Kamus Gestur terintegrasi dan kontrol sensitivitas/intensitas blur",
        "Tersedia versi GUI desktop Python/OpenCV mandiri lengkap dengan slider penyesuaian"
      ],
      techStack: ["JavaScript", "MediaPipe Tasks Vision", "OpenCV Python", "Flask", "WebRTC"],
      githubUrl: "https://github.com/Raflyf/FotoKitaBlur",
      demoUrl: null,
      stars: 2
    }
  ],
  en: [
    {
      id: "livelydesk",
      title: "LivelyDesk",
      category: "web",
      categoryLabel: "Web Product Portal & Showcase",
      badge: "Ecosystem Portal",
      description: "Official unified web showcase and release portal for four native Rust applications across Windows and Android (WallpaperLive, TransparentBar, Ferric, and Ferric Android), built with React 19, TypeScript, and structured Prompt Engineering.",
      longDescription: "LivelyDesk unifies documentation, visual showcases, and live GitHub Releases installers for four native Rust projects: WallpaperLive, TransparentBar, Ferric Desktop, and Ferric Android. Crafted with React 19, TypeScript, and Tailwind CSS v4 through AI-assisted workflows and clean prompt architecture, the portal ships bilingual ID/EN static routes, dual themes, and an interactive native vs software memory benchmark comparison.",
      keyFeatures: [
        "Unified product pages and documentation for WallpaperLive, TransparentBar, Ferric Desktop, and Ferric Android",
        "Live app versions and Windows/Android download links synced from GitHub Releases metadata",
        "Full Indonesian & English localization with SEO-friendly canonical and hreflang routes",
        "Light/Dark theme switching (Cream & Ink Black) plus viewport-aware media preview controls",
        "Interactive GPU vs software playback resource comparison built with clean client components"
      ],
      techStack: ["React 19", "TypeScript", "Vite", "Tailwind CSS v4", "Vercel Serverless", "Prompt Engineering"],
      githubUrl: "https://github.com/Raflyf/LivelyDesk",
      demoUrl: "https://livelydesk.vercel.app",
      stars: 1
    },
    {
      id: "ferric",
      title: "Ferric",
      category: "tools",
      categoryLabel: "Native Rust Desktop & Android",
      badge: "Windows + Android Audio",
      description: "Local-first music player for Windows and Android forged on a shared Rust audio core. Built with AI-assisted Rust/Kotlin engineering: DirectX 11 Makepad & Jetpack Compose AGSL UI, lossless dual-deck audio, and Spotify & YT Music sync.",
      longDescription: "Ferric pairs a native DirectX 11 Windows desktop client (Makepad + Windows 11 Acrylic) and a Jetpack Compose Android 9+ companion app (Oboe + AGSL optical Liquid Glass) over a shared pure-Rust audio core (v0.1.4). Developed with iterative AI-assisted architecture and prompt-driven refinement, Ferric delivers gapless FLAC/Opus/AAC/MP3 playback, 64-bit 10-band parametric EQ, two-way Spotify & YouTube Music sync, OpenSubsonic support, synced lyrics, Share Studio exports, and E2EE TOFU X25519 Ferric Connect.",
      keyFeatures: [
        "Cross-platform native architecture sharing one Rust core across Windows (Makepad DirectX 11) and Android 9+ (Compose & Oboe)",
        "Dual-deck gapless audio engine with 64-bit 10-band parametric EQ and 256-tap sinc resampling",
        "Two-way Spotify (Free & Premium) and YouTube Music sync alongside local lossless libraries & OpenSubsonic",
        "TOFU X25519 encrypted Ferric Connect playback handoff plus Share Studio Photo, MP4 Video & 3D Poster exports",
        "Built iteratively via AI-assisted Rust & Kotlin workflows with fast SQLite indexing and zero Electron overhead"
      ],
      techStack: ["Rust", "DirectX 11 / Makepad", "Kotlin / Jetpack Compose", "SQLite", "Spotify & YT Music Sync", "AI-Assisted Dev"],
      githubUrl: "https://github.com/Raflyf/Ferric",
      demoUrl: "https://livelydesk.vercel.app/ferric",
      stars: 1
    },
    {
      id: "wallpaper-live",
      title: "WallpaperLive",
      category: "tools",
      categoryLabel: "Windows Desktop App",
      badge: "Live Wallpaper Rust",
      description: "Native Windows live wallpaper engine built in Rust for local videos, GIFs, and images. Features per-monitor libmpv D3D11 playback, optional GPU SDR transcode caching, 3x3 thumbnail browsing, and auto-pause triggers.",
      longDescription: "WallpaperLive uses Rust, Win32 APIs, and libmpv to run local video, GIF, and image files smoothly as Windows desktop wallpapers. Shaped through AI-assisted systems prototyping, it supports per-monitor media assignment, a 3x3 thumbnail library, optional 4K-to-SDR cache transcoding (NVENC/AMF/QSV or libx264), FPS & Fill/Fit controls, and automatic playback pauses during fullscreen apps, battery operation, or locked sessions.",
      keyFeatures: [
        "Hardware-accelerated D3D11 playback via libmpv for local MP4/WebM/GIF/image wallpapers",
        "Independent wallpaper selection, scaling, FPS caps, and audio routing per display",
        "Optional GPU SDR cache optimizer (NVENC, AMF, QSV, and libx264 fallback) with 5 quality presets",
        "Smart auto-pause when fullscreen/maximized windows, battery mode, or session lock engage",
        "Lightweight Smoked Acrylic UI with optional Desktop Day Clock widget and TransparentBar launcher"
      ],
      techStack: ["Rust", "Win32 API", "libmpv", "D3D11", "NVENC / AMF / QSV", "AI-Assisted Dev"],
      githubUrl: "https://github.com/Raflyf/WallpaperLive",
      demoUrl: "https://livelydesk.vercel.app/wallpaperlive",
      stars: 3
    },
    {
      id: "transparent-bar",
      title: "TransparentBar",
      category: "tools",
      categoryLabel: "Windows Desktop Utility",
      badge: "Transparent Taskbar",
      description: "Lightweight native Rust system-tray utility that makes Windows 10 and 11 taskbars cleanly transparent. Supports legacy and XAML taskbars, maximized-window color connectors, optional sign-in startup, and clean taskbar restoration.",
      longDescription: "TransparentBar removes the solid taskbar backdrop on Windows 10 & 11 x64 while leaving pinned icons and system controls crisp. Built with Rust, Win32, and Windows XAML compatibility using AI-assisted Win32 debugging, it offers an optional gradient edge connector for maximized windows, versioned bridge DLL WiX installer upgrades, tray controls, GitHub release update checks, and full appearance restoration upon exit.",
      keyFeatures: [
        "Clean taskbar transparency supporting both legacy and XAML Windows 10/11 x64 taskbars",
        "Optional gradient & grid connector dynamically matching maximized window edge colors",
        "Compact native system tray menu with optional startup at sign-in and clean Exit restore",
        "Conflict-free versioned bridge DLL packaged in per-user WiX .msi installer and portable ZIP",
        "Built-in GitHub Releases version check for straightforward manual updates"
      ],
      techStack: ["Rust", "Win32 API", "Windows XAML", "System Tray", "WiX MSI", "AI-Assisted Dev"],
      githubUrl: "https://github.com/Raflyf/TransparentBar",
      demoUrl: "https://livelydesk.vercel.app/transparentbar",
      stars: 1
    },
    {
      id: "chat-bot",
      title: "FreeAiBot (chat-bot)",
      category: "ai-ml",
      categoryLabel: "AI-Powered Agent & Multimodal",
      badge: "WhatsApp & Telegram Bot",
      description: "AI-powered 24/7 multimodal assistant for WhatsApp and Telegram built with TypeScript, Vercel Serverless, and Supabase PostgreSQL. Features contextual prompt engineering, 6-tier LLM failover, ~500ms Whisper STT, and document analysis.",
      longDescription: "FreeAiBot is a 24/7 multimodal conversational AI assistant operating across WhatsApp (Meta Cloud API & Baileys paired with the native Rust tray watchdog Baileys Backup) and Telegram Bot API, backed by TypeScript, Vercel Serverless, and Supabase PostgreSQL. Guided by structured prompt engineering and contextual memory (/salah corrections), it orchestrates a 6-tier Cloud LLM failover chain plus optional Self-Hosted Local AI VPS, ~500ms Whisper audio transcription, TTS voice notes, Office/PDF parsing, and JSONL/CSV exports.",
      keyFeatures: [
        "6-tier Cloud LLM failover (OpenCode, Cloudflare, Groq, DreamPrompting, OpenRouter, Gemini) + optional Local AI VPS",
        "Designed with structured Prompt Engineering, isolated group modes (/mention, /nimbrung), and persistent user memory",
        "Full multimodality: image vision, PDF/Word/Excel/PPT parsing, ~500ms Whisper STT, and TTS voice notes",
        "Native Rust Windows tray watchdog (Baileys Backup) for local WhatsApp session continuity & reminders",
        "JSONL/CSV conversation export pipeline and per-key quota monitoring via Supabase dashboard"
      ],
      techStack: ["TypeScript", "Prompt Engineering", "Multi-LLM Failover", "Whisper AI", "Vercel Serverless", "Supabase PostgreSQL"],
      githubUrl: "https://github.com/Raflyf/chat-bot",
      demoUrl: "https://free-chatbot-ai.vercel.app",
      stars: 2
    },
    {
      id: "open-plagiarism-checker",
      title: "OpenPlagiarismChecker",
      category: "ai-ml",
      categoryLabel: "AI / NLP Research",
      badge: "Local NLP Engine",
      description: "Privacy-first local NLP similarity checker for academic documents (PDF, DOCX, TXT). Pairs 5-word N-Gram Shingling with Multilingual Sentence Transformers to detect both exact overlap and contextual paraphrasing.",
      longDescription: "OpenPlagiarismChecker is an independent open-source research engine built with Python, Flask, and PyTorch to inspect academic document similarity locally without sending drafts to proprietary clouds. It extracts text cleanly from PDF, DOCX, and TXT files, then pairs deterministic 5-word N-Gram Shingling with Multilingual Sentence Transformers semantic embeddings to cross-reference 15+ open academic repositories concurrently.",
      keyFeatures: [
        "Dual local NLP pipeline: 5-Word N-Gram Shingling (exact strings) + Multilingual Sentence Transformers (paraphrases)",
        "Direct text extraction from PDF, DOCX, and TXT files on local storage",
        "Concurrent querying across 15+ open academic literature sources (GARUDA, Neliti/OneSearch, BASE, OpenAlex, Semantic Scholar)",
        "Transparent sentence-level similarity scoring built for reproducible academic exploration",
        "Zero third-party document upload, preserving research draft privacy"
      ],
      techStack: ["Python", "Flask", "PyTorch", "Sentence-Transformers", "N-Gram Shingling", "NLP"],
      githubUrl: "https://github.com/Raflyf/OpenPlagiarismChecker",
      demoUrl: null,
      stars: 4
    },
    {
      id: "web-portofolio",
      title: "RaflyfPorto - AI Web Portfolio",
      category: "web",
      categoryLabel: "AI-Powered Web Platform",
      badge: "Live Production",
      description: "Interactive portfolio platform combining React 19, Vite, Tailwind CSS v4, Vercel Serverless Functions, and Supabase PostgreSQL. Features a Prompt-Engineered AI Terminal, Continuous RAG Memory, and telemetry dashboard.",
      longDescription: "RaflyfPorto serves as both an interactive portfolio and an AI Developer Lab engineered with React 19, Vite, Tailwind CSS v4, and static SSR prerendering. It embeds a prompt-engineered Terminal AI backed by multi-provider failover and Supabase RAG Memory, a PIN/OTP-secured observability dashboard, Ferric Liquid Glass optics with Rust-baked displacement maps, and an isolated regression test suite covering security and performance.",
      keyFeatures: [
        "React 19 + Vite + Tailwind CSS v4 frontend with static SSR prerendering and WCAG 2.2 AA accessibility",
        "Grounded Terminal AI router with structured prompt engineering, multi-provider failover & Continuous RAG Memory",
        "Fail-closed Vercel Node.js APIs with CORS strictness, persisted rate limiting & automated regression tests",
        "Supabase PostgreSQL observability console authenticated via salted scrypt PIN & Email OTP",
        "WCAG AA calibrated matte obsidian editorial UI backed by Rust-compiled RAG extraction and memory filter kernels"
      ],
      techStack: ["React 19", "Prompt Engineering", "RAG Memory", "Tailwind CSS v4", "Vercel Serverless", "Supabase PostgreSQL"],
      githubUrl: "https://github.com/Raflyf/RaflyfPorto",
      demoUrl: "https://raflyf.vercel.app/",
      stars: 2
    },
    {
      id: "spam-email-classifier",
      title: "Spam-Email Detection System",
      category: "ai-ml",
      categoryLabel: "Machine Learning Research",
      badge: "Thesis / ML Experiment",
      description: "Undergraduate thesis Machine Learning web app built in Python, Flask, Scikit-Learn, and XGBoost. Benchmarks Complement Naive Bayes vs XGBoost and applies Domain Adaptation to mitigate Concept Drift across modern email datasets.",
      longDescription: "Built as an Informatics undergraduate thesis artifact, this Flask web application evaluates Complement Naive Bayes (tailored for imbalanced text corpora) separately against XGBoost on historical vs contemporary email sets. It implements Domain Adaptation to address Concept Drift, supports batch CSV dataset testing, flexible class ratio tuning (10:90 to 90:10), experiment logging, and interactive Chart.js Confusion Matrix metrics.",
      keyFeatures: [
        "Independent benchmark comparing Complement Naive Bayes (CNB) vs XGBoost across historical and modern corpora",
        "Domain Adaptation workflow addressing real-world Concept Drift between email eras",
        "Real-time text testing with Quick Examples plus bulk CSV evaluation mode",
        "Flexible class distribution ratio controls (10:90 up to 90:10) and experiment history tracking",
        "Interactive Confusion Matrix, Accuracy, Precision, Recall, and F1-Score visualizations via Chart.js"
      ],
      techStack: ["Python", "Scikit-Learn", "XGBoost", "Flask", "Pandas", "Chart.js"],
      githubUrl: "https://github.com/Raflyf/Spam-Email",
      demoUrl: null,
      stars: 1
    },
    {
      id: "solar-system",
      title: "Tata Surya 3D - 1:1 Scale Simulation",
      category: "tools",
      categoryLabel: "3D WebGL & Prompt-Built",
      badge: "Real-Scale Simulation",
      description: "Browser-based 1:1 true-scale 3D solar system simulator using Three.js ES Modules, authentic NASA/USGS/Hubble imagery, custom GLSL shaders, and verified JPL Horizons DE441 ephemerides alongside HYG v3.8 stars.",
      longDescription: "An educational WebGL astronomy simulator crafted with Three.js ES Modules through AI-assisted iterative coding and prompt engineering. Models the Sun, 8 planets, 12 major moons, Saturn's Cassini Division rings, and a 2,400-body asteroid belt at true 1:1 scale without exaggerated radii, pairing custom Earth day/night GLSL shaders with planetary positions cross-checked against JPL Horizons DE441 ephemerides (0.0005-0.15 deg deviation) and the HYG v3.8 catalog.",
      keyFeatures: [
        "True 1:1 scale distances & radii cross-checked against JPL Horizons DE441 (0.0005-0.15 deg range)",
        "Authentic high-resolution NASA/USGS/Hubble planetary textures and crater relief normal maps",
        "Custom Earth day/night GLSL shader displaying city lights, atmosphere, and moving clouds",
        "Cassini Division Saturnian ring geometry, 2,400-object asteroid belt, and HYG v3.8 star field",
        "Free-flight WASD camera, surface-level mouse wheel zoom, satellite focus mode, and guided tours"
      ],
      techStack: ["JavaScript ES Modules", "Three.js", "GLSL Shaders", "JPL Horizons DE441", "HYG v3.8", "AI-Assisted Dev"],
      githubUrl: "https://github.com/Raflyf/solar_system",
      demoUrl: "https://solarsystem3d-simulation.vercel.app/",
      stars: 1
    },
    {
      id: "laser-pointer-ppt",
      title: "laser_pointer_PPT",
      category: "tools",
      categoryLabel: "Interactive Remote / WebSockets",
      badge: "Touchless PPT Control",
      description: "Wireless smartphone browser controller and virtual laser pointer for PowerPoint without installing mobile apps. Powered by Flask-SocketIO WebSockets, PyAutoGUI, DeviceOrientation gyroscope tracking, QR pairing, and dynamic tokens.",
      longDescription: "Turns a Windows laptop into a lightweight presentation host and any mobile browser into a low-latency touchpad and virtual laser pointer over local Wi-Fi. Built with Python Flask-SocketIO and PyAutoGUI, it features 1-finger cursor control, 2-finger inertial scrolling, gyroscope pointer tracking via DeviceOrientationEvent, two laser pointer modes (PowerPoint Ctrl+L or screen overlay), QR-code pairing, and cryptographically random session tokens.",
      keyFeatures: [
        "Mobile-first browser touchpad (1-finger cursor, 2-finger inertial scroll, tap & double-tap clicks) with zero app install",
        "Low-latency bidirectional control via Flask-SocketIO WebSockets and PyAutoGUI automation",
        "Optional mobile gyroscope cursor control via DeviceOrientationEvent and Next/Prev/F5/Esc controls",
        "Dual laser pointer modes supporting PowerPoint native Ctrl+L or full-screen overlay",
        "Instant QR-code LAN pairing protected by per-session random access tokens"
      ],
      techStack: ["Python", "Flask-SocketIO", "PyAutoGUI", "WebSockets", "DeviceOrientation API", "HTML/JS"],
      githubUrl: "https://github.com/Raflyf/laser_pointer_PPT",
      demoUrl: null,
      stars: 2
    },
    {
      id: "fotokita-blur",
      title: "FotoKitaBlur",
      category: "tools",
      categoryLabel: "Computer Vision / Privacy",
      badge: "Edge Vision Tool",
      description: "Client-side webcam hand-gesture detection app combining MediaPipe Tasks Vision in the browser with a standalone Python/OpenCV GUI fallback. Triggers automatic privacy face blur on V-Sign gestures and playful visual effects locally.",
      longDescription: "FotoKitaBlur detects hand gestures directly from a webcam stream on-device using MediaPipe Tasks Vision in the browser alongside an interactive Python OpenCV desktop app (`gui_app.py`). A two-finger V-Sign automatically obscures faces for camera privacy without transmitting frames externally, while heart and custom gestures trigger floating emoji/crown overlays backed by an integrated Indonesian gesture guide.",
      keyFeatures: [
        "Real-time hand gesture and face tracking locally via MediaPipe Tasks Vision",
        "100% client-side privacy preservation with zero camera frames uploaded externally",
        "V-Sign automatic face blur trigger plus interactive heart/hand gesture visual effects",
        "Integrated Indonesian gesture dictionary with blur intensity and sensitivity sliders",
        "Includes standalone Python OpenCV desktop GUI mode (gui_app.py)"
      ],
      techStack: ["JavaScript", "MediaPipe Tasks Vision", "OpenCV Python", "Flask", "WebRTC"],
      githubUrl: "https://github.com/Raflyf/FotoKitaBlur",
      demoUrl: null,
      stars: 2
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
      pdfUrl: "/certificates/bnsp-analis-program.pdf",
      images: [
        "/certificates/images/bnsp-analis-program-1.webp",
        "/certificates/images/bnsp-analis-program-2.webp"
      ],
      imageUrl: "/certificates/images/bnsp-analis-program-1.webp",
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
      pdfUrl: "/certificates/mikrotik-mtcna-2025.pdf",
      images: ["/certificates/images/mikrotik-mtcna-2025.webp"],
      imageUrl: "/certificates/images/mikrotik-mtcna-2025.webp",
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
      pdfUrl: "/certificates/python-essentials-pcap-cisco.pdf",
      images: ["/certificates/images/python-essentials-pcap-cisco.webp"],
      imageUrl: "/certificates/images/python-essentials-pcap-cisco.webp",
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
      pdfUrl: "/certificates/seminar-cloud-computing-blockchain-ubsi.pdf",
      images: ["/certificates/images/seminar-cloud-computing-blockchain-ubsi.webp"],
      imageUrl: "/certificates/images/seminar-cloud-computing-blockchain-ubsi.webp",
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
      pdfUrl: "/certificates/bootcamp-software-dev-network-security.pdf",
      images: ["/certificates/images/bootcamp-software-dev-network-security.webp"],
      imageUrl: "/certificates/images/bootcamp-software-dev-network-security.webp",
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
      pdfUrl: "/certificates/seminar-cloud-computing-specialist.pdf",
      images: ["/certificates/images/seminar-cloud-computing-specialist.webp"],
      imageUrl: "/certificates/images/seminar-cloud-computing-specialist.webp",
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
      pdfUrl: "/certificates/google-profil-bisnis-ecommerce-kominfo.pdf",
      images: [
        "/certificates/images/google-profil-bisnis-ecommerce-kominfo-1.webp",
        "/certificates/images/google-profil-bisnis-ecommerce-kominfo-2.webp"
      ],
      imageUrl: "/certificates/images/google-profil-bisnis-ecommerce-kominfo-1.webp",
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
      pdfUrl: "/certificates/workshop-slicing-ui-tailwind.pdf",
      images: ["/certificates/images/workshop-slicing-ui-tailwind.webp"],
      imageUrl: "/certificates/images/workshop-slicing-ui-tailwind.webp",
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
      pdfUrl: "/certificates/simulasi-kerja-fullstack-harisenin.pdf",
      images: ["/certificates/images/simulasi-kerja-fullstack-harisenin.webp"],
      imageUrl: "/certificates/images/simulasi-kerja-fullstack-harisenin.webp",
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
      pdfUrl: "/certificates/coding-camp-javascript-harisenin.pdf",
      images: ["/certificates/images/coding-camp-javascript-harisenin.webp"],
      imageUrl: "/certificates/images/coding-camp-javascript-harisenin.webp",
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
      pdfUrl: "/certificates/bnsp-analis-program.pdf",
      images: [
        "/certificates/images/bnsp-analis-program-1.webp",
        "/certificates/images/bnsp-analis-program-2.webp"
      ],
      imageUrl: "/certificates/images/bnsp-analis-program-1.webp",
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
      pdfUrl: "/certificates/mikrotik-mtcna-2025.pdf",
      images: ["/certificates/images/mikrotik-mtcna-2025.webp"],
      imageUrl: "/certificates/images/mikrotik-mtcna-2025.webp",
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
      pdfUrl: "/certificates/python-essentials-pcap-cisco.pdf",
      images: ["/certificates/images/python-essentials-pcap-cisco.webp"],
      imageUrl: "/certificates/images/python-essentials-pcap-cisco.webp",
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
      pdfUrl: "/certificates/seminar-cloud-computing-blockchain-ubsi.pdf",
      images: ["/certificates/images/seminar-cloud-computing-blockchain-ubsi.webp"],
      imageUrl: "/certificates/images/seminar-cloud-computing-blockchain-ubsi.webp",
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
      pdfUrl: "/certificates/bootcamp-software-dev-network-security.pdf",
      images: ["/certificates/images/bootcamp-software-dev-network-security.webp"],
      imageUrl: "/certificates/images/bootcamp-software-dev-network-security.webp",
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
      pdfUrl: "/certificates/seminar-cloud-computing-specialist.pdf",
      images: ["/certificates/images/seminar-cloud-computing-specialist.webp"],
      imageUrl: "/certificates/images/seminar-cloud-computing-specialist.webp",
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
      pdfUrl: "/certificates/google-profil-bisnis-ecommerce-kominfo.pdf",
      images: [
        "/certificates/images/google-profil-bisnis-ecommerce-kominfo-1.webp",
        "/certificates/images/google-profil-bisnis-ecommerce-kominfo-2.webp"
      ],
      imageUrl: "/certificates/images/google-profil-bisnis-ecommerce-kominfo-1.webp",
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
      pdfUrl: "/certificates/workshop-slicing-ui-tailwind.pdf",
      images: ["/certificates/images/workshop-slicing-ui-tailwind.webp"],
      imageUrl: "/certificates/images/workshop-slicing-ui-tailwind.webp",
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
      pdfUrl: "/certificates/simulasi-kerja-fullstack-harisenin.pdf",
      images: ["/certificates/images/simulasi-kerja-fullstack-harisenin.webp"],
      imageUrl: "/certificates/images/simulasi-kerja-fullstack-harisenin.webp",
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
      pdfUrl: "/certificates/coding-camp-javascript-harisenin.pdf",
      images: ["/certificates/images/coding-camp-javascript-harisenin.webp"],
      imageUrl: "/certificates/images/coding-camp-javascript-harisenin.webp",
      description: "Foundations of JavaScript programming logic, interactive DOM manipulation, event lifecycle handling, and asynchronous JavaScript patterns.",
      skillsGained: ["JavaScript Fundamentals", "DOM Manipulation", "Event Handling", "Async JS"]
    }
  ]
};

export const TIMELINE_DATA_I18N = {
  id: [
    {
      type: "education",
      period: "Sep 2022 - Agu 2026",
      title: "Sarjana Komputer (S1 Informatika - IPK 3.93/4.00)",
      institution: "Universitas Bina Sarana Informatika (UBSI), Sukabumi",
      description: "Peserta IT Bootcamp Software Development & Network Security FTI UBSI (2024). Berfokus pada AI Application Engineering, Prompt Engineering, Machine Learning, Basis Data SQL, Jaringan Komputer (MTCNA), serta pengembangan perangkat lunak."
    },
    {
      period: "Jan 2023 - Sekarang",
      title: "Freelance IT Support & Workflow Automation",
      institution: "Freelance - Cianjur, Indonesia",
      description: "Merancang otomatisasi alur spreadsheet operasional (Google Sheets/Excel) untuk penghitungan ratecard, pelacakan invoice, dan rekapitulasi rapor sekolah guna mengurangi kesalahan manual, disertai instalasi Windows/Linux, diagnostik hardware, backup rutin, serta pemulihan data."
    },
    {
      period: "Feb - Jun 2024",
      title: "Peserta Kampus Mengajar Angkatan 7",
      institution: "Kemendikbudristek RI - Cianjur, Indonesia",
      description: "Menjalankan program literasi digital dan adopsi teknologi bersama guru mitra selama penempatan 4 bulan, sekaligus mengelola dokumentasi media publikasi dan menyusun laporan evaluasi program kerja kementerian."
    },
    {
      period: "Jan 2023 - Mei 2024",
      title: "Anggota Divisi Pendidikan - HIMAIF UBSI",
      institution: "Himpunan Mahasiswa Informatika (HIMAIF) UBSI - Sukabumi",
      description: "Merancang dan menyelenggarakan workshop teknis serta program edukasi untuk meningkatkan kompetensi mahasiswa informatika, sekaligus mengoordinasikan seminar IT kampus dan edukasi teknologi ke sekolah mitra."
    },
    {
      period: "Agu - Sep 2023",
      title: "Magang Administrasi & Sistem",
      institution: "Dinas Kelautan, Perikanan, dan Peternakan - Cianjur",
      description: "Melaksanakan pencatatan pembukuan kas digital dan arsip keuangan terstruktur untuk menjaga akurasi administrasi dinas, serta menyinkronkan data dokumen dan lembar pelaporan operasional internal."
    }
  ],
  en: [
    {
      type: "education",
      period: "Sep 2022 - Aug 2026",
      title: "Bachelor of Informatics (S.Kom - GPA 3.93/4.00)",
      institution: "Bina Sarana Informatika University (UBSI), Sukabumi",
      description: "Completed FTI UBSI Software Development & Network Security IT Bootcamp (2024). Focused on AI Application Engineering, Prompt Engineering, Machine Learning, SQL Databases, Computer Networks (MTCNA), and software engineering."
    },
    {
      period: "Jan 2023 - Present",
      title: "Freelance IT Support & Workflow Automation",
      institution: "Freelance - Cianjur, Indonesia",
      description: "Designed automated spreadsheet workflows (Google Sheets/Excel) for ratecard calculations, invoice tracking, and elementary report recapitulation to eliminate manual errors, alongside Windows/Linux deployments, hardware diagnostics, scheduled backups, and data recovery."
    },
    {
      period: "Feb - Jun 2024",
      title: "Kampus Mengajar Batch 7 Participant",
      institution: "Kemendikbudristek RI - Cianjur, Indonesia",
      description: "Delivered structured digital literacy and technology adoption programs over a 4-month school placement with partner teachers, while managing publication documentation and evaluation reports for ministry milestones."
    },
    {
      period: "Jan 2023 - May 2024",
      title: "Education Division Member - HIMAIF UBSI",
      institution: "Informatics Student Association (HIMAIF) UBSI - Sukabumi",
      description: "Designed and executed technical workshops and educational programs to strengthen Informatics student competencies, and coordinated campus IT seminars alongside technology outreach sessions for partner schools."
    },
    {
      period: "Aug - Sep 2023",
      title: "Administration & Systems Intern",
      institution: "Department of Marine Affairs, Fisheries, and Livestock - Cianjur",
      description: "Executed digital cash bookkeeping data entry and structured financial records to maintain departmental accuracy, and managed document archiving and administrative data synchronization across internal reporting sheets."
    }
  ]
};

// Helper getter functions for localized data access
export type PortfolioDataLang = 'id' | 'en';
export const getDeveloperProfile = (lang: PortfolioDataLang = 'id') => DEVELOPER_PROFILE_I18N[lang] || DEVELOPER_PROFILE_I18N.id;
export const getProjectsData = (lang: PortfolioDataLang = 'id') => PROJECTS_DATA_I18N[lang] || PROJECTS_DATA_I18N.id;
export const getCertificatesData = (lang: PortfolioDataLang = 'id') => CERTIFICATES_DATA_I18N[lang] || CERTIFICATES_DATA_I18N.id;
export const getTimelineData = (lang: PortfolioDataLang = 'id') => TIMELINE_DATA_I18N[lang] || TIMELINE_DATA_I18N.id;

// Backwards-compatible default exports (defaults to Indonesian)
export const DEVELOPER_PROFILE = DEVELOPER_PROFILE_I18N.id;
export const PROJECTS_DATA = PROJECTS_DATA_I18N.id;
export const CERTIFICATES_DATA = CERTIFICATES_DATA_I18N.id;
export const TIMELINE_DATA = TIMELINE_DATA_I18N.id;

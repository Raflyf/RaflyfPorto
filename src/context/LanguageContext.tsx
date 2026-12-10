import React, { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { telemetry } from '../lib/telemetry';

export const DICTIONARY = {
  id: {
    nav: {
      about: 'Tentang',
      skills: 'Keahlian',
      projects: 'Proyek',
      certificates: 'Sertifikasi',
      timeline: 'Pengalaman',
      lab: 'AI Lab',
      contact: 'Kontak',
      dashboard: 'Dashboard',
      dashboardFull: 'Dashboard Observabilitas',
      themeToggle: 'Ubah Mode Tema',
      lightMode: 'Mode Terang',
      darkMode: 'Mode Gelap',
      backToTop: 'Kembali ke Atas',
      openTerminal: 'Buka Terminal AI',
      onlineStatus: 'Online',
      returnTopTitle: 'Kembali ke Paling Atas',
      switchLanguage: 'Ganti Bahasa',
    },
    hero: {
      badge: 'AI-Powered Engineering & Portfolio Lab',
      tagline: 'Membangun aplikasi web berbasis AI, integrasi multi-provider LLM, Prompt Engineering, serta utilitas native Python, TypeScript, React, SQL, dan Rust secara praktis dan terstruktur.',
      exploreBtn: 'Jelajahi Karya',
      terminalBtn: 'Uji Terminal AI Lab',
      terminalHeader: 'rafly@node-ubsi-s1: ~/ai-workspace',
      pauseAuto: 'Jeda putar otomatis',
      resumeAuto: 'Lanjutkan putar otomatis',
      prevProject: 'Proyek Sebelumnya',
      nextProject: 'Proyek Berikutnya',
      specLabel: 'Spesifikasi',
    },
    about: {
      badge: 'Profil & Pendekatan Kerja',
      title: 'Rekayasa Aplikasi AI-Powered & Perangkat Lunak',
      subtitle: 'Menghubungkan Prompt Engineering, multi-provider LLM, NLP/ML, dan arsitektur web maupun native Rust untuk solusi yang jujur, fungsional, dan siap digunakan.',
      bioP1: 'Saya adalah AI Application & Software Engineer lulusan S1 Informatika UBSI (IPK 3.93/4.00) dengan kompetensi Analis Program terstandar BNSP serta sertifikasi jaringan MikroTik MTCNA.',
      bioP2: 'Sebagian besar karya saya memadukan alur kerja berbasis AI (AI-powered apps) dan Prompt Engineering terstruktur: mulai dari agen multimodal FreeAiBot dan riset NLP/ML (OpenPlagiarismChecker, Spam-Email), hingga aplikasi web React 19 serta utilitas Windows dan Android native Rust dalam ekosistem LivelyDesk.',
      pillarAiTitle: 'AI-Powered & Prompting',
      pillarAiDesc: 'Perancangan prompt terstruktur, RAG memory, integrasi API LLM (Gemini, Groq, OpenRouter), dan orkestrasi failover multi-tier.',
      pillarNetTitle: 'QA, Testing & Infrastruktur',
      pillarNetDesc: 'Pengujian API (Postman), skenario integrasi manual, otomatisasi Google Sheets/Excel, MikroTik MTCNA, serta administrasi Windows/Linux.',
      pillarVisionTitle: 'NLP, ML & Computer Vision',
      pillarVisionDesc: 'Implementasi PyTorch, Sentence-Transformers, Scikit-Learn/XGBoost, OpenAI Whisper, serta MediaPipe & OpenCV sisi klien.',
      pillarFullstackTitle: 'Web, SQL & Rust Systems',
      pillarFullstackDesc: 'Pengembangan React 19, TypeScript, Flask, Vercel Serverless, PostgreSQL/Supabase, serta komponen native Rust lintas desktop & Android.',
    },
    skills: {
      badge: 'Matriks Keahlian',
      title: 'Teknologi, AI Workflow & Infrastruktur',
      subtitle: 'Kompetensi pengembangan berbasis AI, Prompt Engineering, rekayasa perangkat lunak, serta pengujian QA yang digunakan di proyek nyata.',
      catMl: 'AI, Prompt Engineering & ML',
      catNet: 'Testing, QA & IT Infrastructure',
      catFullstack: 'Software, Web & SQL Systems',
      catVision: 'Native Rust, Vision & Realtime Tools',
    },
    projects: {
      badge: '11 Karya & Repositori GitHub',
      title: 'Urutan Proyek & Eksplorasi AI-Powered',
      subtitle: 'Seluruh proyek web, utilitas Rust, agen LLM, dan riset NLP/ML dengan deskripsi sesuai cakupan implementasi nyata.',
      tabAll: 'Semua Proyek',
      tabAi: 'AI & Machine Learning',
      tabTools: 'Rust & Tools',
      tabWeb: 'Web Systems',
      viewRepo: 'Kunjungi Repositori',
      githubRepo: 'GitHub Repository',
      liveDemo: 'Live Demo',
      standaloneApp: 'Standalone App',
      indexedDbs: 'Cakupan Ekosistem & Modul:',
      stars: 'Stars',
    },
    certificates: {
      badge: 'Validasi Kredensial',
      title: 'Sertifikasi Resmi & Penghargaan',
      subtitle: 'Lisensi profesional dan transkrip akademik yang divalidasi oleh lembaga tersertifikasi (BNSP, MikroTik, Cisco, dll).',
      tabAll: 'Semua Sertifikat',
      tabAi: 'AI & Python',
      tabSecurity: 'Jaringan & Keamanan',
      tabWeb: 'Web & BNSP',
      tabCloud: 'Cloud Computing',
      viewPdf: 'Lihat Dokumen PDF',
      previewTitle: 'Pratinjau sertifikat',
      close: 'Tutup Pratinjau',
      prevPage: 'Halaman Sebelumnya',
      nextPage: 'Halaman Berikutnya',
      page: 'Halaman',
      of: 'dari',
      credentialId: 'No. Kredensial',
      verify: 'Verifikasi Resmi',
      skillsTitle: 'Kompetensi Teruji',
    },
    timeline: {
      badge: 'Rekam Jejak',
      title: 'Pengalaman Akademik & Profesional',
      subtitle: 'Perjalanan pengembangan karir, mulai dari edukasi formal, sertifikasi intensif, hingga simulasi kerja praktikal.',
    },
    lab: {
      badge: 'CLI & AI Assistant',
      title: 'Terminal Developer Lab & AI',
      subtitle: 'Eksplorasi profil, riset AI/ML, dan kompetensi melalui konsol perintah atau tanyakan langsung dengan bahasa alami bebas.',
      welcome: 'Selamat datang. Silakan ketik perintah atau pertanyaan Anda terkait portofolio.',
      inputPlaceholder: 'Ketik perintah atau tanyakan sesuatu...',
    },
    contact: {
      badge: 'Terhubung',
      title: 'Mari Memulai Kolaborasi Baru',
      subtitle: 'Terbuka untuk kolaborasi riset kecerdasan buatan, rekayasa perangkat lunak, maupun peluang profesional.',
      emailDirect: 'Alamat Email Langsung',
      copyEmail: 'Salin Alamat Email',
      copied: 'Tersalin',
      whatsappDirect: 'WhatsApp Messenger',
      openWhatsapp: 'Mulai Obrolan WhatsApp',
      formName: 'Nama Lengkap',
      formNamePlaceholder: 'Nama Anda',
      formEmail: 'Alamat Email',
      formEmailPlaceholder: 'nama@domain.com',
      formMessage: 'Pesan atau Pertanyaan',
      formMessagePlaceholder: 'Tuliskan detail kolaborasi, proyek, atau pertanyaan Anda...',
      sendBtn: 'Kirim Pesan Sekarang',
      sending: 'Mengirimkan Pesan...',
      successMsg: 'Pesan berhasil terkirim. Terima kasih telah menghubungi saya, saya akan segera merespons.',
      errorRequired: 'Harap lengkapi semua kolom nama, email, dan pesan dengan benar.',
      errorEmail: 'Format alamat email tidak valid. Harap periksa kembali.',
      errorRateLimit: 'Mohon menunggu beberapa detik sebelum mengirimkan pesan kembali demi mencegah spam.',
      securityBadge: 'Dilindungi Honeypot Anti-Spam & Enkripsi SSL',
    },
    footer: {
      available: 'Tersedia untuk kolaborasi',
      rights: 'Seluruh hak cipta dilindungi.',
    },
    storyline: {
      hero: 'Overview',
      about: 'Tentang',
      skills: 'Keahlian',
      projects: 'Proyek',
      certificates: 'Sertifikasi',
      timeline: 'Pengalaman',
      lab: 'AI Lab',
      contact: 'Kontak',
      scrollTo: 'Scroll ke bagian',
    },
    dashboard: {
      auth: {
        restricted: 'Restricted Security Zone',
        gatewayTitle: 'Observability Gateway',
        gatewayDesc: 'Masukkan Master PIN keamanan untuk membuka akses metrik telemetri Supabase Cloud.',
        pinPlaceholder: '••••••',
        openPanel: 'Buka Panel Observabilitas',
        forgotPin: 'Lupa Master PIN? Pulihkan via Email OTP',
        otpDesc: 'Kirim kode 6-digit OTP pemulihan ke email administrator terdaftar:',
        sendOtp: 'Kirim OTP Pemulihan',
        sendingOtp: 'Mengirim OTP...',
        otpPlaceholder: 'Kode OTP 6-Digit',
        newPinPlaceholder: 'Master PIN Baru (4-8 Angka)',
        resetPin: 'Reset PIN & Simpan',
        verifying: 'Memverifikasi...',
        backToLogin: '← Kembali ke Layar Masuk',
        backToHome: 'Kembali ke Beranda',
        lockout: 'Menunggu {sec} detik sebelum dapat mencoba lagi...',
        dbSecurity: 'Supabase Cloud REST API & Server Scrypt Auth',
      },
      header: {
        title: 'Admin Observability',
        live: 'Supabase Live',
        cached: 'Local Cache',
        testPing: 'Uji Ping',
        testPingTitle: 'Kirim event tes langsung ke Supabase',
        changePin: 'Ubah PIN',
        changePinTitle: 'Ubah Master PIN',
        refresh: 'Segarkan',
        refreshTitle: 'Segarkan Data',
        logout: 'Keluar',
        logoutTitle: 'Keluar dari Admin',
        switchTheme: 'Ubah Mode Tema',
        switchLang: 'Ganti Bahasa',
      },
      kpi: {
        title: 'Ringkasan Metrik Kunci (KPI Telemetry)',
        views: 'Total Tayangan Halaman',
        visitors: 'Pengunjung Unik (IP Hash)',
        clicks: 'Interaksi Klik Tombol / Tautan',
        aiQueries: 'Query AI Diselesaikan',
        conversions: 'Konversi Kontak / Inquiry',
      },
      ranges: {
        today: 'Hari Ini',
        '7d': '7 Hari',
        '14d': '14 Hari',
        '30d': '30 Hari',
        all: 'Semua',
      },
      charts: {
        trafficTitle: 'Tren Trafik Kunjungan & Interaksi',
        devicesTitle: 'Rasio Perangkat Pengunjung',
        topProjectsTitle: 'Peringkat Proyek Terpopuler',
        topCertsTitle: 'Peringkat Sertifikat Dilihat',
        topReferrersTitle: 'Sumber Rujukan Pengunjung',
        eventsDistTitle: 'Distribusi Tipe Event Telemetri',
        trafficSub: 'Grafik histori page view dan click events berdasar rentang waktu',
        devicesSub: 'Komparasi distribusi akses Mobile, Desktop, dan Tablet',
        topProjectsSub: 'Proyek dengan intensitas klik dan kunjungan repo tertinggi',
        topCertsSub: 'Kredensial dengan tayangan pratinjau dan unduhan dokumen terbanyak',
        topReferrersSub: 'Asal domain lalu lintas pengunjung yang mengarah ke portofolio',
        eventsDistSub: 'Proporsi ragam interaksi telemetri yang tercatat di Supabase',
      },
      models: {
        title: 'Matriks Model AI & Monitoring Inferensi',
        subtitle: 'Status kesehatan, latensi rata-rata, dan statistik eksekusi router multi-tier.',
        searchPlaceholder: 'Cari model atau penyedia...',
        totalInferences: 'Total Inferensi',
        lastUsed: 'Terakhir Digunakan',
        never: 'Belum Ada',
        statusActive: 'Siap Pakai',
        statusReserve: 'Cadangan',
      },
      rag: {
        title: 'Penjelajah Memori RAG Jangka Panjang',
        subtitle: 'Riwayat pengetahuan kontekstual dan rekaman percakapan terindeks Supabase.',
        searchPlaceholder: 'Cari memori atau pertanyaan...',
        totalMemories: 'Total Memori Terindeks',
        roleUser: 'Pengguna',
        roleAssistant: 'Asisten AI',
        empty: 'Belum ada memori percakapan terindeks pada rentang ini.',
        page: 'Halaman',
        prev: 'Sebelumnya',
        next: 'Berikutnya',
      },
      table: {
        title: 'Aliran Aktivitas Telemetri Real-Time',
        subtitle: 'Audit trail forensik lengkap setiap interaksi pengunjung.',
        searchPlaceholder: 'Cari event, target, atau metadata...',
        exportCsv: 'Ekspor CSV',
        exportJson: 'Ekspor JSON',
        allTypes: 'Semua Tipe Event',
        colTime: 'Waktu',
        colType: 'Tipe Event',
        colTarget: 'Target / Rincian',
        colMeta: 'Metadata / Perangkat',
        colIp: 'IP & Lokasi',
        page: 'Halaman',
        prev: 'Sebelumnya',
        next: 'Berikutnya',
        empty: 'Tidak ada catatan event yang sesuai dengan filter pencarian.',
      },
      modals: {
        changePinTitle: 'Ubah Master PIN Dashboard',
        currentPin: 'Master PIN Saat Ini',
        newPin: 'Master PIN Baru (4-8 Digit)',
        confirmPin: 'Konfirmasi Master PIN Baru',
        cancel: 'Batal',
        savePin: 'Simpan PIN Baru',
      },
      backToTop: 'Kembali ke Atas Dashboard',
    }
  },
  en: {
    nav: {
      about: 'About',
      skills: 'Skills',
      projects: 'Projects',
      certificates: 'Certificates',
      timeline: 'Experience',
      lab: 'AI Lab',
      contact: 'Contact',
      dashboard: 'Dashboard',
      dashboardFull: 'Observability Dashboard',
      themeToggle: 'Toggle Theme Mode',
      lightMode: 'Light Mode',
      darkMode: 'Dark Mode',
      backToTop: 'Back to Top',
      openTerminal: 'Open AI Terminal',
      onlineStatus: 'Online',
      returnTopTitle: 'Return to Top',
      switchLanguage: 'Switch Language',
    },
    hero: {
      badge: 'AI-Powered Engineering & Portfolio Lab',
      tagline: 'Building AI-powered web applications, multi-provider LLM integrations, structured Prompt Engineering, and native Python, TypeScript, React, SQL, and Rust utilities.',
      exploreBtn: 'Explore Works',
      terminalBtn: 'Try AI Lab Terminal',
      terminalHeader: 'rafly@node-ubsi-s1: ~/ai-workspace',
      pauseAuto: 'Pause auto-slide',
      resumeAuto: 'Resume auto-slide',
      prevProject: 'Previous Project',
      nextProject: 'Next Project',
      specLabel: 'Spec',
    },
    about: {
      badge: 'Profile & Workflow',
      title: 'AI-Powered Application & Software Engineering',
      subtitle: 'Combining Prompt Engineering, multi-provider LLM APIs, NLP/ML research, and web or native Rust engineering for practical, grounded systems.',
      bioP1: 'I am an Informatics Bachelor graduate (UBSI, GPA 3.93/4.00) and AI Application & Software Engineer holding BNSP Program Analyst and MikroTik MTCNA credentials.',
      bioP2: 'Across my repositories, I focus on AI-powered applications and Prompt Engineering workflows: building the FreeAiBot multimodal LLM agent, local NLP/ML engines (OpenPlagiarismChecker and Spam-Email), interactive React 19 platforms, and cross-platform native Rust utilities inside the LivelyDesk ecosystem.',
      pillarAiTitle: 'AI-Powered & Prompting',
      pillarAiDesc: 'Structured Prompt Engineering, RAG context design, LLM API integrations (Gemini, Groq, OpenRouter), and multi-tier failover.',
      pillarNetTitle: 'QA, Testing & Infrastructure',
      pillarNetDesc: 'API testing (Postman), manual & integration test scenarios, Google Sheets/Excel automation, MikroTik MTCNA, and OS maintenance.',
      pillarVisionTitle: 'NLP, ML & Computer Vision',
      pillarVisionDesc: 'Hands-on PyTorch, Sentence-Transformers, Scikit-Learn/XGBoost benchmarks, OpenAI Whisper, and local MediaPipe & OpenCV.',
      pillarFullstackTitle: 'Web, SQL & Rust Systems',
      pillarFullstackDesc: 'React 19, TypeScript, Flask, Vercel Serverless, Supabase PostgreSQL, plus native Rust utilities across Windows and Android.',
    },
    skills: {
      badge: 'Skill Matrix',
      title: 'Technology, AI Workflow & Infrastructure',
      subtitle: 'AI-powered application skills, Prompt Engineering, software stacks, and QA tooling utilized across live builds.',
      catMl: 'AI, Prompt Engineering & ML',
      catNet: 'Testing, QA & IT Infrastructure',
      catFullstack: 'Software, Web & SQL Systems',
      catVision: 'Native Rust, Vision & Realtime Tools',
    },
    projects: {
      badge: '11 GitHub Repositories',
      title: 'Project Showcase & AI-Powered Builds',
      subtitle: 'Web portals, native Rust tools, multimodal LLM agents, and NLP/ML research presented accurately without exaggeration.',
      tabAll: 'All Projects',
      tabAi: 'AI & Machine Learning',
      tabTools: 'Rust & Tools',
      tabWeb: 'Web Systems',
      viewRepo: 'View Repository',
      githubRepo: 'GitHub Repository',
      liveDemo: 'Live Demo',
      standaloneApp: 'Standalone App',
      indexedDbs: 'Ecosystem & Highlight Scope:',
      stars: 'Stars',
    },
    certificates: {
      badge: 'Credential Verification',
      title: 'Official Certifications & Credentials',
      subtitle: 'Professional licenses and academic transcripts verified by accredited institutions (BNSP, MikroTik, Cisco, etc).',
      tabAll: 'All Certificates',
      tabAi: 'AI & Python',
      tabSecurity: 'Network & Security',
      tabWeb: 'Web & BNSP',
      tabCloud: 'Cloud Computing',
      viewPdf: 'View PDF Document',
      previewTitle: 'Certificate preview',
      close: 'Close Preview',
      prevPage: 'Previous Page',
      nextPage: 'Next Page',
      page: 'Page',
      of: 'of',
      credentialId: 'Credential ID',
      verify: 'Official Verification',
      skillsTitle: 'Verified Competencies',
    },
    timeline: {
      badge: 'Track Record',
      title: 'Academic & Professional Experience',
      subtitle: 'Career development journey, spanning formal education, accredited certifications, and practical workplace simulations.',
    },
    lab: {
      badge: 'CLI & AI Assistant',
      title: 'Terminal Developer Lab & AI',
      subtitle: 'Explore profile, AI/ML research, and core competencies via interactive CLI commands or free-form natural queries.',
      welcome: 'Welcome. Please enter a command or query regarding the portfolio and research.',
      inputPlaceholder: 'Type a command or ask a question...',
    },
    contact: {
      badge: 'Get In Touch',
      title: 'Initiate Collaboration or Inquiry',
      subtitle: 'Open for AI/ML research collaborations, software engineering initiatives, and professional opportunities.',
      emailDirect: 'Direct Email Address',
      copyEmail: 'Copy Email Address',
      copied: 'Copied',
      whatsappDirect: 'WhatsApp Messenger',
      openWhatsapp: 'Start WhatsApp Chat',
      formName: 'Full Name',
      formNamePlaceholder: 'Your Name',
      formEmail: 'Email Address',
      formEmailPlaceholder: 'name@domain.com',
      formMessage: 'Message or Inquiry',
      formMessagePlaceholder: 'Describe your project, collaboration details, or inquiry...',
      sendBtn: 'Send Message Now',
      sending: 'Sending Message...',
      successMsg: 'Message sent successfully. Thank you for reaching out, I will reply shortly.',
      errorRequired: 'Please fill in all required fields (name, email, and message).',
      errorEmail: 'Invalid email address format. Please verify and try again.',
      errorRateLimit: 'Please wait a few seconds before sending another message to prevent spam.',
      securityBadge: 'Protected by Anti-Spam Honeypot & SSL Encryption',
    },
    footer: {
      available: 'Available for collaboration',
      rights: 'All rights reserved.',
    },
    storyline: {
      hero: 'Overview',
      about: 'About',
      skills: 'Skills',
      projects: 'Projects',
      certificates: 'Certificates',
      timeline: 'Experience',
      lab: 'AI Lab',
      contact: 'Contact',
      scrollTo: 'Scroll to',
    },
    dashboard: {
      auth: {
        restricted: 'Restricted Security Zone',
        gatewayTitle: 'Observability Gateway',
        gatewayDesc: 'Enter Master Security PIN to access Supabase Cloud telemetry and observability metrics.',
        pinPlaceholder: '••••••',
        openPanel: 'Open Observability Panel',
        forgotPin: 'Forgot Master PIN? Recover via Email OTP',
        otpDesc: 'Send a 6-digit recovery OTP to registered administrator email:',
        sendOtp: 'Send Recovery OTP',
        sendingOtp: 'Sending OTP...',
        otpPlaceholder: '6-Digit OTP Code',
        newPinPlaceholder: 'New Master PIN (4-8 Digits)',
        resetPin: 'Reset PIN & Save',
        verifying: 'Verifying...',
        backToLogin: '← Back to Login Screen',
        backToHome: 'Back to Home',
        lockout: 'Waiting {sec} seconds before trying again...',
        dbSecurity: 'Supabase Cloud REST API & Server Scrypt Auth',
      },
      header: {
        title: 'Admin Observability',
        live: 'Supabase Live',
        cached: 'Local Cache',
        testPing: 'Ping Test',
        testPingTitle: 'Send live test event to Supabase',
        changePin: 'Change PIN',
        changePinTitle: 'Change Master PIN',
        refresh: 'Refresh',
        refreshTitle: 'Refresh Data',
        logout: 'Logout',
        logoutTitle: 'Logout from Admin',
        switchTheme: 'Toggle Theme Mode',
        switchLang: 'Switch Language',
      },
      kpi: {
        title: 'Key Metrics Summary (Telemetry KPIs)',
        views: 'Total Page Views',
        visitors: 'Unique Visitors (IP Hash)',
        clicks: 'Button & Link Clicks',
        aiQueries: 'AI Queries Resolved',
        conversions: 'Contact Inquiries',
      },
      ranges: {
        today: 'Today',
        '7d': '7 Days',
        '14d': '14 Days',
        '30d': '30 Days',
        all: 'All Time',
      },
      charts: {
        trafficTitle: 'Traffic Velocity & Interaction Trends',
        devicesTitle: 'Visitor Device Distribution',
        topProjectsTitle: 'Most Popular Projects',
        topCertsTitle: 'Top Viewed Certificates',
        topReferrersTitle: 'Traffic Referrers',
        eventsDistTitle: 'Telemetry Event Distribution',
        trafficSub: 'Historical view and click activity trajectory over selected timeframe',
        devicesSub: 'Access distribution ratio across Mobile, Desktop, and Tablet clients',
        topProjectsSub: 'Projects ranked by repository clicks and exploration volume',
        topCertsSub: 'Credentials ranked by modal previews and PDF document access',
        topReferrersSub: 'Inbound referral domains funneling visitors to portfolio',
        eventsDistSub: 'Distribution breakdown of discrete telemetry interactions logged',
      },
      models: {
        title: 'AI Model Matrix & Inference Monitoring',
        subtitle: 'Health status, average latency, and multi-tier router execution statistics.',
        searchPlaceholder: 'Search model or provider...',
        totalInferences: 'Total Inferences',
        lastUsed: 'Last Used',
        never: 'Never',
        statusActive: 'Active',
        statusReserve: 'Standby',
      },
      rag: {
        title: 'Long-Term Continuous RAG Memory Explorer',
        subtitle: 'Contextual knowledge history and conversation sessions indexed in Supabase.',
        searchPlaceholder: 'Search memory or query...',
        totalMemories: 'Total Indexed Memories',
        roleUser: 'User',
        roleAssistant: 'AI Assistant',
        empty: 'No indexed conversation memories found in this timeframe.',
        page: 'Page',
        prev: 'Previous',
        next: 'Next',
      },
      table: {
        title: 'Real-Time Telemetry Activity Stream',
        subtitle: 'Complete forensic audit trail of every visitor interaction.',
        searchPlaceholder: 'Search event, target, or metadata...',
        exportCsv: 'Export CSV',
        exportJson: 'Export JSON',
        allTypes: 'All Event Types',
        colTime: 'Timestamp',
        colType: 'Event Type',
        colTarget: 'Target / Details',
        colMeta: 'Metadata / Device',
        colIp: 'IP & Location',
        page: 'Page',
        prev: 'Previous',
        next: 'Next',
        empty: 'No activity records match the selected query and filters.',
      },
      modals: {
        changePinTitle: 'Change Dashboard Master PIN',
        currentPin: 'Current Master PIN',
        newPin: 'New Master PIN (4-8 Digits)',
        confirmPin: 'Confirm New Master PIN',
        cancel: 'Cancel',
        savePin: 'Save New PIN',
      },
      backToTop: 'Back to Top',
    }
  }
};

export type PortfolioLanguage = 'id' | 'en';

export interface LanguageContextValue {
  language: PortfolioLanguage;
  setLanguage: (lang: PortfolioLanguage) => void;
  toggleLanguage: () => void;
  t: (path: string, params?: Record<string, unknown>) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const hasInitializedRef = useRef(false);
  const [language, setLanguageState] = useState<PortfolioLanguage>('id');

  useEffect(() => {
    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true;
      try {
        const saved = localStorage.getItem('portfolio_lang');
        if (saved === 'en') {
          setLanguageState('en');
          return;
        }
      } catch {}
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
    try {
      localStorage.setItem('portfolio_lang', language);
    } catch {}
  }, [language]);

  const setLanguage = useCallback((lang: PortfolioLanguage) => {
    if (lang !== 'id' && lang !== 'en') return;
    setLanguageState(lang);
    telemetry.logEvent('language_toggle', lang, `Ganti Bahasa ke ${lang.toUpperCase()}`);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => {
      const nextLang = prev === 'id' ? 'en' : 'id';
      telemetry.logEvent('language_toggle', nextLang, `Ganti Bahasa ke ${nextLang.toUpperCase()}`);
      return nextLang;
    });
  }, []);

  const t = useCallback((path: string, params: Record<string, unknown> = {}) => {
    const keys = path.split('.');
    let cur: unknown = DICTIONARY[language] || DICTIONARY.id;
    for (const key of keys) {
      if (cur && typeof cur === 'object' && key in cur) {
        cur = (cur as Record<string, unknown>)[key];
      } else {
        // Fallback to Indonesian if missing in current language
        let fallback: unknown = DICTIONARY.id;
        for (const fKey of keys) {
          if (fallback && typeof fallback === 'object' && fKey in fallback) {
            fallback = (fallback as Record<string, unknown>)[fKey];
          } else {
            return path;
          }
        }
        cur = fallback;
        break;
      }
    }

    if (typeof cur === 'string') {
      return cur.replace(/\{(\w+)\}/g, (_: string, k: string) => (params[k] !== undefined ? String(params[k]) : `{${k}}`));
    }
    return cur as string;
  }, [language]);

  const contextValue = useMemo(
    () => ({ language, setLanguage, toggleLanguage, t }),
    [language, setLanguage, toggleLanguage, t]
  );

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}

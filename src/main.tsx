import React, { Component, type ErrorInfo, type ReactNode } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from './lib/router.tsx'
import App from './App.tsx'
import { TerminalProvider } from './context/TerminalContext.tsx'
import { LanguageProvider } from './context/LanguageContext.tsx'
import { ThemeProvider } from './context/ThemeContext.tsx'
import './index.css'

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: unknown }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: unknown) {
    return { hasError: true, error };
  }

  componentDidCatch(error: unknown, errorInfo: ErrorInfo) {
    console.error('[Root ErrorBoundary caught]:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          backgroundColor: '#0b0a09',
          color: '#ece7dd',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem',
          fontFamily: 'monospace'
        }}>
          <h1 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: '#fda4af' }}>
            Terjadi Kesalahan Aplikasi
          </h1>
          <p style={{ color: '#c2bbb0', fontSize: '0.875rem', marginBottom: '1rem', maxWidth: '420px', textAlign: 'center' }}>
            Halaman gagal dimuat. Muat ulang peramban untuk mencoba kembali.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '0.5rem',
              color: '#fff',
              cursor: 'pointer'
            }}
          >
            Muat Ulang
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootEl = document.getElementById('root');
const appTree = (
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <ThemeProvider>
          <LanguageProvider>
            <TerminalProvider>
              <App />
            </TerminalProvider>
          </LanguageProvider>
        </ThemeProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);

const canHydrateHome =
  rootEl &&
  rootEl.firstElementChild &&
  (window.location.pathname === '/' || window.location.pathname === '/index.html');

if (canHydrateHome) {
  for (const el of rootEl.querySelectorAll('[data-ssr-disabled]')) {
    el.removeAttribute('disabled');
    el.removeAttribute('data-ssr-disabled');
  }
  ReactDOM.hydrateRoot(rootEl, appTree);
} else if (rootEl) {
  ReactDOM.createRoot(rootEl).render(appTree);
}

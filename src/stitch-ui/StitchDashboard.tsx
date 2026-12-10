import React, { useEffect } from 'react';
import './dashboard-flat.css';
import Dashboard from '../pages/Dashboard.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';

export default function StitchDashboard() {
  const { language } = useLanguage();

  useEffect(() => {
    document.title =
      language === 'en'
        ? 'Telemetry & Observability Dashboard - Rafly Firmansyah'
        : 'Dashboard Telemetri & Observatorium - Rafly Firmansyah';
  }, [language]);

  return (
    <div className="dash-flat stitch-dashboard-container relative min-h-screen overflow-x-clip">
      <Dashboard isStitch={true} />
    </div>
  );
}

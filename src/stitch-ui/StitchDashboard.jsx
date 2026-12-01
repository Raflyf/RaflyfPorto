import React, { useEffect } from 'react';
import './stitch.css';
import Dashboard from '../pages/Dashboard.jsx';
import StitchCausticsBackdrop from './components/StitchCausticsBackdrop.jsx';
import FerricOpticalFilters from './components/FerricOpticalFilters.jsx';

export default function StitchDashboard() {
  useEffect(() => {
    document.title = 'Dashboard Telemetri & Observatorium - Rafly Firmansyah';
  }, []);

  return (
    <div className="stitch-liquid-theme stitch-dashboard-container relative min-h-screen bg-[#06080d] text-slate-100 selection:bg-cyan-500/20 font-sans overflow-x-clip">
      <StitchCausticsBackdrop />
      <FerricOpticalFilters />
      <div className="relative z-10">
        <Dashboard isStitch={true} />
      </div>
    </div>
  );
}

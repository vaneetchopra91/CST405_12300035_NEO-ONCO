import React, { useState, useRef } from 'react';
import { Brain, Clock, MapPin } from 'lucide-react';
import SurrealBackground from './components/SurrealBackground';
import LandingHero from './components/LandingHero';
import BrainTumorDashboard from './components/brain_tumor/BrainTumorDashboard';
import ScanHistoryPanel from './components/ScanHistoryPanel';
import NearbySpecialists from './components/NearbySpecialists';
import Chatbot from './components/Chatbot';
import { useScanHistory } from './hooks/useScanHistory';

function App() {
  const [isHistoryPanelOpen, setIsHistoryPanelOpen] = useState(false);
  const { history, saveScan, clearHistory } = useScanHistory();
  const studioRef = useRef(null);
  const clinicsRef = useRef(null);

  const handleScanComplete = (prediction, confidence, hasWarning, report) => {
    saveScan({ prediction, confidence, has_warning: hasWarning, report });
  };

  const scrollToStudio = () => {
    if (studioRef.current) {
      studioRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToClinics = () => {
    if (clinicsRef.current) {
      clinicsRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', overflowX: 'hidden' }}>
      {/* Ambient Celestial Particle & Glow Layer */}
      <SurrealBackground />

      <div className="dashboard-container">
        {/* Top Universal Navigation */}
        <nav className="top-nav">
          <div className="nav-brand" style={{ cursor: 'pointer' }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <Brain size={26} className="nav-brand-icon" />
            <span>NeoOnco</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <button className="history-btn" onClick={scrollToClinics} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={16} color="var(--accent-cyan)" />
              <span>Find Clinics & Doctors</span>
            </button>
            <button className="history-btn" onClick={() => setIsHistoryPanelOpen(true)}>
              <Clock size={16} color="var(--accent-blue)" />
              <span>History</span>
            </button>
          </div>
        </nav>

        {/* History Sidebar */}
        <ScanHistoryPanel 
          isOpen={isHistoryPanelOpen} 
          onClose={() => setIsHistoryPanelOpen(false)}
          history={history}
          onClear={clearHistory}
        />

        {/* Main Content Area */}
        <main>
          <LandingHero onStartDiagnostics={scrollToStudio} />
          
          <div ref={studioRef} style={{ marginTop: '2.5rem', paddingBottom: '3.5rem' }}>
            <div className="glass-panel" style={{ padding: '2.5rem 2rem', animation: 'slideIn 0.35s ease-out' }}>
              <BrainTumorDashboard 
                onComplete={handleScanComplete} 
              />
            </div>
          </div>

          {/* Dedicated Geolocation & Doctor Recommendation Section */}
          <div ref={clinicsRef} style={{ marginTop: '1rem', paddingBottom: '5rem' }}>
            <NearbySpecialists />
          </div>
        </main>

        {/* Neo Onco AI Clinical Assistant */}
        <Chatbot />
      </div>
    </div>
  );
}

export default App;

import React from 'react';
import { Eye, Brain, Shield, ChevronDown, ArrowRight, Activity, Cpu } from 'lucide-react';

const LandingHero = ({ onStartDiagnostics }) => {
  return (
    <div className="hero-section">
      {/* Modern Holographic Neural Core Graphic */}
      <div className="neural-core-wrapper">
        <div className="neural-ring neural-ring-outer"></div>
        <div className="neural-ring neural-ring-inner"></div>
        <div className="neural-core-center">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            {/* Elegant Futuristic Brain / Neural Network Nodes */}
            <path d="M12 2a7 7 0 0 0-7 7c0 2.38 1.19 4.47 3 5.74V17a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 0 0-7-7z" />
            <path d="M9 21h6" />
            <circle cx="12" cy="9" r="2" fill="currentColor" fillOpacity="0.4" />
            <path d="M9 9h.01M15 9h.01" />
          </svg>
        </div>
      </div>

      <h1 className="hero-title">
        <span className="hero-title-gradient">Neuro-Onco Intelligence</span>
      </h1>

      <p className="hero-subtitle">
        Accelerating brain MRI analysis with deep convolutional networks and Grad-CAM interpretability for precise tumor localization and diagnostic confidence.
      </p>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '3.5rem' }}>
        <button 
          className="stellar-btn" 
          onClick={onStartDiagnostics}
        >
          <span>Launch Diagnostic Scan</span>
          <ArrowRight size={18} />
        </button>
      </div>

      {/* Modern Architecture Pillars */}
      <div className="surreal-pillars-grid">
        <div className="surreal-pillar-card glass-panel">
          <div className="pillar-icon-box">
            <Eye size={26} />
          </div>
          <h3 className="pillar-title">Grad-CAM Saliency</h3>
          <p className="pillar-desc">
            Visualizing gradient-weighted activation heatmaps to highlight exact radiological boundaries influencing predictions.
          </p>
        </div>

        <div className="surreal-pillar-card glass-panel">
          <div className="pillar-icon-box">
            <Cpu size={26} />
          </div>
          <h3 className="pillar-title">Convolutional Precision</h3>
          <p className="pillar-desc">
            Classifies Gliomas, Meningiomas, Pituitary tumors, and clear baseline scans with high diagnostic certainty.
          </p>
        </div>

        <div className="surreal-pillar-card glass-panel">
          <div className="pillar-icon-box">
            <Shield size={26} />
          </div>
          <h3 className="pillar-title">Clinical Guardian</h3>
          <p className="pillar-desc">
            Real-time threshold validation, safety alerts, and automated structured medical reports built for clinicians.
          </p>
        </div>
      </div>

      <div 
        style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem', marginTop: '1rem', opacity: 0.6 }}
        onClick={onStartDiagnostics}
      >
        <span style={{ fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Explore Diagnostic Studio</span>
        <ChevronDown size={20} color="var(--accent-cyan)" />
      </div>
    </div>
  );
};

export default LandingHero;

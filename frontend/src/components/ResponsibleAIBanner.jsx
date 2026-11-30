import React from 'react';
import { AlertCircle, FileWarning, Sparkles, ShieldCheck } from 'lucide-react';

const ResponsibleAIBanner = ({ safetyWarning = null }) => {
  return (
    <div style={{ marginBottom: '2rem' }}>
      <div className="ai-banner banner-info">
        <ShieldCheck size={26} color="var(--aurora-cyan)" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div style={{ fontSize: '0.9rem', lineHeight: '1.6' }}>
          <strong style={{ color: '#ffffff', letterSpacing: '0.02em' }}>Responsible AI Clinical Mandate:</strong> This system serves as an Assistive Computational Oncology (ACO) framework. It is engineered strictly for radiological augmentation and second-opinion interpretation. All findings must be corroborated by a licensed clinician.
        </div>
      </div>
      
      {safetyWarning && (
        <div className="ai-banner banner-warning">
          <FileWarning size={26} color="var(--surreal-amber)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '0.9rem', lineHeight: '1.6' }}>
            <strong style={{ color: '#ffffff' }}>Safety Verification Triggered:</strong> {safetyWarning}
          </div>
        </div>
      )}
    </div>
  );
};

export default ResponsibleAIBanner;

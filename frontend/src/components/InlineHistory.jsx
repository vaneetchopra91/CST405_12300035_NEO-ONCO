import React from 'react';
import { Clock, AlertTriangle, Trash2, Brain } from 'lucide-react';

const InlineHistory = ({ history = [], onClear }) => {
  return (
    <div className="glass-panel" style={{ padding: '1.5rem', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: '#ffffff', fontWeight: 600 }}>
          <Clock size={18} color="var(--accent-blue)" /> 
          <span>Recent Scans</span>
        </h3>
        {history.length > 0 && (
          <button 
            onClick={onClear} 
            style={{ background: 'transparent', border: 'none', color: 'var(--status-danger)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem' }}
          >
            <Trash2 size={13} /> Clear
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '380px', overflowY: 'auto', paddingRight: '0.3rem' }}>
        {history.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0', fontSize: '0.875rem' }}>
            No previous scans recorded in history.
          </div>
        ) : (
          history.map(entry => {
            const isMalignant = entry.prediction !== 'No Tumor' && entry.prediction !== 'No Tumor Detection' && entry.prediction !== 'Benign' && entry.prediction !== 'Normal';
            return (
              <div 
                key={entry.id} 
                style={{ 
                  padding: '0.85rem 1rem', 
                  border: '1px solid var(--border-glass)', 
                  borderLeft: `3px solid ${isMalignant ? 'var(--status-danger)' : 'var(--status-success)'}`,
                  borderRadius: '10px', 
                  background: 'rgba(0,0,0,0.3)' 
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                  <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>{entry.date}</span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: isMalignant ? 'var(--status-danger)' : 'var(--status-success)', fontWeight: 600, fontSize: '0.875rem' }}>
                    {entry.prediction}
                  </span>
                  <span style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-display)', fontSize: '0.825rem' }}>
                    {(entry.confidence * 100).toFixed(1)}%
                  </span>
                </div>

                {entry.has_warning && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--status-warning)', fontSize: '0.7rem', marginTop: '0.4rem' }}>
                    <AlertTriangle size={11} /> Low Confidence
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default InlineHistory;

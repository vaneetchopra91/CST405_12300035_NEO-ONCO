import React, { useState } from 'react';
import { X, Clock, AlertTriangle, FileText, CheckCircle, Brain, Eye, Trash2, Download, FileDown } from 'lucide-react';
import { exportReportToDoc, exportReportToPdf } from '../utils/reportExporter';

const ScanHistoryPanel = ({ isOpen, onClose, history, onClear }) => {
  const [selectedEntry, setSelectedEntry] = useState(null);

  const handleEntryClick = (entry) => {
    setSelectedEntry(entry);
  };

  const closeReportModal = () => {
    setSelectedEntry(null);
  };

  return (
    <>
      <div className={`history-sidebar ${isOpen ? 'open' : ''}`}>
        <button className="modal-close-btn" style={{ position: 'absolute', top: '1.25rem', right: '1.25rem' }} onClick={onClose}>
          <X size={20} />
        </button>

        <div style={{ marginBottom: '1.75rem', paddingRight: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <Clock size={20} color="var(--accent-blue)" />
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: '#ffffff', fontWeight: 600 }}>
              Scan History
            </h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.825rem', lineHeight: '1.5' }}>
            Private device history. Click any previous MRI diagnosis to view its full report and Grad-CAM saliency.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {history.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '2.5rem', padding: '2rem', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', border: '1px dashed var(--border-glass)' }}>
              <Brain size={32} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem auto', display: 'block', opacity: 0.4 }} />
              No previous scans in history.
            </div>
          ) : (
            history.map(entry => {
              const isMalignant = entry.prediction !== 'No Tumor' && entry.prediction !== 'No Tumor Detection' && entry.prediction !== 'Benign' && entry.prediction !== 'Normal';
              return (
                <div 
                  key={entry.id} 
                  className="glass-panel" 
                  style={{ 
                    padding: '1.1rem', 
                    cursor: 'pointer', 
                    borderLeft: `3px solid ${isMalignant ? 'var(--status-danger)' : 'var(--status-success)'}`,
                    transition: 'all 0.2s ease'
                  }}
                  onClick={() => handleEntryClick(entry)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Brain size={13} color="var(--accent-blue)" />
                      <strong style={{ color: '#ffffff', fontSize: '0.825rem', fontFamily: 'var(--font-main)' }}>
                        Brain MRI Scan
                      </strong>
                    </div>
                    <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                      {entry.date}
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.4rem' }}>
                    <div>
                      <span style={{ color: isMalignant ? 'var(--status-danger)' : 'var(--status-success)', fontWeight: 600, fontSize: '0.9rem' }}>
                        {entry.prediction}
                      </span>
                    </div>
                    <div style={{ fontFamily: 'var(--font-display)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      {(entry.confidence * 100).toFixed(1)}%
                    </div>
                  </div>

                  {entry.has_warning && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--status-warning)', fontSize: '0.725rem', marginTop: '0.5rem' }}>
                      <AlertTriangle size={11} /> Low Confidence Triggers
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {history.length > 0 && (
          <button 
            onClick={onClear} 
            className="stellar-btn"
            style={{ 
              width: '100%', 
              padding: '0.75rem', 
              marginTop: '2rem', 
              background: 'transparent', 
              border: '1px solid rgba(244, 63, 94, 0.4)', 
              color: 'var(--status-danger)', 
              boxShadow: 'none',
              fontSize: '0.85rem'
            }}
          >
            <Trash2 size={14} />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {/* Historical Report Modal */}
      {selectedEntry && (
        <div className="modal-overlay" onClick={closeReportModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={closeReportModal}>
              <X size={20} />
            </button>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.85rem', paddingRight: '2rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <FileText size={20} color="var(--accent-cyan)" />
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: '#ffffff', margin: 0, fontWeight: 600 }}>
                  Archived Diagnostic Report
                </h2>
              </div>

              {/* Download Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button 
                  className="stellar-btn" 
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.775rem', width: 'auto' }}
                  onClick={() => exportReportToPdf({
                    prediction: selectedEntry.prediction,
                    confidence: selectedEntry.confidence,
                    report: selectedEntry.report,
                    date: selectedEntry.date
                  })}
                  title="Download / Print as PDF"
                >
                  <Download size={13} />
                  <span>PDF</span>
                </button>

                <button 
                  className="stellar-btn stellar-btn-secondary" 
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.775rem', width: 'auto' }}
                  onClick={() => exportReportToDoc({
                    prediction: selectedEntry.prediction,
                    confidence: selectedEntry.confidence,
                    report: selectedEntry.report,
                    date: selectedEntry.date
                  })}
                  title="Download as Word Document (.doc)"
                >
                  <FileDown size={13} color="var(--accent-cyan)" />
                  <span>Word (.doc)</span>
                </button>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '2rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Pathology</p>
                <p style={{ fontWeight: 600, color: '#ffffff', fontSize: '0.95rem', marginTop: '0.15rem' }}>Brain MRI Scan</p>
              </div>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Timestamp</p>
                <p style={{ fontWeight: 600, color: '#ffffff', fontSize: '0.95rem', marginTop: '0.15rem' }}>{selectedEntry.date}</p>
              </div>
            </div>

            {/* Prediction Card */}
            <div 
              className="glass-panel" 
              style={{ 
                padding: '1.25rem', 
                borderLeft: `4px solid ${selectedEntry.prediction !== 'No Tumor' && selectedEntry.prediction !== 'No Tumor Detection' ? 'var(--status-danger)' : 'var(--status-success)'}`,
                marginBottom: '1.5rem',
                background: 'rgba(0,0,0,0.3)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: selectedEntry.prediction !== 'No Tumor' && selectedEntry.prediction !== 'No Tumor Detection' ? 'var(--status-danger)' : 'var(--status-success)', fontSize: '1.15rem', fontWeight: 600 }}>
                  <CheckCircle size={20} /> Prediction: {selectedEntry.prediction}
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 600, color: '#ffffff' }}>
                  Confidence: {(selectedEntry.confidence * 100).toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Display Images if present */}
            {(selectedEntry.heatmap || (selectedEntry.files && selectedEntry.files.length > 0)) && (
              <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1.25rem', overflowX: 'auto', paddingBottom: '0.35rem' }}>
                {selectedEntry.heatmap && (
                  <div style={{ flex: 1, minWidth: '200px' }}>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '0.35rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Eye size={13} color="var(--accent-cyan)" /> Grad-CAM Heatmap
                    </p>
                    <img 
                      src={`http://localhost:8000${selectedEntry.heatmap}`} 
                      alt="Archived Heatmap" 
                      style={{ width: '100%', maxHeight: '200px', objectFit: 'contain', border: '1px solid var(--border-glass)', borderRadius: '10px', background: '#000' }} 
                    />
                  </div>
                )}
                {selectedEntry.files && selectedEntry.files.length > 0 && selectedEntry.files.map((file, idx) => (
                  <div key={idx} style={{ flex: 1, minWidth: '200px' }}>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '0.35rem', fontSize: '0.8rem' }}>Original MRI Slice #{idx + 1}</p>
                    <img 
                      src={`http://localhost:8000/${file}`} 
                      alt={`Scan ${idx}`} 
                      style={{ width: '100%', maxHeight: '200px', objectFit: 'contain', border: '1px solid var(--border-glass)', borderRadius: '10px', background: '#000' }} 
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Diagnostic Report text */}
            {selectedEntry.report && typeof selectedEntry.report === 'object' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', lineHeight: '1.6', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <div style={{ padding: '0.75rem 1rem', background: 'rgba(0,0,0,0.3)', borderRadius: '10px', borderLeft: '3px solid var(--accent-cyan)' }}>
                  <strong style={{ color: '#ffffff' }}>Condition Summary:</strong> {selectedEntry.report.summary}
                </div>
                <div><strong style={{ color: '#ffffff' }}>Clinical Diagnosis:</strong> {selectedEntry.report.diagnosis}</div>
                <div><strong style={{ color: '#ffffff' }}>Spatial Localization:</strong> {selectedEntry.report.localization}</div>
                <div><strong style={{ color: '#ffffff' }}>Medical Precautions:</strong> {selectedEntry.report.precautions}</div>
                <div><strong style={{ color: '#ffffff' }}>Patient Next Steps:</strong> {selectedEntry.report.future_steps}</div>
                {selectedEntry.report.hospital_recommendations && (
                  <div style={{ paddingTop: '0.65rem', borderTop: '1px solid var(--border-glass)' }}>
                    <strong style={{ color: 'var(--accent-blue)' }}>Recommended Centers:</strong> <br/><span style={{ whiteSpace: 'pre-wrap' }}>{selectedEntry.report.hospital_recommendations}</span>
                  </div>
                )}
              </div>
            )}
            {selectedEntry.report && typeof selectedEntry.report === 'string' && (
              <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {selectedEntry.report}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default ScanHistoryPanel;

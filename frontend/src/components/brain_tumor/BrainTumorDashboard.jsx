import React, { useState } from 'react';
import { UploadCloud, CheckCircle, FileText, Eye, AlertCircle, Sparkles, Layers, RefreshCw, ZoomIn, Activity, Brain, Download, FileDown } from 'lucide-react';
import ResponsibleAIBanner from '../ResponsibleAIBanner';
import NearbySpecialists from '../NearbySpecialists';
import { exportReportToDoc, exportReportToPdf } from '../../utils/reportExporter';

const BrainTumorDashboard = ({ onComplete }) => {
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [activeSliceIndex, setActiveSliceIndex] = useState(0);
  const [viewMode, setViewMode] = useState('heatmap'); // 'heatmap' or 'original'

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length === 0) return;
    setFiles(selectedFiles);
    
    // Create preview URLs
    const previewUrls = selectedFiles.map(file => URL.createObjectURL(file));
    setPreviews(previewUrls);
    setActiveSliceIndex(0);
  };

  const handlePredict = async () => {
    if (files.length === 0) return;
    setLoading(true);
    setError(null);
    
    const formData = new FormData();
    files.forEach(f => formData.append('files', f));

    try {
      const response = await fetch('http://localhost:8000/upload', {
        method: 'POST',
        body: formData,
      });
      
      const resData = await response.json();
      
      if (resData.status === 'success') {
        const { aggregated_prediction, aggregated_confidence, report, responsible_ai, ml_results } = resData.data;
        const uniquePredictions = Array.from(new Set(ml_results.map(r => r.prediction)));
        const displayPrediction = uniquePredictions.join(" & ");
        const hasMalignant = uniquePredictions.some(p => p !== 'No Tumor' && p !== 'No Tumor Detection' && p !== 'Benign' && p !== 'Normal');

        setResult({
          prediction: displayPrediction,
          hasMalignant: hasMalignant,
          confidence: aggregated_confidence,
          ml_results: ml_results,
          report: report,
          safety_message: responsible_ai?.safety_message
        });
        
        if (onComplete) onComplete(displayPrediction, aggregated_confidence, !!responsible_ai?.safety_flag, report);
      } else {
        setError(resData.message || "An issue occurred while processing the neural scan.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to connect to the backend server. Ensure it is active on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  const resetScan = () => {
    setResult(null);
    setFiles([]);
    setPreviews([]);
    setActiveSliceIndex(0);
    setError(null);
  };

  return (
    <div id="diagnostic-studio" style={{ position: 'relative' }}>
      {/* Studio Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.85rem', fontWeight: 700, letterSpacing: '-0.02em', color: '#ffffff', marginBottom: '0.35rem' }}>
            Brain Tumor Diagnostic Studio
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem' }}>
            Upload axial or coronal MRI slices for convolutional classification and Grad-CAM saliency mapping.
          </p>
        </div>

        {result && (
          <button 
            className="stellar-btn" 
            style={{ padding: '0.65rem 1.35rem', fontSize: '0.875rem' }} 
            onClick={resetScan}
          >
            <RefreshCw size={15} />
            <span>Upload New Scan</span>
          </button>
        )}
      </div>

      <ResponsibleAIBanner safetyWarning={result?.safety_message} />

      {/* Upload Portal */}
      {!result && (
        <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
          <label htmlFor="neuro-mri-upload" className="upload-zone" style={{ display: 'block' }}>
            <input 
              type="file" 
              id="neuro-mri-upload" 
              style={{ display: 'none' }} 
              accept="image/*"
              multiple
              onChange={handleFileChange}
            />
            
            <UploadCloud className="upload-icon" />

            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 600, color: '#ffffff', marginBottom: '0.5rem' }}>
              {files.length > 0 ? `${files.length} MRI File(s) Selected` : "Click or Drag Brain MRI Scans Here"}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem', maxWidth: '480px', margin: '0 auto' }}>
              Supports standard radiological image formats (PNG, JPG, DICOM exports).
            </p>

            {/* Uploaded File Previews */}
            {previews.length > 0 && (
              <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', marginTop: '1.5rem', flexWrap: 'wrap' }}>
                {previews.map((url, idx) => (
                  <div key={idx} style={{ width: '75px', height: '75px', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border-active)', position: 'relative', boxShadow: '0 4px 15px rgba(0,0,0,0.5)' }}>
                    <img src={url} alt={`Preview ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <div style={{ position: 'absolute', bottom: 2, right: 3, fontSize: '0.65rem', color: '#ffffff', background: 'rgba(0,0,0,0.75)', padding: '1px 4px', borderRadius: '3px' }}>
                      #{idx + 1}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </label>

          {error && (
            <div className="ai-banner banner-danger" style={{ marginBottom: '1.5rem' }}>
              <AlertCircle size={22} />
              <div>{error}</div>
            </div>
          )}

          <button 
            className="stellar-btn" 
            style={{ width: '100%', padding: '1rem 2rem', fontSize: '1.05rem' }} 
            onClick={handlePredict} 
            disabled={files.length === 0 || loading}
          >
            {loading ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem' }}>
                <Brain size={20} className="nav-brand-icon" />
                Executing Convolutional Inference...
              </span>
            ) : (
              <span>Analyze MRI Scan</span>
            )}
          </button>
        </div>
      )}

      {/* Dual Column Diagnostic Studio Results */}
      {result && (
        <div style={{ animation: 'fadeIn 0.4s ease-out' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '2rem' }}>
            
            {/* LEFT COLUMN: Clinical Intelligence & Reports */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              
              {/* Primary Diagnostic Prediction Card */}
              <div 
                className="glass-panel" 
                style={{ 
                  padding: '1.75rem', 
                  borderLeft: `4px solid ${result.hasMalignant ? 'var(--status-danger)' : 'var(--status-success)'}`,
                  background: 'rgba(15, 22, 42, 0.85)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ 
                      width: '40px', 
                      height: '40px', 
                      borderRadius: '10px', 
                      background: result.hasMalignant ? 'rgba(244, 63, 94, 0.12)' : 'rgba(16, 185, 129, 0.12)',
                      border: `1px solid ${result.hasMalignant ? 'rgba(244, 63, 94, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`,
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      color: result.hasMalignant ? 'var(--status-danger)' : 'var(--status-success)'
                    }}>
                      <CheckCircle size={22} />
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', fontWeight: 600 }}>
                        Diagnosis Result
                      </span>
                      <div className="prediction-badge" style={{ color: result.hasMalignant ? 'var(--status-danger)' : 'var(--status-success)' }}>
                        {result.prediction}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', fontWeight: 600 }}>
                      Confidence
                    </span>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, color: '#ffffff' }}>
                      {(result.confidence * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
                
                {/* Confidence Bar */}
                <div className="confidence-bar-container">
                  <div 
                    className="confidence-bar-fill"
                    style={{ 
                      width: `${result.confidence * 100}%`, 
                      background: result.hasMalignant 
                        ? 'linear-gradient(90deg, #fb7185, #f43f5e)' 
                        : 'linear-gradient(90deg, #34d399, #10b981)'
                    }}
                  ></div>
                </div>
              </div>

              {/* Comprehensive Diagnostic Synthesis Card */}
              {result?.report && (
                <div className="glass-panel" style={{ padding: '1.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.85rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <FileText size={20} color="var(--accent-cyan)" />
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: '#ffffff', fontWeight: 600, margin: 0 }}>
                        Clinical Diagnostic Summary
                      </h3>
                    </div>

                    {/* Download Report Actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <button 
                        className="stellar-btn" 
                        style={{ padding: '0.45rem 0.85rem', fontSize: '0.775rem', width: 'auto' }}
                        onClick={() => exportReportToPdf({
                          prediction: result.prediction,
                          confidence: result.confidence,
                          report: result.report
                        })}
                        title="Download / Print as PDF Report"
                      >
                        <Download size={13} />
                        <span>Download PDF</span>
                      </button>

                      <button 
                        className="stellar-btn stellar-btn-secondary" 
                        style={{ padding: '0.45rem 0.85rem', fontSize: '0.775rem', width: 'auto' }}
                        onClick={() => exportReportToDoc({
                          prediction: result.prediction,
                          confidence: result.confidence,
                          report: result.report
                        })}
                        title="Download as Microsoft Word / Docs (.doc)"
                      >
                        <FileDown size={13} color="var(--accent-cyan)" />
                        <span>Word (.doc)</span>
                      </button>
                    </div>
                  </div>

                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.925rem', lineHeight: '1.65' }}>
                    {typeof result.report === 'object' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                        <div style={{ padding: '0.85rem 1rem', background: 'rgba(0,0,0,0.3)', borderRadius: '10px', borderLeft: '3px solid var(--accent-cyan)' }}>
                          <strong style={{ color: '#ffffff', display: 'block', marginBottom: '0.25rem', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                            Summary
                          </strong> 
                          <span style={{ whiteSpace: 'pre-wrap' }}>{result.report.summary}</span>
                        </div>

                        <div>
                          <strong style={{ color: '#ffffff' }}>Clinical Diagnosis:</strong> {result.report.diagnosis}
                        </div>
                        <div>
                          <strong style={{ color: '#ffffff' }}>Spatial Localization:</strong> {result.report.localization}
                        </div>
                        <div>
                          <strong style={{ color: '#ffffff' }}>Medical Precautions:</strong> {result.report.precautions}
                        </div>
                        <div>
                          <strong style={{ color: '#ffffff' }}>Recommended Next Steps:</strong> {result.report.future_steps}
                        </div>

                        {result.report.hospital_recommendations && (
                          <div style={{ marginTop: '0.35rem', padding: '0.85rem 1rem', background: 'rgba(56, 189, 248, 0.05)', borderRadius: '10px', border: '1px solid var(--border-glass)' }}>
                            <strong style={{ color: 'var(--accent-blue)', display: 'block', marginBottom: '0.35rem', fontSize: '0.85rem' }}>
                              Recommended Treatment Centers
                            </strong>
                            <div style={{ whiteSpace: 'pre-wrap', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                              {result.report.hospital_recommendations}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div style={{ whiteSpace: 'pre-wrap' }}>{result.report}</div>
                    )}
                  </div>
                </div>
              )}

              {/* Nearby Specialists Integration */}
              <NearbySpecialists compact={true} />
            </div>

            {/* RIGHT COLUMN: Grad-CAM Saliency Visualizer */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              <div className="glass-panel" style={{ padding: '1.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <Eye size={20} color="var(--accent-cyan)" />
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: '#ffffff', fontWeight: 600 }}>
                      Grad-CAM Saliency View
                    </h3>
                  </div>

                  {/* View Mode Toggle */}
                  <div style={{ display: 'inline-flex', background: 'rgba(0,0,0,0.4)', borderRadius: '8px', padding: '3px', border: '1px solid var(--border-glass)' }}>
                    <button 
                      onClick={() => setViewMode('heatmap')}
                      style={{ 
                        background: viewMode === 'heatmap' ? 'var(--accent-cyan)' : 'transparent',
                        color: viewMode === 'heatmap' ? '#070913' : 'var(--text-secondary)',
                        border: 'none',
                        padding: '0.35rem 0.85rem',
                        borderRadius: '6px',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      Heatmap Saliency
                    </button>
                    <button 
                      onClick={() => setViewMode('original')}
                      style={{ 
                        background: viewMode === 'original' ? '#6366f1' : 'transparent',
                        color: viewMode === 'original' ? '#ffffff' : 'var(--text-secondary)',
                        border: 'none',
                        padding: '0.35rem 0.85rem',
                        borderRadius: '6px',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      Original Slice
                    </button>
                  </div>
                </div>

                {/* Slice Navigation Tabs if multiple images */}
                {result.ml_results?.length > 1 && (
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', overflowX: 'auto', paddingBottom: '0.35rem' }}>
                    {result.ml_results.map((res, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveSliceIndex(idx)}
                        style={{
                          background: activeSliceIndex === idx ? 'rgba(56, 189, 248, 0.15)' : 'rgba(0,0,0,0.3)',
                          border: `1px solid ${activeSliceIndex === idx ? 'var(--accent-blue)' : 'var(--border-glass)'}`,
                          color: activeSliceIndex === idx ? '#ffffff' : 'var(--text-muted)',
                          padding: '0.35rem 0.85rem',
                          borderRadius: '8px',
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        <Layers size={13} /> Slice #{idx + 1} ({res.prediction})
                      </button>
                    ))}
                  </div>
                )}

                {/* Visualizer Display Box */}
                {result.ml_results && result.ml_results[activeSliceIndex] ? (
                  <div className="result-image-card" style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '380px', padding: '1rem' }}>
                    <img 
                      src={`http://localhost:8000${viewMode === 'heatmap' ? result.ml_results[activeSliceIndex].heatmap_url : result.ml_results[activeSliceIndex].original_image_url}`} 
                      alt={`MRI Visualization ${activeSliceIndex + 1}`}
                      style={{ 
                        maxWidth: '100%', 
                        maxHeight: '460px', 
                        objectFit: 'contain', 
                        borderRadius: '10px'
                      }} 
                    />

                    {/* Saliency Legend */}
                    {viewMode === 'heatmap' && (
                      <div style={{ marginTop: '1.25rem', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(15, 22, 42, 0.9)', padding: '0.65rem 1rem', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
                          Saliency Gradient
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <span style={{ fontSize: '0.75rem', color: '#60a5fa' }}>Low</span>
                          <div style={{ width: '90px', height: '6px', borderRadius: '3px', background: 'linear-gradient(90deg, #3b82f6, #10b981, #f59e0b, #ef4444)' }}></div>
                          <span style={{ fontSize: '0.75rem', color: '#f87171' }}>High</span>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No visual saliency data available.
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default BrainTumorDashboard;

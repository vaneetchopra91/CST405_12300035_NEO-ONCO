/**
 * NeoOnco AI - Clinical Report Exporter
 * Generates PDF and Word (.doc) exports for Brain Tumor MRI Diagnostic Reports
 */

export function exportReportToDoc({
  prediction,
  confidence,
  report,
  date = new Date().toLocaleString(),
  scanId = `NEO-${Math.floor(100000 + Math.random() * 900000)}`
}) {
  const confStr = typeof confidence === 'number' ? `${(confidence * 100).toFixed(1)}%` : confidence;
  const isObjectReport = typeof report === 'object' && report !== null;

  const summary = isObjectReport ? report.summary : report;
  const diagnosis = isObjectReport ? report.diagnosis : prediction;
  const localization = isObjectReport ? report.localization : 'N/A';
  const precautions = isObjectReport ? report.precautions : 'N/A';
  const futureSteps = isObjectReport ? report.future_steps : 'N/A';
  const centers = isObjectReport ? report.hospital_recommendations : 'N/A';
  const doctors = isObjectReport ? report.doctor_recommendations : 'N/A';

  const htmlContent = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>NeoOnco Clinical Diagnostic Report</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #1e293b; padding: 30px; }
        .header { border-bottom: 2px solid #0284c7; padding-bottom: 15px; margin-bottom: 20px; }
        .title { color: #0369a1; font-size: 22pt; font-weight: bold; margin: 0; }
        .subtitle { color: #64748b; font-size: 10pt; margin-top: 5px; }
        .meta-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; background: #f8fafc; }
        .meta-table td { padding: 8px 12px; border: 1px solid #e2e8f0; font-size: 10pt; }
        .badge { display: inline-block; padding: 4px 10px; background: #e0f2fe; color: #0369a1; font-weight: bold; border-radius: 4px; }
        .section { margin-bottom: 18px; }
        .section-title { font-size: 12pt; font-weight: bold; color: #0f172a; border-left: 4px solid #0284c7; padding-left: 8px; margin-bottom: 6px; }
        .box { background: #f1f5f9; padding: 12px; border-radius: 6px; border: 1px solid #cbd5e1; font-size: 10pt; }
        .disclaimer { font-size: 8pt; color: #94a3b8; border-top: 1px solid #e2e8f0; margin-top: 30px; padding-top: 10px; font-style: italic; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1 class="title">NeoOnco Intelligence</h1>
        <div class="subtitle">AI-Assisted Neuro-Radiology & Brain MRI Diagnostic Summary</div>
      </div>

      <table class="meta-table">
        <tr>
          <td><strong>Scan Reference ID:</strong> ${scanId}</td>
          <td><strong>Timestamp:</strong> ${date}</td>
        </tr>
        <tr>
          <td><strong>Primary Classification:</strong> <span class="badge">${prediction}</span></td>
          <td><strong>Algorithmic Confidence:</strong> <strong>${confStr}</strong></td>
        </tr>
        <tr>
          <td><strong>Imaging Protocol:</strong> Axial / Coronal T1c, T2-FLAIR Brain MRI</td>
          <td><strong>Analysis Engine:</strong> Deep Convolutional CNN + Grad-CAM XAI</td>
        </tr>
      </table>

      <div class="section">
        <div class="section-title">Diagnostic Summary</div>
        <div class="box">${(summary || '').replace(/\n/g, '<br/>')}</div>
      </div>

      <div class="section">
        <div class="section-title">Clinical Findings & Diagnosis</div>
        <p>${diagnosis}</p>
      </div>

      <div class="section">
        <div class="section-title">Spatial Localization & Saliency Saliency (Grad-CAM)</div>
        <p>${localization}</p>
      </div>

      <div class="section">
        <div class="section-title">Clinical Precautions</div>
        <p>${precautions}</p>
      </div>

      <div class="section">
        <div class="section-title">Recommended Next Clinical Steps</div>
        <p>${futureSteps}</p>
      </div>

      ${centers ? `
      <div class="section">
        <div class="section-title">Recommended Specialized Treatment Centers</div>
        <p>${centers.replace(/\n/g, '<br/>')}</p>
      </div>` : ''}

      ${doctors ? `
      <div class="section">
        <div class="section-title">Recommended Specialists</div>
        <p>${doctors.replace(/\n/g, '<br/>')}</p>
      </div>` : ''}

      <div class="disclaimer">
        Disclaimer: This AI-generated report is designed as a computational clinical decision-support tool. It does not replace definitive histopathological evaluation, stereotactic biopsy, or the direct judgment of a board-certified neurosurgeon or neuro-radiologist.
      </div>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', htmlContent], {
    type: 'application/msword'
  });
  
  const url = URL.createObjectURL(blob);
  const downloadLink = document.createElement('a');
  downloadLink.href = url;
  downloadLink.download = `NeoOnco_Report_${prediction.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.doc`;
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
  URL.revokeObjectURL(url);
}

export function exportReportToPdf({
  prediction,
  confidence,
  report,
  date = new Date().toLocaleString(),
  scanId = `NEO-${Math.floor(100000 + Math.random() * 900000)}`,
  heatmapUrl = null
}) {
  const confStr = typeof confidence === 'number' ? `${(confidence * 100).toFixed(1)}%` : confidence;
  const isObjectReport = typeof report === 'object' && report !== null;

  const summary = isObjectReport ? report.summary : report;
  const diagnosis = isObjectReport ? report.diagnosis : prediction;
  const localization = isObjectReport ? report.localization : 'N/A';
  const precautions = isObjectReport ? report.precautions : 'N/A';
  const futureSteps = isObjectReport ? report.future_steps : 'N/A';
  const centers = isObjectReport ? report.hospital_recommendations : 'N/A';
  const doctors = isObjectReport ? report.doctor_recommendations : 'N/A';

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to download or print the PDF report.');
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>NeoOnco Diagnostic Report - ${prediction}</title>
      <style>
        @page { size: A4; margin: 18mm 15mm; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          color: #0f172a;
          background: #ffffff;
          margin: 0;
          padding: 20px;
          line-height: 1.5;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 2px solid #0284c7;
          padding-bottom: 12px;
          margin-bottom: 20px;
        }
        .brand {
          font-size: 20pt;
          font-weight: 800;
          color: #0369a1;
          letter-spacing: -0.02em;
        }
        .subtitle {
          font-size: 9pt;
          color: #64748b;
          font-weight: 500;
        }
        .meta-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 12px 16px;
          margin-bottom: 20px;
          font-size: 9.5pt;
        }
        .meta-item { margin-bottom: 4px; }
        .meta-label { color: #64748b; font-size: 8.5pt; text-transform: uppercase; font-weight: 600; }
        .badge {
          display: inline-block;
          font-size: 11pt;
          font-weight: 700;
          color: #0369a1;
        }
        .section {
          margin-bottom: 16px;
          page-break-inside: avoid;
        }
        .section-title {
          font-size: 11pt;
          font-weight: 700;
          color: #0f172a;
          border-left: 3.5px solid #0284c7;
          padding-left: 8px;
          margin-bottom: 6px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .section-content {
          font-size: 9.5pt;
          color: #334155;
        }
        .summary-box {
          background: #f0f9ff;
          border: 1px solid #bae6fd;
          border-radius: 6px;
          padding: 10px 14px;
          font-size: 9.5pt;
          color: #0369a1;
          white-space: pre-wrap;
        }
        .disclaimer {
          border-top: 1px solid #cbd5e1;
          margin-top: 25px;
          padding-top: 10px;
          font-size: 8pt;
          color: #94a3b8;
          font-style: italic;
        }
        @media print {
          body { padding: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <div class="brand">NeoOnco Intelligence</div>
          <div class="subtitle">AI-Assisted Neuro-Radiology & Brain MRI Diagnostic Summary</div>
        </div>
        <div style="text-align: right; font-size: 9pt; color: #64748b;">
          <div>Scan ID: <strong>${scanId}</strong></div>
          <div>Date: ${date}</div>
        </div>
      </div>

      <div class="meta-grid">
        <div class="meta-item">
          <div class="meta-label">Primary Diagnosis Result</div>
          <div class="badge">${prediction}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Convolutional Model Certainty</div>
          <div style="font-size: 11pt; font-weight: 700; color: #0f172a;">${confStr}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Radiological Modality</div>
          <div>Brain MRI (Axial/Coronal T1-Gd, T2-FLAIR)</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Explainability Technique</div>
          <div>Grad-CAM Spatial Gradient Heatmap</div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">Executive Summary</div>
        <div class="summary-box">${summary || ''}</div>
      </div>

      <div class="section">
        <div class="section-title">Clinical Findings & Classification</div>
        <div class="section-content">${diagnosis}</div>
      </div>

      <div class="section">
        <div class="section-title">Spatial Localization (Grad-CAM Saliency)</div>
        <div class="section-content">${localization}</div>
      </div>

      <div class="section">
        <div class="section-title">Clinical Precautions</div>
        <div class="section-content">${precautions}</div>
      </div>

      <div class="section">
        <div class="section-title">Recommended Clinical Pathway</div>
        <div class="section-content">${futureSteps}</div>
      </div>

      ${centers ? `
      <div class="section">
        <div class="section-title">Recommended Neuro-Oncology Centers</div>
        <div class="section-content" style="white-space: pre-wrap;">${centers}</div>
      </div>` : ''}

      ${doctors ? `
      <div class="section">
        <div class="section-title">Recommended Specialists</div>
        <div class="section-content" style="white-space: pre-wrap;">${doctors}</div>
      </div>` : ''}

      <div class="disclaimer">
        Clinical Notice: This document is generated for clinical decision support. Final diagnostic and therapeutic decisions must be corroborated with volumetric biopsy, multi-parametric 3T MRI, and the direct clinical evaluation of a licensed neurosurgeon or neuro-radiologist.
      </div>

      <script>
        window.onload = function() {
          window.focus();
          window.print();
        };
      </script>
    </body>
    </html>
  `);
  printWindow.document.close();
}

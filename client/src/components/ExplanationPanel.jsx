import React from 'react';
import { Eye, Info, ChevronRight } from 'lucide-react';

function ExplanationPanel({ score = 0, classification = 'Safe', explanation = '', evidenceFactors = [], evidenceChronology = [] }) {
  
  const getAlertBannerStyle = (status) => {
    switch (status) {
      case 'Safe': 
        return { bg: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.25)', color: '#a7f3d0' };
      case 'Suspicious': 
        return { bg: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.25)', color: '#fde68a' };
      case 'Phishing': 
        return { bg: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.25)', color: '#fca5a5' };
      case 'Malicious': 
        return { bg: 'rgba(185, 28, 28, 0.15)', border: '1px solid rgba(185, 28, 28, 0.3)', color: '#fca5a5' };
      default: 
        return { bg: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#ffffff' };
    }
  };

  const style = getAlertBannerStyle(classification);

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid var(--border-glow)', paddingBottom: '12px' }}>
        <Eye size={22} className="text-primary" />
        <h3 style={{ fontSize: '1.25rem' }}>Explainable AI (Verdict Reasoning)</h3>
      </div>

      {/* Main explanation paragraph */}
      <div style={{
        padding: '16px',
        borderRadius: '10px',
        background: style.bg,
        border: style.border,
        color: style.color,
        fontSize: '0.95rem',
        lineHeight: '1.6'
      }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'start' }}>
          <Info size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
          <p>{explanation || 'No decision summary compiled by the orchestrator agent.'}</p>
        </div>
      </div>

      {/* Structured Evidence Checklist (Key Risk Factors) */}
      {evidenceFactors && evidenceFactors.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h4 style={{ fontSize: '1rem', color: '#e5e7eb' }}>Primary Risk Factors Evaluated:</h4>
          <ul style={{ listStyleType: 'none', display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: '4px' }}>
            {evidenceFactors.map((factor, idx) => (
              <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.875rem', color: '#9ca3af' }}>
                <ChevronRight size={14} className="text-secondary" />
                <span>{factor}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Complete chronological logging sequence */}
      {evidenceChronology && evidenceChronology.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
          <h4 style={{ fontSize: '1rem', color: '#e5e7eb' }}>Forensic Audit Trail:</h4>
          <div style={{
            background: 'rgba(0,0,0,0.3)',
            borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.05)',
            padding: '14px 18px',
            maxHeight: '200px',
            overflowY: 'auto',
            fontFamily: 'monospace',
            fontSize: '0.8rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px'
          }}>
            {evidenceChronology.map((line, idx) => (
              <div key={idx} style={{ color: '#d1d5db', borderBottom: '1px solid rgba(255,255,255,0.02)', paddingBottom: '4px' }}>
                <span style={{ color: '#6b7280', marginRight: '8px' }}>[{idx + 1}]</span>
                {line}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ExplanationPanel;

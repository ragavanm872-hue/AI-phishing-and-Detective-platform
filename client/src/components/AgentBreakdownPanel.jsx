import React, { useState } from 'react';
import { ShieldCheck, ChevronDown, ChevronUp, Bot } from 'lucide-react';

function AgentBreakdownPanel({ logs = [] }) {
  const [expandedIndex, setExpandedIndex] = useState(null);

  const toggleExpand = (index) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Safe': return '#10b981';
      case 'Suspicious': return '#f59e0b';
      case 'Phishing': return '#ef4444';
      case 'Malicious': return '#b91c1c';
      default: return '#9ca3af';
    }
  };

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid var(--border-glow)', paddingBottom: '12px' }}>
        <Bot size={22} className="text-secondary" />
        <h3 style={{ fontSize: '1.25rem' }}>Multi-Agent System Audits ({logs.length} Agents)</h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {logs.map((agentLog, idx) => {
          const isExpanded = expandedIndex === idx;
          const statusColor = getStatusColor(agentLog.status);

          // Standardize detail parsing (might come as object or raw JSON string from DB)
          let detailsObj = {};
          try {
            detailsObj = typeof agentLog.details === 'string' 
              ? JSON.parse(agentLog.details) 
              : agentLog.details || {};
          } catch (e) {
            detailsObj = { raw: agentLog.details };
          }

          return (
            <div 
              key={idx} 
              style={{
                border: '1px solid rgba(255, 255, 255, 0.05)',
                borderRadius: '8px',
                overflow: 'hidden',
                background: 'rgba(255, 255, 255, 0.01)',
                transition: 'all 0.2s'
              }}
            >
              {/* Header */}
              <div 
                onClick={() => toggleExpand(idx)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '14px 18px',
                  cursor: 'pointer',
                  userSelect: 'none'
                }}
                className="hover-row"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <ShieldCheck size={16} style={{ color: statusColor }} />
                  <span style={{ fontWeight: '600', fontSize: '0.925rem' }}>{agentLog.agentName}</span>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <span style={{ fontSize: '0.85rem', color: '#9ca3af', fontWeight: 'bold' }}>
                    Score: {Math.round(agentLog.score)}/100
                  </span>
                  <span style={{
                    fontSize: '0.75rem',
                    padding: '3px 8px',
                    borderRadius: '4px',
                    color: '#ffffff',
                    fontWeight: 'bold',
                    backgroundColor: statusColor
                  }}>
                    {agentLog.status}
                  </span>
                  {isExpanded ? <ChevronUp size={16} color="#6b7280" /> : <ChevronDown size={16} color="#6b7280" />}
                </div>
              </div>

              {/* Collapsible Details */}
              {isExpanded && (
                <div style={{
                  padding: '16px 20px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                  background: 'rgba(0,0,0,0.2)',
                  fontFamily: 'monospace',
                  fontSize: '0.825rem',
                  color: '#9ca3af'
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '6px', marginBottom: '6px', fontWeight: 'bold', color: '#d1d5db' }}>
                      Diagnostic Telemetry Logs:
                    </div>
                    {Object.entries(detailsObj).map(([key, val]) => (
                      <div key={key} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dotted rgba(255,255,255,0.03)', paddingBottom: '4px' }}>
                        <span style={{ color: '#818cf8' }}>{key}:</span>
                        <span style={{ color: '#e5e7eb', textAlign: 'right', wordBreak: 'break-all', maxWidth: '70%' }}>
                          {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AgentBreakdownPanel;

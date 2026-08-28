import React, { useState, useEffect } from 'react';
import { Shield, Search, Calendar, ChevronRight, Eye, ShieldAlert, ArrowLeft } from 'lucide-react';
import { reports as apiReports } from '../services/api';
import RiskScoreCard from '../components/RiskScoreCard';
import AgentBreakdownPanel from '../components/AgentBreakdownPanel';
import ExplanationPanel from '../components/ExplanationPanel';

function ReportHistory() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [selectedReportDetail, setSelectedReportDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const data = await apiReports.getHistory();
      setReports(data.reports || []);
    } catch (err) {
      console.error('Failed to load reports history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (id) => {
    setSelectedReportId(id);
    setDetailLoading(true);
    try {
      const data = await apiReports.getDetails(id);
      setSelectedReportDetail(data);
    } catch (err) {
      console.error('Failed to load report audits details:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleBackToList = () => {
    setSelectedReportId(null);
    setSelectedReportDetail(null);
  };

  const filteredReports = reports.filter(r => 
    r.input_content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.classification.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColorClass = (status) => {
    switch (status) {
      case 'Safe': return 'text-safe';
      case 'Suspicious': return 'text-suspicious';
      case 'Phishing': return 'text-phishing';
      case 'Malicious': return 'text-malicious';
      default: return '';
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', color: '#818cf8' }}>
        <h3>Decrypting local history repository logs...</h3>
      </div>
    );
  }

  if (selectedReportId) {
    return (
      <div className="animated-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <button onClick={handleBackToList} className="btn btn-secondary" style={{ padding: '8px 16px' }}>
            <ArrowLeft size={16} />
            Back to Audit Logs
          </button>
          <h2>Scan Audit Summary: TR-{selectedReportId}</h2>
        </div>

        {detailLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0', color: '#22d3ee' }}>
            <h3>Running forensics audit details decryption...</h3>
          </div>
        ) : selectedReportDetail ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px' }}>
            {/* Left sidebar card metrics */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '20px' }}>
                <h3 style={{ fontSize: '1.25rem' }}>Risk Score Consensus</h3>
                <RiskScoreCard score={selectedReportDetail.report.overall_score} />
                <div>
                  <h4 className={getStatusColorClass(selectedReportDetail.report.classification)} style={{ fontSize: '1.5rem', fontWeight: '800' }}>
                    {selectedReportDetail.report.classification.toUpperCase()}
                  </h4>
                  <p style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: '6px' }}>
                    Audit Date: {formatDate(selectedReportDetail.report.created_at)}
                  </p>
                </div>
              </div>

              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <h4 style={{ fontSize: '1rem', borderBottom: '1px solid var(--border-glow)', paddingBottom: '8px' }}>Scanned Asset Payload</h4>
                <div style={{ wordBreak: 'break-all', fontSize: '0.9rem', color: '#d1d5db', background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  {selectedReportDetail.report.input_content}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#9ca3af' }}>
                  **Asset Category**: {selectedReportDetail.report.type}
                </div>
              </div>
            </div>

            {/* Right details panel content */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
              <ExplanationPanel 
                score={selectedReportDetail.report.overall_score}
                classification={selectedReportDetail.report.classification}
                explanation={selectedReportDetail.report.explanation}
                evidenceFactors={[]} // Single reports read summaries directly
                evidenceChronology={[]} 
              />
              
              <AgentBreakdownPanel logs={selectedReportDetail.agentLogs} />
            </div>
          </div>
        ) : (
          <div className="glass-card" style={{ textAlign: 'center', padding: '40px' }}>
            <p>Failed to load audit record details.</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="animated-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Threat Logs & Audit History</h2>
          <p style={{ color: '#9ca3af' }}>Relational record files containing past scans and automated firewall actions.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', position: 'relative', width: '350px' }}>
          <Search size={18} style={{ position: 'absolute', left: '16px', color: '#9ca3af' }} />
          <input 
            type="text" 
            className="text-input" 
            placeholder="Search logs by keyword or status..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', paddingLeft: '45px' }}
          />
        </div>
      </div>

      {filteredReports.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <ShieldAlert size={48} style={{ color: '#4b5563', marginBottom: '16px' }} />
          <h3>No Threat Logs Found</h3>
          <p style={{ color: '#9ca3af', marginTop: '8px' }}>Scanned records you run will accumulate here for compliance audits.</p>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.95rem' }}>
            <thead>
              <tr style={{ background: 'rgba(255, 255, 255, 0.02)', borderBottom: '1px solid var(--border-glow)' }}>
                <th style={{ padding: '16px 24px', color: '#d1d5db' }}>Type</th>
                <th style={{ padding: '16px 24px', color: '#d1d5db' }}>Scanned Asset</th>
                <th style={{ padding: '16px 24px', color: '#d1d5db', textAlign: 'center' }}>Consensus Score</th>
                <th style={{ padding: '16px 24px', color: '#d1d5db' }}>Classification</th>
                <th style={{ padding: '16px 24px', color: '#d1d5db' }}>Timestamp</th>
                <th style={{ padding: '16px 24px', color: '#d1d5db', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map(report => (
                <tr key={report.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s' }} className="hover-row">
                  <td style={{ padding: '16px 24px' }}>
                    <span style={{ fontSize: '0.8rem', padding: '4px 8px', borderRadius: '4px', background: 'rgba(255,255,255,0.08)', fontWeight: '600' }}>
                      {report.type}
                    </span>
                  </td>
                  <td style={{ padding: '16px 24px', maxWidth: '350px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#e5e7eb' }}>
                    {report.input_content}
                  </td>
                  <td style={{ padding: '16px 24px', textAlign: 'center', fontWeight: 'bold' }}>
                    {Math.round(report.overall_score)}/100
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <span className={getStatusColorClass(report.classification)} style={{ fontWeight: '700' }}>
                      ● {report.classification}
                    </span>
                  </td>
                  <td style={{ padding: '16px 24px', color: '#9ca3af', fontSize: '0.85rem' }}>
                    <Calendar size={12} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                    {formatDate(report.created_at)}
                  </td>
                  <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                    <button 
                      onClick={() => handleViewDetails(report.id)} 
                      className="btn btn-secondary" 
                      style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '6px' }}
                    >
                      <Eye size={12} style={{ marginRight: '4px' }} />
                      Details
                      <ChevronRight size={12} style={{ marginLeft: '2px' }} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ReportHistory;

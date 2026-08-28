import React, { useState } from 'react';
import { Link, Mail, Globe, ShieldAlert, ArrowRight, SquareMousePointer, Zap, Flame, CheckCircle, Shield } from 'lucide-react';

function ThreatInputForm({ onScanSubmit, scanning }) {
  const [activeTab, setActiveTab] = useState('URL'); // 'URL' or 'message'
  const [inputContent, setInputContent] = useState('');
  const [error, setError] = useState('');

  // Preset Attack Scenarios for one-click testing
  const attackPresets = [
    {
      title: 'Banking Credential Harvester',
      type: 'URL',
      category: 'Phishing',
      icon: '🎣',
      content: 'http://secure-login.paypal-verification-alert.ru/cgi-bin/webscr?cmd=_login-run',
      desc: 'Insecure HTTP + spoofed subdomain + foreign TLD'
    },
    {
      title: 'M365 Urgent Password Reset',
      type: 'message',
      category: 'Phishing',
      icon: '🔐',
      content: 'URGENT SECURITY ALERT: Your Microsoft 365 Enterprise account password will expire in 2 hours. Failure to update credentials immediately will result in complete mailbox suspension. Click here to confirm identity: http://192.168.1.105/m365-renew-auth',
      desc: 'High psychological urgency + raw IP link'
    },
    {
      title: 'CEO Wire Transfer Spear-Phish',
      type: 'message',
      category: 'Suspicious',
      icon: '💼',
      content: 'Hey, I am currently stepping into a confidential board meeting with acquisitions. I need you to execute a priority wire payment of $42,500 to our external legal consultant today. Keep this strictly private. Reply with confirmation once queued.',
      desc: 'Authority spoofing + financial urgency'
    },
    {
      title: 'Homograph Typosquat Domain',
      type: 'URL',
      category: 'Phishing',
      icon: '⚠️',
      content: 'http://faceb00k-security-checkpoint.xyz/login/verify.php',
      desc: 'Character substitution + suspicious gTLD'
    },
    {
      title: 'Legitimate Corporate Notice',
      type: 'message',
      category: 'Safe',
      icon: '🛡️',
      content: 'Team, please review the updated Q3 engineering documentation on our internal knowledge base at https://github.com/company/repo. No password changes are required.',
      desc: 'Standard internal communication benchmark'
    }
  ];

  // Collect client-side interaction telemetry to feed Behavior Analysis Agent
  const [telemetry, setTelemetry] = useState({
    suspiciousSession: false,
    erraticMovements: false
  });

  const handleFocus = () => {
    const hour = new Date().getHours();
    if (hour < 5 || hour > 23) {
      setTelemetry(prev => ({ ...prev, suspiciousSession: true }));
    }
  };

  const handleMouseMove = (e) => {
    if (e.clientX < 50 && e.clientY < 50) {
      setTelemetry(prev => ({ ...prev, erraticMovements: true }));
    }
  };

  const handlePresetSelect = (preset, autoRun = false) => {
    setActiveTab(preset.type);
    setInputContent(preset.content);
    setError('');
    if (autoRun) {
      onScanSubmit(preset.content, preset.type, telemetry);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!inputContent.trim()) {
      setError('Please provide content to check.');
      return;
    }

    if (activeTab === 'URL') {
      const trimmed = inputContent.trim();
      const ipPattern = /^(\d{1,3}\.){3}\d{1,3}/;

      if (!trimmed.includes('.') && !ipPattern.test(trimmed)) {
        setError('Please provide a valid domain name or URL protocol link.');
        return;
      }
    }

    try {
      await onScanSubmit(inputContent, activeTab, telemetry);
    } catch (err) {
      setError('Handshake failed. Verify that server node is listening.');
    }
  };

  const selectTab = (tab) => {
    setActiveTab(tab);
    setError('');
  };

  return (
    <div className="glass-card animated-fade-in" onMouseMove={handleMouseMove} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={20} className="text-secondary" />
            AI Phishing Scanner & Threat Interrogator
          </h3>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              onClick={() => selectTab('URL')}
              className={`btn ${activeTab === 'URL' ? '' : 'btn-secondary'}`}
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
            >
              <Globe size={13} style={{ marginRight: '4px' }} />
              Inspect URL
            </button>
            <button
              type="button"
              onClick={() => selectTab('message')}
              className={`btn ${activeTab === 'message' ? '' : 'btn-secondary'}`}
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
            >
              <Mail size={13} style={{ marginRight: '4px' }} />
              Inspect Email / Text
            </button>
          </div>
        </div>
        <p style={{ color: '#9ca3af', fontSize: '0.825rem', marginTop: '4px' }}>
          Submit any suspicious domain, hyperlink, or raw message body for simultaneous 15-agent multi-layer forensics analysis.
        </p>
      </div>

      {/* Preset Quick Attack Scenarios */}
      <div style={{ background: 'rgba(0,0,0,0.25)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#818cf8', letterSpacing: '0.05em', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Flame size={14} className="text-primary" />
            Instant Phishing Attack Simulations (Click to Test):
          </span>
          <span style={{ fontSize: '0.7rem', color: '#6b7280' }}>1-Click Load</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '8px' }}>
          {attackPresets.map((preset, idx) => (
            <div
              key={idx}
              onClick={() => handlePresetSelect(preset)}
              style={{
                background: inputContent === preset.content ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                border: inputContent === preset.content ? '1px solid #818cf8' : '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: '8px',
                padding: '8px 10px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px'
              }}
              className="hover-row"
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: '700', fontSize: '0.78rem', color: '#f3f4f6' }}>
                  {preset.icon} {preset.title}
                </span>
                <span style={{
                  fontSize: '0.65rem',
                  padding: '1px 5px',
                  borderRadius: '3px',
                  fontWeight: '700',
                  background: preset.category === 'Safe' ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)',
                  color: preset.category === 'Safe' ? '#6ee7b7' : '#fca5a5'
                }}>
                  {preset.type.toUpperCase()}
                </span>
              </div>
              <span style={{ fontSize: '0.7rem', color: '#9ca3af' }}>{preset.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div style={{ background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#fca5a5', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldAlert size={14} />
          <span>{error}</span>
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div className="input-group" style={{ marginBottom: '0' }}>
          <label className="input-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>
              {activeTab === 'URL'
                ? 'Target URL Link / Suspicious Domain Host:'
                : 'Email Body / Message Text Payload:'}
            </span>
            <span style={{ fontSize: '0.75rem', color: '#818cf8', fontWeight: 'normal' }}>
              Mode: {activeTab === 'URL' ? 'Heuristic + DNS + Blacklist Lookup' : 'NLP Heuristic + Urgency Vectors'}
            </span>
          </label>
          {activeTab === 'URL' ? (
            <input
              type="text"
              className="text-input"
              placeholder="e.g. http://secure-login.paypal-verification-alert.ru/claim"
              value={inputContent}
              onChange={(e) => setInputContent(e.target.value)}
              onFocus={handleFocus}
              disabled={scanning}
              required
            />
          ) : (
            <textarea
              className="text-input"
              rows="5"
              placeholder="e.g. Urgent! Your account has been suspended. Please confirm your password immediately by clicking..."
              value={inputContent}
              onChange={(e) => setInputContent(e.target.value)}
              onFocus={handleFocus}
              disabled={scanning}
              required
              style={{ resize: 'vertical', minHeight: '110px' }}
            />
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.725rem', color: '#6b7280' }}>
            <SquareMousePointer size={12} />
            Telemetry tracking: Active (Geoshield + User velocity heuristics)
          </div>
          <button type="submit" disabled={scanning || !inputContent.trim()} className="btn" style={{ minWidth: '180px' }}>
            {scanning ? (
              <span>Running 15 Agents...</span>
            ) : (
              <>
                <span>Mount Multi-Agent Scan</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ThreatInputForm;

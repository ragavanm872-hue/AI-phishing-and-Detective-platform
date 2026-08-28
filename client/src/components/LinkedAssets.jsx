import React, { useState } from 'react';
import {
  Globe, Shield, AlertTriangle, Lock, RefreshCw, Unlink,
  Key, CheckCircle, XCircle, AlertCircle, ChevronRight, Database
} from 'lucide-react';

const C = {
  bg:'#070d14', card:'#04070b', border:'#003344',
  cyan:'#00e5ff', green:'#00ff66', orange:'#ff8c00', red:'#ef4444',
  muted:'#475569', text:'#cbd5e1',
};

const STATUS_MAP = {
  ACTIVE:      { color:C.green,  label:'Active Link',          Icon:CheckCircle },
  '2FA':       { color:C.cyan,   label:'2FA Enabled',          Icon:Shield      },
  COMPROMISED: { color:C.red,    label:'Compromised / Breach',  Icon:XCircle     },
  UNVERIFIED:  { color:C.orange, label:'Unverified',           Icon:AlertCircle },
};

const MOCK_ASSETS = [
  { id:'A01', name:'Google Workspace',  domain:'workspace.google.com', category:'Productivity',    status:'2FA',        lastAuth:'2 hours ago',  risk:8  },
  { id:'A02', name:'Microsoft 365',     domain:'office.com',           category:'Productivity',    status:'ACTIVE',     lastAuth:'1 day ago',    risk:12 },
  { id:'A03', name:'WhatsApp',          domain:'web.whatsapp.com',     category:'Messaging',       status:'ACTIVE',     lastAuth:'30 min ago',   risk:22 },
  { id:'A04', name:'Chase Bank Portal', domain:'chase.com',            category:'Banking',         status:'2FA',        lastAuth:'3 days ago',   risk:5  },
  { id:'A05', name:'Binance Exchange',  domain:'binance.com',          category:'Crypto Exchange', status:'COMPROMISED',lastAuth:'14 days ago',  risk:91 },
  { id:'A06', name:'Instagram',         domain:'instagram.com',        category:'Social Media',    status:'UNVERIFIED', lastAuth:'Unknown',      risk:55 },
  { id:'A07', name:'Coinbase',          domain:'coinbase.com',         category:'Crypto Exchange', status:'2FA',        lastAuth:'5 days ago',   risk:18 },
  { id:'A08', name:'PayPal',            domain:'paypal.com',           category:'Payments',        status:'ACTIVE',     lastAuth:'2 days ago',   risk:30 },
];

function RiskBar({ score }) {
  const color = score >= 70 ? C.red : score >= 40 ? C.orange : C.green;
  return (
    <div style={{ width:'100%', height:'4px', backgroundColor:'#0c1824', borderRadius:'2px' }}>
      <div style={{ width:`${score}%`, height:'100%', backgroundColor:color, borderRadius:'2px', transition:'width .6s ease' }}/>
    </div>
  );
}

function Badge({ status }) {
  const s = STATUS_MAP[status] || STATUS_MAP.UNVERIFIED;
  const { Icon } = s;
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:'4px', padding:'2px 7px', borderRadius:'3px', border:`1px solid ${s.color}55`, backgroundColor:`${s.color}12`, color:s.color, fontSize:'9px', fontWeight:'700', letterSpacing:'.5px' }}>
      <Icon size={9}/> {s.label}
    </span>
  );
}

export default function LinkedAssets() {
  const [assets, setAssets] = useState(MOCK_ASSETS);
  const [activeAction, setActiveAction] = useState(null);
  const [auditLog, setAuditLog] = useState([]);
  const [filter, setFilter] = useState('ALL');

  const categories = ['ALL', ...new Set(MOCK_ASSETS.map(a => a.category))];
  const filtered = filter === 'ALL' ? assets : assets.filter(a => a.category === filter);

  const doAction = (id, action) => {
    const asset = assets.find(a => a.id === id);
    setActiveAction(`${id}-${action}`);
    setTimeout(() => {
      setActiveAction(null);
      const ts = new Date().toLocaleTimeString();
      if (action === 'unlink') {
        setAssets(prev => prev.filter(a => a.id !== id));
        setAuditLog(prev => [`[${ts}] Node UNLINKED: ${asset.name} (${asset.domain})`, ...prev.slice(0,4)]);
      } else if (action === 'audit') {
        setAuditLog(prev => [`[${ts}] Token AUDIT: ${asset.name} — ${asset.risk > 40 ? 'STALE TOKENS DETECTED' : 'Tokens valid'}`, ...prev.slice(0,4)]);
      } else if (action === 'reauth') {
        setAssets(prev => prev.map(a => a.id === id ? { ...a, status:'2FA', lastAuth:'Just now', risk:Math.max(a.risk-20,5) } : a));
        setAuditLog(prev => [`[${ts}] Re-Auth FORCED: ${asset.name} — Session rotated`, ...prev.slice(0,4)]);
      }
    }, 900);
  };

  const compromised = assets.filter(a => a.status === 'COMPROMISED').length;

  return (
    <div style={{ backgroundColor:C.bg, borderRadius:'6px', border:`1px solid ${C.border}`, padding:'18px 20px', display:'flex', flexDirection:'column', gap:'14px' }}>

      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'8px' }}>
        <div>
          <div style={{ fontSize:'10px', color:C.cyan, letterSpacing:'.8px', marginBottom:'6px' }}>ID: 004 // IDENTITY REGISTRY</div>
          <h2 style={{ fontSize:'18px', fontWeight:'800', color:C.cyan, margin:0, display:'flex', alignItems:'center', gap:'8px', textShadow:`0 0 10px rgba(0,229,255,.35)` }}>
            <Database size={18} color={C.cyan}/> Linked Assets & Identity Registry
          </h2>
          <div style={{ fontSize:'10px', color:C.muted, marginTop:'4px' }}>
            {assets.length} platforms linked · {compromised} breach{compromised !== 1 ? 'es' : ''} detected
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
          <div style={{ width:'8px', height:'8px', borderRadius:'50%', backgroundColor:C.green, boxShadow:`0 0 6px ${C.green}`, animation:'pulse 2s ease-in-out infinite' }}/>
          <span style={{ fontSize:'10px', color:C.green, fontWeight:'700' }}>REGISTRY LIVE</span>
        </div>
      </div>

      {/* Summary Tiles */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'8px' }}>
        {[
          { label:'Total Linked',  value:assets.length,                                          color:C.cyan   },
          { label:'2FA Active',    value:assets.filter(a=>a.status==='2FA').length,               color:C.green  },
          { label:'Breached',      value:compromised,                                             color:C.red    },
          { label:'Unverified',    value:assets.filter(a=>a.status==='UNVERIFIED').length,        color:C.orange },
        ].map((t,i) => (
          <div key={i} style={{ backgroundColor:C.card, border:`1px solid ${t.color}33`, borderRadius:'4px', padding:'8px 10px', textAlign:'center' }}>
            <div style={{ fontSize:'20px', fontWeight:'900', color:t.color }}>{t.value}</div>
            <div style={{ fontSize:'9px', color:C.muted, marginTop:'2px', letterSpacing:'.5px' }}>{t.label}</div>
          </div>
        ))}
      </div>

      {/* Category Filters */}
      <div style={{ display:'flex', flexWrap:'wrap', gap:'6px' }}>
        {categories.map(cat => (
          <button key={cat} onClick={() => setFilter(cat)}
            style={{ padding:'4px 10px', borderRadius:'4px', border:`1px solid ${filter===cat ? C.cyan : '#1a2936'}`, backgroundColor:filter===cat ? C.cyan : '#0e1620', color:filter===cat ? '#04070b' : '#94a3b8', fontSize:'10px', fontWeight:'700', cursor:'pointer', transition:'all .2s' }}>
            {cat}
          </button>
        ))}
      </div>

      {/* Asset Cards */}
      <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
        {filtered.length === 0 && (
          <div style={{ textAlign:'center', padding:'24px', color:C.muted, fontSize:'12px' }}>// No linked assets found in this category.</div>
        )}
        {filtered.map(asset => {
          const busyId = id => activeAction === `${asset.id}-${id}`;
          const borderColor = asset.status === 'COMPROMISED' ? `${C.red}55` : '#0c1824';
          const leftBorder = STATUS_MAP[asset.status]?.color || C.muted;
          return (
            <div key={asset.id} style={{ backgroundColor:C.card, border:`1px solid ${borderColor}`, borderLeft:`3px solid ${leftBorder}`, borderRadius:'4px', padding:'12px 14px', display:'flex', flexDirection:'column', gap:'10px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'8px' }}>
                <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                  <div style={{ width:'34px', height:'34px', borderRadius:'4px', backgroundColor:'#0e1620', border:`1px solid #1a2936`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    <Globe size={15} color={C.cyan}/>
                  </div>
                  <div>
                    <div style={{ fontWeight:'700', color:'#ffffff', fontSize:'13px' }}>{asset.name}</div>
                    <div style={{ fontSize:'10px', color:C.muted, fontFamily:'"JetBrains Mono",monospace' }}>{asset.domain}</div>
                  </div>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:'7px', flexWrap:'wrap' }}>
                  <span style={{ fontSize:'9px', color:C.muted, padding:'2px 6px', border:'1px solid #1a2936', borderRadius:'3px' }}>{asset.category}</span>
                  <Badge status={asset.status}/>
                </div>
              </div>

              {/* Risk + Last Auth */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr auto', gap:'12px', alignItems:'center', fontSize:'10px' }}>
                <div>
                  <div style={{ color:C.muted, marginBottom:'5px', display:'flex', justifyContent:'space-between' }}>
                    <span>Risk Exposure</span>
                    <span style={{ color: asset.risk >= 70 ? C.red : asset.risk >= 40 ? C.orange : C.green, fontWeight:'700' }}>{asset.risk}/100</span>
                  </div>
                  <RiskBar score={asset.risk}/>
                </div>
                <div style={{ textAlign:'right', flexShrink:0 }}>
                  <div style={{ color:C.muted, fontSize:'9px' }}>LAST AUTH</div>
                  <div style={{ color:'#94a3b8', fontFamily:'"JetBrains Mono",monospace', fontSize:'10px' }}>{asset.lastAuth}</div>
                </div>
              </div>

              {/* Actions */}
              <div style={{ display:'flex', gap:'6px', flexWrap:'wrap' }}>
                {[
                  { id:'unlink', label:'Unlink Node',             Icon:Unlink,    color:C.red    },
                  { id:'audit',  label:'Audit Tokens',            Icon:Key,       color:C.orange },
                  { id:'reauth', label:'Force Re-Auth',           Icon:RefreshCw, color:C.cyan   },
                ].map(({ id, label, Icon, color }) => (
                  <button key={id} onClick={() => doAction(asset.id, id)} disabled={!!activeAction}
                    style={{ display:'flex', alignItems:'center', gap:'4px', padding:'5px 10px', backgroundColor:'#0e1620', border:`1px solid ${color}55`, borderRadius:'4px', color, fontSize:'10px', fontWeight:'700', cursor:activeAction ? 'not-allowed' : 'pointer', opacity:activeAction ? .6 : 1, transition:'all .2s' }}>
                    <Icon size={11} style={{ animation:busyId(id) ? 'spin 1s linear infinite' : 'none' }}/> {busyId(id) ? 'Working...' : label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Audit Log */}
      {auditLog.length > 0 && (
        <div style={{ backgroundColor:C.card, border:`1px solid #0c1824`, borderRadius:'4px', padding:'10px 12px', display:'flex', flexDirection:'column', gap:'4px' }}>
          <div style={{ fontSize:'9px', color:C.cyan, fontWeight:'700', marginBottom:'4px', letterSpacing:'.8px' }}>// AUDIT LOG — SESSION EVENTS</div>
          {auditLog.map((log, i) => (
            <div key={i} style={{ fontSize:'10px', color:C.muted, fontFamily:'"JetBrains Mono",monospace', display:'flex', alignItems:'center', gap:'6px' }}>
              <ChevronRight size={10} color={C.cyan}/> {log}
            </div>
          ))}
        </div>
      )}

      <style>{`
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
      `}</style>
    </div>
  );
}

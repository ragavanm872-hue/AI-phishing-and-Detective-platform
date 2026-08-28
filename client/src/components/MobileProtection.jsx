import React, { useState, useEffect } from 'react';
import {
  Shield, PhoneOff, AlertTriangle, Activity, Lock, RefreshCw,
  Wifi, Radio, CheckCircle, XCircle, PhoneCall, MessageSquare
} from 'lucide-react';

const C = {
  bg:'#070d14', card:'#04070b', border:'#003344',
  cyan:'#00e5ff', green:'#00ff66', orange:'#ff8c00', red:'#ef4444',
  muted:'#475569', text:'#cbd5e1',
};

const MOCK_CALL_LOG = [
  { id:'C01', number:'+1 (800) 556-0193', type:'Smishing Link',   risk:'CRITICAL', time:'2 min ago',   blocked:true  },
  { id:'C02', number:'+44 7911 654321',   type:'Robocall',        risk:'HIGH',     time:'14 min ago',  blocked:true  },
  { id:'C03', number:'+91 98765 43210',   type:'OTP Intercept',   risk:'CRITICAL', time:'1 hr ago',    blocked:true  },
  { id:'C04', number:'+1 (415) 200-1234', type:'Legitimate',      risk:'SAFE',     time:'2 hr ago',    blocked:false },
  { id:'C05', number:'+1 (888) 999-0011', type:'Spam Campaign',   risk:'HIGH',     time:'4 hr ago',    blocked:true  },
];

const SIM_STATUS = {
  locked:    { label:'eSIM PIN Locked',           color:C.green,  Icon:Lock     },
  portBlock: { label:'Carrier Port-Out Block',    color:C.green,  Icon:Shield   },
  voiceAuth: { label:'Voice Auth: Active',        color:C.cyan,   Icon:Wifi     },
  simSwap:   { label:'SIM Swap Alert: None',      color:C.green,  Icon:CheckCircle },
};

function RiskGauge({ score }) {
  const color = score >= 70 ? C.red : score >= 40 ? C.orange : C.green;
  const label = score >= 70 ? 'HIGH RISK' : score >= 40 ? 'MODERATE' : 'PROTECTED';
  const rotation = -90 + (score / 100) * 180;
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'8px' }}>
      <div style={{ position:'relative', width:'120px', height:'64px', overflow:'hidden' }}>
        {/* Half circle bg */}
        <svg width="120" height="64" viewBox="0 0 120 64">
          <path d="M10,60 A50,50 0 0,1 110,60" fill="none" stroke="#0c1824" strokeWidth="10" strokeLinecap="round"/>
          <path d="M10,60 A50,50 0 0,1 110,60" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
            strokeDasharray={`${(score / 100) * 157} 157`} style={{ transition:'stroke-dasharray .8s ease, stroke .4s' }}/>
        </svg>
        {/* Needle */}
        <div style={{ position:'absolute', bottom:'4px', left:'50%', transformOrigin:'bottom center', transform:`translateX(-50%) rotate(${rotation}deg)`, width:'2px', height:'40px', backgroundColor: color, borderRadius:'2px', transition:'transform .8s ease' }}/>
        <div style={{ position:'absolute', bottom:'1px', left:'50%', transform:'translateX(-50%)', width:'10px', height:'10px', borderRadius:'50%', backgroundColor: color, boxShadow:`0 0 8px ${color}` }}/>
      </div>
      <div style={{ textAlign:'center' }}>
        <div style={{ fontSize:'22px', fontWeight:'900', color, lineHeight:1 }}>{score}</div>
        <div style={{ fontSize:'9px', color, fontWeight:'700', letterSpacing:'1px', marginTop:'2px' }}>{label}</div>
        <div style={{ fontSize:'9px', color:C.muted, marginTop:'2px' }}>Mobile Vulnerability Index</div>
      </div>
    </div>
  );
}

function MetricTile({ label, value, sub, color, Icon }) {
  return (
    <div style={{ backgroundColor:C.card, border:`1px solid ${color}33`, borderRadius:'4px', padding:'12px', display:'flex', flexDirection:'column', gap:'4px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <span style={{ fontSize:'9px', color:C.muted, letterSpacing:'.5px' }}>{label}</span>
        <Icon size={12} color={color}/>
      </div>
      <div style={{ fontSize:'24px', fontWeight:'900', color, lineHeight:1 }}>{value}</div>
      {sub && <div style={{ fontSize:'9px', color:C.muted }}>{sub}</div>}
    </div>
  );
}

export default function MobileProtection() {
  const [riskScore, setRiskScore] = useState(34);
  const [scanning, setScanning] = useState(false);
  const [callLog] = useState(MOCK_CALL_LOG);
  const [simStatuses] = useState(SIM_STATUS);
  const [metrics, setMetrics] = useState({ blocked:127, smishing:34, intercepts:8 });

  const runScan = () => {
    setScanning(true);
    setTimeout(() => {
      const newScore = Math.floor(Math.random() * 60) + 10;
      setRiskScore(newScore);
      setMetrics(m => ({ blocked: m.blocked + Math.floor(Math.random()*3), smishing: m.smishing, intercepts: m.intercepts }));
      setScanning(false);
    }, 1800);
  };

  const riskColor = riskScore >= 70 ? C.red : riskScore >= 40 ? C.orange : C.green;

  return (
    <div style={{ backgroundColor:C.bg, borderRadius:'6px', border:`1px solid ${C.border}`, padding:'18px 20px', display:'flex', flexDirection:'column', gap:'14px' }}>

      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'8px' }}>
        <div>
          <div style={{ fontSize:'10px', color:C.orange, letterSpacing:'.8px', marginBottom:'6px' }}>ID: 005 // MOBILE PROTECTION</div>
          <h2 style={{ fontSize:'18px', fontWeight:'800', color:C.orange, margin:0, display:'flex', alignItems:'center', gap:'8px', textShadow:`0 0 10px rgba(255,140,0,.35)` }}>
            <Shield size={18} color={C.orange}/> Mobile Identity Protection & Anti-Spam Shield
          </h2>
          <div style={{ fontSize:'10px', color:C.muted, marginTop:'4px' }}>
            Carrier-level threat monitoring · SIM swap detection · Smishing intercept engine
          </div>
        </div>
        <button onClick={runScan} disabled={scanning}
          style={{ display:'flex', alignItems:'center', gap:'6px', padding:'8px 14px', backgroundColor:'#0e1620', border:`1px solid ${C.orange}`, borderRadius:'4px', color:C.orange, fontSize:'11px', fontWeight:'700', cursor:'pointer' }}>
          <RefreshCw size={13} style={{ animation: scanning ? 'spin 1s linear infinite' : 'none' }}/> {scanning ? 'Scanning...' : 'Run Scan'}
        </button>
      </div>

      {/* Risk Gauge + SIM Status */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>

        {/* Gauge */}
        <div style={{ backgroundColor:C.card, border:`1px solid ${riskColor}33`, borderRadius:'6px', padding:'16px', display:'flex', flexDirection:'column', alignItems:'center', gap:'12px' }}>
          <div style={{ fontSize:'10px', color:C.muted, fontWeight:'700', letterSpacing:'.5px', alignSelf:'flex-start' }}>RISK SCORE GAUGE</div>
          <RiskGauge score={riskScore}/>
          <div style={{ width:'100%', height:'4px', backgroundColor:'#0c1824', borderRadius:'2px' }}>
            <div style={{ width:`${riskScore}%`, height:'100%', backgroundColor:riskColor, borderRadius:'2px', transition:'width .8s ease' }}/>
          </div>
        </div>

        {/* SIM Status */}
        <div style={{ backgroundColor:C.card, border:`1px solid #0c1824`, borderRadius:'6px', padding:'14px', display:'flex', flexDirection:'column', gap:'10px' }}>
          <div style={{ fontSize:'10px', color:C.muted, fontWeight:'700', letterSpacing:'.5px' }}>SIM-SWAP PROTECTION STATUS</div>
          {Object.values(simStatuses).map(({ label, color, Icon }, i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', gap:'8px', padding:'7px 10px', backgroundColor:'#070d14', border:`1px solid ${color}33`, borderRadius:'4px' }}>
              <Icon size={13} color={color}/>
              <span style={{ fontSize:'11px', color, fontWeight:'600' }}>{label}</span>
              <div style={{ marginLeft:'auto', width:'6px', height:'6px', borderRadius:'50%', backgroundColor:color, boxShadow:`0 0 5px ${color}`, animation:'pulse 2s infinite' }}/>
            </div>
          ))}
        </div>
      </div>

      {/* Telemetry Metrics */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'10px' }}>
        <MetricTile label="TOTAL BLOCKED CALLS"       value={metrics.blocked}    sub="Last 30 days"    color={C.green}  Icon={PhoneOff}/>
        <MetricTile label="FLAGGED SMISHING LINKS"    value={metrics.smishing}   sub="SMS campaigns"   color={C.orange} Icon={MessageSquare}/>
        <MetricTile label="HIGH-RISK CALLER INTERCEPTS" value={metrics.intercepts} sub="Critical grade" color={C.red}    Icon={Activity}/>
      </div>

      {/* Call Log */}
      <div style={{ backgroundColor:C.card, border:`1px solid #0c1824`, borderRadius:'6px', padding:'14px', display:'flex', flexDirection:'column', gap:'8px' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'4px' }}>
          <div style={{ fontSize:'10px', color:C.orange, fontWeight:'700', letterSpacing:'.5px', display:'flex', alignItems:'center', gap:'6px' }}>
            <Radio size={11}/> LIVE CALL & SMS INTERCEPT LOG
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:'5px' }}>
            <div style={{ width:'6px', height:'6px', borderRadius:'50%', backgroundColor:C.green, animation:'pulse 1.5s infinite' }}/>
            <span style={{ fontSize:'9px', color:C.green, fontWeight:'700' }}>LIVE</span>
          </div>
        </div>
        {callLog.map(entry => {
          const riskColor = entry.risk === 'CRITICAL' ? C.red : entry.risk === 'HIGH' ? C.orange : entry.risk === 'SAFE' ? C.green : C.muted;
          return (
            <div key={entry.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 10px', backgroundColor:'#070d14', borderLeft:`3px solid ${riskColor}`, borderRadius:'3px', gap:'8px', flexWrap:'wrap' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                {entry.blocked ? <PhoneOff size={12} color={C.red}/> : <PhoneCall size={12} color={C.green}/>}
                <div>
                  <div style={{ fontSize:'11px', color:'#ffffff', fontWeight:'600', fontFamily:'"JetBrains Mono",monospace' }}>{entry.number}</div>
                  <div style={{ fontSize:'9px', color:C.muted }}>{entry.type}</div>
                </div>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                <span style={{ fontSize:'9px', fontWeight:'700', color:riskColor, border:`1px solid ${riskColor}`, padding:'1px 6px', borderRadius:'3px' }}>{entry.risk}</span>
                <span style={{ fontSize:'9px', color:C.muted }}>{entry.time}</span>
                <span style={{ fontSize:'9px', fontWeight:'700', color: entry.blocked ? C.red : C.green }}>{entry.blocked ? 'BLOCKED' : 'CLEARED'}</span>
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes spin  { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.3} }
      `}</style>
    </div>
  );
}

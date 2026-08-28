import React, { useState } from 'react';
import {
  AlertTriangle, Lock, Shield, RefreshCw, CheckCircle,
  Zap, Key, Wifi, ChevronRight, Clock, Radio
} from 'lucide-react';

const C = {
  bg:'#070d14', card:'#04070b', border:'#003344',
  cyan:'#00e5ff', green:'#00ff66', orange:'#ff8c00', red:'#ef4444',
  muted:'#475569', text:'#cbd5e1',
};

const RECOVERY_STEPS = [
  {
    id:'S01', step:1, Icon:Zap,
    title:'Freeze Linked Sessions',
    desc:'Revoke all active OAuth tokens across linked platforms (Google, Microsoft, WhatsApp, Banking portals). Invalidate bearer tokens and session cookies immediately.',
    action:'Revoke All OAuth Tokens',
    duration:'~45 sec',
    risk:'CRITICAL',
  },
  {
    id:'S02', step:2, Icon:Shield,
    title:'Carrier Identity Verification',
    desc:'Initiate biometric or voice-challenge with your telecom carrier to confirm account ownership. Prevents SIM port-out or unauthorized carrier transfer.',
    action:'Initiate Carrier Challenge',
    duration:'~2 min',
    risk:'HIGH',
  },
  {
    id:'S03', step:3, Icon:Key,
    title:'Rotate Security Keys & Tokens',
    desc:'Replace all TOTP seeds, YubiKey attestations, and hardware token registrations. Generate new backup codes and invalidate recovery email fallbacks.',
    action:'Rotate Keys & TOTP Seeds',
    duration:'~1 min',
    risk:'HIGH',
  },
  {
    id:'S04', step:4, Icon:Wifi,
    title:'Whitelist Clean Communication Channels',
    desc:'Re-establish verified contact channels. Whitelist trusted phone numbers, emails, and IP ranges. Block all unknown origination paths at the carrier level.',
    action:'Apply Channel Whitelist',
    duration:'~30 sec',
    risk:'MEDIUM',
  },
];

const STEP_STATE = { PENDING:'PENDING', RUNNING:'RUNNING', DONE:'DONE', FAILED:'FAILED' };

const RISK_COLORS = { CRITICAL:C.red, HIGH:C.orange, MEDIUM:C.cyan, LOW:C.green };

export default function RecoveryProtocol() {
  const [stepStates, setStepStates] = useState(
    Object.fromEntries(RECOVERY_STEPS.map(s => [s.id, STEP_STATE.PENDING]))
  );
  const [lockdownActive, setLockdownActive] = useState(false);
  const [lockdownRunning, setLockdownRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(null);
  const [lockdownComplete, setLockdownComplete] = useState(false);

  const runStep = (id) => {
    if (stepStates[id] === STEP_STATE.DONE) return;
    setStepStates(prev => ({ ...prev, [id]: STEP_STATE.RUNNING }));
    setCurrentStep(id);
    setTimeout(() => {
      const success = Math.random() > 0.1; // 90% success rate
      setStepStates(prev => ({ ...prev, [id]: success ? STEP_STATE.DONE : STEP_STATE.FAILED }));
      setCurrentStep(null);
    }, 2000);
  };

  const initiateLockdown = () => {
    setLockdownRunning(true);
    setLockdownActive(true);
    setLockdownComplete(false);
    // Run all steps sequentially
    const steps = RECOVERY_STEPS.map(s => s.id);
    let delay = 0;
    steps.forEach((id, i) => {
      setTimeout(() => {
        setCurrentStep(id);
        setStepStates(prev => ({ ...prev, [id]: STEP_STATE.RUNNING }));
        setTimeout(() => {
          setStepStates(prev => ({ ...prev, [id]: STEP_STATE.DONE }));
          setCurrentStep(null);
          if (i === steps.length - 1) {
            setLockdownRunning(false);
            setLockdownComplete(true);
          }
        }, 1800);
      }, delay);
      delay += 2200;
    });
  };

  const resetAll = () => {
    setStepStates(Object.fromEntries(RECOVERY_STEPS.map(s => [s.id, STEP_STATE.PENDING])));
    setLockdownActive(false);
    setLockdownRunning(false);
    setLockdownComplete(false);
    setCurrentStep(null);
  };

  const doneCount = Object.values(stepStates).filter(v => v === STEP_STATE.DONE).length;
  const progressPct = (doneCount / RECOVERY_STEPS.length) * 100;

  return (
    <div style={{ backgroundColor:C.bg, borderRadius:'6px', border:`1px solid ${lockdownActive ? `${C.red}55` : C.border}`, padding:'18px 20px', display:'flex', flexDirection:'column', gap:'14px', transition:'border-color .4s' }}>

      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'10px' }}>
        <div>
          <div style={{ fontSize:'10px', color:C.red, letterSpacing:'.8px', marginBottom:'6px' }}>ID: 006 // EMERGENCY PROTOCOL</div>
          <h2 style={{ fontSize:'18px', fontWeight:'800', color:C.red, margin:0, display:'flex', alignItems:'center', gap:'8px', textShadow:`0 0 12px rgba(239,68,68,.4)` }}>
            <AlertTriangle size={18} color={C.red}/> Emergency Recovery & Anti-Phishing Protocol
          </h2>
          <div style={{ fontSize:'10px', color:C.muted, marginTop:'4px' }}>
            Step-by-step guided recovery · SIM hijack mitigation · Token rotation · Channel isolation
          </div>
        </div>
        {lockdownActive && (
          <div style={{ display:'flex', alignItems:'center', gap:'6px', padding:'6px 12px', backgroundColor:`${C.red}15`, border:`1px solid ${C.red}55`, borderRadius:'4px' }}>
            <div style={{ width:'8px', height:'8px', borderRadius:'50%', backgroundColor:C.red, animation:'pulse 1s infinite' }}/>
            <span style={{ fontSize:'11px', color:C.red, fontWeight:'900', letterSpacing:'1px' }}>{lockdownRunning ? 'LOCKDOWN ACTIVE' : 'LOCKDOWN COMPLETE'}</span>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      {doneCount > 0 && (
        <div>
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:'10px', color:C.muted, marginBottom:'5px' }}>
            <span>Recovery Progress</span>
            <span style={{ color: progressPct === 100 ? C.green : C.cyan, fontWeight:'700' }}>{doneCount}/{RECOVERY_STEPS.length} steps complete</span>
          </div>
          <div style={{ height:'6px', backgroundColor:'#0c1824', borderRadius:'3px' }}>
            <div style={{ width:`${progressPct}%`, height:'100%', backgroundColor: progressPct === 100 ? C.green : C.cyan, borderRadius:'3px', transition:'width .6s ease', boxShadow: progressPct===100 ? `0 0 10px ${C.green}` : `0 0 8px ${C.cyan}` }}/>
          </div>
        </div>
      )}

      {/* One-Click Emergency Button */}
      {!lockdownComplete && (
        <button onClick={initiateLockdown} disabled={lockdownRunning}
          style={{
            width:'100%', padding:'16px',
            backgroundColor: lockdownRunning ? '#1a0808' : C.red,
            color: lockdownRunning ? C.red : '#ffffff',
            border: lockdownRunning ? `1px solid ${C.red}` : 'none',
            borderRadius:'4px', fontSize:'15px', fontWeight:'900',
            letterSpacing:'2px', textTransform:'uppercase', cursor: lockdownRunning ? 'not-allowed' : 'pointer',
            boxShadow: lockdownRunning ? 'none' : `0 0 28px rgba(239,68,68,.5)`,
            display:'flex', alignItems:'center', justifyContent:'center', gap:'10px',
            clipPath:'polygon(0 0, 96% 0, 100% 20%, 100% 100%, 0 100%)',
            transition:'all .4s',
          }}>
          {lockdownRunning
            ? <><RefreshCw size={18} style={{ animation:'spin 1s linear infinite' }}/> EXECUTING LOCKDOWN & RECOVERY...</>
            : <><Lock size={18}/> INITIATE LOCKDOWN & RECOVERY PROCEDURE</>
          }
        </button>
      )}

      {/* Lockdown Complete Banner */}
      {lockdownComplete && (
        <div style={{ padding:'14px', backgroundColor:`${C.green}10`, border:`1px solid ${C.green}55`, borderRadius:'6px', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'8px' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
            <CheckCircle size={22} color={C.green}/>
            <div>
              <div style={{ color:C.green, fontWeight:'900', fontSize:'14px' }}>✓ RECOVERY PROCEDURE COMPLETE</div>
              <div style={{ color:C.muted, fontSize:'10px', marginTop:'2px' }}>All 4 recovery steps executed successfully. Identity secured.</div>
            </div>
          </div>
          <button onClick={resetAll}
            style={{ padding:'7px 14px', backgroundColor:'#0e1620', border:`1px solid #1a2936`, borderRadius:'4px', color:'#94a3b8', fontSize:'11px', cursor:'pointer' }}>
            Reset Protocol
          </button>
        </div>
      )}

      {/* Step Workflow */}
      <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
        <div style={{ fontSize:'10px', color:C.muted, fontWeight:'700', letterSpacing:'.5px' }}>// RECOVERY WORKFLOW — {doneCount}/{RECOVERY_STEPS.length} STEPS COMPLETED</div>
        {RECOVERY_STEPS.map((step, idx) => {
          const state = stepStates[step.id];
          const isRunning = state === STEP_STATE.RUNNING;
          const isDone = state === STEP_STATE.DONE;
          const isFailed = state === STEP_STATE.FAILED;
          const stepColor = isDone ? C.green : isFailed ? C.red : isRunning ? C.cyan : C.muted;
          const riskColor = RISK_COLORS[step.risk] || C.muted;
          return (
            <div key={step.id} style={{ backgroundColor:C.card, border:`1px solid ${isDone ? `${C.green}44` : isFailed ? `${C.red}44` : isRunning ? `${C.cyan}44` : '#0c1824'}`, borderLeft:`3px solid ${stepColor}`, borderRadius:'4px', padding:'12px 14px', display:'flex', flexDirection:'column', gap:'10px', transition:'border-color .3s' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'8px', flexWrap:'wrap' }}>
                <div style={{ display:'flex', alignItems:'flex-start', gap:'10px' }}>
                  {/* Step Number + Icon */}
                  <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'4px', flexShrink:0 }}>
                    <div style={{ width:'30px', height:'30px', borderRadius:'50%', border:`2px solid ${stepColor}`, display:'flex', alignItems:'center', justifyContent:'center', backgroundColor:`${stepColor}12` }}>
                      {isDone ? <CheckCircle size={14} color={C.green}/> : isFailed ? <AlertTriangle size={14} color={C.red}/> : isRunning ? <RefreshCw size={14} color={C.cyan} style={{ animation:'spin 1s linear infinite' }}/> : <span style={{ fontSize:'11px', fontWeight:'900', color:stepColor }}>{step.step}</span>}
                    </div>
                    {idx < RECOVERY_STEPS.length - 1 && (
                      <div style={{ width:'2px', height:'16px', backgroundColor: isDone ? C.green : '#1a2936', transition:'background-color .4s' }}/>
                    )}
                  </div>
                  {/* Content */}
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'4px', flexWrap:'wrap' }}>
                      <step.Icon size={13} color={stepColor}/>
                      <span style={{ fontSize:'13px', fontWeight:'700', color: isDone ? C.green : '#ffffff' }}>{step.title}</span>
                      <span style={{ fontSize:'9px', fontWeight:'700', color:riskColor, border:`1px solid ${riskColor}`, padding:'1px 5px', borderRadius:'3px' }}>{step.risk}</span>
                    </div>
                    <p style={{ margin:0, fontSize:'11px', color:C.muted, lineHeight:'1.6' }}>{step.desc}</p>
                    <div style={{ display:'flex', alignItems:'center', gap:'4px', marginTop:'5px', fontSize:'10px', color:C.muted }}>
                      <Clock size={10}/> Est. {step.duration}
                    </div>
                  </div>
                </div>
                {/* Action */}
                {!lockdownActive && (
                  <button onClick={() => runStep(step.id)} disabled={isRunning || !!currentStep}
                    style={{ flexShrink:0, padding:'7px 12px', backgroundColor: isDone ? `${C.green}15` : '#0e1620', border:`1px solid ${isDone ? C.green : isRunning ? C.cyan : '#1a2936'}`, borderRadius:'4px', color: isDone ? C.green : isRunning ? C.cyan : '#94a3b8', fontSize:'10px', fontWeight:'700', cursor: isRunning || currentStep ? 'not-allowed' : 'pointer', display:'flex', alignItems:'center', gap:'5px', transition:'all .2s' }}>
                    {isDone ? <><CheckCircle size={11}/> Done</> : isRunning ? <><RefreshCw size={11} style={{ animation:'spin 1s linear infinite' }}/> Running...</> : <><ChevronRight size={11}/> {step.action}</>}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer note */}
      <div style={{ fontSize:'10px', color:C.muted, display:'flex', alignItems:'center', gap:'6px', borderTop:'1px solid #0f1c29', paddingTop:'10px' }}>
        <Radio size={10} color={C.cyan}/> All recovery actions are logged in immutable audit trail. No PII transmitted beyond carrier verification handshake.
      </div>

      <style>{`
        @keyframes spin  { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.25} }
      `}</style>
    </div>
  );
}

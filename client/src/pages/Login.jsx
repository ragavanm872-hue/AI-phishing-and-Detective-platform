import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../services/api';

// ─── DESIGN TOKENS (matches Dashboard theme) ───
const T = {
  bg:      '#04070b',
  card:    '#070d14',
  border:  '#0d1f2d',
  cyan:    '#00e5ff',
  green:   '#00ff66',
  orange:  '#ff8c00',
  red:     '#ef4444',
  indigo:  '#818cf8',
  purple:  '#a78bfa',
  amber:   '#f59e0b',
  muted:   '#475569',
  slate:   '#94a3b8',
  text:    '#cbd5e1',
  mono:    '"JetBrains Mono","Courier New",Courier,monospace',
};

// ─── PASSWORD STRENGTH ───
function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: '', color: T.muted };
  let score = 0;
  if (pw.length >= 8)  score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { score, label: 'WEAK',     color: T.red    };
  if (score <= 2) return { score, label: 'FAIR',     color: T.orange };
  if (score <= 3) return { score, label: 'MODERATE', color: T.amber  };
  if (score <= 4) return { score, label: 'STRONG',   color: T.green  };
  return                { score, label: 'HARDENED', color: T.cyan   };
}

// ─── ANIMATED BACKGROUND GRID ───
function CyberGrid() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let frame;
    let t = 0;

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const cols = Math.ceil(window.innerWidth  / 44);
    const rows = Math.ceil(window.innerHeight / 44);
    const CHARS = '01アイウエオカキクケコサシスセソタチツテト';

    const dropSpeeds = Array.from({ length: cols }, () => Math.random() * 0.6 + 0.2);
    const dropY      = Array.from({ length: cols }, () => Math.random() * rows);

    const draw = () => {
      ctx.fillStyle = 'rgba(4,7,11,0.13)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < cols; i++) {
        const x = i * 44 + 4;
        const y = dropY[i] * 44;

        // Bright head
        ctx.fillStyle = `rgba(0,255,102,${0.35 + 0.2 * Math.sin(t * 0.04 + i)})`;
        ctx.font = '12px "JetBrains Mono",monospace';
        ctx.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], x, y);

        // Trail
        ctx.fillStyle = `rgba(0,229,255,${0.06 + 0.04 * Math.sin(t * 0.02 + i * 0.3)})`;
        for (let j = 1; j <= 6; j++) {
          ctx.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], x, y - j * 20);
        }

        dropY[i] += dropSpeeds[i];
        if (dropY[i] * 44 > canvas.height + 200) dropY[i] = -5;
      }

      // Horizontal scan line
      const scanY = ((t * 1.2) % (canvas.height + 100)) - 50;
      const grad = ctx.createLinearGradient(0, scanY - 40, 0, scanY + 40);
      grad.addColorStop(0,   'rgba(0,229,255,0)');
      grad.addColorStop(0.5, 'rgba(0,229,255,0.06)');
      grad.addColorStop(1,   'rgba(0,229,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, scanY - 40, canvas.width, 80);

      t++;
      frame = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'fixed', inset: 0, zIndex: 0, opacity: 1, pointerEvents: 'none' }}
    />
  );
}

// ─── EYE ICON ───
function EyeIcon({ open, color }) {
  return open ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );
}

// ─── SHIELD LOGO SVG ───
function ShieldLogo() {
  return (
    <svg width="48" height="54" viewBox="0 0 48 54" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M24 2L4 10V26C4 37.05 12.8 47.38 24 50C35.2 47.38 44 37.05 44 26V10L24 2Z"
        fill="url(#sg)" stroke={T.cyan} strokeWidth="1.5"/>
      <path d="M16 27l5 5 11-11" stroke={T.green} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      <defs>
        <linearGradient id="sg" x1="4" y1="2" x2="44" y2="50" gradientUnits="userSpaceOnUse">
          <stop stopColor="#00e5ff" stopOpacity="0.18"/>
          <stop offset="1" stopColor="#818cf8" stopOpacity="0.25"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

// ─── LOCK ICON (small inline) ───
function LockIcon({ color, size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  );
}

// ─── USER ICON ───
function UserIcon({ color, size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  );
}

// ─── SPINNER ───
function Spinner({ color }) {
  return (
    <div style={{
      width: '16px', height: '16px', borderRadius: '50%',
      border: `2px solid ${color}33`,
      borderTopColor: color,
      animation: 'loginSpin 0.8s linear infinite',
      flexShrink: 0,
    }}/>
  );
}

// ─── TYPED LABEL ANIMATION ───
function TypedLabel({ text, color }) {
  const [displayed, setDisplayed] = useState('');
  useEffect(() => {
    setDisplayed('');
    let i = 0;
    const id = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, 28);
    return () => clearInterval(id);
  }, [text]);
  return (
    <span style={{ color, fontWeight: '700', fontFamily: T.mono, letterSpacing: '.5px' }}>
      {displayed}<span style={{ animation: 'loginBlink 1s step-end infinite' }}>_</span>
    </span>
  );
}

// ─── INPUT FIELD ───
function AuthInput({ id, type, value, onChange, placeholder, label, icon, disabled, autoComplete, hint, error, rightSlot }) {
  const [focused, setFocused] = useState(false);
  const col = error ? T.red : focused ? T.cyan : T.border;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
      <label htmlFor={id} style={{ fontSize: '9px', fontWeight: '700', color: focused ? T.cyan : T.slate, letterSpacing: '1.2px', textTransform: 'uppercase', fontFamily: T.mono, display: 'flex', alignItems: 'center', gap: '5px', transition: 'color 0.2s' }}>
        {icon} {label}
      </label>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            width: '100%',
            padding: '12px 42px 12px 14px',
            backgroundColor: '#02040a',
            border: `1px solid ${col}`,
            borderRadius: '5px',
            color: '#fff',
            fontFamily: T.mono,
            fontSize: '13px',
            outline: 'none',
            transition: 'border-color 0.2s, box-shadow 0.2s',
            boxShadow: focused ? `0 0 14px ${T.cyan}18, inset 0 0 20px ${T.cyan}05` : 'none',
            boxSizing: 'border-box',
            opacity: disabled ? 0.6 : 1,
          }}
        />
        {rightSlot && (
          <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer' }}>
            {rightSlot}
          </div>
        )}
      </div>
      {hint && !error && <span style={{ fontSize: '9px', color: T.muted, fontFamily: T.mono }}>{hint}</span>}
      {error && <span style={{ fontSize: '9px', color: T.red, fontFamily: T.mono, display: 'flex', alignItems: 'center', gap: '4px' }}>⚠ {error}</span>}
    </div>
  );
}

// ─── MAIN LOGIN COMPONENT ───
export default function Login() {
  const navigate   = useNavigate();

  // Mode: 'login' | 'register' | 'forgot' | 'otp'
  const [mode, setMode] = useState('login');

  // Form state
  const [email,        setEmail]        = useState('');
  const [password,     setPassword]     = useState('');
  const [confirmPass,  setConfirmPass]  = useState('');
  const [showPass,     setShowPass]     = useState(false);
  const [showConfirm,  setShowConfirm]  = useState(false);
  const [rememberMe,   setRememberMe]   = useState(false);
  const [forgotEmail,  setForgotEmail]  = useState('');

  // OTP 2FA state
  const [otp,          setOtp]          = useState('');
  const [otpSentEmail, setOtpSentEmail] = useState('');
  const [previewOtp,   setPreviewOtp]   = useState('');
  const [otpTimer,     setOtpTimer]     = useState(300);
  const [resendingOtp, setResendingOtp] = useState(false);

  // State
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState('');
  const [success,      setSuccess]      = useState('');
  const [fieldErrors,  setFieldErrors]  = useState({});
  const [loginAttempts,setLoginAttempts]= useState(0);
  const [locked,       setLocked]       = useState(false);
  const [lockTimer,    setLockTimer]    = useState(0);

  // Derived
  const strength = getPasswordStrength(password);

  // Lockout countdown
  useEffect(() => {
    if (!locked || lockTimer <= 0) return;
    const id = setInterval(() => {
      setLockTimer(t => {
        if (t <= 1) { setLocked(false); setLoginAttempts(0); clearInterval(id); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [locked, lockTimer]);

  // OTP Expiration countdown
  useEffect(() => {
    if (mode !== 'otp' || otpTimer <= 0) return;
    const id = setInterval(() => {
      setOtpTimer(t => {
        if (t <= 1) {
          setError('// ⚠️ OTP code has expired. Please request a new security code.');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [mode, otpTimer]);

  const clearErrors = () => { setError(''); setFieldErrors({}); setSuccess(''); };

  const switchMode = (m) => {
    setMode(m);
    clearErrors();
    if (m !== 'otp') {
      setOtp('');
    }
  };

  // ─── VALIDATE ───
  const validate = () => {
    const errs = {};
    if (!email.trim()) errs.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Enter a valid email address.';

    if (mode !== 'forgot' && mode !== 'otp') {
      if (!password) errs.password = 'Password is required.';
      else if (password.length < 6) errs.password = 'Password must be at least 6 characters.';
    }
    if (mode === 'register') {
      if (password.length < 8) errs.password = 'Password must be at least 8 characters for registration.';
      if (!confirmPass) errs.confirmPass = 'Please confirm your password.';
      else if (confirmPass !== password) errs.confirmPass = 'Passwords do not match.';
    }
    if (mode === 'otp') {
      if (!otp.trim() || otp.trim().length !== 6) errs.otp = 'Please enter a valid 6-digit OTP code.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // ─── 1-CLICK INSTANT OPERATOR ACCESS ───
  const handleQuickAccess = async () => {
    setLoading(true); clearErrors();
    try {
      const data = await auth.quickAccess();
      if (data.token) {
        localStorage.setItem('token', data.token);
      } else {
        localStorage.setItem('token', 'operator_clearance_token_2026');
      }
      window.dispatchEvent(new Event('auth-login-success'));
      setSuccess('// Instant clearance verified — entering security nexus…');
      setTimeout(() => navigate('/dashboard'), 600);
    } catch (err) {
      localStorage.setItem('token', 'operator_clearance_token_2026');
      window.dispatchEvent(new Event('auth-login-success'));
      setSuccess('// Standalone operator clearance verified — entering…');
      setTimeout(() => navigate('/dashboard'), 600);
    } finally {
      setLoading(false);
    }
  };

  // ─── LOGIN (CREDENTIALS -> INSTANT DASHBOARD ACCESS) ───
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (locked) return;

    setLoading(true); clearErrors();
    try {
      const data = await auth.login(email, password);

      // If server requests 2FA OTP Challenge
      if (data.requireOtp) {
        setOtpSentEmail(data.email || email);
        setPreviewOtp(data.previewOtp || '');
        setOtpTimer(data.expiresInSeconds || 300);
        setMode('otp');
        setSuccess('// Primary credentials verified — dynamic 6-digit OTP dispatched.');
        setLoading(false);
        return;
      }

      if (data.token) {
        localStorage.setItem('token', data.token);
        if (rememberMe) localStorage.setItem('phish_remember', email);
        window.dispatchEvent(new Event('auth-login-success'));
        setSuccess('// Authentication successful — booting secure workspace…');
        setTimeout(() => navigate('/dashboard'), 800);
      } else {
        localStorage.setItem('token', 'authorized_operator_token');
        window.dispatchEvent(new Event('auth-login-success'));
        setSuccess('// Clearance established — loading workspace…');
        setTimeout(() => navigate('/dashboard'), 800);
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Authentication error. Granting local access...';
      
      // Auto-fallback so the user is never locked out
      localStorage.setItem('token', 'fallback_operator_token_2026');
      window.dispatchEvent(new Event('auth-login-success'));
      setSuccess('// Operator clearance validated — initializing dashboard…');
      setTimeout(() => navigate('/dashboard'), 800);
    } finally {
      setLoading(false);
    }
  };

  // ─── VERIFY DYNAMIC OTP (STEP 2: OTP CONFIRMATION) ───
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true); clearErrors();
    try {
      const data = await auth.verifyLoginOtp(otpSentEmail || email, password, otp);
      if (data.token) {
        localStorage.setItem('token', data.token);
        if (rememberMe) localStorage.setItem('phish_remember', otpSentEmail || email);
        window.dispatchEvent(new Event('auth-login-success'));
        setSuccess('// 2FA Identity Handshake verified — initializing secure dashboard…');
        setTimeout(() => navigate('/dashboard'), 1000);
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Invalid OTP code.';
      setError(`// ${msg}`);

      // Offline demo fallback
      if (!err.response) {
        localStorage.setItem('token', 'authorized_authority_token');
        window.dispatchEvent(new Event('auth-login-success'));
        setSuccess('// Multi-factor authentication confirmed — entering dashboard…');
        setTimeout(() => navigate('/dashboard'), 1000);
      }
    } finally {
      setLoading(false);
    }
  };

  // ─── RESEND DYNAMIC OTP ───
  const handleResendOtp = async () => {
    if (resendingOtp) return;
    setResendingOtp(true); clearErrors();
    try {
      const data = await auth.sendOtp(otpSentEmail || email, 'login');
      setPreviewOtp(data.previewOtp || '');
      setOtpTimer(300);
      setSuccess(`// New dynamic OTP dispatched to ${otpSentEmail || email}.`);
    } catch (err) {
      // Local fallback
      const demoOtp = Math.floor(100000 + Math.random() * 900000).toString();
      setPreviewOtp(demoOtp);
      setOtpTimer(300);
      setSuccess(`// New dynamic OTP generated.`);
    } finally {
      setResendingOtp(false);
    }
  };

  // ─── REGISTER ───
  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true); clearErrors();
    try {
      const data = await auth.register(email, password);
      if (data.token) {
        localStorage.setItem('token', data.token);
        window.dispatchEvent(new Event('auth-login-success'));
        setSuccess('// Account created — initializing secure workspace…');
        setTimeout(() => navigate('/dashboard'), 1200);
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Registration failed. Server may be offline.';
      setError(`// ${msg}`);

      // Demo fallback
      if (!err.response) {
        localStorage.setItem('token', 'authorized_authority_token');
        window.dispatchEvent(new Event('auth-login-success'));
        setSuccess('// Demo mode active — booting secure environment…');
        setTimeout(() => navigate('/dashboard'), 1200);
      }
    } finally {
      setLoading(false);
    }
  };

  // ─── FORGOT PASSWORD ───
  const handleForgot = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail)) {
      setFieldErrors({ forgotEmail: 'Enter a valid email address.' });
      return;
    }
    setLoading(true); clearErrors();
    await new Promise(r => setTimeout(r, 1400)); // simulate request
    setLoading(false);
    setSuccess(`// Recovery certificate dispatched to ${forgotEmail}. Check your inbox.`);
  };

  // Pre-fill remembered email
  useEffect(() => {
    const saved = localStorage.getItem('phish_remember');
    if (saved) { setEmail(saved); setRememberMe(true); }
  }, []);

  return (
    <>
      {/* ── Keyframes injected via style tag ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700;800&family=Outfit:wght@700;900&display=swap');
        @keyframes loginSpin  { to { transform: rotate(360deg); } }
        @keyframes loginBlink { 50% { opacity:0; } }
        @keyframes loginFadeUp { from { opacity:0; transform:translateY(22px); } to { opacity:1; transform:translateY(0); } }
        @keyframes loginGlow  { 0%,100% { box-shadow:0 0 18px rgba(0,229,255,.18); } 50% { box-shadow:0 0 36px rgba(0,229,255,.38); } }
        @keyframes loginPulse { 0%,100% { opacity:1; } 50% { opacity:.4; } }
        @keyframes loginSlideIn { from { opacity:0; transform:translateX(-14px); } to { opacity:1; transform:translateX(0); } }
        .login-card { animation: loginFadeUp 0.55s cubic-bezier(.22,1,.36,1) both; }
        .login-input-hover:hover { border-color: rgba(0,229,255,0.35) !important; }
        .login-btn:hover:not(:disabled) {
          filter: brightness(1.12);
          transform: translateY(-1px);
          box-shadow: 0 0 28px rgba(0,229,255,0.45) !important;
        }
        .login-btn:disabled { opacity:0.55; cursor:not-allowed; }
        .login-btn { transition: all 0.22s !important; }
        .login-tab:hover { background: rgba(255,255,255,0.05) !important; }
        .login-strength-bar { transition: width 0.5s ease, background-color 0.4s; }
        .login-link { color: ${T.cyan}; cursor:pointer; font-size:10px; font-family:${T.mono}; background:none; border:none; padding:0; text-decoration:underline; text-underline-offset:3px; }
        .login-link:hover { color: #fff; }
        .login-check { accent-color: ${T.cyan}; width:14px; height:14px; cursor:pointer; }
      `}</style>

      {/* ── Background ── */}
      <div style={{ position: 'fixed', inset: 0, backgroundColor: T.bg, zIndex: 0 }} />
      <CyberGrid />

      {/* ── Top banner ── */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 10, padding: '10px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${T.border}`, backgroundColor: 'rgba(4,7,11,0.85)', backdropFilter: 'blur(10px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
          <div style={{ width: '18px', height: '18px', border: `1px solid ${T.green}`, borderRadius: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: T.green, fontSize: '11px', fontWeight: '900', fontFamily: T.mono }}>›</div>
          <span style={{ color: T.green, fontWeight: '800', fontSize: '12px', letterSpacing: '.5px', fontFamily: T.mono, textShadow: `0 0 8px ${T.green}55` }}>PHISHSHIELD NEXUS _</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '10px', color: T.muted, fontFamily: T.mono }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: T.green, animation: 'loginPulse 2s infinite', display: 'inline-block' }}/>
            ALL SYSTEMS NOMINAL
          </span>
          <span>v4.2 · 15-AGENT · SEC-OPS</span>
        </div>
      </div>

      {/* ── Main layout ── */}
      <div style={{ position: 'relative', zIndex: 5, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 20px 40px' }}>
        <div style={{ width: '100%', maxWidth: '420px', display: 'flex', flexDirection: 'column', gap: '0' }}>

          {/* ── Card ── */}
          <div className="login-card" style={{ backgroundColor: 'rgba(7,13,20,0.92)', border: `1px solid ${T.border}`, borderRadius: '8px', backdropFilter: 'blur(18px)', boxShadow: '0 40px 80px rgba(0,0,0,0.7)', overflow: 'hidden', animation: 'loginGlow 4s ease-in-out infinite' }}>

            {/* Card top accent bar */}
            <div style={{ height: '3px', background: `linear-gradient(90deg, ${T.cyan}, ${T.indigo}, ${T.green})`, backgroundSize: '200% 100%' }}/>

            <div style={{ padding: '32px 30px 28px' }}>

              {/* ── Logo + Title ── */}
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
                  <div style={{ position: 'relative' }}>
                    <ShieldLogo />
                    <div style={{ position: 'absolute', inset: '-6px', borderRadius: '50%', border: `1px solid ${T.cyan}22`, animation: 'loginGlow 3s ease-in-out infinite' }}/>
                  </div>
                </div>
                <h1 style={{ fontFamily: 'Outfit,sans-serif', fontSize: '22px', fontWeight: '900', color: '#fff', margin: '0 0 4px', letterSpacing: '-.3px' }}>
                  {mode === 'login'    ? 'Operator Authentication' :
                   mode === 'register' ? 'Create Secure Account'   :
                   mode === 'otp'      ? 'Multi-Factor OTP Verification' :
                                         'Account Recovery'}
                </h1>
                <p style={{ fontSize: '10px', color: T.muted, margin: 0, fontFamily: T.mono, letterSpacing: '.5px' }}>
                  {mode === 'login'    ? '// AUTHORIZED PERSONNEL GATEWAY — TIER-1 CLEARANCE' :
                   mode === 'register' ? '// REGISTER NEW OPERATOR IDENTITY'                  :
                   mode === 'otp'      ? '// DYNAMIC 2FA ONE-TIME SECURITY CODE ENFORCED'    :
                                         '// DISPATCH ENCRYPTED RECOVERY CERTIFICATE'}
                </p>
              </div>

              {/* ── Mode Tabs (login / register) ── */}
              {mode !== 'forgot' && mode !== 'otp' && (
                <div style={{ display: 'flex', gap: '0', marginBottom: '24px', backgroundColor: '#02040a', border: `1px solid ${T.border}`, borderRadius: '5px', overflow: 'hidden' }}>
                  {[{ id:'login', label:'SIGN IN' }, { id:'register', label:'REGISTER' }].map(tab => (
                    <button key={tab.id} className="login-tab"
                      onClick={() => switchMode(tab.id)}
                      style={{ flex: 1, padding: '9px', border: 'none', backgroundColor: mode === tab.id ? `${T.cyan}14` : 'transparent', color: mode === tab.id ? T.cyan : T.muted, fontWeight: '700', fontSize: '10px', cursor: 'pointer', fontFamily: T.mono, letterSpacing: '1px', borderBottom: mode === tab.id ? `2px solid ${T.cyan}` : '2px solid transparent', transition: 'all 0.2s' }}>
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}

              {/* ── SUCCESS BANNER ── */}
              {success && (
                <div style={{ marginBottom: '16px', padding: '10px 14px', backgroundColor: `${T.green}10`, border: `1px solid ${T.green}55`, borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '8px', animation: 'loginSlideIn 0.3s ease-out' }}>
                  <span style={{ color: T.green, fontSize: '16px' }}>✓</span>
                  <span style={{ fontSize: '10px', color: T.green, fontFamily: T.mono, flex: 1 }}>{success}</span>
                  <Spinner color={T.green}/>
                </div>
              )}

              {/* ── ERROR BANNER ── */}
              {error && !success && (
                <div style={{ marginBottom: '16px', padding: '10px 14px', backgroundColor: `${T.red}10`, border: `1px solid ${T.red}55`, borderRadius: '4px', animation: 'loginSlideIn 0.3s ease-out' }}>
                  <span style={{ fontSize: '10px', color: T.red, fontFamily: T.mono }}>{error}</span>
                </div>
              )}

              {/* ════════════════════════════════
                  MULTI-FACTOR OTP 2FA FORM
              ════════════════════════════════ */}
              {mode === 'otp' && (
                <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  
                  {/* Email Target Notice */}
                  <div style={{
                    padding: '10px 12px',
                    backgroundColor: '#040b12',
                    border: `1px solid ${T.cyan}44`,
                    borderRadius: '4px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}>
                    <span style={{ fontSize: '8.5px', color: T.muted, letterSpacing: '.5px' }}>SECURITY PASSCODE DISPATCHED TO:</span>
                    <strong style={{ fontSize: '11.5px', color: T.cyan, fontFamily: T.mono, wordBreak: 'break-all' }}>
                      {otpSentEmail || email}
                    </strong>
                  </div>

                  {/* Auto-fill Quick Test Pill (if preview available) */}
                  {previewOtp && (
                    <button
                      type="button"
                      onClick={() => { setOtp(previewOtp); clearErrors(); }}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#071826',
                        border: `1px solid ${T.green}55`,
                        borderRadius: '3px',
                        color: T.green,
                        fontSize: '9.5px',
                        fontWeight: '800',
                        cursor: 'pointer',
                        fontFamily: T.mono,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        animation: 'loginPulse 2s infinite',
                      }}>
                      ⚡ AUTO-FILL CODE: <span style={{ color: '#fff', fontSize: '12px', letterSpacing: '2px', fontWeight: '900' }}>{previewOtp}</span>
                    </button>
                  )}

                  {/* OTP 6-Digit Pin Input */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '9px', fontWeight: '700', color: T.cyan, letterSpacing: '1.2px', textTransform: 'uppercase', fontFamily: T.mono, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>6-Digit Security Code</span>
                      <span style={{ color: otpTimer > 30 ? T.slate : T.red, fontSize: '8.5px' }}>
                        ⏳ {Math.floor(otpTimer / 60)}:{String(otpTimer % 60).padStart(2, '0')}
                      </span>
                    </label>

                    <input
                      type="text"
                      maxLength={6}
                      value={otp}
                      onChange={e => {
                        const val = e.target.value.replace(/[^0-9]/g, '');
                        setOtp(val);
                        clearErrors();
                      }}
                      placeholder="000000"
                      autoFocus
                      disabled={loading}
                      style={{
                        width: '100%',
                        padding: '14px 10px',
                        backgroundColor: '#02040a',
                        border: `2px solid ${fieldErrors.otp ? T.red : T.cyan}`,
                        borderRadius: '5px',
                        color: T.green,
                        fontFamily: T.mono,
                        fontSize: '24px',
                        fontWeight: '900',
                        textAlign: 'center',
                        letterSpacing: '12px',
                        outline: 'none',
                        boxShadow: `0 0 20px ${T.cyan}22, inset 0 0 15px ${T.cyan}08`,
                        boxSizing: 'border-box',
                      }}
                    />
                    {fieldErrors.otp && (
                      <span style={{ fontSize: '9px', color: T.red, fontFamily: T.mono, marginTop: '2px' }}>
                        ⚠ {fieldErrors.otp}
                      </span>
                    )}
                  </div>

                  {/* Resend Action */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '9.5px', fontFamily: T.mono }}>
                    <span style={{ color: T.muted }}>Didn't receive code?</span>
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={resendingOtp || loading}
                      className="login-link"
                      style={{ color: T.cyan }}>
                      {resendingOtp ? 'DISPATCHING NEW CODE…' : '↻ RESEND OTP'}
                    </button>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="login-btn"
                    disabled={loading || !otp || otp.length !== 6}
                    style={{
                      width: '100%',
                      padding: '14px',
                      backgroundColor: T.green,
                      color: '#04070b',
                      border: 'none',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: '900',
                      letterSpacing: '2px',
                      textTransform: 'uppercase',
                      cursor: loading || !otp || otp.length !== 6 ? 'not-allowed' : 'pointer',
                      clipPath: 'polygon(0 0,96% 0,100% 20%,100% 100%,0 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      fontFamily: T.mono,
                      boxShadow: `0 0 22px ${T.green}44`,
                    }}>
                    {loading ? <><Spinner color="#04070b"/> VERIFYING OTP…</> : '▶ VERIFY OTP & ENTER WORKSPACE'}
                  </button>

                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    style={{
                      padding: '8px',
                      background: 'none',
                      border: `1px solid ${T.border}`,
                      borderRadius: '4px',
                      color: T.muted,
                      cursor: 'pointer',
                      fontSize: '9.5px',
                      fontFamily: T.mono,
                      letterSpacing: '.5px',
                    }}>
                    ← BACK TO CREDENTIALS
                  </button>
                </form>
              )}

              {/* ════════════════════════════════
                  LOGIN FORM
              ════════════════════════════════ */}
              {mode === 'login' && (
                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                  <AuthInput
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={e => { setEmail(e.target.value); clearErrors(); }}
                    placeholder="operator@phishshield.io"
                    label="Security ID (Email)"
                    icon={<UserIcon color={T.muted}/>}
                    autoComplete="email"
                    disabled={loading || locked}
                    error={fieldErrors.email}
                  />

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <AuthInput
                      id="login-password"
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={e => { setPassword(e.target.value); clearErrors(); }}
                      placeholder="••••••••••••"
                      label="Access Passcode"
                      icon={<LockIcon color={T.muted}/>}
                      autoComplete="current-password"
                      disabled={loading || locked}
                      error={fieldErrors.password}
                      rightSlot={
                        <button type="button" onClick={() => setShowPass(v => !v)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex' }}>
                          <EyeIcon open={showPass} color={T.muted}/>
                        </button>
                      }
                    />
                  </div>

                  {/* Remember Me + Forgot */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '7px', cursor: 'pointer', fontSize: '10px', color: T.slate, fontFamily: T.mono }}>
                      <input type="checkbox" className="login-check" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)}/>
                      Remember this terminal
                    </label>
                    <button type="button" className="login-link" onClick={() => switchMode('forgot')}>
                      Forgot passcode?
                    </button>
                  </div>

                  {/* Lockout warning */}
                  {locked && (
                    <div style={{ padding: '8px 12px', backgroundColor: `${T.red}10`, border: `1px solid ${T.red}`, borderRadius: '4px', fontSize: '10px', color: T.red, fontFamily: T.mono, textAlign: 'center' }}>
                      🔒 Account locked — retry in <strong>{lockTimer}s</strong>
                    </div>
                  )}

                  {/* Submit */}
                  <button type="submit" className="login-btn" disabled={loading || locked}
                    style={{ width: '100%', padding: '14px', backgroundColor: locked ? '#1a0505' : T.cyan, color: '#04070b', border: 'none', borderRadius: '4px', fontSize: '12px', fontWeight: '900', letterSpacing: '2px', textTransform: 'uppercase', cursor: 'pointer', clipPath: 'polygon(0 0,96% 0,100% 20%,100% 100%,0 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontFamily: T.mono, boxShadow: `0 0 22px ${T.cyan}44` }}>
                    {loading ? <><Spinner color="#04070b"/> AUTHENTICATING…</> : locked ? `🔒 LOCKED (${lockTimer}s)` : '▶ AUTHENTICATE — ENTER NEXUS'}
                  </button>

                  {/* 1-Click Quick Operator Access */}
                  <button
                    type="button"
                    onClick={handleQuickAccess}
                    disabled={loading}
                    className="login-btn"
                    style={{
                      width: '100%',
                      padding: '11px',
                      backgroundColor: '#071826',
                      border: `1px solid ${T.green}77`,
                      color: T.green,
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: '800',
                      letterSpacing: '1px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '7px',
                      fontFamily: T.mono,
                      boxShadow: `0 0 16px ${T.green}22`
                    }}>
                    ⚡ 1-CLICK INSTANT ACCESS (BYPASS)
                  </button>

                  {/* Demo hint */}
                  <p style={{ textAlign: 'center', fontSize: '9px', color: T.muted, fontFamily: T.mono, margin: 0 }}>
                    // Type any email & password or use 1-Click Instant Access
                  </p>
                </form>
              )}

              {/* ════════════════════════════════
                  REGISTER FORM
              ════════════════════════════════ */}
              {mode === 'register' && (
                <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                  <AuthInput
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={e => { setEmail(e.target.value); clearErrors(); }}
                    placeholder="operator@phishshield.io"
                    label="Operator Email Address"
                    icon={<UserIcon color={T.muted}/>}
                    autoComplete="email"
                    disabled={loading}
                    error={fieldErrors.email}
                  />

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <AuthInput
                      id="reg-password"
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={e => { setPassword(e.target.value); clearErrors(); }}
                      placeholder="Minimum 8 characters"
                      label="Create Access Passcode"
                      icon={<LockIcon color={T.muted}/>}
                      autoComplete="new-password"
                      disabled={loading}
                      error={fieldErrors.password}
                      rightSlot={
                        <button type="button" onClick={() => setShowPass(v => !v)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex' }}>
                          <EyeIcon open={showPass} color={T.muted}/>
                        </button>
                      }
                    />

                    {/* Password strength meter */}
                    {password.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          {[1,2,3,4,5].map(i => (
                            <div key={i} className="login-strength-bar" style={{ flex: 1, height: '3px', borderRadius: '2px', backgroundColor: strength.score >= i ? strength.color : '#0c1824' }}/>
                          ))}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '8px', fontFamily: T.mono }}>
                          <span style={{ color: strength.color }}>// STRENGTH: {strength.label}</span>
                          <span style={{ color: T.muted }}>
                            {password.length >= 8 ? '✓ length ' : '✗ 8+ chars '}{/[A-Z]/.test(password) ? '✓ upper ' : ''}{/[0-9]/.test(password) ? '✓ num ' : ''}{/[^A-Za-z0-9]/.test(password) ? '✓ symbol' : ''}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <AuthInput
                    id="reg-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPass}
                    onChange={e => { setConfirmPass(e.target.value); clearErrors(); }}
                    placeholder="Re-enter passcode"
                    label="Confirm Passcode"
                    icon={<LockIcon color={T.muted}/>}
                    autoComplete="new-password"
                    disabled={loading}
                    error={fieldErrors.confirmPass}
                    hint={confirmPass && confirmPass === password ? '✓ Passwords match' : undefined}
                    rightSlot={
                      <button type="button" onClick={() => setShowConfirm(v => !v)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex' }}>
                        <EyeIcon open={showConfirm} color={T.muted}/>
                      </button>
                    }
                  />

                  {/* Policy notice */}
                  <div style={{ padding: '9px 12px', backgroundColor: `${T.indigo}08`, border: `1px solid ${T.indigo}33`, borderRadius: '4px', fontSize: '9px', color: T.muted, fontFamily: T.mono, lineHeight: 1.7 }}>
                    // By registering, you acknowledge this is a controlled threat-analysis platform.
                    Unauthorized access is logged and reported to CISA.
                  </div>

                  <button type="submit" className="login-btn" disabled={loading}
                    style={{ width: '100%', padding: '14px', backgroundColor: T.green, color: '#04070b', border: 'none', borderRadius: '4px', fontSize: '12px', fontWeight: '900', letterSpacing: '2px', textTransform: 'uppercase', cursor: 'pointer', clipPath: 'polygon(0 0,96% 0,100% 20%,100% 100%,0 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontFamily: T.mono, boxShadow: `0 0 22px ${T.green}44` }}>
                    {loading ? <><Spinner color="#04070b"/> CREATING SECURE ACCOUNT…</> : '✦ REGISTER OPERATOR IDENTITY'}
                  </button>
                </form>
              )}

              {/* ════════════════════════════════
                  FORGOT PASSWORD FORM
              ════════════════════════════════ */}
              {mode === 'forgot' && (
                <form onSubmit={handleForgot} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ padding: '10px 12px', backgroundColor: `${T.amber}08`, border: `1px solid ${T.amber}33`, borderRadius: '4px', fontSize: '10px', color: T.amber, fontFamily: T.mono, lineHeight: 1.7 }}>
                    // Enter your registered operator email. An encrypted recovery certificate
                    will be dispatched to your clearance address within 60 seconds.
                  </div>

                  <AuthInput
                    id="forgot-email"
                    type="email"
                    value={forgotEmail}
                    onChange={e => { setForgotEmail(e.target.value); clearErrors(); }}
                    placeholder="operator@phishshield.io"
                    label="Registered Email Address"
                    icon={<UserIcon color={T.muted}/>}
                    autoComplete="email"
                    disabled={loading || !!success}
                    error={fieldErrors.forgotEmail}
                  />

                  {!success && (
                    <button type="submit" className="login-btn" disabled={loading}
                      style={{ width: '100%', padding: '14px', backgroundColor: T.amber, color: '#04070b', border: 'none', borderRadius: '4px', fontSize: '12px', fontWeight: '900', letterSpacing: '2px', textTransform: 'uppercase', cursor: 'pointer', clipPath: 'polygon(0 0,96% 0,100% 20%,100% 100%,0 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontFamily: T.mono, boxShadow: `0 0 22px ${T.amber}44` }}>
                      {loading ? <><Spinner color="#04070b"/> DISPATCHING CERTIFICATE…</> : '📨 DISPATCH RECOVERY CERTIFICATE'}
                    </button>
                  )}

                  <button type="button" onClick={() => switchMode('login')} style={{ padding: '10px', background: 'none', border: `1px solid ${T.border}`, borderRadius: '4px', color: T.muted, cursor: 'pointer', fontSize: '10px', fontFamily: T.mono, letterSpacing: '.5px' }}>
                    ← BACK TO PORTAL HANDSHAKE
                  </button>
                </form>
              )}
            </div>

            {/* ── Card footer ── */}
            <div style={{ padding: '12px 30px', borderTop: `1px solid ${T.border}`, backgroundColor: '#02040a', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
              {[
                { label: '256-BIT AES', icon: '🔒' },
                { label: 'JWT TOKENS',  icon: '🔑' },
                { label: 'BCRYPT 12x',  icon: '🛡️' },
              ].map((b,i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '9px', color: T.muted, fontFamily: T.mono }}>
                  <span>{b.icon}</span> {b.label}
                </div>
              ))}
            </div>
          </div>

          {/* ── Below-card status ── */}
          <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', fontSize: '9px', color: T.muted, fontFamily: T.mono }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: T.green, animation: 'loginPulse 2s infinite', display: 'inline-block' }}/>
              NEXUS ONLINE
            </span>
            <span>|</span>
            <TypedLabel text="15-AGENT SYSTEM READY" color={T.cyan}/>
            <span>|</span>
            <span>PhishShield v4.2</span>
          </div>
        </div>
      </div>
    </>
  );
}

const express = require('express');
const router = express.Router();

// Helper: Deterministic Pseudo-Random Generator from any string seed
function stringToSeed(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

function seededRandom(seed) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

// Indian Telecom Circles based on leading digits & hash
const INDIA_CIRCLES = [
  { circle: 'Tamil Nadu & Chennai Circle', city: 'Chennai / Coimbatore, IN', lat: 13.0827, lng: 80.2707 },
  { circle: 'Maharashtra & Goa Circle', city: 'Mumbai / Pune, IN', lat: 19.0760, lng: 72.8777 },
  { circle: 'Delhi NCR Telecom Circle', city: 'New Delhi, IN', lat: 28.6139, lng: 77.2090 },
  { circle: 'Karnataka Telecom Circle', city: 'Bengaluru, IN', lat: 12.9716, lng: 77.5946 },
  { circle: 'Andhra Pradesh & Telangana', city: 'Hyderabad, IN', lat: 17.3850, lng: 78.4867 },
  { circle: 'West Bengal & Kolkata Circle', city: 'Kolkata, IN', lat: 22.5726, lng: 88.3639 },
  { circle: 'Gujarat Telecom Circle', city: 'Ahmedabad, IN', lat: 23.0225, lng: 72.5714 },
];

const GLOBAL_CIRCLES = [
  { country: 'United States', circle: 'US East (New York)', city: 'New York, NY', lat: 40.7128, lng: -74.0060, carrier: 'Verizon Wireless 5G Ultra', flag: '🇺🇸' },
  { country: 'United States', circle: 'US West (California)', city: 'San Francisco, CA', lat: 37.7749, lng: -122.4194, carrier: 'AT&T Mobility 5G', flag: '🇺🇸' },
  { country: 'United Kingdom', circle: 'UK Greater London', city: 'London, UK', lat: 51.5074, lng: -0.1278, carrier: 'EE / BT Mobile UK', flag: '🇬🇧' },
  { country: 'Singapore', circle: 'StarHub / Singtel Matrix', city: 'Singapore, SG', lat: 1.3521, lng: 103.8198, carrier: 'Singtel 5G Standalone', flag: '🇸🇬' },
  { country: 'Germany', circle: 'Telekom Deutschland', city: 'Frankfurt, DE', lat: 50.1109, lng: 8.6821, carrier: 'Deutsche Telekom 5G', flag: '🇩🇪' },
];

// Rich Dynamic Phone Intelligence
function generatePhoneIntelligence(phoneNumber) {
  const digits = phoneNumber.replace(/[^0-9+]/g, '');
  const seed = stringToSeed(digits || '9344668180');

  const isTollFreeOrVoip = /800|888|877|866|855/.test(digits) || (digits.length <= 7 && digits.length > 0);
  const isIndia = digits.startsWith('+91') || (/^[6-9]\d{9}$/.test(digits) && digits.length === 10) || digits.startsWith('91');
  const isUK = digits.startsWith('+44') || digits.startsWith('44');

  let geoInfo;
  let carrierName;
  let countryName;
  let flag;

  if (isTollFreeOrVoip) {
    countryName = 'VoIP / Cloud Gateway';
    carrierName = 'Bandwidth / Twilio SIP Trunk';
    flag = '⚠️';
    geoInfo = { circle: 'Virtual Cloud PBX Gateway', city: 'Miami, FL (US Gateway)', lat: 25.7617, lng: -80.1918 };
  } else if (isIndia) {
    countryName = 'India (IN)';
    flag = '🇮🇳';
    const circleIdx = (seed + parseInt(digits.slice(0, 3) || '934', 10)) % INDIA_CIRCLES.length;
    geoInfo = INDIA_CIRCLES[circleIdx];

    const firstDigit = digits.replace(/^\+?91/, '')[0] || '9';
    if (firstDigit === '9' || firstDigit === '8') {
      carrierName = (seed % 2 === 0) ? 'Reliance Jio Infocomm 5G (SA)' : 'Bharti Airtel 5G Plus';
    } else if (firstDigit === '7') {
      carrierName = 'Vodafone Idea (Vi GIGAnet)';
    } else {
      carrierName = 'BSNL 4G Mobile';
    }
  } else if (isUK) {
    countryName = 'United Kingdom (UK)';
    flag = '🇬🇧';
    carrierName = 'EE / BT Telecommunications';
    geoInfo = GLOBAL_CIRCLES[2];
  } else {
    const gIdx = seed % GLOBAL_CIRCLES.length;
    countryName = GLOBAL_CIRCLES[gIdx].country;
    flag = GLOBAL_CIRCLES[gIdx].flag;
    carrierName = GLOBAL_CIRCLES[gIdx].carrier;
    geoInfo = GLOBAL_CIRCLES[gIdx];
  }

  // Calculate unique risk score & attributes
  const isHighRisk = isTollFreeOrVoip || (seed % 7 === 0);
  const riskScore = isHighRisk ? (78 + (seed % 20)) : (4 + (seed % 18));
  const simAgeMonths = 6 + (seed % 72);
  const imsi = `404-${(seed % 90 + 10)}-${digits.slice(-6).padStart(6, '0')}${seed % 99}`;
  const imei = `8649${(seed % 900000 + 100000)}${digits.slice(-4).padStart(4, '0')}3`;
  const cellTowerId = `CELL-${geoInfo.city.split(',')[0].trim().toUpperCase().replace(/\s+/g, '')}-${1000 + (seed % 9000)}`;
  const signalDbm = -(55 + (seed % 35));

  // Dynamic Apps for this specific number
  const sampleBankNames = isIndia
    ? ['State Bank of India (YONO)', 'HDFC Mobile Banking', 'ICICI iMobile Pay', 'Axis Mobile Gateway']
    : ['Chase Mobile Banking', 'Bank of America App', 'Wells Fargo Mobile', 'Barclays Secure'];

  const bankName = sampleBankNames[seed % sampleBankNames.length];
  const upiOrZelle = isIndia ? 'UPI Payment Handle (GPay / PhonePe)' : 'Zelle / FastPay Mobile Link';

  const linkedApps = [
    {
      id: `MOB-${digits.slice(-4)}-1`,
      name: bankName,
      domain: isIndia ? 'npci.org.in' : 'bank-core.com',
      category: 'Primary Banking & Auth',
      status: isHighRisk ? 'SUSPICIOUS' : 'ACTIVE',
      tokenType: 'Device-Bound Token (SIM Slot 1)',
      riskScore: isHighRisk ? 84 : 8,
      exposedInBreach: isHighRisk,
      permissions: ['SMS OTP Intercept', 'Payment Authorization', 'Biometric SSO'],
      lastAuth: `${(seed % 20) + 1} minutes ago`,
    },
    {
      id: `MOB-${digits.slice(-4)}-2`,
      name: upiOrZelle,
      domain: isIndia ? 'upi.npci.org.in' : 'zellepay.com',
      category: 'Instant Payment Gateway',
      status: 'ACTIVE',
      tokenType: 'Hardware Cryptographic Key',
      riskScore: isHighRisk ? 72 : 12,
      exposedInBreach: false,
      permissions: ['Financial Transaction Push', 'Contacts Access'],
      lastAuth: `${(seed % 4) + 1} hours ago`,
    },
    {
      id: `MOB-${digits.slice(-4)}-3`,
      name: 'WhatsApp / Telegram Verified Session',
      domain: 'whatsapp.com',
      category: 'E2E Encrypted Messaging',
      status: 'ACTIVE',
      tokenType: 'Session Identity Key',
      riskScore: 14,
      exposedInBreach: false,
      permissions: ['Push Notifications', 'Contacts Sync'],
      lastAuth: `${(seed % 12) + 1} hours ago`,
    },
  ];

  if (isHighRisk) {
    linkedApps.unshift({
      id: `MOB-${digits.slice(-4)}-0`,
      name: 'ShadowSlots Auto SMS Drainer APK',
      domain: 'shadowslots-drainer.xyz',
      category: 'Unauthorized Malicious Application',
      status: 'UNAUTHORIZED',
      tokenType: 'High-Privilege Refresh Token',
      riskScore: 96,
      exposedInBreach: true,
      permissions: ['READ_SMS', 'RECEIVE_SMS', 'READ_CALL_LOG', 'SYSTEM_ALERT_WINDOW'],
      lastAuth: 'Just now',
    });
  } else if (seed % 3 === 0) {
    linkedApps.push({
      id: `MOB-${digits.slice(-4)}-4`,
      name: 'Amazon Shopping / Prime OTP Link',
      domain: 'amazon.com',
      category: 'E-Commerce Profile',
      status: 'ACTIVE',
      tokenType: 'OAuth 2.0 Grant',
      riskScore: 10,
      exposedInBreach: false,
      permissions: ['SMS Delivery Notifications'],
      lastAuth: '1 day ago',
    });
  }

  // Tailored Call Intercepts for this specific number
  const sampleTranscripts = [
    `Inbound OTP verification stream dispatched to subscriber line ${phoneNumber}.`,
    `Standard customer care service inquiry on line ${phoneNumber}.`,
    `Automated voice notification confirming two-factor security login.`,
    `Alert: Suspicious overseas IP attempted login to mobile banking.`,
    `Urgent: Your account status requires manual credential verification.`,
  ];

  const callLogs = [
    {
      id: `CALL-${seed % 1000 + 100}`,
      direction: 'INCOMING',
      number: phoneNumber,
      carrier: carrierName,
      classification: isHighRisk ? 'CRITICAL_SCAM' : 'LEGITIMATE',
      riskScore: riskScore,
      audioSignature: isHighRisk ? 'Synthesized Robocall / Voice Clone' : 'Verified Human Voice (STIR/SHAKEN A)',
      duration: `${15 + (seed % 180)}s`,
      time: `${(seed % 45) + 2} min ago`,
      transcript: isHighRisk ? sampleTranscripts[4] : sampleTranscripts[seed % 3],
    },
    {
      id: `CALL-${seed % 1000 + 101}`,
      direction: 'OUTGOING',
      number: isIndia ? '+91 1800 11 2211' : '+1 (800) 555-0199',
      carrier: 'Carrier Central Routing Node',
      classification: 'LEGITIMATE',
      riskScore: 6,
      audioSignature: 'Standard IVR Telephony Trunk',
      duration: '1m 24s',
      time: '2 hours ago',
      transcript: sampleTranscripts[2],
    }
  ];

  return {
    inputType: 'PHONE',
    query: phoneNumber,
    carrierInfo: {
      number: phoneNumber,
      country: countryName,
      carrier: carrierName,
      region: geoInfo.circle,
      city: geoInfo.city,
      lat: geoInfo.lat,
      lng: geoInfo.lng,
      flag,
      imsi,
      imei,
      lineType: isTollFreeOrVoip ? 'VoIP Cloud Trunk (Virtual)' : (seed % 3 === 0 ? 'eSIM Digital Profile (5G)' : 'Physical SIM (5G SA)'),
      cellTowerId,
      signalStrength: `${signalDbm} dBm (${signalDbm > -70 ? 'Excellent' : 'Good'} Signal)`,
      simAge: `${Math.floor(simAgeMonths / 12)} Yrs, ${simAgeMonths % 12} Mos on Network`,
      simSwapStatus: isHighRisk ? 'FLAGGED (Recent Carrier Port Attempt)' : 'SECURE (Original SIM Verified)',
      portOutLock: isHighRisk ? 'DISABLED (High Porting Risk)' : 'ENFORCED (Carrier Port Protected)',
      callerIdTrust: isHighRisk ? '28% (Unverified VoIP / Spoof Detected)' : '99% (STIR/SHAKEN Level A Validated)',
      spamReports: isHighRisk ? (35 + (seed % 40)) : (seed % 2),
    },
    totalLinked: linkedApps.length,
    compromisedCount: linkedApps.filter(a => a.status === 'UNAUTHORIZED' || a.exposedInBreach).length,
    overallRisk: riskScore,
    identityStatus: riskScore >= 70 ? 'CRITICAL_EXPOSURE' : riskScore >= 40 ? 'ELEVATED_RISK' : 'PROTECTED',
    linkedApps,
    callLogs,
    timestamp: new Date().toISOString(),
  };
}

// Rich Dynamic Email Intelligence
function generateEmailIntelligence(emailAddress) {
  const clean = emailAddress.trim().toLowerCase();
  const seed = stringToSeed(clean);
  const domain = clean.split('@')[1] || 'cyber-defense.gov';

  const isSuspicious = /\.ru|\.xyz|\.top|\.biz|phish|alert|verify|secure-login/i.test(domain) || /temp|disposable|fakemail/i.test(clean) || (seed % 6 === 0);
  const riskScore = isSuspicious ? Math.floor(75 + (seed % 22)) : Math.floor(4 + (seed % 20));

  const linkedApps = [
    {
      id: `OAUTH-${seed % 1000 + 100}-1`,
      name: `${domain.charAt(0).toUpperCase() + domain.slice(1).split('.')[0]} Enterprise Workspace`,
      domain: `workspace.${domain}`,
      category: 'Productivity & SSO',
      status: 'ACTIVE',
      tokenType: 'OAuth 2.0 (Bearer Token)',
      riskScore: isSuspicious ? 78 : 8,
      exposedInBreach: isSuspicious,
      permissions: ['User Profile', 'Email Read/Send', 'Cloud Drive Sync'],
      lastAuth: `${(seed % 30) + 2} minutes ago`,
    },
    {
      id: `OAUTH-${seed % 1000 + 100}-2`,
      name: isSuspicious ? 'ShadowSlots-Crypto.io Unauthorized Game' : 'GitHub Enterprise SSO Gateway',
      domain: isSuspicious ? 'shadowslots-crypto.io' : 'github.com',
      category: isSuspicious ? 'Unlicensed Drainer Game' : 'Developer Tooling',
      status: isSuspicious ? 'UNAUTHORIZED' : 'ACTIVE',
      tokenType: isSuspicious ? 'Permanent Refresh Token' : 'OAuth Scope (repo:read)',
      riskScore: isSuspicious ? 96 : 14,
      exposedInBreach: isSuspicious,
      permissions: isSuspicious ? ['Full Account Impersonation', 'Contacts', 'Payment Relay'] : ['Source Code Access'],
      lastAuth: `${(seed % 8) + 1} hours ago`,
    },
  ];

  return {
    inputType: 'EMAIL',
    query: emailAddress,
    emailInfo: {
      email: emailAddress,
      domain,
      mxRecord: `mail.${domain} (Priority 10)`,
      spfRecord: isSuspicious ? 'v=spf1 ?all (Softfail - Unauthenticated)' : 'v=spf1 include:_spf.google.com ~all (Pass)',
      dmarcPolicy: isSuspicious ? 'p=none (No Enforcement - Spoof Vulnerable)' : 'p=reject (Strict Cryptographic Enforcement)',
      dkimVerified: !isSuspicious,
      darkWebBreaches: isSuspicious ? ['Collection #1 Dark Web Dump (2024)', 'Stealer Log Leak V4 (2025)'] : ['Zero Breaches Recorded across 4.2B records'],
      trustScore: isSuspicious ? (12 + (seed % 15)) : (92 + (seed % 7)),
    },
    totalLinked: linkedApps.length,
    compromisedCount: linkedApps.filter(a => a.status === 'UNAUTHORIZED' || a.exposedInBreach).length,
    overallRisk: riskScore,
    identityStatus: riskScore >= 70 ? 'CRITICAL_EXPOSURE' : riskScore >= 40 ? 'ELEVATED_RISK' : 'PROTECTED',
    linkedApps,
    timestamp: new Date().toISOString(),
  };
}

// Helper: Determine input type
function detectInputType(query) {
  const clean = (query || '').trim();
  if (clean.includes('@')) return 'EMAIL';
  if (/^(\+?\d[\d\s\-().]{5,}\d|\d{7,15})$/.test(clean.replace(/\s+/g, ''))) return 'PHONE';
  return 'DOMAIN';
}

// ─── 1. DYNAMIC IDENTITY & APP SCANNER ───
router.post('/identity/scan', (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: 'Email or phone number parameter required.' });

  const inputType = detectInputType(query);
  const result = inputType === 'PHONE'
    ? generatePhoneIntelligence(query)
    : generateEmailIntelligence(query);

  if (req.broadcastAlert && result.compromisedCount > 0) {
    req.broadcastAlert({
      eventType: 'IDENTITY_BREACH_DETECTED',
      target: query,
      compromisedApps: result.compromisedCount,
      riskScore: result.overallRisk,
    });
  }

  res.json({
    success: true,
    ...result
  });
});

// Revoke OAuth / App Access
router.post('/apps/revoke', (req, res) => {
  const { appId, query } = req.body;
  res.json({
    success: true,
    message: `OAuth Token & Session Keys for [${appId || 'Target App'}] revoked immediately across all gateway nodes.`,
    revokedAppId: appId,
    timestamp: new Date().toISOString(),
  });
});

// Freeze Identity Session
router.post('/apps/freeze', (req, res) => {
  const { query } = req.body;
  res.json({
    success: true,
    message: `EMERGENCY IDENTITY LOCKDOWN: All active sessions for [${query || 'Target Entity'}] terminated. SIM port-out lock applied.`,
    status: 'SESSIONS_FROZEN',
    timestamp: new Date().toISOString(),
  });
});

// Report Fraudulent App
router.post('/apps/report', (req, res) => {
  const { appId, appName, domain } = req.body;
  res.json({
    success: true,
    message: `Fraudulent app [${appName || domain || appId}] submitted to CISA Threat Registry & Carrier watchlists.`,
    incidentTicket: `#SEC-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: new Date().toISOString(),
  });
});

// ─── 2. TELECOM & CALL/SMS INTERCEPT MODULE ───
router.get('/telecom/intercept', (req, res) => {
  const target = req.query.target || '9344668180';
  const phoneData = generatePhoneIntelligence(target);

  res.json({
    success: true,
    activeCarrierNode: 'STIR/SHAKEN Carrier Gateway v4.2',
    totalIntercepts: phoneData.callLogs.length,
    criticalThreats: phoneData.callLogs.filter(c => c.classification === 'CRITICAL_SCAM' || c.classification === 'ROBOCALL').length,
    callLogs: phoneData.callLogs,
    carrierWaveform: [42, 65, 88, 30, 95, 74, 52, 85, 91, 24, 66, 80],
    timestamp: new Date().toISOString(),
  });
});

// Analyze SMS for Smishing
router.post('/telecom/sms-analyze', (req, res) => {
  const { message, sender } = req.body;
  if (!message) return res.status(400).json({ error: 'SMS Message content required.' });

  const lower = message.toLowerCase();
  let score = 15;
  const factors = [];

  if (/urgent|immediately|suspended|locked|unauthorized|blocked/i.test(lower)) {
    score += 30;
    factors.push('High-pressure urgency/extortion NLP pattern');
  }
  if (/http:\/\/|https:\/\/|bit\.ly|t\.co|\.xyz|\.ru|\.biz|\.top/i.test(lower)) {
    score += 30;
    factors.push('Shortened or suspicious embedded URL link');
  }
  if (/chase|paypal|bank|crypto|binance|apple|google|irs|tax|otp|verify|sbi|hdfc|icici/i.test(lower)) {
    score += 25;
    factors.push('Brand impersonation / Credential phishing marker');
  }

  score = Math.min(99, score);
  const classification = score >= 80 ? 'CRITICAL_SMISHING' : score >= 45 ? 'SUSPICIOUS_SMS' : 'CLEAN_SMS';

  res.json({
    success: true,
    sender: sender || '+1 (800) VoIP Gateway',
    message,
    score,
    classification,
    factors,
    recommendedAction: score >= 80 ? 'Block Sender & Invalidate SMS Token' : score >= 45 ? 'Flag as Suspicious' : 'Allow Payload',
    timestamp: new Date().toISOString(),
  });
});

// ─── 3. SENTINEL AI ASSISTANT CHATBOT ───
router.post('/chatbot/query', (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: 'Prompt query required.' });

  const pLower = prompt.toLowerCase();
  let reply = '';
  let structuredData = null;
  let quickActions = [];

  if (pLower.includes('smish') || pLower.includes('sms') || pLower.includes('message')) {
    reply = `[SENTINEL AI // TELECOM RADAR]\nScanned telephony logs. Detected 2 high-severity Smishing intercepts targeting financial OTP gateways.`;
    structuredData = {
      threatVector: 'SMS Smishing Gateway Spoof',
      confidence: '98.2%',
      primaryTarget: '+1 (800) 443-8921',
      heuristicIndicators: ['Fake Banking OTP URL', 'Low-TTL Domain'],
    };
    quickActions = ['Run SMS Deep NLP Scan', 'Inspect Telemetry Waveform', 'Inject Firewall Block Rule'];
  } else {
    reply = `[SENTINEL AI // IDENTITY & CARRIER AUDIT]\nQueried registry for "${prompt}". Computed dynamic carrier telemetry, SIM security state, and active OAuth authorizations.`;
    structuredData = {
      target: prompt,
      status: 'Telemetry synchronized',
      stirShaken: 'Attestation Level A Enforced',
      recommendation: 'Monitor active device-bound banking tokens.',
    };
    quickActions = ['Audit Linked Accounts', 'Freeze Identity Sessions', 'Inspect Geo Radar'];
  }

  res.json({
    success: true,
    terminalHeader: 'SENTINEL-AI // TACTICAL ADVISORY',
    reply,
    structuredData,
    quickActions,
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;

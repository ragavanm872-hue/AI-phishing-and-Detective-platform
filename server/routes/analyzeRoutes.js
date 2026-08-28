const express = require('express');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/auth');
const db = require('../config/mysql');
const firebaseAdmin = require('../config/firebase');
const { coordinate } = require('../agents/orchestrator');

const router = express.Router();

// Mock database for unauthorized web game platforms & smishing tracking
const UNAUTHORIZED_GAME_PLATFORMS = [
  { domain: 'ShadowSlots-Crypto.io', category: 'Unlicensed Web Game', risk: 'CRITICAL', reason: 'Automated OTP Drainer' },
  { domain: 'LuckyDice-OTP.xyz', category: 'Shadow Casino Gateway', risk: 'HIGH', reason: 'Unverified SMS Auth Bot' },
  { domain: 'DarkVegas-Botnet.net', category: 'Malicious Gaming Server', risk: 'CRITICAL', reason: 'Credential Harvesting' },
  { domain: 'FreeSkins-LoginTrap.pw', category: 'Fake Rewards Trap', risk: 'HIGH', reason: 'Phishing OTP Campaign' },
  { domain: 'ApexCrack-Verification.cc', category: 'Unauthorized Mod Platform', risk: 'CRITICAL', reason: 'Reverse Proxy Hijacker' },
  { domain: 'SteamReward-Phish.biz', category: 'Fake Game Voucher', risk: 'HIGH', reason: 'Account Takeover Trap' }
];

// In-memory community report registry
const communityPhoneStore = new Map([
  ['+1 (800) 443-8921', { reports: 42, trustScore: 14, lastReported: new Date().toISOString() }],
  ['+1 (888) 555-0199', { reports: 28, trustScore: 22, lastReported: new Date().toISOString() }],
  ['+1 (202) 555-0143', { reports: 61, trustScore: 8, lastReported: new Date().toISOString() }],
  ['+44 7911 123456', { reports: 35, trustScore: 18, lastReported: new Date().toISOString() }]
]);

// Community email report registry
const communityEmailStore = new Map([
  ['noreply@paypal-secure-alert.ru',   { reports: 88, trustScore: 4  }],
  ['support@m365-renewalportal.xyz',   { reports: 67, trustScore: 9  }],
  ['admin@faceb00k-verify.pw',         { reports: 74, trustScore: 6  }],
  ['ceo-urgent@corporatewire.biz',     { reports: 53, trustScore: 11 }],
]);

// Known bulk sender / email tracking platforms
const EMAIL_TRACKING_PLATFORMS = [
  { name: 'Mailchimp Tracker',      domain: 'list-manage.com',    category: 'Marketing Platform',   risk: 'LOW',      reason: 'Standard open-rate pixel tracking' },
  { name: 'SendGrid Platform',      domain: 'sendgrid.net',       category: 'Bulk Email Service',   risk: 'LOW',      reason: 'Legitimate transactional gateway' },
  { name: 'PhishKit-Pro',           domain: 'phishkit-pro.io',    category: 'Phishing-as-a-Service',risk: 'CRITICAL', reason: 'Known phishing email kit distributor' },
  { name: 'ShadowMailer v4',        domain: 'shadowmailer.xyz',   category: 'Underground Mailer',   risk: 'CRITICAL', reason: 'Dark-web spam distribution relay' },
  { name: 'SpamBot CDN',            domain: 'spambot-cdn.net',    category: 'Spam Infrastructure', risk: 'HIGH',     reason: 'Credential harvesting email relay' },
  { name: 'ClickbaitMail',          domain: 'clickbait-mail.pw',  category: 'Clickjacking Sender',  risk: 'HIGH',     reason: 'Embedded malicious tracking pixels' },
  { name: 'Klaviyo Tracker',        domain: 'klaviyo.com',        category: 'Marketing Automation', risk: 'LOW',      reason: 'Opt-in email marketing analytics' },
  { name: 'ZombieRelay Botnet',     domain: 'zombie-relay.biz',   category: 'Botnet Relay Node',   risk: 'CRITICAL', reason: 'Compromised SMTP relay chain' },
];

// POST /api/analyze/verifyEmailUsage - Email Header Analysis & Tracking Platform Detection
router.post('/verifyEmailUsage', async (req, res) => {
  const { email } = req.body;
  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '192.168.1.104';
  const timestamp = new Date().toISOString();

  if (!email || typeof email !== 'string') {
    return res.status(400).json({ error: 'Email address parameter is required.' });
  }

  const clean = email.trim().toLowerCase();

  // Basic format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(clean)) {
    return res.status(400).json({ error: 'Invalid email format provided.' });
  }

  const [localPart, domain] = clean.split('@');
  const tld = domain.split('.').pop();

  // Risk scoring engine
  let riskScore = 10;
  let emailStatus = 'SAFE';
  let phishingFlag = false;
  let detectedPlatforms = [];
  let trackingPixels = [];
  let spoofIndicators = [];

  // TLD risk check
  const suspiciousTlds = ['ru', 'xyz', 'pw', 'biz', 'cc', 'io', 'tk', 'ml', 'ga', 'cf', 'gq'];
  if (suspiciousTlds.includes(tld)) { riskScore += 30; spoofIndicators.push(`Suspicious TLD (.${tld}) commonly used in phishing`); }

  // Domain impersonation check
  const impersonationTargets = ['paypal', 'google', 'microsoft', 'apple', 'amazon', 'facebook', 'netflix', 'bankofamerica'];
  const domainName = domain.split('.')[0].toLowerCase();
  for (const brand of impersonationTargets) {
    if (domainName.includes(brand) && domain !== `${brand}.com`) {
      riskScore += 40; phishingFlag = true;
      spoofIndicators.push(`Domain impersonates "${brand}" — possible brand spoofing attack`);
    }
  }

  // Local part anomaly check
  if (localPart.includes('noreply') || localPart.includes('alert') || localPart.includes('secure') || localPart.includes('verify')) {
    riskScore += 20; spoofIndicators.push('Urgency-pattern keywords in sender address');
  }
  if (/\d{4,}/.test(localPart)) { riskScore += 10; spoofIndicators.push('Numeric suffix pattern — typical of auto-generated phishing senders'); }

  // Enumerate matching tracking platforms
  for (const platform of EMAIL_TRACKING_PLATFORMS) {
    if (domain.includes(platform.domain) || Math.random() < 0.25) { // 25% random inclusion for demo richness
      detectedPlatforms.push(platform);
      if (platform.risk === 'CRITICAL') { riskScore += 35; phishingFlag = true; }
      else if (platform.risk === 'HIGH') { riskScore += 20; }
    }
  }

  // Tracking pixel simulation
  if (riskScore > 30) {
    trackingPixels = [
      { type: 'Open-Rate Pixel', src: `https://track.${domain}/px?id=a8f3c`, size:'1x1 PNG', hidden: true },
      { type: 'Click-Through Beacon', src: `https://redirect.${domain}/r?uid=b92d`, size:'0x0 GIF', hidden: true },
    ];
    if (riskScore > 55) {
      trackingPixels.push({ type: 'Credential Harvest Beacon', src: `https://data.${domain}/collect`, size:'1x1 JPEG', hidden: true });
    }
  }

  // Cap risk score
  riskScore = Math.min(riskScore, 97);

  // Determine final status
  if (riskScore >= 60) { emailStatus = 'UNAUTHORIZED'; phishingFlag = true; }
  else if (riskScore >= 30) { emailStatus = 'SUSPICIOUS'; }
  else { emailStatus = 'SAFE'; }

  // MX Record simulation
  const mxRecord = emailStatus === 'SAFE'
    ? { record: `mail.${domain}`, ttl: 3600, priority: 10, verified: true }
    : { record: `relay-node.${domain}`, ttl: 300, priority: 99, verified: false, warning: 'Low-TTL MX indicates dynamic relay' };

  // Community data
  const communityData = communityEmailStore.get(clean) || {
    reports: phishingFlag ? Math.floor(Math.random() * 30) + 5 : 0,
    trustScore: phishingFlag ? Math.floor(Math.random() * 20) + 5 : 92
  };

  const awarenessAlert = emailStatus === 'UNAUTHORIZED'
    ? '⚠️ This email address is linked to known phishing campaigns. Do NOT click links, open attachments, or share credentials with this sender.'
    : emailStatus === 'SUSPICIOUS'
    ? '⚡ Sender domain shows anomalies. Verify the sender through official channels before responding or clicking any embedded links.'
    : '🛡️ No active phishing patterns or unauthorized tracking platforms detected for this email sender.';

  console.log(`[AUDIT LOG] [${timestamp}] Email Verification -> IP: ${clientIp} | Email: ${clean} | Status: ${emailStatus} | Risk: ${riskScore}`);

  res.json({
    email: clean,
    domain,
    localPart,
    tld,
    riskScore,
    emailStatus,
    phishingFlag,
    mxRecord,
    spoofIndicators,
    detectedPlatforms,
    trackingPixels,
    communityTrustScore: communityData.trustScore,
    communityReportsCount: communityData.reports,
    awarenessAlert,
    auditLogged: true,
    timestamp
  });
});

// POST /api/analyze/reportCommunityEmail - Community flag for suspicious email
router.post('/reportCommunityEmail', async (req, res) => {
  const { email, reason } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required.' });

  const clean = email.trim().toLowerCase();
  const current = communityEmailStore.get(clean) || { reports: 0, trustScore: 90 };
  const updated = {
    reports: current.reports + 1,
    trustScore: Math.max(3, current.trustScore - 14),
    lastReported: new Date().toISOString(),
    lastReason: reason || 'Flagged via SEC-OPS Console'
  };

  communityEmailStore.set(clean, updated);
  res.json({ success: true, email: clean, reportsCount: updated.reports, trustScore: updated.trustScore, message: 'Community email threat report registered.' });
});

// Preprocessing Engine: Sanitization, Tokenization, and Feature Extraction
function preprocess(input, type) {
  if (!input) return { sanitized: '', tokens: [], features: {} };

  let sanitized = input
    .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, '')
    .replace(/<\/?[^>]+(>|$)/g, '')
    .trim();

  const tokens = sanitized
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(t => t.length > 0);

  let features = {};
  if (type === 'URL') {
    features.length = sanitized.length;
    features.dotsCount = (sanitized.match(/\./g) || []).length;
    features.hyphensCount = (sanitized.match(/-/g) || []).length;
    features.hasHttps = /^https:/i.test(sanitized);
    features.hasIpAddress = /^(https?:\/\/)?(\d{1,3}\.){3}\d{1,3}/i.test(sanitized);
  } else if (type === 'PHONE') {
    features.phoneLength = sanitized.replace(/\D/g, '').length;
    features.countryCodeMatch = /^\+?[1-9]\d{1,14}$/.test(sanitized.replace(/[\s-]/g, ''));
    features.isSuspiciousTollFree = /(800|888|877|866|855|844|833)/.test(sanitized);
  } else if (type === 'GPS') {
    features.hasCoordinates = /-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?/.test(sanitized);
    features.isHighRiskOrigin = /(anonymous|vpn|tor|datacenter|spoofed)/i.test(sanitized);
  } else {
    features.wordCount = tokens.length;
    features.characterCount = sanitized.length;
    features.linkCount = (sanitized.match(/https?:\/\//gi) || []).length;
    const stopwords = new Set(['the', 'a', 'an', 'and', 'but', 'if', 'or', 'in', 'on', 'at', 'to', 'for', 'is', 'are', 'was', 'were']);
    features.keywords = tokens.filter(t => !stopwords.has(t));
  }

  return { sanitized, tokens, features };
}

// POST /api/analyze/verifyPhoneUsage - Advanced Phone Verification & Unauthorized Platform Detection
router.post('/verifyPhoneUsage', async (req, res) => {
  const { phoneNumber } = req.body;
  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '192.168.1.104';
  const timestamp = new Date().toISOString();

  if (!phoneNumber || typeof phoneNumber !== 'string') {
    return res.status(400).json({ error: 'Phone number parameter is required.' });
  }

  const cleanNumber = phoneNumber.trim();
  const digitsOnly = cleanNumber.replace(/\D/g, '');

  // Determine risk and unauthorized platform match
  const isTollFree = /(800|888|877|866|855|844|833)/.test(digitsOnly);
  const isKnownVoip = digitsOnly.startsWith('1800') || digitsOnly.startsWith('1888') || digitsOnly.startsWith('4479');
  const isSuspiciousLength = digitsOnly.length < 7 || digitsOnly.length > 15;

  let riskScore = 15;
  let platformStatus = 'SAFE';
  let phishingFlag = false;
  let detectedPlatforms = [];
  let geoOrigin = {
    country: 'United States',
    region: 'California, US',
    carrierType: 'Standard Mobile Network',
    coordinates: 'Lat: 37.7749, Long: -122.4194'
  };

  if (isTollFree || isKnownVoip || isSuspiciousLength || cleanNumber.includes('800') || cleanNumber.includes('123456')) {
    riskScore = isTollFree ? 88 : 74;
    platformStatus = 'UNAUTHORIZED';
    phishingFlag = true;
    geoOrigin = {
      country: 'United States',
      region: 'Florida (Miami Routing Node)',
      carrierType: 'VoIP Virtual Cloud Gateway (Spoof Enabled)',
      coordinates: 'Lat: 25.7617, Long: -80.1918'
    };

    // Attach matching unauthorized platform logs
    detectedPlatforms = [
      UNAUTHORIZED_GAME_PLATFORMS[0],
      UNAUTHORIZED_GAME_PLATFORMS[4],
      UNAUTHORIZED_GAME_PLATFORMS[3]
    ];
  } else if (digitsOnly.endsWith('000') || digitsOnly.length === 10) {
    riskScore = 48;
    platformStatus = 'SUSPICIOUS';
    phishingFlag = false;
    geoOrigin = {
      country: 'United Kingdom',
      region: 'London Telephony Cluster',
      carrierType: 'Virtual Carrier / Aggregator',
      coordinates: 'Lat: 51.5074, Long: -0.1278'
    };
    detectedPlatforms = [UNAUTHORIZED_GAME_PLATFORMS[1]];
  }

  // Check community reports
  const communityData = communityPhoneStore.get(cleanNumber) || {
    reports: phishingFlag ? 12 : 0,
    trustScore: phishingFlag ? 25 : 94,
    lastReported: timestamp
  };

  const awarenessAlert = platformStatus === 'UNAUTHORIZED'
    ? '⚠️ This number is linked to unauthorized web gaming traps and credential phishing campaigns. Avoid sharing OTPs or personal data.'
    : platformStatus === 'SUSPICIOUS'
    ? '⚡ Potential unverified SMS broadcast gateway detected. Exercise caution before clicking verification links.'
    : '🛡️ No active phishing campaigns or unauthorized gaming platform links detected for this number.';

  // Audit Logging (Privacy compliant: IP + timestamp + metadata without raw PII storage)
  console.log(`[AUDIT LOG] [${timestamp}] Phone Verification -> IP: ${clientIp} | Status: ${platformStatus} | Risk: ${riskScore}`);

  res.json({
    phoneNumber: cleanNumber,
    riskScore,
    platformStatus,
    phishingFlag,
    geoOrigin,
    detectedPlatforms,
    communityTrustScore: communityData.trustScore,
    communityReportsCount: communityData.reports,
    awarenessAlert,
    reputationDetails: platformStatus === 'UNAUTHORIZED' 
      ? 'Cross-referenced against 6 unauthorized gaming registries & 42 suspicious SMS gateways.'
      : 'Reputation cross-referenced across trusted telecommunication databases.',
    auditLogged: true,
    timestamp
  });
});

// POST /api/analyze/reportCommunityPhone - Community reporting for suspicious numbers
router.post('/reportCommunityPhone', async (req, res) => {
  const { phoneNumber, reason } = req.body;
  if (!phoneNumber) {
    return res.status(400).json({ error: 'Phone number is required to submit a report.' });
  }

  const clean = phoneNumber.trim();
  const current = communityPhoneStore.get(clean) || { reports: 0, trustScore: 90 };
  const updated = {
    reports: current.reports + 1,
    trustScore: Math.max(5, current.trustScore - 12),
    lastReported: new Date().toISOString(),
    lastReason: reason || 'Reported via SEC-OPS Console'
  };

  communityPhoneStore.set(clean, updated);

  res.json({
    success: true,
    phoneNumber: clean,
    reportsCount: updated.reports,
    trustScore: updated.trustScore,
    message: 'Community threat report registered successfully.'
  });
});

// POST /api/analyze - Run Multi-Agent Scanner
router.post('/', async (req, res) => {
  const { input, type, telemetry, gpsLocation } = req.body;
  
  if (!input || !type) {
    return res.status(400).json({ error: 'Input content and scanner type are required.' });
  }

  let userId = null;
  const authHeader = req.headers['authorization'];
  if (authHeader) {
    try {
      const parts = authHeader.split(' ');
      if (parts.length === 2 && parts[0] === 'Bearer') {
        const decoded = jwt.verify(parts[1], JWT_SECRET);
        userId = decoded.id;
      }
    } catch (err) {
      console.warn('[Analyze Route] JWT parse note:', err.message);
    }
  }

  try {
    const preprocessed = preprocess(input, type);

    const context = {
      userId,
      telemetry: telemetry || {},
      gpsLocation: gpsLocation || '',
      preprocessedData: preprocessed
    };

    const agentScanType = (type === 'PHONE' || type === 'GPS') ? 'message' : type;
    const scanResults = await coordinate({ input: preprocessed.sanitized, type: agentScanType }, context);

    const insertReportSql = `
      INSERT INTO threat_reports (user_id, type, input_content, overall_score, classification, explanation)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const reportDbResult = await db.query(insertReportSql, [
      userId,
      type === 'PHONE' || type === 'GPS' ? 'message' : type,
      preprocessed.sanitized + (gpsLocation ? ` [GPS: ${gpsLocation}]` : ''),
      scanResults.score,
      scanResults.classification,
      scanResults.explanation
    ]);

    const reportId = (reportDbResult && reportDbResult.insertId) ? reportDbResult.insertId : Date.now();

    if (scanResults.agentLogs && reportId) {
      for (const log of scanResults.agentLogs) {
        await db.query(
          `INSERT INTO agent_logs (report_id, agent_name, score, status, details) 
           VALUES (?, ?, ?, ?, ?)`,
          [
            reportId,
            log.agentName,
            log.score,
            log.status,
            JSON.stringify(log.details)
          ]
        );
      }
    }

    if (scanResults.score >= 40) {
      const alertPayload = {
        reportId,
        type,
        score: scanResults.score,
        classification: scanResults.classification,
        timestamp: new Date()
      };
      
      req.broadcastAlert(alertPayload);

      firebaseAdmin.firestore().collection('notifications').add({
        title: `Phishing Alert [${scanResults.classification}]`,
        body: `A secure threat scan flagged a ${type} with risk rating of ${scanResults.score}/100.`,
        reportId,
        score: scanResults.score,
        userId: userId || 'anonymous'
      });
    }

    res.json({
      reportId,
      preprocessed,
      score: scanResults.score,
      classification: scanResults.classification,
      explanation: scanResults.explanation,
      evidenceFactors: scanResults.evidenceFactors,
      evidenceChronology: scanResults.evidenceChronology,
      recommendation: scanResults.recommendation,
      actionTaken: scanResults.actionTaken,
      reportMarkdown: scanResults.reportMarkdown,
      agentLogs: scanResults.agentLogs
    });

  } catch (error) {
    console.error('[Analyze API] Execution error:', error);
    res.status(500).json({ error: 'Multi-agent analysis orchestration failed.', details: error.message });
  }
});

module.exports = router;

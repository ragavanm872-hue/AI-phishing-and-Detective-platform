const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const dotenv = require('dotenv');

// Load configurations
dotenv.config();

const { configureSecurity } = require('./middleware/security');

// Express App
const app = express();
const server = http.createServer(app);

// WebSockets Server for Real-Time Threat Alerts
const wss = new WebSocket.Server({ server });

// WebSocket client connection registry
const wsClients = new Set();

wss.on('connection', (ws) => {
  console.log('[WebSocket] New client connected');
  wsClients.add(ws);
  
  ws.send(JSON.stringify({
    type: 'SYSTEM',
    message: 'Connected to real-time protection feed'
  }));

  ws.on('close', () => {
    console.log('[WebSocket] Client disconnected');
    wsClients.delete(ws);
  });
});

// Broadcast helper for real-time protection alert triggers
const broadcastAlert = (alertData) => {
  const payload = JSON.stringify({
    type: 'THREAT_ALERT',
    timestamp: new Date(),
    data: alertData
  });
  
  wsClients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
};

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Apply security headers & CORS & Rate limiting
configureSecurity(app);

// Attach WebSocket broadcast function to req so routes/agents can invoke it
app.use((req, res, next) => {
  req.broadcastAlert = broadcastAlert;
  next();
});

// Root check endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    service: 'AI Phishing & Detection Platform API',
    version: '1.0.0'
  });
});

// Import API Routes
const authRoutes = require('./routes/authRoutes');
const analyzeRoutes = require('./routes/analyzeRoutes');
const reportRoutes = require('./routes/reportRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const apiV1Routes = require('./routes/apiV1Routes');

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/analyze', analyzeRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/v1', apiV1Routes);

// Test Firestore Database Endpoint
const db = require('./firebase');

// Dynamic URL Phishing Analysis Function
function analyzePhishingUrlDynamic(inputUrl) {
  const rawUrl = (inputUrl || '').trim();
  let parsedUrl;
  try {
    parsedUrl = new URL(rawUrl.includes('://') ? rawUrl : `http://${rawUrl}`);
  } catch (e) {
    throw new Error('Invalid URL format');
  }

  const protocol = parsedUrl.protocol; // 'https:' or 'http:'
  const hostname = parsedUrl.hostname.toLowerCase();
  const fullPath = (parsedUrl.hostname + parsedUrl.pathname + parsedUrl.search).toLowerCase();

  // 1. Raw IP address check (e.g. 192.168.1.1 or 185.220.101.5)
  const isIP = /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname);

  // 2. Subdomains count (dots in hostname)
  const dotCount = (hostname.match(/\./g) || []).length;
  const subdomains = dotCount;

  // 3. TLD extraction & High-risk TLD detection
  const lastDotIndex = hostname.lastIndexOf('.');
  const tld = (!isIP && lastDotIndex !== -1) ? hostname.slice(lastDotIndex) : 'N/A';
  const highRiskTlds = ['.top', '.xyz', '.zip', '.cc', '.tk', '.ru', '.biz', '.ml', '.ga', '.cf', '.gq', '.work', '.click', '.link', '.stream', '.download', '.country'];
  const isHighRiskTld = highRiskTlds.includes(tld);

  // 4. Dynamic keyword scanning in path and hostname
  const targetKeywords = ['login', 'verify', 'account', 'update', 'chase', 'bank', 'secure', 'signin', 'wallet', 'password', 'authenticate', 'paypal', 'apple', 'support', 'billing'];
  const detectedKeywords = targetKeywords.filter(kw => fullPath.includes(kw));

  // 5. Dynamic Risk Score Calculation
  let riskScore = 0;
  const threatFlags = [];

  // Protocol: HTTP adds +30
  if (protocol === 'http:') {
    riskScore += 30;
    threatFlags.push('Insecure cleartext HTTP protocol used (missing TLS encryption)');
  }

  // Host: Raw IP adds +40
  if (isIP) {
    riskScore += 40;
    threatFlags.push(`Raw IP address (${hostname}) used in place of a verified domain name`);
  }

  // TLD: High-risk TLD adds +25
  if (isHighRiskTld) {
    riskScore += 25;
    threatFlags.push(`High-risk abuse TLD detected: [${tld}]`);
  }

  // Keywords: Suspicious keywords add +15 each
  if (detectedKeywords.length > 0) {
    riskScore += detectedKeywords.length * 15;
    threatFlags.push(`Deceptive authority keywords detected: [${detectedKeywords.join(', ')}]`);
  }

  // Subdomains nesting: 3 or more dots adds +15
  if (subdomains >= 3 && !isIP) {
    riskScore += 15;
    threatFlags.push(`Excessive subdomain nesting (${subdomains} levels) detected`);
  }

  riskScore = Math.min(100, Math.max(0, riskScore));

  let status = 'Safe';
  if (riskScore >= 70) {
    status = 'Phishing';
  } else if (riskScore >= 35) {
    status = 'Suspicious';
  }

  return {
    url: rawUrl,
    riskScore,
    status,
    detectedKeywords,
    protocol,
    isIP,
    tld,
    subdomains,
    threatFlags
  };
}

// POST /api/scan Endpoint
app.post('/api/scan', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url || typeof url !== 'string' || !url.trim()) {
      return res.status(400).json({
        success: false,
        error: "Missing or invalid 'url' string in request body."
      });
    }

    let scanAnalysis;
    try {
      scanAnalysis = analyzePhishingUrlDynamic(url);
    } catch (parseErr) {
      return res.status(400).json({
        success: false,
        error: "Unable to parse submitted URL: " + parseErr.message
      });
    }

    const scanResult = {
      url: scanAnalysis.url,
      riskScore: scanAnalysis.riskScore,
      status: scanAnalysis.status,
      detectedKeywords: scanAnalysis.detectedKeywords,
      protocol: scanAnalysis.protocol,
      isIP: scanAnalysis.isIP,
      tld: scanAnalysis.tld,
      subdomains: scanAnalysis.subdomains,
      threatFlags: scanAnalysis.threatFlags,
      timestamp: new Date()
    };

    // Save directly to Firestore "scans" collection
    const docRef = await db.collection('scans').add(scanResult);
    console.log(`[Firestore] Dynamic scan saved. ID: ${docRef.id} | Target: ${scanResult.url} | Verdict: ${scanResult.status} (${scanResult.riskScore}/100)`);

    res.status(200).json({
      success: true,
      id: docRef.id,
      ...scanResult
    });
  } catch (error) {
    console.error('[Firestore] Error in /api/scan:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// AI Call Transcript Scammer Analyzer Function
function analyzeCallTranscript(callerId, transcript) {
  let score = 5;
  const flags = [];
  const text = (transcript || '').toLowerCase();
  const caller = (callerId || '').trim();

  // 1. Check Caller ID characteristics
  if (/^(\+?1[-.\s]?)?800|888|877|866|855/.test(caller)) {
    score += 15;
    flags.push('Caller ID originates from a virtual toll-free VoIP routing gateway');
  }

  // 2. Urgent OTP / 2FA / Password extortion
  if (/otp|one[- ]time password|verification code|security code|2fa|pin code|passcode|secret code/i.test(text)) {
    score += 45;
    flags.push('Explicit demand for confidential OTP / 2FA / verification security code');
  }

  // 3. High-pressure urgency & threats
  if (/urgent|immediately|within (\d+) (minutes|hours)|arrest|warrant|penalty|police|suspend|frozen|blocked|compromised/i.test(text)) {
    score += 30;
    flags.push('Psychological extortion and artificial urgency pressure pattern detected');
  }

  // 4. Financial institution or authority impersonation
  if (/chase|bank of america|wells fargo|irs|tax department|fraud department|social security|customs|federal reserve|cbi|fbi|sbi|hdfc|icici/i.test(text)) {
    score += 25;
    flags.push('Impersonation of banking fraud division or government law enforcement authority');
  }

  // 5. Remote access / Wire transfer / Gift cards
  if (/anydesk|teamviewer|quicksupport|gift card|wire transfer|crypto|bitcoin|send money|western union|download app/i.test(text)) {
    score += 35;
    flags.push('High-risk demand for remote desktop software access or untraceable funds transfer');
  }

  const riskScore = Math.min(100, Math.max(0, score));
  let status = 'Legitimate';
  let recommendation = 'Standard conversation. No malicious pressure indicators detected.';

  if (riskScore >= 70) {
    status = 'Scam';
    recommendation = '🚨 CRITICAL WARNING: SCAMMER DETECTED! DO NOT SHARE OTP, PASSWORD, OR ACCESS CODES!';
  } else if (riskScore >= 35) {
    status = 'Suspicious';
    recommendation = '⚠️ CAUTION: Suspicious conversational markers detected. Verify caller identity via official banking app.';
  }

  return { riskScore, status, flags, recommendation };
}

// POST /api/scan-call Endpoint
app.post('/api/scan-call', async (req, res) => {
  try {
    const { callerId, transcript } = req.body;
    if (!transcript || typeof transcript !== 'string' || !transcript.trim()) {
      return res.status(400).json({
        success: false,
        error: "Missing or invalid 'transcript' text in request body."
      });
    }

    const { riskScore, status, flags, recommendation } = analyzeCallTranscript(callerId, transcript);
    const callScanData = {
      callerId: callerId || 'Unknown Caller',
      transcript: transcript.trim(),
      riskScore,
      status,
      flags,
      recommendation,
      timestamp: new Date()
    };

    // Save to Firestore "call_intercepts" collection if db available
    try {
      const docRef = await db.collection('call_intercepts').add(callScanData);
      callScanData.id = docRef.id;
    } catch {}

    res.status(200).json({
      success: true,
      ...callScanData
    });
  } catch (error) {
    console.error('[Call Analyzer] Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/test-db', async (req, res) => {
  try {
    const testDoc = {
      url: "http://example-phishing-test.com",
      status: "phishing",
      timestamp: new Date()
    };
    const docRef = await db.collection("scans").add(testDoc);
    console.log(`[Firestore] Test document written with ID: ${docRef.id}`);
    res.json({
      success: true,
      message: "Test document written to Firestore scans collection successfully",
      id: docRef.id,
      data: testDoc
    });
  } catch (error) {
    console.error("[Firestore] Error writing test document:", error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Error] Uncaught express error:', err.stack);
  res.status(500).json({
    error: 'Internal server error occurred.',
    message: err.message
  });
});

// Start Server
const PORT = process.env.PORT || 5000;
if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(` SERVER RUNNING ON PORT ${PORT}`);
    console.log(` REST API: http://localhost:${PORT}`);
    console.log(` WebSocket server listening on same port`);
    console.log(`==================================================`);
  });
}

module.exports = { app, server };

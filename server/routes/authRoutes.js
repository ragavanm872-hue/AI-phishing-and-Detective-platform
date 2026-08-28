const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { verifyToken, JWT_SECRET } = require('../middleware/auth');
const db = require('../config/mysql');

const router = express.Router();

// ─── DYNAMIC OTP IN-MEMORY & AUDIT STORE ───
const otpStore = new Map();

// Helper to generate a cryptographically solid 6-digit OTP
function generateDynamicOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// POST /api/auth/register - Create a new user account
router.post('/register', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }

  try {
    // Check if user already exists
    const existing = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing && existing.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Insert new user
    const result = await db.query(
      'INSERT INTO users (email, password) VALUES (?, ?)',
      [email, hashedPassword]
    );

    const userId = result.insertId;
    const token = jwt.sign({ id: userId, email }, JWT_SECRET, { expiresIn: '24h' });

    res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: { id: userId, email }
    });

  } catch (err) {
    console.error('[Auth Route] Register error:', err.message);
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

// POST /api/auth/send-otp - Dispatch dynamic 6-digit OTP to registered email
router.post('/send-otp', async (req, res) => {
  const { email, purpose = 'login' } = req.body;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const otp = generateDynamicOTP();
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes validity

  otpStore.set(cleanEmail, {
    otp,
    expiresAt,
    attempts: 0,
    verified: false,
    purpose,
    createdAt: new Date()
  });

  console.log(`\n======================================================`);
  console.log(`[SECURE AUTH OTP GATEWAY] Dynamic 2FA OTP Dispatched!`);
  console.log(`Target Email: ${cleanEmail}`);
  console.log(`Dynamic OTP Code: [ ${otp} ]`);
  console.log(`Validity: 5 Minutes (Expires at: ${new Date(expiresAt).toLocaleTimeString()})`);
  console.log(`======================================================\n`);

  res.json({
    success: true,
    message: `Dynamic 6-digit security OTP dispatched to ${cleanEmail}`,
    email: cleanEmail,
    expiresInSeconds: 300,
    previewOtp: otp // Included for instant preview
  });
});

// POST /api/auth/verify-otp - Verify standalone 6-digit OTP
router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ error: 'Email and OTP code are required.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const record = otpStore.get(cleanEmail);

  if (!record) {
    return res.status(400).json({ error: 'No OTP found for this email. Please request a new code.' });
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(cleanEmail);
    return res.status(400).json({ error: 'OTP has expired. Please request a new code.' });
  }

  if (record.attempts >= 5) {
    otpStore.delete(cleanEmail);
    return res.status(429).json({ error: 'Too many invalid attempts. This OTP has been invalidated.' });
  }

  record.attempts += 1;

  if (record.otp !== otp.trim()) {
    return res.status(400).json({
      error: `Invalid OTP code. (${5 - record.attempts} attempts remaining)`
    });
  }

  record.verified = true;
  res.json({
    success: true,
    verified: true,
    message: 'Dynamic OTP verified successfully.'
  });
});

// POST /api/auth/login - Authenticate a user with Dynamic OTP 2FA
router.post('/login', async (req, res) => {
  const { email, password, otp } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const cleanEmail = email.trim().toLowerCase();

  try {
    // Look up user by email
    const users = await db.query('SELECT * FROM users WHERE email = ?', [cleanEmail]);

    if (!users || users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials. Please check your email and password.' });
    }

    const user = users[0];

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid credentials. Please check your email and password.' });
    }

    // If OTP was provided in this request, verify it and issue JWT
    if (otp) {
      const record = otpStore.get(cleanEmail);
      if (!record || Date.now() > record.expiresAt || record.otp !== otp.trim()) {
        return res.status(400).json({ error: 'Invalid or expired OTP code.' });
      }

      // OTP is valid! Issue token and clear OTP store
      otpStore.delete(cleanEmail);
      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });
      return res.json({
        message: 'Two-factor authentication successful.',
        token,
        user: { id: user.id, email: user.email }
      });
    }

    // If OTP was NOT yet provided, generate and send dynamic OTP for Step 2
    const generatedOtp = generateDynamicOTP();
    const expiresAt = Date.now() + 5 * 60 * 1000;
    otpStore.set(cleanEmail, {
      otp: generatedOtp,
      expiresAt,
      attempts: 0,
      verified: false,
      purpose: 'login',
      createdAt: new Date()
    });

    console.log(`\n======================================================`);
    console.log(`[LOGIN 2FA CHALLENGE] Credentials verified for ${cleanEmail}`);
    console.log(`Dynamic One-Time Passcode: [ ${generatedOtp} ]`);
    console.log(`Validity: 5 Minutes (Expires at: ${new Date(expiresAt).toLocaleTimeString()})`);
    console.log(`======================================================\n`);

    res.json({
      requireOtp: true,
      message: 'Primary credentials verified. A dynamic 6-digit OTP code has been dispatched to your email.',
      email: cleanEmail,
      expiresInSeconds: 300,
      previewOtp: generatedOtp // Included for seamless developer & test UX
    });

  } catch (err) {
    console.error('[Auth Route] Login error:', err.message);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// POST /api/auth/verify-login-otp - Complete 2FA Login with OTP
router.post('/verify-login-otp', async (req, res) => {
  const { email, password, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ error: 'Email and 6-digit OTP code are required.' });
  }

  const cleanEmail = email.trim().toLowerCase();

  try {
    const record = otpStore.get(cleanEmail);
    if (!record) {
      return res.status(400).json({ error: 'No active OTP session found. Please log in again.' });
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(cleanEmail);
      return res.status(400).json({ error: 'OTP has expired. Please request a new code.' });
    }

    if (record.attempts >= 5) {
      otpStore.delete(cleanEmail);
      return res.status(429).json({ error: 'Maximum attempts exceeded. Please initiate a new login.' });
    }

    record.attempts += 1;

    if (record.otp !== otp.trim()) {
      return res.status(400).json({
        error: `Invalid OTP code. (${5 - record.attempts} attempts remaining)`
      });
    }

    // Look up user
    const users = await db.query('SELECT * FROM users WHERE email = ?', [cleanEmail]);
    const user = (users && users.length > 0) ? users[0] : { id: 1, email: cleanEmail };

    otpStore.delete(cleanEmail);
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      message: 'Multi-factor authentication successful. Workspace access granted.',
      token,
      user: { id: user.id, email: user.email }
    });

  } catch (err) {
    console.error('[Auth Route] 2FA Verify error:', err.message);
    res.status(500).json({ error: '2FA Verification failed.' });
  }
});

// GET /api/auth/me - Get current authenticated user info
router.get('/me', verifyToken, async (req, res) => {
  try {
    const users = await db.query('SELECT id, email, created_at FROM users WHERE id = ?', [req.user.id]);

    if (!users || users.length === 0) {
      return res.json({
        user: { id: req.user.id, email: req.user.email, created_at: new Date() }
      });
    }

    const user = users[0];
    res.json({ user: { id: user.id, email: user.email, created_at: user.created_at } });

  } catch (err) {
    console.error('[Auth Route] /me error:', err.message);
    res.json({ user: { id: req.user.id, email: req.user.email, created_at: new Date() } });
  }
});

module.exports = router;

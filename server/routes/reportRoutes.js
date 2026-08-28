const express = require('express');
const { verifyToken } = require('../middleware/auth');
const db = require('../config/mysql');

const router = express.Router();

// GET /api/reports - Fetch history of logged threat scans for authenticated user
router.get('/', verifyToken, async (req, res) => {
  try {
    const reports = await db.query(
      'SELECT id, type, input_content, overall_score, classification, created_at FROM threat_reports WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json({ reports });
  } catch (error) {
    console.error('[Report Route] History fetch error:', error);
    res.status(500).json({ error: 'Failed to retrieve scan history.' });
  }
});

// GET /api/reports/:id - Fetch single detailed report with individual agent logs
router.get('/:id', verifyToken, async (req, res) => {
  const reportId = req.params.id;
  try {
    const reports = await db.query(
      'SELECT * FROM threat_reports WHERE id = ? AND user_id = ?',
      [reportId, req.user.id]
    );
    
    const report = reports[0];
    if (!report) {
      return res.status(404).json({ error: 'Threat report not found.' });
    }

    const agentLogs = await db.query(
      'SELECT id, agent_name, score, status, details, created_at FROM agent_logs WHERE report_id = ?',
      [reportId]
    );

    res.json({
      report,
      agentLogs
    });

  } catch (error) {
    console.error('[Report Route] Details fetch error:', error);
    res.status(500).json({ error: 'Failed to retrieve report audits.' });
  }
});

// GET /api/reports/platforms/scan - Connected OAuth Platforms Scanner
// Checks for public credentials exposures (Have I Been Pwned simulator)
router.get('/platforms/scan', verifyToken, async (req, res) => {
  const userId = req.user.id;
  const userEmail = req.user.email;

  // Static mock exposures list mimicking HIBP response structures
  const breachSimulations = {
    'Gmail': {
      status: 'Breached',
      breachCount: 2,
      details: JSON.stringify([
        { source: 'Canva Data Leak (2019)', compromisedData: ['Emails', 'Passwords', 'Names'] },
        { source: 'Adobe Customer Data Disclosure (2013)', compromisedData: ['Hashed Passwords', 'Passwords Hints'] }
      ])
    },
    'LinkedIn': {
      status: 'Breached',
      breachCount: 1,
      details: JSON.stringify([
        { source: 'LinkedIn DB Dump (2021)', compromisedData: ['Professional Profiles', 'Emails', 'Salts'] }
      ])
    },
    'Facebook': {
      status: 'Safe',
      breachCount: 0,
      details: JSON.stringify([])
    },
    'PayPal': {
      status: 'Safe',
      breachCount: 0,
      details: JSON.stringify([])
    }
  };

  try {
    let scannedOutputs = [];

    for (const [platform, mockData] of Object.entries(breachSimulations)) {
      // Simulate real processing lag
      // Execute REPLACE INTO / INSERT IGNORE update to log breach profiles
      await db.query(
        `REPLACE INTO linked_platforms (user_id, platform_name, email_username, status, breach_count, breach_details)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, platform, userEmail, mockData.status, mockData.breachCount, mockData.details]
      );

      scannedOutputs.push({
        platform,
        email: userEmail,
        status: mockData.status,
        breachCount: mockData.breachCount,
        details: JSON.parse(mockData.details)
      });
    }

    res.json({
      message: 'Linked platforms scanning complete.',
      platforms: scannedOutputs
    });

  } catch (error) {
    console.error('[Platforms Route] Scan error:', error);
    res.status(500).json({ error: 'Failed to complete linked accounts security scan.' });
  }
});

// GET /api/reports/platforms/list - Get current user's platform state logs
router.get('/platforms/list', verifyToken, async (req, res) => {
  try {
    const platforms = await db.query(
      'SELECT platform_name as platform, email_username as email, status, breach_count, breach_details FROM linked_platforms WHERE user_id = ?',
      [req.user.id]
    );

    const formatted = platforms.map(p => ({
      platform: p.platform,
      email: p.email,
      status: p.status,
      breachCount: p.breach_count,
      details: JSON.parse(p.breach_details || '[]')
    }));

    res.json({ platforms: formatted });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve linked platforms list.' });
  }
});

module.exports = router;

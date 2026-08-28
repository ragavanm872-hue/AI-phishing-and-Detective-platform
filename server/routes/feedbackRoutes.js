const express = require('express');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/auth');
const db = require('../config/mysql');
const userFeedbackAgent = require('../agents/userFeedbackAgent');

const router = express.Router();

// POST /api/feedback - Register user override feedback
router.post('/', async (req, res) => {
  const { reportId, userFeedback, comments } = req.body;

  if (!reportId || !userFeedback) {
    return res.status(400).json({ error: 'Report ID and feedback classification label are required.' });
  }

  // Optional authentication check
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
      console.warn('[Feedback Route] Token parsing skipped:', err.message);
    }
  }

  try {
    // 1. Log feedback entry to database
    await db.query(
      'INSERT INTO feedback (report_id, user_id, user_feedback, comments) VALUES (?, ?, ?, ?)',
      [reportId, userId, userFeedback, comments || '']
    );

    // 2. Adjust scoring metrics and run User Feedback Agent logic
    const agentResult = await userFeedbackAgent.analyze(
      { input: `report_id:${reportId}`, type: 'message' },
      { reportId, userOverrideLabel: userFeedback, userId }
    );

    res.json({
      message: 'Feedback submitted successfully. Adjusting adaptive security model matrices.',
      feedbackDetails: agentResult.details
    });

  } catch (error) {
    console.error('[Feedback Route] Submission error:', error);
    res.status(500).json({ error: 'Failed to process feedback logs.' });
  }
});

module.exports = router;

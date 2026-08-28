const db = require('../config/mysql');

/**
 * Behavior Analysis Agent
 * Examines user interaction logs, typing anomalies, geolocation shifts, and Linked Platforms vulnerability alerts.
 */
async function analyze(data, context = {}) {
  const { userId } = context;
  let score = 0;
  let status = 'Safe';
  let details = {
    mouseAnomalies: false,
    platformBreachesDetected: 0,
    compromisedAccounts: [],
    geoSessionShift: false
  };

  // If userId is provided, cross-reference their linked platform scan histories for breaches
  if (userId) {
    try {
      const records = await db.query('SELECT * FROM linked_platforms WHERE user_id = ? AND status = "Breached"', [userId]);
      if (records && records.length > 0) {
        details.platformBreachesDetected = records.length;
        details.compromisedAccounts = records.map(r => `${r.platform_name} (${r.email_username})`);
        
        // Accumulate risk score for active platform leaks
        score += Math.min(25 * records.length, 60);
      }
    } catch (dbErr) {
      console.warn('[Behavior Agent] Failed to read linked platforms from DB:', dbErr.message);
    }
  }

  // Simulated telemetry checks (e.g. suspicious navigation behavior)
  const telemetry = context.telemetry || {};
  
  if (telemetry.suspiciousSession) {
    score += 20;
    details.geoSessionShift = true;
  }
  
  if (telemetry.erraticMovements) {
    score += 15;
    details.mouseAnomalies = true;
  }

  score = Math.min(score, 100);

  if (score >= 70) {
    status = 'Malicious';
  } else if (score >= 40) {
    status = 'Phishing';
  } else if (score >= 15) {
    status = 'Suspicious';
  }

  return {
    agentName: 'Behavior Analysis Agent',
    score,
    status,
    details
  };
}

module.exports = { analyze };

const db = require('../config/mysql');

/**
 * Adaptive Learning Agent
 * Evaluates performance metrics, modifies agent scoring weights based on cumulative feedback corrections.
 */
async function analyze(data, context = {}) {
  // Setup default agent weight matrix
  let weights = {
    threatDetectionAgent: 0.15,
    urlInvestigationAgent: 0.25,
    messageAnalysisAgent: 0.20,
    behaviorAnalysisAgent: 0.10,
    threatIntelligenceAgent: 0.20,
    futureThreatPredictionAgent: 0.05,
    realTimeProtectionAgent: 0.05
  };

  let adjustmentApplied = false;
  let adjustmentsLog = [];

  // Try to inspect the feedback table to find mismatch records
  try {
    const feedbackRecords = await db.query(
      `SELECT f.*, r.overall_score, r.classification as orig_class 
       FROM feedback f 
       JOIN threat_reports r ON f.report_id = r.id 
       ORDER BY f.created_at DESC LIMIT 20`
    );

    if (feedbackRecords && feedbackRecords.length > 0) {
      // If user logs feedback proving the threat was safe, reduce sensitivity of top aggressive agents
      feedbackRecords.forEach(record => {
        if (record.user_feedback === 'Safe' && record.orig_class !== 'Safe') {
          // False positive adjustment: penalize high weighting agents slightly
          weights.threatDetectionAgent = Math.max(weights.threatDetectionAgent - 0.01, 0.05);
          weights.urlInvestigationAgent = Math.max(weights.urlInvestigationAgent - 0.02, 0.10);
          weights.messageAnalysisAgent = Math.max(weights.messageAnalysisAgent - 0.02, 0.10);
          adjustmentApplied = true;
          adjustmentsLog.push(`False Positive penalty applied to URL/Message agents due to Report #${record.report_id} feedback`);
        } else if (record.user_feedback !== 'Safe' && record.orig_class === 'Safe') {
          // False negative adjustment: boost weighting of URL and intelligence checkers
          weights.urlInvestigationAgent = Math.min(weights.urlInvestigationAgent + 0.02, 0.35);
          weights.threatIntelligenceAgent = Math.min(weights.threatIntelligenceAgent + 0.02, 0.30);
          adjustmentApplied = true;
          adjustmentsLog.push(`False Negative amplification applied to URL/Intelligence agents due to Report #${record.report_id} feedback`);
        }
      });
      
      // Re-normalize weights to ensure sum is ~1
      const total = Object.values(weights).reduce((a, b) => a + b, 0);
      Object.keys(weights).forEach(k => {
        weights[k] = parseFloat((weights[k] / total).toFixed(3));
      });
    }
  } catch (err) {
    console.warn('[Adaptive Learning Agent] Failed to dynamically adjust weights from DB feedback:', err.message);
  }

  return {
    agentName: 'Adaptive Learning Agent',
    score: 0,
    status: 'Safe',
    details: {
      activeScoringWeights: weights,
      adjustmentApplied,
      adjustmentsLog
    }
  };
}

module.exports = { analyze };

const db = require('../config/mysql');

/**
 * User Feedback Agent
 * Handles and registers human correction feedback, feeding the model weight override parameters.
 */
async function analyze(data, context = {}) {
  const { reportId, userOverrideLabel } = context;
  let status = 'Safe';
  let score = 0;
  let actionTaken = 'No action';

  if (reportId && userOverrideLabel) {
    actionTaken = `Logged human override classification to "${userOverrideLabel}".`;
    
    // Convert label back to estimated score range for adjustment
    if (userOverrideLabel === 'Malicious') score = 90;
    else if (userOverrideLabel === 'Phishing') score = 65;
    else if (userOverrideLabel === 'Suspicious') score = 30;
    else score = 5;

    status = userOverrideLabel;
  }

  return {
    agentName: 'User Feedback Agent',
    score,
    status,
    details: {
      reportId: reportId || 'None',
      actionTaken,
      feedbackApplied: !!userOverrideLabel,
      overriddenLabel: userOverrideLabel || 'None'
    }
  };
}

module.exports = { analyze };

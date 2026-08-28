/**
 * Real-Time Protection Agent
 * Dispatches active warnings when severity is high and intercepts connections.
 */
async function analyze(data, context = {}) {
  const score = context.score || 0;
  const status = context.status || 'Safe';
  let alertBroadcast = false;

  if (score >= 40) {
    // If score is Phishing or Malicious, trigger live threat notification
    alertBroadcast = true;
  }

  return {
    agentName: 'Real-Time Protection Agent',
    score,
    status,
    details: {
      isMonitoringLive: true,
      alertBroadcast,
      incidentSeverity: score >= 70 ? 'CRITICAL' : score >= 40 ? 'WARNING' : 'INFO',
      interceptCode: score >= 40 ? 'SUSPEND_OPERATION' : 'ALLOW_OPERATION'
    }
  };
}

module.exports = { analyze };

/**
 * Automated Response Agent
 * Triggers actions based on threat scores, such as generating UI push notifications, auto-blocking IPs, or proposing firewalls.
 */
async function analyze(data, context = {}) {
  const { score, status } = context; // Consolidated score and status
  let triggeredActions = [];
  let recommendation = 'No action required. Safe item.';
  let securityActionCode = 'ALLOW';

  if (score >= 75) {
    securityActionCode = 'BLOCK_IMMEDIATE';
    recommendation = 'CRITICAL THREAT. Block connection, blacklist URL on router policies, and alert IT security systems.';
    triggeredActions.push('Generated System Block Policy');
    triggeredActions.push('Blacklisted Domain in Host Routing');
    triggeredActions.push('Fired Firebase Instant Administrator push warning');
  } else if (score >= 40) {
    securityActionCode = 'QUARANTINE_WARNING';
    recommendation = 'SUSPICIOUS LINK / PHISHING. Show a warning page, disable link-click navigation, and quarantine mail body.';
    triggeredActions.push('Inserted Safe-Browsing Interceptor Wall');
    triggeredActions.push('Marked mail text with header [CAUTION: SUSPICIOUS]');
  } else if (score >= 15) {
    securityActionCode = 'MONITOR_WARNING';
    recommendation = 'LOW RISK SUSPICION. Flags warning message at bottom of display, continue monitoring details.';
    triggeredActions.push('Registered Background Periodic Monitoring');
  }

  return {
    agentName: 'Automated Response Agent',
    score: score || 0,
    status: status || 'Safe',
    details: {
      actionCode: securityActionCode,
      recommendation,
      actionsTriggered: triggeredActions
    }
  };
}

module.exports = { analyze };

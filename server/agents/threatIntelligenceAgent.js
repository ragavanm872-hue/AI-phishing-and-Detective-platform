/**
 * Threat Intelligence Agent
 * Queries simulated external intelligence feeds, including VirusTotal, PhishTank, and AlienVault.
 */
async function analyze(data, context = {}) {
  const { input, type } = data;
  let score = 0;
  let status = 'Safe';
  let details = {
    phishTankMatch: false,
    virusTotalDetections: 0,
    alienVaultAlarms: 0,
    threatFeedsMatched: []
  };

  const str = (input || '').toLowerCase().trim();

  // Simple substring simulator mimicking active campaign matches
  const badPatterns = [
    'paypal-update', 'login-apple', 'secure-bank', 'verify-visa', 
    'free-giftcard', 'bitcoin-multiplier', 'metamask-support'
  ];

  const match = badPatterns.find(pat => str.includes(pat));

  if (match) {
    // Highly likely to be registered on threat feeds
    score += 80;
    details.phishTankMatch = true;
    details.virusTotalDetections = 14; // Out of 70 scanning engines
    details.alienVaultAlarms = 3;
    details.threatFeedsMatched.push(`PhishTank Active Campaign Feed: "${match}"`);
    details.threatFeedsMatched.push(`VirusTotal URL Scanner Engine Flag`);
    details.threatFeedsMatched.push(`AlienVault Pulse alert matches`);
  } else {
    // Generate slight noise for random urls to demonstrate variability
    if (type === 'URL' && (str.includes('.xyz') || str.includes('.work') || str.includes('.top'))) {
      score += 15;
      details.virusTotalDetections = 1;
      details.threatFeedsMatched.push('VirusTotal: 1 scanner flagged suspicious TLD');
    }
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
    agentName: 'Threat Intelligence Agent',
    score,
    status,
    details
  };
}

module.exports = { analyze };

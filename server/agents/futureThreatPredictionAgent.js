/**
 * Future Threat Prediction Agent
 * Uses predictive heuristics to forecast mutate likelihood, zero-day mutation score, and propagation vectors.
 */
async function analyze(data, context = {}) {
  const { input, type } = data;
  let score = 0;
  let status = 'Safe';
  let details = {
    mutationProbability: 'Low',
    propagationVector: 'Direct Email',
    emergingTrendCorrelation: false,
    zeroDayMutationRisk: 0
  };

  const text = (input || '').toLowerCase();

  // 1. Emerging Trend checks
  // Modern trends: AI-generated text, crypto drainers, webhook spoofing, passkey phishing
  const emergingKeywords = ['chatgpt', 'ai', 'passkey', 'auth-code', 'mfa-reset', 'authenticator', 'airdrop', 'nft', 'claim reward', 'web3'];
  let trendMatches = 0;
  
  emergingKeywords.forEach(word => {
    if (text.includes(word)) {
      trendMatches++;
    }
  });

  if (trendMatches > 0) {
    details.emergingTrendCorrelation = true;
    details.zeroDayMutationRisk = Math.min(25 * trendMatches, 95);
    details.mutationProbability = 'High';
    score += 45;
    
    if (text.includes('claim') || text.includes('airdrop')) {
      details.propagationVector = 'Social Media / Automated Bots';
    } else {
      details.propagationVector = 'Spear Phishing / MFA Hijack';
    }
  } else {
    // Standard baseline
    details.zeroDayMutationRisk = Math.floor(Math.random() * 20);
    details.mutationProbability = 'Low';
  }

  // Adjust score for general threats
  if (type === 'URL' && (text.includes('redirect') || text.includes('forward') || text.includes('click'))) {
    score += 15;
    details.mutationProbability = 'Medium';
    details.zeroDayMutationRisk = Math.max(details.zeroDayMutationRisk, 40);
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
    agentName: 'Future Threat Prediction Agent',
    score,
    status,
    details
  };
}

module.exports = { analyze };

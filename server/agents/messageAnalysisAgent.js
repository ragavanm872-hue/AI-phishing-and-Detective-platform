/**
 * Message Analysis Agent
 * Analyzes natural language for phishing signs: urgency sentiment, threat coercion, authority impersonation.
 */
async function analyze(data, context = {}) {
  const { input, type } = data;
  let score = 0;
  let status = 'Safe';
  let analysis = {
    urgencyLevel: 'Low',
    sentiment: 'Neutral',
    grammarAnomaliesCount: 0,
    authorityImpersonation: false,
    keywordsMatched: []
  };

  if (type !== 'message') {
    return {
      agentName: 'Message Analysis Agent',
      score: 0,
      status: 'Safe',
      details: { message: 'Input is not textual message content, skipping.' }
    };
  }

  const text = input.trim();
  const lowerText = text.toLowerCase();

  // 1. Urgency detection
  const highUrgency = ['immediate', 'action required', 'within 24 hours', 'within 48 hours', 'right now', 'hurry', 'suspended', 'compromised'];
  const midUrgency = ['update soon', 'verify', 'attention', 'alert', 'important notification'];

  let urgencyScore = 0;
  highUrgency.forEach(w => {
    if (lowerText.includes(w)) {
      urgencyScore += 25;
      analysis.keywordsMatched.push(`High urgency keyword: "${w}"`);
    }
  });
  midUrgency.forEach(w => {
    if (lowerText.includes(w)) {
      urgencyScore += 10;
      analysis.keywordsMatched.push(`Medium urgency keyword: "${w}"`);
    }
  });

  if (urgencyScore >= 40) {
    analysis.urgencyLevel = 'Critical';
    score += 35;
  } else if (urgencyScore >= 15) {
    analysis.urgencyLevel = 'Medium';
    score += 15;
  }

  // 2. Authority Impersonation check
  const brandKeywords = ['paypal', 'irs', 'netflix', 'amazon', 'support team', 'security department', 'administrator', 'system admin', 'bank of america', 'chase'];
  let brandHits = 0;
  brandKeywords.forEach(brand => {
    if (lowerText.includes(brand)) {
      brandHits++;
      analysis.keywordsMatched.push(`Brand matching: "${brand}"`);
    }
  });
  if (brandHits > 0) {
    analysis.authorityImpersonation = true;
    score += 20;
  }

  // 3. Grammar anomalies simulation
  // Many phishing messages have typos, awkward phrasing, or strange spacing
  const grammaticalPhrases = ['kindly click', 'verification of your', 'security of you account', 'dear customer client', 'for prevent block'];
  grammaticalPhrases.forEach(phrase => {
    if (lowerText.includes(phrase)) {
      analysis.grammarAnomaliesCount++;
      analysis.keywordsMatched.push(`Unusual phrasal structure: "${phrase}"`);
    }
  });
  if (analysis.grammarAnomaliesCount > 0) {
    score += 15 * analysis.grammarAnomaliesCount;
  }

  // 4. Sentiment Scoring
  // Phishing sentiment is usually coercive/threatening or overly helpful
  if (lowerText.includes('block') || lowerText.includes('loss') || lowerText.includes('cancel') || lowerText.includes('jail') || lowerText.includes('court')) {
    analysis.sentiment = 'Coercive/Negative';
    score += 15;
  } else if (lowerText.includes('reward') || lowerText.includes('won') || lowerText.includes('gift') || lowerText.includes('bonus')) {
    analysis.sentiment = 'Coercive/Positive (Reward Hook)';
    score += 20;
  } else {
    analysis.sentiment = 'Neutral/Informative';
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
    agentName: 'Message Analysis Agent',
    score,
    status,
    details: analysis
  };
}

module.exports = { analyze };

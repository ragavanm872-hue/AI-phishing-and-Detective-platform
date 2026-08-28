/**
 * Threat Detection Agent
 * Perform rapid initial analysis based on patterns, keywords, and structural formats.
 */
async function analyze(data, context = {}) {
  const { input, type } = data; // type: 'URL' or 'message'
  let score = 0;
  let status = 'Safe';
  let flags = [];

  if (!input) {
    return {
      agentName: 'Threat Detection Agent',
      score: 0,
      status: 'Safe',
      details: { message: 'No input provided for analysis.' }
    };
  }

  if (type === 'URL') {
    const urlStr = input.toLowerCase().trim();
    
    // Check for IP address in place of hostname
    const ipPattern = /^(https?:\/\/)?(\d{1,3}\.){3}\d{1,3}/i;
    if (ipPattern.test(urlStr)) {
      score += 40;
      flags.push('IP address in hostname');
    }

    // Check for highly suspicious phishing terms in domain/path
    const suspiciousSubstrings = [
      'login', 'signin', 'verify', 'update', 'secure', 'account', 'banking',
      'paypal', 'ebay', 'amazon', 'netflix', 'google', 'microsoft', 'apple',
      'recovery', 'billing', 'support', 'checkpoint'
    ];
    
    suspiciousSubstrings.forEach(keyword => {
      if (urlStr.includes(keyword)) {
        score += 15;
        flags.push(`Suspicious keyword match: "${keyword}"`);
      }
    });

    // Check for multiple subdomains or excessive length
    const parts = urlStr.split('.');
    if (parts.length > 4) {
      score += 15;
      flags.push('Excessive subdomain depth');
    }

    if (urlStr.length > 75) {
      score += 10;
      flags.push('Excessive URL length');
    }

  } else {
    // Message Analysis heuristic
    const msgStr = input.toLowerCase().trim();
    
    const urgencyKeywords = ['urgent', 'immediately', 'critical', 'action required', 'suspended', 'blocked', 'unauthorized', 'expire', 'security alert'];
    const credentialKeywords = ['password', 'credential', 'social security', 'ssn', 'pin', 'routing', 'bank account', 'verify details'];
    const greetingKeywords = ['dear customer', 'valued client', 'dear user', 'attention user'];

    urgencyKeywords.forEach(keyword => {
      if (msgStr.includes(keyword)) {
        score += 15;
        flags.push(`Urgency keyword: "${keyword}"`);
      }
    });

    credentialKeywords.forEach(keyword => {
      if (msgStr.includes(keyword)) {
        score += 20;
        flags.push(`Sensitive credential query: "${keyword}"`);
      }
    });

    greetingKeywords.forEach(keyword => {
      if (msgStr.includes(keyword)) {
        score += 10;
        flags.push(`Impersonal phishing greeting: "${keyword}"`);
      }
    });

    // Match links inside the text
    const linkCount = (msgStr.match(/https?:\/\//g) || []).length;
    if (linkCount > 0) {
      score += 10 * linkCount;
      flags.push(`Contains ${linkCount} hyperlink(s)`);
    }
  }

  // Normalize score to maximum of 100
  score = Math.min(score, 100);

  if (score >= 70) {
    status = 'Malicious';
  } else if (score >= 40) {
    status = 'Phishing';
  } else if (score >= 15) {
    status = 'Suspicious';
  }

  return {
    agentName: 'Threat Detection Agent',
    score,
    status,
    details: {
      flags,
      initialAssessment: status,
      confidence: score > 0 ? 85 : 95
    }
  };
}

module.exports = { analyze };

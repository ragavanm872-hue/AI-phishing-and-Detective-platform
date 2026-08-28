/**
 * Evidence & Explanation Agent
 * Consolidates reports from all agents to provide a plain-English explanation behind the threat status (Explainable AI).
 */
async function analyze(data, context = {}) {
  // Receives output results from other agents in context.agentResults
  const results = context.agentResults || [];
  let score = 0;
  let status = 'Safe';
  let evidenceLines = [];
  let keyRiskFactors = [];

  // Filter agents with non-safe statuses or scores > 15
  const flaggedAgents = results.filter(r => r.score > 15 && r.agentName !== 'Risk Analysis Agent' && r.agentName !== 'Evidence & Explanation Agent');

  if (flaggedAgents.length === 0) {
    evidenceLines.push('No suspicious indicators or security flags were triggered. The input matches normal behavior characteristics.');
    status = 'Safe';
  } else {
    flaggedAgents.forEach(agent => {
      score = Math.max(score, agent.score); // Match the highest concern level for explanation reference
      
      if (agent.agentName === 'Threat Detection Agent') {
        const flags = agent.details?.flags || [];
        if (flags.length > 0) {
          keyRiskFactors.push('Initial structural analysis matched known phishing patterns.');
          flags.forEach(f => evidenceLines.push(`[Threat Detection] Flagged: ${f}`));
        }
      }

      if (agent.agentName === 'URL Investigation Agent') {
        const details = agent.details || {};
        if (details.blacklistMatched) {
          keyRiskFactors.push('Domain matches a known phishing blacklist record.');
          evidenceLines.push('[URL investigation] CRITICAL: Domain is flagged on active real-time blacklists.');
        }
        if (!details.dnsResolved && details.domain) {
          keyRiskFactors.push('Domain does not resolve to an active legitimate host.');
          evidenceLines.push('[URL Investigation] WARNING: DNS lookup failed. Domain might be recently registered/parked for attack campaigns.');
        }
        if (details.sslCheck && details.sslCheck.includes('Insecure')) {
          keyRiskFactors.push('Lack of HTTPS / SSL connection.');
          evidenceLines.push('[URL Investigation] Insecure HTTP protocol detected instead of secure HTTPS.');
        }
        if (details.domainAgeDays && details.domainAgeDays < 30) {
          keyRiskFactors.push('Domain registration is extremely recent.');
          evidenceLines.push(`[URL Investigation] Domain age is only ${details.domainAgeDays} days, which is characteristic of burner websites.`);
        }
      }

      if (agent.agentName === 'Message Analysis Agent') {
        const details = agent.details || {};
        if (details.urgencyLevel === 'Critical') {
          keyRiskFactors.push('High-pressure urgency or panic triggers in text.');
          evidenceLines.push('[Message NLP] Critical urgency tone detected, urging instant verification or warning of blocks.');
        }
        if (details.authorityImpersonation) {
          keyRiskFactors.push('Impersonation of trusted institutions/brands.');
          evidenceLines.push('[Message NLP] High probability of brand name spoofing or corporate security division impersonation.');
        }
        if (details.grammarAnomaliesCount > 0) {
          keyRiskFactors.push('Grammatical irregularities or suspicious phrasal structures.');
          evidenceLines.push(`[Message NLP] Flagged ${details.grammarAnomaliesCount} anomalies (e.g. awkward grammar patterns typical of bulk-senders).`);
        }
      }

      if (agent.agentName === 'Behavior Analysis Agent') {
        const details = agent.details || {};
        if (details.platformBreachesDetected > 0) {
          keyRiskFactors.push('User account email matches existing public data breaches.');
          evidenceLines.push(`[Behavior Engine] Connected email scanner detected ${details.platformBreachesDetected} breaches on linked platforms.`);
        }
      }

      if (agent.agentName === 'Threat Intelligence Agent') {
        const details = agent.details || {};
        if (details.threatFeedsMatched && details.threatFeedsMatched.length > 0) {
          keyRiskFactors.push('Threat feeds matches found.');
          details.threatFeedsMatched.forEach(f => evidenceLines.push(`[Threat Intelligence] Feed Flag: ${f}`));
        }
      }
      
      if (agent.agentName === 'Future Threat Prediction Agent') {
        const details = agent.details || {};
        if (details.emergingTrendCorrelation) {
          keyRiskFactors.push('Matches emerging zero-day attack tactics.');
          evidenceLines.push(`[Predictive Engine] Emerging vector detected: Propagation via ${details.propagationVector}. Zero-day mutation risk is calculated at ${details.zeroDayMutationRisk}%.`);
        }
      }
    });
  }

  // Set explanation overall parameters
  if (score >= 70) {
    status = 'Malicious';
  } else if (score >= 40) {
    status = 'Phishing';
  } else if (score >= 15) {
    status = 'Suspicious';
  }

  // Dedup key factors
  const uniqueKeyFactors = [...new Set(keyRiskFactors)];

  return {
    agentName: 'Evidence & Explanation Agent',
    score,
    status,
    details: {
      summary: flaggedAgents.length > 0 
        ? `This input is classified as ${status} due to multiple triggered risk layers. Key risk areas include: ${uniqueKeyFactors.join(', ')}.` 
        : 'The scanned input shows no characteristics of phishing or threat structures. It appears safe for normal use.',
      keyFactors: uniqueKeyFactors,
      evidenceChronology: evidenceLines
    }
  };
}

module.exports = { analyze };

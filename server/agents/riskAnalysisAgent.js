/**
 * Risk Analysis Agent
 * Aggregates all individual agent outputs, applying adaptive weights to output a single unified score (0-100).
 */
async function analyze(data, context = {}) {
  const results = context.agentResults || [];
  const adaptiveWeights = context.weights || {
    threatDetectionAgent: 0.15,
    urlInvestigationAgent: 0.25,
    messageAnalysisAgent: 0.20,
    behaviorAnalysisAgent: 0.10,
    threatIntelligenceAgent: 0.20,
    futureThreatPredictionAgent: 0.05,
    realTimeProtectionAgent: 0.05
  };

  let totalWeight = 0;
  let weightedScoreSum = 0;

  // Key mappings from agent name to weight keys
  const keyMapping = {
    'Threat Detection Agent': 'threatDetectionAgent',
    'URL Investigation Agent': 'urlInvestigationAgent',
    'Message Analysis Agent': 'messageAnalysisAgent',
    'Behavior Analysis Agent': 'behaviorAnalysisAgent',
    'Threat Intelligence Agent': 'threatIntelligenceAgent',
    'Future Threat Prediction Agent': 'futureThreatPredictionAgent',
    'Real-Time Protection Agent': 'realTimeProtectionAgent'
  };

  results.forEach(res => {
    const key = keyMapping[res.agentName];
    if (key && adaptiveWeights[key] !== undefined) {
      weightedScoreSum += res.score * adaptiveWeights[key];
      totalWeight += adaptiveWeights[key];
    }
  });

  // Calculate final score. Normalize against the total weight checked
  let finalScore = totalWeight > 0 ? (weightedScoreSum / totalWeight) : 0;
  
  // Clean floating point errors, round to integer
  finalScore = Math.min(Math.max(Math.round(finalScore), 0), 100);

  let finalStatus = 'Safe';
  if (finalScore >= 70) {
    finalStatus = 'Malicious';
  } else if (finalScore >= 40) {
    finalStatus = 'Phishing';
  } else if (finalScore >= 15) {
    finalStatus = 'Suspicious';
  }

  return {
    agentName: 'Risk Analysis Agent',
    score: finalScore,
    status: finalStatus,
    details: {
      appliedWeights: adaptiveWeights,
      calculatedSum: weightedScoreSum,
      normalizedTotalWeight: totalWeight
    }
  };
}

module.exports = { analyze };

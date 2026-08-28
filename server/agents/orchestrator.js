const threatDetectionAgent = require('./threatDetectionAgent');
const urlInvestigationAgent = require('./urlInvestigationAgent');
const messageAnalysisAgent = require('./messageAnalysisAgent');
const behaviorAnalysisAgent = require('./behaviorAnalysisAgent');
const threatIntelligenceAgent = require('./threatIntelligenceAgent');
const futureThreatPredictionAgent = require('./futureThreatPredictionAgent');
const realTimeProtectionAgent = require('./realTimeProtectionAgent');
const adaptiveLearningAgent = require('./adaptiveLearningAgent');
const riskAnalysisAgent = require('./riskAnalysisAgent');
const evidenceExplanationAgent = require('./evidenceExplanationAgent');
const automatedResponseAgent = require('./automatedResponseAgent');
const continuousMonitoringAgent = require('./continuousMonitoringAgent');
const incidentReportAgent = require('./incidentReportAgent');
const userFeedbackAgent = require('./userFeedbackAgent');

/**
 * Multi-Agent Coordinator (Orchestrator)
 * Performs parallel execution of upstream analysis agents, computes aggregate indices,
 * runs downstream reporter/remediation agents, and yields the final verdict payload.
 */
async function coordinate(data, context = {}) {
  const { input, type } = data;
  console.log(`[Orchestrator] Beginning analysis on input type: ${type}`);

  // Step 1: Execute primary analysis agents in parallel
  const primaryAgents = [
    threatDetectionAgent.analyze(data, context),
    urlInvestigationAgent.analyze(data, context),
    messageAnalysisAgent.analyze(data, context),
    behaviorAnalysisAgent.analyze(data, context),
    threatIntelligenceAgent.analyze(data, context),
    futureThreatPredictionAgent.analyze(data, context),
    realTimeProtectionAgent.analyze(data, context)
  ];

  const primaryResults = await Promise.all(primaryAgents);
  console.log(`[Orchestrator] Primary analysis complete. Found ${primaryResults.length} agent outputs.`);

  // Step 2: Run Adaptive Learning to get dynamic weight adjustments
  const learnerResult = await adaptiveLearningAgent.analyze(data, context);
  const activeWeights = learnerResult.details.activeScoringWeights;

  // Step 3: Run Risk Analysis Agent to aggregate scores
  const riskResult = await riskAnalysisAgent.analyze(data, {
    agentResults: primaryResults,
    weights: activeWeights
  });

  const finalScore = riskResult.score;
  const finalStatus = riskResult.status;

  // Step 4: Run downstream agents that depend on the final risk consensus
  const contextForDownstream = {
    ...context,
    score: finalScore,
    status: finalStatus,
    agentResults: [...primaryResults, learnerResult, riskResult],
    weights: activeWeights
  };

  const downstreamAgents = [
    evidenceExplanationAgent.analyze(data, contextForDownstream),
    automatedResponseAgent.analyze(data, contextForDownstream),
    continuousMonitoringAgent.analyze(data, contextForDownstream),
    incidentReportAgent.analyze(data, contextForDownstream),
    userFeedbackAgent.analyze(data, contextForDownstream)
  ];

  const downstreamResults = await Promise.all(downstreamAgents);

  // Combine all results (14 agents + orchestrator = 15 modules in the platform stack)
  const allAgentLogs = [
    ...primaryResults,
    learnerResult,
    riskResult,
    ...downstreamResults
  ];

  // Extract critical downstream helper payloads
  const explanationOutput = downstreamResults.find(r => r.agentName === 'Evidence & Explanation Agent');
  const responseOutput = downstreamResults.find(r => r.agentName === 'Automated Response Agent');
  const reportOutput = downstreamResults.find(r => r.agentName === 'Incident Report Agent');

  console.log(`[Orchestrator] Completed agent chain coordination. Final score: ${finalScore}/100 [${finalStatus}]`);

  return {
    score: finalScore,
    classification: finalStatus,
    explanation: explanationOutput ? explanationOutput.details.summary : 'No explanation compiled.',
    evidenceFactors: explanationOutput ? explanationOutput.details.keyFactors : [],
    evidenceChronology: explanationOutput ? explanationOutput.details.evidenceChronology : [],
    recommendation: responseOutput ? responseOutput.details.recommendation : '',
    actionTaken: responseOutput ? responseOutput.details.actionsTriggered : [],
    reportMarkdown: reportOutput ? reportOutput.details.reportSummary : '',
    agentLogs: allAgentLogs
  };
}

module.exports = { coordinate };

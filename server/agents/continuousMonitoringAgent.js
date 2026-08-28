/**
 * Continuous Monitoring Agent
 * Simulates background cron logic scheduling periodic re-assessments of threat reports.
 */
async function analyze(data, context = {}) {
  const { input, type } = data;
  const { reportId } = context;
  
  let checkIntervalHours = 24; // default monitoring sweep
  let monitorStatus = 'Idle';
  let nextCheckDate = new Date();

  // If score is high/suspicious, monitor more frequently to check if it's taken down
  const score = context.score || 0;
  if (score >= 40) {
    checkIntervalHours = 4; // Check every 4 hours for take-down confirmation
    monitorStatus = 'Active Watch';
  } else if (score >= 15) {
    checkIntervalHours = 12;
    monitorStatus = 'Moderate Watch';
  }

  nextCheckDate.setHours(nextCheckDate.getHours() + checkIntervalHours);

  return {
    agentName: 'Continuous Monitoring Agent',
    score: score,
    status: context.status || 'Safe',
    details: {
      reportId: reportId || 'Draft',
      monitorStatus,
      checkIntervalHours,
      nextScheduledRecheck: nextCheckDate.toISOString(),
      monitoringTarget: type === 'URL' ? 'DNS/SSL Certificate State' : 'Threat Intelligence Campaign Feeds'
    }
  };
}

module.exports = { analyze };

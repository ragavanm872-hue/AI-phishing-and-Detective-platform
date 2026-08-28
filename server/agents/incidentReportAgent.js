/**
 * Incident Report Agent
 * Automatically generates a structured executive and technical markdown-formatted threat report.
 */
async function analyze(data, context = {}) {
  const { input, type } = data;
  const { score, status, agentResults } = context;

  const timestamp = new Date().toISOString();
  
  // Build markdown structure
  let reportBody = `
# INCIDENT RISK REPORT
**Report ID**: TR-${Math.floor(Math.random() * 90000) + 10000}
**Timestamp**: ${timestamp}
**Target Scanner Input**: \`${input}\`
**Threat Category Type**: ${type}

## EXECUTIVE SUMMARY
Based on a consensus analysis of 15 specialized agent modules, this asset is categorized as **${status.toUpperCase()}** with an aggregate risk value of **${score}/100**.

### Target Classification: ${status}

## TECHNICAL TELEMETRY ANALYSIS
`;

  if (agentResults) {
    agentResults.forEach(res => {
      if (res.score > 0 && res.agentName !== 'Risk Analysis Agent' && res.agentName !== 'Incident Report Agent') {
        reportBody += `\n* **${res.agentName}** (Risk Score: ${res.score}/100): ${res.status}
  - Details: ${JSON.stringify(res.details)}`;
      }
    });
  }

  reportBody += `

## MITIGATION RECOMMENDATIONS
* **Immediate Actions**: ${score >= 70 ? 'Isolate asset, block navigation links, warn active user directories.' : score >= 40 ? 'Quarantine message body and restrict domain access.' : 'Mark suspicious, add security headers, proceed with caution.'}
* **Long-Term Action**: Retrain detection weights through User Feedback interface if any classification mismatch is detected.
`;

  return {
    agentName: 'Incident Report Agent',
    score: score || 0,
    status: status || 'Safe',
    details: {
      generatedReportId: `TR-${Math.floor(Math.random() * 90000) + 10000}`,
      reportFormat: 'Markdown',
      reportSummary: reportBody
    }
  };
}

module.exports = { analyze };

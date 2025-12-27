/**
 * Diagnosis Report Generator
 *
 * Generates executive summaries, priority lists, and detailed reports
 * Supports JSON, HTML, and Markdown output formats
 */

class DiagnosisReportGenerator {

  /**
   * Generate full diagnosis report
   */
  generateReport(vehicle, diagnoses, format = 'json') {
    const reportData = this.buildReportData(vehicle, diagnoses);

    switch (format) {
      case 'html':
        return this.toHTML(reportData);
      case 'markdown':
        return this.toMarkdown(reportData);
      default:
        return reportData;
    }
  }

  /**
   * Generate executive summary (one-page overview)
   */
  generateExecutiveSummary(vehicle, diagnoses, format = 'json') {
    const summary = this.buildExecutiveSummary(vehicle, diagnoses);

    switch (format) {
      case 'html':
        return this.executiveSummaryToHTML(summary);
      case 'markdown':
        return this.executiveSummaryToMarkdown(summary);
      default:
        return summary;
    }
  }

  /**
   * Generate priority list for fleet repairs
   */
  generatePriorityList(diagnoses) {
    const fixNow = [];
    const fix30Days = [];
    const fix90Days = [];
    const canDefer = [];
    const notWorthFixing = [];

    diagnoses.forEach(d => {
      const item = {
        vehicle: d.vehicle ? d.vehicle.number : 'Unknown',
        vehicleId: d.vehicleId,
        faultCode: d.faultCode,
        description: d.description,
        severity: d.severity,
        cost: `$${d.fixCostMin}-$${d.fixCostMax}`,
        time: `${d.fixTimeHoursMin}-${d.fixTimeHoursMax} hours`,
        recommendation: d.recommendationText
      };

      switch (d.recommendation) {
        case 'fix_immediately':
          fixNow.push(item);
          break;
        case 'fix_within_30_days':
          fix30Days.push(item);
          break;
        case 'fix_within_90_days':
          fix90Days.push(item);
          break;
        case 'defer':
        case 'monitor':
          canDefer.push(item);
          break;
        case 'not_worth_fixing':
          notWorthFixing.push(item);
          break;
        default:
          canDefer.push(item);
      }
    });

    // Calculate totals
    const calculateTotal = (items) => {
      let minCost = 0, maxCost = 0, minTime = 0, maxTime = 0;
      items.forEach(item => {
        const costMatch = item.cost.match(/\$(\d+)-\$(\d+)/);
        const timeMatch = item.time.match(/(\d+\.?\d*)-(\d+\.?\d*)/);
        if (costMatch) {
          minCost += parseInt(costMatch[1]);
          maxCost += parseInt(costMatch[2]);
        }
        if (timeMatch) {
          minTime += parseFloat(timeMatch[1]);
          maxTime += parseFloat(timeMatch[2]);
        }
      });
      return {
        cost: `$${minCost.toLocaleString()}-$${maxCost.toLocaleString()}`,
        time: `${minTime}-${maxTime} hours`
      };
    };

    return {
      generated_at: new Date().toISOString(),
      fix_immediately: {
        count: fixNow.length,
        items: fixNow,
        totals: calculateTotal(fixNow)
      },
      fix_within_30_days: {
        count: fix30Days.length,
        items: fix30Days,
        totals: calculateTotal(fix30Days)
      },
      fix_within_90_days: {
        count: fix90Days.length,
        items: fix90Days,
        totals: calculateTotal(fix90Days)
      },
      can_defer: {
        count: canDefer.length,
        items: canDefer,
        totals: calculateTotal(canDefer)
      },
      not_worth_fixing: {
        count: notWorthFixing.length,
        items: notWorthFixing,
        totals: calculateTotal(notWorthFixing)
      },
      grand_total: calculateTotal([...fixNow, ...fix30Days, ...fix90Days, ...canDefer])
    };
  }

  /**
   * Build report data structure
   */
  buildReportData(vehicle, diagnoses) {
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
    const sorted = [...diagnoses].sort((a, b) =>
      (severityOrder[a.severity] || 5) - (severityOrder[b.severity] || 5)
    );

    let totalCostMin = 0, totalCostMax = 0;
    let totalTimeMin = 0, totalTimeMax = 0;
    const severityCounts = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };

    sorted.forEach(d => {
      totalCostMin += parseFloat(d.fixCostMin) || 0;
      totalCostMax += parseFloat(d.fixCostMax) || 0;
      totalTimeMin += parseFloat(d.fixTimeHoursMin) || 0;
      totalTimeMax += parseFloat(d.fixTimeHoursMax) || 0;
      if (severityCounts[d.severity] !== undefined) {
        severityCounts[d.severity]++;
      }
    });

    const vehicleAge = vehicle.year ? new Date().getFullYear() - vehicle.year : 0;

    return {
      report_date: new Date().toISOString(),
      vehicle: {
        id: vehicle.id,
        number: vehicle.number,
        type: vehicle.type,
        year: vehicle.year,
        make: vehicle.make,
        model: vehicle.model,
        mileage: vehicle.mileage,
        age_years: vehicleAge,
        health_score: vehicle.healthScore
      },
      summary: {
        total_faults: diagnoses.length,
        severity_breakdown: severityCounts,
        total_repair_cost: {
          min: totalCostMin,
          max: totalCostMax,
          formatted: `$${totalCostMin.toLocaleString()}-$${totalCostMax.toLocaleString()}`
        },
        total_repair_time: {
          min: totalTimeMin,
          max: totalTimeMax,
          formatted: `${totalTimeMin}-${totalTimeMax} hours`
        }
      },
      diagnoses: sorted.map(d => ({
        fault_code: d.faultCode,
        description: d.description,
        severity: d.severity,
        probable_cause: d.probableCause,
        root_cause: d.rootCause,
        symptoms: d.symptoms,
        cost: `$${d.fixCostMin}-$${d.fixCostMax}`,
        time: `${d.fixTimeHoursMin}-${d.fixTimeHoursMax} hours`,
        skill_level: d.skillLevel,
        diy_possible: d.diyPossible,
        parts_required: d.partsRequired,
        tools_required: d.toolsRequired,
        recommendation: d.recommendation,
        recommendation_text: d.recommendationText
      }))
    };
  }

  /**
   * Build executive summary data
   */
  buildExecutiveSummary(vehicle, diagnoses) {
    const report = this.buildReportData(vehicle, diagnoses);

    const criticalIssues = diagnoses.filter(d => d.severity === 'critical');
    const highIssues = diagnoses.filter(d => d.severity === 'high');

    // Estimate vehicle value
    const baseValues = { tank_truck: 180000, tractor: 150000, trailer: 50000 };
    let estimatedValue = baseValues[vehicle.type] || 100000;
    const age = vehicle.year ? new Date().getFullYear() - vehicle.year : 10;
    if (age > 3) estimatedValue = estimatedValue * Math.pow(0.9, age - 3);
    if (vehicle.mileage > 500000) estimatedValue *= 0.5;
    else if (vehicle.mileage > 300000) estimatedValue *= 0.7;
    estimatedValue = Math.round(estimatedValue);

    const repairToValue = report.summary.total_repair_cost.max / estimatedValue;

    let recommendation = '';
    let decision = '';

    if (repairToValue > 0.75) {
      decision = 'REPLACE';
      recommendation = 'Repair costs exceed 75% of vehicle value. Replacement recommended.';
    } else if (repairToValue > 0.5) {
      decision = 'EVALUATE';
      recommendation = 'Repair costs significant. Evaluate based on operational needs.';
    } else if (criticalIssues.length > 0) {
      decision = 'REPAIR URGENTLY';
      recommendation = `${criticalIssues.length} critical issue(s) require immediate attention.`;
    } else if (highIssues.length > 0) {
      decision = 'REPAIR SOON';
      recommendation = `${highIssues.length} high-priority issue(s) need attention within 30 days.`;
    } else {
      decision = 'MAINTAIN';
      recommendation = 'No critical issues. Schedule repairs as convenient.';
    }

    return {
      report_date: new Date().toISOString(),
      vehicle: {
        number: vehicle.number,
        description: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
        type: vehicle.type,
        mileage: vehicle.mileage ? vehicle.mileage.toLocaleString() : 'Unknown',
        age: `${age} years`,
        health_score: `${vehicle.healthScore}/100`
      },
      decision: decision,
      recommendation: recommendation,
      financial: {
        estimated_vehicle_value: `$${estimatedValue.toLocaleString()}`,
        total_repair_cost: report.summary.total_repair_cost.formatted,
        repair_to_value_ratio: `${Math.round(repairToValue * 100)}%`,
        repair_time_estimate: report.summary.total_repair_time.formatted
      },
      issue_summary: {
        total: diagnoses.length,
        critical: criticalIssues.length,
        high: highIssues.length,
        medium: report.summary.severity_breakdown.medium,
        low: report.summary.severity_breakdown.low
      },
      top_issues: diagnoses
        .filter(d => d.severity === 'critical' || d.severity === 'high')
        .slice(0, 5)
        .map(d => ({
          code: d.faultCode,
          issue: d.description,
          cost: `$${d.fixCostMin}-$${d.fixCostMax}`
        }))
    };
  }

  /**
   * Convert report to HTML
   */
  toHTML(report) {
    return `<!DOCTYPE html>
<html>
<head>
  <title>Vehicle Diagnosis Report - ${report.vehicle.number}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
    h1 { color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px; }
    h2 { color: #555; margin-top: 30px; }
    table { border-collapse: collapse; width: 100%; margin: 20px 0; }
    th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
    th { background-color: #007bff; color: white; }
    tr:nth-child(even) { background-color: #f9f9f9; }
    .severity-critical { color: #dc3545; font-weight: bold; }
    .severity-high { color: #fd7e14; font-weight: bold; }
    .severity-medium { color: #ffc107; }
    .severity-low { color: #28a745; }
    .summary-box { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
    .cost { font-weight: bold; color: #28a745; }
  </style>
</head>
<body>
  <h1>Vehicle Diagnosis Report</h1>

  <div class="summary-box">
    <h2>Vehicle Information</h2>
    <p><strong>Vehicle:</strong> ${report.vehicle.number} - ${report.vehicle.year} ${report.vehicle.make} ${report.vehicle.model}</p>
    <p><strong>Type:</strong> ${report.vehicle.type}</p>
    <p><strong>Mileage:</strong> ${report.vehicle.mileage ? report.vehicle.mileage.toLocaleString() : 'Unknown'} miles</p>
    <p><strong>Age:</strong> ${report.vehicle.age_years} years</p>
    <p><strong>Health Score:</strong> ${report.vehicle.health_score}/100</p>
  </div>

  <div class="summary-box">
    <h2>Repair Summary</h2>
    <p><strong>Total Issues:</strong> ${report.summary.total_faults}</p>
    <p><strong>Critical:</strong> ${report.summary.severity_breakdown.critical} |
       <strong>High:</strong> ${report.summary.severity_breakdown.high} |
       <strong>Medium:</strong> ${report.summary.severity_breakdown.medium} |
       <strong>Low:</strong> ${report.summary.severity_breakdown.low}</p>
    <p class="cost"><strong>Estimated Total Cost:</strong> ${report.summary.total_repair_cost.formatted}</p>
    <p><strong>Estimated Total Time:</strong> ${report.summary.total_repair_time.formatted}</p>
  </div>

  <h2>Detailed Diagnosis</h2>
  <table>
    <tr>
      <th>Code</th>
      <th>Severity</th>
      <th>Description</th>
      <th>Probable Cause</th>
      <th>Cost</th>
      <th>Time</th>
      <th>Recommendation</th>
    </tr>
    ${report.diagnoses.map(d => `
    <tr>
      <td>${d.fault_code}</td>
      <td class="severity-${d.severity}">${d.severity.toUpperCase()}</td>
      <td>${d.description}</td>
      <td>${d.probable_cause}</td>
      <td>${d.cost}</td>
      <td>${d.time}</td>
      <td>${d.recommendation_text || d.recommendation}</td>
    </tr>
    `).join('')}
  </table>

  <p style="color: #666; font-size: 12px; margin-top: 40px;">
    Generated: ${new Date(report.report_date).toLocaleString()}<br>
    Fox Fuel Fleet Management System - Claude AI Diagnosis
  </p>
</body>
</html>`;
  }

  /**
   * Convert report to Markdown
   */
  toMarkdown(report) {
    let md = `# Vehicle Diagnosis Report\n\n`;
    md += `**Generated:** ${new Date(report.report_date).toLocaleString()}\n\n`;

    md += `## Vehicle Information\n\n`;
    md += `| Property | Value |\n|----------|-------|\n`;
    md += `| Vehicle | ${report.vehicle.number} |\n`;
    md += `| Description | ${report.vehicle.year} ${report.vehicle.make} ${report.vehicle.model} |\n`;
    md += `| Type | ${report.vehicle.type} |\n`;
    md += `| Mileage | ${report.vehicle.mileage ? report.vehicle.mileage.toLocaleString() : 'Unknown'} miles |\n`;
    md += `| Age | ${report.vehicle.age_years} years |\n`;
    md += `| Health Score | ${report.vehicle.health_score}/100 |\n\n`;

    md += `## Repair Summary\n\n`;
    md += `- **Total Issues:** ${report.summary.total_faults}\n`;
    md += `- **Severity:** Critical (${report.summary.severity_breakdown.critical}) | High (${report.summary.severity_breakdown.high}) | Medium (${report.summary.severity_breakdown.medium}) | Low (${report.summary.severity_breakdown.low})\n`;
    md += `- **Estimated Total Cost:** ${report.summary.total_repair_cost.formatted}\n`;
    md += `- **Estimated Total Time:** ${report.summary.total_repair_time.formatted}\n\n`;

    md += `## Detailed Diagnosis\n\n`;
    md += `| Code | Severity | Description | Cost | Recommendation |\n`;
    md += `|------|----------|-------------|------|----------------|\n`;

    report.diagnoses.forEach(d => {
      md += `| ${d.fault_code} | ${d.severity.toUpperCase()} | ${d.description} | ${d.cost} | ${d.recommendation} |\n`;
    });

    md += `\n---\n*Fox Fuel Fleet Management System - Claude AI Diagnosis*\n`;

    return md;
  }

  /**
   * Convert executive summary to HTML
   */
  executiveSummaryToHTML(summary) {
    const decisionColor = {
      'REPLACE': '#dc3545',
      'EVALUATE': '#fd7e14',
      'REPAIR URGENTLY': '#dc3545',
      'REPAIR SOON': '#ffc107',
      'MAINTAIN': '#28a745'
    };

    return `<!DOCTYPE html>
<html>
<head>
  <title>Executive Summary - ${summary.vehicle.number}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; max-width: 800px; }
    h1 { color: #333; text-align: center; }
    .decision-box {
      background: ${decisionColor[summary.decision] || '#007bff'};
      color: white;
      padding: 20px;
      text-align: center;
      font-size: 24px;
      border-radius: 8px;
      margin: 20px 0;
    }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
    .info-box { background: #f8f9fa; padding: 15px; border-radius: 8px; }
    .info-box h3 { margin-top: 0; color: #333; }
    table { width: 100%; border-collapse: collapse; margin: 10px 0; }
    td { padding: 8px; border-bottom: 1px solid #eee; }
    td:first-child { font-weight: bold; width: 40%; }
    .top-issues { background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0; }
  </style>
</head>
<body>
  <h1>EXECUTIVE SUMMARY</h1>
  <h2 style="text-align: center; color: #666;">${summary.vehicle.number} - ${summary.vehicle.description}</h2>

  <div class="decision-box">
    ${summary.decision}
  </div>
  <p style="text-align: center; font-size: 18px;">${summary.recommendation}</p>

  <div class="info-grid">
    <div class="info-box">
      <h3>Vehicle Details</h3>
      <table>
        <tr><td>Type</td><td>${summary.vehicle.type}</td></tr>
        <tr><td>Mileage</td><td>${summary.vehicle.mileage} miles</td></tr>
        <tr><td>Age</td><td>${summary.vehicle.age}</td></tr>
        <tr><td>Health Score</td><td>${summary.vehicle.health_score}</td></tr>
      </table>
    </div>

    <div class="info-box">
      <h3>Financial Analysis</h3>
      <table>
        <tr><td>Vehicle Value</td><td>${summary.financial.estimated_vehicle_value}</td></tr>
        <tr><td>Repair Cost</td><td>${summary.financial.total_repair_cost}</td></tr>
        <tr><td>Cost/Value Ratio</td><td>${summary.financial.repair_to_value_ratio}</td></tr>
        <tr><td>Repair Time</td><td>${summary.financial.repair_time_estimate}</td></tr>
      </table>
    </div>
  </div>

  <div class="info-box">
    <h3>Issue Summary</h3>
    <table>
      <tr>
        <td>Total Issues</td>
        <td>${summary.issue_summary.total}</td>
      </tr>
      <tr>
        <td>Critical</td>
        <td style="color: #dc3545; font-weight: bold;">${summary.issue_summary.critical}</td>
      </tr>
      <tr>
        <td>High Priority</td>
        <td style="color: #fd7e14; font-weight: bold;">${summary.issue_summary.high}</td>
      </tr>
      <tr>
        <td>Medium</td>
        <td>${summary.issue_summary.medium}</td>
      </tr>
      <tr>
        <td>Low</td>
        <td>${summary.issue_summary.low}</td>
      </tr>
    </table>
  </div>

  ${summary.top_issues.length > 0 ? `
  <div class="top-issues">
    <h3>Top Priority Issues</h3>
    <table>
      ${summary.top_issues.map(i => `
      <tr>
        <td>${i.code}</td>
        <td>${i.issue}</td>
        <td style="text-align: right;">${i.cost}</td>
      </tr>
      `).join('')}
    </table>
  </div>
  ` : ''}

  <p style="color: #666; font-size: 12px; text-align: center; margin-top: 40px;">
    Generated: ${new Date(summary.report_date).toLocaleString()}<br>
    Fox Fuel Fleet Management - Claude AI Diagnosis
  </p>
</body>
</html>`;
  }

  /**
   * Convert executive summary to Markdown
   */
  executiveSummaryToMarkdown(summary) {
    let md = `# EXECUTIVE SUMMARY\n\n`;
    md += `## ${summary.vehicle.number} - ${summary.vehicle.description}\n\n`;
    md += `---\n\n`;
    md += `## DECISION: ${summary.decision}\n\n`;
    md += `**${summary.recommendation}**\n\n`;

    md += `### Vehicle Details\n`;
    md += `| Property | Value |\n|----------|-------|\n`;
    md += `| Type | ${summary.vehicle.type} |\n`;
    md += `| Mileage | ${summary.vehicle.mileage} miles |\n`;
    md += `| Age | ${summary.vehicle.age} |\n`;
    md += `| Health Score | ${summary.vehicle.health_score} |\n\n`;

    md += `### Financial Analysis\n`;
    md += `| Metric | Value |\n|--------|-------|\n`;
    md += `| Vehicle Value | ${summary.financial.estimated_vehicle_value} |\n`;
    md += `| Repair Cost | ${summary.financial.total_repair_cost} |\n`;
    md += `| Cost/Value Ratio | ${summary.financial.repair_to_value_ratio} |\n`;
    md += `| Repair Time | ${summary.financial.repair_time_estimate} |\n\n`;

    md += `### Issue Summary\n`;
    md += `- **Total:** ${summary.issue_summary.total}\n`;
    md += `- **Critical:** ${summary.issue_summary.critical}\n`;
    md += `- **High:** ${summary.issue_summary.high}\n`;
    md += `- **Medium:** ${summary.issue_summary.medium}\n`;
    md += `- **Low:** ${summary.issue_summary.low}\n\n`;

    if (summary.top_issues.length > 0) {
      md += `### Top Priority Issues\n`;
      md += `| Code | Issue | Cost |\n|------|-------|------|\n`;
      summary.top_issues.forEach(i => {
        md += `| ${i.code} | ${i.issue} | ${i.cost} |\n`;
      });
    }

    md += `\n---\n*Generated: ${new Date(summary.report_date).toLocaleString()}*\n`;

    return md;
  }
}

module.exports = new DiagnosisReportGenerator();

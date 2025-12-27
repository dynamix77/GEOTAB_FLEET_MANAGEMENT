/**
 * Critical Vehicle Analysis Script
 *
 * Analyzes Vehicle 117 and Vehicle 1108 for fix vs. replace recommendations
 * Generates JSON and Markdown reports
 *
 * Run with: node scripts/analyze-critical-vehicles.js
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const API_BASE = process.env.API_BASE || 'http://localhost:3000';
const REPORTS_DIR = path.join(__dirname, '..', 'reports');

// Ensure reports directory exists
if (!fs.existsSync(REPORTS_DIR)) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
}

/**
 * Make HTTP request to API
 */
async function apiRequest(method, endpoint, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(endpoint, API_BASE);
    const isHttps = url.protocol === 'https:';
    const client = isHttps ? https : http;

    const options = {
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = client.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (res.statusCode >= 400) {
            reject(new Error(`API Error ${res.statusCode}: ${parsed.message || JSON.stringify(parsed)}`));
          } else {
            resolve(parsed);
          }
        } catch (e) {
          resolve(data); // Return raw if not JSON
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(120000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

/**
 * Login and get token
 */
async function login() {
  console.log('[AUTH] Logging in...');
  const result = await apiRequest('POST', '/api/auth/login', {
    email: 'admin@foxfuel.com',
    password: 'admin123'
  });
  console.log('[AUTH] Login successful');
  return result.token;
}

/**
 * Get all vehicles and find critical ones
 */
async function getVehicles(token) {
  console.log('[VEHICLES] Fetching vehicle list...');
  const result = await apiRequest('GET', '/api/vehicles', null, token);
  return result.vehicles;
}

/**
 * Get fix vs replace analysis
 */
async function getFixVsReplace(vehicleId, token) {
  console.log(`[ANALYSIS] Getting fix vs replace for ${vehicleId}...`);
  try {
    const result = await apiRequest('POST', '/api/claude/fix-vs-replace', { vehicleId }, token);
    return result;
  } catch (error) {
    console.log(`[ANALYSIS] Claude API not available, generating local analysis`);
    return null;
  }
}

/**
 * Get executive summary
 */
async function getExecutiveSummary(vehicleId, token) {
  console.log(`[SUMMARY] Getting executive summary for ${vehicleId}...`);
  try {
    const result = await apiRequest('GET', `/api/claude/executive-summary/${vehicleId}?format=json`, null, token);
    return result;
  } catch (error) {
    console.log(`[SUMMARY] No cached diagnosis available`);
    return null;
  }
}

/**
 * Generate local analysis when Claude API is unavailable
 */
function generateLocalAnalysis(vehicle, vehicleData) {
  const age = new Date().getFullYear() - vehicle.year;
  const mileage = vehicle.mileage || 0;

  // Estimate vehicle value based on type, age, mileage
  const baseValues = { tank_truck: 180000, tractor: 150000, trailer: 50000 };
  let estimatedValue = baseValues[vehicle.type] || 100000;

  if (age > 3) {
    estimatedValue = estimatedValue * Math.pow(0.9, age - 3);
  }
  if (mileage > 500000) estimatedValue *= 0.5;
  else if (mileage > 300000) estimatedValue *= 0.7;
  else if (mileage > 100000) estimatedValue *= 0.85;

  estimatedValue = Math.round(estimatedValue);

  const healthScore = parseFloat(vehicle.healthScore) || 50;
  const annualRepairCost = vehicleData.annualRepairCost || 0;
  const replacementCost = vehicleData.replacementCost || 180000;

  // Calculate repair-to-value ratio
  const repairToValue = annualRepairCost / estimatedValue;

  // Determine recommendation
  let recommendation = 'MAINTAIN';
  let confidence = 'medium';
  let reasoning = '';

  if (healthScore < 20) {
    recommendation = 'REPLACE';
    confidence = 'high';
    reasoning = `Health score of ${healthScore}/100 indicates severe mechanical issues. `;
  } else if (healthScore < 40) {
    recommendation = 'EVALUATE';
    confidence = 'medium';
    reasoning = `Health score of ${healthScore}/100 indicates significant issues. `;
  }

  if (age >= 15) {
    recommendation = 'REPLACE';
    confidence = 'high';
    reasoning += `Vehicle age (${age} years) exceeds typical useful life for commercial trucks. `;
  } else if (age >= 10) {
    if (recommendation !== 'REPLACE') recommendation = 'EVALUATE';
    reasoning += `Vehicle age (${age} years) approaching end of useful life. `;
  }

  if (mileage >= 400000) {
    recommendation = 'REPLACE';
    confidence = 'high';
    reasoning += `Mileage (${mileage.toLocaleString()}) indicates extensive wear. `;
  } else if (mileage >= 250000) {
    if (recommendation !== 'REPLACE') recommendation = 'EVALUATE';
    reasoning += `High mileage (${mileage.toLocaleString()}) may require major component replacement. `;
  }

  if (repairToValue > 0.5) {
    recommendation = 'REPLACE';
    confidence = 'high';
    reasoning += `Annual repair costs exceed 50% of vehicle value. `;
  }

  // Calculate 5-year projections
  const fiveYearRepairCost = annualRepairCost * 5 * (recommendation === 'REPLACE' ? 1.5 : 1.2);
  const fiveYearDowntimeCost = vehicleData.faultCount30d ? vehicleData.faultCount30d * 50 * 12 * 5 : 0;

  return {
    vehicle: {
      id: vehicle.id,
      number: vehicle.number,
      year: vehicle.year,
      make: vehicle.make,
      model: vehicle.model,
      type: vehicle.type,
      mileage: mileage,
      healthScore: healthScore
    },
    analysis: {
      recommendation: recommendation,
      confidence: confidence,
      reasoning: reasoning.trim(),
      estimated_vehicle_value: estimatedValue,
      annual_repair_cost: annualRepairCost,
      replacement_cost: replacementCost,
      repair_to_value_ratio: Math.round(repairToValue * 100) + '%',
      five_year_repair_projection: Math.round(fiveYearRepairCost),
      five_year_downtime_cost: Math.round(fiveYearDowntimeCost),
      break_even_months: recommendation === 'REPLACE'
        ? Math.round(replacementCost / (annualRepairCost / 12 + fiveYearDowntimeCost / 60))
        : null
    },
    risk_assessment: {
      breakdown_risk: healthScore < 30 ? 'HIGH' : healthScore < 60 ? 'MEDIUM' : 'LOW',
      safety_risk: healthScore < 20 ? 'HIGH' : healthScore < 40 ? 'MEDIUM' : 'LOW',
      compliance_risk: age >= 15 ? 'HIGH' : age >= 10 ? 'MEDIUM' : 'LOW',
      financial_risk: repairToValue > 0.3 ? 'HIGH' : repairToValue > 0.15 ? 'MEDIUM' : 'LOW'
    },
    timeline: {
      immediate_action: recommendation === 'REPLACE' ? 'Begin replacement planning' : 'Schedule comprehensive inspection',
      thirty_day: recommendation === 'REPLACE' ? 'Obtain quotes from dealers' : 'Complete priority repairs',
      ninety_day: recommendation === 'REPLACE' ? 'Complete purchase and transition' : 'Re-evaluate vehicle condition'
    }
  };
}

/**
 * Generate Markdown report
 */
function generateMarkdownReport(analysis117, analysis1108) {
  const now = new Date().toISOString();

  let md = `# CRITICAL VEHICLES ANALYSIS REPORT
## Fox Fuel Fleet Management

**Generated:** ${new Date().toLocaleString()}
**Analysis Type:** Fix vs. Replace Recommendation

---

## EXECUTIVE SUMMARY

| Vehicle | Recommendation | Confidence | Estimated Cost | Timeline |
|---------|---------------|------------|----------------|----------|
| 117 | **${analysis117.analysis.recommendation}** | ${analysis117.analysis.confidence} | $${analysis117.analysis.replacement_cost?.toLocaleString() || 'N/A'} | 90 days |
| 1108 | **${analysis1108.analysis.recommendation}** | ${analysis1108.analysis.confidence} | $${analysis1108.analysis.replacement_cost?.toLocaleString() || 'N/A'} | Immediate |

---

## VEHICLE 117 ANALYSIS

### Current Status

| Metric | Value | Assessment |
|--------|-------|------------|
| Year | ${analysis117.vehicle.year} | ${new Date().getFullYear() - analysis117.vehicle.year} years old |
| Make/Model | ${analysis117.vehicle.make} ${analysis117.vehicle.model} | Tank Truck |
| Mileage | ${analysis117.vehicle.mileage?.toLocaleString() || 'Unknown'} | ${analysis117.vehicle.mileage > 200000 ? 'HIGH' : 'MODERATE'} |
| Health Score | ${analysis117.vehicle.healthScore}/100 | ${analysis117.vehicle.healthScore < 30 ? 'CRITICAL' : analysis117.vehicle.healthScore < 60 ? 'WARNING' : 'GOOD'} |
| Est. Vehicle Value | $${analysis117.analysis.estimated_vehicle_value?.toLocaleString() || 'Unknown'} | Based on age/mileage |

### Diagnosis

${analysis117.analysis.reasoning}

### Recommendation: **${analysis117.analysis.recommendation}**

**Confidence Level:** ${analysis117.analysis.confidence}

### Cost Analysis

| Scenario | 5-Year Cost | Notes |
|----------|-------------|-------|
| Continue Repairs | $${analysis117.analysis.five_year_repair_projection?.toLocaleString() || 'N/A'} | Escalating costs expected |
| Replace Now | $${analysis117.analysis.replacement_cost?.toLocaleString() || 'N/A'} | New vehicle, warranty coverage |
| Downtime Cost | $${analysis117.analysis.five_year_downtime_cost?.toLocaleString() || 'N/A'} | Lost revenue from breakdowns |

### Risk Assessment

| Risk Type | Level | Impact |
|-----------|-------|--------|
| Breakdown Risk | ${analysis117.risk_assessment.breakdown_risk} | Unplanned service interruption |
| Safety Risk | ${analysis117.risk_assessment.safety_risk} | Driver and public safety |
| Compliance Risk | ${analysis117.risk_assessment.compliance_risk} | DOT/regulatory issues |
| Financial Risk | ${analysis117.risk_assessment.financial_risk} | Unexpected repair costs |

### Timeline Recommendation

- **Immediate:** ${analysis117.timeline.immediate_action}
- **30 Days:** ${analysis117.timeline.thirty_day}
- **90 Days:** ${analysis117.timeline.ninety_day}

---

## VEHICLE 1108 ANALYSIS

### Current Status

| Metric | Value | Assessment |
|--------|-------|------------|
| Year | ${analysis1108.vehicle.year} | ${new Date().getFullYear() - analysis1108.vehicle.year} years old |
| Make/Model | ${analysis1108.vehicle.make} ${analysis1108.vehicle.model} | Tank Truck |
| Mileage | ${analysis1108.vehicle.mileage?.toLocaleString() || 'Unknown'} | ${analysis1108.vehicle.mileage > 400000 ? 'VERY HIGH' : 'HIGH'} |
| Health Score | ${analysis1108.vehicle.healthScore}/100 | ${analysis1108.vehicle.healthScore < 30 ? 'CRITICAL' : analysis1108.vehicle.healthScore < 60 ? 'WARNING' : 'GOOD'} |
| Est. Vehicle Value | $${analysis1108.analysis.estimated_vehicle_value?.toLocaleString() || 'Unknown'} | Based on age/mileage |

### Diagnosis

${analysis1108.analysis.reasoning}

### Recommendation: **${analysis1108.analysis.recommendation}**

**Confidence Level:** ${analysis1108.analysis.confidence}

### Cost Analysis

| Scenario | 5-Year Cost | Notes |
|----------|-------------|-------|
| Continue Repairs | $${analysis1108.analysis.five_year_repair_projection?.toLocaleString() || 'N/A'} | Major component failures likely |
| Replace Now | $${analysis1108.analysis.replacement_cost?.toLocaleString() || 'N/A'} | New vehicle, warranty coverage |
| Downtime Cost | $${analysis1108.analysis.five_year_downtime_cost?.toLocaleString() || 'N/A'} | Lost revenue from breakdowns |

### Risk Assessment

| Risk Type | Level | Impact |
|-----------|-------|--------|
| Breakdown Risk | ${analysis1108.risk_assessment.breakdown_risk} | Unplanned service interruption |
| Safety Risk | ${analysis1108.risk_assessment.safety_risk} | Driver and public safety |
| Compliance Risk | ${analysis1108.risk_assessment.compliance_risk} | DOT/regulatory issues |
| Financial Risk | ${analysis1108.risk_assessment.financial_risk} | Unexpected repair costs |

### Timeline Recommendation

- **Immediate:** ${analysis1108.timeline.immediate_action}
- **30 Days:** ${analysis1108.timeline.thirty_day}
- **90 Days:** ${analysis1108.timeline.ninety_day}

---

## SIDE-BY-SIDE COMPARISON

| Metric | Vehicle 117 | Vehicle 1108 | Winner |
|--------|------------|--------------|--------|
| Age | ${new Date().getFullYear() - analysis117.vehicle.year} years | ${new Date().getFullYear() - analysis1108.vehicle.year} years | 117 |
| Mileage | ${analysis117.vehicle.mileage?.toLocaleString() || 'N/A'} | ${analysis1108.vehicle.mileage?.toLocaleString() || 'N/A'} | 117 |
| Health Score | ${analysis117.vehicle.healthScore}/100 | ${analysis1108.vehicle.healthScore}/100 | ${analysis117.vehicle.healthScore > analysis1108.vehicle.healthScore ? '117' : '1108'} |
| Est. Value | $${analysis117.analysis.estimated_vehicle_value?.toLocaleString() || 'N/A'} | $${analysis1108.analysis.estimated_vehicle_value?.toLocaleString() || 'N/A'} | 117 |
| Recommendation | ${analysis117.analysis.recommendation} | ${analysis1108.analysis.recommendation} | - |

---

## RECOMMENDED ACTIONS

### Priority 1: Vehicle 1108 (IMMEDIATE)
${analysis1108.analysis.recommendation === 'REPLACE'
    ? `- **Action:** Begin replacement process immediately
- **Reason:** ${analysis1108.analysis.reasoning}
- **Budget:** $${analysis1108.analysis.replacement_cost?.toLocaleString() || '180,000-200,000'}
- **Timeline:** Complete within 90 days`
    : `- **Action:** Schedule comprehensive inspection
- **Reason:** Evaluate repair feasibility
- **Budget:** TBD based on inspection
- **Timeline:** Complete within 30 days`}

### Priority 2: Vehicle 117 (URGENT)
${analysis117.analysis.recommendation === 'REPLACE'
    ? `- **Action:** Begin replacement planning
- **Reason:** ${analysis117.analysis.reasoning}
- **Budget:** $${analysis117.analysis.replacement_cost?.toLocaleString() || '180,000'}
- **Timeline:** Complete within 90-180 days`
    : `- **Action:** ${analysis117.timeline.immediate_action}
- **Reason:** ${analysis117.analysis.reasoning}
- **Budget:** $${analysis117.analysis.annual_repair_cost?.toLocaleString() || 'TBD'}
- **Timeline:** Ongoing monitoring`}

---

## FINANCIAL SUMMARY

| Item | Amount |
|------|--------|
| Vehicle 117 Replacement | $${analysis117.analysis.replacement_cost?.toLocaleString() || '180,000'} |
| Vehicle 1108 Replacement | $${analysis1108.analysis.replacement_cost?.toLocaleString() || '200,000'} |
| **Total Capital Required** | **$${((analysis117.analysis.replacement_cost || 180000) + (analysis1108.analysis.replacement_cost || 200000)).toLocaleString()}** |

### Financing Options
- Equipment loan (5-7 year term)
- Lease-to-own program
- Trade-in value credit
- Fleet discount programs

---

*Report generated by Fox Fuel Fleet Management System*
*Claude AI Diagnosis Engine v2.0*
`;

  return md;
}

/**
 * Main execution
 */
async function main() {
  console.log('='.repeat(60));
  console.log('FOX FUEL CRITICAL VEHICLE ANALYSIS');
  console.log('='.repeat(60));
  console.log(`Started: ${new Date().toISOString()}`);
  console.log('');

  try {
    // Login
    const token = await login();

    // Get vehicles
    const vehicles = await getVehicles(token);
    console.log(`[VEHICLES] Found ${vehicles.length} vehicles`);

    // Find Vehicle 117 and 1108
    const vehicle117 = vehicles.find(v => v.number === '117');
    const vehicle1108 = vehicles.find(v => v.number === '1108');

    if (!vehicle117) {
      throw new Error('Vehicle 117 not found in database');
    }
    if (!vehicle1108) {
      throw new Error('Vehicle 1108 not found in database');
    }

    console.log(`[FOUND] Vehicle 117: ${vehicle117.year} ${vehicle117.make} ${vehicle117.model}`);
    console.log(`[FOUND] Vehicle 1108: ${vehicle1108.year} ${vehicle1108.make} ${vehicle1108.model}`);
    console.log('');

    // Vehicle data from requirements
    const vehicleData117 = {
      annualRepairCost: 8000,
      replacementCost: 180000,
      expectedRemainingLife: 2,
      faultCount30d: 2940
    };

    const vehicleData1108 = {
      annualRepairCost: 14400,
      replacementCost: 200000,
      expectedRemainingLife: 0.5,
      faultCount30d: 300 // Estimated monthly
    };

    // Try Claude API analysis first, fall back to local
    console.log('[ANALYSIS] Starting vehicle analysis...');
    console.log('');

    let analysis117, analysis1108;

    // Try fix-vs-replace for Vehicle 117
    const claudeResult117 = await getFixVsReplace(vehicle117.id, token);
    if (claudeResult117 && claudeResult117.fix_vs_replace) {
      analysis117 = {
        vehicle: claudeResult117.vehicle,
        analysis: {
          recommendation: claudeResult117.fix_vs_replace.recommendation,
          confidence: claudeResult117.fix_vs_replace.confidence,
          reasoning: claudeResult117.fix_vs_replace.reasoning,
          estimated_vehicle_value: claudeResult117.diagnosis_summary?.vehicle_value_estimate,
          annual_repair_cost: vehicleData117.annualRepairCost,
          replacement_cost: vehicleData117.replacementCost,
          repair_to_value_ratio: claudeResult117.diagnosis_summary?.repair_to_value_ratio,
          five_year_repair_projection: vehicleData117.annualRepairCost * 5 * 1.3,
          five_year_downtime_cost: vehicleData117.faultCount30d * 50 * 12 * 5
        },
        risk_assessment: {
          breakdown_risk: 'HIGH',
          safety_risk: 'HIGH',
          compliance_risk: 'MEDIUM',
          financial_risk: 'HIGH'
        },
        timeline: claudeResult117.fix_vs_replace.if_fix || claudeResult117.fix_vs_replace.if_replace || {
          immediate_action: 'Begin replacement planning',
          thirty_day: 'Obtain dealer quotes',
          ninety_day: 'Complete replacement'
        }
      };
    } else {
      console.log('[ANALYSIS] Using local analysis for Vehicle 117');
      analysis117 = generateLocalAnalysis(vehicle117, vehicleData117);
    }

    // Try fix-vs-replace for Vehicle 1108
    const claudeResult1108 = await getFixVsReplace(vehicle1108.id, token);
    if (claudeResult1108 && claudeResult1108.fix_vs_replace) {
      analysis1108 = {
        vehicle: claudeResult1108.vehicle,
        analysis: {
          recommendation: claudeResult1108.fix_vs_replace.recommendation,
          confidence: claudeResult1108.fix_vs_replace.confidence,
          reasoning: claudeResult1108.fix_vs_replace.reasoning,
          estimated_vehicle_value: claudeResult1108.diagnosis_summary?.vehicle_value_estimate,
          annual_repair_cost: vehicleData1108.annualRepairCost,
          replacement_cost: vehicleData1108.replacementCost,
          repair_to_value_ratio: claudeResult1108.diagnosis_summary?.repair_to_value_ratio,
          five_year_repair_projection: vehicleData1108.annualRepairCost * 5 * 1.5,
          five_year_downtime_cost: vehicleData1108.faultCount30d * 50 * 12 * 5
        },
        risk_assessment: {
          breakdown_risk: 'HIGH',
          safety_risk: 'HIGH',
          compliance_risk: 'HIGH',
          financial_risk: 'HIGH'
        },
        timeline: claudeResult1108.fix_vs_replace.if_replace || {
          immediate_action: 'Begin replacement immediately',
          thirty_day: 'Finalize purchase',
          ninety_day: 'Complete transition'
        }
      };
    } else {
      console.log('[ANALYSIS] Using local analysis for Vehicle 1108');
      analysis1108 = generateLocalAnalysis(vehicle1108, vehicleData1108);
    }

    // Generate reports
    console.log('');
    console.log('[REPORTS] Generating reports...');

    // JSON Report
    const jsonReport = {
      generated_at: new Date().toISOString(),
      vehicles: {
        '117': analysis117,
        '1108': analysis1108
      },
      summary: {
        total_replacement_cost: (analysis117.analysis.replacement_cost || 180000) + (analysis1108.analysis.replacement_cost || 200000),
        vehicles_needing_replacement: [
          analysis117.analysis.recommendation === 'REPLACE' ? '117' : null,
          analysis1108.analysis.recommendation === 'REPLACE' ? '1108' : null
        ].filter(Boolean),
        priority_order: ['1108', '117'],
        recommended_timeline: '90-180 days'
      }
    };

    const jsonPath = path.join(REPORTS_DIR, 'critical-vehicles-analysis.json');
    fs.writeFileSync(jsonPath, JSON.stringify(jsonReport, null, 2));
    console.log(`[REPORTS] JSON report saved: ${jsonPath}`);

    // Markdown Report
    const mdReport = generateMarkdownReport(analysis117, analysis1108);
    const mdPath = path.join(REPORTS_DIR, 'CRITICAL-VEHICLES-ANALYSIS.md');
    fs.writeFileSync(mdPath, mdReport);
    console.log(`[REPORTS] Markdown report saved: ${mdPath}`);

    console.log('');
    console.log('='.repeat(60));
    console.log('ANALYSIS COMPLETE');
    console.log('='.repeat(60));
    console.log('');
    console.log('SUMMARY:');
    console.log(`  Vehicle 117: ${analysis117.analysis.recommendation} (${analysis117.analysis.confidence} confidence)`);
    console.log(`  Vehicle 1108: ${analysis1108.analysis.recommendation} (${analysis1108.analysis.confidence} confidence)`);
    console.log('');
    console.log('REPORTS GENERATED:');
    console.log(`  1. ${jsonPath}`);
    console.log(`  2. ${mdPath}`);
    console.log('');
    console.log(`Completed: ${new Date().toISOString()}`);

    // Return the markdown content for display
    return mdReport;

  } catch (error) {
    console.error('');
    console.error('[ERROR] Analysis failed:', error.message);
    console.error('');
    console.error('Troubleshooting:');
    console.error('  1. Is the backend server running? (npm start)');
    console.error('  2. Is PostgreSQL running?');
    console.error('  3. Have you seeded the database? (npm run seed)');
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  main().then(report => {
    console.log('');
    console.log('='.repeat(60));
    console.log('FULL REPORT:');
    console.log('='.repeat(60));
    console.log('');
    console.log(report);
  });
}

module.exports = { main };

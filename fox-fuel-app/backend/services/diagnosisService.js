/**
 * Claude AI Diagnosis Service
 *
 * Integrates with Claude API to diagnose vehicle fault codes
 * Includes caching, batch processing, and report generation
 */

const https = require('https');
const { ClaudeDiagnosis, Vehicle, Diagnostic, Scan } = require('../models');
const { Op } = require('sequelize');

const CLAUDE_API_KEY = process.env.CLAUDE_API_KEY;
const CLAUDE_MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-4-20250514';

class DiagnosisService {
  constructor() {
    this.cache = new Map();
  }

  /**
   * Call Claude API with a prompt
   */
  async callClaudeAPI(prompt, systemPrompt = null) {
    return new Promise((resolve, reject) => {
      const messages = [{ role: 'user', content: prompt }];

      const payload = JSON.stringify({
        model: CLAUDE_MODEL,
        max_tokens: 4096,
        system: systemPrompt || this.getSystemPrompt(),
        messages: messages
      });

      const options = {
        hostname: 'api.anthropic.com',
        port: 443,
        path: '/v1/messages',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': CLAUDE_API_KEY,
          'anthropic-version': '2023-06-01'
        }
      };

      const req = https.request(options, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          try {
            const response = JSON.parse(data);
            if (response.error) {
              reject(new Error(`Claude API Error: ${response.error.message}`));
            } else if (response.content && response.content[0]) {
              resolve(response.content[0].text);
            } else {
              reject(new Error('Unexpected Claude API response format'));
            }
          } catch (err) {
            reject(new Error(`Failed to parse Claude response: ${err.message}`));
          }
        });
      });

      req.on('error', (err) => {
        reject(new Error(`Claude API request failed: ${err.message}`));
      });

      req.setTimeout(120000, () => {
        req.destroy();
        reject(new Error('Claude API request timed out'));
      });

      req.write(payload);
      req.end();
    });
  }

  /**
   * System prompt for vehicle diagnostics
   */
  getSystemPrompt() {
    return `You are an expert diesel truck mechanic and fleet maintenance specialist with 30+ years of experience diagnosing commercial vehicles including Freightliner, Peterbilt, Kenworth, and Volvo trucks.

Your expertise includes:
- OBD-II and J1939 fault code interpretation
- Diesel engine diagnostics (Cummins, Detroit, PACCAR)
- Fuel system, aftertreatment (DPF, DEF, SCR), and emissions systems
- Electrical and sensor diagnostics
- Preventive maintenance scheduling
- Cost estimation for parts and labor
- Fix vs. replace analysis for aging fleet vehicles

When analyzing fault codes, you provide:
1. Plain English description of what the code means
2. Root cause analysis (not just symptoms)
3. Severity rating (critical/high/medium/low)
4. Repair cost estimate (parts + labor range)
5. Time to fix estimate (hours)
6. Skill level required (DIY/certified tech/specialized shop/dealer only)
7. Parts and tools needed
8. Whether the issue is safe to drive with
9. Related fault codes that often appear together
10. Recommendation (fix immediately/within 30 days/within 90 days/monitor/defer)

Always respond in valid JSON format when requested.`;
  }

  /**
   * Generate cache key for a fault code + vehicle type
   */
  getCacheKey(faultCode, vehicleType, vehicleMake) {
    return `${faultCode}:${vehicleType}:${vehicleMake}`.toLowerCase();
  }

  /**
   * Check if diagnosis is cached in database
   */
  async getCachedDiagnosis(cacheKey) {
    const cached = await ClaudeDiagnosis.findOne({
      where: { cacheKey }
    });

    if (cached) {
      const age = Date.now() - new Date(cached.diagnosedAt).getTime();
      const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days
      if (age < maxAge) {
        return cached;
      }
    }

    return null;
  }

  /**
   * Diagnose a single fault code
   */
  async diagnoseFaultCode(faultCode, vehicle, count = 1) {
    const cacheKey = this.getCacheKey(faultCode, vehicle.type, vehicle.make);

    // Check cache first
    const cached = await this.getCachedDiagnosis(cacheKey);
    if (cached) {
      console.log(`[DIAGNOSIS] Cache hit for ${faultCode}`);
      return this.formatDiagnosisResult(cached, count);
    }

    console.log(`[DIAGNOSIS] Analyzing ${faultCode} for ${vehicle.make} ${vehicle.model}`);

    const prompt = `Analyze this fault code for a ${vehicle.year} ${vehicle.make} ${vehicle.model} (${vehicle.type.replace('_', ' ')}):

Fault Code: ${faultCode}
Vehicle Mileage: ${vehicle.mileage ? vehicle.mileage.toLocaleString() + ' miles' : 'Unknown'}
Vehicle Age: ${vehicle.year ? new Date().getFullYear() - vehicle.year + ' years' : 'Unknown'}
Occurrence Count: ${count} times in 30 days

Respond in this exact JSON format:
{
  "fault_code": "${faultCode}",
  "description": "Plain English description of what this code means",
  "severity": "critical|high|medium|low",
  "probable_cause": "Most likely cause of this fault",
  "root_cause": "Underlying issue that triggered this",
  "symptoms": "What the driver would notice",
  "fix_cost_min": 100,
  "fix_cost_max": 500,
  "fix_time_hours_min": 1,
  "fix_time_hours_max": 4,
  "skill_level": "diy|certified_tech|specialized_shop|dealer_only",
  "diy_possible": false,
  "parts_required": "List of parts needed",
  "tools_required": "Special tools needed",
  "safe_to_drive": false,
  "related_fault_codes": ["P0xxx", "P0yyy"],
  "recommendation": "fix_immediately|fix_within_30_days|fix_within_90_days|monitor|defer|not_worth_fixing",
  "recommendation_text": "Detailed recommendation explaining why"
}`;

    try {
      const response = await this.callClaudeAPI(prompt);
      const diagnosis = this.parseClaudeResponse(response);

      // Save to database for caching
      const saved = await ClaudeDiagnosis.create({
        vehicleId: vehicle.id,
        faultCode: faultCode,
        faultCount: count,
        description: diagnosis.description,
        severity: diagnosis.severity,
        probableCause: diagnosis.probable_cause,
        rootCause: diagnosis.root_cause,
        symptoms: diagnosis.symptoms,
        fixCostMin: diagnosis.fix_cost_min,
        fixCostMax: diagnosis.fix_cost_max,
        fixTimeHoursMin: diagnosis.fix_time_hours_min,
        fixTimeHoursMax: diagnosis.fix_time_hours_max,
        skillLevel: diagnosis.skill_level,
        diyPossible: diagnosis.diy_possible,
        partsRequired: diagnosis.parts_required,
        toolsRequired: diagnosis.tools_required,
        recommendation: diagnosis.recommendation,
        recommendationText: diagnosis.recommendation_text,
        relatedFaultCodes: JSON.stringify(diagnosis.related_fault_codes || []),
        rawClaudeResponse: response,
        cacheKey: cacheKey
      });

      return this.formatDiagnosisResult(saved, count);
    } catch (error) {
      console.error(`[DIAGNOSIS] Error analyzing ${faultCode}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Parse Claude's JSON response
   */
  parseClaudeResponse(response) {
    try {
      // Extract JSON from response (may have markdown code blocks)
      let jsonStr = response;
      const jsonMatch = response.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonMatch) {
        jsonStr = jsonMatch[1];
      } else {
        // Try to find JSON object directly
        const objMatch = response.match(/\{[\s\S]*\}/);
        if (objMatch) {
          jsonStr = objMatch[0];
        }
      }

      return JSON.parse(jsonStr);
    } catch (error) {
      console.error('[DIAGNOSIS] Failed to parse Claude response:', error.message);
      // Return a default structure
      return {
        description: 'Unable to parse diagnosis',
        severity: 'medium',
        probable_cause: 'Analysis failed',
        root_cause: 'Unknown',
        symptoms: 'Unknown',
        fix_cost_min: 0,
        fix_cost_max: 0,
        fix_time_hours_min: 0,
        fix_time_hours_max: 0,
        skill_level: 'certified_tech',
        diy_possible: false,
        parts_required: 'Unknown',
        tools_required: 'Unknown',
        recommendation: 'monitor',
        recommendation_text: 'Manual review required'
      };
    }
  }

  /**
   * Format diagnosis result for API response
   */
  formatDiagnosisResult(diagnosis, count) {
    return {
      fault_code: diagnosis.faultCode,
      description: diagnosis.description,
      count: count,
      severity: diagnosis.severity,
      probable_cause: diagnosis.probableCause,
      root_cause: diagnosis.rootCause,
      symptoms: diagnosis.symptoms,
      fix_cost: `$${diagnosis.fixCostMin}-$${diagnosis.fixCostMax}`,
      fix_cost_min: parseFloat(diagnosis.fixCostMin) || 0,
      fix_cost_max: parseFloat(diagnosis.fixCostMax) || 0,
      fix_time: `${diagnosis.fixTimeHoursMin}-${diagnosis.fixTimeHoursMax} hours`,
      fix_time_min: parseFloat(diagnosis.fixTimeHoursMin) || 0,
      fix_time_max: parseFloat(diagnosis.fixTimeHoursMax) || 0,
      skill_level: diagnosis.skillLevel,
      diy_possible: diagnosis.diyPossible,
      parts_required: diagnosis.partsRequired,
      tools_required: diagnosis.toolsRequired,
      recommendation: diagnosis.recommendation,
      recommendation_text: diagnosis.recommendationText,
      related_fault_codes: diagnosis.relatedFaultCodes ? JSON.parse(diagnosis.relatedFaultCodes) : []
    };
  }

  /**
   * Batch diagnose multiple fault codes
   */
  async batchDiagnose(faultCodes, vehicle) {
    console.log(`[DIAGNOSIS] Batch processing ${faultCodes.length} unique fault codes`);

    const results = [];
    const errors = [];

    // Group fault codes by frequency
    const codeFrequency = {};
    faultCodes.forEach(code => {
      codeFrequency[code] = (codeFrequency[code] || 0) + 1;
    });

    const uniqueCodes = Object.keys(codeFrequency);
    console.log(`[DIAGNOSIS] ${uniqueCodes.length} unique codes from ${faultCodes.length} total faults`);

    // Process in batches to avoid rate limiting
    const batchSize = 5;
    for (let i = 0; i < uniqueCodes.length; i += batchSize) {
      const batch = uniqueCodes.slice(i, i + batchSize);

      const batchPromises = batch.map(code =>
        this.diagnoseFaultCode(code, vehicle, codeFrequency[code])
          .catch(err => {
            errors.push({ code, error: err.message });
            return null;
          })
      );

      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults.filter(r => r !== null));

      // Small delay between batches to avoid rate limiting
      if (i + batchSize < uniqueCodes.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    return { results, errors };
  }

  /**
   * Get comprehensive vehicle diagnosis
   */
  async diagnoseVehicle(vehicleId) {
    const vehicle = await Vehicle.findByPk(vehicleId, {
      include: [
        { model: Scan, as: 'scans', include: [{ model: Diagnostic, as: 'diagnostics' }] }
      ]
    });

    if (!vehicle) {
      throw new Error(`Vehicle ${vehicleId} not found`);
    }

    // Collect all fault codes from scans
    const faultCodes = [];
    vehicle.scans.forEach(scan => {
      scan.diagnostics.forEach(diag => {
        faultCodes.push(diag.faultCode);
      });
    });

    if (faultCodes.length === 0) {
      return {
        vehicle: {
          id: vehicle.id,
          number: vehicle.number,
          type: vehicle.type,
          year: vehicle.year,
          make: vehicle.make,
          model: vehicle.model,
          mileage: vehicle.mileage,
          healthScore: vehicle.healthScore
        },
        fault_count: 0,
        diagnoses: [],
        summary: {
          fixable: true,
          total_repair_cost_min: 0,
          total_repair_cost_max: 0,
          total_time_min: 0,
          total_time_max: 0,
          recommendation: 'No faults to diagnose'
        }
      };
    }

    const { results, errors } = await this.batchDiagnose(faultCodes, vehicle);

    // Calculate summary
    const summary = this.calculateSummary(results, vehicle);

    return {
      vehicle: {
        id: vehicle.id,
        number: vehicle.number,
        type: vehicle.type,
        year: vehicle.year,
        make: vehicle.make,
        model: vehicle.model,
        mileage: vehicle.mileage,
        healthScore: vehicle.healthScore
      },
      fault_count: faultCodes.length,
      unique_faults: results.length,
      diagnoses: results.sort((a, b) => this.severityRank(b.severity) - this.severityRank(a.severity)),
      errors: errors,
      summary: summary
    };
  }

  /**
   * Diagnose from a list of fault codes (not from database)
   */
  async diagnoseFromList(faultCodes, vehicleId) {
    const vehicle = await Vehicle.findByPk(vehicleId);

    if (!vehicle) {
      throw new Error(`Vehicle ${vehicleId} not found`);
    }

    const { results, errors } = await this.batchDiagnose(faultCodes, vehicle);
    const summary = this.calculateSummary(results, vehicle);

    return {
      vehicle: {
        id: vehicle.id,
        number: vehicle.number,
        type: vehicle.type,
        year: vehicle.year,
        make: vehicle.make,
        model: vehicle.model,
        mileage: vehicle.mileage,
        healthScore: vehicle.healthScore
      },
      fault_count: faultCodes.length,
      unique_faults: results.length,
      diagnoses: results.sort((a, b) => this.severityRank(b.severity) - this.severityRank(a.severity)),
      errors: errors,
      summary: summary
    };
  }

  /**
   * Severity ranking for sorting
   */
  severityRank(severity) {
    const ranks = { critical: 4, high: 3, medium: 2, low: 1, info: 0 };
    return ranks[severity] || 0;
  }

  /**
   * Calculate summary statistics
   */
  calculateSummary(diagnoses, vehicle) {
    let totalCostMin = 0;
    let totalCostMax = 0;
    let totalTimeMin = 0;
    let totalTimeMax = 0;
    let criticalCount = 0;
    let highCount = 0;
    let mediumCount = 0;
    let lowCount = 0;

    const fixNow = [];
    const fix30Days = [];
    const fix90Days = [];
    const canDefer = [];
    const notWorthFixing = [];

    diagnoses.forEach(d => {
      totalCostMin += d.fix_cost_min || 0;
      totalCostMax += d.fix_cost_max || 0;
      totalTimeMin += d.fix_time_min || 0;
      totalTimeMax += d.fix_time_max || 0;

      switch (d.severity) {
        case 'critical': criticalCount++; break;
        case 'high': highCount++; break;
        case 'medium': mediumCount++; break;
        case 'low': lowCount++; break;
      }

      switch (d.recommendation) {
        case 'fix_immediately':
          fixNow.push(d);
          break;
        case 'fix_within_30_days':
          fix30Days.push(d);
          break;
        case 'fix_within_90_days':
          fix90Days.push(d);
          break;
        case 'defer':
        case 'monitor':
          canDefer.push(d);
          break;
        case 'not_worth_fixing':
          notWorthFixing.push(d);
          break;
      }
    });

    // Fix vs Replace analysis
    const vehicleAge = vehicle.year ? new Date().getFullYear() - vehicle.year : 0;
    const estimatedValue = this.estimateVehicleValue(vehicle);
    const repairToValueRatio = totalCostMax / estimatedValue;

    let fixable = true;
    let recommendation = '';

    if (repairToValueRatio > 0.75) {
      fixable = false;
      recommendation = `REPLACE - Repair costs ($${totalCostMin.toLocaleString()}-$${totalCostMax.toLocaleString()}) exceed 75% of vehicle value ($${estimatedValue.toLocaleString()})`;
    } else if (repairToValueRatio > 0.5) {
      recommendation = `EVALUATE - Repair costs significant relative to vehicle value. Consider replacement if additional issues arise.`;
    } else if (criticalCount > 0) {
      recommendation = `REPAIR URGENTLY - ${criticalCount} critical issue(s) require immediate attention`;
    } else if (highCount > 0) {
      recommendation = `REPAIR SOON - ${highCount} high-priority issue(s) should be addressed within 30 days`;
    } else {
      recommendation = `MAINTAIN - Schedule repairs as convenient. No critical issues.`;
    }

    return {
      fixable,
      total_repair_cost: `$${totalCostMin.toLocaleString()}-$${totalCostMax.toLocaleString()}`,
      total_repair_cost_min: totalCostMin,
      total_repair_cost_max: totalCostMax,
      total_time: `${totalTimeMin}-${totalTimeMax} hours`,
      total_time_min: totalTimeMin,
      total_time_max: totalTimeMax,
      severity_breakdown: {
        critical: criticalCount,
        high: highCount,
        medium: mediumCount,
        low: lowCount
      },
      priority_breakdown: {
        fix_immediately: fixNow.length,
        fix_within_30_days: fix30Days.length,
        fix_within_90_days: fix90Days.length,
        can_defer: canDefer.length,
        not_worth_fixing: notWorthFixing.length
      },
      vehicle_value_estimate: estimatedValue,
      repair_to_value_ratio: Math.round(repairToValueRatio * 100) + '%',
      recommendation
    };
  }

  /**
   * Estimate vehicle value based on age, type, mileage
   */
  estimateVehicleValue(vehicle) {
    const baseValues = {
      tank_truck: 180000,
      tractor: 150000,
      trailer: 50000,
      service_truck: 80000
    };

    let value = baseValues[vehicle.type] || 100000;

    // Depreciation by age (roughly 10% per year after first 3 years)
    const age = vehicle.year ? new Date().getFullYear() - vehicle.year : 10;
    if (age > 3) {
      value = value * Math.pow(0.9, age - 3);
    }

    // Mileage adjustment
    if (vehicle.mileage > 500000) {
      value = value * 0.5;
    } else if (vehicle.mileage > 300000) {
      value = value * 0.7;
    } else if (vehicle.mileage > 100000) {
      value = value * 0.85;
    }

    return Math.round(value);
  }

  /**
   * Compare two vehicles: fix vs replace analysis
   */
  async compareVehicles(vehicleId1, vehicleId2) {
    const [diag1, diag2] = await Promise.all([
      this.diagnoseVehicle(vehicleId1),
      this.diagnoseVehicle(vehicleId2)
    ]);

    return {
      comparison: [
        {
          vehicle: diag1.vehicle,
          fault_count: diag1.fault_count,
          total_repair_cost: diag1.summary.total_repair_cost,
          estimated_value: diag1.summary.vehicle_value_estimate,
          repair_to_value_ratio: diag1.summary.repair_to_value_ratio,
          recommendation: diag1.summary.recommendation,
          fixable: diag1.summary.fixable
        },
        {
          vehicle: diag2.vehicle,
          fault_count: diag2.fault_count,
          total_repair_cost: diag2.summary.total_repair_cost,
          estimated_value: diag2.summary.vehicle_value_estimate,
          repair_to_value_ratio: diag2.summary.repair_to_value_ratio,
          recommendation: diag2.summary.recommendation,
          fixable: diag2.summary.fixable
        }
      ],
      full_diagnosis_1: diag1,
      full_diagnosis_2: diag2
    };
  }

  /**
   * Generate fix vs replace recommendation using Claude
   */
  async getFixVsReplaceRecommendation(vehicleId) {
    const diagnosis = await this.diagnoseVehicle(vehicleId);

    const prompt = `Based on this vehicle diagnosis, provide a fix vs replace recommendation:

Vehicle: ${diagnosis.vehicle.year} ${diagnosis.vehicle.make} ${diagnosis.vehicle.model}
Type: ${diagnosis.vehicle.type}
Mileage: ${diagnosis.vehicle.mileage ? diagnosis.vehicle.mileage.toLocaleString() : 'Unknown'} miles
Current Health Score: ${diagnosis.vehicle.healthScore}/100

Fault Analysis:
- Total faults: ${diagnosis.fault_count}
- Unique issues: ${diagnosis.unique_faults}
- Critical: ${diagnosis.summary.severity_breakdown.critical}
- High: ${diagnosis.summary.severity_breakdown.high}
- Medium: ${diagnosis.summary.severity_breakdown.medium}
- Low: ${diagnosis.summary.severity_breakdown.low}

Repair Costs:
- Estimated total: ${diagnosis.summary.total_repair_cost}
- Estimated labor hours: ${diagnosis.summary.total_time}

Vehicle Value:
- Estimated current value: $${diagnosis.summary.vehicle_value_estimate.toLocaleString()}
- Repair to value ratio: ${diagnosis.summary.repair_to_value_ratio}

Replacement cost for similar vehicle: $${this.estimateVehicleValue({ ...diagnosis.vehicle, year: new Date().getFullYear() - 2 }).toLocaleString()} (2-year-old equivalent)

Provide your recommendation in this JSON format:
{
  "recommendation": "FIX|REPLACE|SELL",
  "confidence": "high|medium|low",
  "reasoning": "Detailed explanation",
  "if_fix": {
    "priority_repairs": ["List of must-do repairs"],
    "can_defer": ["List of repairs that can wait"],
    "expected_roi_months": 12,
    "expected_additional_life_years": 3
  },
  "if_replace": {
    "suggested_replacement": "Vehicle type/model suggestion",
    "budget_range": "$X-$Y",
    "timing": "immediately|within_3_months|within_6_months"
  },
  "financial_summary": {
    "repair_total": "$X",
    "annual_maintenance_expected": "$X",
    "replacement_cost": "$X",
    "break_even_months": 24
  }
}`;

    const response = await this.callClaudeAPI(prompt);
    const analysis = this.parseClaudeResponse(response);

    return {
      vehicle: diagnosis.vehicle,
      diagnosis_summary: diagnosis.summary,
      fix_vs_replace: analysis
    };
  }
}

module.exports = new DiagnosisService();

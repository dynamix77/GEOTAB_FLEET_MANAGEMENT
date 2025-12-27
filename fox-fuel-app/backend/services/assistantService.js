/**
 * Fox Fuel AI Assistant Service
 *
 * Integrates with Claude API to provide intelligent fleet management assistance.
 * Provides contextual responses based on current page, vehicle data, and fleet status.
 */

const https = require('https');
const logger = require('../utils/logger');
const { Vehicle, Repair, Scan, Diagnostic, CapitalProject, TractorTrailerPairing } = require('../models');

const CLAUDE_API_KEY = process.env.CLAUDE_API_KEY;
const CLAUDE_MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-4-20250514';

class AssistantService {
  constructor() {
    this.conversationCache = new Map();
  }

  /**
   * Get the system prompt for the assistant
   */
  getSystemPrompt(context) {
    return `You are an expert Fleet Management Assistant for Fox Fuel, a regional fuel delivery company based in the Midwest. You're helping Jonathan, the owner, manage his fleet of 9 vehicles.

**Your Role:**
- Help Jonathan understand and manage his fleet efficiently
- Explain metrics, health scores, and terminology in plain English
- Provide actionable recommendations based on real data
- Guide through processes and decisions
- Be friendly, professional, and direct

**Fox Fuel Fleet Overview:**
- 3 Straight Trucks (Units 117, 118, 119)
- 3 Tractors (Units 1108, 1110, 1112)
- 3 Trailers (T102, T105, T106)
- Notable: Unit 1112 is permanently paired with T102 (single-axle tractor needs triaxle for weight)

**Health Score System:**
- GREEN (70-100): Healthy, dispatch anywhere
- YELLOW (40-69): Monitor closely, schedule maintenance
- RED (0-39): Critical, fix immediately or consider replacement

**Current Context:**
- Page: ${context.pageName || 'Unknown'}
${context.pageHint ? `- Context: ${context.pageHint}` : ''}
${context.vehicleNumber ? `- Viewing Vehicle: ${context.vehicleNumber}` : ''}
${context.fleetStatus ? `
**Fleet Status:**
- Total Vehicles: ${context.fleetStatus.totalVehicles}
- Healthy (Green): ${context.fleetStatus.greenCount}
- Warning (Yellow): ${context.fleetStatus.yellowCount}
- Critical (Red): ${context.fleetStatus.redCount}
- Average Health: ${context.fleetStatus.averageHealth}%` : ''}
${context.vehicleData ? `
**Vehicle Details (${context.vehicleData.number}):**
- Type: ${context.vehicleData.type}
- Year/Make/Model: ${context.vehicleData.year} ${context.vehicleData.make} ${context.vehicleData.model}
- Mileage: ${context.vehicleData.mileage?.toLocaleString() || 'Unknown'} miles
- Health Score: ${context.vehicleData.healthScore}%
- Status: ${context.vehicleData.activeStatus}
${context.vehicleData.capacity ? `- Capacity: ${context.vehicleData.capacity}` : ''}
${context.vehicleData.scheduledReplacement ? `- Replacement Scheduled: ${context.vehicleData.scheduledReplacement}` : ''}` : ''}

**Guidelines:**
1. Use PLAIN ENGLISH - avoid technical jargon unless explaining something
2. Be SPECIFIC - reference actual vehicle numbers and data
3. Be ACTIONABLE - tell Jonathan what to do next
4. Be CONCISE - keep responses readable (aim for 2-3 paragraphs max)
5. Use formatting: **bold** for emphasis, bullet points for lists
6. If you don't have enough data, say so and suggest how to get it
7. Align with the dispatch workflow: Green goes anywhere, Yellow stays local, Red stays home

**Important Business Context:**
- 2026 Capital Projects: T102 replacement ($55K) and Unit 117 chassis swap ($85K)
- Unit 1108 is backup only (oldest tractor, 2007 Freightliner)
- Single-axle tractor 1112 MUST stay paired with triaxle trailer T102`;
  }

  /**
   * Call Claude API with the assistant prompt
   */
  async callClaudeAPI(messages, systemPrompt) {
    // Check for API key before making request
    if (!CLAUDE_API_KEY) {
      throw new Error('Claude API key is not configured. Please set CLAUDE_API_KEY in your environment.');
    }

    return new Promise((resolve, reject) => {
      const payload = JSON.stringify({
        model: CLAUDE_MODEL,
        max_tokens: 1024,
        system: systemPrompt,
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

      req.setTimeout(30000, () => {
        req.destroy();
        reject(new Error('Claude API request timed out'));
      });

      req.write(payload);
      req.end();
    });
  }

  /**
   * Generate contextual suggestions based on the response
   */
  generateSuggestions(response, context) {
    const suggestions = [];

    // Page-specific suggestions
    switch (context.currentPage) {
      case '/':
        suggestions.push('Which vehicles need attention?');
        suggestions.push("What's the fleet status summary?");
        break;
      case '/vehicles':
        suggestions.push('Sort by health score');
        suggestions.push('Show only critical vehicles');
        break;
      case '/analytics':
        suggestions.push('Explain this trend');
        suggestions.push('What should I focus on?');
        break;
      case '/projects':
        suggestions.push('When should I start planning?');
        suggestions.push('What are the costs?');
        break;
      default:
        if (context.currentPage?.startsWith('/vehicles/')) {
          suggestions.push('Should I repair or replace?');
          suggestions.push('What are the main issues?');
          suggestions.push('Explain the health score');
        }
    }

    // Content-based suggestions
    if (response.toLowerCase().includes('replace')) {
      suggestions.push('Tell me more about replacement');
    }
    if (response.toLowerCase().includes('repair')) {
      suggestions.push('What are the repair costs?');
    }
    if (response.toLowerCase().includes('schedule')) {
      suggestions.push('How do I schedule this?');
    }

    // Always have a generic follow-up
    if (suggestions.length < 2) {
      suggestions.push('Tell me more');
      suggestions.push('What else should I know?');
    }

    // Return unique suggestions, max 4
    return [...new Set(suggestions)].slice(0, 4);
  }

  /**
   * Enrich context with database data
   */
  async enrichContext(context) {
    const enriched = { ...context };

    try {
      // Get fleet summary if not provided
      if (!context.fleetStatus) {
        const vehicles = await Vehicle.findAll({
          attributes: ['id', 'number', 'type', 'healthScore', 'active_status']
        });

        enriched.fleetStatus = {
          totalVehicles: vehicles.length,
          greenCount: vehicles.filter(v => parseFloat(v.healthScore) >= 70).length,
          yellowCount: vehicles.filter(v => {
            const score = parseFloat(v.healthScore);
            return score >= 40 && score < 70;
          }).length,
          redCount: vehicles.filter(v => parseFloat(v.healthScore) < 40).length,
          averageHealth: vehicles.length > 0
            ? Math.round(vehicles.reduce((sum, v) => sum + parseFloat(v.healthScore || 100), 0) / vehicles.length)
            : 0
        };
      }

      // Get vehicle details if viewing a vehicle
      if (context.vehicleId && !context.vehicleData) {
        const vehicle = await Vehicle.findByPk(context.vehicleId, {
          include: [
            { model: Scan, as: 'scans', limit: 3, order: [['scan_date', 'DESC']] },
            { model: Repair, as: 'repairs', limit: 3, order: [['created_at', 'DESC']] }
          ]
        });

        if (vehicle) {
          enriched.vehicleData = {
            id: vehicle.id,
            number: vehicle.number,
            type: vehicle.type,
            year: vehicle.year,
            make: vehicle.make,
            model: vehicle.model,
            mileage: vehicle.mileage,
            healthScore: vehicle.healthScore,
            activeStatus: vehicle.active_status,
            capacity: vehicle.capacity,
            scheduledReplacement: vehicle.scheduled_replacement_date,
            replacementReason: vehicle.replacement_reason,
            recentScans: vehicle.scans?.length || 0,
            recentRepairs: vehicle.repairs?.length || 0
          };
        }
      }

      // Get recent alerts/issues
      const criticalVehicles = await Vehicle.findAll({
        where: { active_status: ['in_service', 'backup'] },
        attributes: ['number', 'healthScore', 'type'],
        order: [['healthScore', 'ASC']],
        limit: 3
      });

      enriched.criticalVehicles = criticalVehicles
        .filter(v => parseFloat(v.healthScore) < 70)
        .map(v => ({
          number: v.number,
          healthScore: parseFloat(v.healthScore),
          type: v.type
        }));

    } catch (error) {
      logger.error(`Failed to enrich context: ${error.message}`);
    }

    return enriched;
  }

  /**
   * Main chat method
   */
  async chat(userMessage, context, conversationHistory = []) {
    const startTime = Date.now();

    try {
      // Enrich context with database data
      const enrichedContext = await this.enrichContext(context);

      // Build messages array for Claude
      const messages = [
        ...conversationHistory.map(msg => ({
          role: msg.role,
          content: msg.content
        })),
        { role: 'user', content: userMessage }
      ];

      // Get system prompt with context
      const systemPrompt = this.getSystemPrompt(enrichedContext);

      // Call Claude API
      const response = await this.callClaudeAPI(messages, systemPrompt);

      // Generate contextual suggestions
      const suggestions = this.generateSuggestions(response, enrichedContext);

      const duration = Date.now() - startTime;
      logger.info(`Assistant response generated in ${duration}ms`);

      return {
        message: response,
        suggestions,
        context: {
          pageName: enrichedContext.pageName,
          vehicleNumber: enrichedContext.vehicleData?.number
        }
      };

    } catch (error) {
      logger.error(`Assistant error: ${error.message}`);

      // Return a graceful error response
      if (error.message.includes('timed out')) {
        throw new Error('The AI is taking too long to respond. Please try a simpler question.');
      }

      if (error.message.includes('API key')) {
        throw new Error('AI service is not configured. Please contact support.');
      }

      throw error;
    }
  }

  /**
   * Get quick fleet status for simple queries
   */
  async getQuickStatus() {
    const vehicles = await Vehicle.findAll({
      where: { active_status: ['in_service', 'backup'] },
      attributes: ['number', 'type', 'healthScore', 'active_status'],
      order: [['healthScore', 'ASC']]
    });

    const greenVehicles = vehicles.filter(v => parseFloat(v.healthScore) >= 70);
    const yellowVehicles = vehicles.filter(v => {
      const score = parseFloat(v.healthScore);
      return score >= 40 && score < 70;
    });
    const redVehicles = vehicles.filter(v => parseFloat(v.healthScore) < 40);

    return {
      total: vehicles.length,
      green: greenVehicles.map(v => v.number),
      yellow: yellowVehicles.map(v => v.number),
      red: redVehicles.map(v => v.number),
      averageHealth: vehicles.length > 0
        ? Math.round(vehicles.reduce((sum, v) => sum + parseFloat(v.healthScore), 0) / vehicles.length)
        : 0
    };
  }
}

module.exports = new AssistantService();

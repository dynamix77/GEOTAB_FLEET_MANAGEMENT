/**
 * ML Service Integration
 * Week 7 Implementation
 *
 * Connects to Python ML service for predictive maintenance analytics.
 */

const axios = require('axios');

class MLService {
  constructor() {
    this.mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:5000';
    this.timeout = 30000; // 30 second timeout for ML operations
  }

  /**
   * Check if ML service is available
   */
  async isAvailable() {
    try {
      const response = await axios.get(`${this.mlServiceUrl}/health`, {
        timeout: 5000
      });
      return response.data.status === 'healthy';
    } catch (error) {
      console.error('ML Service health check failed:', error.message);
      return false;
    }
  }

  /**
   * Get predictions for entire fleet
   */
  async getFleetPredictions() {
    try {
      const response = await axios.get(
        `${this.mlServiceUrl}/api/predictions/fleet`,
        { timeout: this.timeout }
      );
      return response.data;
    } catch (error) {
      console.error('ML Service fleet predictions error:', error.message);
      throw new Error(`Failed to get fleet predictions: ${error.message}`);
    }
  }

  /**
   * Get prediction for a specific vehicle
   */
  async getVehiclePrediction(vehicleId) {
    try {
      const response = await axios.get(
        `${this.mlServiceUrl}/api/predictions/vehicle/${vehicleId}`,
        { timeout: this.timeout }
      );
      return response.data;
    } catch (error) {
      console.error(`ML Service vehicle prediction error for ${vehicleId}:`, error.message);
      throw new Error(`Failed to get vehicle prediction: ${error.message}`);
    }
  }

  /**
   * Retrain ML models with latest data
   */
  async retrainModels() {
    try {
      const response = await axios.post(
        `${this.mlServiceUrl}/api/predictions/retrain`,
        {},
        { timeout: 60000 } // 60 second timeout for retraining
      );
      return response.data;
    } catch (error) {
      console.error('ML Service retrain error:', error.message);
      throw new Error(`Failed to retrain models: ${error.message}`);
    }
  }

  /**
   * Get model training metrics
   */
  async getTrainingMetrics() {
    try {
      const response = await axios.get(
        `${this.mlServiceUrl}/api/predictions/metrics`,
        { timeout: this.timeout }
      );
      return response.data;
    } catch (error) {
      console.error('ML Service metrics error:', error.message);
      throw new Error(`Failed to get training metrics: ${error.message}`);
    }
  }

  /**
   * Get quick fleet summary
   */
  async getFleetSummary() {
    try {
      const response = await axios.get(
        `${this.mlServiceUrl}/api/predictions/summary`,
        { timeout: this.timeout }
      );
      return response.data;
    } catch (error) {
      console.error('ML Service summary error:', error.message);
      throw new Error(`Failed to get fleet summary: ${error.message}`);
    }
  }

  /**
   * Get actionable recommendations
   */
  async getRecommendations() {
    try {
      const response = await axios.get(
        `${this.mlServiceUrl}/api/predictions/recommendations`,
        { timeout: this.timeout }
      );
      return response.data;
    } catch (error) {
      console.error('ML Service recommendations error:', error.message);
      throw new Error(`Failed to get recommendations: ${error.message}`);
    }
  }

  /**
   * Generate mock predictions when ML service unavailable
   */
  generateMockPredictions() {
    const mockVehicles = [
      { id: '1', number: '1108', risk: 78, months: 3, action: 'immediate' },
      { id: '2', number: 'T105', risk: 82, months: 2, action: 'immediate' },
      { id: '3', number: '117', risk: 58, months: 8, action: 'next_quarter' },
      { id: '4', number: 'T102', risk: 52, months: 10, action: 'next_quarter' },
      { id: '5', number: '1112', risk: 35, months: 16, action: 'next_year' },
      { id: '6', number: '1109', risk: 42, months: 14, action: 'next_year' },
      { id: '7', number: '1110', risk: 18, months: null, action: 'monitor' },
      { id: '8', number: 'T106', risk: 22, months: null, action: 'monitor' },
      { id: '9', number: '1115', risk: 8, months: null, action: 'monitor' }
    ];

    const predictions = mockVehicles.map(v => ({
      vehicle_id: v.id,
      vehicle_number: v.number,
      failure_risk_score: v.risk,
      months_until_failure: v.months,
      predicted_failure_type: v.risk > 60 ? 'engine' : 'general_wear',
      confidence: 0.85,
      recommended_action: v.action,
      estimated_repair_cost: v.risk * 150 + 2000,
      risk_factors: v.risk > 50
        ? ['High mileage', 'Frequent repairs', 'Low health score']
        : ['Normal wear patterns']
    }));

    const atRisk = predictions.filter(p => p.failure_risk_score > 70).length;
    const highPriority = predictions.filter(p => p.failure_risk_score > 50 && p.failure_risk_score <= 70).length;

    return {
      predictions,
      forecast: {
        forecast_date: new Date().toISOString(),
        total_vehicles: predictions.length,
        at_risk_count: atRisk,
        high_priority_count: highPriority,
        normal_count: predictions.length - atRisk - highPriority,
        predicted_annual_costs: predictions.reduce((sum, p) => sum + p.estimated_repair_cost, 0),
        predicted_replacements_needed: atRisk,
        confidence: 0.85,
        top_risks: predictions.slice(0, 3).map(p => p.vehicle_number)
      },
      generated_at: new Date().toISOString(),
      is_mock: true
    };
  }
}

module.exports = new MLService();

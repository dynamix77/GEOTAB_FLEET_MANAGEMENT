/**
 * Predictions Routes
 * Week 7 Implementation
 *
 * API endpoints for ML-powered predictive maintenance.
 */

const express = require('express');
const router = express.Router();
const mlService = require('../services/mlService');

/**
 * GET /api/predictions/health
 * Check ML service availability
 */
router.get('/health', async (req, res) => {
  try {
    const isAvailable = await mlService.isAvailable();
    res.json({
      ml_service_available: isAvailable,
      ml_service_url: process.env.ML_SERVICE_URL || 'http://localhost:5000',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/predictions/fleet
 * Get predictive analytics for entire fleet
 */
router.get('/fleet', async (req, res) => {
  try {
    // Check if ML service is available
    const isAvailable = await mlService.isAvailable();

    if (isAvailable) {
      const predictions = await mlService.getFleetPredictions();
      res.json(predictions);
    } else {
      // Return mock data if ML service unavailable
      console.warn('ML Service unavailable, using mock predictions');
      const mockPredictions = mlService.generateMockPredictions();
      res.json(mockPredictions);
    }
  } catch (error) {
    console.error('Fleet predictions error:', error.message);

    // Fallback to mock data on error
    try {
      const mockPredictions = mlService.generateMockPredictions();
      res.json(mockPredictions);
    } catch (mockError) {
      res.status(500).json({ error: error.message });
    }
  }
});

/**
 * GET /api/predictions/vehicle/:id
 * Get prediction for specific vehicle
 */
router.get('/vehicle/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const isAvailable = await mlService.isAvailable();

    if (isAvailable) {
      const prediction = await mlService.getVehiclePrediction(id);

      if (prediction.error) {
        return res.status(404).json(prediction);
      }

      res.json(prediction);
    } else {
      // Generate mock prediction for specific vehicle
      const mockPredictions = mlService.generateMockPredictions();
      const vehiclePrediction = mockPredictions.predictions.find(
        p => p.vehicle_id === id || p.vehicle_number === id
      );

      if (vehiclePrediction) {
        res.json({ ...vehiclePrediction, is_mock: true });
      } else {
        res.status(404).json({ error: 'Vehicle not found' });
      }
    }
  } catch (error) {
    console.error('Vehicle prediction error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/predictions/summary
 * Get quick fleet risk summary
 */
router.get('/summary', async (req, res) => {
  try {
    const isAvailable = await mlService.isAvailable();

    if (isAvailable) {
      const summary = await mlService.getFleetSummary();
      res.json(summary);
    } else {
      // Generate mock summary
      const mockPredictions = mlService.generateMockPredictions();
      const predictions = mockPredictions.predictions;
      const avgRisk = predictions.reduce((sum, p) => sum + p.failure_risk_score, 0) / predictions.length;

      res.json({
        total_vehicles: predictions.length,
        average_risk_score: Math.round(avgRisk * 10) / 10,
        at_risk_count: mockPredictions.forecast.at_risk_count,
        high_priority_count: mockPredictions.forecast.high_priority_count,
        immediate_action_needed: predictions.filter(p => p.recommended_action === 'immediate').length,
        predicted_annual_costs: mockPredictions.forecast.predicted_annual_costs,
        top_risks: mockPredictions.forecast.top_risks,
        generated_at: new Date().toISOString(),
        is_mock: true
      });
    }
  } catch (error) {
    console.error('Summary error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/predictions/recommendations
 * Get actionable maintenance recommendations
 */
router.get('/recommendations', async (req, res) => {
  try {
    const isAvailable = await mlService.isAvailable();

    if (isAvailable) {
      const recommendations = await mlService.getRecommendations();
      res.json(recommendations);
    } else {
      // Generate mock recommendations
      const mockPredictions = mlService.generateMockPredictions();
      const predictions = mockPredictions.predictions;

      const recommendations = {
        immediate: [],
        next_quarter: [],
        next_year: [],
        monitor: []
      };

      predictions.forEach(pred => {
        const rec = {
          vehicle_number: pred.vehicle_number,
          risk_score: pred.failure_risk_score,
          predicted_issue: pred.predicted_failure_type,
          estimated_cost: pred.estimated_repair_cost,
          months_until_failure: pred.months_until_failure,
          risk_factors: pred.risk_factors
        };
        recommendations[pred.recommended_action].push(rec);
      });

      res.json({
        recommendations,
        summary: {
          immediate_count: recommendations.immediate.length,
          next_quarter_count: recommendations.next_quarter.length,
          next_year_count: recommendations.next_year.length,
          monitor_count: recommendations.monitor.length
        },
        generated_at: new Date().toISOString(),
        is_mock: true
      });
    }
  } catch (error) {
    console.error('Recommendations error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/predictions/retrain
 * Retrain ML models with latest data
 */
router.post('/retrain', async (req, res) => {
  try {
    const isAvailable = await mlService.isAvailable();

    if (!isAvailable) {
      return res.status(503).json({
        error: 'ML Service unavailable',
        message: 'Cannot retrain models - ML service is not running'
      });
    }

    const result = await mlService.retrainModels();
    res.json(result);
  } catch (error) {
    console.error('Retrain error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/predictions/metrics
 * Get model training metrics
 */
router.get('/metrics', async (req, res) => {
  try {
    const isAvailable = await mlService.isAvailable();

    if (!isAvailable) {
      return res.status(503).json({
        error: 'ML Service unavailable',
        message: 'Cannot get metrics - ML service is not running'
      });
    }

    const metrics = await mlService.getTrainingMetrics();
    res.json(metrics);
  } catch (error) {
    console.error('Metrics error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

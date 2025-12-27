/**
 * Claude AI Diagnosis Routes
 *
 * POST /api/claude/diagnose           - Diagnose vehicle by ID
 * POST /api/claude/diagnose-codes     - Diagnose list of fault codes
 * GET  /api/claude/diagnosis/:vehicleId - Get cached diagnoses for vehicle
 * POST /api/claude/compare            - Compare two vehicles (fix vs replace)
 * POST /api/claude/fix-vs-replace     - Get fix vs replace recommendation
 * GET  /api/claude/report/:vehicleId  - Get diagnosis report (HTML/Markdown)
 */

const express = require('express');
const diagnosisService = require('../services/diagnosisService');
const reportGenerator = require('../services/diagnosisReport');
const { ClaudeDiagnosis, Vehicle } = require('../models');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// POST /api/claude/diagnose - Diagnose vehicle by ID
router.post('/diagnose', verifyToken, async (req, res, next) => {
  try {
    const { vehicleId } = req.body;

    if (!vehicleId) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Vehicle ID is required'
      });
    }

    console.log(`[${new Date().toISOString()}] Starting diagnosis for vehicle ${vehicleId}`);

    const result = await diagnosisService.diagnoseVehicle(vehicleId);

    console.log(`[${new Date().toISOString()}] Diagnosis complete: ${result.unique_faults} faults analyzed`);

    res.json(result);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Diagnosis error: ${error.message}`);
    next(error);
  }
});

// POST /api/claude/diagnose-codes - Diagnose list of fault codes
router.post('/diagnose-codes', verifyToken, async (req, res, next) => {
  try {
    const { vehicleId, faultCodes } = req.body;

    if (!vehicleId) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Vehicle ID is required'
      });
    }

    if (!faultCodes || !Array.isArray(faultCodes) || faultCodes.length === 0) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Fault codes array is required'
      });
    }

    console.log(`[${new Date().toISOString()}] Diagnosing ${faultCodes.length} fault codes for vehicle ${vehicleId}`);

    const result = await diagnosisService.diagnoseFromList(faultCodes, vehicleId);

    console.log(`[${new Date().toISOString()}] Diagnosis complete: ${result.unique_faults} unique faults analyzed`);

    res.json(result);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Diagnosis error: ${error.message}`);
    next(error);
  }
});

// GET /api/claude/diagnosis/:vehicleId - Get cached diagnoses for vehicle
router.get('/diagnosis/:vehicleId', async (req, res, next) => {
  try {
    const { vehicleId } = req.params;

    const vehicle = await Vehicle.findByPk(vehicleId);
    if (!vehicle) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Vehicle ${vehicleId} not found`
      });
    }

    const diagnoses = await ClaudeDiagnosis.findAll({
      where: { vehicleId },
      order: [['diagnosedAt', 'DESC']]
    });

    console.log(`[${new Date().toISOString()}] Retrieved ${diagnoses.length} cached diagnoses for ${vehicle.number}`);

    res.json({
      vehicle: {
        id: vehicle.id,
        number: vehicle.number,
        type: vehicle.type,
        make: vehicle.make,
        model: vehicle.model
      },
      count: diagnoses.length,
      diagnoses: diagnoses.map(d => ({
        fault_code: d.faultCode,
        description: d.description,
        severity: d.severity,
        probable_cause: d.probableCause,
        fix_cost: `$${d.fixCostMin}-$${d.fixCostMax}`,
        recommendation: d.recommendation,
        diagnosed_at: d.diagnosedAt
      }))
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/claude/compare - Compare two vehicles
router.post('/compare', verifyToken, async (req, res, next) => {
  try {
    const { vehicleId1, vehicleId2 } = req.body;

    if (!vehicleId1 || !vehicleId2) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Two vehicle IDs are required'
      });
    }

    console.log(`[${new Date().toISOString()}] Comparing vehicles ${vehicleId1} and ${vehicleId2}`);

    const result = await diagnosisService.compareVehicles(vehicleId1, vehicleId2);

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// POST /api/claude/fix-vs-replace - Get fix vs replace recommendation
router.post('/fix-vs-replace', verifyToken, async (req, res, next) => {
  try {
    const { vehicleId } = req.body;

    if (!vehicleId) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Vehicle ID is required'
      });
    }

    console.log(`[${new Date().toISOString()}] Generating fix vs replace analysis for ${vehicleId}`);

    const result = await diagnosisService.getFixVsReplaceRecommendation(vehicleId);

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// GET /api/claude/report/:vehicleId - Get diagnosis report
router.get('/report/:vehicleId', async (req, res, next) => {
  try {
    const { vehicleId } = req.params;
    const { format = 'json' } = req.query; // json, html, markdown

    const vehicle = await Vehicle.findByPk(vehicleId);
    if (!vehicle) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Vehicle ${vehicleId} not found`
      });
    }

    const diagnoses = await ClaudeDiagnosis.findAll({
      where: { vehicleId },
      order: [['severity', 'ASC'], ['diagnosedAt', 'DESC']]
    });

    if (diagnoses.length === 0) {
      return res.status(404).json({
        error: 'Not Found',
        message: `No diagnoses found for vehicle ${vehicleId}. Run diagnosis first.`
      });
    }

    const report = reportGenerator.generateReport(vehicle, diagnoses, format);

    if (format === 'html') {
      res.setHeader('Content-Type', 'text/html');
      res.send(report);
    } else if (format === 'markdown') {
      res.setHeader('Content-Type', 'text/markdown');
      res.send(report);
    } else {
      res.json(report);
    }
  } catch (error) {
    next(error);
  }
});

// GET /api/claude/executive-summary/:vehicleId - Get executive summary
router.get('/executive-summary/:vehicleId', async (req, res, next) => {
  try {
    const { vehicleId } = req.params;
    const { format = 'json' } = req.query;

    const vehicle = await Vehicle.findByPk(vehicleId);
    if (!vehicle) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Vehicle ${vehicleId} not found`
      });
    }

    const diagnoses = await ClaudeDiagnosis.findAll({
      where: { vehicleId },
      order: [['severity', 'ASC']]
    });

    if (diagnoses.length === 0) {
      return res.status(404).json({
        error: 'Not Found',
        message: `No diagnoses found. Run diagnosis first.`
      });
    }

    const summary = reportGenerator.generateExecutiveSummary(vehicle, diagnoses, format);

    if (format === 'html') {
      res.setHeader('Content-Type', 'text/html');
      res.send(summary);
    } else if (format === 'markdown') {
      res.setHeader('Content-Type', 'text/markdown');
      res.send(summary);
    } else {
      res.json(summary);
    }
  } catch (error) {
    next(error);
  }
});

// POST /api/claude/priority-list - Get repair priority list for fleet
router.post('/priority-list', verifyToken, async (req, res, next) => {
  try {
    const { vehicleIds } = req.body;

    let vehicles;
    if (vehicleIds && Array.isArray(vehicleIds)) {
      vehicles = await Vehicle.findAll({
        where: { id: vehicleIds }
      });
    } else {
      vehicles = await Vehicle.findAll();
    }

    const allDiagnoses = await ClaudeDiagnosis.findAll({
      include: [{ model: Vehicle, as: 'vehicle' }],
      order: [['severity', 'ASC'], ['diagnosedAt', 'DESC']]
    });

    const priorityList = reportGenerator.generatePriorityList(allDiagnoses);

    res.json(priorityList);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/claude/cache - Clear diagnosis cache
router.delete('/cache', verifyToken, async (req, res, next) => {
  try {
    const { vehicleId, olderThanDays } = req.body;

    let where = {};

    if (vehicleId) {
      where.vehicleId = vehicleId;
    }

    if (olderThanDays) {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - olderThanDays);
      where.diagnosedAt = { [require('sequelize').Op.lt]: cutoff };
    }

    const deleted = await ClaudeDiagnosis.destroy({ where });

    console.log(`[${new Date().toISOString()}] Cleared ${deleted} cached diagnoses`);

    res.json({
      success: true,
      deleted: deleted
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

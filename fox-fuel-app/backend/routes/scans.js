/**
 * Scan Routes
 *
 * GET  /api/scans              - Get all scans
 * GET  /api/scans/:id          - Get scan by ID
 * GET  /api/scans/vehicle/:vehicleId - Get scans for a vehicle
 * POST /api/scans              - Upload new scan
 */

const express = require('express');
const { Scan, Vehicle, Diagnostic } = require('../models');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/scans - Get all scans
router.get('/', async (req, res, next) => {
  try {
    const { limit = 50, offset = 0 } = req.query;

    const scans = await Scan.findAndCountAll({
      include: [
        { model: Vehicle, as: 'vehicle', attributes: ['id', 'number', 'type'] }
      ],
      order: [['scanDate', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    console.log(`[${new Date().toISOString()}] Fetched ${scans.rows.length} scans`);

    res.json({
      count: scans.count,
      scans: scans.rows
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/scans/:id - Get scan by ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const scan = await Scan.findByPk(id, {
      include: [
        { model: Vehicle, as: 'vehicle' },
        { model: Diagnostic, as: 'diagnostics' }
      ]
    });

    if (!scan) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Scan with ID ${id} not found`
      });
    }

    console.log(`[${new Date().toISOString()}] Fetched scan: ${id}`);

    res.json(scan);
  } catch (error) {
    next(error);
  }
});

// GET /api/scans/vehicle/:vehicleId - Get scans for a specific vehicle
router.get('/vehicle/:vehicleId', async (req, res, next) => {
  try {
    const { vehicleId } = req.params;

    // Verify vehicle exists
    const vehicle = await Vehicle.findByPk(vehicleId);
    if (!vehicle) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Vehicle with ID ${vehicleId} not found`
      });
    }

    const scans = await Scan.findAll({
      where: { vehicleId },
      include: [
        { model: Diagnostic, as: 'diagnostics' }
      ],
      order: [['scanDate', 'DESC']]
    });

    console.log(`[${new Date().toISOString()}] Fetched ${scans.length} scans for vehicle ${vehicle.number}`);

    res.json({
      vehicleId,
      vehicleNumber: vehicle.number,
      count: scans.length,
      scans
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/scans - Upload new scan
router.post('/', verifyToken, async (req, res, next) => {
  try {
    const { vehicleId, scannerType, faultCodeCount, freezeFrameData, uploadedBy, diagnostics } = req.body;

    if (!vehicleId) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Vehicle ID is required'
      });
    }

    // Verify vehicle exists
    const vehicle = await Vehicle.findByPk(vehicleId);
    if (!vehicle) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Vehicle with ID ${vehicleId} not found`
      });
    }

    // Create scan
    const scan = await Scan.create({
      vehicleId,
      scannerType: scannerType || 'OBD2',
      faultCodeCount: faultCodeCount || 0,
      freezeFrameData,
      uploadedBy: uploadedBy || req.user.email
    });

    // Create diagnostics if provided
    if (diagnostics && Array.isArray(diagnostics)) {
      for (const diag of diagnostics) {
        await Diagnostic.create({
          scanId: scan.id,
          faultCode: diag.faultCode,
          severity: diag.severity || 'medium',
          probableIssue: diag.probableIssue,
          claudeDiagnosis: diag.claudeDiagnosis,
          recommendedAction: diag.recommendedAction,
          estimatedCost: diag.estimatedCost
        });
      }
    }

    // Fetch the complete scan with diagnostics
    const completeScan = await Scan.findByPk(scan.id, {
      include: [
        { model: Vehicle, as: 'vehicle' },
        { model: Diagnostic, as: 'diagnostics' }
      ]
    });

    console.log(`[${new Date().toISOString()}] Created scan for vehicle ${vehicle.number}`);

    res.status(201).json(completeScan);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

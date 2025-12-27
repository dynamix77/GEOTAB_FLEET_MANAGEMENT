/**
 * Diagnostics Routes
 *
 * GET  /api/diagnostics         - Get all diagnostics
 * GET  /api/diagnostics/:id     - Get diagnostic by ID
 * POST /api/diagnostics         - Create diagnostic
 * PUT  /api/diagnostics/:id     - Update diagnostic
 */

const express = require('express');
const { Diagnostic, Scan, Vehicle } = require('../models');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/diagnostics - Get all diagnostics
router.get('/', async (req, res, next) => {
  try {
    const { severity, limit = 50, offset = 0 } = req.query;

    const where = {};
    if (severity) {
      where.severity = severity;
    }

    const diagnostics = await Diagnostic.findAndCountAll({
      where,
      include: [
        {
          model: Scan,
          as: 'scan',
          include: [
            { model: Vehicle, as: 'vehicle', attributes: ['id', 'number', 'type'] }
          ]
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    console.log(`[${new Date().toISOString()}] Fetched ${diagnostics.rows.length} diagnostics`);

    res.json({
      count: diagnostics.count,
      diagnostics: diagnostics.rows
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/diagnostics/:id - Get diagnostic by ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const diagnostic = await Diagnostic.findByPk(id, {
      include: [
        {
          model: Scan,
          as: 'scan',
          include: [
            { model: Vehicle, as: 'vehicle' }
          ]
        }
      ]
    });

    if (!diagnostic) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Diagnostic with ID ${id} not found`
      });
    }

    console.log(`[${new Date().toISOString()}] Fetched diagnostic: ${id}`);

    res.json(diagnostic);
  } catch (error) {
    next(error);
  }
});

// POST /api/diagnostics - Create diagnostic
router.post('/', verifyToken, async (req, res, next) => {
  try {
    const { scanId, faultCode, severity, probableIssue, claudeDiagnosis, recommendedAction, estimatedCost } = req.body;

    if (!scanId || !faultCode) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Scan ID and fault code are required'
      });
    }

    // Verify scan exists
    const scan = await Scan.findByPk(scanId);
    if (!scan) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Scan with ID ${scanId} not found`
      });
    }

    const diagnostic = await Diagnostic.create({
      scanId,
      faultCode,
      severity: severity || 'medium',
      probableIssue,
      claudeDiagnosis,
      recommendedAction,
      estimatedCost
    });

    // Update scan fault count
    await scan.increment('faultCodeCount');

    console.log(`[${new Date().toISOString()}] Created diagnostic: ${faultCode}`);

    res.status(201).json(diagnostic);
  } catch (error) {
    next(error);
  }
});

// PUT /api/diagnostics/:id - Update diagnostic
router.put('/:id', verifyToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const diagnostic = await Diagnostic.findByPk(id);

    if (!diagnostic) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Diagnostic with ID ${id} not found`
      });
    }

    // Only update allowed fields
    const allowedFields = ['severity', 'probableIssue', 'claudeDiagnosis', 'recommendedAction', 'estimatedCost'];
    const filteredUpdates = {};

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        filteredUpdates[field] = updates[field];
      }
    }

    await diagnostic.update(filteredUpdates);

    console.log(`[${new Date().toISOString()}] Updated diagnostic: ${id}`);

    res.json(diagnostic);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

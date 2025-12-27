/**
 * Repair Routes
 *
 * GET  /api/repairs             - Get all repairs
 * GET  /api/repairs/:id         - Get repair by ID
 * POST /api/repairs             - Create repair
 * PUT  /api/repairs/:id         - Update repair
 * DELETE /api/repairs/:id       - Delete repair
 */

const express = require('express');
const { Repair, Vehicle, Diagnostic, Scan } = require('../models');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/repairs - Get all repairs
router.get('/', async (req, res, next) => {
  try {
    const { status, limit = 50, offset = 0 } = req.query;

    const where = {};
    if (status) {
      where.status = status;
    }

    const repairs = await Repair.findAndCountAll({
      where,
      include: [
        { model: Vehicle, as: 'vehicle', attributes: ['id', 'number', 'type', 'make', 'model'] },
        {
          model: Diagnostic,
          as: 'diagnostic',
          attributes: ['id', 'faultCode', 'severity', 'probableIssue']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    console.log(`[${new Date().toISOString()}] Fetched ${repairs.rows.length} repairs`);

    res.json({
      count: repairs.count,
      repairs: repairs.rows
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/repairs/:id - Get repair by ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const repair = await Repair.findByPk(id, {
      include: [
        { model: Vehicle, as: 'vehicle' },
        {
          model: Diagnostic,
          as: 'diagnostic',
          include: [
            { model: Scan, as: 'scan' }
          ]
        }
      ]
    });

    if (!repair) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Repair with ID ${id} not found`
      });
    }

    console.log(`[${new Date().toISOString()}] Fetched repair: ${id}`);

    res.json(repair);
  } catch (error) {
    next(error);
  }
});

// POST /api/repairs - Create repair
router.post('/', verifyToken, async (req, res, next) => {
  try {
    const { vehicleId, diagnosticId, repairType, status, cost, completedDate, downtimeHours, notes } = req.body;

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

    // Verify diagnostic exists if provided
    if (diagnosticId) {
      const diagnostic = await Diagnostic.findByPk(diagnosticId);
      if (!diagnostic) {
        return res.status(404).json({
          error: 'Not Found',
          message: `Diagnostic with ID ${diagnosticId} not found`
        });
      }
    }

    const repair = await Repair.create({
      vehicleId,
      diagnosticId,
      repairType: repairType || 'corrective',
      status: status || 'pending',
      cost,
      completedDate,
      downtimeHours,
      notes
    });

    // Fetch complete repair with associations
    const completeRepair = await Repair.findByPk(repair.id, {
      include: [
        { model: Vehicle, as: 'vehicle' },
        { model: Diagnostic, as: 'diagnostic' }
      ]
    });

    console.log(`[${new Date().toISOString()}] Created repair for vehicle ${vehicle.number}`);

    res.status(201).json(completeRepair);
  } catch (error) {
    next(error);
  }
});

// PUT /api/repairs/:id - Update repair
router.put('/:id', verifyToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const repair = await Repair.findByPk(id);

    if (!repair) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Repair with ID ${id} not found`
      });
    }

    // Only update allowed fields
    const allowedFields = ['repairType', 'status', 'cost', 'completedDate', 'downtimeHours', 'notes'];
    const filteredUpdates = {};

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        filteredUpdates[field] = updates[field];
      }
    }

    await repair.update(filteredUpdates);

    // Fetch updated repair with associations
    const updatedRepair = await Repair.findByPk(id, {
      include: [
        { model: Vehicle, as: 'vehicle' },
        { model: Diagnostic, as: 'diagnostic' }
      ]
    });

    console.log(`[${new Date().toISOString()}] Updated repair: ${id}`);

    res.json(updatedRepair);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/repairs/:id - Delete repair
router.delete('/:id', verifyToken, async (req, res, next) => {
  try {
    const { id } = req.params;

    const repair = await Repair.findByPk(id);

    if (!repair) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Repair with ID ${id} not found`
      });
    }

    await repair.destroy();

    console.log(`[${new Date().toISOString()}] Deleted repair: ${id}`);

    res.json({
      success: true,
      message: `Repair ${id} deleted`
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

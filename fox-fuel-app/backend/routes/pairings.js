/**
 * Pairings Routes
 *
 * GET  /api/pairings                    - Get all active pairings
 * GET  /api/pairings/tractor/:tractor_id - Get pairing for specific tractor
 * GET  /api/pairings/tractor/:tractor_id/history - Get pairing history
 * POST /api/pairings                    - Create new pairing
 * PUT  /api/pairings/:id                - Update pairing
 */

const express = require('express');
const { TractorTrailerPairing, Vehicle } = require('../models');

const router = express.Router();

// GET /api/pairings - Get all active pairings
router.get('/', async (req, res, next) => {
  try {
    const pairings = await TractorTrailerPairing.findAll({
      where: { status: 'active' },
      include: [
        {
          model: Vehicle,
          as: 'tractor',
          attributes: ['id', 'number', 'year', 'make', 'model', 'active_status']
        },
        {
          model: Vehicle,
          as: 'trailer',
          attributes: ['id', 'number', 'year', 'make', 'model', 'capacity', 'active_status']
        }
      ],
      order: [['pairing_date', 'DESC']]
    });

    console.log(`[${new Date().toISOString()}] Retrieved ${pairings.length} active pairings`);
    res.json(pairings);
  } catch (error) {
    next(error);
  }
});

// GET /api/pairings/all - Get all pairings (including archived)
router.get('/all', async (req, res, next) => {
  try {
    const pairings = await TractorTrailerPairing.findAll({
      include: [
        {
          model: Vehicle,
          as: 'tractor',
          attributes: ['id', 'number', 'year', 'make', 'model']
        },
        {
          model: Vehicle,
          as: 'trailer',
          attributes: ['id', 'number', 'year', 'make', 'model', 'capacity']
        }
      ],
      order: [['pairing_date', 'DESC']]
    });

    res.json(pairings);
  } catch (error) {
    next(error);
  }
});

// GET /api/pairings/tractor/:tractor_id - Get pairing for specific tractor
router.get('/tractor/:tractor_id', async (req, res, next) => {
  try {
    const pairing = await TractorTrailerPairing.findOne({
      where: {
        tractor_id: req.params.tractor_id,
        status: 'active'
      },
      include: [
        {
          model: Vehicle,
          as: 'tractor',
          attributes: ['id', 'number', 'year', 'make', 'model']
        },
        {
          model: Vehicle,
          as: 'trailer',
          attributes: ['id', 'number', 'year', 'make', 'model', 'capacity']
        }
      ]
    });

    if (!pairing) {
      return res.status(404).json({ error: 'Pairing not found for this tractor' });
    }

    res.json(pairing);
  } catch (error) {
    next(error);
  }
});

// GET /api/pairings/tractor/:tractor_id/history - Get pairing history for tractor
router.get('/tractor/:tractor_id/history', async (req, res, next) => {
  try {
    const history = await TractorTrailerPairing.findAll({
      where: { tractor_id: req.params.tractor_id },
      include: [
        {
          model: Vehicle,
          as: 'trailer',
          attributes: ['id', 'number', 'year', 'make', 'model', 'capacity']
        }
      ],
      order: [['pairing_date', 'DESC']]
    });

    res.json(history);
  } catch (error) {
    next(error);
  }
});

// GET /api/pairings/:id - Get specific pairing
router.get('/:id', async (req, res, next) => {
  try {
    const pairing = await TractorTrailerPairing.findByPk(req.params.id, {
      include: [
        {
          model: Vehicle,
          as: 'tractor',
          attributes: ['id', 'number', 'year', 'make', 'model']
        },
        {
          model: Vehicle,
          as: 'trailer',
          attributes: ['id', 'number', 'year', 'make', 'model', 'capacity']
        }
      ]
    });

    if (!pairing) {
      return res.status(404).json({ error: 'Pairing not found' });
    }

    res.json(pairing);
  } catch (error) {
    next(error);
  }
});

// POST /api/pairings - Create new pairing
router.post('/', async (req, res, next) => {
  try {
    const { tractor_id, trailer_id, pairing_type, notes } = req.body;

    // Validate required fields
    if (!tractor_id || !trailer_id || !pairing_type) {
      return res.status(400).json({
        error: 'Missing required fields: tractor_id, trailer_id, pairing_type'
      });
    }

    // Verify tractor exists and is a tractor
    const tractor = await Vehicle.findByPk(tractor_id);
    if (!tractor || tractor.type !== 'tractor') {
      return res.status(400).json({ error: 'Invalid tractor_id or vehicle is not a tractor' });
    }

    // Verify trailer exists and is a trailer
    const trailer = await Vehicle.findByPk(trailer_id);
    if (!trailer || trailer.type !== 'trailer') {
      return res.status(400).json({ error: 'Invalid trailer_id or vehicle is not a trailer' });
    }

    // Archive any existing active pairing for this tractor
    await TractorTrailerPairing.update(
      { status: 'archived' },
      { where: { tractor_id, status: 'active' } }
    );

    const pairing = await TractorTrailerPairing.create({
      tractor_id,
      trailer_id,
      pairing_type,
      pairing_date: new Date(),
      notes
    });

    console.log(`[${new Date().toISOString()}] Created pairing: ${tractor.number} + ${trailer.number}`);

    res.status(201).json(pairing);
  } catch (error) {
    next(error);
  }
});

// PUT /api/pairings/:id - Update pairing
router.put('/:id', async (req, res, next) => {
  try {
    const pairing = await TractorTrailerPairing.findByPk(req.params.id);

    if (!pairing) {
      return res.status(404).json({ error: 'Pairing not found' });
    }

    await pairing.update(req.body);

    console.log(`[${new Date().toISOString()}] Updated pairing: ${pairing.id}`);

    res.json(pairing);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/pairings/:id - Archive pairing (soft delete)
router.delete('/:id', async (req, res, next) => {
  try {
    const pairing = await TractorTrailerPairing.findByPk(req.params.id);

    if (!pairing) {
      return res.status(404).json({ error: 'Pairing not found' });
    }

    await pairing.update({ status: 'archived' });

    console.log(`[${new Date().toISOString()}] Archived pairing: ${pairing.id}`);

    res.json({ message: 'Pairing archived successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

/**
 * Capital Projects Routes
 *
 * GET    /api/projects              - Get all projects
 * GET    /api/projects/:id          - Get specific project
 * GET    /api/projects/status/:status - Get projects by status
 * POST   /api/projects              - Create project
 * PUT    /api/projects/:id          - Update project
 * DELETE /api/projects/:id          - Delete project
 */

const express = require('express');
const { CapitalProject, Vehicle } = require('../models');

const router = express.Router();

// GET /api/projects - Get all projects
router.get('/', async (req, res, next) => {
  try {
    const projects = await CapitalProject.findAll({
      include: [
        {
          model: Vehicle,
          as: 'vehicle',
          attributes: ['id', 'number', 'year', 'make', 'model', 'type', 'active_status']
        }
      ],
      order: [['planned_date', 'ASC']]
    });

    console.log(`[${new Date().toISOString()}] Retrieved ${projects.length} capital projects`);
    res.json(projects);
  } catch (error) {
    next(error);
  }
});

// GET /api/projects/status/:status - Get projects by status
router.get('/status/:status', async (req, res, next) => {
  try {
    const validStatuses = ['planned', 'in_progress', 'completed', 'cancelled'];
    if (!validStatuses.includes(req.params.status)) {
      return res.status(400).json({
        error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const projects = await CapitalProject.findAll({
      where: { status: req.params.status },
      include: [
        {
          model: Vehicle,
          as: 'vehicle',
          attributes: ['id', 'number', 'year', 'make', 'model', 'type']
        }
      ],
      order: [['planned_date', 'ASC']]
    });

    res.json(projects);
  } catch (error) {
    next(error);
  }
});

// GET /api/projects/summary - Get project summary stats
router.get('/summary', async (req, res, next) => {
  try {
    const projects = await CapitalProject.findAll();

    const summary = {
      total: projects.length,
      byStatus: {
        planned: projects.filter(p => p.status === 'planned').length,
        in_progress: projects.filter(p => p.status === 'in_progress').length,
        completed: projects.filter(p => p.status === 'completed').length,
        cancelled: projects.filter(p => p.status === 'cancelled').length
      },
      totalEstimatedCost: projects.reduce((sum, p) => sum + parseFloat(p.estimated_cost || 0), 0),
      totalActualCost: projects.reduce((sum, p) => sum + parseFloat(p.actual_cost || 0), 0),
      plannedFor2026: projects.filter(p => p.planned_quarter && p.planned_quarter.includes('2026')).length
    };

    res.json(summary);
  } catch (error) {
    next(error);
  }
});

// GET /api/projects/:id - Get specific project
router.get('/:id', async (req, res, next) => {
  try {
    const project = await CapitalProject.findByPk(req.params.id, {
      include: [
        {
          model: Vehicle,
          as: 'vehicle'
        }
      ]
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    next(error);
  }
});

// POST /api/projects - Create project
router.post('/', async (req, res, next) => {
  try {
    const {
      name,
      vehicle_id,
      project_type,
      status,
      planned_quarter,
      planned_date,
      estimated_cost,
      description,
      notes
    } = req.body;

    // Validate required fields
    if (!name || !project_type) {
      return res.status(400).json({
        error: 'Missing required fields: name, project_type'
      });
    }

    // Validate vehicle_id if provided
    if (vehicle_id) {
      const vehicle = await Vehicle.findByPk(vehicle_id);
      if (!vehicle) {
        return res.status(400).json({ error: 'Invalid vehicle_id' });
      }
    }

    const project = await CapitalProject.create({
      name,
      vehicle_id,
      project_type,
      status: status || 'planned',
      planned_quarter,
      planned_date,
      estimated_cost,
      description,
      notes
    });

    console.log(`[${new Date().toISOString()}] Created project: ${name}`);

    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
});

// PUT /api/projects/:id - Update project
router.put('/:id', async (req, res, next) => {
  try {
    const project = await CapitalProject.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // If updating to completed, set actual_completion_date
    if (req.body.status === 'completed' && !req.body.actual_completion_date) {
      req.body.actual_completion_date = new Date();
    }

    await project.update(req.body);

    console.log(`[${new Date().toISOString()}] Updated project: ${project.name}`);

    res.json(project);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/projects/:id - Delete project
router.delete('/:id', async (req, res, next) => {
  try {
    const project = await CapitalProject.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    await project.destroy();

    console.log(`[${new Date().toISOString()}] Deleted project: ${project.name}`);

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

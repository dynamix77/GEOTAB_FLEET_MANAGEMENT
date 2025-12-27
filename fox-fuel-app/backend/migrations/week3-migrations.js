/**
 * Week 3 Database Migrations
 *
 * Run with: node migrations/week3-migrations.js
 *
 * Creates:
 * - tractor_trailer_pairings table
 * - capital_projects table
 * - New columns in vehicles table
 */

require('dotenv').config({ path: '../.env' });
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: console.log
});

async function runMigrations() {
  try {
    console.log('[MIGRATION] Connecting to database...');
    await sequelize.authenticate();
    console.log('[MIGRATION] Database connection established');

    // Add new columns to vehicles table
    console.log('[MIGRATION] Adding new columns to vehicles table...');

    try {
      await sequelize.query(`
        ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS vehicle_category VARCHAR(50);
      `);
      console.log('[MIGRATION]   Added vehicle_category column');
    } catch (e) {
      console.log('[MIGRATION]   vehicle_category column may already exist');
    }

    try {
      await sequelize.query(`
        ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS active_status VARCHAR(50) DEFAULT 'in_service';
      `);
      console.log('[MIGRATION]   Added active_status column');
    } catch (e) {
      console.log('[MIGRATION]   active_status column may already exist');
    }

    try {
      await sequelize.query(`
        ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS scheduled_replacement_date DATE;
      `);
      console.log('[MIGRATION]   Added scheduled_replacement_date column');
    } catch (e) {
      console.log('[MIGRATION]   scheduled_replacement_date column may already exist');
    }

    try {
      await sequelize.query(`
        ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS replacement_reason VARCHAR(100);
      `);
      console.log('[MIGRATION]   Added replacement_reason column');
    } catch (e) {
      console.log('[MIGRATION]   replacement_reason column may already exist');
    }

    try {
      await sequelize.query(`
        ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS capacity VARCHAR(50);
      `);
      console.log('[MIGRATION]   Added capacity column');
    } catch (e) {
      console.log('[MIGRATION]   capacity column may already exist');
    }

    try {
      await sequelize.query(`
        ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS gvwr VARCHAR(50);
      `);
      console.log('[MIGRATION]   Added gvwr column');
    } catch (e) {
      console.log('[MIGRATION]   gvwr column may already exist');
    }

    // Create tractor_trailer_pairings table
    console.log('[MIGRATION] Creating tractor_trailer_pairings table...');
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS tractor_trailer_pairings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tractor_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
        trailer_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
        pairing_date DATE NOT NULL DEFAULT CURRENT_DATE,
        pairing_type VARCHAR(20) NOT NULL CHECK (pairing_type IN ('fixed', 'flexible')),
        status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'archived')),
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('[MIGRATION]   Created tractor_trailer_pairings table');

    // Create indexes for pairings table
    try {
      await sequelize.query(`CREATE INDEX IF NOT EXISTS idx_pairings_tractor_id ON tractor_trailer_pairings(tractor_id);`);
      await sequelize.query(`CREATE INDEX IF NOT EXISTS idx_pairings_trailer_id ON tractor_trailer_pairings(trailer_id);`);
      await sequelize.query(`CREATE INDEX IF NOT EXISTS idx_pairings_status ON tractor_trailer_pairings(status);`);
      console.log('[MIGRATION]   Created indexes for tractor_trailer_pairings');
    } catch (e) {
      console.log('[MIGRATION]   Indexes may already exist');
    }

    // Create capital_projects table
    console.log('[MIGRATION] Creating capital_projects table...');
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS capital_projects (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
        project_type VARCHAR(50) NOT NULL CHECK (project_type IN ('trailer_replacement', 'chassis_swap', 'engine_overhaul', 'other')),
        status VARCHAR(20) DEFAULT 'planned' CHECK (status IN ('planned', 'in_progress', 'completed', 'cancelled')),
        planned_quarter VARCHAR(20),
        planned_date DATE,
        actual_completion_date DATE,
        estimated_cost DECIMAL(12, 2),
        actual_cost DECIMAL(12, 2),
        description TEXT,
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('[MIGRATION]   Created capital_projects table');

    // Create indexes for projects table
    try {
      await sequelize.query(`CREATE INDEX IF NOT EXISTS idx_projects_status ON capital_projects(status);`);
      await sequelize.query(`CREATE INDEX IF NOT EXISTS idx_projects_vehicle_id ON capital_projects(vehicle_id);`);
      await sequelize.query(`CREATE INDEX IF NOT EXISTS idx_projects_planned_quarter ON capital_projects(planned_quarter);`);
      console.log('[MIGRATION]   Created indexes for capital_projects');
    } catch (e) {
      console.log('[MIGRATION]   Indexes may already exist');
    }

    console.log('[MIGRATION] ================================================');
    console.log('[MIGRATION] Migrations complete!');
    console.log('[MIGRATION] ================================================');
    console.log('[MIGRATION] New tables:');
    console.log('[MIGRATION]   - tractor_trailer_pairings');
    console.log('[MIGRATION]   - capital_projects');
    console.log('[MIGRATION] New columns in vehicles:');
    console.log('[MIGRATION]   - vehicle_category');
    console.log('[MIGRATION]   - active_status');
    console.log('[MIGRATION]   - scheduled_replacement_date');
    console.log('[MIGRATION]   - replacement_reason');
    console.log('[MIGRATION]   - capacity');
    console.log('[MIGRATION]   - gvwr');
    console.log('[MIGRATION] ================================================');

    process.exit(0);
  } catch (error) {
    console.error('[MIGRATION] Error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

runMigrations();

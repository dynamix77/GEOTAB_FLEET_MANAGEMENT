/**
 * Create Demo User Script
 * Run with: node create-demo-user.js
 */

require('dotenv').config();
const authService = require('./services/authService');
const { User, sequelize } = require('./models');

async function createDemoUser() {
  try {
    console.log('Connecting to database...');
    await sequelize.authenticate();
    console.log('Connected!');

    // Delete existing demo user if exists
    const deleted = await User.destroy({ where: { email: 'demo@foxfuel.com' } });
    if (deleted) {
      console.log('Deleted existing demo user');
    }

    // Create new user with valid password
    console.log('Creating demo user...');
    const user = await authService.registerUser({
      email: 'demo@foxfuel.com',
      password: 'FoxFuel2025!',
      name: 'Demo User',
      role: 'admin'
    });

    console.log('');
    console.log('========================================');
    console.log('  DEMO USER CREATED SUCCESSFULLY!');
    console.log('========================================');
    console.log('');
    console.log('  Email:    demo@foxfuel.com');
    console.log('  Password: FoxFuel2025!');
    console.log('  Role:     admin');
    console.log('');
    console.log('========================================');
    console.log('');

    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

createDemoUser();

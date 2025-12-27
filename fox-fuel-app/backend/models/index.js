/**
 * Sequelize Models Index
 *
 * Initializes database connection and exports all models
 * Updated Week 3: Added TractorTrailerPairing and CapitalProject
 * Updated Week 6: Added Notification, NotificationPreference, PushSubscription, EmailQueue
 * Updated Week 8: Added User model for authentication
 */

const { Sequelize, DataTypes } = require('sequelize');

// Database connection
const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: process.env.LOG_LEVEL === 'debug' ? console.log : false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

// Import models
const Vehicle = require('./Vehicle')(sequelize);
const Scan = require('./Scan')(sequelize);
const Diagnostic = require('./Diagnostic')(sequelize);
const Repair = require('./Repair')(sequelize);
const GeotabSync = require('./GeotabSync')(sequelize);
const ClaudeDiagnosis = require('./ClaudeDiagnosis')(sequelize);
const TractorTrailerPairing = require('./TractorTrailerPairing')(sequelize);
const CapitalProject = require('./CapitalProject')(sequelize);

// Week 6: Notification models
const Notification = require('./Notification')(sequelize, DataTypes);
const NotificationPreference = require('./NotificationPreference')(sequelize, DataTypes);
const PushSubscription = require('./PushSubscription')(sequelize, DataTypes);
const EmailQueue = require('./EmailQueue')(sequelize, DataTypes);

// Week 8: User model for authentication
const User = require('./User')(sequelize);

// Define associations

// Vehicle -> Scans
Vehicle.hasMany(Scan, { foreignKey: 'vehicleId', as: 'scans' });
Scan.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });

// Scan -> Diagnostics
Scan.hasMany(Diagnostic, { foreignKey: 'scanId', as: 'diagnostics' });
Diagnostic.belongsTo(Scan, { foreignKey: 'scanId', as: 'scan' });

// Vehicle -> Repairs
Vehicle.hasMany(Repair, { foreignKey: 'vehicleId', as: 'repairs' });
Repair.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });

// Diagnostic -> Repairs
Diagnostic.hasMany(Repair, { foreignKey: 'diagnosticId', as: 'repairs' });
Repair.belongsTo(Diagnostic, { foreignKey: 'diagnosticId', as: 'diagnostic' });

// Vehicle -> GeotabSyncs
Vehicle.hasMany(GeotabSync, { foreignKey: 'vehicleId', as: 'geotabSyncs' });
GeotabSync.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });

// Vehicle -> ClaudeDiagnoses
Vehicle.hasMany(ClaudeDiagnosis, { foreignKey: 'vehicleId', as: 'claudeDiagnoses' });
ClaudeDiagnosis.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });

// Week 3: Tractor-Trailer Pairings
Vehicle.hasMany(TractorTrailerPairing, { foreignKey: 'tractor_id', as: 'as_tractor_pairings' });
Vehicle.hasMany(TractorTrailerPairing, { foreignKey: 'trailer_id', as: 'as_trailer_pairings' });
TractorTrailerPairing.belongsTo(Vehicle, { foreignKey: 'tractor_id', as: 'tractor' });
TractorTrailerPairing.belongsTo(Vehicle, { foreignKey: 'trailer_id', as: 'trailer' });

// Week 3: Capital Projects
Vehicle.hasMany(CapitalProject, { foreignKey: 'vehicle_id', as: 'projects' });
CapitalProject.belongsTo(Vehicle, { foreignKey: 'vehicle_id', as: 'vehicle' });

// Week 6: Notifications
Vehicle.hasMany(Notification, { foreignKey: 'vehicle_id', as: 'notifications' });
Notification.belongsTo(Vehicle, { foreignKey: 'vehicle_id', as: 'Vehicle' });

module.exports = {
  sequelize,
  Sequelize,
  Vehicle,
  Scan,
  Diagnostic,
  Repair,
  GeotabSync,
  ClaudeDiagnosis,
  TractorTrailerPairing,
  CapitalProject,
  // Week 6
  Notification,
  NotificationPreference,
  PushSubscription,
  EmailQueue,
  // Week 8
  User
};

/**
 * GeotabSync Model
 *
 * Represents a sync record from Geotab telematics data
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const GeotabSync = sequelize.define('GeotabSync', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    vehicleId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'vehicle_id',
      references: {
        model: 'vehicles',
        key: 'id'
      }
    },
    syncDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'sync_date'
    },
    faultCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'fault_count'
    },
    idleHours: {
      type: DataTypes.DECIMAL(8, 2),
      field: 'idle_hours'
    },
    mpg: {
      type: DataTypes.DECIMAL(5, 2)
    },
    gpsLocation: {
      type: DataTypes.TEXT,
      field: 'gps_location'
    },
    rawData: {
      type: DataTypes.JSON,
      field: 'raw_data'
    }
  }, {
    tableName: 'geotab_syncs',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
  });

  return GeotabSync;
};

/**
 * Repair Model
 *
 * Represents a repair work order or completed repair
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Repair = sequelize.define('Repair', {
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
    diagnosticId: {
      type: DataTypes.UUID,
      field: 'diagnostic_id',
      references: {
        model: 'diagnostics',
        key: 'id'
      }
    },
    repairType: {
      type: DataTypes.STRING,
      field: 'repair_type',
      validate: {
        isIn: [['preventive', 'corrective', 'emergency', 'scheduled', 'recall']]
      }
    },
    status: {
      type: DataTypes.STRING,
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'in_progress', 'completed', 'cancelled', 'deferred']]
      }
    },
    cost: {
      type: DataTypes.DECIMAL(10, 2)
    },
    completedDate: {
      type: DataTypes.DATEONLY,
      field: 'completed_date'
    },
    downtimeHours: {
      type: DataTypes.DECIMAL(8, 2),
      field: 'downtime_hours'
    },
    notes: {
      type: DataTypes.TEXT
    }
  }, {
    tableName: 'repairs',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
  });

  return Repair;
};

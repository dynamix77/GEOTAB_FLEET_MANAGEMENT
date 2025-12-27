/**
 * Vehicle Model
 *
 * Represents a vehicle in the Fox Fuel fleet
 * Updated Week 3: Added vehicle_category, active_status, replacement fields
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Vehicle = sequelize.define('Vehicle', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    number: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true
      }
    },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isIn: [['tank_truck', 'straight_truck', 'tractor', 'trailer', 'service_truck', 'other']]
      }
    },
    year: {
      type: DataTypes.INTEGER,
      validate: {
        min: 1900,
        max: 2100
      }
    },
    make: {
      type: DataTypes.STRING
    },
    model: {
      type: DataTypes.STRING
    },
    vin: {
      type: DataTypes.STRING
    },
    mileage: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    fuelEfficiency: {
      type: DataTypes.DECIMAL(5, 2),
      field: 'fuel_efficiency'
    },
    healthScore: {
      type: DataTypes.DECIMAL(3, 1),
      defaultValue: 100,
      field: 'health_score',
      validate: {
        min: 0,
        max: 100
      }
    },
    // Week 3 additions
    vehicle_category: {
      type: DataTypes.STRING(50),
      validate: {
        isIn: [['straight_truck', 'tractor', 'trailer', 'backup_unit', null]]
      }
    },
    active_status: {
      type: DataTypes.STRING(50),
      defaultValue: 'in_service',
      validate: {
        isIn: [['in_service', 'backup', 'out_of_service']]
      }
    },
    scheduled_replacement_date: {
      type: DataTypes.DATEONLY
    },
    replacement_reason: {
      type: DataTypes.STRING(100)
    },
    capacity: {
      type: DataTypes.STRING(50)
    },
    gvwr: {
      type: DataTypes.STRING(50)
    }
  }, {
    tableName: 'vehicles',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Vehicle;
};

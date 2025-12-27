/**
 * CapitalProject Model
 *
 * Represents capital investment projects for the Fox Fuel fleet
 * Tracks planned replacements, chassis swaps, and major overhauls
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const CapitalProject = sequelize.define('CapitalProject', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    vehicle_id: {
      type: DataTypes.UUID,
      references: {
        model: 'vehicles',
        key: 'id'
      }
    },
    project_type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        isIn: [['trailer_replacement', 'chassis_swap', 'engine_overhaul', 'other']]
      }
    },
    status: {
      type: DataTypes.STRING(20),
      defaultValue: 'planned',
      validate: {
        isIn: [['planned', 'in_progress', 'completed', 'cancelled']]
      }
    },
    planned_quarter: {
      type: DataTypes.STRING(20)
    },
    planned_date: {
      type: DataTypes.DATEONLY
    },
    actual_completion_date: {
      type: DataTypes.DATEONLY
    },
    estimated_cost: {
      type: DataTypes.DECIMAL(12, 2)
    },
    actual_cost: {
      type: DataTypes.DECIMAL(12, 2)
    },
    description: {
      type: DataTypes.TEXT
    },
    notes: {
      type: DataTypes.TEXT
    }
  }, {
    tableName: 'capital_projects',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return CapitalProject;
};

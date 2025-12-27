/**
 * ClaudeDiagnosis Model
 *
 * Stores Claude AI diagnosis results for fault codes
 * Includes caching to avoid re-diagnosing same fault codes
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ClaudeDiagnosis = sequelize.define('ClaudeDiagnosis', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    vehicleId: {
      type: DataTypes.UUID,
      field: 'vehicle_id',
      references: {
        model: 'vehicles',
        key: 'id'
      }
    },
    faultCode: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'fault_code'
    },
    faultCount: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      field: 'fault_count'
    },
    description: {
      type: DataTypes.TEXT
    },
    severity: {
      type: DataTypes.STRING,
      validate: {
        isIn: [['critical', 'high', 'medium', 'low', 'info']]
      }
    },
    probableCause: {
      type: DataTypes.TEXT,
      field: 'probable_cause'
    },
    rootCause: {
      type: DataTypes.TEXT,
      field: 'root_cause'
    },
    symptoms: {
      type: DataTypes.TEXT
    },
    fixCostMin: {
      type: DataTypes.DECIMAL(10, 2),
      field: 'fix_cost_min'
    },
    fixCostMax: {
      type: DataTypes.DECIMAL(10, 2),
      field: 'fix_cost_max'
    },
    fixTimeHoursMin: {
      type: DataTypes.DECIMAL(5, 1),
      field: 'fix_time_hours_min'
    },
    fixTimeHoursMax: {
      type: DataTypes.DECIMAL(5, 1),
      field: 'fix_time_hours_max'
    },
    skillLevel: {
      type: DataTypes.STRING,
      field: 'skill_level',
      validate: {
        isIn: [['diy', 'certified_tech', 'specialized_shop', 'dealer_only']]
      }
    },
    diyPossible: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'diy_possible'
    },
    partsRequired: {
      type: DataTypes.TEXT,
      field: 'parts_required'
    },
    toolsRequired: {
      type: DataTypes.TEXT,
      field: 'tools_required'
    },
    recommendation: {
      type: DataTypes.STRING,
      validate: {
        isIn: [['fix_immediately', 'fix_within_30_days', 'fix_within_90_days', 'monitor', 'defer', 'not_worth_fixing']]
      }
    },
    recommendationText: {
      type: DataTypes.TEXT,
      field: 'recommendation_text'
    },
    fixVsReplaceAnalysis: {
      type: DataTypes.TEXT,
      field: 'fix_vs_replace_analysis'
    },
    relatedFaultCodes: {
      type: DataTypes.TEXT,
      field: 'related_fault_codes'
    },
    rawClaudeResponse: {
      type: DataTypes.TEXT,
      field: 'raw_claude_response'
    },
    diagnosedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'diagnosed_at'
    },
    cacheKey: {
      type: DataTypes.STRING,
      unique: true,
      field: 'cache_key'
    }
  }, {
    tableName: 'claude_diagnoses',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return ClaudeDiagnosis;
};

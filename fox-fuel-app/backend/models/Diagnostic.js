/**
 * Diagnostic Model
 *
 * Represents a single diagnostic fault code and its analysis
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Diagnostic = sequelize.define('Diagnostic', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    scanId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'scan_id',
      references: {
        model: 'scans',
        key: 'id'
      }
    },
    faultCode: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'fault_code'
    },
    severity: {
      type: DataTypes.STRING,
      validate: {
        isIn: [['critical', 'high', 'medium', 'low', 'info']]
      }
    },
    probableIssue: {
      type: DataTypes.TEXT,
      field: 'probable_issue'
    },
    claudeDiagnosis: {
      type: DataTypes.TEXT,
      field: 'claude_diagnosis'
    },
    recommendedAction: {
      type: DataTypes.TEXT,
      field: 'recommended_action'
    },
    estimatedCost: {
      type: DataTypes.DECIMAL(10, 2),
      field: 'estimated_cost'
    }
  }, {
    tableName: 'diagnostics',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
  });

  return Diagnostic;
};

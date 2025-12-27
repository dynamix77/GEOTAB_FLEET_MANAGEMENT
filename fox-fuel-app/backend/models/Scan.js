/**
 * Scan Model
 *
 * Represents an OBD-II or diagnostic scan session
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Scan = sequelize.define('Scan', {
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
    scanDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'scan_date'
    },
    scannerType: {
      type: DataTypes.STRING,
      field: 'scanner_type',
      validate: {
        isIn: [['OBD2', 'Geotab', 'J1939', 'Manual', 'other']]
      }
    },
    faultCodeCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'fault_code_count',
      validate: {
        min: 0
      }
    },
    freezeFrameData: {
      type: DataTypes.TEXT,
      field: 'freeze_frame_data'
    },
    uploadedBy: {
      type: DataTypes.STRING,
      field: 'uploaded_by'
    }
  }, {
    tableName: 'scans',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
  });

  return Scan;
};

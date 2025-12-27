/**
 * TractorTrailerPairing Model
 *
 * Represents tractor-trailer pairings in the Fox Fuel fleet
 * Supports both fixed (permanent) and flexible pairings
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const TractorTrailerPairing = sequelize.define('TractorTrailerPairing', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    tractor_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'vehicles',
        key: 'id'
      }
    },
    trailer_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'vehicles',
        key: 'id'
      }
    },
    pairing_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    pairing_type: {
      type: DataTypes.STRING(20),
      allowNull: false,
      validate: {
        isIn: [['fixed', 'flexible']]
      }
    },
    status: {
      type: DataTypes.STRING(20),
      defaultValue: 'active',
      validate: {
        isIn: [['active', 'archived']]
      }
    },
    notes: {
      type: DataTypes.TEXT
    }
  }, {
    tableName: 'tractor_trailer_pairings',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return TractorTrailerPairing;
};

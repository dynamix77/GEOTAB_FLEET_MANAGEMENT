/**
 * Notification Model
 * Stores all system notifications for fleet events
 */
module.exports = (sequelize, DataTypes) => {
  const Notification = sequelize.define('Notification', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    vehicle_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'vehicles',
        key: 'id',
      },
    },
    type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        isIn: [['critical_fault', 'offline', 'maintenance_due', 'project_milestone', 'health_warning', 'sync_error', 'system']],
      },
    },
    severity: {
      type: DataTypes.STRING(20),
      allowNull: false,
      validate: {
        isIn: [['RED', 'YELLOW', 'GREEN', 'INFO']],
      },
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    metadata: {
      type: DataTypes.JSONB,
      defaultValue: {},
      comment: 'Additional data like fault codes, costs, etc.',
    },
    is_read: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    read_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  }, {
    tableName: 'notifications',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['vehicle_id'] },
      { fields: ['type'] },
      { fields: ['severity'] },
      { fields: ['is_read'] },
      { fields: ['created_at'] },
    ],
  });

  Notification.associate = (models) => {
    Notification.belongsTo(models.Vehicle, {
      foreignKey: 'vehicle_id',
      as: 'Vehicle',
      onDelete: 'SET NULL',
    });
  };

  return Notification;
};

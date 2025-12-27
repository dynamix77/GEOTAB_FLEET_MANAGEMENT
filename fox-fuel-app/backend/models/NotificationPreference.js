/**
 * NotificationPreference Model
 * User preferences for notification delivery
 */
module.exports = (sequelize, DataTypes) => {
  const NotificationPreference = sequelize.define('NotificationPreference', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    push_enabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    email_enabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    critical_faults: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      comment: 'Receive alerts for RED severity faults',
    },
    offline_alerts: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      comment: 'Receive alerts when vehicles go offline',
    },
    maintenance_reminders: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      comment: 'Receive maintenance due reminders',
    },
    project_updates: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      comment: 'Receive capital project milestone updates',
    },
    quiet_hours_start: {
      type: DataTypes.TIME,
      allowNull: true,
      comment: 'Start of quiet hours (no notifications)',
    },
    quiet_hours_end: {
      type: DataTypes.TIME,
      allowNull: true,
      comment: 'End of quiet hours',
    },
  }, {
    tableName: 'notification_preferences',
    timestamps: true,
    underscored: true,
  });

  return NotificationPreference;
};

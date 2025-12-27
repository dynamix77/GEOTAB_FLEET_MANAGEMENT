/**
 * PushSubscription Model
 * Stores push notification subscriptions for web and mobile
 */
module.exports = (sequelize, DataTypes) => {
  const PushSubscription = sequelize.define('PushSubscription', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    device_type: {
      type: DataTypes.STRING(20),
      allowNull: true,
      validate: {
        isIn: [['web', 'ios', 'android']],
      },
    },
    device_name: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: 'User-friendly device name',
    },
    subscription_endpoint: {
      type: DataTypes.TEXT,
      allowNull: true,
      unique: true,
      comment: 'Web Push API endpoint',
    },
    auth_key: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Web Push auth key',
    },
    p256dh_key: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Web Push p256dh key',
    },
    expo_push_token: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Expo push token for mobile',
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    last_used_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  }, {
    tableName: 'push_subscriptions',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['user_id'] },
      { fields: ['is_active'] },
      { fields: ['device_type'] },
    ],
  });

  return PushSubscription;
};

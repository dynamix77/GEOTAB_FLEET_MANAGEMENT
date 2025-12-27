/**
 * EmailQueue Model
 * Queue for async email sending
 */
module.exports = (sequelize, DataTypes) => {
  const EmailQueue = sequelize.define('EmailQueue', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    recipient_email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        isEmail: true,
      },
    },
    recipient_name: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    subject: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    body: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'Plain text body',
    },
    html_body: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'HTML body for rich emails',
    },
    status: {
      type: DataTypes.STRING(20),
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'processing', 'sent', 'failed', 'cancelled']],
      },
    },
    priority: {
      type: DataTypes.INTEGER,
      defaultValue: 5,
      comment: '1=highest, 10=lowest',
    },
    attempts: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    max_attempts: {
      type: DataTypes.INTEGER,
      defaultValue: 3,
    },
    error_message: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    sent_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    scheduled_for: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'Schedule email for future delivery',
    },
  }, {
    tableName: 'email_queue',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['status'] },
      { fields: ['scheduled_for'] },
      { fields: ['priority'] },
    ],
  });

  return EmailQueue;
};

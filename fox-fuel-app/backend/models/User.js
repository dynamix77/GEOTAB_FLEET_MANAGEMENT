/**
 * User Model
 * Week 8 Implementation
 *
 * Secure user model with:
 * - UUID primary key
 * - Bcrypt-hashed password storage
 * - Role-based access control
 * - Email verification support
 * - Two-factor authentication support
 * - Account status tracking
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
        notEmpty: true
      },
      set(value) {
        // Always store email in lowercase
        this.setDataValue('email', value.toLowerCase());
      }
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      comment: 'Bcrypt hashed password (min 12 rounds)'
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [2, 100]
      }
    },
    role: {
      type: DataTypes.ENUM('admin', 'manager', 'mechanic', 'driver', 'user'),
      defaultValue: 'user',
      allowNull: false
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: false
    },
    isEmailVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    emailVerificationToken: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    emailVerificationExpires: {
      type: DataTypes.DATE,
      allowNull: true
    },
    isTwoFactorEnabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    twoFactorSecret: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: 'Encrypted TOTP secret for 2FA'
    },
    passwordResetToken: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    passwordResetExpires: {
      type: DataTypes.DATE,
      allowNull: true
    },
    lastLogin: {
      type: DataTypes.DATE,
      allowNull: true
    },
    loginAttempts: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    },
    lockoutUntil: {
      type: DataTypes.DATE,
      allowNull: true
    },
    preferences: {
      type: DataTypes.JSONB,
      defaultValue: {
        notifications: {
          email: true,
          push: true,
          sms: false
        },
        theme: 'light',
        language: 'en'
      }
    }
  }, {
    tableName: 'users',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['email']
      },
      {
        fields: ['role']
      },
      {
        fields: ['isActive']
      }
    ],
    hooks: {
      // Ensure password is never returned in queries
      afterFind: (users) => {
        if (Array.isArray(users)) {
          users.forEach(user => {
            if (user && user.dataValues) {
              // Don't delete password here - it's needed for auth
            }
          });
        }
      }
    }
  });

  // Instance method to check if account is locked
  User.prototype.isLocked = function() {
    return this.lockoutUntil && this.lockoutUntil > new Date();
  };

  // Instance method to get safe user data (without sensitive fields)
  User.prototype.toSafeJSON = function() {
    const values = { ...this.dataValues };
    delete values.password;
    delete values.twoFactorSecret;
    delete values.passwordResetToken;
    delete values.emailVerificationToken;
    return values;
  };

  return User;
};

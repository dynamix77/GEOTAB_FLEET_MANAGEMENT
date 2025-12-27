/**
 * Notification Service
 *
 * Handles all notification operations:
 * - Create notifications
 * - Send push notifications
 * - Queue emails
 * - Manage user preferences
 *
 * Week 6 Implementation
 */

const db = require('../models');
const { Notification, NotificationPreference, PushSubscription, EmailQueue, Vehicle } = db;

class NotificationService {
  /**
   * Create a notification and trigger delivery
   */
  async createNotification(data) {
    try {
      const notification = await Notification.create({
        vehicle_id: data.vehicle_id || null,
        type: data.type,
        severity: data.severity,
        title: data.title,
        message: data.message,
        metadata: data.metadata || {},
      });

      console.log(`[Notification] Created: ${data.title} (${data.severity})`);

      // Trigger push notification for critical/urgent alerts
      if (data.severity === 'RED' || data.type === 'critical_fault') {
        await this.sendPushNotifications(notification);
      }

      // Queue email for critical alerts and project milestones
      if (data.severity === 'RED' || data.type === 'project_milestone') {
        await this.queueEmailNotification(notification);
      }

      return notification;
    } catch (error) {
      console.error('[Notification] Failed to create:', error);
      throw error;
    }
  }

  /**
   * Create a critical fault notification
   */
  async createCriticalFaultNotification(vehicle, faultCode, diagnosis, estimatedCost) {
    return this.createNotification({
      vehicle_id: vehicle.id,
      type: 'critical_fault',
      severity: 'RED',
      title: `CRITICAL: Vehicle ${vehicle.number} Fault Detected`,
      message: `${faultCode}: ${diagnosis}. Estimated repair cost: $${estimatedCost}. Park vehicle immediately and schedule repair.`,
      metadata: {
        fault_code: faultCode,
        estimated_cost: estimatedCost,
      },
    });
  }

  /**
   * Create an offline vehicle notification
   */
  async createOfflineNotification(vehicle, lastSeenAt) {
    return this.createNotification({
      vehicle_id: vehicle.id,
      type: 'offline',
      severity: 'YELLOW',
      title: `Vehicle ${vehicle.number} Offline`,
      message: `Vehicle ${vehicle.number} has not synced with Geotab since ${lastSeenAt}. Check connectivity or physical location.`,
      metadata: {
        last_seen_at: lastSeenAt,
      },
    });
  }

  /**
   * Create a maintenance due notification
   */
  async createMaintenanceNotification(vehicle, maintenanceType, dueDate) {
    return this.createNotification({
      vehicle_id: vehicle.id,
      type: 'maintenance_due',
      severity: 'YELLOW',
      title: `Maintenance Due: Vehicle ${vehicle.number}`,
      message: `${maintenanceType} is due for Vehicle ${vehicle.number} on ${dueDate}. Schedule service appointment.`,
      metadata: {
        maintenance_type: maintenanceType,
        due_date: dueDate,
      },
    });
  }

  /**
   * Create a project milestone notification
   */
  async createProjectMilestoneNotification(project, milestone) {
    return this.createNotification({
      vehicle_id: project.vehicle_id,
      type: 'project_milestone',
      severity: 'INFO',
      title: `Project Update: ${project.title}`,
      message: `${milestone} for ${project.title}. Status: ${project.status}.`,
      metadata: {
        project_id: project.id,
        milestone: milestone,
        status: project.status,
      },
    });
  }

  /**
   * Create a health warning notification
   */
  async createHealthWarningNotification(vehicle, healthScore, previousScore) {
    const severity = healthScore < 40 ? 'RED' : 'YELLOW';
    return this.createNotification({
      vehicle_id: vehicle.id,
      type: 'health_warning',
      severity: severity,
      title: `Health Alert: Vehicle ${vehicle.number}`,
      message: `Vehicle ${vehicle.number} health score dropped from ${previousScore} to ${healthScore}. Review recent diagnostics.`,
      metadata: {
        health_score: healthScore,
        previous_score: previousScore,
      },
    });
  }

  /**
   * Get notifications with pagination and filters
   */
  async getNotifications(options = {}) {
    try {
      const {
        limit = 20,
        offset = 0,
        unreadOnly = false,
        severity = null,
        type = null,
        vehicleId = null,
      } = options;

      const where = {};
      if (unreadOnly) where.is_read = false;
      if (severity) where.severity = severity;
      if (type) where.type = type;
      if (vehicleId) where.vehicle_id = vehicleId;

      const notifications = await Notification.findAndCountAll({
        where,
        include: [{
          model: Vehicle,
          as: 'Vehicle',
          attributes: ['id', 'number', 'year', 'make', 'model'],
        }],
        order: [['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset),
      });

      return {
        total: notifications.count,
        notifications: notifications.rows,
        hasMore: offset + notifications.rows.length < notifications.count,
      };
    } catch (error) {
      console.error('[Notification] Failed to get notifications:', error);
      throw error;
    }
  }

  /**
   * Get unread count
   */
  async getUnreadCount() {
    try {
      const count = await Notification.count({
        where: { is_read: false },
      });
      return count;
    } catch (error) {
      console.error('[Notification] Failed to get unread count:', error);
      throw error;
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId) {
    try {
      const notification = await Notification.findByPk(notificationId);
      if (!notification) {
        throw new Error('Notification not found');
      }

      await notification.update({
        is_read: true,
        read_at: new Date(),
      });

      return notification;
    } catch (error) {
      console.error('[Notification] Failed to mark as read:', error);
      throw error;
    }
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead() {
    try {
      const result = await Notification.update(
        {
          is_read: true,
          read_at: new Date(),
        },
        {
          where: { is_read: false },
        }
      );

      return { updated: result[0] };
    } catch (error) {
      console.error('[Notification] Failed to mark all as read:', error);
      throw error;
    }
  }

  /**
   * Delete old notifications (cleanup job)
   */
  async deleteOldNotifications(daysOld = 30) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);

      const result = await Notification.destroy({
        where: {
          created_at: { [db.Sequelize.Op.lt]: cutoffDate },
          is_read: true,
        },
      });

      console.log(`[Notification] Deleted ${result} old notifications`);
      return { deleted: result };
    } catch (error) {
      console.error('[Notification] Failed to delete old notifications:', error);
      throw error;
    }
  }

  /**
   * Get user preferences
   */
  async getPreferences(userId) {
    try {
      let prefs = await NotificationPreference.findOne({
        where: { user_id: userId },
      });

      if (!prefs) {
        // Create default preferences
        prefs = await NotificationPreference.create({
          user_id: userId,
          push_enabled: true,
          email_enabled: true,
          critical_faults: true,
          offline_alerts: true,
          maintenance_reminders: true,
          project_updates: true,
        });
      }

      return prefs;
    } catch (error) {
      console.error('[Notification] Failed to get preferences:', error);
      throw error;
    }
  }

  /**
   * Update user preferences
   */
  async updatePreferences(userId, data) {
    try {
      let prefs = await NotificationPreference.findOne({
        where: { user_id: userId },
      });

      if (!prefs) {
        prefs = await NotificationPreference.create({
          user_id: userId,
          ...data,
        });
      } else {
        await prefs.update(data);
      }

      return prefs;
    } catch (error) {
      console.error('[Notification] Failed to update preferences:', error);
      throw error;
    }
  }

  /**
   * Register push subscription
   */
  async registerPushSubscription(data) {
    try {
      // Check if subscription already exists
      let subscription = null;

      if (data.subscription_endpoint) {
        subscription = await PushSubscription.findOne({
          where: { subscription_endpoint: data.subscription_endpoint },
        });
      } else if (data.expo_push_token) {
        subscription = await PushSubscription.findOne({
          where: { expo_push_token: data.expo_push_token },
        });
      }

      if (subscription) {
        // Update existing subscription
        await subscription.update({
          is_active: true,
          last_used_at: new Date(),
          ...data,
        });
      } else {
        // Create new subscription
        subscription = await PushSubscription.create({
          ...data,
          is_active: true,
        });
      }

      return subscription;
    } catch (error) {
      console.error('[Notification] Failed to register push subscription:', error);
      throw error;
    }
  }

  /**
   * Unregister push subscription
   */
  async unregisterPushSubscription(subscriptionEndpoint) {
    try {
      await PushSubscription.update(
        { is_active: false },
        { where: { subscription_endpoint: subscriptionEndpoint } }
      );
    } catch (error) {
      console.error('[Notification] Failed to unregister push subscription:', error);
      throw error;
    }
  }

  /**
   * Send push notifications to all active subscriptions
   */
  async sendPushNotifications(notification) {
    try {
      const subscriptions = await PushSubscription.findAll({
        where: { is_active: true },
      });

      console.log(`[Push] Sending to ${subscriptions.length} device(s): ${notification.title}`);

      // In production, implement actual push delivery:
      // - For web: Use web-push library
      // - For Expo: Use Expo push API

      for (const sub of subscriptions) {
        try {
          if (sub.expo_push_token) {
            await this.sendExpoPush(sub.expo_push_token, notification);
          } else if (sub.subscription_endpoint) {
            await this.sendWebPush(sub, notification);
          }

          await sub.update({ last_used_at: new Date() });
        } catch (err) {
          console.error(`[Push] Failed to send to ${sub.device_type}:`, err.message);
          // Mark as inactive if delivery fails repeatedly
          if (err.statusCode === 410) {
            await sub.update({ is_active: false });
          }
        }
      }

      return subscriptions.length;
    } catch (error) {
      console.error('[Push] Failed to send push notifications:', error);
      throw error;
    }
  }

  /**
   * Send Expo push notification (for mobile app)
   */
  async sendExpoPush(token, notification) {
    // In production, implement Expo push API call
    // const message = {
    //   to: token,
    //   sound: 'default',
    //   title: notification.title,
    //   body: notification.message,
    //   data: { notificationId: notification.id },
    // };

    console.log(`[Expo Push] Would send to ${token}: ${notification.title}`);
    return true;
  }

  /**
   * Send Web Push notification (for web dashboard)
   */
  async sendWebPush(subscription, notification) {
    // In production, use web-push library
    // const webpush = require('web-push');
    // webpush.sendNotification(subscription, JSON.stringify({
    //   title: notification.title,
    //   body: notification.message,
    //   icon: '/icon.png',
    //   data: { notificationId: notification.id },
    // }));

    console.log(`[Web Push] Would send to ${subscription.device_type}: ${notification.title}`);
    return true;
  }

  /**
   * Queue email notification
   */
  async queueEmailNotification(notification) {
    try {
      const recipientEmail = process.env.FLEET_MANAGER_EMAIL || 'jonathan@foxfuel.com';

      const htmlBody = this.generateEmailHtml(notification);

      const email = await EmailQueue.create({
        recipient_email: recipientEmail,
        recipient_name: 'Fleet Manager',
        subject: `[Fox Fuel Alert] ${notification.title}`,
        body: notification.message,
        html_body: htmlBody,
        status: 'pending',
        priority: notification.severity === 'RED' ? 1 : 5,
      });

      console.log(`[Email] Queued: ${notification.title} → ${recipientEmail}`);
      return email;
    } catch (error) {
      console.error('[Email] Failed to queue:', error);
      throw error;
    }
  }

  /**
   * Generate HTML email body
   */
  generateEmailHtml(notification) {
    const severityColors = {
      RED: '#ef4444',
      YELLOW: '#eab308',
      GREEN: '#22c55e',
      INFO: '#3b82f6',
    };

    const color = severityColors[notification.severity] || '#6b7280';

    return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: ${color}; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
    .content { background: #f9fafb; padding: 20px; border-radius: 0 0 8px 8px; }
    .severity { display: inline-block; padding: 4px 12px; border-radius: 4px; font-weight: bold; color: white; background: ${color}; }
    .footer { margin-top: 20px; font-size: 12px; color: #9ca3af; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="margin: 0;">Fox Fuel Fleet Alert</h1>
    </div>
    <div class="content">
      <p><span class="severity">${notification.severity}</span></p>
      <h2>${notification.title}</h2>
      <p>${notification.message}</p>
      <p style="margin-top: 20px;">
        <a href="${process.env.WEB_URL || 'http://localhost:5173'}/notifications"
           style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
          View in Dashboard
        </a>
      </p>
    </div>
    <div class="footer">
      <p>Fox Fuel Fleet Management System</p>
      <p>This is an automated notification. Do not reply to this email.</p>
    </div>
  </div>
</body>
</html>
    `;
  }

  /**
   * Process email queue (would be called by a job)
   */
  async processEmailQueue() {
    try {
      const pendingEmails = await EmailQueue.findAll({
        where: {
          status: 'pending',
          attempts: { [db.Sequelize.Op.lt]: db.Sequelize.col('max_attempts') },
        },
        order: [['priority', 'ASC'], ['created_at', 'ASC']],
        limit: 10,
      });

      for (const email of pendingEmails) {
        try {
          await email.update({ status: 'processing', attempts: email.attempts + 1 });

          // In production, implement actual email sending
          // await sendEmail(email);

          console.log(`[Email] Would send to ${email.recipient_email}: ${email.subject}`);

          await email.update({ status: 'sent', sent_at: new Date() });
        } catch (err) {
          console.error(`[Email] Send failed:`, err.message);
          await email.update({
            status: email.attempts >= email.max_attempts ? 'failed' : 'pending',
            error_message: err.message,
          });
        }
      }

      return pendingEmails.length;
    } catch (error) {
      console.error('[Email] Failed to process queue:', error);
      throw error;
    }
  }
}

module.exports = new NotificationService();

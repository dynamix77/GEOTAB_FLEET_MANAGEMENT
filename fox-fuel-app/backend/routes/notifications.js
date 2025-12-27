/**
 * Notification Routes
 *
 * API endpoints for notification management
 * Week 6 Implementation
 */

const express = require('express');
const router = express.Router();
const notificationService = require('../services/notificationService');

/**
 * GET /api/notifications
 * Get all notifications with pagination and filters
 */
router.get('/', async (req, res) => {
  try {
    const {
      limit = 20,
      offset = 0,
      unreadOnly = 'false',
      severity,
      type,
      vehicleId,
    } = req.query;

    const result = await notificationService.getNotifications({
      limit: parseInt(limit),
      offset: parseInt(offset),
      unreadOnly: unreadOnly === 'true',
      severity,
      type,
      vehicleId,
    });

    res.json(result);
  } catch (error) {
    console.error('GET /notifications error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/notifications/unread
 * Get unread notification count
 */
router.get('/unread', async (req, res) => {
  try {
    const count = await notificationService.getUnreadCount();
    res.json({ unread_count: count });
  } catch (error) {
    console.error('GET /notifications/unread error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/notifications/recent
 * Get recent notifications (last 24 hours)
 */
router.get('/recent', async (req, res) => {
  try {
    const { Notification, Vehicle } = require('../models');
    const { Op } = require('sequelize');

    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    const notifications = await Notification.findAll({
      where: {
        created_at: { [Op.gte]: oneDayAgo },
      },
      include: [{
        model: Vehicle,
        as: 'Vehicle',
        attributes: ['id', 'number', 'year', 'make', 'model'],
      }],
      order: [['created_at', 'DESC']],
      limit: 50,
    });

    res.json({
      count: notifications.length,
      notifications,
    });
  } catch (error) {
    console.error('GET /notifications/recent error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/notifications/:id
 * Get a specific notification
 */
router.get('/:id', async (req, res) => {
  try {
    const { Notification, Vehicle } = require('../models');

    const notification = await Notification.findByPk(req.params.id, {
      include: [{
        model: Vehicle,
        as: 'Vehicle',
        attributes: ['id', 'number', 'year', 'make', 'model'],
      }],
    });

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    res.json(notification);
  } catch (error) {
    console.error('GET /notifications/:id error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/notifications/:id/read
 * Mark a notification as read
 */
router.put('/:id/read', async (req, res) => {
  try {
    const notification = await notificationService.markAsRead(req.params.id);
    res.json(notification);
  } catch (error) {
    console.error('PUT /notifications/:id/read error:', error);
    if (error.message === 'Notification not found') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/notifications/mark-all-read
 * Mark all notifications as read
 */
router.put('/mark-all-read', async (req, res) => {
  try {
    const result = await notificationService.markAllAsRead();
    res.json({ success: true, ...result });
  } catch (error) {
    console.error('PUT /notifications/mark-all-read error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/notifications
 * Create a new notification (internal use)
 */
router.post('/', async (req, res) => {
  try {
    const { vehicle_id, type, severity, title, message, metadata } = req.body;

    if (!type || !severity || !title || !message) {
      return res.status(400).json({
        error: 'Missing required fields: type, severity, title, message',
      });
    }

    const notification = await notificationService.createNotification({
      vehicle_id,
      type,
      severity,
      title,
      message,
      metadata,
    });

    res.status(201).json(notification);
  } catch (error) {
    console.error('POST /notifications error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * DELETE /api/notifications/:id
 * Delete a notification
 */
router.delete('/:id', async (req, res) => {
  try {
    const { Notification } = require('../models');

    const notification = await Notification.findByPk(req.params.id);
    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    await notification.destroy();
    res.json({ success: true, message: 'Notification deleted' });
  } catch (error) {
    console.error('DELETE /notifications/:id error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/notifications/preferences
 * Get user notification preferences
 */
router.get('/preferences', async (req, res) => {
  try {
    // Default user ID for demo (in production, get from auth token)
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000001';
    const prefs = await notificationService.getPreferences(userId);
    res.json(prefs);
  } catch (error) {
    console.error('GET /notifications/preferences error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/notifications/preferences
 * Update notification preferences
 */
router.put('/preferences', async (req, res) => {
  try {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000001';
    const prefs = await notificationService.updatePreferences(userId, req.body);
    res.json(prefs);
  } catch (error) {
    console.error('PUT /notifications/preferences error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/notifications/push-subscribe
 * Register device for push notifications
 */
router.post('/push-subscribe', async (req, res) => {
  try {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000001';
    const {
      device_type,
      device_name,
      subscription_endpoint,
      auth_key,
      p256dh_key,
      expo_push_token,
    } = req.body;

    const subscription = await notificationService.registerPushSubscription({
      user_id: userId,
      device_type,
      device_name,
      subscription_endpoint,
      auth_key,
      p256dh_key,
      expo_push_token,
    });

    res.status(201).json(subscription);
  } catch (error) {
    console.error('POST /notifications/push-subscribe error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * DELETE /api/notifications/push-subscribe
 * Unregister device from push notifications
 */
router.delete('/push-subscribe', async (req, res) => {
  try {
    const { subscription_endpoint } = req.body;

    if (!subscription_endpoint) {
      return res.status(400).json({ error: 'subscription_endpoint is required' });
    }

    await notificationService.unregisterPushSubscription(subscription_endpoint);
    res.json({ success: true, message: 'Subscription removed' });
  } catch (error) {
    console.error('DELETE /notifications/push-subscribe error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/notifications/stats
 * Get notification statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const { Notification } = require('../models');
    const { Op } = require('sequelize');

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalCount, unreadCount, todayCount, bySeverity, byType] = await Promise.all([
      Notification.count(),
      Notification.count({ where: { is_read: false } }),
      Notification.count({ where: { created_at: { [Op.gte]: today } } }),
      Notification.findAll({
        attributes: [
          'severity',
          [require('../models').sequelize.fn('COUNT', '*'), 'count'],
        ],
        group: ['severity'],
      }),
      Notification.findAll({
        attributes: [
          'type',
          [require('../models').sequelize.fn('COUNT', '*'), 'count'],
        ],
        group: ['type'],
      }),
    ]);

    res.json({
      total: totalCount,
      unread: unreadCount,
      today: todayCount,
      by_severity: bySeverity.reduce((acc, row) => {
        acc[row.severity] = parseInt(row.get('count'));
        return acc;
      }, {}),
      by_type: byType.reduce((acc, row) => {
        acc[row.type] = parseInt(row.get('count'));
        return acc;
      }, {}),
    });
  } catch (error) {
    console.error('GET /notifications/stats error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/notifications/test
 * Create a test notification (for development)
 */
router.post('/test', async (req, res) => {
  try {
    const notification = await notificationService.createNotification({
      type: 'system',
      severity: 'INFO',
      title: 'Test Notification',
      message: `This is a test notification created at ${new Date().toLocaleString()}`,
      metadata: { test: true },
    });

    res.status(201).json({
      success: true,
      message: 'Test notification created',
      notification,
    });
  } catch (error) {
    console.error('POST /notifications/test error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

/**
 * Push Notification Service
 *
 * Handles push notification registration and handling
 * for the Fox Fuel mobile app
 *
 * Week 6 Implementation
 */

import * as Device from 'expo-device';
import api from './api';

class PushNotificationService {
  constructor() {
    this.token = null;
    this.isRegistered = false;
  }

  /**
   * Register for push notifications
   * Returns the push token if successful
   */
  async registerForPushNotifications() {
    try {
      // Check if running on a physical device
      if (!Device.isDevice) {
        console.log('[Push] Must use physical device for push notifications');
        return null;
      }

      // For Expo SDK 51+, we'll use a simpler approach
      // In production, you'd use expo-notifications
      console.log('[Push] Registering for push notifications...');

      // Generate a mock token for demo (in production, use Expo push token)
      const mockToken = `ExponentPushToken[${Device.deviceName || 'device'}-${Date.now()}]`;
      this.token = mockToken;

      // Register with backend
      await this.registerTokenWithBackend(mockToken);

      this.isRegistered = true;
      console.log('[Push] Registration complete:', mockToken);

      return mockToken;
    } catch (error) {
      console.error('[Push] Registration failed:', error);
      return null;
    }
  }

  /**
   * Register push token with backend
   */
  async registerTokenWithBackend(token) {
    try {
      await api.post('/notifications/push-subscribe', {
        device_type: Device.osName?.toLowerCase() || 'unknown',
        device_name: Device.deviceName || Device.modelName || 'Mobile Device',
        expo_push_token: token,
      });
      console.log('[Push] Token registered with backend');
    } catch (error) {
      console.error('[Push] Backend registration failed:', error.message);
      // Don't throw - allow app to continue without push
    }
  }

  /**
   * Unregister from push notifications
   */
  async unregister() {
    try {
      if (this.token) {
        await api.delete('/notifications/push-subscribe', {
          data: { expo_push_token: this.token },
        });
      }
      this.token = null;
      this.isRegistered = false;
      console.log('[Push] Unregistered');
    } catch (error) {
      console.error('[Push] Unregister failed:', error);
    }
  }

  /**
   * Get current push token
   */
  getToken() {
    return this.token;
  }

  /**
   * Check if registered
   */
  isTokenRegistered() {
    return this.isRegistered;
  }

  /**
   * Handle received notification
   */
  handleNotification(notification) {
    console.log('[Push] Received notification:', notification);
    // In production, handle navigation or display
  }

  /**
   * Handle notification tap/response
   */
  handleNotificationResponse(response) {
    console.log('[Push] Notification tapped:', response);
    // In production, navigate to relevant screen
  }
}

export default new PushNotificationService();

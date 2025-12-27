import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import api from '../services/api';
import colors, { getSeverityColor } from '../utils/colors';
import { timeAgo } from '../utils/helpers';

export default function NotificationsScreen({ navigation }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();

    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchNotifications();
      fetchUnreadCount();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications', {
        params: { limit: 50 },
      });
      setNotifications(response.data.notifications || []);
    } catch (error) {
      console.log('Failed to fetch notifications:', error.message);
      // Use mock data if API fails
      setNotifications(getMockNotifications());
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await api.get('/notifications/unread');
      setUnreadCount(response.data.unread_count || 0);
    } catch (error) {
      console.log('Failed to fetch unread count:', error.message);
    }
  };

  const getMockNotifications = () => [
    {
      id: '1',
      type: 'critical_fault',
      severity: 'RED',
      title: 'CRITICAL: Vehicle 117 - P0087',
      message: 'Fuel Rail Pressure Too Low. Estimated repair: $1,200. Park immediately.',
      is_read: false,
      created_at: new Date(Date.now() - 30 * 60000).toISOString(),
      Vehicle: { number: '117', year: 2019, make: 'Freightliner', model: 'M2 106' },
    },
    {
      id: '2',
      type: 'offline',
      severity: 'YELLOW',
      title: 'Vehicle 122 Offline',
      message: 'Vehicle 122 has not synced since 2 hours ago. Check connectivity.',
      is_read: false,
      created_at: new Date(Date.now() - 2 * 60 * 60000).toISOString(),
      Vehicle: { number: '122', year: 2020, make: 'Freightliner', model: 'M2 106' },
    },
    {
      id: '3',
      type: 'health_warning',
      severity: 'YELLOW',
      title: 'Health Alert: Vehicle 119 at 45%',
      message: 'Vehicle 119 health score is at 45%. Review recent diagnostics.',
      is_read: true,
      created_at: new Date(Date.now() - 5 * 60 * 60000).toISOString(),
      Vehicle: { number: '119', year: 2018, make: 'Freightliner', model: 'M2 106' },
    },
    {
      id: '4',
      type: 'project_milestone',
      severity: 'INFO',
      title: 'Project Update: Vehicle 121 Replacement',
      message: 'Vehicle ordering phase completed. Status: In Progress.',
      is_read: true,
      created_at: new Date(Date.now() - 24 * 60 * 60000).toISOString(),
      Vehicle: { number: '121', year: 2019, make: 'Freightliner', model: 'M2 106' },
    },
  ];

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchNotifications(), fetchUnreadCount()]);
    setRefreshing(false);
  }, []);

  const markAsRead = async (notificationId) => {
    try {
      await api.put(`/notifications/${notificationId}/read`);
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId ? { ...n, is_read: true, read_at: new Date().toISOString() } : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.log('Failed to mark as read:', error.message);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/mark-all-read');
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, is_read: true, read_at: new Date().toISOString() }))
      );
      setUnreadCount(0);
      Alert.alert('Done', 'All notifications marked as read');
    } catch (error) {
      console.log('Failed to mark all as read:', error.message);
      Alert.alert('Error', 'Failed to mark all as read');
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'critical_fault':
        return '⚠️';
      case 'offline':
        return '📡';
      case 'health_warning':
        return '💔';
      case 'maintenance_due':
        return '🔧';
      case 'project_milestone':
        return '📋';
      default:
        return '🔔';
    }
  };

  const renderNotification = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.notificationCard,
        {
          backgroundColor: item.is_read ? colors.gray50 : colors.primaryBg,
          borderLeftColor: getSeverityColor(item.severity),
        },
      ]}
      onPress={() => !item.is_read && markAsRead(item.id)}
      activeOpacity={0.7}
    >
      <View style={styles.notificationContent}>
        <View style={styles.notificationHeader}>
          <Text style={styles.typeIcon}>{getTypeIcon(item.type)}</Text>
          <View
            style={[
              styles.severityBadge,
              { backgroundColor: getSeverityColor(item.severity) },
            ]}
          >
            <Text style={styles.severityText}>{item.severity}</Text>
          </View>
          {!item.is_read && <View style={styles.unreadDot} />}
        </View>
        <Text style={styles.notificationTitle}>{item.title}</Text>
        <Text style={styles.notificationMessage} numberOfLines={3}>
          {item.message}
        </Text>
        {item.Vehicle && (
          <Text style={styles.vehicleInfo}>
            Vehicle: {item.Vehicle.number} ({item.Vehicle.year} {item.Vehicle.make})
          </Text>
        )}
        <Text style={styles.timestamp}>{timeAgo(item.created_at)}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading notifications...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity style={styles.markAllButton} onPress={markAllAsRead}>
            <Text style={styles.markAllButtonText}>Mark all as read</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Notification List */}
      {notifications.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🔔</Text>
          <Text style={styles.emptyTitle}>No Notifications</Text>
          <Text style={styles.emptyText}>You're all caught up!</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={renderNotification}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.textSecondary,
  },
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
  },
  unreadBadge: {
    backgroundColor: colors.danger,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginLeft: 12,
  },
  unreadBadgeText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
  markAllButton: {
    marginTop: 8,
  },
  markAllButtonText: {
    color: colors.primaryBg,
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  listContainer: {
    padding: 12,
  },
  notificationCard: {
    flexDirection: 'row',
    padding: 16,
    marginBottom: 10,
    borderRadius: 12,
    borderLeftWidth: 4,
    shadowColor: colors.black,
    shadowOpacity: 0.05,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  notificationContent: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  typeIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  severityText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
    marginLeft: 'auto',
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 8,
  },
  vehicleInfo: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '500',
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 11,
    color: colors.gray400,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});

/**
 * Notifications Page
 *
 * Displays all fleet notifications with real-time updates
 * Week 6 Implementation
 */

import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState('all'); // all, unread, critical, warning

  useEffect(() => {
    fetchData();

    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [notificationsRes, statsRes] = await Promise.all([
        api.get('/notifications', { params: { limit: 100 } }),
        api.get('/notifications/stats').catch(() => ({ data: null })),
      ]);

      setNotifications(notificationsRes.data.notifications || []);
      setUnreadCount(
        (notificationsRes.data.notifications || []).filter((n) => !n.is_read).length
      );

      if (statsRes.data) {
        setStats(statsRes.data);
      }

      setError(null);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
      setError('Failed to load notifications');
      // Use mock data for demo
      setNotifications(getMockNotifications());
      setUnreadCount(2);
    } finally {
      setLoading(false);
    }
  };

  const getMockNotifications = () => [
    {
      id: '1',
      type: 'critical_fault',
      severity: 'RED',
      title: 'CRITICAL: Vehicle 117 - P0087',
      message:
        'Fuel Rail Pressure Too Low. Estimated repair: $1,200. Park immediately.',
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

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, is_read: true, read_at: new Date().toISOString() } : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/mark-all-read');
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, is_read: true, read_at: new Date().toISOString() }))
      );
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const createTestNotification = async () => {
    try {
      await api.post('/notifications/test');
      fetchData();
    } catch (err) {
      console.error('Failed to create test notification:', err);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'RED':
        return 'border-red-500 bg-red-50';
      case 'YELLOW':
        return 'border-yellow-500 bg-yellow-50';
      case 'GREEN':
        return 'border-green-500 bg-green-50';
      case 'INFO':
        return 'border-blue-500 bg-blue-50';
      default:
        return 'border-gray-500 bg-gray-50';
    }
  };

  const getSeverityBadgeColor = (severity) => {
    switch (severity) {
      case 'RED':
        return 'bg-red-500';
      case 'YELLOW':
        return 'bg-yellow-500';
      case 'GREEN':
        return 'bg-green-500';
      case 'INFO':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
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

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hr ago`;
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  const filteredNotifications = notifications.filter((n) => {
    switch (filter) {
      case 'unread':
        return !n.is_read;
      case 'critical':
        return n.severity === 'RED';
      case 'warning':
        return n.severity === 'YELLOW';
      default:
        return true;
    }
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex gap-2 mt-4 sm:mt-0">
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition"
            >
              Mark all as read
            </button>
          )}
          <button
            onClick={createTestNotification}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition"
          >
            + Test Alert
          </button>
          <button
            onClick={fetchData}
            className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            <p className="text-sm text-gray-500">Total</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <p className="text-2xl font-bold text-blue-600">{stats.unread}</p>
            <p className="text-sm text-gray-500">Unread</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <p className="text-2xl font-bold text-red-600">
              {stats.by_severity?.RED || 0}
            </p>
            <p className="text-sm text-gray-500">Critical</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <p className="text-2xl font-bold text-green-600">{stats.today}</p>
            <p className="text-sm text-gray-500">Today</p>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {[
          { key: 'all', label: 'All' },
          { key: 'unread', label: 'Unread' },
          { key: 'critical', label: 'Critical' },
          { key: 'warning', label: 'Warning' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition ${
              filter === tab.key
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Notification List */}
      {filteredNotifications.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <p className="text-4xl mb-4">🔔</p>
          <p className="text-xl font-medium text-gray-700">No notifications</p>
          <p className="text-gray-500 mt-2">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredNotifications.map((notification) => (
            <div
              key={notification.id}
              onClick={() => !notification.is_read && markAsRead(notification.id)}
              className={`p-4 rounded-lg border-l-4 cursor-pointer transition hover:shadow-md ${getSeverityColor(
                notification.severity
              )} ${notification.is_read ? 'opacity-70' : ''}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xl">{getTypeIcon(notification.type)}</span>
                    <span
                      className={`px-2 py-0.5 text-xs font-bold text-white rounded ${getSeverityBadgeColor(
                        notification.severity
                      )}`}
                    >
                      {notification.severity}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatTimeAgo(notification.created_at)}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {notification.title}
                  </h3>
                  <p className="text-gray-600 mt-1">{notification.message}</p>
                  {notification.Vehicle && (
                    <p className="text-sm text-gray-500 mt-2">
                      Vehicle: {notification.Vehicle.number} ({notification.Vehicle.year}{' '}
                      {notification.Vehicle.make})
                    </p>
                  )}
                </div>
                {!notification.is_read && (
                  <div className="w-3 h-3 bg-blue-500 rounded-full flex-shrink-0 ml-4 mt-2"></div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Auto-refresh indicator */}
      <div className="text-center text-gray-400 text-sm mt-8">
        Auto-refreshing every 30 seconds
      </div>
    </div>
  );
}

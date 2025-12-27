/**
 * Analytics Hooks
 * Week 10 Implementation
 *
 * Custom hooks for fetching and caching analytics data
 */

import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

/**
 * Hook for fetching analytics data with caching
 * @param {string} endpoint - API endpoint (e.g., 'fleet-health-trend')
 * @param {number} ttl - Cache TTL in milliseconds (default 60s)
 */
export function useAnalyticsData(endpoint, ttl = 60000) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async (forceRefresh = false) => {
    const cacheKey = `analytics:${endpoint}`;
    const cached = sessionStorage.getItem(cacheKey);
    const cacheTime = sessionStorage.getItem(`${cacheKey}:time`);

    // Use cache if valid and not forcing refresh
    if (!forceRefresh && cached && cacheTime && Date.now() - parseInt(cacheTime) < ttl) {
      try {
        setData(JSON.parse(cached));
        setLoading(false);
        return;
      } catch (e) {
        // Invalid cache, fetch fresh
      }
    }

    setLoading(true);
    setError(null);

    try {
      const response = await api.get(`/analytics/${endpoint}`);
      const responseData = response.data.data || response.data;

      setData(responseData);
      sessionStorage.setItem(cacheKey, JSON.stringify(responseData));
      sessionStorage.setItem(`${cacheKey}:time`, Date.now().toString());
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  }, [endpoint, ttl]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refresh = useCallback(() => {
    fetchData(true);
  }, [fetchData]);

  return { data, loading, error, refresh };
}

/**
 * Hook for fetching comprehensive analytics report
 */
export function useComprehensiveReport() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReport = useCallback(async (forceRefresh = false) => {
    const cacheKey = 'analytics:comprehensive';
    const cached = sessionStorage.getItem(cacheKey);
    const cacheTime = sessionStorage.getItem(`${cacheKey}:time`);

    // Cache for 5 minutes
    if (!forceRefresh && cached && cacheTime && Date.now() - parseInt(cacheTime) < 300000) {
      try {
        setReport(JSON.parse(cached));
        setLoading(false);
        return;
      } catch (e) {
        // Invalid cache
      }
    }

    setLoading(true);
    setError(null);

    try {
      const response = await api.get('/analytics/comprehensive');
      setReport(response.data);
      sessionStorage.setItem(cacheKey, JSON.stringify(response.data));
      sessionStorage.setItem(`${cacheKey}:time`, Date.now().toString());
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const refresh = useCallback(() => {
    fetchReport(true);
  }, [fetchReport]);

  return { report, loading, error, refresh };
}

/**
 * Hook for multiple analytics endpoints
 */
export function useMultipleAnalytics(endpoints) {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      const results = {};
      const newErrors = {};

      await Promise.all(
        endpoints.map(async (endpoint) => {
          try {
            const response = await api.get(`/analytics/${endpoint}`);
            results[endpoint] = response.data.data || response.data;
          } catch (err) {
            newErrors[endpoint] = err.message;
          }
        })
      );

      setData(results);
      setErrors(newErrors);
      setLoading(false);
    };

    fetchAll();
  }, [endpoints.join(',')]);

  return { data, loading, errors };
}

export default useAnalyticsData;

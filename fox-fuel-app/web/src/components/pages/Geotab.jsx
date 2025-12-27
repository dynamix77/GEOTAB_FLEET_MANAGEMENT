import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';

export default function Geotab() {
  const [dashboard, setDashboard] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [syncStatus, setSyncStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [dashboardRes, vehiclesRes, syncRes] = await Promise.all([
        api.get('/geotab/dashboard'),
        api.get('/geotab/vehicles'),
        api.get('/geotab/sync-status')
      ]);
      setDashboard(dashboardRes.data);
      setVehicles(vehiclesRes.data);
      setSyncStatus(syncRes.data);
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Error fetching Geotab data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [autoRefresh, fetchData]);

  const handleManualSync = async () => {
    setSyncing(true);
    try {
      await api.post('/geotab/sync-now');
      // Wait a moment then refresh
      setTimeout(fetchData, 2000);
    } catch (error) {
      console.error('Error triggering sync:', error);
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  const onlineVehicles = vehicles.filter(v => v.isOnline);
  const vehiclesWithFaults = vehicles.filter(v => v.activeFaultCount > 0);
  const criticalVehicles = vehicles.filter(v => v.activeFaultCount >= 3);

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <span className="text-green-500">●</span>
            Live Fleet Monitor
          </h1>
          <p className="text-gray-600 mt-1">
            Real-time Geotab integration • Last updated: {lastRefresh.toLocaleTimeString()}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded border-gray-300"
            />
            Auto-refresh (30s)
          </label>
          <button
            onClick={handleManualSync}
            disabled={syncing}
            className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 ${
              syncing
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-900 text-white hover:bg-blue-800'
            }`}
          >
            {syncing ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Syncing...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Sync Now
              </>
            )}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <SummaryCard
          title="Fleet Online"
          value={`${onlineVehicles.length}/${vehicles.length}`}
          icon="📡"
          color="green"
          subtitle="Vehicles connected"
        />
        <SummaryCard
          title="Active Faults"
          value={dashboard?.totalActiveFaults || 0}
          icon="⚠️"
          color={dashboard?.totalActiveFaults > 0 ? 'yellow' : 'green'}
          subtitle={`${vehiclesWithFaults.length} vehicles affected`}
        />
        <SummaryCard
          title="Critical Alerts"
          value={criticalVehicles.length}
          icon="🚨"
          color={criticalVehicles.length > 0 ? 'red' : 'green'}
          subtitle="Vehicles need attention"
        />
        <SummaryCard
          title="Avg Health"
          value={`${Math.round(dashboard?.averageHealth || 0)}%`}
          icon="💚"
          color={dashboard?.averageHealth >= 70 ? 'green' : dashboard?.averageHealth >= 40 ? 'yellow' : 'red'}
          subtitle="Fleet health score"
        />
      </div>

      {/* Sync Status */}
      {syncStatus && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-3 h-3 rounded-full ${syncStatus.isScheduled ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
              <div>
                <span className="font-medium text-gray-900">Geotab Sync</span>
                <span className="text-gray-500 ml-2">
                  {syncStatus.isScheduled ? 'Running' : 'Stopped'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-8 text-sm text-gray-600">
              <div>
                <span className="font-medium">Last Sync:</span>{' '}
                {syncStatus.lastRun ? new Date(syncStatus.lastRun).toLocaleString() : 'Never'}
              </div>
              <div>
                <span className="font-medium">Next Sync:</span>{' '}
                {syncStatus.nextRun ? new Date(syncStatus.nextRun).toLocaleTimeString() : 'N/A'}
              </div>
              <div>
                <span className="font-medium">Interval:</span>{' '}
                {syncStatus.syncIntervalMinutes} min
              </div>
              <div className={`px-2 py-1 rounded text-xs font-medium ${
                syncStatus.geotabConnection?.isConnected
                  ? 'bg-green-100 text-green-800'
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {syncStatus.geotabConnection?.isConnected ? 'API Connected' : 'Mock Mode'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Critical Vehicles Alert */}
      {criticalVehicles.length > 0 && (
        <div className="bg-red-50 border-2 border-red-300 rounded-xl p-6 mb-8">
          <h2 className="text-xl font-bold text-red-800 flex items-center gap-2 mb-4">
            <span className="text-2xl">🚨</span>
            Critical Vehicles Requiring Immediate Attention
          </h2>
          <div className="grid grid-cols-3 gap-4">
            {criticalVehicles.map(vehicle => (
              <div key={vehicle.id} className="bg-white border border-red-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg font-bold text-red-800">{vehicle.number}</span>
                  <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded">
                    {vehicle.activeFaultCount} FAULTS
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </p>
                <p className="text-sm text-red-600 mt-2">
                  Health: {vehicle.healthScore}%
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vehicle Status Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Fleet Status</h2>
          <div className="flex gap-4 text-sm">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              Online ({onlineVehicles.length})
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-gray-400"></span>
              Offline ({vehicles.length - onlineVehicles.length})
            </span>
          </div>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Status</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Vehicle</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Type</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Health</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Active Faults</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Last Location</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Last Sync</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {vehicles.map(vehicle => (
              <VehicleRow key={vehicle.id} vehicle={vehicle} />
            ))}
          </tbody>
        </table>
      </div>

      {/* Fleet Map Placeholder */}
      <div className="mt-8 bg-gray-100 rounded-xl border-2 border-dashed border-gray-300 p-12">
        <div className="text-center text-gray-500">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
          <h3 className="text-lg font-medium text-gray-700">Fleet Map Coming Soon</h3>
          <p className="mt-2">Real-time GPS tracking visualization will be displayed here</p>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, icon, color, subtitle }) {
  const colorClasses = {
    green: 'bg-green-50 border-green-200',
    yellow: 'bg-yellow-50 border-yellow-200',
    red: 'bg-red-50 border-red-200',
    blue: 'bg-blue-50 border-blue-200',
  };

  const textClasses = {
    green: 'text-green-600',
    yellow: 'text-yellow-600',
    red: 'text-red-600',
    blue: 'text-blue-600',
  };

  return (
    <div className={`rounded-xl border-2 p-6 ${colorClasses[color]}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl">{icon}</span>
        <span className={`text-3xl font-bold ${textClasses[color]}`}>{value}</span>
      </div>
      <h3 className="font-semibold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-600">{subtitle}</p>
    </div>
  );
}

function VehicleRow({ vehicle }) {
  const typeIcons = {
    straight_truck: '🚛',
    tractor: '🚜',
    trailer: '📦',
  };

  const healthColor = vehicle.healthScore >= 70 ? 'green' : vehicle.healthScore >= 40 ? 'yellow' : 'red';

  const gps = vehicle.lastLocation ? JSON.parse(vehicle.lastLocation) : null;

  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${vehicle.isOnline ? 'bg-green-500' : 'bg-gray-400'}`} />
          <span className={`text-sm font-medium ${vehicle.isOnline ? 'text-green-600' : 'text-gray-500'}`}>
            {vehicle.isOnline ? 'Online' : 'Offline'}
          </span>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="text-xl">{typeIcons[vehicle.type] || '🚗'}</span>
          <div>
            <span className="font-bold text-blue-900">{vehicle.number}</span>
            <p className="text-sm text-gray-500">
              {vehicle.year} {vehicle.make}
            </p>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 text-gray-600 capitalize">
        {vehicle.type?.replace('_', ' ')}
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="w-16 bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${
                healthColor === 'green' ? 'bg-green-500' :
                healthColor === 'yellow' ? 'bg-yellow-500' : 'bg-red-500'
              }`}
              style={{ width: `${vehicle.healthScore}%` }}
            />
          </div>
          <span className={`text-sm font-medium ${
            healthColor === 'green' ? 'text-green-600' :
            healthColor === 'yellow' ? 'text-yellow-600' : 'text-red-600'
          }`}>
            {vehicle.healthScore}%
          </span>
        </div>
      </td>
      <td className="px-6 py-4">
        {vehicle.activeFaultCount > 0 ? (
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
            vehicle.activeFaultCount >= 3
              ? 'bg-red-100 text-red-800'
              : 'bg-yellow-100 text-yellow-800'
          }`}>
            {vehicle.activeFaultCount} fault{vehicle.activeFaultCount > 1 ? 's' : ''}
          </span>
        ) : (
          <span className="text-green-600 text-sm">None</span>
        )}
      </td>
      <td className="px-6 py-4 text-sm text-gray-600">
        {gps ? (
          <span title={`${gps.latitude}, ${gps.longitude}`}>
            📍 {gps.latitude?.toFixed(4)}, {gps.longitude?.toFixed(4)}
          </span>
        ) : (
          <span className="text-gray-400">No data</span>
        )}
      </td>
      <td className="px-6 py-4 text-sm text-gray-500">
        {vehicle.lastSync ? new Date(vehicle.lastSync).toLocaleString() : 'Never'}
      </td>
    </tr>
  );
}

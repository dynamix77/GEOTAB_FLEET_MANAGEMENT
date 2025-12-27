/**
 * Analytics Page
 * Week 10 - Advanced Analytics Dashboard
 *
 * Features:
 * - Fleet health trends (90 days)
 * - Maintenance cost trends (12 months)
 * - Vehicle health distribution
 * - Repair frequency by type
 * - Top vehicles by repair cost
 * - Monthly summary
 * - Export functionality
 */

import { useState } from 'react';
import { useAnalyticsData, useComprehensiveReport } from '../../hooks/useAnalytics';
import {
  LineChartComponent,
  BarChartComponent,
  PieChartComponent,
  AreaChartComponent,
  StatCard
} from '../charts/ChartWrapper';
import exportService from '../../services/exportService';

export default function Analytics() {
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch analytics data
  const { data: healthTrend, loading: healthTrendLoading } = useAnalyticsData('fleet-health-trend');
  const { data: costTrend, loading: costTrendLoading } = useAnalyticsData('maintenance-cost-trend');
  const { data: healthDistribution, loading: distLoading } = useAnalyticsData('health-distribution');
  const { data: repairFrequency, loading: freqLoading } = useAnalyticsData('repair-frequency');
  const { data: topVehicles, loading: topLoading } = useAnalyticsData('top-vehicles');
  const { data: monthlySummary, loading: monthlyLoading } = useAnalyticsData('monthly-summary');
  const { data: fleetSummary, loading: summaryLoading } = useAnalyticsData('fleet-summary');
  const { data: fleetHealth, loading: healthLoading } = useAnalyticsData('fleet-health');
  const { report, loading: reportLoading, refresh: refreshReport } = useComprehensiveReport();

  // Format helpers
  const formatCurrency = (value) => `$${(value || 0).toLocaleString()}`;
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Export handlers
  const handleExportJSON = () => {
    if (report) {
      exportService.exportAnalyticsReport(report, 'json');
    }
  };

  const handleExportCSV = () => {
    if (report) {
      exportService.exportAnalyticsReport(report, 'csv');
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'trends', label: 'Trends' },
    { id: 'costs', label: 'Costs' },
    { id: 'vehicles', label: 'Vehicles' }
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Fleet Analytics</h1>
          <p className="text-gray-600 mt-1">Comprehensive fleet performance insights</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExportCSV}
            disabled={reportLoading}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export CSV
          </button>
          <button
            onClick={handleExportJSON}
            disabled={reportLoading}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export JSON
          </button>
          <button
            onClick={refreshReport}
            disabled={reportLoading}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            <svg className={`w-4 h-4 ${reportLoading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="flex gap-8">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 px-1 font-medium text-sm border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* KPI Cards */}
          <div className="grid grid-cols-4 gap-6">
            <StatCard
              title="Fleet Health"
              value={`${fleetHealth?.overallHealth || 0}%`}
              subtitle={`${fleetHealth?.healthyCount || 0} healthy vehicles`}
              color={fleetHealth?.overallHealth >= 70 ? 'green' : 'orange'}
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />
            <StatCard
              title="Active Vehicles"
              value={fleetSummary?.totalActive || 0}
              subtitle="In service"
              color="blue"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
              }
            />
            <StatCard
              title="Critical Alerts"
              value={fleetHealth?.criticalCount || 0}
              subtitle="Require attention"
              color="red"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              }
            />
            <StatCard
              title="Avg Fleet Age"
              value={`${fleetSummary?.averageFleetAge || 0} yrs`}
              subtitle="Average vehicle age"
              color="yellow"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />
          </div>

          {/* Health Distribution & Repair Frequency */}
          <div className="grid grid-cols-2 gap-6">
            <PieChartComponent
              data={healthDistribution}
              nameKey="category"
              valueKey="count"
              title="Vehicle Health Distribution"
              loading={distLoading}
            />
            <BarChartComponent
              data={repairFrequency}
              dataKey="repair_count"
              xKey="type"
              title="Repairs by Vehicle Type (12 Months)"
              loading={freqLoading}
            />
          </div>

          {/* Fleet Health Trend */}
          <AreaChartComponent
            data={healthTrend}
            dataKey="avg_health"
            xKey="date"
            title="Fleet Health Trend (90 Days)"
            loading={healthTrendLoading}
          />
        </div>
      )}

      {/* Trends Tab */}
      {activeTab === 'trends' && (
        <div className="space-y-8">
          <LineChartComponent
            data={healthTrend}
            dataKey="avg_health"
            xKey="date"
            title="Fleet Health Over Time"
            loading={healthTrendLoading}
            formatX={formatDate}
          />
          <LineChartComponent
            data={costTrend}
            dataKey="total_cost"
            xKey="month"
            title="Maintenance Costs Over Time"
            loading={costTrendLoading}
            color="#ef4444"
            formatY={formatCurrency}
          />
        </div>
      )}

      {/* Costs Tab */}
      {activeTab === 'costs' && (
        <div className="space-y-8">
          {/* Monthly Summary Table */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4">Monthly Repair Summary</h3>
            {monthlyLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Month</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Repairs</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Total Cost</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Avg Cost</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Vehicles</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {monthlySummary?.map((m, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">{m.month_label}</td>
                      <td className="px-4 py-3">{m.repair_count}</td>
                      <td className="px-4 py-3 text-right font-semibold text-green-600">
                        ${parseFloat(m.total_cost || 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        ${parseFloat(m.avg_cost || 0).toFixed(0)}
                      </td>
                      <td className="px-4 py-3">{m.vehicles_repaired}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Cost Trend Chart */}
          <BarChartComponent
            data={costTrend}
            dataKey="total_cost"
            xKey="month"
            title="Monthly Repair Costs"
            loading={costTrendLoading}
            color="#22c55e"
            formatY={formatCurrency}
          />
        </div>
      )}

      {/* Vehicles Tab */}
      {activeTab === 'vehicles' && (
        <div className="space-y-8">
          {/* Top Vehicles by Repair Cost */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4">Top Vehicles by Repair Cost (12 Months)</h3>
            {topLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
              </div>
            ) : topVehicles?.length > 0 ? (
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Vehicle</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Type</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Year</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Health</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-gray-600">Repairs</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Total Cost</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Avg Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {topVehicles.map((v, idx) => (
                    <tr key={v.id || idx} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-semibold text-gray-900">{v.number}</td>
                      <td className="px-4 py-3 capitalize">{v.type?.replace('_', ' ')}</td>
                      <td className="px-4 py-3">{v.year}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          parseFloat(v.health_score) >= 70 ? 'bg-green-100 text-green-800' :
                          parseFloat(v.health_score) >= 40 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {parseFloat(v.health_score || 0).toFixed(0)}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">{v.repair_count}</td>
                      <td className="px-4 py-3 text-right font-semibold text-red-600">
                        ${parseFloat(v.total_cost || 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        ${parseFloat(v.avg_cost || 0).toFixed(0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-gray-500 text-center py-8">No repair data available</p>
            )}
          </div>

          {/* Health Distribution */}
          <div className="grid grid-cols-2 gap-6">
            <PieChartComponent
              data={healthDistribution}
              nameKey="category"
              valueKey="count"
              title="Health Score Distribution"
              loading={distLoading}
            />
            <BarChartComponent
              data={repairFrequency}
              dataKey="total_cost"
              xKey="type"
              title="Total Repair Costs by Type"
              loading={freqLoading}
              color="#f97316"
              formatY={formatCurrency}
            />
          </div>
        </div>
      )}

      {/* Critical Vehicles Alert */}
      {fleetHealth?.criticalVehicles?.length > 0 && (
        <div className="mt-8 bg-red-50 border border-red-200 rounded-xl p-6">
          <h2 className="text-xl font-bold text-red-800 mb-4 flex items-center gap-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Vehicles Requiring Attention
          </h2>
          <div className="grid grid-cols-3 gap-4">
            {fleetHealth.criticalVehicles.map(v => (
              <div key={v.number} className="bg-white rounded-lg p-4 border border-red-200">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900">{v.number}</span>
                  <span className="text-red-600 font-semibold">{v.healthScore}%</span>
                </div>
                <p className="text-sm text-gray-600 capitalize mt-1">{v.type?.replace('_', ' ')}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Report Generation Time */}
      {report?.generatedAt && (
        <div className="mt-8 text-center text-sm text-gray-500">
          Report generated at {new Date(report.generatedAt).toLocaleString()}
          {report.generationTime && ` (${report.generationTime}ms)`}
        </div>
      )}
    </div>
  );
}

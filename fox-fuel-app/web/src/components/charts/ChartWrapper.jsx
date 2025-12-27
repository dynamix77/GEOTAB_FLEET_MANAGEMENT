/**
 * Chart Components
 * Week 10 Implementation
 *
 * Reusable chart components using Recharts
 */

import React from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

// Color palette
const COLORS = {
  primary: '#f97316',    // Orange
  success: '#22c55e',    // Green
  warning: '#f59e0b',    // Yellow
  danger: '#ef4444',     // Red
  info: '#3b82f6',       // Blue
  purple: '#8b5cf6',     // Purple
  gray: '#6b7280'        // Gray
};

const PIE_COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

// Loading component
function ChartLoading() {
  return (
    <div className="flex items-center justify-center h-[300px]">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
    </div>
  );
}

// Empty state
function ChartEmpty({ message = 'No data available' }) {
  return (
    <div className="flex items-center justify-center h-[300px] text-gray-500">
      {message}
    </div>
  );
}

/**
 * Line Chart Component
 */
export function LineChartComponent({
  data,
  dataKey,
  xKey = 'date',
  title,
  color = COLORS.primary,
  loading = false,
  height = 300,
  showGrid = true,
  formatY,
  formatX
}) {
  if (loading) return <ChartLoading />;
  if (!data || data.length === 0) return <ChartEmpty />;

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      {title && <h3 className="text-lg font-semibold mb-4 text-gray-800">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />}
          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 12 }}
            tickFormatter={formatX}
            stroke="#9ca3af"
          />
          <YAxis
            tick={{ fontSize: 12 }}
            tickFormatter={formatY}
            stroke="#9ca3af"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px'
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={2}
            dot={{ fill: color, strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, fill: color }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Multi-Line Chart Component
 */
export function MultiLineChart({
  data,
  lines,
  xKey = 'date',
  title,
  loading = false,
  height = 300
}) {
  if (loading) return <ChartLoading />;
  if (!data || data.length === 0) return <ChartEmpty />;

  const colors = [COLORS.primary, COLORS.info, COLORS.success, COLORS.warning];

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      {title && <h3 className="text-lg font-semibold mb-4 text-gray-800">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey={xKey} tick={{ fontSize: 12 }} stroke="#9ca3af" />
          <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
          <Tooltip />
          <Legend />
          {lines.map((line, index) => (
            <Line
              key={line.dataKey}
              type="monotone"
              dataKey={line.dataKey}
              name={line.name || line.dataKey}
              stroke={line.color || colors[index % colors.length]}
              strokeWidth={2}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Bar Chart Component
 */
export function BarChartComponent({
  data,
  dataKey,
  xKey,
  title,
  color = COLORS.success,
  loading = false,
  height = 300,
  formatY
}) {
  if (loading) return <ChartLoading />;
  if (!data || data.length === 0) return <ChartEmpty />;

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      {title && <h3 className="text-lg font-semibold mb-4 text-gray-800">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey={xKey} tick={{ fontSize: 12 }} stroke="#9ca3af" />
          <YAxis tick={{ fontSize: 12 }} tickFormatter={formatY} stroke="#9ca3af" />
          <Tooltip />
          <Legend />
          <Bar
            dataKey={dataKey}
            fill={color}
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Stacked Bar Chart Component
 */
export function StackedBarChart({
  data,
  bars,
  xKey,
  title,
  loading = false,
  height = 300
}) {
  if (loading) return <ChartLoading />;
  if (!data || data.length === 0) return <ChartEmpty />;

  const colors = [COLORS.success, COLORS.warning, COLORS.danger, COLORS.info];

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      {title && <h3 className="text-lg font-semibold mb-4 text-gray-800">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey={xKey} tick={{ fontSize: 12 }} stroke="#9ca3af" />
          <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
          <Tooltip />
          <Legend />
          {bars.map((bar, index) => (
            <Bar
              key={bar.dataKey}
              dataKey={bar.dataKey}
              name={bar.name || bar.dataKey}
              fill={bar.color || colors[index % colors.length]}
              stackId="stack"
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Pie Chart Component
 */
export function PieChartComponent({
  data,
  nameKey = 'category',
  valueKey = 'count',
  title,
  loading = false,
  height = 300,
  showLabels = true
}) {
  if (loading) return <ChartLoading />;
  if (!data || data.length === 0) return <ChartEmpty />;

  const renderLabel = ({ name, percent }) => {
    if (!showLabels) return null;
    return `${name}: ${(percent * 100).toFixed(0)}%`;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      {title && <h3 className="text-lg font-semibold mb-4 text-gray-800">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={showLabels}
            label={renderLabel}
            outerRadius={100}
            fill="#8884d8"
            dataKey={valueKey}
            nameKey={nameKey}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Area Chart Component
 */
export function AreaChartComponent({
  data,
  dataKey,
  xKey = 'date',
  title,
  color = COLORS.info,
  loading = false,
  height = 300
}) {
  if (loading) return <ChartLoading />;
  if (!data || data.length === 0) return <ChartEmpty />;

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      {title && <h3 className="text-lg font-semibold mb-4 text-gray-800">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey={xKey} tick={{ fontSize: 12 }} stroke="#9ca3af" />
          <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
          <Tooltip />
          <Legend />
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            fill={color}
            fillOpacity={0.3}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Stat Card Component
 */
export function StatCard({ title, value, subtitle, icon, trend, trendUp = true, color = 'orange' }) {
  const colorClasses = {
    orange: 'bg-orange-50 text-orange-600',
    green: 'bg-green-50 text-green-600',
    blue: 'bg-blue-50 text-blue-600',
    red: 'bg-red-50 text-red-600',
    yellow: 'bg-yellow-50 text-yellow-600'
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
          {trend && (
            <p className={`text-sm mt-2 ${trendUp ? 'text-green-600' : 'text-red-600'}`}>
              {trendUp ? '↑' : '↓'} {trend}
            </p>
          )}
        </div>
        {icon && (
          <div className={`p-3 rounded-full ${colorClasses[color]}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

export default {
  LineChartComponent,
  MultiLineChart,
  BarChartComponent,
  StackedBarChart,
  PieChartComponent,
  AreaChartComponent,
  StatCard
};

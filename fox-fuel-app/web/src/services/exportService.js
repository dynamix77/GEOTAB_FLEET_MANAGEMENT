/**
 * Export Service
 * Week 10 Implementation
 *
 * Handles data export to CSV and JSON formats
 */

import Papa from 'papaparse';

class ExportService {
  /**
   * Export data to CSV
   * @param {Array} data - Array of objects to export
   * @param {string} filename - Output filename
   */
  exportToCSV(data, filename = 'export.csv') {
    if (!data || data.length === 0) {
      console.warn('No data to export');
      return;
    }

    const csv = Papa.unparse(data);
    this.downloadFile(csv, filename, 'text/csv;charset=utf-8;');
  }

  /**
   * Export data to JSON
   * @param {any} data - Data to export
   * @param {string} filename - Output filename
   */
  exportToJSON(data, filename = 'export.json') {
    if (!data) {
      console.warn('No data to export');
      return;
    }

    const json = JSON.stringify(data, null, 2);
    this.downloadFile(json, filename, 'application/json;charset=utf-8;');
  }

  /**
   * Download file helper
   */
  downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Export analytics report
   * @param {Object} reportData - Comprehensive report data
   * @param {string} format - 'csv' or 'json'
   */
  exportAnalyticsReport(reportData, format = 'json') {
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `fox-fuel-analytics-${timestamp}.${format}`;

    if (format === 'json') {
      this.exportToJSON(reportData, filename);
    } else {
      // Flatten data for CSV
      const flatData = this.flattenReportData(reportData);
      this.exportToCSV(flatData, filename);
    }
  }

  /**
   * Flatten report data for CSV export
   */
  flattenReportData(reportData) {
    const rows = [];

    // Add fleet summary
    if (reportData.fleetSummary) {
      rows.push({
        Section: 'Fleet Summary',
        Metric: 'Total Vehicles',
        Value: reportData.fleetSummary.total_vehicles
      });
      rows.push({
        Section: 'Fleet Summary',
        Metric: 'Active Vehicles',
        Value: reportData.fleetSummary.active_vehicles
      });
      rows.push({
        Section: 'Fleet Summary',
        Metric: 'Average Health Score',
        Value: reportData.fleetSummary.avg_health_score
      });
    }

    // Add health distribution
    if (reportData.healthDistribution) {
      reportData.healthDistribution.forEach(item => {
        rows.push({
          Section: 'Health Distribution',
          Metric: item.category,
          Value: item.count
        });
      });
    }

    // Add top vehicles
    if (reportData.topVehicles) {
      reportData.topVehicles.forEach(v => {
        rows.push({
          Section: 'Top Vehicles by Cost',
          Metric: v.number,
          Value: `$${v.total_cost} (${v.repair_count} repairs)`
        });
      });
    }

    // Add monthly summary
    if (reportData.monthlySummary) {
      reportData.monthlySummary.forEach(m => {
        rows.push({
          Section: 'Monthly Summary',
          Metric: m.month_label,
          Value: `$${m.total_cost} (${m.repair_count} repairs)`
        });
      });
    }

    return rows;
  }

  /**
   * Export vehicles list
   */
  exportVehicles(vehicles, format = 'csv') {
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `vehicles-${timestamp}.${format}`;

    if (format === 'json') {
      this.exportToJSON(vehicles, filename);
    } else {
      // Map to cleaner CSV format
      const data = vehicles.map(v => ({
        Number: v.number,
        Type: v.type,
        Year: v.year,
        Make: v.make,
        Model: v.model,
        'Health Score': v.healthScore || v.health_score,
        Mileage: v.mileage,
        Status: v.active_status || 'Active'
      }));
      this.exportToCSV(data, filename);
    }
  }

  /**
   * Export repairs list
   */
  exportRepairs(repairs, format = 'csv') {
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `repairs-${timestamp}.${format}`;

    if (format === 'json') {
      this.exportToJSON(repairs, filename);
    } else {
      const data = repairs.map(r => ({
        Vehicle: r.vehicle?.number || r.vehicle_id,
        Type: r.repair_type || r.repairType,
        Status: r.status,
        Cost: r.cost,
        'Completed Date': r.completed_date || r.completedDate,
        Description: r.description
      }));
      this.exportToCSV(data, filename);
    }
  }

  /**
   * Export health trend data
   */
  exportHealthTrend(trendData, format = 'csv') {
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `health-trend-${timestamp}.${format}`;

    if (format === 'json') {
      this.exportToJSON(trendData, filename);
    } else {
      const data = trendData.map(t => ({
        Date: t.date,
        'Average Health': t.avg_health,
        'Vehicle Count': t.vehicle_count,
        'Min Health': t.min_health,
        'Max Health': t.max_health
      }));
      this.exportToCSV(data, filename);
    }
  }

  /**
   * Export cost trend data
   */
  exportCostTrend(trendData, format = 'csv') {
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `cost-trend-${timestamp}.${format}`;

    if (format === 'json') {
      this.exportToJSON(trendData, filename);
    } else {
      const data = trendData.map(t => ({
        Month: t.month,
        'Total Cost': t.total_cost,
        'Repair Count': t.repair_count,
        'Average Cost': t.avg_cost
      }));
      this.exportToCSV(data, filename);
    }
  }
}

// Export singleton
const exportService = new ExportService();
export default exportService;

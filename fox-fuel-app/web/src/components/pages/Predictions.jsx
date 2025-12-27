import { useState, useEffect } from 'react';
import api from '../../services/api';

export default function Predictions() {
  const [predictions, setPredictions] = useState([]);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [mlServiceStatus, setMlServiceStatus] = useState(null);
  const [retraining, setRetraining] = useState(false);

  useEffect(() => {
    fetchPredictions();
    checkMlServiceHealth();
    const interval = setInterval(fetchPredictions, 300000); // Refresh every 5 minutes
    return () => clearInterval(interval);
  }, []);

  const checkMlServiceHealth = async () => {
    try {
      const response = await api.get('/predictions/health');
      setMlServiceStatus(response.data);
    } catch (err) {
      setMlServiceStatus({ ml_service_available: false });
    }
  };

  const fetchPredictions = async () => {
    try {
      setLoading(true);
      const response = await api.get('/predictions/fleet');
      setPredictions(response.data.predictions || []);
      setForecast(response.data.forecast || null);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch predictions:', err);
      setError('Failed to load predictions');
    } finally {
      setLoading(false);
    }
  };

  const handleRetrain = async () => {
    try {
      setRetraining(true);
      await api.post('/predictions/retrain');
      await fetchPredictions();
      alert('Models retrained successfully!');
    } catch (err) {
      console.error('Retrain failed:', err);
      alert('Failed to retrain models: ' + err.message);
    } finally {
      setRetraining(false);
    }
  };

  const getRiskColor = (score) => {
    if (score > 70) return 'border-red-500 bg-red-50';
    if (score > 50) return 'border-yellow-500 bg-yellow-50';
    if (score > 30) return 'border-blue-500 bg-blue-50';
    return 'border-green-500 bg-green-50';
  };

  const getRiskBadge = (score) => {
    if (score > 70) return { text: 'CRITICAL', bg: 'bg-red-600' };
    if (score > 50) return { text: 'HIGH', bg: 'bg-yellow-500' };
    if (score > 30) return { text: 'MEDIUM', bg: 'bg-blue-500' };
    return { text: 'LOW', bg: 'bg-green-500' };
  };

  const getActionBadge = (action) => {
    const badges = {
      immediate: { text: 'Immediate Action', bg: 'bg-red-600' },
      next_quarter: { text: 'Next Quarter', bg: 'bg-yellow-500' },
      next_year: { text: 'Next Year', bg: 'bg-blue-500' },
      monitor: { text: 'Monitor', bg: 'bg-green-500' }
    };
    return badges[action] || { text: action, bg: 'bg-gray-500' };
  };

  const filteredPredictions = predictions.filter(pred => {
    if (filter === 'all') return true;
    if (filter === 'critical') return pred.failure_risk_score > 70;
    if (filter === 'high') return pred.failure_risk_score > 50 && pred.failure_risk_score <= 70;
    if (filter === 'medium') return pred.failure_risk_score > 30 && pred.failure_risk_score <= 50;
    if (filter === 'low') return pred.failure_risk_score <= 30;
    return true;
  });

  if (loading && predictions.length === 0) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading ML predictions...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Predictive Maintenance</h1>
          <p className="text-gray-600 mt-1">ML-powered failure predictions and maintenance recommendations</p>
        </div>
        <div className="flex items-center gap-4">
          {mlServiceStatus && (
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
              mlServiceStatus.ml_service_available
                ? 'bg-green-100 text-green-700'
                : 'bg-yellow-100 text-yellow-700'
            }`}>
              <div className={`w-2 h-2 rounded-full ${
                mlServiceStatus.ml_service_available ? 'bg-green-500' : 'bg-yellow-500'
              }`}></div>
              {mlServiceStatus.ml_service_available ? 'ML Service Online' : 'Using Mock Data'}
            </div>
          )}
          <button
            onClick={handleRetrain}
            disabled={retraining || !mlServiceStatus?.ml_service_available}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {retraining ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                Retraining...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Retrain Models
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Forecast Summary Cards */}
      {forecast && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="text-sm font-medium text-gray-500 mb-1">Total Vehicles</div>
            <div className="text-3xl font-bold text-gray-900">{forecast.total_vehicles}</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-red-200 bg-red-50">
            <div className="text-sm font-medium text-red-600 mb-1">At Risk (Critical)</div>
            <div className="text-3xl font-bold text-red-600">{forecast.at_risk_count}</div>
            <div className="text-xs text-red-500 mt-1">Risk &gt; 70%</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-yellow-200 bg-yellow-50">
            <div className="text-sm font-medium text-yellow-600 mb-1">High Priority</div>
            <div className="text-3xl font-bold text-yellow-600">{forecast.high_priority_count}</div>
            <div className="text-xs text-yellow-500 mt-1">Risk 50-70%</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-green-200 bg-green-50">
            <div className="text-sm font-medium text-green-600 mb-1">Normal</div>
            <div className="text-3xl font-bold text-green-600">{forecast.normal_count}</div>
            <div className="text-xs text-green-500 mt-1">Risk &lt; 50%</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="text-sm font-medium text-gray-500 mb-1">Predicted Annual Costs</div>
            <div className="text-3xl font-bold text-gray-900">
              ${(forecast.predicted_annual_costs / 1000).toFixed(1)}k
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {forecast.predicted_replacements_needed} replacements needed
            </div>
          </div>
        </div>
      )}

      {/* Top Risks Alert */}
      {forecast?.top_risks?.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <h3 className="text-red-800 font-semibold">Highest Risk Vehicles</h3>
              <p className="text-red-600 text-sm mt-1">
                Vehicles requiring immediate attention: <strong>{forecast.top_risks.join(', ')}</strong>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        {[
          { id: 'all', label: 'All', count: predictions.length },
          { id: 'critical', label: 'Critical', count: predictions.filter(p => p.failure_risk_score > 70).length },
          { id: 'high', label: 'High', count: predictions.filter(p => p.failure_risk_score > 50 && p.failure_risk_score <= 70).length },
          { id: 'medium', label: 'Medium', count: predictions.filter(p => p.failure_risk_score > 30 && p.failure_risk_score <= 50).length },
          { id: 'low', label: 'Low', count: predictions.filter(p => p.failure_risk_score <= 30).length }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === tab.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Predictions Grid */}
      <div className="space-y-4">
        {filteredPredictions
          .sort((a, b) => b.failure_risk_score - a.failure_risk_score)
          .map((pred) => {
            const riskBadge = getRiskBadge(pred.failure_risk_score);
            const actionBadge = getActionBadge(pred.recommended_action);

            return (
              <div
                key={pred.vehicle_id}
                className={`bg-white rounded-xl shadow-sm border-l-4 p-6 ${getRiskColor(pred.failure_risk_score)}`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Vehicle Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-xl font-bold text-gray-900">{pred.vehicle_number}</h3>
                      <span className={`px-2 py-1 rounded text-xs font-semibold text-white ${riskBadge.bg}`}>
                        {riskBadge.text}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs font-semibold text-white ${actionBadge.bg}`}>
                        {actionBadge.text}
                      </span>
                    </div>

                    {/* Metrics Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Risk Score</span>
                        <div className="font-bold text-gray-900">{pred.failure_risk_score.toFixed(0)}/100</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Time to Failure</span>
                        <div className="font-bold text-gray-900">
                          {pred.months_until_failure ? `${pred.months_until_failure} months` : '>24 months'}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Predicted Issue</span>
                        <div className="font-bold text-gray-900 capitalize">{pred.predicted_failure_type.replace('_', ' ')}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Est. Repair Cost</span>
                        <div className="font-bold text-gray-900">${pred.estimated_repair_cost.toLocaleString()}</div>
                      </div>
                    </div>

                    {/* Risk Factors */}
                    {pred.risk_factors && pred.risk_factors.length > 0 && (
                      <div className="mt-4">
                        <span className="text-sm text-gray-500">Risk Factors:</span>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {pred.risk_factors.map((factor, idx) => (
                            <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                              {factor}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Risk Gauge */}
                  <div className="flex-shrink-0 w-32">
                    <div className="relative pt-1">
                      <div className="flex mb-2 items-center justify-between">
                        <span className="text-xs font-semibold text-gray-600">Risk Level</span>
                      </div>
                      <div className="overflow-hidden h-4 text-xs flex rounded-full bg-gray-200">
                        <div
                          style={{ width: `${pred.failure_risk_score}%` }}
                          className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center transition-all duration-500 ${
                            pred.failure_risk_score > 70 ? 'bg-red-500' :
                            pred.failure_risk_score > 50 ? 'bg-yellow-500' :
                            pred.failure_risk_score > 30 ? 'bg-blue-500' : 'bg-green-500'
                          }`}
                        ></div>
                      </div>
                      <div className="text-center mt-1">
                        <span className="text-2xl font-bold text-gray-900">{pred.failure_risk_score.toFixed(0)}%</span>
                      </div>
                    </div>
                    <div className="text-center mt-2">
                      <span className="text-xs text-gray-500">
                        Confidence: {(pred.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
      </div>

      {filteredPredictions.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No vehicles match the selected filter
        </div>
      )}

      {/* Footer */}
      <div className="mt-8 text-center text-sm text-gray-500">
        <p>Predictions generated at {forecast?.forecast_date ? new Date(forecast.forecast_date).toLocaleString() : 'N/A'}</p>
        <p>Model confidence: {forecast?.confidence ? (forecast.confidence * 100).toFixed(0) : 85}%</p>
      </div>
    </div>
  );
}

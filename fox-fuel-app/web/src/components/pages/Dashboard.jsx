import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function Dashboard() {
  const [vehicles, setVehicles] = useState([]);
  const [projects, setProjects] = useState([]);
  const [pairings, setPairings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vehiclesRes, projectsRes, pairingsRes] = await Promise.all([
          api.get('/vehicles'),
          api.get('/projects'),
          api.get('/pairings'),
        ]);
        setVehicles(vehiclesRes.data);
        setProjects(projectsRes.data);
        setPairings(pairingsRes.data);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data. Make sure the backend is running.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-700">
          <h2 className="text-lg font-semibold mb-2">Connection Error</h2>
          <p>{error}</p>
          <p className="mt-2 text-sm">Run <code className="bg-red-100 px-2 py-1 rounded">npm start</code> in the backend folder.</p>
        </div>
      </div>
    );
  }

  const inService = vehicles.filter(v => v.active_status === 'in_service' || !v.active_status);
  const backupUnits = vehicles.filter(v => v.active_status === 'backup');
  const avgAge = vehicles.length > 0
    ? Math.round(vehicles.reduce((sum, v) => sum + (2025 - v.year), 0) / vehicles.length)
    : 0;
  const totalCapital = projects.reduce((sum, p) => sum + parseFloat(p.estimated_cost || 0), 0);

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Fleet Dashboard</h1>
        <p className="text-gray-600 mt-1">Fox Fuel Fleet Management Overview</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <Card
          title="Active Vehicles"
          value={inService.length}
          subtitle={`+ ${backupUnits.length} backup`}
          color="blue"
        />
        <Card
          title="Average Fleet Age"
          value={`${avgAge} yrs`}
          subtitle="Across all vehicles"
          color="green"
        />
        <Card
          title="Capital Projects"
          value={projects.filter(p => p.status === 'planned').length}
          subtitle="Planned for 2026"
          color="orange"
        />
        <Card
          title="2026 Investment"
          value={`$${(totalCapital / 1000).toFixed(0)}K`}
          subtitle="Total planned capital"
          color="purple"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-2 gap-8">
        {/* Capital Projects */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Capital Projects</h2>
            <Link to="/projects" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              View All
            </Link>
          </div>
          {projects.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No capital projects planned</p>
          ) : (
            <div className="space-y-4">
              {projects.filter(p => p.status !== 'completed').map(project => (
                <div key={project.id} className="border-l-4 border-orange-500 bg-orange-50 pl-4 py-3 rounded-r-lg">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">{project.name}</h3>
                    <span className="text-orange-600 font-bold">
                      ${(parseFloat(project.estimated_cost) / 1000).toFixed(0)}K
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    {project.planned_quarter} | {project.project_type.replace('_', ' ')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Scheduled Replacements */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Scheduled Replacements</h2>
            <Link to="/vehicles" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              View Fleet
            </Link>
          </div>
          {(() => {
            const scheduled = vehicles.filter(v => v.scheduled_replacement_date);
            if (scheduled.length === 0) {
              return <p className="text-gray-500 text-center py-8">No replacements scheduled</p>;
            }
            return (
              <div className="space-y-4">
                {scheduled.map(vehicle => (
                  <Link key={vehicle.id} to={`/vehicles/${vehicle.id}`}>
                    <div className="border-l-4 border-red-500 bg-red-50 pl-4 py-3 rounded-r-lg hover:bg-red-100 transition-colors">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900">
                          {vehicle.number}
                          <span className="text-gray-500 font-normal ml-2">
                            {vehicle.year} {vehicle.make}
                          </span>
                        </h3>
                        <span className="text-red-600 text-sm font-medium">
                          {new Date(vehicle.scheduled_replacement_date).toLocaleDateString('en-US', {
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1 capitalize">
                        Reason: {vehicle.replacement_reason?.replace('_', ' ')}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            );
          })()}
        </div>

        {/* Tractor-Trailer Pairings */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Active Pairings</h2>
            <Link to="/pairings" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              Manage Pairings
            </Link>
          </div>
          {pairings.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No active pairings</p>
          ) : (
            <div className="space-y-3">
              {pairings.map(pairing => (
                <div
                  key={pairing.id}
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    pairing.pairing_type === 'fixed'
                      ? 'bg-purple-50 border border-purple-200'
                      : 'bg-blue-50 border border-blue-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-gray-900">{pairing.tractor?.number}</span>
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    <span className="font-bold text-gray-900">{pairing.trailer?.number}</span>
                    <span className="text-sm text-gray-500">({pairing.trailer?.capacity})</span>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-semibold uppercase ${
                    pairing.pairing_type === 'fixed'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {pairing.pairing_type}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Fleet Health Quick View */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Fleet Health</h2>
            <Link to="/analytics" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              View Analytics
            </Link>
          </div>
          <div className="space-y-3">
            {vehicles
              .filter(v => v.active_status !== 'out_of_service')
              .sort((a, b) => parseFloat(a.healthScore || 100) - parseFloat(b.healthScore || 100))
              .slice(0, 5)
              .map(vehicle => {
                const health = parseFloat(vehicle.healthScore || 100);
                const color = health >= 70 ? 'green' : health >= 40 ? 'yellow' : 'red';
                return (
                  <Link key={vehicle.id} to={`/vehicles/${vehicle.id}`}>
                    <div className="flex items-center gap-4 p-2 rounded hover:bg-gray-50 transition-colors">
                      <span className="font-semibold text-gray-900 w-16">{vehicle.number}</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-3">
                        <div
                          className={`h-3 rounded-full transition-all ${
                            color === 'green' ? 'bg-green-500' :
                            color === 'yellow' ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${health}%` }}
                        />
                      </div>
                      <span className={`text-sm font-medium w-12 text-right ${
                        color === 'green' ? 'text-green-600' :
                        color === 'yellow' ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {health}%
                      </span>
                    </div>
                  </Link>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}

function Card({ title, value, subtitle, color }) {
  const colors = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    orange: 'from-orange-500 to-orange-600',
    purple: 'from-purple-500 to-purple-600',
  };

  return (
    <div className={`bg-gradient-to-br ${colors[color]} p-6 rounded-xl text-white shadow-lg`}>
      <p className="text-sm font-medium opacity-90">{title}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
      <p className="text-sm opacity-75 mt-1">{subtitle}</p>
    </div>
  );
}

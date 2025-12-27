import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const response = await api.get('/vehicles');
        setVehicles(response.data);
      } catch (error) {
        console.error('Error fetching vehicles:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchVehicles();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  const filteredVehicles = vehicles.filter(v => {
    if (filter === 'all') return v.active_status !== 'out_of_service';
    if (filter === 'straight_truck') return v.type === 'straight_truck';
    if (filter === 'tractor') return v.type === 'tractor';
    if (filter === 'trailer') return v.type === 'trailer';
    return true;
  });

  const categories = [
    { id: 'all', label: 'All Vehicles', count: vehicles.filter(v => v.active_status !== 'out_of_service').length },
    { id: 'straight_truck', label: 'Straight Trucks', count: vehicles.filter(v => v.type === 'straight_truck').length },
    { id: 'tractor', label: 'Tractors', count: vehicles.filter(v => v.type === 'tractor').length },
    { id: 'trailer', label: 'Trailers', count: vehicles.filter(v => v.type === 'trailer').length },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Fleet Vehicles</h1>
        <p className="text-gray-600 mt-1">Fox Fuel Fleet - 9 Active Vehicles</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setFilter(cat.id)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filter === cat.id
                ? 'bg-blue-900 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {cat.label} ({cat.count})
          </button>
        ))}
      </div>

      {/* Vehicle Grid */}
      <div className="grid grid-cols-3 gap-6">
        {filteredVehicles.map(vehicle => (
          <VehicleCard key={vehicle.id} vehicle={vehicle} />
        ))}
      </div>
    </div>
  );
}

function VehicleCard({ vehicle }) {
  const health = parseFloat(vehicle.healthScore || 100);
  const healthColor = health >= 70 ? 'green' : health >= 40 ? 'yellow' : 'red';
  const age = 2025 - vehicle.year;

  const typeIcons = {
    straight_truck: '🚛',
    tractor: '🚜',
    trailer: '📦',
  };

  const statusColors = {
    in_service: 'bg-green-100 text-green-800',
    backup: 'bg-yellow-100 text-yellow-800',
    out_of_service: 'bg-red-100 text-red-800',
  };

  return (
    <Link to={`/vehicles/${vehicle.id}`}>
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-lg hover:border-blue-200 transition-all cursor-pointer">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{typeIcons[vehicle.type] || '🚗'}</span>
            <div>
              <h3 className="text-xl font-bold text-blue-900">{vehicle.number}</h3>
              <p className="text-sm text-gray-500 capitalize">{vehicle.type?.replace('_', ' ')}</p>
            </div>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColors[vehicle.active_status] || statusColors.in_service}`}>
            {vehicle.active_status?.replace('_', ' ') || 'in service'}
          </span>
        </div>

        {/* Vehicle Info */}
        <div className="space-y-2 mb-4">
          <p className="text-gray-700">
            <span className="font-medium">{vehicle.year}</span> {vehicle.make} {vehicle.model}
          </p>
          {vehicle.capacity && (
            <p className="text-sm text-gray-600">
              <span className="font-medium">Capacity:</span> {vehicle.capacity}
            </p>
          )}
          {vehicle.mileage > 0 && (
            <p className="text-sm text-gray-600">
              <span className="font-medium">Mileage:</span> {vehicle.mileage.toLocaleString()} mi
            </p>
          )}
          <p className="text-sm text-gray-600">
            <span className="font-medium">Age:</span> {age} years
          </p>
        </div>

        {/* Health Score */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-gray-600">Health Score</span>
            <span className={`font-semibold ${
              healthColor === 'green' ? 'text-green-600' :
              healthColor === 'yellow' ? 'text-yellow-600' : 'text-red-600'
            }`}>
              {health}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                healthColor === 'green' ? 'bg-green-500' :
                healthColor === 'yellow' ? 'bg-yellow-500' : 'bg-red-500'
              }`}
              style={{ width: `${health}%` }}
            />
          </div>
        </div>

        {/* Replacement Warning */}
        {vehicle.scheduled_replacement_date && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mt-4">
            <div className="flex items-center gap-2 text-red-700">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span className="text-sm font-medium">
                Scheduled: {new Date(vehicle.scheduled_replacement_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
              </span>
            </div>
            <p className="text-xs text-red-600 mt-1 capitalize">
              {vehicle.replacement_reason?.replace('_', ' ')}
            </p>
          </div>
        )}
      </div>
    </Link>
  );
}

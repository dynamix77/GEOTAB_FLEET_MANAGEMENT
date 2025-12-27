import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';

export default function VehicleDetail() {
  const { id } = useParams();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVehicle = async () => {
      try {
        const response = await api.get(`/vehicles/${id}`);
        setVehicle(response.data);
      } catch (error) {
        console.error('Error fetching vehicle:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchVehicle();
  }, [id]);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-700">
          <h2 className="text-lg font-semibold mb-2">Vehicle Not Found</h2>
          <Link to="/vehicles" className="text-blue-600 hover:underline">Back to Vehicles</Link>
        </div>
      </div>
    );
  }

  const health = parseFloat(vehicle.healthScore || 100);
  const healthColor = health >= 70 ? 'green' : health >= 40 ? 'yellow' : 'red';
  const age = 2025 - vehicle.year;

  const typeLabels = {
    straight_truck: 'Straight Truck',
    tractor: 'Tractor',
    trailer: 'Trailer',
  };

  return (
    <div className="p-8">
      {/* Breadcrumb */}
      <div className="mb-6">
        <Link to="/vehicles" className="text-blue-600 hover:text-blue-800 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Vehicles
        </Link>
      </div>

      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-4">
              <h1 className="text-4xl font-bold text-blue-900">{vehicle.number}</h1>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                vehicle.active_status === 'backup'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-green-100 text-green-800'
              }`}>
                {vehicle.active_status?.replace('_', ' ') || 'in service'}
              </span>
            </div>
            <p className="text-xl text-gray-600 mt-2">
              {vehicle.year} {vehicle.make} {vehicle.model}
            </p>
            <p className="text-gray-500 mt-1">{typeLabels[vehicle.type] || vehicle.type}</p>
          </div>

          {/* Health Score */}
          <div className="text-center">
            <div className={`w-24 h-24 rounded-full border-8 flex items-center justify-center ${
              healthColor === 'green' ? 'border-green-500' :
              healthColor === 'yellow' ? 'border-yellow-500' : 'border-red-500'
            }`}>
              <span className={`text-2xl font-bold ${
                healthColor === 'green' ? 'text-green-600' :
                healthColor === 'yellow' ? 'text-yellow-600' : 'text-red-600'
              }`}>
                {health}%
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-2">Health Score</p>
          </div>
        </div>

        {/* Replacement Warning */}
        {vehicle.scheduled_replacement_date && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mt-6">
            <div className="flex items-center gap-3">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <p className="text-red-800 font-semibold">
                  Scheduled for Replacement: {new Date(vehicle.scheduled_replacement_date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </p>
                <p className="text-red-600 text-sm capitalize">
                  Reason: {vehicle.replacement_reason?.replace('_', ' ')}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-2 gap-6">
        {/* Vehicle Specifications */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Specifications</h2>
          <div className="space-y-4">
            <DetailRow label="VIN" value={vehicle.vin || 'N/A'} />
            <DetailRow label="Year" value={vehicle.year} />
            <DetailRow label="Make" value={vehicle.make} />
            <DetailRow label="Model" value={vehicle.model || 'N/A'} />
            <DetailRow label="Type" value={typeLabels[vehicle.type] || vehicle.type} />
            {vehicle.capacity && <DetailRow label="Capacity" value={vehicle.capacity} />}
            {vehicle.gvwr && <DetailRow label="GVWR" value={`${vehicle.gvwr} lbs`} />}
          </div>
        </div>

        {/* Operating Data */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Operating Data</h2>
          <div className="space-y-4">
            <DetailRow label="Mileage" value={vehicle.mileage ? `${vehicle.mileage.toLocaleString()} miles` : 'N/A'} />
            <DetailRow label="Age" value={`${age} years`} />
            <DetailRow label="Fuel Efficiency" value={vehicle.fuelEfficiency ? `${vehicle.fuelEfficiency} MPG` : 'N/A'} />
            <DetailRow label="Health Score" value={`${health}%`} />
            <DetailRow label="Status" value={vehicle.active_status?.replace('_', ' ') || 'in service'} />
            <DetailRow label="Category" value={vehicle.vehicle_category?.replace('_', ' ') || vehicle.type?.replace('_', ' ')} />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex gap-4">
        <Link
          to="/analytics"
          className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition-colors"
        >
          View Analytics
        </Link>
        {vehicle.type === 'tractor' && (
          <Link
            to="/pairings"
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            View Pairings
          </Link>
        )}
        {vehicle.scheduled_replacement_date && (
          <Link
            to="/projects"
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            View Capital Projects
          </Link>
        )}
      </div>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex justify-between py-2 border-b border-gray-100">
      <span className="text-gray-600">{label}</span>
      <span className="font-medium text-gray-900 capitalize">{value}</span>
    </div>
  );
}

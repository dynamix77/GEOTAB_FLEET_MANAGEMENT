import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function Pairings() {
  const [pairings, setPairings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPairings = async () => {
      try {
        const response = await api.get('/pairings');
        setPairings(response.data);
      } catch (error) {
        console.error('Error fetching pairings:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPairings();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  const fixedPairings = pairings.filter(p => p.pairing_type === 'fixed');
  const flexiblePairings = pairings.filter(p => p.pairing_type === 'flexible');

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Tractor-Trailer Pairings</h1>
        <p className="text-gray-600 mt-1">Manage tractor and trailer combinations</p>
      </div>

      {/* Legend */}
      <div className="flex gap-6 mb-6">
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded bg-purple-500"></span>
          <span className="text-gray-600">Fixed (Married) - Permanent pairing</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded bg-blue-500"></span>
          <span className="text-gray-600">Flexible - Can be reassigned</span>
        </div>
      </div>

      {/* Fixed Pairings */}
      {fixedPairings.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-purple-500"></span>
            Fixed Pairings (Married)
          </h2>
          <div className="space-y-4">
            {fixedPairings.map(pairing => (
              <PairingCard key={pairing.id} pairing={pairing} />
            ))}
          </div>
        </div>
      )}

      {/* Flexible Pairings */}
      {flexiblePairings.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-blue-500"></span>
            Flexible Pairings
          </h2>
          <div className="space-y-4">
            {flexiblePairings.map(pairing => (
              <PairingCard key={pairing.id} pairing={pairing} />
            ))}
          </div>
        </div>
      )}

      {/* Pairing Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-8">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">All Active Pairings</h2>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Tractor</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Trailer</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Capacity</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Type</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Paired Since</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pairings.map(pairing => (
              <tr key={pairing.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div>
                    <span className="font-bold text-blue-900">{pairing.tractor?.number}</span>
                    <p className="text-sm text-gray-500">
                      {pairing.tractor?.year} {pairing.tractor?.make}
                    </p>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div>
                    <span className="font-bold text-blue-900">{pairing.trailer?.number}</span>
                    <p className="text-sm text-gray-500">
                      {pairing.trailer?.year} {pairing.trailer?.make}
                    </p>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-700">
                  {pairing.trailer?.capacity || 'N/A'}
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                    pairing.pairing_type === 'fixed'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {pairing.pairing_type}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-700">
                  {new Date(pairing.pairing_date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                  {pairing.notes || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Info Box */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">About Pairings</h3>
        <ul className="space-y-2 text-blue-800">
          <li className="flex items-start gap-2">
            <svg className="w-5 h-5 mt-0.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span><strong>1112 + T102:</strong> Single-axle tractor requires triaxle trailer for proper weight distribution. This is a permanent pairing.</span>
          </li>
          <li className="flex items-start gap-2">
            <svg className="w-5 h-5 mt-0.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
            <span><strong>1110:</strong> Flexible tractor that can pair with T105 or T106 based on operational needs.</span>
          </li>
          <li className="flex items-start gap-2">
            <svg className="w-5 h-5 mt-0.5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span><strong>1108:</strong> Backup tractor with flexible pairing, used for low-volume or emergency operations.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}

function PairingCard({ pairing }) {
  const isFixed = pairing.pairing_type === 'fixed';
  const isBackup = pairing.tractor?.active_status === 'backup';

  return (
    <div className={`bg-white rounded-xl shadow-sm border-2 p-6 ${
      isFixed ? 'border-purple-300' : 'border-blue-200'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-8">
          {/* Tractor */}
          <div className="text-center">
            <div className="text-3xl mb-2">🚜</div>
            <div className="font-bold text-xl text-blue-900">{pairing.tractor?.number}</div>
            <div className="text-sm text-gray-600">
              {pairing.tractor?.year} {pairing.tractor?.make}
            </div>
            {isBackup && (
              <span className="inline-block mt-1 px-2 py-0.5 bg-yellow-100 text-yellow-800 text-xs rounded">
                Backup
              </span>
            )}
          </div>

          {/* Connection Icon */}
          <div className="flex flex-col items-center">
            <svg className={`w-12 h-12 ${isFixed ? 'text-purple-500' : 'text-blue-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            <span className={`text-xs font-semibold uppercase ${
              isFixed ? 'text-purple-600' : 'text-blue-600'
            }`}>
              {isFixed ? 'MARRIED' : 'FLEXIBLE'}
            </span>
          </div>

          {/* Trailer */}
          <div className="text-center">
            <div className="text-3xl mb-2">📦</div>
            <div className="font-bold text-xl text-blue-900">{pairing.trailer?.number}</div>
            <div className="text-sm text-gray-600">
              {pairing.trailer?.year} {pairing.trailer?.make}
            </div>
            <div className="text-sm font-medium text-green-600 mt-1">
              {pairing.trailer?.capacity}
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="text-right">
          <div className="text-sm text-gray-500">Paired since</div>
          <div className="font-medium text-gray-700">
            {new Date(pairing.pairing_date).toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric'
            })}
          </div>
          {pairing.notes && (
            <p className="text-xs text-gray-500 mt-2 max-w-xs">
              {pairing.notes}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

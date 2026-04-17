import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useGeolocation } from '../hooks/useGeolocation';
import { useToast } from '../context/ToastContext';
import { formatPrice, formatDistance, brandColor } from '../utils/helpers';
import api from '../api/client';

const FUEL_TYPES = [
  { key: 'regular', label: 'Regular', color: 'text-blue-400', border: 'border-blue-800/40', bg: 'bg-blue-900/10' },
  { key: 'premium', label: 'Premium', color: 'text-purple-400', border: 'border-purple-800/40', bg: 'bg-purple-900/10' },
  { key: 'diesel',  label: 'Diesel',  color: 'text-green-400',  border: 'border-green-800/40',  bg: 'bg-green-900/10' },
];

export default function CheapestGas() {
  const { location, loading: geoLoading, requestLocation } = useGeolocation();
  const toast = useToast();

  const [activeFuel, setActiveFuel] = useState('regular');
  const [radius, setRadius] = useState(10000);
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCheapest = async () => {
    if (!location) return;
    setLoading(true);
    try {
      const { data } = await api.get('/stations/cheapest', {
        params: { lat: location.lat, lng: location.lng, radius, fuelType: activeFuel },
      });
      setStations(data.stations || []);
    } catch {
      toast.error('Failed to fetch cheapest stations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCheapest(); }, [location, activeFuel, radius]);

  const fuelConfig = FUEL_TYPES.find((f) => f.key === activeFuel);

  return (
    <div className="min-h-screen bg-slate-950 pt-16 pb-16">
      {/* Hero banner */}
      <div className="relative bg-gradient-to-b from-fuel-900/20 to-transparent border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <div className="inline-flex items-center gap-2 bg-fuel-500/10 border border-fuel-500/20
            rounded-full px-4 py-1.5 mb-4">
            <span className="w-1.5 h-1.5 bg-fuel-400 rounded-full animate-pulse" />
            <span className="text-xs font-mono text-fuel-400 tracking-widest uppercase">Live Prices</span>
          </div>
          <h1 className="font-display font-bold text-4xl sm:text-5xl text-white tracking-widest uppercase mb-3">
            Cheapest <span className="text-fuel-400">Gas</span> Near You
          </h1>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Find the lowest fuel prices within your selected radius, updated by the community in real-time.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Fuel type tabs */}
        <div className="flex gap-2 mb-6 justify-center flex-wrap">
          {FUEL_TYPES.map(({ key, label, color, border, bg }) => (
            <button
              key={key}
              onClick={() => setActiveFuel(key)}
              className={`px-6 py-3 rounded-xl font-display font-bold text-sm tracking-widest uppercase
                transition-all duration-200 border ${activeFuel === key
                  ? `${bg} ${color} ${border} shadow-lg`
                  : 'bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-300'
                }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Radius selector */}
        <div className="flex items-center gap-3 mb-8 justify-center">
          <span className="text-xs font-mono text-slate-500">Radius:</span>
          {[5000, 10000, 20000, 50000].map((r) => (
            <button key={r} onClick={() => setRadius(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all
                ${radius === r
                  ? 'bg-fuel-500/20 text-fuel-400 border border-fuel-500/40'
                  : 'bg-slate-800 text-slate-500 border border-slate-700 hover:text-slate-300'
                }`}>
              {r / 1000}km
            </button>
          ))}
        </div>

        {/* Location status bar */}
        <div className="card mb-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {geoLoading ? (
              <div className="w-3 h-3 border border-yellow-400 border-t-transparent rounded-full animate-spin" />
            ) : location ? (
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse-slow" />
            ) : (
              <span className="w-2 h-2 bg-red-400 rounded-full" />
            )}
            <span className="text-sm font-mono text-slate-400">
              {geoLoading ? 'Detecting location…' :
               location ? `📍 ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` :
               'Location unavailable'}
            </span>
          </div>
          <button onClick={requestLocation}
            className="text-xs font-mono text-fuel-500 hover:text-fuel-400 transition-colors">
            Refresh ↺
          </button>
        </div>

        {/* Results */}
        {loading ? (
          <div className="space-y-3">
            {Array(5).fill(0).map((_, i) => (
              <div key={i} className="card animate-pulse flex items-center gap-4">
                <div className="w-10 h-10 bg-slate-800 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 bg-slate-800 rounded w-1/2" />
                  <div className="h-3 bg-slate-800 rounded w-2/3" />
                </div>
                <div className="w-16 h-8 bg-slate-800 rounded-lg" />
              </div>
            ))}
          </div>
        ) : stations.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-4xl mb-4">🔍</p>
            <p className="font-display font-semibold text-xl text-slate-400 mb-2">No results found</p>
            <p className="text-slate-500 text-sm">Try expanding the radius or check back later.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Winner callout */}
            {stations[0] && (
              <div className={`rounded-2xl border ${fuelConfig.border} ${fuelConfig.bg} p-5
                flex flex-col sm:flex-row items-start sm:items-center gap-4`}>
                <div className="flex items-center gap-1 bg-fuel-500/20 border border-fuel-500/30
                  rounded-full px-3 py-1 text-xs font-mono text-fuel-400 flex-shrink-0">
                  🏆 Cheapest
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold text-white text-lg">{stations[0].name}</h3>
                  <p className="text-sm text-slate-400 truncate">{stations[0].address}</p>
                  <p className="text-xs font-mono text-slate-500 mt-0.5">
                    {formatDistance(stations[0].distance)} away
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className={`font-mono font-bold text-4xl ${fuelConfig.color}`}>
                    {formatPrice(stations[0].latestPrices?.[activeFuel])}
                  </p>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">per liter</p>
                </div>
              </div>
            )}

            {/* Rest of the list */}
            {stations.slice(1).map((station, idx) => (
              <Link key={station._id} to={`/station/${station._id}`}
                className="card flex items-center gap-4 hover:border-slate-700 transition-all group">
                <div className="text-slate-600 font-mono text-sm w-6 text-center flex-shrink-0">
                  #{idx + 2}
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0
                  text-white text-sm font-display font-bold ${brandColor(station.brand)}`}>
                  {(station.brand || station.name)?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-semibold text-white text-sm group-hover:text-fuel-400 transition-colors truncate">
                    {station.name}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{station.address}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className={`font-mono font-bold text-xl ${fuelConfig.color}`}>
                    {formatPrice(station.latestPrices?.[activeFuel])}
                  </p>
                  <p className="text-[10px] text-slate-600 font-mono">{formatDistance(station.distance)}</p>
                </div>
                <svg className="w-4 h-4 text-slate-700 group-hover:text-fuel-500 transition-colors flex-shrink-0"
                  fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

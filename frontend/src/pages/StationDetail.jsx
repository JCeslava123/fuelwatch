import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import PriceChart from '../components/PriceChart';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getSocket } from '../api/socket';
import api from '../api/client';
import { formatPrice, timeAgo, brandColor } from '../utils/helpers';

const stationIcon = L.divIcon({
  className: '',
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  html: `<div style="width:40px;height:40px;background:#f98400;border:3px solid white;
    border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 4px 20px #f9840080;
    display:flex;align-items:center;justify-content:center;">
    <span style="transform:rotate(45deg);font-size:16px">⛽</span></div>`,
});

export default function StationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStation = async () => {
    try {
      const res = await api.get(`/stations/${id}`);
      setData(res.data);
    } catch (err) {
      if (err.response?.status === 404) toast.error('Station not found');
      else toast.error('Failed to load station details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStation();

    const socket = getSocket();
    socket.emit('station:subscribe', id);
    socket.on('price:update', ({ stationId }) => {
      if (stationId === id) fetchStation();
    });

    return () => {
      socket.emit('station:unsubscribe', id);
      socket.off('price:update');
    };
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center pt-16">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-2 border-fuel-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 text-sm font-mono">Loading station…</p>
      </div>
    </div>
  );

  if (!data) return (
    <div className="min-h-screen flex items-center justify-center pt-16">
      <div className="text-center">
        <p className="text-2xl mb-3">⛽</p>
        <p className="text-slate-400 font-display font-semibold text-xl">Station not found</p>
        <Link to="/" className="btn-primary mt-4 inline-block">Back to Map</Link>
      </div>
    </div>
  );

  const { station, priceHistory, recentReports } = data;
  const [lng, lat] = station.location?.coordinates || [];

  return (
    <div className="min-h-screen bg-slate-950 pt-16 pb-16">
      <div className="max-w-5xl mx-auto px-4 py-8">

        {/* Back */}
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 hover:text-fuel-400 transition-colors mb-6 group">
          <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span className="text-sm font-mono">Back</span>
        </button>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
          <div className="flex items-start gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0
              text-white text-xl font-display font-bold uppercase ${brandColor(station.brand)}`}>
              {(station.brand || station.name)?.[0]}
            </div>
            <div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-wide">{station.name}</h1>
              <p className="text-slate-400 text-sm mt-1">{station.address}</p>
              {station.brand && station.brand !== 'Independent' && (
                <span className="mt-2 inline-block badge bg-slate-800 text-slate-400 border border-slate-700">
                  {station.brand}
                </span>
              )}
            </div>
          </div>
          {isAuthenticated && (
            <Link to={`/report?station=${id}`} className="btn-primary flex-shrink-0 text-center">
              ⛽ Report Price
            </Link>
          )}
        </div>

        {/* Price cards + Map */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
          {/* Prices */}
          <div className="lg:col-span-2 grid grid-cols-3 gap-3">
            {[
              { key: 'regular', label: 'Regular', color: 'text-blue-400', bg: 'bg-blue-900/10 border-blue-800/30' },
              { key: 'premium', label: 'Premium', color: 'text-purple-400', bg: 'bg-purple-900/10 border-purple-800/30' },
              { key: 'diesel',  label: 'Diesel',  color: 'text-green-400',  bg: 'bg-green-900/10 border-green-800/30' },
            ].map(({ key, label, color, bg }) => (
              <div key={key} className={`rounded-2xl border p-5 text-center ${bg}`}>
                <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-2">{label}</p>
                <p className={`font-mono font-bold text-3xl ${station.latestPrices?.[key] ? color : 'text-slate-700'}`}>
                  {station.latestPrices?.[key] ? `₱${Number(station.latestPrices[key]).toFixed(2)}` : '—'}
                </p>
                {station.latestPrices?.lastUpdated && station.latestPrices?.[key] && (
                  <p className="text-[10px] text-slate-600 mt-2 font-mono">
                    {timeAgo(station.latestPrices.lastUpdated)}
                  </p>
                )}
              </div>
            ))}

            {/* Stats */}
            <div className="col-span-3 grid grid-cols-3 gap-3">
              <div className="card text-center">
                <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-1">Reports</p>
                <p className="font-display font-bold text-xl text-white">{station.totalReports || 0}</p>
              </div>
              <div className="card text-center">
                <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-1">Added</p>
                <p className="text-sm font-mono text-slate-400">
                  {new Date(station.createdAt).toLocaleDateString('en-PH', { month: 'short', year: 'numeric' })}
                </p>
              </div>
              <div className="card text-center">
                <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-1">Status</p>
                <span className={`text-xs font-mono ${station.isApproved ? 'text-green-400' : 'text-yellow-400'}`}>
                  {station.isApproved ? '✓ Verified' : '⏳ Pending'}
                </span>
              </div>
            </div>
          </div>

          {/* Mini map */}
          {lat && lng && (
            <div className="rounded-2xl overflow-hidden border border-slate-800 h-64 lg:h-auto">
              <MapContainer center={[lat, lng]} zoom={15} style={{ width: '100%', height: '100%' }} zoomControl={false}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                <Marker position={[lat, lng]} icon={stationIcon}>
                  <Popup><div className="p-2 text-white text-sm">{station.name}</div></Popup>
                </Marker>
              </MapContainer>
            </div>
          )}
        </div>

        {/* Price History Chart */}
        <div className="card mb-6">
          <h2 className="font-display font-bold text-base tracking-widest uppercase text-slate-300 mb-4">
            📈 30-Day Price History
          </h2>
          <PriceChart history={priceHistory} />
        </div>

        {/* Recent Reports */}
        <div className="card">
          <h2 className="font-display font-bold text-base tracking-widest uppercase text-slate-300 mb-4">
            🕐 Recent Reports
          </h2>
          {recentReports?.length === 0 ? (
            <p className="text-slate-600 text-sm text-center py-6">No reports yet. Be the first!</p>
          ) : (
            <div className="space-y-2">
              {recentReports?.map((r) => (
                <div key={r._id} className="flex items-center justify-between py-3 border-b border-slate-800/50 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-fuel-500/10 border border-fuel-500/20
                      flex items-center justify-center text-xs font-display font-bold text-fuel-400">
                      {r.user_id?.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <p className="text-xs font-display font-semibold text-slate-300">{r.user_id?.name || 'Anonymous'}</p>
                      <p className="text-[10px] text-slate-600 font-mono">{timeAgo(r.timestamp)}</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    {r.regular  && <span className="text-xs font-mono text-blue-400">REG ₱{r.regular.toFixed(2)}</span>}
                    {r.premium  && <span className="text-xs font-mono text-purple-400">PRE ₱{r.premium.toFixed(2)}</span>}
                    {r.diesel   && <span className="text-xs font-mono text-green-400">DSL ₱{r.diesel.toFixed(2)}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

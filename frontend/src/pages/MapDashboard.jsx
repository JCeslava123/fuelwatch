import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import MapView from '../components/MapView';
import StationCard from '../components/StationCard';
import LiveFeed from '../components/LiveFeed';
import { useGeolocation } from '../hooks/useGeolocation';
import { useToast } from '../context/ToastContext';
import { getSocket } from '../api/socket';
import api from '../api/client';

const RADIUS_OPTIONS = [
  { label: '2 km', value: 2000 },
  { label: '5 km', value: 5000 },
  { label: '10 km', value: 10000 },
  { label: '20 km', value: 20000 },
];

export default function MapDashboard() {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedStation, setSelectedStation] = useState(null);
  const [radius, setRadius] = useState(5000);
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchParams] = useSearchParams();
  const { location, error: geoError, loading: geoLoading, requestLocation } = useGeolocation();
  const toast = useToast();

  const fetchNearby = useCallback(async (loc, r) => {
    if (!loc) return;
    setLoading(true);
    try {
      const { data } = await api.get('/stations/nearby', {
        params: { lat: loc.lat, lng: loc.lng, radius: r },
      });
      setStations(data.stations || []);
    } catch (err) {
      toast.error('Failed to load nearby stations.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (location) fetchNearby(location, radius);
  }, [location, radius, fetchNearby]);

  // Real-time: update prices when socket emits
  useEffect(() => {
    const socket = getSocket();
    socket.on('price:update', ({ stationId, updatedPrices }) => {
      setStations((prev) =>
        prev.map((s) =>
          s._id === stationId
            ? {
                ...s,
                latestPrices: {
                  ...s.latestPrices,
                  ...updatedPrices,
                  lastUpdated: new Date(),
                },
              }
            : s
        )
      );
    });
    return () => socket.off('price:update');
  }, []);

  // Handle search
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) { fetchNearby(location, radius); return; }
    setLoading(true);
    try {
      const { data } = await api.get('/stations/search', { params: { q: searchQuery } });
      setStations(data.stations || []);
    } catch {
      toast.error('Search failed.');
    } finally {
      setLoading(false);
    }
  };

  const filteredStations = stations;

  return (
    <div className="flex h-screen pt-16 bg-slate-950">
      {/* Sidebar */}
      <div className={`flex flex-col bg-slate-950 border-r border-slate-800 transition-all duration-300
        ${sidebarOpen ? 'w-80 lg:w-96' : 'w-0'} flex-shrink-0 overflow-hidden`}>

        <div className="flex flex-col h-full min-w-80 lg:min-w-96">
          {/* Controls */}
          <div className="p-4 border-b border-slate-800 space-y-3">
            {/* Search */}
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stations…"
                className="input flex-1 !py-2 !text-xs"
              />
              <button type="submit" className="btn-primary !py-2 !px-3 text-xs">🔍</button>
              {searchQuery && (
                <button type="button" onClick={() => { setSearchQuery(''); fetchNearby(location, radius); }}
                  className="btn-secondary !py-2 !px-3 text-xs">✕</button>
              )}
            </form>

            {/* Radius selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-500">Radius:</span>
              <div className="flex gap-1.5 flex-wrap">
                {RADIUS_OPTIONS.map(({ label, value }) => (
                  <button
                    key={value}
                    onClick={() => setRadius(value)}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono transition-all
                      ${radius === value
                        ? 'bg-fuel-500/20 text-fuel-400 border border-fuel-500/40'
                        : 'bg-slate-800 text-slate-500 border border-slate-700 hover:text-slate-300'
                      }`}
                  >{label}</button>
                ))}
              </div>
            </div>

            {/* Location status */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {geoLoading ? (
                  <><span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-pulse" />
                  <span className="text-xs text-slate-500 font-mono">Locating…</span></>
                ) : location ? (
                  <><span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse-slow" />
                  <span className="text-xs text-slate-500 font-mono">GPS Active</span></>
                ) : (
                  <><span className="w-1.5 h-1.5 bg-red-400 rounded-full" />
                  <span className="text-xs text-red-400 font-mono">No GPS</span></>
                )}
              </div>
              <button onClick={requestLocation}
                className="text-xs font-mono text-fuel-500 hover:text-fuel-400 transition-colors">
                Refresh ↺
              </button>
            </div>
            {geoError && (
              <p className="text-xs text-yellow-600 font-mono leading-snug">{geoError}</p>
            )}
          </div>

          {/* Station list */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {/* Header */}
            <div className="flex items-center justify-between px-1 py-1">
              <span className="text-xs font-mono text-slate-500">
                {loading ? 'Loading…' : `${filteredStations.length} stations found`}
              </span>
            </div>

            {loading ? (
              Array(5).fill(0).map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="flex gap-2.5 mb-3">
                    <div className="w-8 h-8 bg-slate-800 rounded-lg" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 bg-slate-800 rounded w-3/4" />
                      <div className="h-2.5 bg-slate-800 rounded w-1/2" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[0,1,2].map(j => <div key={j} className="h-12 bg-slate-800 rounded-lg" />)}
                  </div>
                </div>
              ))
            ) : filteredStations.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
                <span className="text-4xl">🔍</span>
                <p className="text-slate-500 text-sm">No stations found</p>
                <p className="text-slate-600 text-xs">Try expanding your search radius</p>
              </div>
            ) : (
              filteredStations.map((station) => (
                <div key={station._id}
                  onClick={() => setSelectedStation(station)}
                  className={`cursor-pointer rounded-xl transition-all ${
                    selectedStation?._id === station._id ? 'ring-1 ring-fuel-500/50' : ''
                  }`}>
                  <StationCard station={station} highlight={selectedStation?._id === station._id} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Toggle sidebar button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-slate-800 border border-slate-700
          rounded-r-lg p-1.5 text-slate-400 hover:text-white transition-all"
        style={{ left: sidebarOpen ? (window.innerWidth >= 1024 ? '384px' : '320px') : '0' }}
      >
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d={sidebarOpen ? 'M15 19l-7-7 7-7' : 'M9 5l7 7-7 7'} />
        </svg>
      </button>

      {/* Map */}
      <div className="flex-1 relative">
        <MapView
          stations={filteredStations}
          userLocation={location}
          selectedStation={selectedStation}
          onSelectStation={setSelectedStation}
          radius={radius}
        />

        {/* Map overlay stats */}
        <div className="absolute top-4 right-4 z-[400] flex flex-col gap-2">
          <div className="bg-slate-900/90 backdrop-blur-sm border border-slate-800 rounded-xl px-4 py-3">
            <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">Nearby</p>
            <p className="font-display font-bold text-2xl text-white">{filteredStations.length}</p>
            <p className="text-xs text-slate-500 font-mono">stations</p>
          </div>
          {location && (
            <div className="bg-slate-900/90 backdrop-blur-sm border border-slate-800 rounded-xl px-4 py-3">
              <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1">Your Location</p>
              <p className="text-xs font-mono text-green-400">
                {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
              </p>
            </div>
          )}
        </div>
      </div>

      <LiveFeed />
    </div>
  );
}

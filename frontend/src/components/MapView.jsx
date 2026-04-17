import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { formatPrice, formatDistance, brandColor } from '../utils/helpers';

// Fix default Leaflet icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom station marker
const createStationIcon = (brand, isSelected = false) => {
  const colors = {
    petron:  '#3b82f6', shell: '#eab308', caltex: '#ef4444',
    ptt:     '#6366f1', seaoil: '#06b6d4', phoenix: '#f97316',
    default: '#f98400',
  };
  const color = colors[(brand || '').toLowerCase()] || colors.default;
  const size = isSelected ? 44 : 36;

  return L.divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
    html: `
      <div style="
        width:${size}px; height:${size}px;
        background:${color};
        border:3px solid ${isSelected ? '#fff' : 'rgba(255,255,255,0.3)'};
        border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);
        box-shadow:0 4px 20px ${color}80;
        display:flex; align-items:center; justify-content:center;
        transition:all 0.2s;
      ">
        <span style="
          transform:rotate(45deg);
          font-size:${isSelected ? 16 : 13}px;
          line-height:1;
          display:block;
        ">⛽</span>
      </div>
    `,
  });
};

// User location marker
const userIcon = L.divIcon({
  className: '',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  html: `
    <div style="
      width:20px; height:20px;
      background:#3b82f6;
      border:3px solid white;
      border-radius:50%;
      box-shadow:0 0 0 4px rgba(59,130,246,0.3), 0 4px 12px rgba(0,0,0,0.4);
    "></div>
  `,
});

// Fly to location when it changes
function FlyTo({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.flyTo(center, map.getZoom(), { duration: 1.5 });
  }, [center, map]);
  return null;
}

export default function MapView({ stations = [], userLocation, selectedStation, onSelectStation, radius = 5000 }) {
  const center = userLocation
    ? [userLocation.lat, userLocation.lng]
    : [14.5995, 120.9842];

  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ width: '100%', height: '100%' }}
      zoomControl={false}
    >
      {/* Dark tile layer */}
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://carto.com/">CartoDB</a>'
        maxZoom={19}
      />

      <FlyTo center={center} />

      {/* User location marker + radius circle */}
      {userLocation && (
        <>
          <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
            <Popup className="custom-popup">
              <div className="p-2 text-sm font-body text-slate-200">
                <strong className="text-blue-400">📍 Your Location</strong>
                <p className="text-xs text-slate-400 mt-1">Search radius: {radius / 1000}km</p>
              </div>
            </Popup>
          </Marker>
          <Circle
            center={[userLocation.lat, userLocation.lng]}
            radius={radius}
            pathOptions={{ color: '#f98400', fillColor: '#f98400', fillOpacity: 0.04, weight: 1, dashArray: '6' }}
          />
        </>
      )}

      {/* Station markers */}
      {stations.map((station) => {
        const [lng, lat] = station.location?.coordinates || [];
        if (!lat || !lng) return null;
        const isSelected = selectedStation?._id === station._id;

        return (
          <Marker
            key={station._id}
            position={[lat, lng]}
            icon={createStationIcon(station.brand, isSelected)}
            eventHandlers={{ click: () => onSelectStation?.(station) }}
          >
            <Popup className="custom-popup" minWidth={220}>
              <div className="p-0 min-w-[200px]">
                {/* Header */}
                <div className="bg-slate-800 rounded-t-xl px-4 py-3 border-b border-slate-700">
                  <p className="font-display font-bold text-white text-sm tracking-wide">{station.name}</p>
                  <p className="text-xs text-slate-400 mt-0.5 leading-snug">{station.address}</p>
                  {station.distance !== undefined && (
                    <span className="text-[10px] font-mono text-fuel-400">
                      {formatDistance(station.distance)} away
                    </span>
                  )}
                </div>

                {/* Prices */}
                <div className="px-4 py-3 grid grid-cols-3 gap-2">
                  {[
                    { key: 'regular', label: 'REG', color: '#60a5fa' },
                    { key: 'premium', label: 'PRE', color: '#c084fc' },
                    { key: 'diesel',  label: 'DSL', color: '#4ade80' },
                  ].map(({ key, label, color }) => (
                    <div key={key} className="text-center">
                      <div className="text-[9px] font-mono" style={{ color: '#64748b' }}>{label}</div>
                      <div className="text-sm font-mono font-bold" style={{ color: station.latestPrices?.[key] ? color : '#374151' }}>
                        {station.latestPrices?.[key] ? `₱${Number(station.latestPrices[key]).toFixed(2)}` : '—'}
                      </div>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <div className="px-4 pb-3">
                  <Link
                    to={`/station/${station._id}`}
                    className="block w-full text-center py-1.5 rounded-lg text-xs font-display font-semibold
                      tracking-widest uppercase text-white transition-all"
                    style={{ background: '#f98400' }}
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

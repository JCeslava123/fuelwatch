import React from 'react';
import { Link } from 'react-router-dom';
import { formatPrice, formatDistance, timeAgo, brandColor } from '../utils/helpers';

export default function StationCard({ station, highlight = false }) {
  const { name, brand, address, latestPrices, distance, _id } = station;
  const hasAnyPrice = latestPrices?.regular || latestPrices?.premium || latestPrices?.diesel;

  return (
    <Link to={`/station/${_id}`}
      className={`block card hover:border-fuel-500/40 hover:bg-slate-800/50 transition-all duration-200
        group animate-fade-in ${highlight ? 'border-fuel-500/40 shadow-lg shadow-fuel-900/20' : ''}`}>

      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-2.5 min-w-0">
          {/* Brand badge */}
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
            text-white text-xs font-display font-bold uppercase ${brandColor(brand)}`}>
            {(brand || name)?.[0]}
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-semibold text-sm text-white tracking-wide
              group-hover:text-fuel-400 transition-colors truncate">
              {name}
            </h3>
            <p className="text-xs text-slate-500 truncate mt-0.5">{address}</p>
          </div>
        </div>
        {distance !== undefined && (
          <span className="flex-shrink-0 text-xs font-mono text-slate-500 bg-slate-800 rounded-md px-2 py-0.5 border border-slate-700">
            {formatDistance(distance)}
          </span>
        )}
      </div>

      {/* Prices */}
      {hasAnyPrice ? (
        <div className="grid grid-cols-3 gap-2">
          <PriceChip label="Regular" price={latestPrices?.regular} colorClass="text-blue-400" />
          <PriceChip label="Premium" price={latestPrices?.premium} colorClass="text-purple-400" />
          <PriceChip label="Diesel"  price={latestPrices?.diesel}  colorClass="text-green-400" />
        </div>
      ) : (
        <div className="text-xs text-slate-600 italic py-1">No prices reported yet</div>
      )}

      {latestPrices?.lastUpdated && (
        <p className="text-[10px] text-slate-600 mt-2.5 font-mono">
          Updated {timeAgo(latestPrices.lastUpdated)}
        </p>
      )}
    </Link>
  );
}

function PriceChip({ label, price, colorClass }) {
  return (
    <div className="bg-slate-800/60 rounded-lg p-2 text-center border border-slate-700/50">
      <div className="text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-0.5">{label}</div>
      <div className={`text-sm font-mono font-semibold ${price ? colorClass : 'text-slate-600'}`}>
        {price ? `₱${Number(price).toFixed(2)}` : '—'}
      </div>
    </div>
  );
}

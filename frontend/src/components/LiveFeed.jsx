import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getSocket } from '../api/socket';
import { timeAgo } from '../utils/helpers';

export default function LiveFeed() {
  const [updates, setUpdates] = useState([]);

  useEffect(() => {
    const socket = getSocket();

    socket.on('price:update', (data) => {
      setUpdates((prev) => [data, ...prev].slice(0, 8));
    });

    return () => socket.off('price:update');
  }, []);

  if (updates.length === 0) return null;

  return (
    <div className="fixed bottom-6 left-6 z-[999] w-72 pointer-events-none">
      <div className="flex flex-col gap-2">
        {updates.slice(0, 3).map((u, i) => (
          <Link
            key={i}
            to={`/station/${u.stationId}`}
            className="pointer-events-auto flex items-start gap-2.5 bg-slate-900/95 backdrop-blur-md
              border border-fuel-500/30 rounded-xl p-3 shadow-xl shadow-black/40
              hover:border-fuel-500/60 transition-all animate-slide-up group"
          >
            <span className="text-lg leading-none mt-0.5 flex-shrink-0">⛽</span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-display font-semibold text-white truncate tracking-wide">
                {u.stationName}
              </p>
              <div className="flex gap-2 mt-1 flex-wrap">
                {u.updatedPrices?.regular && (
                  <span className="text-[10px] font-mono text-blue-400">REG ₱{u.updatedPrices.regular}</span>
                )}
                {u.updatedPrices?.premium && (
                  <span className="text-[10px] font-mono text-purple-400">PRE ₱{u.updatedPrices.premium}</span>
                )}
                {u.updatedPrices?.diesel && (
                  <span className="text-[10px] font-mono text-green-400">DSL ₱{u.updatedPrices.diesel}</span>
                )}
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                {u.report?.user_id?.name || 'Anonymous'} · {timeAgo(u.timestamp)}
              </p>
            </div>
            <div className="w-1.5 h-1.5 bg-green-400 rounded-full mt-1 flex-shrink-0 animate-pulse-slow" />
          </Link>
        ))}
      </div>
    </div>
  );
}

// Format currency in Philippine Peso
export const formatPrice = (price) => {
  if (!price && price !== 0) return '—';
  return `₱${Number(price).toFixed(2)}`;
};

// Format meters to readable distance string
export const formatDistance = (meters) => {
  if (!meters && meters !== 0) return '';
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(1)}km`;
};

// Format a date to relative time string ("2 hours ago")
export const timeAgo = (date) => {
  if (!date) return 'Unknown';
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
};

// Format date to short string for charts
export const formatChartDate = (date) => {
  return new Date(date).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
};

// Get color class for brand
export const brandColor = (brand = '') => {
  const map = {
    petron:  'bg-blue-600',
    shell:   'bg-yellow-500',
    caltex:  'bg-red-600',
    ptt:     'bg-indigo-600',
    seaoil:  'bg-cyan-600',
    phoenix: 'bg-orange-600',
  };
  return map[brand?.toLowerCase()] || 'bg-slate-600';
};

// Haversine distance in meters
export const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// Get cheapest price from station
export const getCheapestPrice = (prices = {}) => {
  const vals = [prices.regular, prices.premium, prices.diesel].filter(Boolean);
  return vals.length ? Math.min(...vals) : null;
};

// Classify price trend
export const priceTrend = (current, previous) => {
  if (!current || !previous) return 'neutral';
  const diff = current - previous;
  if (Math.abs(diff) < 0.1) return 'neutral';
  return diff > 0 ? 'up' : 'down';
};

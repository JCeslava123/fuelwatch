import { useState, useEffect, useCallback } from 'react';

const DEFAULT_LOCATION = { lat: 14.5995, lng: 120.9842 }; // Manila fallback

export const useGeolocation = () => {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      setLocation(DEFAULT_LOCATION);
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLoading(false);
      },
      (err) => {
        const messages = {
          1: 'Location permission denied. Using default location (Manila).',
          2: 'Location unavailable. Using default location.',
          3: 'Location request timed out. Using default location.',
        };
        setError(messages[err.code] || 'Location error. Using default.');
        setLocation(DEFAULT_LOCATION);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  // Auto-request on mount
  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  return { location, error, loading, requestLocation, DEFAULT_LOCATION };
};

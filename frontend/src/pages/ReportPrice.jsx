import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { useGeolocation } from '../hooks/useGeolocation';
import api from '../api/client';

export default function ReportPrice() {
  const navigate = useNavigate();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const { location } = useGeolocation();

  const [stations, setStations] = useState([]);
  const [loadingStations, setLoadingStations] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    station_id: searchParams.get('station') || '',
    regular: '',
    premium: '',
    diesel: '',
    notes: '',
  });

  useEffect(() => {
    const loadStations = async () => {
      if (!location) return;
      setLoadingStations(true);
      try {
        const { data } = await api.get('/stations/nearby', {
          params: { lat: location.lat, lng: location.lng, radius: 10000 },
        });
        setStations(data.stations || []);
      } catch {
        toast.error('Failed to load nearby stations');
      } finally {
        setLoadingStations(false);
      }
    };
    loadStations();
  }, [location]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.station_id) { toast.error('Please select a station'); return; }
    if (!form.regular && !form.premium && !form.diesel) {
      toast.error('Enter at least one fuel price'); return;
    }

    setSubmitting(true);
    try {
      await api.post('/prices/report', {
        station_id: form.station_id,
        regular:  form.regular  ? parseFloat(form.regular)  : undefined,
        premium:  form.premium  ? parseFloat(form.premium)  : undefined,
        diesel:   form.diesel   ? parseFloat(form.diesel)   : undefined,
        notes: form.notes || undefined,
      });
      toast.success('Price report submitted! Thanks for contributing 🙌');
      navigate(`/station/${form.station_id}`);
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.errors?.[0]?.msg || 'Submission failed';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedStation = stations.find((s) => s._id === form.station_id);

  return (
    <div className="min-h-screen bg-slate-950 pt-16 pb-16">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-32 left-1/2 -translate-x-1/2 w-96 h-96
          bg-fuel-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-14 h-14 bg-fuel-500/10 border border-fuel-500/30 rounded-2xl
            flex items-center justify-center text-2xl mx-auto mb-4">
            ⛽
          </div>
          <h1 className="font-display font-bold text-3xl text-white tracking-widest uppercase">
            Report <span className="text-fuel-400">Prices</span>
          </h1>
          <p className="text-slate-500 text-sm mt-2 font-body">
            Help the community by reporting current fuel prices at nearby stations.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-6">

          {/* Station selector */}
          <div>
            <label className="label">Gas Station *</label>
            {loadingStations ? (
              <div className="input flex items-center gap-2 text-slate-500">
                <div className="w-3 h-3 border border-slate-500 border-t-transparent rounded-full animate-spin" />
                Loading nearby stations…
              </div>
            ) : (
              <select
                name="station_id"
                value={form.station_id}
                onChange={handleChange}
                className="input"
                required
              >
                <option value="">— Select a station —</option>
                {stations.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.distance !== undefined ? `${(s.distance/1000).toFixed(1)}km` : s.address})
                  </option>
                ))}
              </select>
            )}
            {selectedStation && (
              <div className="mt-2 flex items-center justify-between">
                <p className="text-xs text-slate-500 font-mono truncate">{selectedStation.address}</p>
                <Link to={`/station/${selectedStation._id}`}
                  className="text-xs text-fuel-500 hover:text-fuel-400 font-mono ml-2 flex-shrink-0">
                  View →
                </Link>
              </div>
            )}
          </div>

          {/* Fuel prices */}
          <div>
            <label className="label">Fuel Prices (₱ per liter)</label>
            <p className="text-xs text-slate-600 font-mono mb-3">Fill in at least one price</p>

            <div className="grid grid-cols-3 gap-3">
              {[
                { key: 'regular', label: 'Regular', color: 'focus:border-blue-500 focus:ring-blue-500/20', hint: '~₱64-66' },
                { key: 'premium', label: 'Premium', color: 'focus:border-purple-500 focus:ring-purple-500/20', hint: '~₱71-73' },
                { key: 'diesel',  label: 'Diesel',  color: 'focus:border-green-500 focus:ring-green-500/20',  hint: '~₱59-61' },
              ].map(({ key, label, color, hint }) => (
                <div key={key}>
                  <label className="block text-xs font-mono text-slate-500 mb-1.5 text-center">{label}</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-mono">₱</span>
                    <input
                      type="number"
                      name={key}
                      value={form[key]}
                      onChange={handleChange}
                      placeholder="0.00"
                      step="0.01"
                      min="1"
                      max="500"
                      className={`input !pl-7 text-center font-mono ${color}`}
                    />
                  </div>
                  <p className="text-[10px] text-slate-600 font-mono text-center mt-1">{hint}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="label">Notes (optional)</label>
            <input
              type="text"
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="e.g. Just updated, valid as of 8am today"
              maxLength={200}
              className="input text-sm"
            />
          </div>

          {/* Submit */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Submitting…</>
              ) : '⛽ Submit Price Report'}
            </button>
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
              Cancel
            </button>
          </div>

          <p className="text-[11px] text-slate-600 text-center font-mono leading-relaxed">
            Price reports are broadcast in real-time to all users.
            Please only submit prices you've personally verified.
          </p>
        </form>
      </div>
    </div>
  );
}

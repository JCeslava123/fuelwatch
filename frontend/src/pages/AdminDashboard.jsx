import React, { useState, useEffect } from 'react';
import { useToast } from '../context/ToastContext';
import { timeAgo, formatPrice } from '../utils/helpers';
import api from '../api/client';

const TABS = ['overview', 'stations', 'reports', 'users'];

export default function AdminDashboard() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [stations, setStations] = useState([]);
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pendingOnly, setPendingOnly] = useState(false);
  const [flaggedOnly, setFlaggedOnly] = useState(false);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data);
    } catch { toast.error('Failed to load stats'); }
  };

  const fetchStations = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/stations', {
        params: pendingOnly ? { approved: false } : {},
      });
      setStations(data.stations || []);
    } catch { toast.error('Failed to load stations'); }
    finally { setLoading(false); }
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reports', {
        params: flaggedOnly ? { flagged: true } : {},
      });
      setReports(data.reports || []);
    } catch { toast.error('Failed to load reports'); }
    finally { setLoading(false); }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data.users || []);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchStats();
    if (activeTab === 'stations') fetchStations();
    if (activeTab === 'reports') fetchReports();
    if (activeTab === 'users') fetchUsers();
  }, [activeTab, pendingOnly, flaggedOnly]);

  const approveStation = async (id) => {
    try {
      await api.put(`/admin/stations/${id}/approve`);
      toast.success('Station approved!');
      fetchStations();
      fetchStats();
    } catch { toast.error('Failed to approve station'); }
  };

  const deleteStation = async (id) => {
    if (!confirm('Delete this station and all its price data?')) return;
    try {
      await api.delete(`/admin/stations/${id}`);
      toast.success('Station deleted');
      fetchStations();
      fetchStats();
    } catch { toast.error('Failed to delete'); }
  };

  const deleteReport = async (id) => {
    try {
      await api.delete(`/admin/reports/${id}`);
      toast.success('Report removed');
      setReports((p) => p.filter((r) => r._id !== id));
    } catch { toast.error('Failed to delete report'); }
  };

  const flagReport = async (id) => {
    try {
      await api.put(`/admin/reports/${id}/flag`);
      toast.success('Report flagged');
      fetchReports();
    } catch { toast.error('Failed to flag'); }
  };

  const toggleUser = async (id) => {
    try {
      const { data } = await api.put(`/admin/users/${id}/toggle`);
      toast.success(data.message);
      fetchUsers();
    } catch { toast.error('Failed to toggle user'); }
  };

  const setRole = async (id, role) => {
    try {
      await api.put(`/admin/users/${id}/role`, { role });
      toast.success('Role updated');
      fetchUsers();
    } catch { toast.error('Failed to update role'); }
  };

  return (
    <div className="min-h-screen bg-slate-950 pt-16 pb-16">
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-2 h-8 bg-red-500 rounded-full" />
            <h1 className="font-display font-bold text-3xl text-white tracking-widest uppercase">
              Admin <span className="text-red-400">Dashboard</span>
            </h1>
          </div>
          <p className="text-slate-500 text-sm font-mono ml-5">FuelWatch control panel</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 bg-slate-900 rounded-xl p-1 border border-slate-800 w-fit">
          {TABS.map((t) => (
            <button key={t} onClick={() => setActiveTab(t)}
              className={`px-5 py-2 rounded-lg font-display font-semibold text-xs tracking-widest uppercase
                transition-all ${activeTab === t
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-500 hover:text-slate-300'
                }`}>
              {t}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW ── */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-6">
            {/* Stats grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Users',      value: stats.totalUsers,     color: 'text-blue-400',   icon: '👥' },
                { label: 'Total Stations',   value: stats.totalStations,  color: 'text-fuel-400',   icon: '⛽' },
                { label: 'Pending Approval', value: stats.pendingStations, color: 'text-yellow-400', icon: '⏳' },
                { label: 'Price Reports',    value: stats.totalReports,   color: 'text-green-400',  icon: '📊' },
              ].map(({ label, value, color, icon }) => (
                <div key={label} className="card text-center">
                  <span className="text-2xl mb-2 block">{icon}</span>
                  <p className={`font-display font-bold text-3xl ${color}`}>{value}</p>
                  <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mt-1">{label}</p>
                </div>
              ))}
            </div>

            {/* Recent reports */}
            <div className="card">
              <h2 className="font-display font-bold text-sm tracking-widest uppercase text-slate-400 mb-4">
                🕐 Recent Price Reports
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-800">
                      {['Station', 'Regular', 'Premium', 'Diesel', 'User', 'Time'].map((h) => (
                        <th key={h} className="text-left py-2 px-3 text-xs font-mono text-slate-500 uppercase tracking-widest">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentReports.map((r) => (
                      <tr key={r._id} className="border-b border-slate-800/40 hover:bg-slate-800/20 transition-colors">
                        <td className="py-2 px-3 text-xs text-slate-300 font-display">{r.station_id?.name || '—'}</td>
                        <td className="py-2 px-3 text-xs font-mono text-blue-400">{r.regular ? `₱${r.regular}` : '—'}</td>
                        <td className="py-2 px-3 text-xs font-mono text-purple-400">{r.premium ? `₱${r.premium}` : '—'}</td>
                        <td className="py-2 px-3 text-xs font-mono text-green-400">{r.diesel ? `₱${r.diesel}` : '—'}</td>
                        <td className="py-2 px-3 text-xs text-slate-400">{r.user_id?.name || 'Unknown'}</td>
                        <td className="py-2 px-3 text-xs font-mono text-slate-600">{timeAgo(r.timestamp)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── STATIONS ── */}
        {activeTab === 'stations' && (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={pendingOnly} onChange={(e) => setPendingOnly(e.target.checked)}
                  className="w-4 h-4 rounded accent-fuel-500" />
                <span className="text-sm font-mono text-slate-400">Pending only</span>
              </label>
              <span className="text-slate-600 font-mono text-xs">({stations.length} stations)</span>
            </div>

            <div className="space-y-2">
              {loading ? (
                <div className="text-center py-12 text-slate-500 font-mono text-sm">Loading…</div>
              ) : stations.map((s) => (
                <div key={s._id} className="card flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border
                        ${s.isApproved ? 'bg-green-900/30 text-green-400 border-green-800/40' : 'bg-yellow-900/30 text-yellow-400 border-yellow-800/40'}`}>
                        {s.isApproved ? 'Approved' : 'Pending'}
                      </span>
                      <p className="font-display font-semibold text-sm text-white">{s.name}</p>
                    </div>
                    <p className="text-xs text-slate-500 truncate">{s.address}</p>
                    <p className="text-[10px] font-mono text-slate-600 mt-0.5">
                      By: {s.submittedBy?.name || 'Unknown'} · {timeAgo(s.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {!s.isApproved && (
                      <button onClick={() => approveStation(s._id)}
                        className="px-3 py-1.5 bg-green-900/30 border border-green-800/40 text-green-400
                          rounded-lg text-xs font-mono hover:bg-green-900/50 transition-colors">
                        ✓ Approve
                      </button>
                    )}
                    <button onClick={() => deleteStation(s._id)}
                      className="px-3 py-1.5 bg-red-900/30 border border-red-800/40 text-red-400
                        rounded-lg text-xs font-mono hover:bg-red-900/50 transition-colors">
                      ✕ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── REPORTS ── */}
        {activeTab === 'reports' && (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={flaggedOnly} onChange={(e) => setFlaggedOnly(e.target.checked)}
                  className="w-4 h-4 rounded accent-fuel-500" />
                <span className="text-sm font-mono text-slate-400">Flagged only</span>
              </label>
            </div>
            <div className="space-y-2">
              {loading ? (
                <div className="text-center py-12 text-slate-500 font-mono text-sm">Loading…</div>
              ) : reports.map((r) => (
                <div key={r._id} className={`card flex flex-col sm:flex-row sm:items-center gap-3
                  ${r.isFlagged ? 'border-red-800/30 bg-red-950/10' : ''}`}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      {r.isFlagged && (
                        <span className="badge bg-red-900/40 text-red-400 border border-red-800/40">🚩 Flagged</span>
                      )}
                      <p className="font-display font-semibold text-sm text-white">{r.station_id?.name || 'Unknown Station'}</p>
                    </div>
                    <div className="flex gap-3">
                      {r.regular  && <span className="text-xs font-mono text-blue-400">REG ₱{r.regular}</span>}
                      {r.premium  && <span className="text-xs font-mono text-purple-400">PRE ₱{r.premium}</span>}
                      {r.diesel   && <span className="text-xs font-mono text-green-400">DSL ₱{r.diesel}</span>}
                    </div>
                    <p className="text-[10px] font-mono text-slate-600 mt-1">
                      By: {r.user_id?.name || '?'} ({r.user_id?.email || ''}) · {timeAgo(r.timestamp)}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {!r.isFlagged && (
                      <button onClick={() => flagReport(r._id)}
                        className="px-3 py-1.5 bg-yellow-900/30 border border-yellow-800/40 text-yellow-400
                          rounded-lg text-xs font-mono hover:bg-yellow-900/50 transition-colors">
                        🚩 Flag
                      </button>
                    )}
                    <button onClick={() => deleteReport(r._id)}
                      className="px-3 py-1.5 bg-red-900/30 border border-red-800/40 text-red-400
                        rounded-lg text-xs font-mono hover:bg-red-900/50 transition-colors">
                      ✕ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── USERS ── */}
        {activeTab === 'users' && (
          <div className="space-y-2">
            {loading ? (
              <div className="text-center py-12 text-slate-500 font-mono text-sm">Loading…</div>
            ) : users.map((u) => (
              <div key={u._id} className="card flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <div className="w-7 h-7 rounded-full bg-fuel-500/10 border border-fuel-500/20
                      flex items-center justify-center text-xs font-display font-bold text-fuel-400 flex-shrink-0">
                      {u.name?.[0]?.toUpperCase()}
                    </div>
                    <p className="font-display font-semibold text-sm text-white">{u.name}</p>
                    <span className={`badge ${u.role === 'admin'
                      ? 'bg-red-900/40 text-red-400 border-red-800/40'
                      : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                      {u.role}
                    </span>
                    {!u.isActive && (
                      <span className="badge bg-red-900/40 text-red-400 border-red-800/40">Inactive</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 font-mono">{u.email}</p>
                  <p className="text-[10px] font-mono text-slate-600 mt-0.5">
                    {u.reportsCount || 0} reports · joined {timeAgo(u.createdAt)}
                  </p>
                </div>
                <div className="flex gap-2 flex-shrink-0 flex-wrap">
                  <select
                    value={u.role}
                    onChange={(e) => setRole(u._id, e.target.value)}
                    className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5
                      text-xs font-mono text-slate-300 focus:outline-none focus:border-fuel-500">
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button onClick={() => toggleUser(u._id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors
                      ${u.isActive
                        ? 'bg-red-900/30 border border-red-800/40 text-red-400 hover:bg-red-900/50'
                        : 'bg-green-900/30 border border-green-800/40 text-green-400 hover:bg-green-900/50'
                      }`}>
                    {u.isActive ? 'Disable' : 'Enable'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

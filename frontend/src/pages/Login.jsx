import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const toast = useToast();
  const from = location.state?.from?.pathname || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back! 👋');
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed. Check your credentials.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 pt-16">
      {/* BG decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px]
          bg-fuel-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-900/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-fuel-500 rounded-2xl flex items-center justify-center
            mx-auto mb-4 shadow-xl shadow-fuel-900/50">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M3 5a2 2 0 012-2h10a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5zm5 0v4h4V5H8z" />
            </svg>
          </div>
          <h1 className="font-display font-bold text-3xl text-white tracking-widest uppercase">
            Fuel<span className="text-fuel-400">Watch</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1.5 font-body">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              required
              className="input"
            />
          </div>

          <div>
            <label className="label">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                autoComplete="current-password"
                required
                className="input !pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
            {loading
              ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Signing in…</>
              : 'Sign In →'
            }
          </button>

          {/* Demo credentials */}
          <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-2">Demo Credentials</p>
            <div className="space-y-1">
              <button type="button"
                onClick={() => setForm({ email: 'admin@fuelwatch.ph', password: 'admin123' })}
                className="w-full text-left text-xs font-mono text-slate-400 hover:text-fuel-400 transition-colors py-0.5">
                Admin: admin@fuelwatch.ph / admin123
              </button>
              <button type="button"
                onClick={() => setForm({ email: 'user@fuelwatch.ph', password: 'user123' })}
                className="w-full text-left text-xs font-mono text-slate-400 hover:text-fuel-400 transition-colors py-0.5">
                User: user@fuelwatch.ph / user123
              </button>
            </div>
          </div>
        </form>

        <p className="text-center text-sm text-slate-500 mt-5 font-body">
          No account?{' '}
          <Link to="/register" className="text-fuel-400 hover:text-fuel-300 font-semibold transition-colors">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}

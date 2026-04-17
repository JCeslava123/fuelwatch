import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }

    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created! Welcome to FuelWatch 🎉');
      navigate('/');
    } catch (err) {
      const errors = err.response?.data?.errors;
      const msg = errors ? errors[0].msg : (err.response?.data?.error || 'Registration failed');
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = () => {
    const p = form.password;
    if (!p) return null;
    if (p.length < 6) return { label: 'Too short', color: 'bg-red-500', width: '20%' };
    if (p.length < 8) return { label: 'Weak', color: 'bg-yellow-500', width: '40%' };
    if (p.length < 12 && !/[0-9]/.test(p)) return { label: 'Fair', color: 'bg-yellow-400', width: '60%' };
    if (p.length >= 8 && /[0-9]/.test(p)) return { label: 'Good', color: 'bg-green-500', width: '80%' };
    return { label: 'Strong', color: 'bg-green-400', width: '100%' };
  };
  const strength = passwordStrength();

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 pt-16 pb-8">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-fuel-500/4 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-fuel-500 rounded-2xl flex items-center justify-center
            mx-auto mb-4 shadow-xl shadow-fuel-900/50">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M3 5a2 2 0 012-2h10a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5zm5 0v4h4V5H8z" />
            </svg>
          </div>
          <h1 className="font-display font-bold text-3xl text-white tracking-widest uppercase">
            Join <span className="text-fuel-400">FuelWatch</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1.5">Help the community track fuel prices</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input type="text" name="name" value={form.name} onChange={handleChange}
              placeholder="Juan dela Cruz" autoComplete="name" required minLength={2} maxLength={50}
              className="input" />
          </div>

          <div>
            <label className="label">Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange}
              placeholder="you@example.com" autoComplete="email" required
              className="input" />
          </div>

          <div>
            <label className="label">Password</label>
            <div className="relative">
              <input type={showPassword ? 'text' : 'password'} name="password" value={form.password}
                onChange={handleChange} placeholder="Min. 6 characters" autoComplete="new-password"
                required minLength={6} className="input !pr-10" />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs">
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {/* Strength bar */}
            {strength && (
              <div className="mt-2">
                <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
                    style={{ width: strength.width }} />
                </div>
                <p className="text-[10px] font-mono text-slate-500 mt-1">{strength.label}</p>
              </div>
            )}
          </div>

          <div>
            <label className="label">Confirm Password</label>
            <input type={showPassword ? 'text' : 'password'} name="confirm" value={form.confirm}
              onChange={handleChange} placeholder="Repeat password" autoComplete="new-password"
              required className={`input ${form.confirm && form.confirm !== form.password
                ? 'border-red-500/50' : form.confirm && form.confirm === form.password
                ? 'border-green-500/50' : ''}`} />
            {form.confirm && form.confirm !== form.password && (
              <p className="text-xs text-red-400 font-mono mt-1">Passwords don't match</p>
            )}
          </div>

          <button type="submit" disabled={loading || form.password !== form.confirm}
            className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
            {loading
              ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating account…</>
              : 'Create Account →'
            }
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-fuel-400 hover:text-fuel-300 font-semibold transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../api/socket';

const FuelIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round"
      d="M3 5a2 2 0 012-2h10a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5zm5 0v4h4V5H8zm8 7h1a2 2 0 012 2v3a1 1 0 001 1 1 1 0 001-1v-7l-3-3" />
  </svg>
);

export default function Navbar() {
  const { user, logout, isAdmin, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const socket = getSocket();
    socket.on('users:online', setOnlineUsers);
    return () => socket.off('users:online', setOnlineUsers);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const navLinks = [
    { to: '/', label: 'Map' },
    { to: '/cheapest', label: 'Cheapest' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[1000] transition-all duration-300
      ${scrolled ? 'bg-slate-950/95 backdrop-blur-md shadow-xl shadow-black/40' : 'bg-slate-950/80 backdrop-blur-sm'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-fuel-500 rounded-lg flex items-center justify-center
                            group-hover:bg-fuel-400 transition-colors shadow-lg shadow-fuel-900/50">
              <FuelIcon />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display font-bold text-lg tracking-widest text-white uppercase">
                Fuel<span className="text-fuel-400">Watch</span>
              </span>
              <span className="text-[9px] font-mono text-slate-500 tracking-widest uppercase">
                Real-Time Prices
              </span>
            </div>
          </Link>

          {/* Center nav links (desktop) */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`px-4 py-2 rounded-lg font-display font-semibold text-sm tracking-widest uppercase
                  transition-all duration-200 ${isActive(to)
                    ? 'bg-fuel-500/20 text-fuel-400 border border-fuel-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
              >
                {label}
              </Link>
            ))}
            {isAdmin && (
              <Link to="/admin"
                className={`px-4 py-2 rounded-lg font-display font-semibold text-sm tracking-widest uppercase
                  transition-all duration-200 ${isActive('/admin')
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : 'text-slate-400 hover:text-red-400 hover:bg-slate-800'
                  }`}>
                Admin
              </Link>
            )}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {/* Live indicator */}
            {onlineUsers > 0 && (
              <div className="flex items-center gap-1.5 bg-slate-800/60 rounded-full px-3 py-1 border border-slate-700">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse-slow" />
                <span className="text-xs font-mono text-slate-400">{onlineUsers} live</span>
              </div>
            )}

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link to="/report"
                  className="btn-primary text-xs !py-2 !px-4">
                  + Report Price
                </Link>
                <div className="relative group">
                  <button className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700
                    rounded-lg px-3 py-2 transition-colors border border-slate-700">
                    <div className="w-6 h-6 rounded-full bg-fuel-500/20 border border-fuel-500/40
                      flex items-center justify-center">
                      <span className="text-xs font-display font-bold text-fuel-400">
                        {user?.name?.[0]?.toUpperCase()}
                      </span>
                    </div>
                    <span className="text-sm font-body text-slate-300 max-w-[80px] truncate">{user?.name}</span>
                  </button>
                  {/* Dropdown */}
                  <div className="absolute right-0 top-full mt-1 w-44 bg-slate-900 border border-slate-800
                    rounded-xl shadow-xl opacity-0 pointer-events-none group-hover:opacity-100
                    group-hover:pointer-events-auto transition-all duration-200 py-1">
                    <button onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 text-sm text-slate-400
                        hover:text-red-400 hover:bg-slate-800 transition-colors rounded-lg mx-1 w-[calc(100%-8px)]">
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-secondary text-xs !py-2 !px-4">Login</Link>
                <Link to="/register" className="btn-primary text-xs !py-2 !px-4">Register</Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-slate-800 py-3 space-y-1 animate-slide-up">
            {navLinks.map(({ to, label }) => (
              <Link key={to} to={to} onClick={() => setMenuOpen(false)}
                className={`block px-4 py-2.5 rounded-lg font-display font-semibold text-sm tracking-widest uppercase
                  ${isActive(to) ? 'bg-fuel-500/20 text-fuel-400' : 'text-slate-400 hover:text-white'}`}>
                {label}
              </Link>
            ))}
            {isAdmin && (
              <Link to="/admin" onClick={() => setMenuOpen(false)}
                className="block px-4 py-2.5 rounded-lg font-display font-semibold text-sm tracking-widest uppercase text-slate-400 hover:text-red-400">
                Admin
              </Link>
            )}
            <div className="pt-2 border-t border-slate-800 space-y-2">
              {isAuthenticated ? (
                <>
                  <Link to="/report" onClick={() => setMenuOpen(false)}
                    className="block btn-primary text-center text-xs">+ Report Price</Link>
                  <button onClick={handleLogout}
                    className="block w-full btn-secondary text-xs">Sign Out</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="block btn-secondary text-center text-xs">Login</Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)} className="block btn-primary text-center text-xs">Register</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

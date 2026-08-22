import React, { useState } from 'react';
import { Shield, Eye, EyeOff, Lock, Train, AlertCircle } from 'lucide-react';

const ADMIN_CREDENTIALS = { username: 'admin', password: 'railway123' };

export default function AdminLogin({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      onLogin(true);
    } else {
      setError('Invalid credentials. Use admin / railway123');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(92,58,30,0.25) 0%, #0e0806 60%)' }}>
      
      <div className="w-full max-w-sm fade-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 mx-auto"
            style={{ background: 'linear-gradient(135deg, #5c3a1e, #c8a060)', boxShadow: '0 0 40px rgba(200,160,96,0.3)' }}>
            <Train className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold mb-1" style={{ color: '#f5e6d3', fontFamily: 'Playfair Display, serif' }}>
            Admin Portal
          </h1>
          <p className="text-sm" style={{ color: '#b8956a' }}>Indian Railways ETA Control Panel</p>
        </div>

        {/* Login Card */}
        <div className="rounded-2xl p-6 shadow-2xl"
          style={{
            background: 'rgba(28,16,10,0.95)',
            border: '1px solid rgba(200,160,96,0.2)',
            boxShadow: '0 24px 64px rgba(0,0,0,0.7), 0 0 0 1px rgba(200,160,96,0.08)'
          }}>
          
          <div className="flex items-center gap-2 mb-5 pb-4" style={{ borderBottom: '1px solid rgba(200,160,96,0.1)' }}>
            <div className="p-1.5 rounded-lg" style={{ background: 'rgba(200,160,96,0.12)', border: '1px solid rgba(200,160,96,0.25)' }}>
              <Shield className="w-4 h-4" style={{ color: '#c8a060' }} />
            </div>
            <div>
              <span className="text-sm font-bold block" style={{ color: '#f5e6d3' }}>Secure Access</span>
              <span className="text-[10px] font-mono" style={{ color: '#b8956a' }}>Northern Railway Control — NR-DLI</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color: '#b8956a' }}>
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="admin"
                autoComplete="username"
                className="w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none transition-all"
                style={{
                  background: 'rgba(44,26,14,0.8)',
                  border: '1px solid rgba(200,160,96,0.2)',
                  color: '#f5e6d3',
                  fontFamily: 'Inter, sans-serif'
                }}
                onFocus={e => e.target.style.borderColor = 'rgba(200,160,96,0.5)'}
                onBlur={e => e.target.style.borderColor = 'rgba(200,160,96,0.2)'}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color: '#b8956a' }}>
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  autoComplete="current-password"
                  className="w-full px-4 py-2.5 pr-11 rounded-xl text-sm focus:outline-none transition-all"
                  style={{
                    background: 'rgba(44,26,14,0.8)',
                    border: '1px solid rgba(200,160,96,0.2)',
                    color: '#f5e6d3',
                    fontFamily: 'JetBrains Mono, monospace'
                  }}
                  onFocus={e => e.target.style.borderColor = 'rgba(200,160,96,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(200,160,96,0.2)'}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-100 opacity-60 cursor-pointer">
                  {showPassword ? <EyeOff className="w-4 h-4" style={{ color: '#c8a060' }} /> : <Eye className="w-4 h-4" style={{ color: '#c8a060' }} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#fca5a5' }}>
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer active:scale-[0.98] disabled:opacity-60"
              style={{
                background: loading ? 'rgba(200,160,96,0.4)' : 'linear-gradient(135deg, #c8a060, #b87333)',
                color: '#0e0806',
                boxShadow: loading ? 'none' : '0 4px 20px rgba(200,160,96,0.3)'
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Authenticating...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <Lock className="w-4 h-4" />
                  Login to Admin Panel
                </span>
              )}
            </button>
          </form>

          <div className="mt-4 pt-4 text-center text-[10px]" style={{ borderTop: '1px solid rgba(200,160,96,0.1)', color: '#5c3a1e' }}>
            Demo: admin / railway123
          </div>
        </div>
      </div>
    </div>
  );
}

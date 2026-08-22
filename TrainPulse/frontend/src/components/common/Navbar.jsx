import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Authentication states
  const [user, setUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [authError, setAuthError] = useState('');

  // Notification states
  const [notifications, setNotifications] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Localization states
  const [selectedLanguage, setSelectedLanguage] = useState('EN');

  const API_URL = 'http://localhost:5000/api';

  const isActive = (path) => location.pathname === path;

  // Fetch notifications
  const fetchNotifications = async () => {
    const token = localStorage.getItem('railpulse_token');
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/notifications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.data || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('railpulse_token');
    if (token) {
      fetch(`${API_URL}/auth/profile`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          setUser(data.data);
          setSelectedLanguage(data.data.preferredLanguage === 'Hindi' ? 'HI' : data.data.preferredLanguage === 'Punjabi' ? 'PU' : 'EN');
          fetchNotifications();
        } else {
          localStorage.removeItem('railpulse_token');
        }
      })
      .catch(err => console.error(err));
    }
  }, []);

  const handleLanguageChange = async (lang) => {
    setSelectedLanguage(lang);
    const dbLang = lang === 'HI' ? 'Hindi' : lang === 'PU' ? 'Punjabi' : 'English';
    const token = localStorage.getItem('railpulse_token');
    if (token) {
      try {
        await fetch(`${API_URL}/users/language`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ preferredLanguage: dbLang })
        });
        fetchNotifications();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const path = isRegister ? 'register' : 'login';
    const body = isRegister ? { name, email, password } : { email, password };
    try {
      const res = await fetch(`${API_URL}/auth/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('railpulse_token', data.token);
        setUser(data.user || { name: name || 'User', email });
        setAuthModalOpen(false);
        fetchNotifications();
      } else {
        setAuthError(data.message || 'Authentication failed.');
      }
    } catch (err) {
      setAuthError('Connection error. Please try again.');
    }
  };

  const markAsRead = async (nid) => {
    const token = localStorage.getItem('railpulse_token');
    try {
      const res = await fetch(`${API_URL}/notifications/${nid}/read`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setNotifications(notifications.map(n => n._id === nid ? { ...n, read: true } : n));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteNotification = async (nid) => {
    const token = localStorage.getItem('railpulse_token');
    try {
      const res = await fetch(`${API_URL}/notifications/${nid}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setNotifications(notifications.filter(n => n._id !== nid));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('railpulse_token');
    setUser(null);
    setNotifications([]);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <>
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/" className="navbar-brand">
            <div className="navbar-logo">RP</div>
            <div className="navbar-title">
              <h1>RailPulse</h1>
              <span>Know Your Journey. Before It Moves.</span>
            </div>
          </Link>

          <button
            className="navbar-mobile-toggle"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? '✕' : '☰'}
          </button>

          <div className={`navbar-links ${mobileOpen ? 'open' : ''}`}>
            <Link to="/" className={`navbar-link ${isActive('/') ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
              Home
            </Link>
            <Link to="/search" className={`navbar-link ${isActive('/search') ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
              Search Trains
            </Link>
            <Link to="/dashboard" className={`navbar-link ${isActive('/dashboard') ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
              Operations Dashboard
            </Link>
            <Link to="/simulation" className={`navbar-link ${isActive('/simulation') ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
              What-If Simulator
            </Link>
            <Link to="/admin" className={`navbar-link ${isActive('/admin') ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
              Admin Control
            </Link>

            {/* Language Selector */}
            <select
              value={selectedLanguage}
              onChange={(e) => handleLanguageChange(e.target.value)}
              style={{
                background: 'transparent',
                color: 'var(--text-primary)',
                border: '1px solid var(--gray-300)',
                borderRadius: 'var(--radius-sm)',
                padding: '4px 8px',
                fontSize: '12px',
                fontWeight: '600',
                marginLeft: '10px',
                cursor: 'pointer'
              }}
            >
              <option value="EN">English</option>
              <option value="HI">Hindi (हिंदी)</option>
              <option value="PU">Punjabi (ਪੰਜਾਬੀ)</option>
            </select>

            {/* Notifications Bell */}
            {user && (
              <div style={{ position: 'relative', display: 'inline-block', marginLeft: '15px' }}>
                <button
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', position: 'relative' }}
                >
                  🔔
                  {unreadCount > 0 && (
                    <span style={{
                      position: 'absolute',
                      top: '-5px',
                      right: '-5px',
                      background: 'var(--danger)',
                      color: 'white',
                      borderRadius: '50%',
                      padding: '2px 6px',
                      fontSize: '8px',
                      fontWeight: '800'
                    }}>
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {notificationsOpen && (
                  <div style={{
                    position: 'absolute',
                    top: '30px',
                    right: '0',
                    background: 'white',
                    border: '1px solid var(--gray-300)',
                    borderRadius: 'var(--radius-md)',
                    boxShadow: 'var(--shadow-lg)',
                    width: '320px',
                    maxHeight: '400px',
                    overflowY: 'auto',
                    zIndex: 1000,
                    padding: 'var(--space-md)'
                  }}>
                    <h4 style={{ margin: '0 0 10px 0', borderBottom: '1px solid var(--gray-200)', paddingBottom: '4px' }}>Notifications</h4>
                    {notifications.length === 0 ? (
                      <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', margin: '10px 0' }}>No notifications found.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {notifications.map(n => (
                          <div key={n._id} style={{
                            padding: '8px',
                            background: n.read ? 'white' : '#f9fbe7',
                            border: '1px solid var(--gray-200)',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '11px',
                            position: 'relative'
                          }}>
                            <div style={{ fontWeight: '700', marginBottom: '2px' }}>{n.title}</div>
                            <div>{n.message}</div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
                              {!n.read && (
                                <button onClick={() => markAsRead(n._id)} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '9px', fontWeight: '700' }}>
                                  Mark Read
                                </button>
                              )}
                              <button onClick={() => deleteNotification(n._id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: '9px', fontWeight: '700' }}>
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Authentication Control */}
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginLeft: '20px' }}>
                <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: '700', color: 'var(--primary-dark)' }}>
                  👤 {user.name}
                </span>
                <button onClick={handleLogout} className="btn btn-outline btn-xs">
                  Sign Out
                </button>
              </div>
            ) : (
              <button onClick={() => setAuthModalOpen(true)} className="btn btn-accent btn-xs" style={{ marginLeft: '20px' }}>
                Login / Signup
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Auth Modal Overlay */}
      {authModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999
        }}>
          <div style={{
            background: 'white',
            padding: 'var(--space-xl)',
            borderRadius: 'var(--radius-lg)',
            width: '100%',
            maxWidth: '400px',
            boxShadow: 'var(--shadow-xl)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-md)' }}>
              <h3>{isRegister ? 'Create User Account' : 'Terminal Login'}</h3>
              <button onClick={() => setAuthModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            {authError && (
              <div style={{ background: '#ffebee', color: 'var(--danger)', padding: '10px', borderRadius: 'var(--radius-sm)', fontSize: '11px', marginBottom: '10px', fontWeight: '600' }}>
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
              {isRegister && (
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-input" value={name} onChange={e => setName(e.target.value)} required />
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input type="email" className="form-input" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input type="password" className="form-input" value={password} onChange={e => setPassword(e.target.value)} required />
              </div>

              <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }}>
                {isRegister ? 'Sign Up' : 'Sign In'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: 'var(--space-md)' }}>
              <button onClick={() => { setIsRegister(!isRegister); setAuthError(''); }} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '11px', fontWeight: '700' }}>
                {isRegister ? 'Already have an account? Sign In' : 'New to RailPulse? Create Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

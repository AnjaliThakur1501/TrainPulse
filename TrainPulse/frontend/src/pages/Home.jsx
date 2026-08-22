import { Link } from 'react-router-dom';
import SearchBar from '../components/common/SearchBar';

export default function Home() {
  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">
            🚄 RailPulse Live Tracking Platform
          </div>
          <h2>
            Know Your Journey. <span className="highlight">Before It Moves.</span>
          </h2>
          <p>
            Real-time train status, live operational overview dashboard, and AI-powered what-if delay simulators.
          </p>
        </div>
      </section>

      {/* Search Section */}
      <div className="container">
        <div className="search-section">
          <div className="search-section-title">
            🔍 Search Trains
          </div>
          <SearchBar />
        </div>
      </div>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-title">
            <h3>Our Services</h3>
            <p>Explore the features offered by RailPulse</p>
          </div>
          <div className="features-grid">
            <div className="feature-card animate-in">
              <div className="feature-icon">🔍</div>
              <h4>Train Search</h4>
              <p>Search trains between any two stations across India with real-time availability.</p>
            </div>
            <div className="feature-card animate-in">
              <div className="feature-icon">📋</div>
              <h4>PNR Status</h4>
              <p>Check your PNR status and get instant updates on your booking confirmation.</p>
            </div>
            <div className="feature-card animate-in">
              <div className="feature-icon">📡</div>
              <h4>Live Train Status</h4>
              <p>Track your train in real-time and get live running status with delay information.</p>
            </div>
            <div className="feature-card animate-in">
              <div className="feature-icon">🗺️</div>
              <h4>Route Information</h4>
              <p>View complete train routes with arrival and departure times at each station.</p>
            </div>
            <div className="feature-card animate-in">
              <div className="feature-icon">💺</div>
              <h4>Seat Availability</h4>
              <p>Check seat availability across all classes — 1A, 2A, 3A, Sleeper, and General.</p>
            </div>
            <div className="feature-card animate-in">
              <div className="feature-icon">📊</div>
              <h4>Fare Enquiry</h4>
              <p>Compare fares across different trains and classes for your journey.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section style={{ padding: 'var(--space-2xl) 0' }}>
        <div className="container">
          <div style={{
            background: 'linear-gradient(135deg, var(--primary-dark), var(--primary))',
            borderRadius: 'var(--radius-xl)',
            padding: 'var(--space-xl)',
            color: 'var(--text-inverse)',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 'var(--space-lg)',
            textAlign: 'center'
          }}>
            <div>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800 }}>13,000+</div>
              <div style={{ fontSize: 'var(--font-size-sm)', opacity: 0.7 }}>Daily Trains</div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800 }}>7,000+</div>
              <div style={{ fontSize: 'var(--font-size-sm)', opacity: 0.7 }}>Stations</div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800 }}>67,000+</div>
              <div style={{ fontSize: 'var(--font-size-sm)', opacity: 0.7 }}>Route km</div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800 }}>23M+</div>
              <div style={{ fontSize: 'var(--font-size-sm)', opacity: 0.7 }}>Daily Passengers</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-grid">
            <div className="footer-about">
              <h4>🚂 RailPulse</h4>
              <p>
                RailPulse is an advanced, real-time railway operations tracking and simulation platform designed to optimize transit scheduling and delay prediction models.
              </p>
            </div>
            <div className="footer-col">
              <h5>Services</h5>
              <a href="#">Train Search</a>
              <a href="#">Operations Dashboard</a>
              <a href="#">What-If Simulator</a>
              <a href="#">Live Status</a>
            </div>
            <div className="footer-col">
              <h5>Information</h5>
              <a href="#">About Us</a>
              <a href="#">Contact</a>
              <a href="#">Help & FAQ</a>
              <a href="#">API Docs</a>
            </div>
            <div className="footer-col">
              <h5>Legal</h5>
              <a href="#">Terms of Service</a>
              <a href="#">Privacy Policy</a>
              <a href="#">Disclaimer</a>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 RailPulse. All rights reserved.</span>
            <span>Operations & Monitoring Terminal Portal</span>
          </div>
        </div>
      </footer>
    </>
  );
}

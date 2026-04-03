import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const earningsData = [
  { day: 'Mon', earnings: 580, hours: 9.5 },
  { day: 'Tue', earnings: 620, hours: 10 },
  { day: 'Wed', earnings: 500, hours: 8 },
  { day: 'Thu', earnings: 650, hours: 10.5 },
  { day: 'Fri', earnings: 0, hours: 0 },
  { day: 'Sat', earnings: 700, hours: 11 },
  { day: 'Sun', earnings: 560, hours: 9 },
];

const triggerActivity = [
  { time: '2 min ago', type: '🌧️ Heavy Rain', zone: 'Dwarka', status: 'Auto-Payout ₹360', color: '#4fc3f7' },
  { time: '18 min ago', type: '😷 AQI Alert', zone: 'Laxmi Nagar', status: 'Monitoring', color: '#ab47bc' },
  { time: '1 hr ago', type: '🌊 Waterlogging', zone: 'Rohini', status: 'Auto-Payout ₹480', color: '#29b6f6' },
  { time: '3 hrs ago', type: '🔥 Heat Wave', zone: 'Connaught Place', status: 'Advisory Sent', color: '#ff7043' },
];

export default function Dashboard() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Welcome back, Rajesh 👋</h1>
        <p>Your ZipInsure dashboard — {time.toLocaleString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
      </div>

      {/* Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon">🛡️</div>
          <div className="metric-value" style={{ color: 'var(--teal)' }}>Active</div>
          <div className="metric-label">Policy Status — Standard Guard</div>
          <div className="metric-change up">↑ Renewed 3 days ago</div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">💰</div>
          <div className="metric-value">₹47<span style={{ fontSize: 14, color: 'var(--text-dim)' }}>/week</span></div>
          <div className="metric-label">Current Premium</div>
          <div className="metric-change up">↓ ₹2 savings from consistency</div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">⚡</div>
          <div className="metric-value">₹2,400</div>
          <div className="metric-label">Total Payouts Received</div>
          <div className="metric-change up">↑ 3 claims this month</div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">⭐</div>
          <div className="metric-value">87<span style={{ fontSize: 14, color: 'var(--text-dim)' }}>/100</span></div>
          <div className="metric-label">Consistency Score</div>
          <div className="metric-change up">↑ 5 pts this week</div>
        </div>
      </div>

      <div className="grid-2">
        {/* Earnings Chart */}
        <div className="glass-card">
          <div className="card-header">
            <h3>📊 Weekly Earnings & Hours</h3>
            <span className="status-badge active">This Week</span>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={earningsData}>
                <defs>
                  <linearGradient id="earnGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00d4aa" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00d4aa" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: '#f1f5f9' }}
                />
                <Area type="monotone" dataKey="earnings" stroke="#00d4aa" fill="url(#earnGrad)" strokeWidth={2} dot={{ fill: '#00d4aa', r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Triggers */}
        <div className="glass-card">
          <div className="card-header">
            <h3>⚡ Live Trigger Activity</h3>
            <span className="status-dot red" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {triggerActivity.map((t, i) => (
              <div key={i} className="trigger-card" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="trigger-icon" style={{ background: `${t.color}15`, fontSize: 24 }}>
                  {t.type.split(' ')[0]}
                </div>
                <div className="trigger-info" style={{ flex: 1 }}>
                  <h4>{t.type}</h4>
                  <p>{t.zone} • {t.time}</p>
                </div>
                <span className="status-badge" style={{
                  background: t.status.includes('Payout') ? 'rgba(52,211,153,0.1)' : 'rgba(255,183,77,0.1)',
                  color: t.status.includes('Payout') ? 'var(--green)' : 'var(--amber)',
                  border: `1px solid ${t.status.includes('Payout') ? 'rgba(52,211,153,0.2)' : 'rgba(255,183,77,0.2)'}`,
                  fontSize: 11
                }}>
                  {t.status}
                </span>
              </div>
            ))}
          </div>
          <Link to="/claims" className="btn btn-secondary btn-block" style={{ marginTop: 16 }}>
            View All Claims →
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ marginTop: 24 }}>
        <h3 className="section-title">🚀 Quick Actions</h3>
        <div className="grid-4">
          <Link to="/emergency" className="glass-card glow" style={{ textAlign: 'center', textDecoration: 'none', color: 'inherit' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🆘</div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>Emergency SOS</div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 4 }}>Scan QR for instant help</div>
          </Link>
          <Link to="/routes" className="glass-card glow" style={{ textAlign: 'center', textDecoration: 'none', color: 'inherit' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🗺️</div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>Safe Routes</div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 4 }}>Find safest delivery path</div>
          </Link>
          <Link to="/disaster" className="glass-card glow" style={{ textAlign: 'center', textDecoration: 'none', color: 'inherit' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🌪️</div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>Disaster Intel</div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 4 }}>Live zone threat map</div>
          </Link>
          <Link to="/premium" className="glass-card glow" style={{ textAlign: 'center', textDecoration: 'none', color: 'inherit' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>💎</div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>My Premium</div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 4 }}>See pricing breakdown</div>
          </Link>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const BADGES = {
  'early-bird': { name: 'Early Bird', icon: '🌅', desc: 'Started before 7 AM for 5+ days' },
  'streak-7': { name: '7-Day Streak', icon: '🔥', desc: '7 consecutive working days' },
  'streak-14': { name: '14-Day Streak', icon: '💎', desc: '14 consecutive working days' },
  'zone-hero': { name: 'Zone Hero', icon: '🗺️', desc: 'Operated in assigned zone 95%+' },
  'safe-rider': { name: 'Safe Rider', icon: '🛡️', desc: 'Zero incidents in 30 days' },
  'top-earner': { name: 'Top Earner', icon: '💰', desc: 'Top 10% earnings in zone' },
  'rain-warrior': { name: 'Rain Warrior', icon: '🌧️', desc: 'Worked through 3+ rainy days' },
  'consistent-king': { name: 'Consistency King', icon: '👑', desc: 'Score above 90 for 4 weeks' },
};

const mockWorkLog = [
  { date: 'Mar 28', hoursWorked: 9.5, earnings: 580 },
  { date: 'Mar 29', hoursWorked: 10, earnings: 620 },
  { date: 'Mar 30', hoursWorked: 8, earnings: 500 },
  { date: 'Mar 31', hoursWorked: 10.5, earnings: 650 },
  { date: 'Apr 1', hoursWorked: 0, earnings: 0 },
  { date: 'Apr 2', hoursWorked: 11, earnings: 700 },
  { date: 'Apr 3', hoursWorked: 9, earnings: 560 },
];

const earnedBadges = ['early-bird', 'zone-hero', 'streak-7'];

export default function WorkerAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const score = 87;

  useEffect(() => {
    fetch('http://localhost:3001/api/analytics/WRK-001')
      .then(r => r.json()).then(setAnalytics).catch(() => {});
  }, []);

  const breakdown = analytics?.consistency?.breakdown || {
    attendance: { score: 26, max: 30, rate: 86 },
    hourConsistency: { score: 20, max: 25, avgHours: 8.3 },
    zoneCompliance: { score: 23, max: 25, rate: 92 },
    earningsStability: { score: 18, max: 20, avgEarnings: 516 },
  };

  const circumference = 2 * Math.PI * 65;
  const dashOffset = circumference - (score / 100) * circumference;

  return (
    <div>
      <div className="page-header">
        <h1>📈 Worker Analytics</h1>
        <p>Track your consistency, earn badges, reduce your premium — powered by behavioral analytics</p>
      </div>

      <div className="grid-2">
        {/* Consistency Score */}
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <h3 style={{ marginBottom: 20 }}>🎯 Consistency Score</h3>
          <div className="score-ring">
            <svg width="160" height="160" viewBox="0 0 160 160">
              <circle cx="80" cy="80" r="65" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
              <circle cx="80" cy="80" r="65" fill="none" stroke="url(#scoreGrad)" strokeWidth="10"
                strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 1.5s ease' }} />
              <defs>
                <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00d4aa" />
                  <stop offset="100%" stopColor="#22d3ee" />
                </linearGradient>
              </defs>
            </svg>
            <div className="score-value" style={{ color: 'var(--teal)' }}>{score}</div>
          </div>
          <div style={{ marginTop: 16, fontSize: 14, fontWeight: 600 }}>
            {score >= 90 ? '🏆 Excellent!' : score >= 80 ? '👍 Great consistency!' : '📈 Room to improve'}
          </div>
          <div style={{ marginTop: 8, padding: '6px 16px', background: 'rgba(52,211,153,0.1)', borderRadius: 20, display: 'inline-flex', fontSize: 12, color: 'var(--green)', fontWeight: 600 }}>
            You save 10% on premium!
          </div>

          {/* Breakdown */}
          <div style={{ marginTop: 24, textAlign: 'left' }}>
            {Object.entries(breakdown).map(([key, val]) => (
              <div key={key} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{key.replace(/([A-Z])/g, ' $1')}</span>
                  <span style={{ fontWeight: 700 }}>{val.score}/{val.max}</span>
                </div>
                <div className="progress-bar">
                  <div className="fill teal" style={{ width: `${(val.score / val.max) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Earnings Chart */}
        <div>
          <div className="glass-card" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 16 }}>💰 Weekly Earnings</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mockWorkLog}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="earnings" fill="#00d4aa" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 16 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 900 }}>₹{mockWorkLog.reduce((s, d) => s + d.earnings, 0).toLocaleString()}</div>
                <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>Total This Week</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 900 }}>{mockWorkLog.reduce((s, d) => s + d.hoursWorked, 0)}h</div>
                <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>Total Hours</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 900 }}>₹{Math.round(mockWorkLog.reduce((s, d) => s + d.earnings, 0) / 7)}</div>
                <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>Daily Average</div>
              </div>
            </div>
          </div>

          {/* Hours Chart */}
          <div className="glass-card">
            <h3 style={{ marginBottom: 16 }}>⏱️ Hours Worked</h3>
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockWorkLog}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
                  <Line type="monotone" dataKey="hoursWorked" stroke="#60a5fa" strokeWidth={2} dot={{ fill: '#60a5fa', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Badges */}
      <div style={{ marginTop: 24 }}>
        <h3 className="section-title">🏅 Achievement Badges</h3>
        <div className="grid-4">
          {Object.entries(BADGES).map(([id, badge]) => {
            const earned = earnedBadges.includes(id);
            return (
              <div key={id} className="glass-card" style={{
                textAlign: 'center', padding: 16,
                opacity: earned ? 1 : 0.4,
                border: earned ? '1px solid rgba(0,212,170,0.3)' : undefined,
                background: earned ? 'rgba(0,212,170,0.03)' : undefined,
              }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>{badge.icon}</div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{badge.name}</div>
                <div style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 4 }}>{badge.desc}</div>
                {earned && <div style={{ fontSize: 9, color: 'var(--teal)', fontWeight: 700, marginTop: 8 }}>✓ EARNED</div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Tips */}
      <div className="glass-card" style={{ marginTop: 24, borderColor: 'rgba(0,212,170,0.15)' }}>
        <h4 style={{ color: 'var(--teal)', marginBottom: 8 }}>💡 Tips to Improve Your Score</h4>
        <ul style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 2.2, listStyle: 'none', paddingLeft: 0 }}>
          <li>✓ Work at least 6 out of 7 days per week → <strong>+5 attendance points</strong></li>
          <li>✓ Maintain 8+ hours daily → <strong>+3 consistency points</strong></li>
          <li>✓ Stay in your insured zones → <strong>+5 zone compliance points</strong></li>
          <li>✓ Reach score 90+ → <strong>Unlock ₹7/week premium discount</strong></li>
        </ul>
      </div>
    </div>
  );
}

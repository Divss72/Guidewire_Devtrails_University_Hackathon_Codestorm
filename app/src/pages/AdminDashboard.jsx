import { useState, useEffect } from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const revenueData = [
  { week: 'W1 Mar', premiums: 9200, claims: 5800 },
  { week: 'W2 Mar', premiums: 10100, claims: 6200 },
  { week: 'W3 Mar', premiums: 11500, claims: 7900 },
  { week: 'W4 Mar', premiums: 12800, claims: 8100 },
  { week: 'W1 Apr', premiums: 14200, claims: 9400 },
];

const zoneData = [
  { zone: 'CP', workers: 210, lossRatio: 59.8, riskScore: 62, premiums: 8190, claims: 4900 },
  { zone: 'Noida', workers: 185, lossRatio: 58.2, riskScore: 55, premiums: 7215, claims: 4200 },
  { zone: 'Gurgaon', workers: 160, lossRatio: 49.7, riskScore: 45, premiums: 6240, claims: 3100 },
  { zone: 'Dwarka', workers: 140, lossRatio: 78.8, riskScore: 78, premiums: 5460, claims: 4300 },
  { zone: 'Laxmi N', workers: 175, lossRatio: 74.7, riskScore: 72, premiums: 6825, claims: 5100 },
  { zone: 'Rohini', workers: 130, lossRatio: 75.0, riskScore: 74, premiums: 5070, claims: 3800 },
  { zone: 'G.Noida', workers: 145, lossRatio: 61.9, riskScore: 58, premiums: 5655, claims: 3500 },
  { zone: 'F.bad', workers: 102, lossRatio: 80.4, riskScore: 80, premiums: 3978, claims: 3200 },
];

const tierDistribution = [
  { name: 'Basic', value: 420, color: '#60a5fa' },
  { name: 'Standard', value: 580, color: '#00d4aa' },
  { name: 'Premium', value: 247, color: '#a78bfa' },
];

const projections = [
  { month: 'Apr', workers: 1247 }, { month: 'May', workers: 1450 }, { month: 'Jun', workers: 1720 },
  { month: 'Jul', workers: 2100 }, { month: 'Aug', workers: 2580 }, { month: 'Sep', workers: 3100 },
];

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    fetch('http://localhost:3001/api/admin/overview')
      .then(r => r.json()).then(setOverview).catch(() => {});
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>🏢 Admin & Scalability Dashboard</h1>
        <p>Insurance company command center — portfolio health, zone analytics, and growth projections</p>
      </div>

      {/* KPIs */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon">👥</div>
          <div className="metric-value">1,247</div>
          <div className="metric-label">Workers Insured</div>
          <div className="metric-change up">↑ 8% weekly growth</div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">💰</div>
          <div className="metric-value" style={{ color: 'var(--teal)' }}>₹48.7K</div>
          <div className="metric-label">Weekly Premiums</div>
          <div className="metric-change up">↑ ₹4.2K vs last week</div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">📤</div>
          <div className="metric-value" style={{ color: 'var(--coral)' }}>₹32.1K</div>
          <div className="metric-label">Claims Paid</div>
          <div className="metric-change down">↑ 12% increase</div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">📊</div>
          <div className="metric-value" style={{ color: overview?.lossRatio > 0.7 ? 'var(--coral)' : 'var(--green)' }}>65.8%</div>
          <div className="metric-label">Loss Ratio</div>
          <div className="metric-change up">Target: &lt;70%</div>
        </div>
      </div>

      <div className="grid-2">
        {/* Revenue Chart */}
        <div className="glass-card">
          <div className="card-header">
            <h3>📊 Revenue vs Claims (Weekly)</h3>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="premGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00d4aa" stopOpacity={0.3} /><stop offset="95%" stopColor="#00d4aa" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="claimGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff5252" stopOpacity={0.3} /><stop offset="95%" stopColor="#ff5252" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="week" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="premiums" stroke="#00d4aa" fill="url(#premGrad)" strokeWidth={2} name="Premiums" />
                <Area type="monotone" dataKey="claims" stroke="#ff5252" fill="url(#claimGrad)" strokeWidth={2} name="Claims" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tier Distribution */}
        <div className="glass-card">
          <div className="card-header"><h3>🍩 Policy Tier Distribution</h3></div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={tierDistribution} cx="50%" cy="50%" innerRadius={65} outerRadius={95} paddingAngle={3} dataKey="value">
                  {tierDistribution.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 20 }}>
            {tierDistribution.map(t => (
              <div key={t.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: t.color }} />
                {t.name}: {t.value}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Zone Performance */}
      <div style={{ marginTop: 24 }}>
        <h3 className="section-title">📍 Zone Performance</h3>
        <div className="glass-card">
          <table className="data-table">
            <thead>
              <tr><th>Zone</th><th>Workers</th><th>Premiums</th><th>Claims</th><th>Loss Ratio</th><th>Risk Score</th><th>Status</th></tr>
            </thead>
            <tbody>
              {zoneData.map(z => (
                <tr key={z.zone}>
                  <td style={{ fontWeight: 700 }}>{z.zone}</td>
                  <td>{z.workers}</td>
                  <td>₹{z.premiums.toLocaleString()}</td>
                  <td>₹{z.claims.toLocaleString()}</td>
                  <td style={{ fontWeight: 700, color: z.lossRatio > 70 ? 'var(--coral)' : z.lossRatio > 60 ? 'var(--amber)' : 'var(--green)' }}>
                    {z.lossRatio}%
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar" style={{ width: 60 }}>
                        <div className="fill" style={{
                          width: `${z.riskScore}%`,
                          background: z.riskScore > 70 ? '#ff5252' : z.riskScore > 50 ? '#ffb74d' : '#34d399',
                        }} />
                      </div>
                      <span style={{ fontSize: 11 }}>{z.riskScore}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${z.lossRatio > 75 ? 'danger' : z.lossRatio > 65 ? 'warning' : 'active'}`}>
                      {z.lossRatio > 75 ? '🔴 High Risk' : z.lossRatio > 65 ? '🟡 Monitor' : '🟢 Healthy'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Growth Projections */}
      <div style={{ marginTop: 24 }}>
        <div className="grid-2">
          <div className="glass-card">
            <h3 style={{ marginBottom: 16 }}>📈 Growth Projections (6 months)</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={projections}>
                  <defs>
                    <linearGradient id="growGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.3} /><stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
                  <Area type="monotone" dataKey="workers" stroke="#a78bfa" fill="url(#growGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card">
            <h3 style={{ marginBottom: 16 }}>🏗️ Scalability Metrics</h3>
            {[
              { label: 'Premium Pool Health', value: 82, color: 'var(--green)', desc: 'Sufficient reserves for 3x claim surge' },
              { label: 'Claim Processing Speed', value: 96, color: 'var(--teal)', desc: '96% auto-approved within 5 seconds' },
              { label: 'Zone Coverage', value: 68, color: 'var(--amber)', desc: '8 of 12 NCR zones covered' },
              { label: 'Worker Retention', value: 91, color: 'var(--green)', desc: '91% weekly renewal rate' },
              { label: 'Fraud Detection Rate', value: 88, color: 'var(--blue)', desc: '88% anomalies caught by AI' },
            ].map((m, i) => (
              <div key={i} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{m.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 800, color: m.color }}>{m.value}%</span>
                </div>
                <div className="progress-bar">
                  <div className="fill" style={{ width: `${m.value}%`, background: m.color }} />
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 4 }}>{m.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Revenue Summary */}
      <div className="glass-card" style={{ marginTop: 24, borderColor: 'rgba(0,212,170,0.15)' }}>
        <h3 style={{ marginBottom: 12, color: 'var(--teal)' }}>💼 Business Health Summary</h3>
        <div className="grid-4">
          {[
            { label: 'Avg Premium/Worker', value: '₹39.1/wk', icon: '💰' },
            { label: 'Net Weekly Revenue', value: '₹16.6K', icon: '📊' },
            { label: 'Projected 6-mo Workers', value: '3,100', icon: '📈' },
            { label: 'Break-even Ratio', value: '70%', icon: '⚖️' },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: 'center', padding: 12 }}>
              <div style={{ fontSize: 24, marginBottom: 4 }}>{s.icon}</div>
              <div style={{ fontSize: 20, fontWeight: 900 }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

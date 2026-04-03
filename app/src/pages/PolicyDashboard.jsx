import { useState } from 'react';

const policies = [
  { id: 'basic', name: 'Basic Shield', icon: '🥉', price: 29, hours: 8, payout: 800,
    features: ['Rain coverage', 'Basic AQI alerts', 'Standard claim processing', 'Weekly reports'] },
  { id: 'standard', name: 'Standard Guard', icon: '🥈', price: 49, hours: 16, payout: 1600,
    features: ['All weather coverage', 'AQI + Flood alerts', 'Priority claims', 'Route optimization', 'SMS alerts'] },
  { id: 'premium', name: 'Premium Fortress', icon: '🥇', price: 79, hours: 30, payout: 3000,
    features: ['Complete disaster coverage', 'Priority everything', 'Instant payouts', 'Route optimization', 'Emergency QR', 'Dedicated support', '24/7 monitoring'] },
];

const coverageHistory = [
  { week: 'W1 Mar', status: 'active', premium: 47, claims: 0, payout: 0 },
  { week: 'W2 Mar', status: 'active', premium: 47, claims: 1, payout: 360 },
  { week: 'W3 Mar', status: 'active', premium: 49, claims: 1, payout: 480 },
  { week: 'W4 Mar', status: 'active', premium: 45, claims: 1, payout: 300 },
  { week: 'W1 Apr', status: 'active', premium: 47, claims: 0, payout: 0 },
];

export default function PolicyDashboard() {
  const [currentTier] = useState('standard');
  const [policyStatus, setPolicyStatus] = useState('active');

  return (
    <div>
      <div className="page-header">
        <h1>🛡️ Policy Management</h1>
        <p>Manage your weekly loss-of-income coverage — no vehicle repair, no health, just income protection</p>
      </div>

      {/* Current Policy */}
      <div className="glass-card" style={{ marginBottom: 24, borderColor: 'var(--teal)', borderWidth: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Current Policy</div>
            <h2 style={{ fontSize: 24, fontWeight: 900 }}>🥈 Standard Guard</h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              Worker ID: WRK-001 • Auto-renews weekly • Since March 15, 2026
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span className={`status-badge ${policyStatus}`}>
              <span className={`status-dot ${policyStatus === 'active' ? 'green' : 'amber'}`} />
              {policyStatus.toUpperCase()}
            </span>
            <button
              className={`btn ${policyStatus === 'active' ? 'btn-secondary' : 'btn-primary'} btn-sm`}
              onClick={() => setPolicyStatus(policyStatus === 'active' ? 'paused' : 'active')}
            >
              {policyStatus === 'active' ? '⏸ Pause' : '▶ Activate'}
            </button>
          </div>
        </div>
        <div className="grid-4" style={{ marginTop: 20 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--teal)' }}>₹47</div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>Weekly Premium</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 900 }}>16 hrs</div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>Max Coverage</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 900 }}>₹1,600</div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>Max Payout/Week</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--green)' }}>3</div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>Claims This Month</div>
          </div>
        </div>
      </div>

      {/* Plan Comparison */}
      <h3 className="section-title">📋 Available Plans</h3>
      <div className="policy-cards" style={{ marginBottom: 24 }}>
        {policies.map(p => (
          <div key={p.id} className={`policy-card ${p.id === 'standard' ? 'recommended' : ''}`}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>{p.icon}</div>
            <div className="policy-name">{p.name}</div>
            <div className="policy-price">₹{p.price}<span>/week</span></div>
            <div style={{ fontSize: 12, color: 'var(--text-dim)', margin: '4px 0 8px' }}>
              Up to {p.hours} hrs • Max ₹{p.payout}/week
            </div>
            <ul className="policy-features">
              {p.features.map(f => <li key={f}>{f}</li>)}
            </ul>
            {p.id === currentTier ? (
              <button className="btn btn-primary btn-block" disabled style={{ opacity: 0.6 }}>Current Plan</button>
            ) : (
              <button className="btn btn-secondary btn-block">
                {policies.indexOf(p) > policies.findIndex(x => x.id === currentTier) ? 'Upgrade' : 'Downgrade'}
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Coverage History */}
      <h3 className="section-title">📅 Coverage History</h3>
      <div className="glass-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Week</th><th>Status</th><th>Premium Paid</th><th>Claims</th><th>Payouts</th><th>Net</th>
            </tr>
          </thead>
          <tbody>
            {coverageHistory.map((w, i) => (
              <tr key={i}>
                <td style={{ fontWeight: 600 }}>{w.week}</td>
                <td><span className="status-badge active">● {w.status}</span></td>
                <td>₹{w.premium}</td>
                <td>{w.claims}</td>
                <td style={{ color: w.payout > 0 ? 'var(--green)' : 'var(--text-dim)' }}>
                  {w.payout > 0 ? `+₹${w.payout}` : '—'}
                </td>
                <td style={{ fontWeight: 700, color: w.payout - w.premium > 0 ? 'var(--green)' : 'var(--text-dim)' }}>
                  {w.payout - w.premium > 0 ? '+' : ''}₹{w.payout - w.premium}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Scope Disclaimer */}
      <div className="glass-card" style={{ marginTop: 24, borderColor: 'rgba(255,183,77,0.3)' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <span style={{ fontSize: 24 }}>⚠️</span>
          <div>
            <h4 style={{ fontSize: 14, color: 'var(--amber)', marginBottom: 4 }}>Coverage Scope — Loss of Income ONLY</h4>
            <p style={{ fontSize: 12, color: 'var(--text-dim)', lineHeight: 1.8 }}>
              ZipInsure exclusively covers lost working hours/wages due to environmental disruptions.
              This policy does NOT cover vehicle repairs, health insurance, accident medical bills, or any physical damage.
              Payouts are calculated based on your average hourly rate × lost hours.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';

const TRIGGER_TYPES = {
  HEAVY_RAIN: { name: 'Heavy Rainfall', icon: '🌧️', threshold: '>50mm/hr', color: '#4fc3f7' },
  EXTREME_HEAT: { name: 'Extreme Heat', icon: '🔥', threshold: '>45°C', color: '#ff7043' },
  SEVERE_AQI: { name: 'Severe AQI', icon: '😷', threshold: 'AQI > 300', color: '#ab47bc' },
  FLOOD: { name: 'Flood/Waterlogging', icon: '🌊', threshold: 'Zone flooded', color: '#29b6f6' },
  STORM: { name: 'Storm/Cyclone', icon: '🌪️', threshold: 'Wind >80km/h', color: '#78909c' },
};

const mockClaims = [
  { id: 'CLM-001', type: 'HEAVY_RAIN', zone: 'Connaught Place', lostHours: 6, payoutAmount: 360, status: 'paid', autoApproved: true, createdAt: '2026-03-20T14:30:00Z', paidAt: '2026-03-20T14:30:05Z' },
  { id: 'CLM-002', type: 'SEVERE_AQI', zone: 'Laxmi Nagar', lostHours: 8, payoutAmount: 480, status: 'paid', autoApproved: true, createdAt: '2026-03-25T08:00:00Z', paidAt: '2026-03-25T08:00:03Z' },
  { id: 'CLM-004', type: 'EXTREME_HEAT', zone: 'Connaught Place', lostHours: 5, payoutAmount: 300, status: 'paid', autoApproved: true, createdAt: '2026-03-28T12:00:00Z', paidAt: '2026-03-28T12:00:02Z' },
  { id: 'CLM-005', type: 'STORM', zone: 'Noida', lostHours: 12, payoutAmount: 900, status: 'under_review', autoApproved: false, createdAt: '2026-04-01T10:00:00Z', paidAt: null },
];

export default function ClaimsDashboard() {
  const [claims, setClaims] = useState(mockClaims);
  const [tab, setTab] = useState('all');
  const [triggerResults, setTriggerResults] = useState(null);
  const [scanning, setScanning] = useState(false);

  const runTriggerScan = async () => {
    setScanning(true);
    try {
      const res = await fetch('http://localhost:3001/api/triggers/run', { method: 'POST' });
      const data = await res.json();
      setTriggerResults(data);
      if (data.results?.length > 0) {
        const newClaims = data.results.map(r => ({
          id: r.claim.id, type: r.trigger.type, zone: r.trigger.data?.zone || 'zone-1',
          lostHours: r.claim.lostHours, payoutAmount: r.claim.payoutAmount,
          status: r.claim.status, autoApproved: r.claim.autoApproved,
          createdAt: r.claim.createdAt, paidAt: r.claim.paidAt,
        }));
        setClaims(prev => [...newClaims, ...prev]);
      }
    } catch {
      setTriggerResults({ triggered: 0, results: [] });
    }
    setTimeout(() => setScanning(false), 1000);
  };

  const filtered = tab === 'all' ? claims : claims.filter(c => c.status === tab);
  const totalPaid = claims.filter(c => c.status === 'paid').reduce((s, c) => s + c.payoutAmount, 0);

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1>⚡ Claims Center</h1>
            <p>Zero-touch automated claims — triggers detect disruptions, payouts happen instantly</p>
          </div>
          <button className="btn btn-primary" onClick={runTriggerScan} disabled={scanning}>
            {scanning ? '⏳ Scanning...' : '⚡ Run Trigger Scan'}
          </button>
        </div>
      </div>

      {/* Trigger Monitor */}
      <div className="glass-card" style={{ marginBottom: 24 }}>
        <h3 style={{ marginBottom: 16 }}>🔍 Automated Trigger Monitor — 5 Active Triggers</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
          {Object.entries(TRIGGER_TYPES).map(([key, t]) => (
            <div key={key} className="trigger-card" style={{ flexDirection: 'column', textAlign: 'center', padding: 16 }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>{t.icon}</div>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>{t.name}</div>
              <div style={{ fontSize: 10, color: 'var(--text-dim)' }}>{t.threshold}</div>
              <div className="status-dot green" style={{ margin: '8px auto 0' }} />
            </div>
          ))}
        </div>
        {triggerResults && (
          <div style={{ marginTop: 16, padding: 12, background: triggerResults.triggered > 0 ? 'rgba(255,82,82,0.05)' : 'rgba(52,211,153,0.05)', borderRadius: 8, border: `1px solid ${triggerResults.triggered > 0 ? 'rgba(255,82,82,0.15)' : 'rgba(52,211,153,0.15)'}` }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: triggerResults.triggered > 0 ? 'var(--coral)' : 'var(--green)' }}>
              {triggerResults.triggered > 0 ? `🚨 ${triggerResults.triggered} triggers activated! Claims processed.` : '✅ All zones clear. No triggers activated.'}
            </div>
          </div>
        )}
      </div>

      {/* Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon">📋</div>
          <div className="metric-value">{claims.length}</div>
          <div className="metric-label">Total Claims</div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">✅</div>
          <div className="metric-value" style={{ color: 'var(--green)' }}>{claims.filter(c => c.autoApproved).length}</div>
          <div className="metric-label">Auto-Approved</div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">💰</div>
          <div className="metric-value" style={{ color: 'var(--teal)' }}>₹{totalPaid.toLocaleString()}</div>
          <div className="metric-label">Total Payouts</div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">⏱️</div>
          <div className="metric-value">3s</div>
          <div className="metric-label">Avg Payout Time</div>
        </div>
      </div>

      {/* Tabs & Claims List */}
      <div className="tabs" style={{ marginBottom: 16 }}>
        {[['all', 'All Claims'], ['paid', 'Paid ✅'], ['under_review', 'Under Review 🔍']].map(([key, label]) => (
          <button key={key} className={`tab ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>

      <div className="glass-card">
        <table className="data-table">
          <thead>
            <tr><th>Claim ID</th><th>Trigger</th><th>Zone</th><th>Lost Hours</th><th>Payout</th><th>Status</th><th>Time</th></tr>
          </thead>
          <tbody>
            {filtered.map(c => {
              const t = TRIGGER_TYPES[c.type] || {};
              return (
                <tr key={c.id}>
                  <td style={{ fontWeight: 700 }}>{c.id}</td>
                  <td>{t.icon} {t.name || c.type}</td>
                  <td>{c.zone}</td>
                  <td>{c.lostHours} hrs</td>
                  <td style={{ fontWeight: 700, color: 'var(--teal)' }}>₹{c.payoutAmount}</td>
                  <td>
                    <span className={`status-badge ${c.status}`}>
                      {c.status === 'paid' ? '✅ Paid' : c.status === 'under_review' ? '🔍 Review' : c.status}
                    </span>
                  </td>
                  <td style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                    {new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    {c.autoApproved && <span style={{ marginLeft: 6, fontSize: 9, background: 'rgba(52,211,153,0.1)', color: 'var(--green)', padding: '2px 6px', borderRadius: 4 }}>AUTO</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* How Zero-Touch Works */}
      <div className="glass-card" style={{ marginTop: 24, borderColor: 'rgba(0,212,170,0.15)' }}>
        <h3 style={{ marginBottom: 12, color: 'var(--teal)' }}>🤖 How Zero-Touch Claims Work</h3>
        <div style={{ display: 'flex', gap: 20, fontSize: 12, color: 'var(--text-secondary)' }}>
          {['🔍 Trigger Detected', '📋 Policy Verified', '🧮 Payout Calculated', '✅ Auto-Approved', '💰 Instant UPI Payout', '🔔 Notification Sent'].map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>{s}</span>
              {i < 5 && <span style={{ color: 'var(--text-muted)' }}>→</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

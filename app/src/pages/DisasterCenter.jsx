import { useState, useEffect } from 'react';

const STATUS_COLORS = { SAFE: '#34d399', CAUTION: '#ffd54f', WARNING: '#ff9800', CRITICAL: '#ff5252' };
const STATUS_BG = { SAFE: 'rgba(52,211,153,0.08)', CAUTION: 'rgba(255,213,79,0.08)', WARNING: 'rgba(255,152,0,0.08)', CRITICAL: 'rgba(255,82,82,0.08)' };

export default function DisasterCenter() {
  const [intel, setIntel] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchIntel = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/disaster/intelligence');
      const data = await res.json();
      setIntel(data);
      if (data.length > 0) setSelected(data[0]);
    } catch {
      const mock = ['Connaught Place', 'Noida Sec 18', 'Gurgaon Cyber City', 'Dwarka', 'Laxmi Nagar', 'Rohini', 'Greater Noida', 'Faridabad'].map((name, i) => ({
        zone: { id: `zone-${i + 1}`, name },
        overallStatus: ['SAFE', 'CAUTION', 'WARNING', 'CRITICAL', 'WARNING', 'SAFE', 'CAUTION', 'CRITICAL'][i],
        threatLevel: [1, 3, 5, 8, 6, 2, 3, 7][i],
        activeThreats: i === 3 ? [{ type: 'FLOOD', severity: 'HIGH', detail: '45cm water' }, { type: 'RAIN', severity: 'HIGH', detail: '78mm rainfall' }] : i === 7 ? [{ type: 'AQI', severity: 'CRITICAL', detail: 'AQI 380' }] : [],
        predictions: [{ date: '2026-04-05', type: 'RAIN', probability: 65, detail: '40mm expected' }],
        advisories: [{ icon: '✅', msg: 'Conditions favorable', priority: 'LOW' }],
        lastUpdated: new Date().toISOString(),
      }));
      setIntel(mock);
      setSelected(mock[0]);
    }
    setLoading(false);
  };

  useEffect(() => { fetchIntel(); }, []);

  const criticalCount = intel.filter(z => z.overallStatus === 'CRITICAL').length;
  const warningCount = intel.filter(z => z.overallStatus === 'WARNING').length;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1>🌪️ Disaster Command Center</h1>
            <p>Real-time area-wise disaster intelligence — pollution, floods, storms, and weather challenges</p>
          </div>
          <button className="btn btn-primary" onClick={fetchIntel}>🔄 Refresh Intel</button>
        </div>
      </div>

      {/* Alert Banner */}
      {criticalCount > 0 && (
        <div style={{ padding: '12px 20px', background: 'rgba(255,82,82,0.08)', border: '1px solid rgba(255,82,82,0.2)', borderRadius: 'var(--radius)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12, animation: 'pulse 2s ease infinite' }}>
          <span style={{ fontSize: 20 }}>🚨</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--coral)' }}>{criticalCount} zone(s) at CRITICAL level — Auto-payouts activated for all insured workers</span>
        </div>
      )}

      <div className="metrics-grid">
        <div className="metric-card"><div className="metric-icon">🟢</div><div className="metric-value" style={{ color: '#34d399' }}>{intel.filter(z => z.overallStatus === 'SAFE').length}</div><div className="metric-label">Safe Zones</div></div>
        <div className="metric-card"><div className="metric-icon">🟡</div><div className="metric-value" style={{ color: '#ffd54f' }}>{intel.filter(z => z.overallStatus === 'CAUTION').length}</div><div className="metric-label">Caution Zones</div></div>
        <div className="metric-card"><div className="metric-icon">🟠</div><div className="metric-value" style={{ color: '#ff9800' }}>{warningCount}</div><div className="metric-label">Warning Zones</div></div>
        <div className="metric-card"><div className="metric-icon">🔴</div><div className="metric-value" style={{ color: '#ff5252' }}>{criticalCount}</div><div className="metric-label">Critical Zones</div></div>
      </div>

      <div className="grid-2">
        {/* Zone Grid */}
        <div>
          <h3 className="section-title">📍 Zone Threat Map</h3>
          <div className="zone-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
            {intel.map(z => (
              <div key={z.zone.id} className={`zone-cell ${z.overallStatus.toLowerCase()}`}
                onClick={() => setSelected(z)}
                style={{ cursor: 'pointer', background: selected?.zone.id === z.zone.id ? STATUS_BG[z.overallStatus] : undefined }}>
                <div className="zone-name">{z.zone.name}</div>
                <div className="zone-status" style={{ color: STATUS_COLORS[z.overallStatus] }}>{z.overallStatus}</div>
                <div style={{ marginTop: 8 }}>
                  <div className="progress-bar">
                    <div className="fill" style={{ width: `${z.threatLevel * 10}%`, background: STATUS_COLORS[z.overallStatus] }} />
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 4 }}>Threat: {z.threatLevel}/10</div>
                </div>
                {z.activeThreats.length > 0 && (
                  <div style={{ marginTop: 8, fontSize: 10 }}>
                    {z.activeThreats.slice(0, 2).map((t, i) => (
                      <div key={i} style={{ color: 'var(--coral)' }}>⚠️ {t.detail}</div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Detail Panel */}
        <div>
          {selected && (
            <>
              <h3 className="section-title">📋 Zone Detail — {selected.zone.name}</h3>
              <div className="glass-card" style={{ marginBottom: 16, borderColor: STATUS_COLORS[selected.overallStatus] + '40' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h4 style={{ fontSize: 18, fontWeight: 800 }}>{selected.zone.name}</h4>
                  <span className={`status-badge ${selected.overallStatus.toLowerCase()}`}>{selected.overallStatus}</span>
                </div>

                {/* Active Threats */}
                {selected.activeThreats.length > 0 ? (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-dim)', marginBottom: 8 }}>ACTIVE THREATS</div>
                    {selected.activeThreats.map((t, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', background: 'rgba(255,82,82,0.05)', borderRadius: 8, marginBottom: 6, border: '1px solid rgba(255,82,82,0.1)' }}>
                        <span style={{ fontSize: 18 }}>{t.type === 'FLOOD' ? '🌊' : t.type === 'RAIN' ? '🌧️' : t.type === 'HEAT' ? '🔥' : t.type === 'AQI' ? '😷' : '🌪️'}</span>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700 }}>{t.type}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{t.detail} • Severity: {t.severity}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: 16, textAlign: 'center', color: 'var(--green)', fontSize: 13 }}>✅ No active threats</div>
                )}

                {/* Predictions */}
                {selected.predictions.length > 0 && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-dim)', marginBottom: 8 }}>PREDICTIONS (Next 3 Days)</div>
                    {selected.predictions.map((p, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', fontSize: 12 }}>
                        <span>{p.type === 'RAIN' ? '🌧️' : '🔥'} {p.detail}</span>
                        <span style={{ fontWeight: 700, color: p.probability > 70 ? 'var(--coral)' : 'var(--amber)' }}>{p.probability}% likely</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Advisories */}
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-dim)', marginBottom: 8 }}>ADVISORIES</div>
                {selected.advisories.map((a, i) => (
                  <div key={i} style={{ fontSize: 12, color: 'var(--text-secondary)', padding: '4px 0' }}>{a.icon} {a.msg}</div>
                ))}

                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 12 }}>
                  Last updated: {new Date(selected.lastUpdated).toLocaleTimeString()}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

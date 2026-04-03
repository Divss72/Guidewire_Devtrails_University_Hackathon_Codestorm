import { useState, useEffect } from 'react';

const ZONES = ['zone-1', 'zone-2', 'zone-3', 'zone-4', 'zone-5'];
const ZONE_NAMES = { 'zone-1': 'Connaught Place', 'zone-2': 'Noida Sec 18', 'zone-3': 'Gurgaon Cyber City', 'zone-4': 'Dwarka', 'zone-5': 'Laxmi Nagar' };

export default function RouteOptimizer() {
  const [zone, setZone] = useState('zone-1');
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRoutes = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:3001/api/routes/${zone}`);
      const data = await res.json();
      setRoutes(data);
    } catch {
      setRoutes([
        { id: 'R1', name: 'Route A — Via Main Road', distance: 3.2, normalTime: 12, estimatedTime: 18, safetyScore: 72, grade: 'B', gradeColor: '#ffeb3b', hazards: ['Moderate rain', 'Heavy traffic'], isRecommended: false, earningsImpact: '-₹30/hr', delay: 6, segments: ['Start', 'Main Road', 'End'] },
        { id: 'R2', name: 'Route B — Via Bypass', distance: 4.1, normalTime: 15, estimatedTime: 16, safetyScore: 91, grade: 'A', gradeColor: '#00e676', hazards: [], isRecommended: true, earningsImpact: 'Normal', delay: 1, segments: ['Start', 'Bypass Rd', 'End'] },
        { id: 'R3', name: 'Route C — Via Inner Lane', distance: 2.8, normalTime: 10, estimatedTime: 22, safetyScore: 45, grade: 'C', gradeColor: '#ff9800', hazards: ['Waterlogging (30cm)', 'Low visibility', 'Road closure'], isRecommended: false, earningsImpact: '-₹80/hr', delay: 12, segments: ['Start', 'Lane', 'End'] },
      ]);
    }
    setLoading(false);
  };

  useEffect(() => { fetchRoutes(); }, [zone]);

  return (
    <div>
      <div className="page-header">
        <h1>🗺️ Smart Route Optimizer</h1>
        <p>AI-powered route scoring — avoid danger zones, find the safest and fastest delivery path</p>
      </div>

      <div className="form-group" style={{ maxWidth: 300 }}>
        <label>Select Zone</label>
        <select className="form-select" value={zone} onChange={e => setZone(e.target.value)}>
          {ZONES.map(z => <option key={z} value={z}>{ZONE_NAMES[z]}</option>)}
        </select>
      </div>

      {/* Zone Safety Map */}
      <div className="glass-card" style={{ marginBottom: 24 }}>
        <h3 style={{ marginBottom: 16 }}>🗺️ Zone Danger Map — {ZONE_NAMES[zone]}</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6, padding: 12 }}>
          {Array.from({ length: 24 }, (_, i) => {
            const danger = Math.random();
            const color = danger > 0.7 ? '#ff5252' : danger > 0.4 ? '#ffb74d' : danger > 0.2 ? '#ffd54f' : '#34d399';
            const opacity = 0.3 + danger * 0.5;
            return (
              <div key={i} style={{
                height: 40, borderRadius: 4, background: color, opacity,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 10, color: 'white', fontWeight: 700,
                cursor: 'pointer', transition: 'var(--transition)',
              }} title={danger > 0.7 ? 'Danger Zone' : danger > 0.4 ? 'Caution' : 'Safe'}>
                {danger > 0.7 ? '⚠️' : danger > 0.4 ? '⚡' : ''}
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 20, justifyContent: 'center', marginTop: 12 }}>
          {[['#34d399', 'Safe'], ['#ffd54f', 'Low Risk'], ['#ffb74d', 'Caution'], ['#ff5252', 'Danger']].map(([c, l]) => (
            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11 }}>
              <div style={{ width: 12, height: 12, borderRadius: 2, background: c }} />{l}
            </div>
          ))}
        </div>
      </div>

      {/* Routes */}
      <h3 className="section-title">📍 Available Routes</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {routes.map(route => (
          <div key={route.id} className={`route-card ${route.isRecommended ? 'recommended' : ''}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>{route.name}</h4>
                <div style={{ display: 'flex', gap: 24, fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12 }}>
                  <span>📏 {route.distance} km</span>
                  <span>⏱️ {route.estimatedTime} min {route.delay > 2 && <span style={{ color: 'var(--coral)' }}>(+{route.delay} delay)</span>}</span>
                  <span>💰 {route.earningsImpact}</span>
                </div>
                {route.hazards.length > 0 && (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {route.hazards.map((h, i) => (
                      <span key={i} style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, background: 'rgba(255,82,82,0.1)', color: 'var(--coral)', border: '1px solid rgba(255,82,82,0.2)' }}>
                        ⚠️ {h}
                      </span>
                    ))}
                  </div>
                )}
                {route.hazards.length === 0 && (
                  <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, background: 'rgba(52,211,153,0.1)', color: 'var(--green)', border: '1px solid rgba(52,211,153,0.2)' }}>
                    ✅ No hazards detected
                  </span>
                )}
              </div>
              <div style={{ textAlign: 'center', minWidth: 100 }}>
                <div style={{ fontSize: 40, fontWeight: 900, color: route.gradeColor, lineHeight: 1 }}>{route.grade}</div>
                <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 4 }}>Safety Grade</div>
                <div style={{ marginTop: 8 }}>
                  <div className="progress-bar" style={{ width: 80, margin: '0 auto' }}>
                    <div className="fill" style={{ width: `${route.safetyScore}%`, background: route.gradeColor }} />
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, marginTop: 4 }}>{route.safetyScore}/100</div>
                </div>
              </div>
            </div>
            {/* Route segments */}
            <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              {route.segments.map((seg, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, padding: '2px 8px', background: 'var(--bg-glass)', borderRadius: 4, border: '1px solid var(--border-glass)' }}>{seg}</span>
                  {i < route.segments.length - 1 && <span style={{ color: 'var(--text-muted)' }}>→</span>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

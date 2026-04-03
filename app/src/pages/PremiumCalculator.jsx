import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const ZONES = [
  { id: 'zone-1', name: 'Connaught Place' }, { id: 'zone-2', name: 'Noida Sector 18' },
  { id: 'zone-3', name: 'Gurgaon Cyber City' }, { id: 'zone-4', name: 'Dwarka' },
  { id: 'zone-5', name: 'Laxmi Nagar' }, { id: 'zone-6', name: 'Rohini' },
  { id: 'zone-7', name: 'Greater Noida' }, { id: 'zone-8', name: 'Faridabad' },
];

const COLORS = ['#00d4aa', '#60a5fa', '#a78bfa', '#ffb74d', '#ff5252'];

export default function PremiumCalculator() {
  const [tier, setTier] = useState('standard');
  const [selectedZones, setSelectedZones] = useState(['zone-1', 'zone-5']);
  const [premium, setPremium] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchPremium = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:3001/api/premium/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier, zones: selectedZones, workerId: 'WRK-001' }),
      });
      const data = await res.json();
      setPremium(data);
    } catch {
      // Fallback mock data
      const base = { basic: 29, standard: 49, premium: 79 }[tier];
      setPremium({
        baseRate: base, zoneRiskMultiplier: 1.12, seasonalFactor: 1.0,
        consistencyDiscount: 0.90, claimHistoryFactor: 1.0, weatherAdjustment: -3,
        calculatedPremium: Math.round(base * 1.12 * 0.90 - 3),
        savings: base - Math.round(base * 1.12 * 0.90 - 3),
        breakdown: {
          afterZoneRisk: Math.round(base * 1.12),
          afterSeasonal: Math.round(base * 1.12),
          afterConsistency: Math.round(base * 1.12 * 0.90),
          afterClaimHistory: Math.round(base * 1.12 * 0.90),
          afterWeather: Math.round(base * 1.12 * 0.90 - 3),
        }
      });
    }
    setLoading(false);
  };

  useEffect(() => { fetchPremium(); }, [tier, selectedZones]);

  const toggleZone = (id) => {
    setSelectedZones(prev => 
      prev.includes(id) ? prev.filter(z => z !== id) : [...prev, id]
    );
  };

  const breakdownData = premium ? [
    { name: 'Zone Risk', value: Math.abs(premium.zoneRiskMultiplier - 1) * 100, impact: premium.zoneRiskMultiplier > 1 ? '+' : '-' },
    { name: 'Season', value: Math.abs(premium.seasonalFactor - 1) * 100, impact: premium.seasonalFactor > 1 ? '+' : '-' },
    { name: 'Consistency', value: Math.abs(1 - premium.consistencyDiscount) * 100, impact: '-' },
    { name: 'Claim History', value: Math.abs(premium.claimHistoryFactor - 1) * 100, impact: premium.claimHistoryFactor > 1 ? '+' : '-' },
    { name: 'Weather', value: Math.abs(premium.weatherAdjustment), impact: premium.weatherAdjustment > 0 ? '+' : '-' },
  ] : [];

  const pieData = premium ? [
    { name: 'Base Rate', value: premium.baseRate },
    { name: 'Zone Adjust', value: Math.abs(Math.round(premium.baseRate * (premium.zoneRiskMultiplier - 1))) },
    { name: 'Consistency Saving', value: Math.abs(Math.round(premium.baseRate * (1 - premium.consistencyDiscount))) },
    { name: 'Weather', value: Math.abs(premium.weatherAdjustment) },
  ] : [];

  return (
    <div>
      <div className="page-header">
        <h1>💎 Dynamic Premium Calculator</h1>
        <p>AI-powered weekly pricing based on hyper-local risk factors — your premium adjusts to real conditions</p>
      </div>

      <div className="grid-2">
        {/* Controls */}
        <div>
          <div className="glass-card" style={{ marginBottom: 20 }}>
            <h3 style={{ marginBottom: 16 }}>⚙️ Configure</h3>
            <div className="form-group">
              <label>Policy Tier</label>
              <div className="tabs">
                {['basic', 'standard', 'premium'].map(t => (
                  <button key={t} className={`tab ${tier === t ? 'active' : ''}`} onClick={() => setTier(t)}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label>Operating Zones</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
                {ZONES.map(z => (
                  <label key={z.id} className="form-checkbox" style={{
                    padding: '8px 10px', borderRadius: 6, fontSize: 12,
                    background: selectedZones.includes(z.id) ? 'var(--teal-glow)' : 'var(--bg-glass)',
                    border: `1px solid ${selectedZones.includes(z.id) ? 'var(--teal)' : 'var(--border-glass)'}`,
                    cursor: 'pointer',
                  }}>
                    <input type="checkbox" checked={selectedZones.includes(z.id)} onChange={() => toggleZone(z.id)} />
                    {z.name}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Factor Breakdown */}
          {premium && (
            <div className="glass-card">
              <h3 style={{ marginBottom: 16 }}>📊 Factor Breakdown</h3>
              {[
                { label: 'Zone Risk Multiplier', value: `×${premium.zoneRiskMultiplier}`, desc: premium.zoneRiskMultiplier < 1 ? 'Safe zones — discount!' : 'Higher risk zones', color: premium.zoneRiskMultiplier <= 1 ? 'var(--green)' : 'var(--amber)' },
                { label: 'Seasonal Factor', value: `×${premium.seasonalFactor}`, desc: premium.seasonalFactor > 1.1 ? 'High-risk season (monsoon/summer)' : 'Normal season', color: premium.seasonalFactor <= 1 ? 'var(--green)' : 'var(--amber)' },
                { label: 'Consistency Discount', value: `×${premium.consistencyDiscount}`, desc: premium.consistencyDiscount < 0.95 ? '🎉 Great consistency — you save!' : 'Build consistency to save more', color: 'var(--green)' },
                { label: 'Claim History', value: `×${premium.claimHistoryFactor}`, desc: premium.claimHistoryFactor <= 1 ? 'Clean history — discount!' : 'Recent claims increase premium', color: premium.claimHistoryFactor <= 1 ? 'var(--green)' : 'var(--coral)' },
                { label: 'Weather Adjustment', value: `${premium.weatherAdjustment > 0 ? '+' : ''}₹${premium.weatherAdjustment}`, desc: premium.weatherAdjustment < 0 ? 'Favorable forecast this week' : 'Risky weather predicted', color: premium.weatherAdjustment <= 0 ? 'var(--green)' : 'var(--coral)' },
              ].map((f, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < 4 ? '1px solid var(--border-glass)' : 'none' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{f.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{f.desc}</div>
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: f.color }}>{f.value}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Result */}
        <div>
          {premium && (
            <>
              <div className="glass-card" style={{ textAlign: 'center', marginBottom: 20, borderColor: 'var(--teal)', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg, var(--teal), var(--cyan))' }} />
                <div style={{ fontSize: 11, color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>Your Weekly Premium</div>
                <div style={{ fontSize: 56, fontWeight: 900, color: 'var(--teal)', letterSpacing: -3, lineHeight: 1 }}>
                  ₹{premium.calculatedPremium}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 4 }}>per week</div>
                {premium.savings > 0 && (
                  <div style={{ marginTop: 12, padding: '6px 16px', background: 'rgba(52,211,153,0.1)', borderRadius: 20, display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'var(--green)', fontWeight: 600 }}>
                    🎉 You save ₹{premium.savings}/week vs base price!
                  </div>
                )}
                <div style={{ marginTop: 16, fontSize: 12, color: 'var(--text-dim)' }}>
                  Base: ₹{premium.baseRate} → Zone: ₹{premium.breakdown.afterZoneRisk} → Consistency: ₹{premium.breakdown.afterConsistency} → Final: ₹{premium.calculatedPremium}
                </div>
              </div>

              <div className="glass-card" style={{ marginBottom: 20 }}>
                <h3 style={{ marginBottom: 16 }}>🍩 Premium Composition</h3>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                        {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap', marginTop: 8 }}>
                  {pieData.map((d, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 2, background: COLORS[i % COLORS.length] }} />
                      {d.name}: ₹{d.value}
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card" style={{ background: 'rgba(0,212,170,0.03)', borderColor: 'rgba(0,212,170,0.15)' }}>
                <h4 style={{ color: 'var(--teal)', fontSize: 14, marginBottom: 8 }}>💡 How to Lower Your Premium</h4>
                <ul style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 2, listStyle: 'none' }}>
                  <li>✓ Maintain consistency score above 90 → <strong>15% discount</strong></li>
                  <li>✓ Operate in safer zones (Gurgaon, Greater Noida) → <strong>₹2-5 less</strong></li>
                  <li>✓ Keep claims low → <strong>5% no-claim bonus</strong></li>
                  <li>✓ During clear weather weeks → <strong>₹3-5 auto-discount</strong></li>
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

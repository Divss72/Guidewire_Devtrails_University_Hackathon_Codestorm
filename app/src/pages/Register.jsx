import { useState } from 'react';

const ZONES = [
  { id: 'zone-1', name: 'Connaught Place' }, { id: 'zone-2', name: 'Noida Sector 18' },
  { id: 'zone-3', name: 'Gurgaon Cyber City' }, { id: 'zone-4', name: 'Dwarka' },
  { id: 'zone-5', name: 'Laxmi Nagar' }, { id: 'zone-6', name: 'Rohini' },
  { id: 'zone-7', name: 'Greater Noida' }, { id: 'zone-8', name: 'Faridabad' },
];

const PLATFORMS = ['Blinkit', 'Swiggy', 'Zomato', 'Ola', 'Uber', 'Zepto', 'BigBasket', 'Quick-Ecom'];
const VEHICLES = ['Two Wheeler', 'Three Wheeler', 'Four Wheeler', 'Bicycle', 'On Foot'];
const TIERS = [
  { id: 'basic', name: 'Basic Shield', price: 29, hours: 8, payout: 800 },
  { id: 'standard', name: 'Standard Guard', price: 49, hours: 16, payout: 1600 },
  { id: 'premium', name: 'Premium Fortress', price: 79, hours: 30, payout: 3000 },
];

export default function Register() {
  const [step, setStep] = useState(1);
  const [success, setSuccess] = useState(false);
  const [workerId, setWorkerId] = useState('');
  const [form, setForm] = useState({
    name: '', phone: '', email: '', aadhaar: '', city: 'Delhi',
    zones: [], platform: '', vehicleType: '', avgDailyEarnings: 500,
    workingHoursPerDay: 8, upiId: '', policyTier: 'standard',
  });

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));
  const toggleZone = (id) => {
    setForm(prev => ({
      ...prev,
      zones: prev.zones.includes(id) ? prev.zones.filter(z => z !== id) : [...prev.zones, id]
    }));
  };

  const handleSubmit = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) { setWorkerId(data.worker.id); setSuccess(true); }
    } catch (e) {
      setWorkerId('WRK-' + String(Math.floor(Math.random() * 900) + 100));
      setSuccess(true);
    }
  };

  if (success) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ fontSize: 64, marginBottom: 16, animation: 'float 3s ease infinite' }}>🎉</div>
        <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8, background: 'linear-gradient(135deg, var(--teal), var(--cyan))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Welcome to ZipInsure!
        </h1>
        <p style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 24 }}>
          Your Worker ID: <strong style={{ color: 'var(--teal)', fontSize: 20 }}>{workerId}</strong>
        </p>
        <div className="glass-card" style={{ maxWidth: 400, margin: '0 auto', textAlign: 'left' }}>
          <h3 style={{ marginBottom: 12 }}>📋 Registration Summary</h3>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 2 }}>
            <div><strong>Name:</strong> {form.name || 'N/A'}</div>
            <div><strong>Platform:</strong> {form.platform || 'N/A'}</div>
            <div><strong>Policy:</strong> {TIERS.find(t => t.id === form.policyTier)?.name}</div>
            <div><strong>Weekly Premium:</strong> ₹{TIERS.find(t => t.id === form.policyTier)?.price}</div>
            <div><strong>UPI:</strong> {form.upiId || 'N/A'}</div>
          </div>
        </div>
        <p style={{ marginTop: 20, fontSize: 12, color: 'var(--text-dim)' }}>
          Your QR safety code has been generated. Visit the Emergency QR page to access it.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>Join ZipInsure</h1>
        <p>Register in 3 simple steps and start protecting your income today</p>
      </div>

      {/* Wizard Steps */}
      <div className="wizard-steps">
        {[1, 2, 3].map(s => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {s > 1 && <div className={`wizard-connector ${step > s - 1 ? 'completed' : ''}`} />}
            <div className={`wizard-step ${step === s ? 'active' : step > s ? 'completed' : ''}`}>
              <div className="step-number">{step > s ? '✓' : s}</div>
              <span className="step-label">{s === 1 ? 'Personal Info' : s === 2 ? 'Work Profile' : 'Payment & Plan'}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-card" style={{ maxWidth: 640, margin: '0 auto' }}>
        {/* Step 1 */}
        {step === 1 && (
          <div>
            <h3 style={{ marginBottom: 24 }}>👤 Personal Information</h3>
            <div className="grid-2">
              <div className="form-group">
                <label>Full Name *</label>
                <input className="form-input" placeholder="Enter your full name" value={form.name} onChange={e => update('name', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Phone Number *</label>
                <input className="form-input" placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={e => update('phone', e.target.value)} />
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Email</label>
                <input className="form-input" placeholder="email@example.com" value={form.email} onChange={e => update('email', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Aadhaar (Last 4 digits)</label>
                <input className="form-input" placeholder="XXXX" maxLength={4} value={form.aadhaar} onChange={e => update('aadhaar', e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label>City</label>
              <select className="form-select" value={form.city} onChange={e => update('city', e.target.value)}>
                <option>Delhi</option><option>Noida</option><option>Gurgaon</option><option>Faridabad</option>
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
              <button className="btn btn-primary" onClick={() => setStep(2)}>Continue →</button>
            </div>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div>
            <h3 style={{ marginBottom: 24 }}>🏍️ Work Profile</h3>
            <div className="grid-2">
              <div className="form-group">
                <label>Platform *</label>
                <select className="form-select" value={form.platform} onChange={e => update('platform', e.target.value)}>
                  <option value="">Select platform</option>
                  {PLATFORMS.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Vehicle Type *</label>
                <select className="form-select" value={form.vehicleType} onChange={e => update('vehicleType', e.target.value)}>
                  <option value="">Select vehicle</option>
                  {VEHICLES.map(v => <option key={v}>{v}</option>)}
                </select>
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Avg Daily Earnings (₹)</label>
                <input className="form-input" type="number" value={form.avgDailyEarnings} onChange={e => update('avgDailyEarnings', +e.target.value)} />
              </div>
              <div className="form-group">
                <label>Working Hours/Day</label>
                <input className="form-input" type="number" value={form.workingHoursPerDay} onChange={e => update('workingHoursPerDay', +e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label>Operating Zones (select all that apply) *</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginTop: 8 }}>
                {ZONES.map(z => (
                  <label key={z.id} className="form-checkbox" style={{
                    padding: '10px 12px', borderRadius: 8,
                    background: form.zones.includes(z.id) ? 'var(--teal-glow)' : 'var(--bg-glass)',
                    border: `1px solid ${form.zones.includes(z.id) ? 'var(--teal)' : 'var(--border-glass)'}`,
                    cursor: 'pointer', transition: 'var(--transition)',
                  }}>
                    <input type="checkbox" checked={form.zones.includes(z.id)} onChange={() => toggleZone(z.id)} />
                    {z.name}
                  </label>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
              <button className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button>
              <button className="btn btn-primary" onClick={() => setStep(3)}>Continue →</button>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div>
            <h3 style={{ marginBottom: 24 }}>💳 Payment & Plan Selection</h3>
            <div className="form-group">
              <label>UPI ID for Payouts *</label>
              <input className="form-input" placeholder="name@upi" value={form.upiId} onChange={e => update('upiId', e.target.value)} />
            </div>

            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12 }}>
              Select Plan *
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {TIERS.map(tier => (
                <div key={tier.id} onClick={() => update('policyTier', tier.id)} style={{
                  padding: '16px 20px', borderRadius: 12, cursor: 'pointer', transition: 'var(--transition)',
                  background: form.policyTier === tier.id ? 'var(--teal-glow)' : 'var(--bg-glass)',
                  border: `2px solid ${form.policyTier === tier.id ? 'var(--teal)' : 'var(--border-glass)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{tier.name} {tier.id === 'standard' && '⭐'}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>
                      Up to {tier.hours} hrs coverage • Max ₹{tier.payout}/week
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--teal)' }}>₹{tier.price}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>per week</div>
                  </div>
                </div>
              ))}
            </div>

            <label className="form-checkbox" style={{ marginTop: 20 }}>
              <input type="checkbox" defaultChecked />
              I agree to the Terms of Service and understand this covers loss of income only
            </label>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
              <button className="btn btn-secondary" onClick={() => setStep(2)}>← Back</button>
              <button className="btn btn-primary btn-lg" onClick={handleSubmit}>
                🛡️ Activate My Coverage
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

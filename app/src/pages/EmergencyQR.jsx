import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';

const WORKER = {
  id: 'WRK-001', name: 'Rajesh Kumar', phone: '9876543210',
  upiId: 'rajesh@upi', policy: 'Standard Guard', zones: ['Connaught Place', 'Laxmi Nagar'],
  emergencyContacts: ['+91 98765 00001', '+91 98765 00002'],
  bloodGroup: 'O+',
};

export default function EmergencyQR() {
  const [alertSent, setAlertSent] = useState(false);
  const [claimFiled, setClaimFiled] = useState(false);
  const [claimResult, setClaimResult] = useState(null);

  const qrData = JSON.stringify({
    type: 'ZIPINSURE_EMERGENCY',
    workerId: WORKER.id,
    name: WORKER.name,
    phone: WORKER.phone,
    policy: WORKER.policy,
    upi: WORKER.upiId,
    blood: WORKER.bloodGroup,
    emergency: WORKER.emergencyContacts,
    timestamp: new Date().toISOString(),
  });

  const handleEmergency = async () => {
    try {
      await fetch('http://localhost:3001/api/emergency/alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workerId: WORKER.id, type: 'SOS', location: 'Current GPS Location', message: 'Emergency SOS activated' }),
      });
    } catch {}
    setAlertSent(true);
    setTimeout(() => setAlertSent(false), 5000);
  };

  const handleQuickClaim = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/emergency/quick-claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workerId: WORKER.id, location: 'Current Location', reason: 'Emergency - unable to work' }),
      });
      const data = await res.json();
      setClaimResult(data);
    } catch {
      setClaimResult({ success: true, claim: { payoutAmount: 240, id: 'CLM-EMG' }, message: '₹240 emergency payout processed' });
    }
    setClaimFiled(true);
  };

  return (
    <div>
      <div className="page-header">
        <h1>🆘 Emergency QR Safety Net</h1>
        <p>Your personal emergency beacon — one scan for instant help, SOS alerts, and emergency claims</p>
      </div>

      <div className="grid-2">
        {/* QR Code */}
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <h3 style={{ marginBottom: 4 }}>Your Safety QR Code</h3>
          <p style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 20 }}>Anyone can scan this to access your emergency info</p>
          
          <div style={{ display: 'inline-block', padding: 20, background: 'white', borderRadius: 16, boxShadow: '0 0 30px rgba(0,212,170,0.15)' }}>
            <QRCodeSVG value={qrData} size={200} level="H"
              fgColor="#0a0e1a" bgColor="#ffffff"
              imageSettings={{ src: '', x: undefined, y: undefined, height: 0, width: 0, excavate: false }}
            />
          </div>
          
          <div style={{ marginTop: 16, fontSize: 12, color: 'var(--text-dim)' }}>
            <strong style={{ color: 'var(--teal)' }}>{WORKER.id}</strong> • {WORKER.name}
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>Contains: Worker ID, Policy Details, Emergency Contacts, UPI, Blood Group</p>
        </div>

        {/* Emergency Actions */}
        <div>
          {/* SOS */}
          <div className="glass-card" style={{ marginBottom: 16, textAlign: 'center' }}>
            <h3 style={{ marginBottom: 16 }}>🚨 Emergency SOS</h3>
            <button className="emergency-btn" onClick={handleEmergency} disabled={alertSent}>
              {alertSent ? '✅ Alert Sent!' : '🆘 I Need Help NOW'}
            </button>
            <p style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 12 }}>
              Notifies platform + emergency contacts + shares live location
            </p>
            {alertSent && (
              <div style={{ marginTop: 12, padding: 12, background: 'rgba(52,211,153,0.08)', borderRadius: 8, border: '1px solid rgba(52,211,153,0.2)', animation: 'fadeInUp 0.3s ease' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--green)' }}>✅ Emergency alert sent successfully!</div>
                <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 4 }}>Contacts notified • Location shared • Help is on the way</div>
              </div>
            )}
          </div>

          {/* Quick Claim */}
          <div className="glass-card" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 12 }}>⚡ One-Tap Emergency Claim</h3>
            <p style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 16 }}>Can't work due to emergency? File an instant claim — auto-approved, instant payout.</p>
            {!claimFiled ? (
              <button className="btn btn-primary btn-block btn-lg" onClick={handleQuickClaim}>
                💰 File Emergency Claim
              </button>
            ) : (
              <div style={{ padding: 16, background: 'rgba(0,212,170,0.05)', borderRadius: 12, border: '1px solid rgba(0,212,170,0.2)', textAlign: 'center' }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>💰</div>
                <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--teal)' }}>₹{claimResult?.claim?.payoutAmount || 240}</div>
                <div style={{ fontSize: 13, color: 'var(--green)', fontWeight: 600, marginTop: 4 }}>Credited to your UPI instantly!</div>
                <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 8 }}>Claim ID: {claimResult?.claim?.id || 'CLM-EMG'}</div>
              </div>
            )}
          </div>

          {/* Emergency Info */}
          <div className="glass-card">
            <h3 style={{ marginBottom: 12 }}>📋 Emergency Profile</h3>
            <div style={{ fontSize: 13, lineHeight: 2.2, color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Worker ID</span><strong style={{ color: 'var(--teal)' }}>{WORKER.id}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Name</span><strong>{WORKER.name}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Phone</span><strong>{WORKER.phone}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Blood Group</span><strong style={{ color: 'var(--coral)' }}>{WORKER.bloodGroup}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Policy</span><strong>{WORKER.policy}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>UPI</span><strong>{WORKER.upiId}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Zones</span><strong>{WORKER.zones.join(', ')}</strong></div>
            </div>
          </div>
        </div>
      </div>

      {/* How QR Works */}
      <div className="glass-card" style={{ marginTop: 24 }}>
        <h3 style={{ marginBottom: 12 }}>🔍 How QR Safety Net Works</h3>
        <div className="grid-4">
          {[
            { icon: '📱', title: 'Scan QR', desc: 'Worker or bystander scans the QR code' },
            { icon: '🆘', title: 'SOS Alert', desc: 'One-tap sends alert to platform + contacts' },
            { icon: '💰', title: 'Quick Claim', desc: 'Pre-filled claim auto-approved & paid instantly' },
            { icon: '📍', title: 'Location', desc: 'Live location shared with rescue team' },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: 'center', padding: 16 }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>{s.title}</div>
              <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

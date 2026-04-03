// Express Server — ZipInsure Backend
const express = require('express');
const cors = require('cors');
const store = require('./data/store');
const { ZONES, getWeatherData, getAQIData, getFloodData, getTrafficData, getAllZoneData, getWeatherForecast } = require('./services/mockAPIs');
const { calculatePremium, calculatePremiumPreview, ZONE_RISK_PROFILES } = require('./services/premiumEngine');
const { checkTriggers, processAutoClaim, checkAllWorkerTriggers, TRIGGERS } = require('./services/triggerEngine');
const { calculateRouteSafety } = require('./services/routeOptimizer');
const { getDisasterIntelligence, getZoneHistory } = require('./services/disasterIntel');
const { getWorkerAnalytics, calculateConsistencyScore, BADGES } = require('./services/workerScoring');

const app = express();
app.use(cors());
app.use(express.json());

// ============ AUTH / REGISTRATION ============
app.post('/api/register', (req, res) => {
  const { name, phone, email, aadhaar, city, zones, platform, vehicleType, avgDailyEarnings, workingHoursPerDay, upiId, policyTier } = req.body;
  
  const id = `WRK-${String(store.nextWorkerId++).padStart(3, '0')}`;
  const worker = {
    id, name, phone, email, aadhaar: aadhaar ? `XXXX-XXXX-${aadhaar.slice(-4)}` : '',
    city, zones: zones || ['zone-1'], platform, vehicleType,
    avgDailyEarnings: avgDailyEarnings || 500, workingHoursPerDay: workingHoursPerDay || 8,
    upiId, policyTier: policyTier || 'basic', policyStatus: 'active',
    consistencyScore: 70, registeredAt: new Date().toISOString(),
    totalClaims: 0, totalPayouts: 0,
    weeklyPremium: calculatePremiumPreview(policyTier || 'basic', zones || ['zone-1']),
    badges: [], workLog: [],
  };
  
  store.workers.push(worker);
  res.json({ success: true, worker, message: `Welcome to ZipInsure, ${name}! Your ID is ${id}` });
});

app.get('/api/workers', (req, res) => res.json(store.workers));
app.get('/api/workers/:id', (req, res) => {
  const worker = store.workers.find(w => w.id === req.params.id);
  if (!worker) return res.status(404).json({ error: 'Worker not found' });
  res.json(worker);
});

// ============ POLICIES ============
app.get('/api/policies', (req, res) => res.json(store.policies));
app.get('/api/policies/:tier', (req, res) => {
  const policy = store.policies[req.params.tier];
  if (!policy) return res.status(404).json({ error: 'Policy not found' });
  res.json(policy);
});

app.post('/api/workers/:id/policy', (req, res) => {
  const worker = store.workers.find(w => w.id === req.params.id);
  if (!worker) return res.status(404).json({ error: 'Worker not found' });
  
  const { tier, action } = req.body;
  if (action === 'upgrade' || action === 'change') {
    worker.policyTier = tier;
    worker.weeklyPremium = calculatePremiumPreview(tier, worker.zones);
  } else if (action === 'pause') {
    worker.policyStatus = 'paused';
  } else if (action === 'activate') {
    worker.policyStatus = 'active';
  }
  
  res.json({ success: true, worker });
});

// ============ PREMIUM CALCULATION ============
app.get('/api/premium/:workerId', (req, res) => {
  const worker = store.workers.find(w => w.id === req.params.workerId);
  if (!worker) return res.status(404).json({ error: 'Worker not found' });
  
  const premium = calculatePremium(worker.id, worker.policyTier, worker.zones);
  res.json(premium);
});

app.post('/api/premium/preview', (req, res) => {
  const { tier, zones, workerId } = req.body;
  const premium = workerId
    ? calculatePremium(workerId, tier || 'basic', zones || ['zone-1'])
    : { calculatedPremium: calculatePremiumPreview(tier || 'basic', zones || ['zone-1']), tier };
  res.json(premium);
});

app.get('/api/risk-profiles', (req, res) => res.json({ zones: ZONES, riskProfiles: ZONE_RISK_PROFILES }));

// ============ CLAIMS ============
app.get('/api/claims', (req, res) => {
  const { workerId } = req.query;
  const claims = workerId ? store.claims.filter(c => c.workerId === workerId) : store.claims;
  res.json(claims);
});

app.get('/api/triggers/check/:zoneId', (req, res) => {
  const result = checkTriggers(req.params.zoneId);
  res.json(result);
});

app.post('/api/triggers/run', (req, res) => {
  const results = checkAllWorkerTriggers();
  res.json({ triggered: results.length, results });
});

app.post('/api/claims/manual', (req, res) => {
  const { workerId, type, description } = req.body;
  const worker = store.workers.find(w => w.id === workerId);
  if (!worker) return res.status(404).json({ error: 'Worker not found' });
  
  const policy = store.policies[worker.policyTier];
  const hourlyRate = worker.avgDailyEarnings / worker.workingHoursPerDay;
  const claim = {
    id: `CLM-${String(store.nextClaimId++).padStart(3, '0')}`,
    workerId, type: type || 'MANUAL', triggerData: { description, zone: worker.zones[0] },
    lostHours: 4, payoutAmount: Math.round(hourlyRate * 4),
    status: 'under_review', autoApproved: false,
    createdAt: new Date().toISOString(), paidAt: null,
  };
  store.claims.push(claim);
  res.json({ success: true, claim });
});

app.get('/api/triggers/types', (req, res) => res.json(TRIGGERS));

// ============ ROUTES ============
app.get('/api/routes/:zoneId', (req, res) => {
  const routes = calculateRouteSafety(req.params.zoneId);
  res.json(routes);
});

// ============ DISASTER ============
app.get('/api/disaster/intelligence', (req, res) => {
  const intel = getDisasterIntelligence();
  res.json(intel);
});

app.get('/api/disaster/history/:zoneId', (req, res) => {
  const history = getZoneHistory(req.params.zoneId);
  res.json(history);
});

// ============ ENVIRONMENT DATA ============
app.get('/api/environment/zones', (req, res) => res.json(ZONES));
app.get('/api/environment/:zoneId', (req, res) => {
  const zoneId = req.params.zoneId;
  res.json({
    weather: getWeatherData(zoneId), aqi: getAQIData(zoneId),
    flood: getFloodData(zoneId), traffic: getTrafficData(zoneId),
  });
});
app.get('/api/environment/forecast/:zoneId', (req, res) => {
  res.json(getWeatherForecast(req.params.zoneId, 7));
});
app.get('/api/environment/all', (req, res) => res.json(getAllZoneData()));

// ============ EMERGENCY QR ============
app.post('/api/emergency/alert', (req, res) => {
  const { workerId, type, location, message } = req.body;
  const worker = store.workers.find(w => w.id === workerId);
  if (!worker) return res.status(404).json({ error: 'Worker not found' });
  
  const alert = {
    id: `EMG-${Date.now()}`, workerId, workerName: worker.name,
    type: type || 'SOS', location, message,
    timestamp: new Date().toISOString(), status: 'active',
    policyTier: worker.policyTier, upiId: worker.upiId,
  };
  store.emergencyAlerts.push(alert);
  res.json({ success: true, alert, message: 'Emergency alert sent. Help is on the way.' });
});

app.post('/api/emergency/quick-claim', (req, res) => {
  const { workerId, location, reason } = req.body;
  const worker = store.workers.find(w => w.id === workerId);
  if (!worker) return res.status(404).json({ error: 'Worker not found' });
  
  const policy = store.policies[worker.policyTier];
  const hourlyRate = worker.avgDailyEarnings / worker.workingHoursPerDay;
  const claim = {
    id: `CLM-${String(store.nextClaimId++).padStart(3, '0')}`,
    workerId, type: 'EMERGENCY', triggerData: { location, reason, zone: worker.zones[0] },
    lostHours: 4, payoutAmount: Math.min(Math.round(hourlyRate * 4), policy.maxWeeklyPayout),
    status: 'paid', autoApproved: true,
    createdAt: new Date().toISOString(), paidAt: new Date().toISOString(),
  };
  store.claims.push(claim);
  worker.totalClaims++;
  worker.totalPayouts += claim.payoutAmount;
  res.json({ success: true, claim, message: `₹${claim.payoutAmount} emergency payout processed instantly.` });
});

// ============ WORKER ANALYTICS ============
app.get('/api/analytics/:workerId', (req, res) => {
  const analytics = getWorkerAnalytics(req.params.workerId);
  if (!analytics) return res.status(404).json({ error: 'Worker not found' });
  res.json(analytics);
});

// ============ ADMIN ============
app.get('/api/admin/stats', (req, res) => res.json(store.adminStats));
app.get('/api/admin/overview', (req, res) => {
  res.json({
    ...store.adminStats,
    activeWorkers: store.workers.filter(w => w.policyStatus === 'active').length,
    totalWorkers: store.workers.length,
    pendingClaims: store.claims.filter(c => c.status === 'under_review').length,
    totalClaims: store.claims.length,
    emergencyAlerts: store.emergencyAlerts.length,
  });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`\n🛡️  ZipInsure API Server running on http://localhost:${PORT}`);
  console.log(`   ${store.workers.length} workers seeded | ${Object.keys(store.policies).length} policies | ${store.claims.length} claims\n`);
});

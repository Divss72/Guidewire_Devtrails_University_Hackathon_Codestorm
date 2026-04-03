// Automated Trigger Engine — 5 triggers for zero-touch claims
const { getWeatherData, getAQIData, getFloodData, getTrafficData, getNewsAlerts } = require('./mockAPIs');
const store = require('../data/store');

const TRIGGERS = {
  HEAVY_RAIN: { name: 'Heavy Rainfall', threshold: 'rainfall > 50mm/hr', icon: '🌧️', color: '#4fc3f7' },
  EXTREME_HEAT: { name: 'Extreme Heat', threshold: 'temperature > 45°C', icon: '🔥', color: '#ff7043' },
  SEVERE_AQI: { name: 'Severe AQI', threshold: 'AQI > 300', icon: '😷', color: '#ab47bc' },
  FLOOD: { name: 'Flood/Waterlogging', threshold: 'zone marked flooded', icon: '🌊', color: '#29b6f6' },
  STORM: { name: 'Storm/Cyclone', threshold: 'wind > 80km/h', icon: '🌪️', color: '#78909c' },
};

function checkTriggers(zoneId) {
  const weather = getWeatherData(zoneId);
  const aqi = getAQIData(zoneId);
  const flood = getFloodData(zoneId);
  const news = getNewsAlerts(zoneId);
  
  const activeTriggers = [];
  
  // Trigger 1: Heavy Rainfall
  if (weather.rainfall_mm > 50 || weather.alert === 'RED') {
    activeTriggers.push({
      type: 'HEAVY_RAIN', ...TRIGGERS.HEAVY_RAIN,
      data: { rainfall_mm: weather.rainfall_mm, condition: weather.condition, alert: weather.alert },
      severity: weather.rainfall_mm > 80 ? 'CRITICAL' : 'HIGH',
      estimatedLostHours: weather.rainfall_mm > 80 ? 8 : 5,
    });
  }
  
  // Trigger 2: Extreme Heat
  if (weather.temperature > 45 || weather.condition === 'Extreme Heat') {
    activeTriggers.push({
      type: 'EXTREME_HEAT', ...TRIGGERS.EXTREME_HEAT,
      data: { temperature: weather.temperature, feelsLike: weather.feelsLike, uvIndex: weather.uvIndex },
      severity: weather.temperature > 47 ? 'CRITICAL' : 'HIGH',
      estimatedLostHours: weather.temperature > 47 ? 6 : 4,
    });
  }
  
  // Trigger 3: Severe AQI
  if (aqi.aqi > 300) {
    activeTriggers.push({
      type: 'SEVERE_AQI', ...TRIGGERS.SEVERE_AQI,
      data: { aqi: aqi.aqi, category: aqi.category, pm25: aqi.pm25 },
      severity: aqi.aqi > 400 ? 'CRITICAL' : 'HIGH',
      estimatedLostHours: aqi.aqi > 400 ? 10 : 6,
    });
  }
  
  // Trigger 4: Flood/Waterlogging
  if (flood.isFlooded) {
    activeTriggers.push({
      type: 'FLOOD', ...TRIGGERS.FLOOD,
      data: { waterLevel_cm: flood.waterLevel_cm, severity: flood.severity, affectedRoads: flood.affectedRoads },
      severity: flood.severity === 'HIGH' ? 'CRITICAL' : 'HIGH',
      estimatedLostHours: flood.severity === 'HIGH' ? 10 : 6,
    });
  }
  
  // Trigger 5: Storm/Cyclone
  if (weather.windSpeed_kmph > 80 || (news.hasActiveAlert && news.alerts.some(a => a.type === 'CYCLONE' || a.type === 'STORM'))) {
    activeTriggers.push({
      type: 'STORM', ...TRIGGERS.STORM,
      data: { windSpeed: weather.windSpeed_kmph, newsAlert: news.hasActiveAlert ? news.alerts[0]?.title : null },
      severity: weather.windSpeed_kmph > 90 ? 'CRITICAL' : 'HIGH',
      estimatedLostHours: weather.windSpeed_kmph > 90 ? 12 : 8,
    });
  }
  
  return {
    zoneId,
    timestamp: new Date().toISOString(),
    activeTriggers,
    triggerCount: activeTriggers.length,
    overallSeverity: activeTriggers.some(t => t.severity === 'CRITICAL') ? 'CRITICAL' : activeTriggers.length > 0 ? 'HIGH' : 'SAFE',
    rawData: { weather, aqi, flood, news },
  };
}

function processAutoClaim(workerId, trigger) {
  const worker = store.workers.find(w => w.id === workerId);
  if (!worker) return null;
  
  const policy = store.policies[worker.policyTier];
  if (!policy || worker.policyStatus !== 'active') return null;
  
  const hourlyRate = worker.avgDailyEarnings / worker.workingHoursPerDay;
  const lostHours = Math.min(trigger.estimatedLostHours, policy.maxCoverageHours);
  const payoutAmount = Math.min(Math.round(hourlyRate * lostHours), policy.maxWeeklyPayout);
  
  const claim = {
    id: `CLM-${String(store.nextClaimId++).padStart(3, '0')}`,
    workerId,
    type: trigger.type,
    triggerData: { ...trigger.data, zone: trigger.zoneId || worker.zones[0] },
    lostHours,
    payoutAmount,
    status: payoutAmount < 1000 ? 'paid' : 'under_review',
    autoApproved: payoutAmount < 1000,
    createdAt: new Date().toISOString(),
    paidAt: payoutAmount < 1000 ? new Date().toISOString() : null,
  };
  
  store.claims.push(claim);
  
  if (claim.autoApproved) {
    worker.totalClaims++;
    worker.totalPayouts += payoutAmount;
  }
  
  return claim;
}

function checkAllWorkerTriggers() {
  const results = [];
  store.workers.forEach(worker => {
    if (worker.policyStatus !== 'active') return;
    worker.zones.forEach(zoneId => {
      const triggerResult = checkTriggers(zoneId);
      if (triggerResult.triggerCount > 0) {
        triggerResult.activeTriggers.forEach(trigger => {
          const claim = processAutoClaim(worker.id, { ...trigger, zoneId });
          if (claim) results.push({ worker: worker.name, workerId: worker.id, trigger, claim });
        });
      }
    });
  });
  return results;
}

module.exports = { TRIGGERS, checkTriggers, processAutoClaim, checkAllWorkerTriggers };

// Disaster Intelligence Service
const { getAllZoneData, getWeatherForecast, ZONES } = require('./mockAPIs');

function getDisasterIntelligence() {
  const allData = getAllZoneData();
  
  return allData.map(({ zone, weather, aqi, flood, traffic, news }) => {
    let threatLevel = 0;
    const activeThreats = [];
    const predictions = [];
    
    // Assess current threats
    if (weather.rainfall_mm > 50) { threatLevel += 3; activeThreats.push({ type: 'RAIN', severity: 'HIGH', detail: `${weather.rainfall_mm}mm rainfall` }); }
    if (weather.temperature > 45) { threatLevel += 2; activeThreats.push({ type: 'HEAT', severity: 'HIGH', detail: `${weather.temperature}°C` }); }
    if (aqi.aqi > 300) { threatLevel += 3; activeThreats.push({ type: 'AQI', severity: 'CRITICAL', detail: `AQI ${aqi.aqi}` }); }
    if (flood.isFlooded) { threatLevel += 4; activeThreats.push({ type: 'FLOOD', severity: flood.severity, detail: `${flood.waterLevel_cm}cm water` }); }
    if (weather.windSpeed_kmph > 80) { threatLevel += 3; activeThreats.push({ type: 'STORM', severity: 'HIGH', detail: `${weather.windSpeed_kmph}km/h winds` }); }
    if (news.hasActiveAlert) { threatLevel += 2; news.alerts.forEach(a => activeThreats.push({ type: a.type, severity: a.severity, detail: a.title })); }
    
    // Predict next 3 days
    const forecast = getWeatherForecast(zone.id, 3);
    forecast.forEach(day => {
      if (day.rainfall_mm > 40) predictions.push({ date: day.date, type: 'RAIN', probability: Math.min(95, 50 + day.rainfall_mm), detail: `${day.rainfall_mm}mm expected` });
      if (day.temperature > 44) predictions.push({ date: day.date, type: 'HEAT', probability: Math.min(90, 60 + (day.temperature - 44) * 10), detail: `${day.temperature}°C expected` });
    });
    
    let overallStatus;
    if (threatLevel >= 6) overallStatus = 'CRITICAL';
    else if (threatLevel >= 3) overallStatus = 'WARNING';
    else if (threatLevel >= 1) overallStatus = 'CAUTION';
    else overallStatus = 'SAFE';
    
    return {
      zone,
      overallStatus,
      threatLevel: Math.min(10, threatLevel),
      activeThreats,
      predictions,
      currentConditions: { weather, aqi, flood, traffic },
      advisories: generateAdvisories(overallStatus, activeThreats),
      lastUpdated: new Date().toISOString(),
    };
  });
}

function generateAdvisories(status, threats) {
  const advisories = [];
  if (status === 'CRITICAL') {
    advisories.push({ icon: '🚫', msg: 'AVOID this zone. All outdoor work suspended.', priority: 'URGENT' });
    advisories.push({ icon: '💰', msg: 'Auto-payouts activated for all insured workers.', priority: 'INFO' });
  } else if (status === 'WARNING') {
    advisories.push({ icon: '⚠️', msg: 'Exercise extreme caution. Reduced work hours recommended.', priority: 'HIGH' });
    advisories.push({ icon: '🗺️', msg: 'Use recommended safe routes only.', priority: 'HIGH' });
  } else if (status === 'CAUTION') {
    advisories.push({ icon: '📋', msg: 'Monitor conditions. Keep emergency QR accessible.', priority: 'MODERATE' });
  } else {
    advisories.push({ icon: '✅', msg: 'Conditions are favorable for outdoor work.', priority: 'LOW' });
  }
  return advisories;
}

function getZoneHistory(zoneId) {
  const events = [
    { date: '2026-03-15', type: 'FLOOD', severity: 'HIGH', duration_hrs: 8, workersAffected: 45, payoutsTriggered: 38 },
    { date: '2026-03-10', type: 'AQI', severity: 'CRITICAL', duration_hrs: 48, workersAffected: 120, payoutsTriggered: 95 },
    { date: '2026-02-28', type: 'STORM', severity: 'HIGH', duration_hrs: 6, workersAffected: 80, payoutsTriggered: 72 },
    { date: '2026-02-15', type: 'HEAT', severity: 'MODERATE', duration_hrs: 12, workersAffected: 30, payoutsTriggered: 20 },
    { date: '2026-01-20', type: 'RAIN', severity: 'HIGH', duration_hrs: 10, workersAffected: 55, payoutsTriggered: 48 },
  ];
  return events.filter(() => Math.random() > 0.3);
}

module.exports = { getDisasterIntelligence, getZoneHistory };

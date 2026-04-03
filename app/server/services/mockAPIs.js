// Mock External APIs — Simulating Weather, AQI, Flood, Traffic, News
// These can be replaced with real APIs (OpenWeatherMap, AQICN, etc.)

const ZONES = [
  { id: 'zone-1', name: 'Connaught Place', city: 'Delhi', lat: 28.6315, lng: 77.2167 },
  { id: 'zone-2', name: 'Noida Sector 18', city: 'Noida', lat: 28.5700, lng: 77.3200 },
  { id: 'zone-3', name: 'Gurgaon Cyber City', city: 'Gurgaon', lat: 28.4945, lng: 77.0886 },
  { id: 'zone-4', name: 'Dwarka', city: 'Delhi', lat: 28.5921, lng: 77.0460 },
  { id: 'zone-5', name: 'Laxmi Nagar', city: 'Delhi', lat: 28.6304, lng: 77.2773 },
  { id: 'zone-6', name: 'Rohini', city: 'Delhi', lat: 28.7320, lng: 77.1100 },
  { id: 'zone-7', name: 'Greater Noida', city: 'Noida', lat: 28.4744, lng: 77.5040 },
  { id: 'zone-8', name: 'Faridabad', city: 'Faridabad', lat: 28.4089, lng: 77.3178 },
];

function randomBetween(min, max) {
  return Math.round((Math.random() * (max - min) + min) * 10) / 10;
}

function getWeatherData(zoneId) {
  const zone = ZONES.find(z => z.id === zoneId) || ZONES[0];
  const conditions = ['Clear', 'Partly Cloudy', 'Cloudy', 'Light Rain', 'Heavy Rain', 'Thunderstorm', 'Extreme Heat', 'Haze'];
  const weights = [25, 20, 15, 15, 10, 5, 5, 5];
  
  let rand = Math.random() * 100;
  let cumulative = 0;
  let condition = conditions[0];
  for (let i = 0; i < weights.length; i++) {
    cumulative += weights[i];
    if (rand <= cumulative) { condition = conditions[i]; break; }
  }

  const isRainy = ['Heavy Rain', 'Thunderstorm'].includes(condition);
  const isHot = condition === 'Extreme Heat';

  return {
    zoneId: zone.id,
    zoneName: zone.name,
    temperature: isHot ? randomBetween(43, 48) : randomBetween(22, 38),
    humidity: isRainy ? randomBetween(80, 98) : randomBetween(30, 70),
    rainfall_mm: isRainy ? randomBetween(30, 120) : (condition === 'Light Rain' ? randomBetween(2, 20) : 0),
    windSpeed_kmph: isRainy ? randomBetween(40, 100) : randomBetween(5, 25),
    condition,
    visibility_km: isRainy ? randomBetween(0.5, 3) : randomBetween(5, 15),
    feelsLike: isHot ? randomBetween(46, 52) : randomBetween(20, 40),
    uvIndex: isHot ? randomBetween(9, 12) : randomBetween(2, 7),
    timestamp: new Date().toISOString(),
    alert: isRainy ? 'RED' : isHot ? 'ORANGE' : condition === 'Haze' ? 'YELLOW' : 'GREEN',
  };
}

function getAQIData(zoneId) {
  const zone = ZONES.find(z => z.id === zoneId) || ZONES[0];
  const baseAQI = {
    'zone-1': 180, 'zone-2': 150, 'zone-3': 120, 'zone-4': 200,
    'zone-5': 220, 'zone-6': 190, 'zone-7': 130, 'zone-8': 160
  };
  const base = baseAQI[zoneId] || 160;
  const aqi = Math.round(base + randomBetween(-80, 120));
  
  let category, color;
  if (aqi <= 50) { category = 'Good'; color = '#00e400'; }
  else if (aqi <= 100) { category = 'Moderate'; color = '#ffff00'; }
  else if (aqi <= 150) { category = 'Unhealthy for Sensitive'; color = '#ff7e00'; }
  else if (aqi <= 200) { category = 'Unhealthy'; color = '#ff0000'; }
  else if (aqi <= 300) { category = 'Very Unhealthy'; color = '#8f3f97'; }
  else { category = 'Hazardous'; color = '#7e0023'; }

  return {
    zoneId: zone.id, zoneName: zone.name, aqi: Math.max(20, aqi),
    category, color,
    pm25: randomBetween(20, 350), pm10: randomBetween(40, 500),
    no2: randomBetween(10, 80), so2: randomBetween(5, 40),
    co: randomBetween(0.5, 4), o3: randomBetween(20, 120),
    timestamp: new Date().toISOString(),
  };
}

function getFloodData(zoneId) {
  const zone = ZONES.find(z => z.id === zoneId) || ZONES[0];
  const floodProne = { 'zone-4': 0.4, 'zone-5': 0.35, 'zone-6': 0.3, 'zone-1': 0.15, 'zone-2': 0.2, 'zone-3': 0.1, 'zone-7': 0.25, 'zone-8': 0.3 };
  const probability = floodProne[zoneId] || 0.15;
  const isFlooded = Math.random() < probability;
  
  return {
    zoneId: zone.id, zoneName: zone.name,
    isFlooded,
    waterLevel_cm: isFlooded ? randomBetween(15, 90) : 0,
    severity: isFlooded ? (Math.random() > 0.5 ? 'HIGH' : 'MODERATE') : 'NONE',
    affectedRoads: isFlooded ? Math.floor(randomBetween(3, 15)) : 0,
    drainageStatus: isFlooded ? 'OVERWHELMED' : 'NORMAL',
    estimatedClearTime_hrs: isFlooded ? randomBetween(4, 24) : 0,
    historicalFloodCount: Math.floor(randomBetween(0, 12)),
    timestamp: new Date().toISOString(),
  };
}

function getTrafficData(zoneId) {
  const zone = ZONES.find(z => z.id === zoneId) || ZONES[0];
  const congestionBase = { 'zone-1': 75, 'zone-2': 60, 'zone-3': 70, 'zone-4': 50, 'zone-5': 65, 'zone-6': 55, 'zone-7': 40, 'zone-8': 58 };
  const congestion = Math.min(100, Math.max(10, (congestionBase[zoneId] || 50) + randomBetween(-20, 20)));
  
  return {
    zoneId: zone.id, zoneName: zone.name,
    congestionIndex: Math.round(congestion),
    avgSpeed_kmph: Math.round(60 - congestion * 0.5),
    accidentReports: Math.floor(randomBetween(0, 4)),
    roadClosures: Math.floor(randomBetween(0, 2)),
    estimatedDelay_min: Math.round(congestion * 0.3),
    timestamp: new Date().toISOString(),
  };
}

function getNewsAlerts(zoneId) {
  const alerts = [
    { type: 'CYCLONE', title: 'Cyclone Warning Issued for NCR Region', severity: 'CRITICAL', windSpeed: 95 },
    { type: 'FLOOD', title: 'IMD Issues Flood Alert for Low-Lying Areas', severity: 'HIGH', affectedZones: ['zone-4', 'zone-5', 'zone-6'] },
    { type: 'HEATWAVE', title: 'Heat Wave Declaration: Temperatures Expected to Exceed 45°C', severity: 'HIGH', duration_days: 3 },
    { type: 'SMOG', title: 'Emergency GRAP-4 Measures Activated Due to Severe AQI', severity: 'HIGH', aqiLevel: 400 },
    { type: 'STORM', title: 'Dust Storm Warning for Delhi NCR', severity: 'MODERATE', visibility_km: 0.5 },
  ];
  
  // 20% chance of an active alert
  if (Math.random() > 0.2) return { zoneId, alerts: [], hasActiveAlert: false };
  
  const alert = alerts[Math.floor(Math.random() * alerts.length)];
  return {
    zoneId,
    alerts: [{ ...alert, timestamp: new Date().toISOString(), source: 'IMD / NDMA' }],
    hasActiveAlert: true,
  };
}

function getAllZoneData() {
  return ZONES.map(zone => ({
    zone,
    weather: getWeatherData(zone.id),
    aqi: getAQIData(zone.id),
    flood: getFloodData(zone.id),
    traffic: getTrafficData(zone.id),
    news: getNewsAlerts(zone.id),
  }));
}

function getWeatherForecast(zoneId, days = 7) {
  const forecast = [];
  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const data = getWeatherData(zoneId);
    data.date = date.toISOString().split('T')[0];
    data.dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'short' });
    forecast.push(data);
  }
  return forecast;
}

module.exports = { ZONES, getWeatherData, getAQIData, getFloodData, getTrafficData, getNewsAlerts, getAllZoneData, getWeatherForecast };

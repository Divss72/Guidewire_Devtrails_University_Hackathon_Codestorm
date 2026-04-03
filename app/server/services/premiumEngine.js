// Dynamic Premium Calculation Engine — ML-inspired pricing
const { getWeatherForecast, getAQIData, getFloodData, getTrafficData } = require('./mockAPIs');
const store = require('../data/store');

// Historical risk data per zone (simulated ML model output)
const ZONE_RISK_PROFILES = {
  'zone-1': { floodHistory: 0.15, avgAQI: 180, heatDays: 25, accidentRate: 0.03 },
  'zone-2': { floodHistory: 0.20, avgAQI: 150, heatDays: 20, accidentRate: 0.02 },
  'zone-3': { floodHistory: 0.10, avgAQI: 120, heatDays: 18, accidentRate: 0.025 },
  'zone-4': { floodHistory: 0.40, avgAQI: 200, heatDays: 28, accidentRate: 0.04 },
  'zone-5': { floodHistory: 0.35, avgAQI: 220, heatDays: 30, accidentRate: 0.035 },
  'zone-6': { floodHistory: 0.30, avgAQI: 190, heatDays: 22, accidentRate: 0.03 },
  'zone-7': { floodHistory: 0.25, avgAQI: 130, heatDays: 15, accidentRate: 0.02 },
  'zone-8': { floodHistory: 0.30, avgAQI: 160, heatDays: 24, accidentRate: 0.035 },
};

function calculateZoneRiskMultiplier(zones) {
  if (!zones || zones.length === 0) return 1.0;
  
  let totalRisk = 0;
  zones.forEach(zoneId => {
    const profile = ZONE_RISK_PROFILES[zoneId] || ZONE_RISK_PROFILES['zone-1'];
    const floodRisk = profile.floodHistory * 2;
    const aqiRisk = profile.avgAQI > 200 ? 0.3 : profile.avgAQI > 150 ? 0.15 : 0;
    const heatRisk = profile.heatDays > 25 ? 0.2 : profile.heatDays > 20 ? 0.1 : 0;
    const accidentRisk = profile.accidentRate * 5;
    totalRisk += floodRisk + aqiRisk + heatRisk + accidentRisk;
  });
  
  const avgRisk = totalRisk / zones.length;
  return Math.max(0.8, Math.min(1.4, 0.9 + avgRisk));
}

function getSeasonalFactor() {
  const month = new Date().getMonth();
  // Monsoon (Jul-Sep) = high, Winter (Nov-Jan) = moderate (AQI), Summer (Apr-Jun) = high (heat)
  const factors = [1.1, 1.0, 0.95, 1.0, 1.15, 1.2, 1.3, 1.3, 1.25, 1.1, 1.15, 1.1];
  return factors[month];
}

function getConsistencyDiscount(workerId) {
  const worker = store.workers.find(w => w.id === workerId);
  if (!worker) return 1.0;
  
  const score = worker.consistencyScore || 50;
  // High consistency = lower premium (reward)
  if (score >= 90) return 0.85;
  if (score >= 80) return 0.90;
  if (score >= 70) return 0.95;
  return 1.0;
}

function getClaimHistoryFactor(workerId) {
  const workerClaims = store.claims.filter(c => c.workerId === workerId);
  const recentClaims = workerClaims.filter(c => {
    const claimDate = new Date(c.createdAt);
    const fourWeeksAgo = new Date();
    fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);
    return claimDate >= fourWeeksAgo;
  });
  
  if (recentClaims.length === 0) return 0.95; // No claims discount
  if (recentClaims.length <= 2) return 1.0;
  if (recentClaims.length <= 4) return 1.1;
  return 1.2; // Many claims surcharge
}

function getDynamicWeatherAdjustment(zones) {
  let adjustment = 0;
  zones.forEach(zoneId => {
    const forecast = getWeatherForecast(zoneId, 7);
    const riskyDays = forecast.filter(d => 
      d.rainfall_mm > 30 || d.temperature > 43 || d.condition === 'Thunderstorm'
    ).length;
    
    if (riskyDays === 0) adjustment -= 3; // Safe week discount
    else if (riskyDays <= 2) adjustment += 2;
    else if (riskyDays <= 4) adjustment += 5;
    else adjustment += 10;
  });
  
  return Math.round(adjustment / zones.length);
}

function calculatePremium(workerId, tier = 'standard', zones = []) {
  const policy = store.policies[tier];
  if (!policy) return null;
  
  const baseRate = policy.weeklyPremium;
  const zoneRiskMultiplier = calculateZoneRiskMultiplier(zones);
  const seasonalFactor = getSeasonalFactor();
  const consistencyDiscount = getConsistencyDiscount(workerId);
  const claimHistoryFactor = getClaimHistoryFactor(workerId);
  const weatherAdjustment = getDynamicWeatherAdjustment(zones);
  
  const calculatedPremium = Math.round(
    baseRate * zoneRiskMultiplier * seasonalFactor * consistencyDiscount * claimHistoryFactor + weatherAdjustment
  );
  
  const finalPremium = Math.max(Math.round(baseRate * 0.6), Math.min(Math.round(baseRate * 1.8), calculatedPremium));
  
  return {
    baseRate,
    zoneRiskMultiplier: Math.round(zoneRiskMultiplier * 100) / 100,
    seasonalFactor: Math.round(seasonalFactor * 100) / 100,
    consistencyDiscount: Math.round(consistencyDiscount * 100) / 100,
    claimHistoryFactor: Math.round(claimHistoryFactor * 100) / 100,
    weatherAdjustment,
    calculatedPremium: finalPremium,
    savings: baseRate - finalPremium,
    tier,
    breakdown: {
      afterZoneRisk: Math.round(baseRate * zoneRiskMultiplier),
      afterSeasonal: Math.round(baseRate * zoneRiskMultiplier * seasonalFactor),
      afterConsistency: Math.round(baseRate * zoneRiskMultiplier * seasonalFactor * consistencyDiscount),
      afterClaimHistory: Math.round(baseRate * zoneRiskMultiplier * seasonalFactor * consistencyDiscount * claimHistoryFactor),
      afterWeather: finalPremium,
    }
  };
}

function calculatePremiumPreview(tier, zones) {
  const policy = store.policies[tier];
  if (!policy) return null;
  
  const baseRate = policy.weeklyPremium;
  const zoneRiskMultiplier = calculateZoneRiskMultiplier(zones);
  const seasonalFactor = getSeasonalFactor();
  const weatherAdjustment = getDynamicWeatherAdjustment(zones);
  
  const preview = Math.round(baseRate * zoneRiskMultiplier * seasonalFactor + weatherAdjustment);
  return Math.max(Math.round(baseRate * 0.6), Math.min(Math.round(baseRate * 1.8), preview));
}

module.exports = { calculatePremium, calculatePremiumPreview, calculateZoneRiskMultiplier, getSeasonalFactor, ZONE_RISK_PROFILES };

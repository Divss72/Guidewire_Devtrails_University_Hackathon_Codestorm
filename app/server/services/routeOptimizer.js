// Route Safety Optimizer Service
const { getWeatherData, getFloodData, getTrafficData } = require('./mockAPIs');

const ROUTES = {
  'zone-1': [
    { id: 'R1A', name: 'Rajiv Chowk → Karol Bagh via Panchkuian', distance: 3.2, normalTime: 12, segments: ['Rajiv Chowk', 'Barakhamba', 'Panchkuian Rd', 'Karol Bagh'] },
    { id: 'R1B', name: 'Rajiv Chowk → Karol Bagh via Connaught Lane', distance: 3.8, normalTime: 15, segments: ['Rajiv Chowk', 'Connaught Ln', 'Gole Market', 'Karol Bagh'] },
    { id: 'R1C', name: 'Rajiv Chowk → Karol Bagh via Ring Road', distance: 5.1, normalTime: 18, segments: ['Rajiv Chowk', 'Mandi House', 'Ring Road', 'Karol Bagh'] },
  ],
  'zone-2': [
    { id: 'R2A', name: 'Sec 18 → Sec 62 via Expressway', distance: 8.5, normalTime: 20, segments: ['Sector 18', 'Sector 25', 'Expressway', 'Sector 62'] },
    { id: 'R2B', name: 'Sec 18 → Sec 62 via Internal Roads', distance: 7.2, normalTime: 25, segments: ['Sector 18', 'Sector 32', 'Sector 44', 'Sector 62'] },
  ],
  'zone-5': [
    { id: 'R5A', name: 'Laxmi Nagar → Preet Vihar via Vikas Marg', distance: 2.8, normalTime: 10, segments: ['Laxmi Nagar', 'Nirman Vihar', 'Vikas Marg', 'Preet Vihar'] },
    { id: 'R5B', name: 'Laxmi Nagar → Preet Vihar via IP Extension', distance: 3.5, normalTime: 14, segments: ['Laxmi Nagar', 'IP Extension', 'Preet Vihar'] },
  ],
};

function calculateRouteSafety(zoneId) {
  const weather = getWeatherData(zoneId);
  const flood = getFloodData(zoneId);
  const traffic = getTrafficData(zoneId);
  const routes = ROUTES[zoneId] || ROUTES['zone-1'];
  
  return routes.map((route, index) => {
    let safetyScore = 100;
    const hazards = [];
    let timeMultiplier = 1;
    
    // Weather impact
    if (weather.rainfall_mm > 50) { safetyScore -= 30; hazards.push('Heavy rainfall'); timeMultiplier += 0.5; }
    else if (weather.rainfall_mm > 20) { safetyScore -= 15; hazards.push('Moderate rain'); timeMultiplier += 0.2; }
    
    if (weather.temperature > 45) { safetyScore -= 20; hazards.push('Extreme heat'); }
    if (weather.visibility_km < 2) { safetyScore -= 25; hazards.push('Low visibility'); timeMultiplier += 0.3; }
    
    // Flood impact
    if (flood.isFlooded) { 
      safetyScore -= 40; hazards.push(`Waterlogging (${flood.waterLevel_cm}cm)`); 
      timeMultiplier += 0.8;
      if (index === 0) safetyScore -= 10; // Primary routes more affected
    }
    
    // Traffic impact
    if (traffic.congestionIndex > 70) { safetyScore -= 15; hazards.push('Heavy traffic'); timeMultiplier += 0.4; }
    if (traffic.accidentReports > 2) { safetyScore -= 10; hazards.push(`${traffic.accidentReports} accident reports`); }
    if (traffic.roadClosures > 0) { safetyScore -= 20; hazards.push(`${traffic.roadClosures} road closures`); timeMultiplier += 0.6; }
    
    // Longer routes are sometimes safer (bypass danger zones)
    if (index > 0 && flood.isFlooded) safetyScore += 10;
    
    safetyScore = Math.max(5, Math.min(100, safetyScore));
    
    return {
      ...route,
      safetyScore,
      grade: safetyScore >= 80 ? 'A' : safetyScore >= 60 ? 'B' : safetyScore >= 40 ? 'C' : 'D',
      gradeColor: safetyScore >= 80 ? '#00e676' : safetyScore >= 60 ? '#ffeb3b' : safetyScore >= 40 ? '#ff9800' : '#f44336',
      hazards,
      estimatedTime: Math.round(route.normalTime * timeMultiplier),
      delay: Math.round(route.normalTime * (timeMultiplier - 1)),
      isRecommended: false,
      earningsImpact: safetyScore < 50 ? '-₹80/hr' : safetyScore < 70 ? '-₹30/hr' : 'Normal',
    };
  }).map((route, _, arr) => {
    // Mark safest as recommended
    const maxSafety = Math.max(...arr.map(r => r.safetyScore));
    return { ...route, isRecommended: route.safetyScore === maxSafety };
  });
}

module.exports = { calculateRouteSafety, ROUTES };

// Worker Scoring & Consistency Service
const store = require('../data/store');

const BADGES = {
  'early-bird': { name: 'Early Bird', icon: '🌅', desc: 'Started work before 7 AM for 5+ days' },
  'streak-7': { name: '7-Day Streak', icon: '🔥', desc: '7 consecutive working days' },
  'streak-14': { name: '14-Day Streak', icon: '💎', desc: '14 consecutive working days' },
  'zone-hero': { name: 'Zone Hero', icon: '🗺️', desc: 'Operated in assigned zone 95%+ of the time' },
  'safe-rider': { name: 'Safe Rider', icon: '🛡️', desc: 'Zero incidents in 30 days' },
  'top-earner': { name: 'Top Earner', icon: '💰', desc: 'Top 10% earnings in zone' },
  'rain-warrior': { name: 'Rain Warrior', icon: '🌧️', desc: 'Worked through 3+ rainy days' },
  'consistent-king': { name: 'Consistency King', icon: '👑', desc: 'Consistency score above 90 for 4 weeks' },
};

function calculateConsistencyScore(workerId) {
  const worker = store.workers.find(w => w.id === workerId);
  if (!worker || !worker.workLog) return { score: 50, breakdown: {} };
  
  const log = worker.workLog;
  const totalDays = log.length;
  const activeDays = log.filter(d => d.hoursWorked > 0).length;
  const avgHours = log.reduce((sum, d) => sum + d.hoursWorked, 0) / totalDays;
  
  // Factor 1: Attendance (30 pts)
  const attendanceRate = activeDays / totalDays;
  const attendanceScore = Math.round(attendanceRate * 30);
  
  // Factor 2: Hour consistency (25 pts)
  const hourVariance = log.reduce((sum, d) => sum + Math.pow(d.hoursWorked - avgHours, 2), 0) / totalDays;
  const hourConsistency = Math.max(0, 25 - Math.round(hourVariance));
  
  // Factor 3: Zone compliance (25 pts)
  const zoneCompliant = log.filter(d => worker.zones.includes(d.zone)).length;
  const zoneScore = Math.round((zoneCompliant / totalDays) * 25);
  
  // Factor 4: Earnings stability (20 pts)
  const avgEarnings = log.reduce((sum, d) => sum + d.earnings, 0) / totalDays;
  const earningsVariance = log.filter(d => d.hoursWorked > 0).reduce((sum, d) => sum + Math.pow(d.earnings - avgEarnings, 2), 0) / activeDays;
  const earningsStability = Math.max(0, 20 - Math.round(earningsVariance / 1000));
  
  const totalScore = Math.min(100, attendanceScore + hourConsistency + zoneScore + earningsStability);
  
  return {
    score: totalScore,
    breakdown: {
      attendance: { score: attendanceScore, max: 30, rate: Math.round(attendanceRate * 100) },
      hourConsistency: { score: hourConsistency, max: 25, avgHours: Math.round(avgHours * 10) / 10 },
      zoneCompliance: { score: zoneScore, max: 25, rate: Math.round((zoneCompliant / totalDays) * 100) },
      earningsStability: { score: earningsStability, max: 20, avgEarnings: Math.round(avgEarnings) },
    },
    premiumImpact: totalScore >= 90 ? '-15%' : totalScore >= 80 ? '-10%' : totalScore >= 70 ? '-5%' : '0%',
    riskLevel: totalScore >= 80 ? 'LOW' : totalScore >= 60 ? 'MODERATE' : 'HIGH',
  };
}

function detectFraudSignals(workerId) {
  const worker = store.workers.find(w => w.id === workerId);
  if (!worker) return [];
  
  const signals = [];
  const claims = store.claims.filter(c => c.workerId === workerId);
  
  // Signal 1: Too many claims in short period
  const recentClaims = claims.filter(c => {
    const d = new Date(c.createdAt);
    const twoWeeksAgo = new Date(); twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
    return d >= twoWeeksAgo;
  });
  if (recentClaims.length > 4) {
    signals.push({ type: 'HIGH_CLAIM_FREQUENCY', severity: 'WARNING', msg: `${recentClaims.length} claims in last 2 weeks` });
  }
  
  // Signal 2: Zero work days but no claims
  const zeroDays = worker.workLog.filter(d => d.hoursWorked === 0).length;
  if (zeroDays > 3 && claims.length === 0) {
    signals.push({ type: 'INACTIVE_NO_CLAIMS', severity: 'INFO', msg: `${zeroDays} zero-work days without corresponding claims` });
  }
  
  // Signal 3: Working outside insured zones
  const outsideZone = worker.workLog.filter(d => !worker.zones.includes(d.zone)).length;
  if (outsideZone > 2) {
    signals.push({ type: 'ZONE_MISMATCH', severity: 'WARNING', msg: `Operated outside insured zone ${outsideZone} times` });
  }
  
  return signals;
}

function getWorkerAnalytics(workerId) {
  const worker = store.workers.find(w => w.id === workerId);
  if (!worker) return null;
  
  const consistency = calculateConsistencyScore(workerId);
  const fraudSignals = detectFraudSignals(workerId);
  const claims = store.claims.filter(c => c.workerId === workerId);
  
  return {
    workerId,
    name: worker.name,
    consistency,
    fraudSignals,
    badges: (worker.badges || []).map(b => ({ id: b, ...BADGES[b] })),
    allBadges: BADGES,
    claimHistory: claims,
    workLog: worker.workLog,
    totalEarnings: worker.workLog.reduce((s, d) => s + d.earnings, 0),
    totalHoursWorked: worker.workLog.reduce((s, d) => s + d.hoursWorked, 0),
    avgDailyEarnings: Math.round(worker.workLog.reduce((s, d) => s + d.earnings, 0) / worker.workLog.length),
  };
}

module.exports = { calculateConsistencyScore, detectFraudSignals, getWorkerAnalytics, BADGES };

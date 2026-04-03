// Frontend API client
const API_BASE = 'http://localhost:3001/api';

async function api(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  };
  
  try {
    const res = await fetch(url, config);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error(`API Error [${endpoint}]:`, err);
    return null;
  }
}

// Auth
export const registerWorker = (data) => api('/register', { method: 'POST', body: data });
export const getWorkers = () => api('/workers');
export const getWorker = (id) => api(`/workers/${id}`);

// Policies
export const getPolicies = () => api('/policies');
export const getPolicy = (tier) => api(`/policies/${tier}`);
export const updateWorkerPolicy = (workerId, body) => api(`/workers/${workerId}/policy`, { method: 'POST', body });

// Premium
export const getWorkerPremium = (workerId) => api(`/premium/${workerId}`);
export const previewPremium = (body) => api('/premium/preview', { method: 'POST', body });
export const getRiskProfiles = () => api('/risk-profiles');

// Claims  
export const getClaims = (workerId) => api(`/claims${workerId ? `?workerId=${workerId}` : ''}`);
export const checkTriggers = (zoneId) => api(`/triggers/check/${zoneId}`);
export const runTriggers = () => api('/triggers/run', { method: 'POST' });
export const fileClaim = (body) => api('/claims/manual', { method: 'POST', body });
export const getTriggerTypes = () => api('/triggers/types');

// Routes
export const getRoutes = (zoneId) => api(`/routes/${zoneId}`);

// Disaster
export const getDisasterIntel = () => api('/disaster/intelligence');
export const getDisasterHistory = (zoneId) => api(`/disaster/history/${zoneId}`);

// Environment
export const getZones = () => api('/environment/zones');
export const getZoneEnvironment = (zoneId) => api(`/environment/${zoneId}`);
export const getZoneForecast = (zoneId) => api(`/environment/forecast/${zoneId}`);
export const getAllEnvironment = () => api('/environment/all');

// Emergency
export const sendEmergencyAlert = (body) => api('/emergency/alert', { method: 'POST', body });
export const quickEmergencyClaim = (body) => api('/emergency/quick-claim', { method: 'POST', body });

// Analytics
export const getWorkerAnalytics = (workerId) => api(`/analytics/${workerId}`);

// Admin
export const getAdminStats = () => api('/admin/stats');
export const getAdminOverview = () => api('/admin/overview');

export default api;

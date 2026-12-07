import api from './client.js';

export const overview = (params) => api.get('/analytics/overview', { params });
export const timeseries = (params) => api.get('/analytics/timeseries', { params });
export const addMetric = (body) => api.post('/metrics', body);
export const listMetrics = (campaignId) => api.get('/metrics', { params: campaignId ? { campaignId } : {} });

import api from './client.js';

export const content = (body) => api.post('/ai/content', body);
export const campaigns = (body) => api.post('/ai/campaigns', body);
export const segments = (body = {}) => api.post('/ai/segments', body);
export const offers = (body) => api.post('/ai/offers', body);
export const improvements = (campaignId) => api.post('/ai/improvements', { campaignId });
export const voiceBrief = (body) => api.post('/ai/voice-brief', body);
export const digest = () => api.post('/ai/weekly-digest', {});
export const coach = (question) => api.post('/ai/coach', { question });

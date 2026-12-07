import api from './client.js';

export const list = () => api.get('/campaigns');
export const get = (id) => api.get(`/campaigns/${id}`);
export const create = (body) => api.post('/campaigns', body);
export const update = (id, body) => api.put(`/campaigns/${id}`, body);
export const remove = (id) => api.delete(`/campaigns/${id}`);

import api from './client.js';

export const score = () => api.get('/growth/score');
export const oneMove = (swap = false) => api.post('/ai/one-move', { swap });
export const completeMove = (id) => api.patch(`/growth/move/${id}`);
export const pulse = (days = 45) => api.get('/pulse', { params: { days } });
export const businessCase = () => api.get('/business-case');

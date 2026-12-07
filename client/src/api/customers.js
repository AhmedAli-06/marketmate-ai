import api from './client.js';

export const list = () => api.get('/customers');
export const segments = () => api.get('/customers/segments');
export const importCustomers = (body) => api.post('/customers/import', body);

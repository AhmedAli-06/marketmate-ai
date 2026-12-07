import api from './client.js';

export const getBusiness = () => api.get('/business');
export const saveBusiness = (body) => api.put('/business', body);
export const listProducts = () => api.get('/products');
export const createProduct = (body) => api.post('/products', body);
export const updateProduct = (id, body) => api.put(`/products/${id}`, body);
export const deleteProduct = (id) => api.delete(`/products/${id}`);

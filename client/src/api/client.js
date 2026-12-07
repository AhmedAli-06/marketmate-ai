import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mm-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response.data.data,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.error ||
      (error.code === 'ERR_NETWORK'
        ? 'Cannot reach the server. Is it running?'
        : 'Something went wrong. Please try again.');
    const isAuthCall = error.config?.url?.includes('/auth/');
    if (status === 401 && !isAuthCall) {
      localStorage.removeItem('mm-token');
      if (!window.location.pathname.startsWith('/login')) window.location.assign('/login');
    }
    return Promise.reject(new Error(message));
  }
);

export default api;

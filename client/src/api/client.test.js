import { beforeEach, describe, expect, it } from 'vitest';
import api from './client.js';

const respond = (data) => async (config) => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: {},
  config,
});

describe('api client', () => {
  beforeEach(() => {
    localStorage.clear();
    api.defaults.adapter = respond({ data: { hello: 'world' } });
  });

  it('unwraps the { data } envelope', async () => {
    await expect(api.get('/business')).resolves.toEqual({ hello: 'world' });
  });

  it('attaches the bearer token from storage', async () => {
    localStorage.setItem('mm-token', 'abc123');
    let seen;
    api.defaults.adapter = async (config) => {
      seen = config;
      return { data: { data: null }, status: 200, statusText: 'OK', headers: {}, config };
    };
    await api.get('/auth/me');
    expect(seen.headers.Authorization).toBe('Bearer abc123');
  });

  it('sends no Authorization header when signed out', async () => {
    let seen;
    api.defaults.adapter = async (config) => {
      seen = config;
      return { data: { data: null }, status: 200, statusText: 'OK', headers: {}, config };
    };
    await api.get('/health');
    expect(seen.headers.Authorization).toBeUndefined();
  });

  it('turns an API error into a friendly Error', async () => {
    api.defaults.adapter = async () => {
      const error = new Error('Request failed with status code 400');
      error.response = { status: 400, data: { ok: false, error: 'Product name is required.' } };
      error.config = { url: '/products' };
      throw error;
    };
    await expect(api.post('/products', {})).rejects.toThrow('Product name is required.');
  });

  it('falls back to a generic message when the payload has none', async () => {
    api.defaults.adapter = async () => {
      const error = new Error('boom');
      error.response = { status: 500, data: {} };
      error.config = { url: '/products' };
      throw error;
    };
    await expect(api.get('/products')).rejects.toThrow(/Something went wrong/);
  });
});

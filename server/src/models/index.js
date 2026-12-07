import { makeRepo } from './base.js';

export const users = makeRepo('users');
export const businesses = makeRepo('businesses', ['platforms']);
export const products = makeRepo('products');
export const campaigns = makeRepo('campaigns', ['productIds', 'offer', 'channels', 'content']);
export const customers = makeRepo('customers');
export const metrics = makeRepo('metrics');
export const reports = makeRepo('reports', ['insights', 'actions']);
export const dailyMoves = makeRepo('daily_moves', ['move']);

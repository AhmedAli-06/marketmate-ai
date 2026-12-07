import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { config } from './env.js';

fs.mkdirSync(path.dirname(config.dbPath), { recursive: true });

export const db = new DatabaseSync(config.dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  -- WAL + NORMAL keeps durability across app crashes while cutting fsync cost.
  PRAGMA synchronous = NORMAL;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS businesses (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    description TEXT DEFAULT '',
    city TEXT DEFAULT '',
    tone TEXT DEFAULT 'friendly',
    targetAudience TEXT DEFAULT '',
    platforms TEXT DEFAULT '[]',
    logoUrl TEXT,
    brandColor TEXT DEFAULT '#FF5A1F',
    whatsappNumber TEXT,
    monthlyBudget REAL DEFAULT 0,
    language TEXT DEFAULT 'en',
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    businessId TEXT NOT NULL,
    name TEXT NOT NULL,
    category TEXT DEFAULT '',
    description TEXT DEFAULT '',
    price REAL NOT NULL,
    cost REAL,
    isFeatured INTEGER DEFAULT 0,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_products_business ON products(businessId);

  CREATE TABLE IF NOT EXISTS campaigns (
    id TEXT PRIMARY KEY,
    businessId TEXT NOT NULL,
    title TEXT NOT NULL,
    goal TEXT NOT NULL,
    productIds TEXT DEFAULT '[]',
    segment TEXT DEFAULT '',
    offer TEXT,
    channels TEXT DEFAULT '[]',
    startDate TEXT,
    endDate TEXT,
    budget REAL DEFAULT 0,
    status TEXT DEFAULT 'draft',
    content TEXT DEFAULT '[]',
    aiRationale TEXT,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_campaigns_business ON campaigns(businessId);
  CREATE INDEX IF NOT EXISTS idx_campaigns_business_status ON campaigns(businessId, status);

  CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY,
    businessId TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    totalSpent REAL DEFAULT 0,
    orderCount INTEGER DEFAULT 0,
    lastOrderAt TEXT,
    source TEXT DEFAULT 'walk-in',
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_customers_business ON customers(businessId);
  -- Segmentation sorts by spend, so let SQLite walk an index instead of the table.
  CREATE INDEX IF NOT EXISTS idx_customers_business_spend ON customers(businessId, totalSpent DESC);

  CREATE TABLE IF NOT EXISTS metrics (
    id TEXT PRIMARY KEY,
    businessId TEXT NOT NULL,
    campaignId TEXT NOT NULL,
    date TEXT NOT NULL,
    impressions INTEGER DEFAULT 0,
    reach INTEGER DEFAULT 0,
    clicks INTEGER DEFAULT 0,
    conversions INTEGER DEFAULT 0,
    revenue REAL DEFAULT 0,
    spend REAL DEFAULT 0,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_metrics_business ON metrics(businessId);
  CREATE INDEX IF NOT EXISTS idx_metrics_campaign ON metrics(campaignId);
  -- Composite index for the date-window aggregates behind /api/analytics.
  CREATE INDEX IF NOT EXISTS idx_metrics_business_date ON metrics(businessId, date);

  CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    businessId TEXT NOT NULL,
    campaignId TEXT NOT NULL,
    summary TEXT,
    insights TEXT DEFAULT '[]',
    actions TEXT DEFAULT '[]',
    source TEXT DEFAULT 'ai',
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_reports_campaign ON reports(campaignId);

  CREATE TABLE IF NOT EXISTS daily_moves (
    id TEXT PRIMARY KEY,
    businessId TEXT NOT NULL,
    date TEXT NOT NULL,
    move TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    source TEXT DEFAULT 'ai',
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL,
    UNIQUE(businessId, date)
  );
`);

import bcrypt from 'bcryptjs';
import { users, businesses, products, campaigns, customers, metrics, reports, dailyMoves } from '../models/index.js';

const addDays = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};
const dateOnly = (d) => d.toISOString().slice(0, 10);
const iso = (d) => d.toISOString();

function rng(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = [
  'Aarav',
  'Aditi',
  'Akash',
  'Ananya',
  'Arjun',
  'Bhavya',
  'Chaitra',
  'Deepak',
  'Divya',
  'Farhan',
  'Gaurav',
  'Ishita',
  'Karan',
  'Kavya',
  'Meera',
  'Nikhil',
  'Pooja',
  'Rahul',
  'Riya',
  'Sahil',
  'Sneha',
  'Tanvi',
  'Varun',
  'Zoya',
];
const LAST = ['Sharma', 'Patil', 'Reddy', 'Khan', 'Naik', 'Joshi', 'Rao', 'Kulkarni'];

function seedPeople(rand) {
  const groupPlan = [
    { n: 15, spend: [4500, 6000], orders: [5, 12], days: [5, 100] },
    { n: 14, spend: [2000, 3900], orders: [5, 9], days: [10, 60] },
    { n: 16, spend: [300, 1500], orders: [1, 4], days: [50, 118] },
    { n: 12, spend: [120, 600], orders: [1, 1], days: [1, 29] },
    { n: 15, spend: [700, 1900], orders: [2, 4], days: [31, 44] },
  ];
  const sources = ['walk-in', 'instagram', 'referral', 'other'];
  const people = [];
  let i = 0;
  for (const group of groupPlan) {
    for (let k = 0; k < group.n; k++) {
      const name = `${FIRST[i % FIRST.length]} ${LAST[Math.floor(i / FIRST.length) % LAST.length]}`;
      const spent = Math.round(group.spend[0] + rand() * (group.spend[1] - group.spend[0]));
      const orders = Math.floor(group.orders[0] + rand() * (group.orders[1] - group.orders[0] + 1));
      const daysAgo = Math.floor(group.days[0] + rand() * (group.days[1] - group.days[0]));
      people.push({
        name,
        phone: `9${String(800000000 + Math.floor(rand() * 99999999)).slice(0, 9)}`,
        email: rand() > 0.6 ? `${name.split(' ')[0].toLowerCase()}${i}@example.com` : null,
        totalSpent: spent,
        orderCount: orders,
        lastOrderAt: iso(addDays(-daysAgo)),
        source: sources[Math.floor(rand() * sources.length)],
      });
      i++;
    }
  }
  return people;
}

export async function seedDemo() {
  [dailyMoves, reports, metrics, campaigns, customers, products, businesses, users].forEach((repo) => repo.clear());
  const rand = rng(20261207);

  const user = users.insert({
    id: 'demo-user',
    name: 'Demo Owner',
    email: 'demo@marketmate.ai',
    passwordHash: await bcrypt.hash('Demo@1234', 10),
  });

  const business = businesses.insert({
    id: 'demo-business',
    userId: user.id,
    name: 'Brew & Bite Café',
    type: 'café',
    description: 'A small neighbourhood café serving cold coffee, chai and fresh sandwiches near the college gate.',
    city: 'Bidar',
    tone: 'friendly',
    targetAudience: 'college students and young professionals, 18-30',
    platforms: ['instagram', 'whatsapp'],
    brandColor: '#FF5A1F',
    whatsappNumber: '919876543210',
    monthlyBudget: 8000,
    language: 'en',
  });

  const productSpecs = [
    ['Cold Coffee', 'Drinks', 'Thick cold coffee with a chocolate swirl.', 120, 45, true],
    ['Masala Chai', 'Drinks', 'Strong cutting chai with ginger and cardamom.', 40, 12, false],
    ['Paneer Sandwich', 'Food', 'Grilled sandwich with spiced paneer and mint chutney.', 110, 55, false],
    ['Brownie Sundae', 'Dessert', 'Warm brownie, vanilla scoop and chocolate sauce.', 150, 60, true],
    ['Combo Meal', 'Combos', 'Paneer sandwich plus cold coffee at a student-friendly price.', 199, 100, true],
  ];
  const productRows = productSpecs.map(([name, category, description, price, cost, isFeatured]) =>
    products.insert({
      id: `demo-product-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      businessId: business.id,
      name,
      category,
      description,
      price,
      cost,
      isFeatured,
    })
  );
  const byName = Object.fromEntries(productRows.map((p) => [p.name, p]));

  seedPeople(rand).forEach((person, index) =>
    customers.insert({ id: `demo-customer-${index}`, businessId: business.id, ...person })
  );

  const completedStart = addDays(-35);
  const completedEnd = addDays(-18);
  const activeStart = addDays(-13);
  const activeEnd = addDays(7);

  const completed = campaigns.insert({
    id: 'demo-campaign-monsoon',
    businessId: business.id,
    title: 'Monsoon Combo Push',
    goal: 'sales',
    productIds: [byName['Combo Meal'].id, byName['Cold Coffee'].id],
    segment: 'College students near the café',
    offer: { type: 'percent', value: 10, description: '10% off the Combo Meal on rainy evenings' },
    channels: ['instagram', 'whatsapp'],
    startDate: dateOnly(completedStart),
    endDate: dateOnly(completedEnd),
    budget: 4000,
    status: 'completed',
    content: [
      {
        platform: 'instagram',
        caption: 'Rainy evening? The Combo Meal is 10% off till closing. Paneer sandwich + cold coffee for ₹179.',
        hashtags: ['#BrewAndBite', '#BidarCafe', '#MonsoonCombo', '#CollegeEats'],
        cta: 'Show this post at the counter',
      },
    ],
    aiRationale: 'Rainy evenings lower walk-ins, so a small combo discount protects margin while filling tables.',
  });

  const active = campaigns.insert({
    id: 'demo-campaign-winter',
    businessId: business.id,
    title: 'Winter Study Break Combo',
    goal: 'footfall',
    productIds: [byName['Combo Meal'].id, byName['Masala Chai'].id],
    segment: 'College students in exam season',
    offer: { type: 'bundle', value: 15, description: 'Combo Meal + Masala Chai for ₹209' },
    channels: ['instagram', 'whatsapp'],
    startDate: dateOnly(activeStart),
    endDate: dateOnly(activeEnd),
    budget: 5000,
    status: 'active',
    content: [
      {
        platform: 'instagram',
        caption: 'Study break sorted: Combo Meal + Masala Chai for ₹209. Tag your study buddy.',
        hashtags: ['#BrewAndBite', '#BidarEats', '#StudyBreak', '#ChaiTime'],
        cta: 'Tag a friend and drop in before 8 pm',
      },
    ],
    aiRationale: 'Exam season keeps students near campus; a warm chai bundle lifts afternoon footfall.',
  });

  campaigns.insert({
    id: 'demo-campaign-christmas',
    businessId: business.id,
    title: 'Christmas Gifting Box',
    goal: 'sales',
    productIds: [byName['Brownie Sundae'].id, byName['Cold Coffee'].id],
    segment: 'Young professionals buying small gifts',
    offer: { type: 'percent', value: 12, description: '12% off gift boxes above ₹499' },
    channels: ['instagram', 'whatsapp'],
    startDate: dateOnly(addDays(10)),
    endDate: dateOnly(addDays(24)),
    budget: 3000,
    status: 'draft',
    content: [],
    aiRationale: 'Gifting demand peaks in the last two weeks of December.',
  });

  const metricsRows = [];
  for (let i = 18; i >= 1; i--) {
    const impressions = Math.round(16000 + rand() * 6000);
    const clicks = Math.round(impressions * (0.0075 + rand() * 0.001));
    const conversions = Math.max(1, Math.round(clicks * 0.015));
    metricsRows.push({
      businessId: business.id,
      campaignId: completed.id,
      date: dateOnly(addDays(-35 + (18 - i))),
      impressions,
      reach: Math.round(impressions * 0.72),
      clicks,
      conversions,
      revenue: Math.round(conversions * 620 + rand() * 300),
      spend: Math.round(180 + rand() * 80),
    });
  }
  for (let i = 9; i >= 0; i--) {
    const impressions = Math.round(7500 + rand() * 2500);
    const clicks = Math.round(impressions * (0.015 + rand() * 0.003));
    const conversions = Math.max(2, Math.round(clicks * (0.032 + rand() * 0.004)));
    metricsRows.push({
      businessId: business.id,
      campaignId: active.id,
      date: dateOnly(addDays(-9 + (9 - i))),
      impressions,
      reach: Math.round(impressions * 0.7),
      clicks,
      conversions,
      revenue: Math.round(conversions * 480 + rand() * 250),
      spend: Math.round(260 + rand() * 120),
    });
  }
  metricsRows.forEach((row) => metrics.insert(row));

  return {
    user: { email: user.email, password: 'Demo@1234' },
    business: business.name,
    products: productRows.length,
    customers: customers.count({ businessId: business.id }),
    campaigns: 3,
    metrics: metricsRows.length,
  };
}

export async function ensureSeed() {
  if (users.count() > 0) return { skipped: true };
  return seedDemo();
}

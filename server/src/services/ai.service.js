import { GoogleGenAI } from '@google/genai';
import { config } from '../config/env.js';
import {
  contentPrompt,
  campaignsPrompt,
  segmentsPrompt,
  offersPrompt,
  improvementsPrompt,
  oneMovePrompt,
  voiceBriefPrompt,
  digestPrompt,
  coachPrompt,
} from './ai/prompts.js';
import {
  contentFallback,
  campaignsFallback,
  segmentsFallback,
  offersFallback,
  improvementsFallback,
  oneMoveFallback,
  voiceBriefFallback,
  digestFallback,
  coachFallback,
} from './ai/fallbacks.js';

let client = null;
const TIMEOUT_MS = 10000;

function getClient() {
  if (!config.geminiKey) return null;
  if (!client) client = new GoogleGenAI({ apiKey: config.geminiKey });
  return client;
}

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Gemini request timed out')), ms)),
  ]);
}

async function callGemini(prompt, { json = true } = {}) {
  const ai = getClient();
  if (!ai) throw new Error('GEMINI_API_KEY is not configured');
  const response = await withTimeout(
    ai.models.generateContent({
      model: config.geminiModel,
      contents: prompt,
      config: json ? { responseMimeType: 'application/json', temperature: 0.7 } : { temperature: 0.6 },
    }),
    TIMEOUT_MS
  );
  if (!response?.text) throw new Error('Gemini returned an empty response');
  return response.text;
}

export function safeParse(raw) {
  if (typeof raw !== 'string' || !raw.trim()) throw new Error('Empty AI response');
  let text = raw.trim();
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) text = fenced[1].trim();
  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start >= 0 && end > start) return JSON.parse(text.slice(start, end + 1));
    throw new Error('Could not parse AI JSON');
  }
}

async function askJson(prompt, validate) {
  const first = await callGemini(prompt);
  try {
    const parsed = safeParse(first);
    if (validate(parsed)) return parsed;
  } catch {
    // One retry below.
  }
  const second = await callGemini(
    `${prompt}\n\nYour previous reply was not valid JSON. Return ONLY the complete JSON object with no markdown or commentary.`
  );
  const parsed = safeParse(second);
  if (!validate(parsed)) throw new Error('Gemini returned an incomplete response');
  return parsed;
}

const hasArray = (key) => (value) => Array.isArray(value?.[key]) && value[key].length > 0;

export async function generateContent(input) {
  try {
    const result = await askJson(contentPrompt(input), hasArray('posts'));
    return { posts: result.posts.slice(0, input.variants || 3), source: 'ai' };
  } catch {
    return contentFallback(input);
  }
}

export async function suggestCampaigns(input) {
  try {
    const result = await askJson(campaignsPrompt(input), hasArray('campaigns'));
    return { campaigns: result.campaigns.slice(0, 3), source: 'ai' };
  } catch {
    return campaignsFallback(input);
  }
}

export async function suggestSegments(input) {
  try {
    const result = await askJson(segmentsPrompt(input), hasArray('segments'));
    return { segments: result.segments, source: 'ai' };
  } catch {
    return segmentsFallback(input);
  }
}

export async function recommendOffers(input) {
  try {
    const result = await askJson(offersPrompt(input), hasArray('offers'));
    return { offers: result.offers.slice(0, 3), source: 'ai' };
  } catch {
    return offersFallback(input);
  }
}

function metricsSummary(rows) {
  const total = (field) => rows.reduce((sum, row) => sum + (Number(row[field]) || 0), 0);
  const totals = {
    impressions: total('impressions'),
    reach: total('reach'),
    clicks: total('clicks'),
    conversions: total('conversions'),
    revenue: total('revenue'),
    spend: total('spend'),
  };
  const ctr = totals.impressions ? totals.clicks / totals.impressions : 0;
  const conversionRate = totals.clicks ? totals.conversions / totals.clicks : 0;
  const roi = totals.spend ? (totals.revenue - totals.spend) / totals.spend : 0;
  const daily = [...rows].sort((a, b) => a.date.localeCompare(b.date));
  return { totals, ctr, conversionRate, roi, daily };
}

export async function suggestImprovements({ campaign, rows }) {
  const metrics = metricsSummary(rows);
  try {
    const result = await askJson(
      improvementsPrompt({ campaign, metrics }),
      (value) => Boolean(value?.summary) && Array.isArray(value?.insights) && Array.isArray(value?.actions)
    );
    return { ...result, source: 'ai' };
  } catch {
    return improvementsFallback({ campaign, metrics });
  }
}

export async function generateOneMove(input) {
  try {
    const result = await askJson(oneMovePrompt(input), (value) => Boolean(value?.title && value?.action?.type));
    return {
      title: result.title,
      why: result.why,
      minutes: Number(result.minutes) || 10,
      impact: ['high', 'med', 'low'].includes(result.impact) ? result.impact : 'med',
      action: result.action,
      source: 'ai',
    };
  } catch {
    return oneMoveFallback(input);
  }
}

export async function parseVoiceBrief(input) {
  try {
    const result = await askJson(
      voiceBriefPrompt(input),
      (value) => Boolean(value?.goal) && Array.isArray(value?.productHints)
    );
    return { ...result, source: 'ai' };
  } catch {
    return voiceBriefFallback(input);
  }
}

export async function generateDigest(input) {
  try {
    const result = await askJson(digestPrompt(input), (value) =>
      Boolean(value?.headline && value?.worked && value?.flopped && value?.tryNext)
    );
    return { ...result, source: 'ai' };
  } catch {
    return digestFallback(input);
  }
}

export async function coachReply(input) {
  try {
    const text = await callGemini(coachPrompt(input), { json: false });
    return { answer: text.trim(), source: 'ai' };
  } catch {
    return coachFallback(input);
  }
}

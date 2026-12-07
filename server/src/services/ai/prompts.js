export const SYSTEM_PROMPT = `You are a marketing assistant for small local businesses with small budgets. Be practical, specific, low-cost. Use simple language. Output ONLY valid JSON matching the schema. No markdown, no commentary.`;

export const LANGUAGE_NAMES = {
  en: 'English',
  hi: 'Hindi in Devanagari script',
  kn: 'Kannada script',
  ur: 'Urdu in Naskh script',
  hinglish: 'Hinglish, a Roman-script Hindi-English mix',
};

const data = (value) => JSON.stringify(value);

const businessBlock = (business) =>
  data({
    name: business.name,
    type: business.type,
    city: business.city,
    tone: business.tone,
    audience: business.targetAudience,
    description: business.description,
  });

const productBlock = (products) =>
  data(
    products.map((p) => ({
      name: p.name,
      category: p.category,
      description: p.description,
      price: p.price,
      cost: p.cost,
      featured: Boolean(p.isFeatured),
    }))
  );

export function contentPrompt({ business, products, platform, goal, tone, variants, language }) {
  return `${SYSTEM_PROMPT}

Business: ${businessBlock(business)}
Products: ${productBlock(products)}
Platform: ${platform}
Goal: ${goal || 'sales'}
Tone: ${tone || business.tone}
Number of variants: ${variants || 3}
Language: ${LANGUAGE_NAMES[language] || 'English'}

Schema: { "posts": [ { "caption": string, "hashtags": string[5-8], "cta": string, "postIdea": string } ] }
Rules: caption fits platform norms (instagram ≤ 150 words, x ≤ 270 chars, whatsapp = short broadcast style), match tone, mention product naturally, include a clear CTA, no fake claims or fake prices. Write the caption and CTA in the requested language. Return exactly ${variants || 3} clearly different variants.`;
}

export function campaignsPrompt({ business, products, goal, budget, occasion }) {
  return `${SYSTEM_PROMPT}

Business: ${businessBlock(business)}
Products: ${productBlock(products)}
Goal: ${goal || 'sales'}
Budget: ₹${budget || business.monthlyBudget || 3000}
Upcoming occasion: ${occasion || 'none — choose evergreen angles'}

Schema: { "campaigns": [ { "title": string, "goal": string, "targetSegment": string, "channels": string[], "durationDays": number, "budgetSplit": [ { "channel": string, "percent": number } ], "contentIdeas": string[3], "expectedOutcome": string, "rationale": string } ] }
Return exactly 3, different angles (e.g. seasonal, loyalty, launch). Fit within the given budget. Keep each rationale to one or two sentences and ground it in this business.`;
}

export function segmentsPrompt({ business, products }) {
  return `${SYSTEM_PROMPT}

Business: ${businessBlock(business)}
Products: ${productBlock(products)}

Schema: { "segments": [ { "name": string, "description": string, "ageRange": string, "interests": string[], "buyingTrigger": string, "bestChannel": string, "messageAngle": string, "sizeEstimate": "small|medium|large" } ] }
Return 4-5 segments realistic for this business type and city.`;
}

export function offersPrompt({ business, products, goal, segment }) {
  return `${SYSTEM_PROMPT}

Business: ${businessBlock(business)}
Products (with price and cost where known): ${productBlock(products)}
Goal: ${goal || 'sales'}
Target segment: ${segment || 'regular local customers'}

Schema: { "offers": [ { "title": string, "type": "percent|bogo|bundle|loyalty|free-item|limited-time", "details": string, "suggestedDiscountPercent": number, "estimatedMarginAfterOffer": number, "bestFor": string, "risk": string } ] }
Never recommend a discount that drops margin below 10% when cost is known. Return 3 offers. Each must be usable this week by a small shop, with clear numbers.`;
}

export function improvementsPrompt({ campaign, metrics }) {
  return `${SYSTEM_PROMPT}

Campaign: ${data({ title: campaign.title, goal: campaign.goal, offer: campaign.offer, channels: campaign.channels, budget: campaign.budget })}
Aggregated metrics: ${data(metrics.totals)}
CTR: ${(metrics.ctr * 100).toFixed(2)}%
Conversion rate: ${(metrics.conversionRate * 100).toFixed(2)}%
ROI: ${metrics.roi}
Daily rows: ${data(metrics.daily.slice(-10))}
Benchmarks: CTR 1-3%, conversion rate 2-5%.

Schema: { "summary": string, "insights": string[3-5], "actions": [ { "title": string, "why": string, "impact": "high|med|low" } ] }
Base every insight on the provided numbers. Give 3-5 actions, ordered by impact, each doable by a non-expert this week.`;
}

export function oneMovePrompt({ business, products, weakest, event, score }) {
  return `${SYSTEM_PROMPT}

Business: ${businessBlock(business)}
Products: ${productBlock(products)}
Growth score: ${score}/100
Weakest score area: ${weakest.label} — ${weakest.score}/100. ${weakest.hint}
Upcoming occasion: ${event ? `${event.name} in ${event.daysAway} days (${event.date}). ${event.note}` : 'none in the next 45 days'}
Channels available: ${data(business.platforms)}

Schema: { "title": string, "why": string, "minutes": number, "impact": "high|med|low", "action": { "type": "content|campaign|offer|poster|metrics", "prefill": object } }
Pick the single most useful action for TODAY given the weakest score area and the upcoming occasion. Must be doable in under 20 minutes by a non-expert. No generic advice. Prefill must include useful fields for the target tool (productIds, platform, goal, discountPercent, etc).`;
}

export function voiceBriefPrompt({ text, language }) {
  return `${SYSTEM_PROMPT}

Input: raw spoken text (may be Hindi, Kannada, Urdu, Hinglish, English).
Raw text: ${data(text)}
Selected language: ${LANGUAGE_NAMES[language] || 'auto-detect'}

Schema: { "goal": "awareness|sales|footfall|retention", "segment": string, "productHints": string[], "offerIdea": string, "channels": string[], "occasion": string|null, "language": string }
Infer missing fields conservatively. Do not invent prices. Keep productHints as plain product keywords.`;
}

export function digestPrompt({ business, numbers, campaigns }) {
  return `${SYSTEM_PROMPT}

Business: ${businessBlock({ ...business, targetAudience: '' })}
Last 7 days: ${data(numbers)}
Campaigns this period: ${data(campaigns.map((c) => ({ title: c.title, status: c.status, ctr: c.ctr, conversionRate: c.conversionRate, revenue: c.revenue, roi: c.roi })))}

Schema: { "headline": string, "worked": string, "flopped": string, "tryNext": string }
Simple, warm, under 90 words total, based only on the given numbers.`;
}

export function coachPrompt({ question, context }) {
  return `You are MarketMate Coach, a marketing assistant for one small business. Answer only using the provided business data JSON. If the question is unrelated to this business's marketing, reply briefly that you can only help with their marketing. Max 120 words, plain language, end with one concrete next step. Do not use markdown headings. Never invent numbers that are not in the data.

Business data JSON: ${data(context)}
Question: ${question}`;
}

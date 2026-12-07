const pct = (value) => `${(value * 100).toFixed(2)}%`;
const slug = (value) => String(value || '').replace(/[^a-zA-Z0-9]/g, '');
const round1 = (n) => Math.round(n * 10) / 10;

const COPY = {
  en: {
    lines: [
      'Today’s pick: {product}{price}.',
      'Your {product} break is sorted.',
      'Small treat, big mood — {product} is ready.',
    ],
    ctas: ['Drop by today', 'Order now', 'Tag a friend'],
    price: ' for {price}',
  },
  hi: {
    lines: ['आज का ऑफ़र: {product}{price}।', 'आपका {product} ब्रेक तैयार है।', 'छोटी मस्ती, बड़ा मज़ा — {product} आज़माइए।'],
    ctas: ['आज ही आइए', 'अभी ऑर्डर करें', 'दोस्तों को टैग करें'],
    price: ' सिर्फ़ {price} में',
  },
  kn: {
    lines: ['ಇಂದಿನ ವಿಶೇಷ: {product}{price}.', 'ನಿಮ್ಮ {product} ವಿರಾಮ ಸಿದ್ಧ.', 'ಚಿಕ್ಕ ಆನಂದ, ದೊಡ್ಡ ಮಜಾ — {product} ಪ್ರಯತ್ನಿಸಿ.'],
    ctas: ['ಇಂದೇ ಬನ್ನಿ', 'ಈಗಲೇ ಆರ್ಡರ್ ಮಾಡಿ', 'ಸ್ನೇಹಿತರನ್ನು ಟ್ಯಾಗ್ ಮಾಡಿ'],
    price: ' ಕೇವಲ {price}',
  },
  ur: {
    lines: [
      'آج کی پیشکش: {product}{price}۔',
      'آپ کا {product} وقفہ تیار ہے۔',
      'چھوٹی خوشی، بڑا مزہ — {product} آزمائیں۔',
    ],
    ctas: ['آج ہی تشریف لائیں', 'ابھی آرڈر کریں', 'دوستوں کو ٹیگ کریں'],
    price: ' صرف {price} میں',
  },
  hinglish: {
    lines: [
      'Aaj ka pick: {product}{price}.',
      'Aapka {product} break ready hai.',
      'Chhoti masti, bada maza — {product} try karo.',
    ],
    ctas: ['Aaj hi aa jao', 'Abhi order karo', 'Doston ko tag karo'],
    price: ' sirf {price} mein',
  },
};

const TYPE_TAGS = {
  café: ['#CafeLife', '#CoffeeTime', '#BidarEats'],
  restaurant: ['#Foodie', '#LocalEats', '#FamilyDinner'],
  retail: ['#ShopLocal', '#NewArrival', '#DailyNeeds'],
  'home-based': ['#HomeBusiness', '#MadeWithLove', '#OrderLocal'],
  salon: ['#SalonDay', '#SelfCare', '#BridalReady'],
  other: ['#ShopLocal', '#SmallBusiness', '#SupportLocal'],
};

function hashtags(business) {
  return [
    `#${slug(business.name) || 'LocalBusiness'}`,
    `#${slug(business.city) || 'YourCity'}`,
    ...(TYPE_TAGS[business.type] || TYPE_TAGS.other),
  ].slice(0, 6);
}

export function contentFallback(input) {
  const { business, products, tone, language } = input;
  const product = products[0] || { name: 'our best seller', price: null };
  const copy = COPY[language] || COPY.en;
  const variants = input.variants || 3;
  const price = product.price ? copy.price.replace('{price}', `₹${product.price}`) : '';
  const posts = Array.from({ length: variants }, (_, index) => {
    const caption = copy.lines[index % copy.lines.length]
      .replaceAll('{product}', product.name)
      .replaceAll('{price}', price)
      .replace(/\s+/g, ' ')
      .trim();
    return {
      caption,
      hashtags: hashtags(business),
      cta: copy.ctas[index % copy.ctas.length],
      postIdea: `Close-up photo of ${product.name} with the price card visible, shot in natural light.`,
    };
  });
  if (tone === 'premium') posts[0].caption = `${product.name}${price}. Quietly exceptional.`;
  return { posts, source: 'fallback' };
}

export function campaignsFallback({ business, products, goal, budget, occasion }) {
  const primary = products[0]?.name || 'bestseller';
  const secondary = products[1]?.name || 'a second favourite';
  const total = Number(budget) || business.monthlyBudget || 3000;
  const channels = business.platforms?.length ? business.platforms : ['instagram', 'whatsapp'];
  const split = channels.map((channel, index) => ({
    channel,
    percent:
      index === 0 ? Math.round(100 / channels.length) + (100 % channels.length) : Math.round(100 / channels.length),
  }));
  const seasonal = occasion || 'the next local occasion';
  const campaigns = [
    {
      title: `${seasonal} ${primary} Push`,
      goal: goal || 'sales',
      targetSegment: business.type === 'café' ? 'College students and nearby offices' : 'Local customers within 3 km',
      channels,
      durationDays: 10,
      budgetSplit: split,
      contentIdeas: [
        `Countdown post featuring ${primary}`,
        `Short reel showing ${primary} being made`,
        `WhatsApp broadcast with a one-line reason to visit`,
      ],
      expectedOutcome: `Around ${Math.round(total * 2.5)} extra impressions and a 10-15% lift in ${primary} orders.`,
      rationale: `${seasonal} already creates demand; a focused ${primary} push rides the occasion instead of paying for new attention.`,
    },
    {
      title: 'Regulars Reward Week',
      goal: 'retention',
      targetSegment: 'Customers who ordered in the last 60 days',
      channels,
      durationDays: 7,
      budgetSplit: split,
      contentIdeas: [
        `Thank-you post for repeat customers`,
        `Bundle ${primary} with ${secondary}`,
        `WhatsApp message for past customers only`,
      ],
      expectedOutcome: 'More repeat visits with very little ad spend.',
      rationale: 'Repeat customers are cheaper to bring back than strangers, and the margin math stays safe.',
    },
    {
      title: `${primary} Starter Offer`,
      goal: 'footfall',
      targetSegment: 'First-time visitors near the shop',
      channels,
      durationDays: 14,
      budgetSplit: split,
      contentIdeas: [`Simple price-led post for ${primary}`, `Behind-the-counter story`, `Local student group collab`],
      expectedOutcome: `Steady walk-ins with roughly ₹${Math.round(total / 10)} spend per day.`,
      rationale: 'A low-friction first purchase builds the customer list you can talk to again later.',
    },
  ];
  return { campaigns, source: 'fallback' };
}

const SEGMENT_LIBRARY = {
  café: [
    {
      name: 'College study crews',
      description: 'Students who camp for 2-3 hours with one order each.',
      ageRange: '18-24',
      interests: ['cold coffee', 'group study', 'value combos'],
      buyingTrigger: 'Exam week and long breaks',
      bestChannel: 'instagram',
      messageAngle: 'Quiet tables, free refills on chai, combo pricing',
      sizeEstimate: 'large',
    },
    {
      name: 'Morning chai regulars',
      description: 'Nearby workers who come in before 10 am.',
      ageRange: '25-45',
      interests: ['strong chai', 'quick service', 'routine'],
      buyingTrigger: 'Daily commute',
      bestChannel: 'whatsapp',
      messageAngle: 'Your usual chai is ready at the counter',
      sizeEstimate: 'medium',
    },
    {
      name: 'Weekend treat families',
      description: 'Families looking for a small outing.',
      ageRange: '28-45',
      interests: ['desserts', 'family time', 'safe seating'],
      buyingTrigger: 'Weekend evening',
      bestChannel: 'instagram',
      messageAngle: 'One brownie sundae, three spoons',
      sizeEstimate: 'medium',
    },
    {
      name: 'Office lunch crowd',
      description: 'Young professionals ordering between 1 and 3 pm.',
      ageRange: '23-35',
      interests: ['quick lunch', 'sandwiches', 'card payment'],
      buyingTrigger: 'Lunch break',
      bestChannel: 'whatsapp',
      messageAngle: 'Pre-order by 12:30, skip the queue',
      sizeEstimate: 'medium',
    },
    {
      name: 'Dessert-first visitors',
      description: 'Guests who come only for brownies and cold coffee.',
      ageRange: '18-30',
      interests: ['brownies', 'photos', 'late evenings'],
      buyingTrigger: 'Post-dinner cravings',
      bestChannel: 'instagram',
      messageAngle: 'The brownie is warm, the ice cream is cold',
      sizeEstimate: 'small',
    },
  ],
  restaurant: [
    {
      name: 'Office lunch groups',
      description: 'Teams ordering shared meals on weekdays.',
      ageRange: '24-40',
      interests: ['quick service', 'group menus', 'value'],
      buyingTrigger: 'Lunch break',
      bestChannel: 'whatsapp',
      messageAngle: 'Pre-book a table and a fixed menu',
      sizeEstimate: 'large',
    },
    {
      name: 'Weekend families',
      description: 'Families eating out on Saturday or Sunday.',
      ageRange: '28-50',
      interests: ['family combos', 'comfort food', 'parking'],
      buyingTrigger: 'Weekend outing',
      bestChannel: 'instagram',
      messageAngle: 'A table for four, no cooking tonight',
      sizeEstimate: 'large',
    },
    {
      name: 'Couples and date nights',
      description: 'Two-person tables with a focus on mood.',
      ageRange: '22-35',
      interests: ['ambience', 'desserts', 'photos'],
      buyingTrigger: 'Anniversaries and weekends',
      bestChannel: 'instagram',
      messageAngle: 'Book the corner table, share one dessert',
      sizeEstimate: 'medium',
    },
    {
      name: 'College groups',
      description: 'Price-sensitive groups of 3-6 friends.',
      ageRange: '18-24',
      interests: ['sharing plates', 'offers', 'late hours'],
      buyingTrigger: 'Evening hangouts',
      bestChannel: 'instagram',
      messageAngle: 'One big combo, split the bill',
      sizeEstimate: 'medium',
    },
  ],
  retail: [
    {
      name: 'Daily-needs neighbours',
      description: 'Walk-in buyers who visit weekly.',
      ageRange: '25-55',
      interests: ['staples', 'quick billing', 'home delivery'],
      buyingTrigger: 'Running out at home',
      bestChannel: 'whatsapp',
      messageAngle: 'Send a photo of your list, we will pack it',
      sizeEstimate: 'large',
    },
    {
      name: 'Festive gift buyers',
      description: 'Shoppers looking for small, useful gifts.',
      ageRange: '25-45',
      interests: ['gifting', 'packaging', 'budget sets'],
      buyingTrigger: 'Festivals and weddings',
      bestChannel: 'instagram',
      messageAngle: 'Gift sets under ₹500, packed and ready',
      sizeEstimate: 'medium',
    },
    {
      name: 'Students and hostel buyers',
      description: 'Young buyers shopping for small rooms.',
      ageRange: '18-24',
      interests: ['cheap essentials', 'trendy items', 'UPI'],
      buyingTrigger: 'Start of the academic year',
      bestChannel: 'instagram',
      messageAngle: 'Hostel starter pack, one trip',
      sizeEstimate: 'medium',
    },
    {
      name: 'Loyal neighbourhood aunties',
      description: 'Regulars who bring friends along.',
      ageRange: '35-60',
      interests: ['quality', 'discounts', 'trusted shop'],
      buyingTrigger: 'Word of mouth',
      bestChannel: 'whatsapp',
      messageAngle: 'Bring a friend, both get 5% off',
      sizeEstimate: 'medium',
    },
  ],
  'home-based': [
    {
      name: 'Nearby families',
      description: 'Neighbours ordering for the household.',
      ageRange: '25-45',
      interests: ['fresh food', 'home delivery', 'trust'],
      buyingTrigger: 'Weeknight dinner',
      bestChannel: 'whatsapp',
      messageAngle: 'Order by 5 pm, delivered warm by 8',
      sizeEstimate: 'large',
    },
    {
      name: 'Office gifting buyers',
      description: 'Small teams buying festival gifts.',
      ageRange: '26-40',
      interests: ['bulk orders', 'packaging', 'invoices'],
      buyingTrigger: 'Diwali and year-end',
      bestChannel: 'whatsapp',
      messageAngle: '20 gift boxes, custom tags included',
      sizeEstimate: 'medium',
    },
    {
      name: 'Wedding and party orders',
      description: 'Families planning small celebrations.',
      ageRange: '28-50',
      interests: ['bulk sweets', 'custom menus', 'tasting'],
      buyingTrigger: 'Wedding season',
      bestChannel: 'instagram',
      messageAngle: 'A tasting box before you book',
      sizeEstimate: 'small',
    },
    {
      name: 'Health-conscious regulars',
      description: 'Repeat buyers who ask about ingredients.',
      ageRange: '24-40',
      interests: ['less sugar', 'clean labels', 'subscriptions'],
      buyingTrigger: 'Weekly routine',
      bestChannel: 'instagram',
      messageAngle: 'Small-batch, less sugar, same taste',
      sizeEstimate: 'small',
    },
  ],
  salon: [
    {
      name: 'Monthly grooming regulars',
      description: 'Clients booking every 3-5 weeks.',
      ageRange: '25-45',
      interests: ['haircuts', 'beard styling', 'same stylist'],
      buyingTrigger: 'Visible regrowth',
      bestChannel: 'whatsapp',
      messageAngle: 'Your usual slot is open on Saturday',
      sizeEstimate: 'large',
    },
    {
      name: 'Bridal and wedding parties',
      description: 'Groups booking pre-wedding packages.',
      ageRange: '22-35',
      interests: ['bridal makeup', 'trial sessions', 'group bookings'],
      buyingTrigger: 'Wedding season',
      bestChannel: 'instagram',
      messageAngle: 'Book a trial before the date rush',
      sizeEstimate: 'small',
    },
    {
      name: 'Students and first-jobbers',
      description: 'Young clients on a tight budget.',
      ageRange: '18-24',
      interests: ['trendy cuts', 'student discounts', 'reels'],
      buyingTrigger: 'College events',
      bestChannel: 'instagram',
      messageAngle: 'Student price, salon finish',
      sizeEstimate: 'medium',
    },
    {
      name: 'Working professionals',
      description: 'Clients who need fast, predictable appointments.',
      ageRange: '26-45',
      interests: ['quick service', 'evening slots', 'packages'],
      buyingTrigger: 'Meetings and events',
      bestChannel: 'whatsapp',
      messageAngle: 'A 30-minute slot after work',
      sizeEstimate: 'medium',
    },
  ],
  other: [
    {
      name: 'Nearby regulars',
      description: 'Customers within a short walk or ride.',
      ageRange: '25-45',
      interests: ['convenience', 'value', 'friendly service'],
      buyingTrigger: 'Immediate need',
      bestChannel: 'whatsapp',
      messageAngle: 'A simple reason to visit this week',
      sizeEstimate: 'large',
    },
    {
      name: 'Value seekers',
      description: 'Buyers who compare before they spend.',
      ageRange: '22-40',
      interests: ['offers', 'bundles', 'clear pricing'],
      buyingTrigger: 'Payday and weekends',
      bestChannel: 'instagram',
      messageAngle: 'One bundle, one clear price',
      sizeEstimate: 'medium',
    },
    {
      name: 'Gift buyers',
      description: 'Customers buying for someone else.',
      ageRange: '25-45',
      interests: ['packaging', 'small gifts', 'quick delivery'],
      buyingTrigger: 'Festivals and birthdays',
      bestChannel: 'instagram',
      messageAngle: 'Ready-to-gift packs under ₹500',
      sizeEstimate: 'medium',
    },
    {
      name: 'Repeat champions',
      description: 'Customers who already came twice or more.',
      ageRange: '25-50',
      interests: ['trust', 'familiarity', 'rewards'],
      buyingTrigger: 'A personal reminder',
      bestChannel: 'whatsapp',
      messageAngle: 'A thank-you offer for coming back',
      sizeEstimate: 'medium',
    },
  ],
};

export function segmentsFallback({ business }) {
  const list = SEGMENT_LIBRARY[business.type] || SEGMENT_LIBRARY.other;
  return {
    segments: list.map((segment) => ({
      ...segment,
      description: `${segment.description} Based in ${business.city || 'the local area'}.`,
    })),
    source: 'fallback',
  };
}

function marginAt(price, cost, discountPercent) {
  if (cost == null || !price) return null;
  return round1(((price * (1 - discountPercent / 100) - cost) / price) * 100);
}

export function offersFallback({ products, goal }) {
  const primary = products[0] || { name: 'bestseller', price: 0, cost: null };
  const secondary = products[1] || primary;
  const safeDiscount = (() => {
    if (primary.cost == null || !primary.price) return 10;
    const max = ((primary.price * 0.9 - primary.cost) / primary.price) * 100;
    return Math.max(0, Math.min(15, Math.floor(max)));
  })();
  const bundlePrice = Math.round((Number(primary.price) + Number(secondary.price)) * 0.9);
  const offers = [
    {
      title: `${safeDiscount > 0 ? `${safeDiscount}% off` : 'Feature'} ${primary.name}`,
      type: safeDiscount > 0 ? 'percent' : 'limited-time',
      details:
        safeDiscount > 0
          ? `${safeDiscount}% off ${primary.name} for this week only.`
          : `Showcase ${primary.name} as the hero item with a limited daily quantity.`,
      suggestedDiscountPercent: safeDiscount,
      estimatedMarginAfterOffer: marginAt(primary.price, primary.cost, safeDiscount),
      bestFor: goal === 'retention' ? 'Past customers' : 'Walk-ins and nearby offices',
      risk:
        safeDiscount > 0
          ? 'Margin stays above 10% only if costs stay the same.'
          : 'Low margin product — avoid extra discounts.',
      productId: primary.id,
    },
    {
      title: `${primary.name} + ${secondary.name} bundle`,
      type: 'bundle',
      details: `Bundle ${primary.name} with ${secondary.name} for ₹${bundlePrice} instead of ₹${Number(primary.price) + Number(secondary.price)}.`,
      suggestedDiscountPercent: 10,
      estimatedMarginAfterOffer: marginAt(bundlePrice, (Number(primary.cost) || 0) + (Number(secondary.cost) || 0), 0),
      bestFor: 'Groups and study breaks',
      risk: 'Only worth it when both items are already prepped daily.',
      productId: primary.id,
    },
    {
      title: 'Comeback chai card',
      type: 'loyalty',
      details: `Buy 4 ${primary.name} and get 1 ${secondary.name} free.`,
      suggestedDiscountPercent: 0,
      estimatedMarginAfterOffer: marginAt(primary.price, primary.cost, 0),
      bestFor: 'Repeat customers',
      risk: 'Track redemptions manually for the first month.',
      productId: primary.id,
    },
  ];
  return { offers, source: 'fallback' };
}

export function improvementsFallback({ campaign, metrics, source = 'fallback' }) {
  const totals = metrics.totals;
  const ctr = metrics.ctr;
  const conv = metrics.conversionRate;
  const bestDay = [...metrics.daily].sort((a, b) => b.revenue - a.revenue)[0];
  const insights = [
    `CTR was ${pct(ctr)} against a 1-3% benchmark${ctr < 0.01 ? ' — the creative is not stopping the scroll' : ''}.`,
    `Conversion rate was ${pct(conv)}; ${conv < 0.02 ? 'the offer or the landing step is leaking interest' : 'the offer is converting reasonably well'}.`,
    bestDay
      ? `Best day was ${bestDay.date} with ₹${Math.round(bestDay.revenue)} revenue from ${bestDay.clicks} clicks.`
      : 'No daily data was recorded for this campaign.',
    `ROI was ${(metrics.roi * 100).toFixed(0)}% on ₹${Math.round(totals.spend)} spend.`,
  ];
  const actions = [
    {
      title: 'Replace the first line of the caption',
      why: `A ${pct(ctr)} CTR means people see it and keep scrolling. Lead with the product and price instead of a greeting.`,
      impact: 'high',
    },
    {
      title: 'Make the next step obvious',
      why: `Only ${pct(conv)} of clicks converted. Put one instruction and one link or counter line on every post.`,
      impact: 'high',
    },
    {
      title: 'Retarget everyone who clicked',
      why: `There were ${totals.clicks} clicks but only ${totals.conversions} conversions — a warm audience exists already.`,
      impact: 'med',
    },
    {
      title: 'Test one new time slot',
      why: bestDay
        ? `Your best day was ${bestDay.date}; repeat that posting time for the next week and compare.`
        : 'Post at lunch and again at 7 pm for one week, then keep the better slot.',
      impact: 'med',
    },
  ];
  return {
    summary: `“${campaign.title}” reached ${totals.impressions.toLocaleString('en-IN')} impressions and earned ${totals.conversions} conversions. CTR was ${pct(ctr)} and conversion rate ${pct(conv)} — below the healthy range, so the quick wins are message clarity and a sharper offer.`,
    insights,
    actions,
    source,
  };
}

const ONE_MOVE_MAP = {
  consistency: {
    type: 'content',
    title: (event) => (event ? `Post a ${event.name} teaser today` : 'Post one product photo today'),
    why: 'Posting is the fastest way to lift reach, and your consistency score is the weakest area.',
    minutes: 10,
    impact: 'high',
  },
  activity: {
    type: 'campaign',
    title: () => 'Start a 7-day mini campaign',
    why: 'No campaign is pushing demand right now, so even a small plan beats waiting.',
    minutes: 15,
    impact: 'high',
  },
  ctr: {
    type: 'poster',
    title: (event, product) => `Turn ${product || 'your best seller'} into a scroll-stopping poster`,
    why: 'People are seeing your content but not clicking; a sharper visual with the price on it fixes that.',
    minutes: 10,
    impact: 'high',
  },
  conversion: {
    type: 'offer',
    title: (event, product) => `Test a clean offer on ${product || 'your best seller'}`,
    why: 'Clicks are leaking before purchase; one clear offer is the quickest way to convert them.',
    minutes: 15,
    impact: 'high',
  },
  repeat: {
    type: 'campaign',
    title: () => 'Send a comeback message to past customers',
    why: 'Repeat visits are the cheapest revenue you can unlock this week.',
    minutes: 15,
    impact: 'high',
  },
  margin: {
    type: 'offer',
    title: () => 'Build a margin-safe bundle',
    why: 'Your offers are close to the edge; a bundle protects profit while still feeling generous.',
    minutes: 15,
    impact: 'med',
  },
};

export function oneMoveFallback({ business, products, weakest, event }) {
  const primary = products[0];
  const base = ONE_MOVE_MAP[weakest.key] || ONE_MOVE_MAP.consistency;
  const actionType = base.type;
  const prefill = {
    platform: business.platforms?.includes('instagram') ? 'instagram' : business.platforms?.[0] || 'instagram',
    goal: actionType === 'campaign' ? 'footfall' : 'sales',
    productIds: primary ? [primary.id] : [],
    productId: primary?.id,
    discountPercent: weakest.key === 'margin' ? 5 : 10,
    occasion: event?.name || null,
    segment: business.type === 'café' ? 'College students nearby' : 'Past customers',
  };
  return {
    title: base.title(event, primary?.name),
    why: event
      ? `${base.why} ${event.name} is ${event.daysAway === 0 ? 'today' : `in ${event.daysAway} days`}, so timing helps.`
      : base.why,
    minutes: base.minutes,
    impact: base.impact,
    action: { type: actionType, prefill },
    source: 'fallback',
  };
}

const OCCASIONS = [
  'diwali',
  'holi',
  'christmas',
  'new year',
  'eid',
  'exam',
  'monsoon',
  'wedding',
  'valentine',
  'rakhi',
  'onam',
  'pongal',
];

export function voiceBriefFallback({ text, language, products, business }) {
  const lower = text.toLowerCase();
  const matched = products.filter((product) => lower.includes(product.name.toLowerCase().split(' ')[0]));
  const occasionWord = OCCASIONS.find((word) => lower.includes(word));
  let goal = 'awareness';
  if (/footfall|walk[- ]?in|college|student|crowd/.test(lower)) goal = 'footfall';
  else if (/repeat|loyal|regular|come back/.test(lower)) goal = 'retention';
  else if (/sale|sell|offer|discount|combo|bogo|deal/.test(lower)) goal = 'sales';
  const segment = /college|student/.test(lower)
    ? 'College students nearby'
    : /family|families/.test(lower)
      ? 'Local families'
      : /office|professional/.test(lower)
        ? 'Young professionals'
        : /regular|loyal/.test(lower)
          ? 'Repeat customers'
          : 'Local customers';
  return {
    goal,
    segment,
    productHints: matched.length ? matched.map((p) => p.name) : products.slice(0, 2).map((p) => p.name),
    offerIdea: /combo/.test(lower)
      ? 'A combo deal around the mentioned products'
      : /discount|off|percent|%/.test(lower)
        ? 'A small percentage discount with a clear end date'
        : 'A two-item bundle at a simple round price',
    channels: lower.includes('whatsapp')
      ? ['whatsapp']
      : business.platforms?.length
        ? business.platforms
        : ['instagram', 'whatsapp'],
    occasion: occasionWord ? occasionWord.replace(/\b\w/g, (c) => c.toUpperCase()) : null,
    language: language || business.language || 'en',
    source: 'fallback',
  };
}

export function digestFallback({ numbers, campaigns }) {
  const best = [...campaigns].filter((c) => c.metricDays > 0).sort((a, b) => b.revenue - a.revenue)[0];
  const worst = [...campaigns].filter((c) => c.metricDays > 0).sort((a, b) => a.ctr - b.ctr)[0];
  return {
    headline:
      numbers.roi > 0
        ? 'A week with real revenue — now sharpen the clicks'
        : 'A quiet week — one small push will move it',
    worked: best
      ? `${best.title} earned ₹${Math.round(best.revenue)} with a ${(best.ctr * 100).toFixed(1)}% CTR.`
      : 'No campaign has numbers yet, so the dashboard is still warming up.',
    flopped:
      worst && worst.ctr < 0.015
        ? `${worst.title} only clicked through at ${(worst.ctr * 100).toFixed(2)}%; the opening line needs work.`
        : 'Nothing flopped badly this week.',
    tryNext: 'Post one price-led combo on Friday at 6 pm and check clicks after 48 hours.',
    source: 'fallback',
  };
}

const MARKETING_WORDS =
  /campaign|post|offer|discount|sale|customer|instagram|whatsapp|content|reach|click|revenue|profit|promo|week|improve|underperform|ad\b|market|audience|segment|caption|poster|budget|follow|engagement|convert/i;

export function coachFallback({ question, context }) {
  if (!MARKETING_WORDS.test(question)) {
    return {
      answer:
        'I can only help with your marketing — posts, offers, campaigns and what your customer data shows. Ask me what to post next or why a campaign underperformed. Next step: try “What should I post tomorrow?”',
      source: 'fallback',
    };
  }
  const weakest = context.score?.weakest ||
    context.weakest || {
      label: 'Ad CTR',
      score: 40,
      hint: 'Check which posts get clicks and lead with the price.',
    };
  const product = context.products?.[0]?.name || 'your best seller';
  return {
    answer: `Looking at your data, the weakest area is ${weakest.label} at ${weakest.score}/100. ${weakest.hint} The fastest fix is one focused post about ${product} with the price in the first line, then check clicks after 48 hours. Next step: open Content Studio and generate one post for ${product} today.`,
    source: 'fallback',
  };
}

import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  ExternalLink,
  Mic,
  MicOff,
  Sparkles,
  Wand2,
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card, { CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge, { AIBadge } from '../components/ui/Badge.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { CardSkeleton } from '../components/ui/Skeleton.jsx';
import { Checkbox, Field, Input, Segmented, Select, Textarea } from '../components/ui/Fields.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useSpeech } from '../hooks/useSpeech.js';
import * as productApi from '../api/business.js';
import * as aiApi from '../api/ai.js';
import * as campaignApi from '../api/campaigns.js';
import { addDaysInput, inr, todayInput } from '../utils/format.js';

const STEPS = ['Goal', 'Ideas', 'Offer', 'Content', 'Save'];
const GOALS = [
  { value: 'sales', label: 'Sales' },
  { value: 'footfall', label: 'Footfall' },
  { value: 'awareness', label: 'Awareness' },
  { value: 'retention', label: 'Retention' },
];
const LANGUAGES = [
  { value: 'en', label: 'English', speech: 'en-IN' },
  { value: 'hi', label: 'हिन्दी', speech: 'hi-IN' },
  { value: 'kn', label: 'ಕನ್ನಡ', speech: 'kn-IN' },
  { value: 'ur', label: 'اردو', speech: 'ur-IN' },
  { value: 'hinglish', label: 'Hinglish', speech: 'hi-IN' },
];

export default function Planner() {
  const { business } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const prefill = location.state?.prefill || {};

  const [step, setStep] = useState(1);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [selected, setSelected] = useState(prefill.productIds || []);
  const [goal, setGoal] = useState(prefill.goal || 'sales');
  const [budget, setBudget] = useState(business?.monthlyBudget || 3000);
  const [occasion, setOccasion] = useState(prefill.occasion || '');
  const [segment, setSegment] = useState(prefill.segment || '');
  const [language, setLanguage] = useState(prefill.language || business?.language || 'en');
  const initialized = useRef(false);

  const [ideas, setIdeas] = useState(null);
  const [ideasLoading, setIdeasLoading] = useState(false);
  const [ideasError, setIdeasError] = useState('');
  const [campaignIdea, setCampaignIdea] = useState(null);

  const [offers, setOffers] = useState(null);
  const [offersLoading, setOffersLoading] = useState(false);
  const [offersError, setOffersError] = useState('');
  const [offer, setOffer] = useState(null);

  const [channels, setChannels] = useState(prefill.platform ? [prefill.platform] : []);
  const [content, setContent] = useState(
    prefill.savedPost
      ? [{ ...prefill.savedPost, platform: prefill.savedPost.platform || prefill.platform || 'instagram' }]
      : []
  );
  const [contentLoading, setContentLoading] = useState(false);
  const [contentError, setContentError] = useState('');

  const [voiceText, setVoiceText] = useState('');
  const [voiceBrief, setVoiceBrief] = useState(null);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [speechLanguage, setSpeechLanguage] = useState(prefill.language || business?.language || 'en');
  const speech = useSpeech(LANGUAGES.find((item) => item.value === speechLanguage)?.speech || 'en-IN');

  const [form, setForm] = useState({
    title: prefill.title || '',
    startDate: prefill.startDate || todayInput(),
    endDate: prefill.endDate || addDaysInput(14),
    budget: prefill.budget || business?.monthlyBudget || 3000,
    status: 'draft',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    productApi
      .listProducts()
      .then((rows) => {
        setProducts(rows);
        if (!initialized.current) {
          initialized.current = true;
          if (!selected.length && rows.length) {
            const featured = rows.filter((product) => product.isFeatured).slice(0, 2);
            setSelected((featured.length ? featured : [rows[0]]).map((product) => product.id));
          }
        }
      })
      .catch((requestError) => toast.error(requestError.message))
      .finally(() => setProductsLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (speech.transcript) setVoiceText(speech.transcript);
  }, [speech.transcript]);

  const fetchIdeas = async () => {
    setIdeasLoading(true);
    setIdeasError('');
    try {
      const data = await aiApi.campaigns({
        productIds: selected,
        goal,
        budget: Number(budget),
        occasion: occasion || null,
      });
      setIdeas(data);
      if (data.campaigns?.length) {
        setCampaignIdea((current) => current || data.campaigns[0]);
      }
    } catch (requestError) {
      setIdeasError(requestError.message);
    } finally {
      setIdeasLoading(false);
    }
  };

  const fetchOffers = async () => {
    setOffersLoading(true);
    setOffersError('');
    try {
      const data = await aiApi.offers({
        productIds: selected,
        goal,
        segment: campaignIdea?.targetSegment || segment,
        language,
      });
      setOffers(data);
      if (data.offers?.length) setOffer((current) => current || data.offers[0]);
    } catch (requestError) {
      setOffersError(requestError.message);
    } finally {
      setOffersLoading(false);
    }
  };

  useEffect(() => {
    if (step === 2 && !ideas && !ideasLoading) fetchIdeas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    if (step === 3 && !offers && !offersLoading) fetchOffers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    if (step === 4 && !channels.length && campaignIdea?.channels?.length) setChannels(campaignIdea.channels);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    if (campaignIdea && !form.title) {
      setForm((current) => ({
        ...current,
        title: campaignIdea.title,
        endDate: addDaysInput(campaignIdea.durationDays || 14),
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaignIdea]);

  const toggleProduct = (id) =>
    setSelected((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));

  const buildBrief = async () => {
    if (!voiceText.trim()) {
      toast.error('Say or type a short brief first.');
      return;
    }
    setVoiceLoading(true);
    try {
      const data = await aiApi.voiceBrief({ text: voiceText, language: speechLanguage });
      setVoiceBrief(data);
      if (data.goal) setGoal(data.goal);
      if (data.segment) setSegment(data.segment);
      if (data.occasion) setOccasion(data.occasion);
      if (data.language) setLanguage(data.language);
      if (data.matchedProductIds?.length) setSelected(data.matchedProductIds);
      toast.success('Brief turned into a campaign setup.');
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setVoiceLoading(false);
    }
  };

  const generateContent = async () => {
    if (!channels.length) {
      toast.error('Pick at least one channel.');
      return;
    }
    setContentLoading(true);
    setContentError('');
    try {
      const results = await Promise.all(
        channels.map(async (channel) => {
          const data = await aiApi.content({ productIds: selected, platform: channel, goal, variants: 1, language });
          const post = data.posts[0];
          return {
            platform: channel,
            caption: post.caption,
            hashtags: post.hashtags,
            cta: post.cta,
            source: data.source,
          };
        })
      );
      setContent(results);
    } catch (requestError) {
      setContentError(requestError.message);
    } finally {
      setContentLoading(false);
    }
  };

  const canNext = () => {
    if (step === 1) return selected.length > 0;
    if (step === 2) return Boolean(campaignIdea);
    if (step === 3) return true;
    if (step === 4) return content.length > 0;
    return true;
  };

  const next = () => {
    if (!canNext()) {
      toast.error(
        step === 1 ? 'Pick at least one product.' : step === 2 ? 'Pick one campaign idea.' : 'Generate content first.'
      );
      return;
    }
    setStep((current) => Math.min(5, current + 1));
  };

  const saveCampaign = async () => {
    if (!campaignIdea) return;
    if (!form.title.trim() || !form.startDate || !form.endDate) {
      toast.error('Add a title and both dates.');
      return;
    }
    if (form.endDate < form.startDate) {
      toast.error('End date must be after the start date.');
      return;
    }
    setSaving(true);
    try {
      const saved = await campaignApi.create({
        title: form.title.trim(),
        goal,
        productIds: selected,
        segment: campaignIdea.targetSegment || segment,
        offer: offer
          ? {
              type: offer.type,
              value: offer.suggestedDiscountPercent,
              description: offer.details,
              estimatedMarginAfterOffer: offer.estimatedMarginAfterOffer,
            }
          : null,
        channels,
        startDate: form.startDate,
        endDate: form.endDate,
        budget: Number(form.budget) || 0,
        status: form.status,
        content: content.map(({ platform, caption, hashtags, cta }) => ({ platform, caption, hashtags, cta })),
        aiRationale: campaignIdea.rationale,
      });
      toast.success('Campaign saved.');
      navigate(`/campaigns/${saved.id}`);
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  if (productsLoading) {
    return (
      <div className="space-y-4">
        <CardSkeleton />
        <CardSkeleton lines={5} />
      </div>
    );
  }

  if (!products.length) {
    return (
      <>
        <PageHeader
          eyebrow="Campaign planner"
          title="Plan your first campaign"
          description="Add products first, then MarketMate can build a plan around them."
        />
        <EmptyState
          title="No products yet"
          description="A campaign needs something to sell. Add a product and come back."
          action={<Button onClick={() => navigate('/products')}>Add a product</Button>}
        />
      </>
    );
  }

  const marginLow = offer?.estimatedMarginAfterOffer != null && Number(offer.estimatedMarginAfterOffer) < 10;

  return (
    <div>
      <PageHeader
        eyebrow="Campaign planner"
        title="Build a campaign that fits your budget"
        description="Five steps. Every choice is checked against your products and margins."
      />

      <div className="no-scrollbar mb-6 flex w-full min-w-0 items-center gap-1 overflow-x-auto overscroll-x-contain pb-1">
        {STEPS.map((label, index) => {
          const number = index + 1;
          const active = number === step;
          const done = number < step;
          return (
            <div key={label} className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!done && !active}
                onClick={() => done && setStep(number)}
                className={`relative flex items-center gap-2 rounded-full px-3.5 py-1.5 transition ${
                  active
                    ? 'bg-accent-soft text-accent-text'
                    : done
                      ? 'cursor-pointer text-good hover:bg-good-soft/60'
                      : 'cursor-default text-ink-3'
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-micro font-bold ${
                    active ? 'bg-accent text-white' : done ? 'bg-good text-white' : 'bg-surface-2'
                  }`}
                >
                  {done ? <Check size={12} /> : number}
                </span>
                <span className="whitespace-nowrap text-small font-medium">{label}</span>
              </button>
              {index < STEPS.length - 1 && (
                <span
                  className={`h-0.5 w-5 rounded-full transition-colors ${done ? 'bg-good/50' : 'bg-line'}`}
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
      </div>

      <motion.div
        key={step}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.2, 0.7, 0.2, 1] }}
      >
        {step === 1 && (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <Card>
              <CardHeader
                eyebrow="Step 1"
                title="What should this campaign do?"
                subtitle="Pick the goal, products and a realistic budget."
              />
              <div className="space-y-5">
                <div>
                  <p className="mb-2 text-small font-medium text-ink-2">Goal</p>
                  <Segmented options={GOALS} value={goal} onChange={setGoal} ariaLabel="Campaign goal" />
                </div>
                <div>
                  <p className="mb-2 text-small font-medium text-ink-2">Products to promote</p>
                  <div className="grid max-h-64 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                    {products.map((product) => (
                      <Checkbox
                        key={product.id}
                        label={product.name}
                        description={`${inr(product.price)}${product.cost != null ? ` · ${Math.round(((product.price - product.cost) / product.price) * 100)}% margin` : ''}`}
                        checked={selected.includes(product.id)}
                        onChange={() => toggleProduct(product.id)}
                      />
                    ))}
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Budget (₹)">
                    {(id) => (
                      <Input
                        id={id}
                        type="number"
                        min="0"
                        step="100"
                        value={budget}
                        onChange={(event) => setBudget(event.target.value)}
                      />
                    )}
                  </Field>
                  <Field label="Campaign language">
                    {(id) => (
                      <Select id={id} value={language} onChange={(event) => setLanguage(event.target.value)}>
                        {LANGUAGES.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                    )}
                  </Field>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Occasion (optional)">
                    {(id) => (
                      <Input
                        id={id}
                        value={occasion}
                        onChange={(event) => setOccasion(event.target.value)}
                        placeholder="Christmas, exam week…"
                      />
                    )}
                  </Field>
                  <Field label="Who is it for? (optional)">
                    {(id) => (
                      <Input
                        id={id}
                        value={segment}
                        onChange={(event) => setSegment(event.target.value)}
                        placeholder="College students nearby"
                      />
                    )}
                  </Field>
                </div>
              </div>
            </Card>

            <Card variant="hero" className="self-start">
              <CardHeader
                eyebrow="Voice brief"
                title="Dictate your campaign"
                subtitle="Speak in Hindi, Kannada, Urdu, Hinglish or English."
              />
              <Field label="Voice language">
                {(id) => (
                  <Select id={id} value={speechLanguage} onChange={(event) => setSpeechLanguage(event.target.value)}>
                    {LANGUAGES.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>

              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant={speech.listening ? 'danger' : 'secondary'}
                  onClick={speech.listening ? speech.stop : speech.start}
                >
                  {speech.listening ? <MicOff size={17} /> : <Mic size={17} />}
                  {speech.listening ? 'Stop listening' : 'Speak a brief'}
                </Button>
                {!speech.supported && (
                  <span className="self-center text-small text-ink-3">Voice not supported — type below.</span>
                )}
              </div>

              {speech.error && <p className="mt-2 text-small text-warn">{speech.error}</p>}
              {speech.listening && (
                <div className="mt-2.5 flex items-center gap-2 rounded-md bg-accent-soft px-3 py-2 text-small font-medium text-accent-text">
                  <span className="flex h-4 items-end gap-0.5" aria-hidden="true">
                    <span className="h-2 w-0.5 animate-pulse rounded-full bg-accent" />
                    <span className="h-4 w-0.5 animate-pulse rounded-full bg-accent [animation-delay:120ms]" />
                    <span className="h-3 w-0.5 animate-pulse rounded-full bg-accent [animation-delay:240ms]" />
                    <span className="h-4 w-0.5 animate-pulse rounded-full bg-accent [animation-delay:80ms]" />
                  </span>
                  Listening… speak naturally.
                </div>
              )}

              <Field
                label="Your brief (editable)"
                className="mt-3"
                helper="Example: Diwali ke liye college students ko combo offer chahiye."
              >
                {(id) => (
                  <Textarea
                    id={id}
                    rows={3}
                    value={voiceText}
                    onChange={(event) => setVoiceText(event.target.value)}
                    placeholder="Diwali ke liye college students ko combo offer chahiye"
                  />
                )}
              </Field>
              <Button
                type="button"
                className="mt-3 w-full"
                variant="secondary"
                onClick={buildBrief}
                loading={voiceLoading}
              >
                <Wand2 size={17} /> Turn brief into a plan
              </Button>

              {voiceBrief && (
                <div className="mt-4 rounded-md border border-line bg-surface-2 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-micro font-medium uppercase text-ink-3">Understood</p>
                    <AIBadge source={voiceBrief.source} />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Badge tone="accent">{voiceBrief.goal}</Badge>
                    <Badge>{voiceBrief.segment}</Badge>
                    {voiceBrief.occasion && <Badge tone="info">{voiceBrief.occasion}</Badge>}
                    {voiceBrief.channels?.map((channel) => (
                      <Badge key={channel} tone="neutral">
                        {channel}
                      </Badge>
                    ))}
                  </div>
                  <p className="mt-2 text-small text-ink-2">Offer idea: {voiceBrief.offerIdea}</p>
                </div>
              )}
            </Card>
          </div>
        )}

        {step === 2 && (
          <div>
            <CardHeader
              eyebrow="Step 2"
              title="Three ways to run this"
              subtitle="Pick one. Each idea fits the budget you set."
              action={
                <Button variant="ghost" size="sm" onClick={fetchIdeas} loading={ideasLoading}>
                  Refresh ideas
                </Button>
              }
            />
            {ideasError && (
              <div className="mb-3 flex items-center justify-between gap-3 rounded-md border border-bad/30 bg-bad-soft px-4 py-3 text-small text-bad">
                {ideasError}
                <Button size="sm" variant="ghost" onClick={fetchIdeas}>
                  Retry
                </Button>
              </div>
            )}
            {ideasLoading && (
              <div className="grid gap-4 md:grid-cols-3">
                <CardSkeleton lines={5} />
                <CardSkeleton lines={5} />
                <CardSkeleton lines={5} />
              </div>
            )}
            {!ideasLoading && ideas && (
              <div className="grid gap-4 md:grid-cols-3">
                {ideas.campaigns.map((idea, index) => {
                  const active = campaignIdea?.title === idea.title;
                  return (
                    <Card
                      key={`${idea.title}-${index}`}
                      className={`flex flex-col ${active ? 'border-accent ring-2 ring-accent/20' : 'cursor-pointer hover:border-accent/40'}`}
                      onClick={() => setCampaignIdea(idea)}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <AIBadge source={ideas.source} />
                        {active && (
                          <Badge tone="accent">
                            <Check size={12} /> Selected
                          </Badge>
                        )}
                      </div>
                      <h3 className="mt-3 text-h3 font-semibold text-ink">{idea.title}</h3>
                      <p className="mt-1 text-small text-ink-2">{idea.targetSegment}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <Badge>{idea.durationDays} days</Badge>
                        {idea.channels?.map((channel) => (
                          <Badge key={channel} tone="info">
                            {channel}
                          </Badge>
                        ))}
                      </div>
                      <ul className="mt-3 flex-1 space-y-1.5 text-small text-ink-2">
                        {(idea.contentIdeas || []).map((contentIdea) => (
                          <li key={contentIdea} className="flex gap-1.5">
                            <span className="text-accent">•</span> {contentIdea}
                          </li>
                        ))}
                      </ul>
                      <p className="mt-3 rounded-md bg-surface-2 px-3 py-2 text-small text-ink-2">
                        {idea.expectedOutcome}
                      </p>
                      <p className="mt-2 text-small text-ink-3">{idea.rationale}</p>
                      <Button
                        type="button"
                        variant={active ? 'primary' : 'secondary'}
                        size="sm"
                        className="mt-3 w-full"
                        onClick={(event) => {
                          event.stopPropagation();
                          setCampaignIdea(idea);
                        }}
                      >
                        {active ? 'Selected' : 'Choose this angle'}
                      </Button>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div>
            <CardHeader
              eyebrow="Step 3"
              title="An offer that protects your margin"
              subtitle="Every number below is a suggestion — check the margin before launching."
              action={
                <Button variant="ghost" size="sm" onClick={fetchOffers} loading={offersLoading}>
                  Refresh offers
                </Button>
              }
            />
            {offersError && (
              <div className="mb-3 flex items-center justify-between gap-3 rounded-md border border-bad/30 bg-bad-soft px-4 py-3 text-small text-bad">
                {offersError}
                <Button size="sm" variant="ghost" onClick={fetchOffers}>
                  Retry
                </Button>
              </div>
            )}
            {offersLoading && (
              <div className="grid gap-4 md:grid-cols-3">
                <CardSkeleton lines={5} />
                <CardSkeleton lines={5} />
                <CardSkeleton lines={5} />
              </div>
            )}
            {!offersLoading && offers && (
              <>
                <div className="grid gap-4 md:grid-cols-3">
                  {offers.offers.map((item, index) => {
                    const active = offer?.title === item.title;
                    const low = item.estimatedMarginAfterOffer != null && Number(item.estimatedMarginAfterOffer) < 10;
                    const simulatorHref = `/simulator?productId=${encodeURIComponent(selected[0] || item.productId || '')}&discount=${item.suggestedDiscountPercent || 0}`;
                    return (
                      <Card
                        key={`${item.title}-${index}`}
                        className={`flex flex-col ${active ? 'border-accent ring-2 ring-accent/20' : ''}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge tone="neutral">{item.type}</Badge>
                          {active && (
                            <Badge tone="accent">
                              <Check size={12} /> Selected
                            </Badge>
                          )}
                        </div>
                        <h3 className="mt-3 text-h3 font-semibold text-ink">{item.title}</h3>
                        <p className="mt-1 text-small text-ink-2">{item.details}</p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {item.suggestedDiscountPercent > 0 && (
                            <Badge tone="info">{item.suggestedDiscountPercent}% off</Badge>
                          )}
                          <Badge tone={low ? 'bad' : 'good'}>
                            {item.estimatedMarginAfterOffer == null
                              ? 'Margin unknown'
                              : `${item.estimatedMarginAfterOffer}% margin`}
                          </Badge>
                        </div>
                        <p className="mt-2 text-small text-ink-3">Best for: {item.bestFor}</p>
                        <p className="mt-1 flex-1 text-small text-ink-3">Risk: {item.risk}</p>
                        <div className="mt-3 flex flex-col gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant={active ? 'primary' : 'secondary'}
                            onClick={() => setOffer(item)}
                          >
                            {active ? 'Selected offer' : 'Use this offer'}
                          </Button>
                          <Button
                            as="a"
                            href={simulatorHref}
                            target="_blank"
                            rel="noreferrer"
                            size="sm"
                            variant="ghost"
                          >
                            Open in simulator <ExternalLink size={14} />
                          </Button>
                        </div>
                      </Card>
                    );
                  })}
                </div>
                {marginLow && (
                  <div
                    className="mt-4 flex items-start gap-2 rounded-md border border-warn/30 bg-warn-soft px-4 py-3 text-small text-warn"
                    role="alert"
                  >
                    <AlertTriangle size={17} className="mt-0.5 shrink-0" />
                    This offer pushes the margin below 10%. Consider a smaller discount or a bundle before launching.
                  </div>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setOffer(null);
                      setStep(4);
                    }}
                  >
                    Skip the offer
                  </Button>
                  <p className="text-small text-ink-3">You can add an offer later in the campaign detail.</p>
                </div>
              </>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <Card>
              <CardHeader
                eyebrow="Step 4"
                title="Write the posts"
                subtitle="Pick channels, then generate one ready-to-post caption for each."
              />
              <div className="flex flex-wrap gap-2">
                {['instagram', 'whatsapp', 'facebook', 'x'].map((channel) => (
                  <label
                    key={channel}
                    className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border px-3 text-small font-medium capitalize transition ${
                      channels.includes(channel)
                        ? 'border-accent/40 bg-accent-soft text-accent'
                        : 'border-line bg-surface text-ink-2'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-[var(--accent)]"
                      checked={channels.includes(channel)}
                      onChange={() =>
                        setChannels((current) =>
                          current.includes(channel)
                            ? current.filter((value) => value !== channel)
                            : [...current, channel]
                        )
                      }
                    />
                    {channel}
                  </label>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Button type="button" onClick={generateContent} loading={contentLoading}>
                  <Sparkles size={17} /> Generate content
                </Button>
                {content.length > 0 && (
                  <Badge tone="good">
                    <Check size={12} /> {content.length} ready
                  </Badge>
                )}
                <span className="text-small text-ink-3">
                  Goal: {goal} · Tone: {business?.tone} · {LANGUAGES.find((l) => l.value === language)?.label}
                </span>
              </div>
              {contentError && <p className="mt-3 text-small text-bad">{contentError}</p>}
            </Card>

            {contentLoading && (
              <div className="grid gap-4 md:grid-cols-2">
                <CardSkeleton lines={4} />
                <CardSkeleton lines={4} />
              </div>
            )}

            {!contentLoading && content.length === 0 && (
              <EmptyState title="No content yet" description="Choose at least one channel and generate captions." />
            )}

            {!contentLoading && content.length > 0 && (
              <div className="grid gap-4 md:grid-cols-2">
                {content.map((post, index) => (
                  <Card key={`${post.platform}-${index}`}>
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="info" className="capitalize">
                        {post.platform}
                      </Badge>
                      <Button variant="ghost" size="sm" onClick={generateContent}>
                        Regenerate
                      </Button>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap text-body text-ink">{post.caption}</p>
                    {post.hashtags?.length > 0 && (
                      <p className="mt-2 text-small text-info">{post.hashtags.join(' ')}</p>
                    )}
                    <p className="mt-2 text-small text-ink-2">
                      <span className="font-medium text-ink">CTA:</span> {post.cta}
                    </p>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 5 && (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <Card>
              <CardHeader
                eyebrow="Step 5"
                title="Name it and set the dates"
                subtitle="Everything is saved as a draft unless you choose to start now."
              />
              <div className="space-y-4">
                <Field label="Campaign title">
                  {(id) => (
                    <Input
                      id={id}
                      required
                      value={form.title}
                      onChange={(event) => setForm({ ...form, title: event.target.value })}
                    />
                  )}
                </Field>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Start date">
                    {(id) => (
                      <Input
                        id={id}
                        type="date"
                        value={form.startDate}
                        onChange={(event) => setForm({ ...form, startDate: event.target.value })}
                      />
                    )}
                  </Field>
                  <Field label="End date">
                    {(id) => (
                      <Input
                        id={id}
                        type="date"
                        value={form.endDate}
                        onChange={(event) => setForm({ ...form, endDate: event.target.value })}
                      />
                    )}
                  </Field>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Budget (₹)">
                    {(id) => (
                      <Input
                        id={id}
                        type="number"
                        min="0"
                        step="100"
                        value={form.budget}
                        onChange={(event) => setForm({ ...form, budget: event.target.value })}
                      />
                    )}
                  </Field>
                  <Field label="Status">
                    {(id) => (
                      <Select
                        id={id}
                        value={form.status}
                        onChange={(event) => setForm({ ...form, status: event.target.value })}
                      >
                        <option value="draft">Save as draft</option>
                        <option value="active">Start now</option>
                      </Select>
                    )}
                  </Field>
                </div>
                {form.startDate && form.endDate && form.endDate < form.startDate && (
                  <p className="text-small text-bad" role="alert">
                    End date must be after the start date.
                  </p>
                )}
              </div>
            </Card>

            <Card className="self-start">
              <CardHeader eyebrow="Review" title="What gets saved" />
              <dl className="space-y-3 text-small">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-3">Angle</dt>
                  <dd className="text-right font-medium text-ink">{campaignIdea?.title}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-3">Goal</dt>
                  <dd className="font-medium capitalize text-ink">{goal}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-3">Products</dt>
                  <dd className="text-right font-medium text-ink">
                    {products
                      .filter((product) => selected.includes(product.id))
                      .map((product) => product.name)
                      .join(', ')}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-3">Offer</dt>
                  <dd className="text-right font-medium text-ink">{offer ? offer.title : 'No offer'}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-3">Channels</dt>
                  <dd className="text-right font-medium capitalize text-ink">{channels.join(', ') || 'None'}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-3">Content</dt>
                  <dd className="font-medium text-ink">
                    {content.length} post{content.length === 1 ? '' : 's'}
                  </dd>
                </div>
              </dl>
              <div className="mt-4 rounded-md bg-surface-2 px-3 py-2 text-small text-ink-2">
                <Clock size={14} className="mr-1 inline" /> You can edit or add metrics after saving.
              </div>
            </Card>
          </div>
        )}
      </motion.div>

      {/* pr clears the floating coach button on phones so Next is always tappable. */}
      <div className="sticky bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-20 mt-5 flex items-center justify-between gap-3 rounded-lg border border-line bg-surface/95 p-3 pr-[4.25rem] shadow-s2 backdrop-blur lg:bottom-0 lg:pr-3">
        <Button
          variant="ghost"
          onClick={() => setStep((current) => Math.max(1, current - 1))}
          disabled={step === 1 || saving}
        >
          <ArrowLeft size={17} /> Back
        </Button>
        <p className="hidden text-small text-ink-3 sm:block">
          Step {step} of 5 · {STEPS[step - 1]}
        </p>
        {step < 5 ? (
          <Button onClick={next}>
            Next <ArrowRight size={17} />
          </Button>
        ) : (
          <Button onClick={saveCampaign} loading={saving}>
            <Check size={17} /> Save campaign
          </Button>
        )}
      </div>
    </div>
  );
}

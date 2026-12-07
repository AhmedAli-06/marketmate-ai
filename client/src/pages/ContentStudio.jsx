import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Instagram,
  Megaphone,
  MessageCircle,
  RefreshCw,
  Share2,
  Sparkles,
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card, { CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import { AIBadge } from '../components/ui/Badge.jsx';
import CopyButton from '../components/ui/CopyButton.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { CardSkeleton } from '../components/ui/Skeleton.jsx';
import { Checkbox, Field, Segmented, Select } from '../components/ui/Fields.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import * as productApi from '../api/business.js';
import * as aiApi from '../api/ai.js';
import { inr } from '../utils/format.js';

const PLATFORMS = [
  { value: 'instagram', label: 'Instagram', icon: Instagram },
  { value: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { value: 'facebook', label: 'Facebook', icon: Share2 },
  { value: 'x', label: 'X', icon: Megaphone },
];

const GOALS = ['sales', 'awareness', 'footfall', 'retention'];
const TONES = ['friendly', 'professional', 'playful', 'premium'];
const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी' },
  { value: 'kn', label: 'ಕನ್ನಡ' },
  { value: 'ur', label: 'اردو' },
  { value: 'hinglish', label: 'Hinglish' },
];

const PLATFORM_ICON = { instagram: Instagram, whatsapp: MessageCircle, facebook: Share2, x: Megaphone };

export default function ContentStudio() {
  const { business } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const prefill = location.state?.prefill || {};
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState(prefill.productIds || []);
  const [platform, setPlatform] = useState(prefill.platform || 'instagram');
  const [goal, setGoal] = useState(prefill.goal || 'sales');
  const [tone, setTone] = useState(prefill.tone || business?.tone || 'friendly');
  const [language, setLanguage] = useState(prefill.language || business?.language || 'en');
  const [variants, setVariants] = useState(3);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [productsLoading, setProductsLoading] = useState(true);
  const initialized = useRef(false);

  useEffect(() => {
    productApi
      .listProducts()
      .then((rows) => {
        setProducts(rows);
        if (!initialized.current) {
          initialized.current = true;
          if (!selected.length && rows.length) {
            setSelected([(rows.find((product) => product.isFeatured) || rows[0]).id]);
          }
        }
      })
      .catch((requestError) => toast.error(requestError.message))
      .finally(() => setProductsLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleProduct = (id) =>
    setSelected((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));

  const generate = async (event) => {
    event?.preventDefault();
    if (!selected.length) {
      toast.error('Pick at least one product first.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await aiApi.content({ productIds: selected, platform, goal, tone, variants, language });
      setResult(data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const saveToCampaign = (post) => {
    navigate('/planner', {
      state: {
        prefill: {
          productIds: selected,
          goal,
          platform,
          tone,
          language,
          savedPost: post,
          title: `Content draft — ${products.find((product) => selected.includes(product.id))?.name || 'campaign'}`,
        },
      },
    });
  };

  if (productsLoading) {
    return (
      <div className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
        <CardSkeleton />
        <div className="grid gap-4">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (!products.length) {
    return (
      <>
        <PageHeader
          eyebrow="Content Studio"
          title="Write the first post"
          description="Add a product, then generate captions in your voice."
        />
        <EmptyState
          title="No products yet"
          description="MarketMate needs to know what you sell before it can write about it."
          action={
            <Button as={Link} to="/products">
              Add your first product <ArrowRight size={15} />
            </Button>
          }
        />
      </>
    );
  }

  const PlatformIcon = PLATFORM_ICON[platform] || Sparkles;

  return (
    <div>
      <PageHeader
        eyebrow="Content Studio"
        title="Platform-ready copy"
        description="Select products and channel to generate tailored captions in your brand voice and language."
      />

      <div className="grid items-start gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="min-w-0 lg:sticky lg:top-20">
          <CardHeader title="Brief configuration" eyebrow="Parameters" />
          <form onSubmit={generate} className="space-y-4">
            <div>
              <p className="mb-2 text-small font-medium text-ink-2">Products</p>
              <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                {products.map((product) => (
                  <Checkbox
                    key={product.id}
                    label={product.name}
                    description={`${inr(product.price)} · ${product.category || 'Product'}`}
                    checked={selected.includes(product.id)}
                    onChange={() => toggleProduct(product.id)}
                  />
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-small font-medium text-ink-2">Channel</p>
              <Segmented options={PLATFORMS} value={platform} onChange={setPlatform} ariaLabel="Platform" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Goal">
                {(id) => (
                  <Select id={id} value={goal} onChange={(event) => setGoal(event.target.value)}>
                    {GOALS.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Tone">
                {(id) => (
                  <Select id={id} value={tone} onChange={(event) => setTone(event.target.value)}>
                    {TONES.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>

            <Field label="Language">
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

            <div>
              <p className="mb-2 text-small font-medium text-ink-2">Variants</p>
              <Segmented options={[1, 2, 3]} value={variants} onChange={setVariants} ariaLabel="Variants" />
            </div>

            <Button type="submit" className="w-full" loading={loading}>
              Generate copy
            </Button>
          </form>
        </Card>

        <div className="min-w-0">
          {error && (
            <div
              className="mb-4 flex items-start justify-between gap-3 rounded-md border border-bad/30 bg-bad-soft px-4 py-3 text-small text-bad"
              role="alert"
            >
              <span className="flex items-start gap-2">
                <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
              </span>
              <Button size="sm" variant="ghost" onClick={generate}>
                Retry
              </Button>
            </div>
          )}

          {loading && (
            <div className="space-y-4">
              <CardSkeleton lines={4} />
              <CardSkeleton lines={4} />
            </div>
          )}

          {!loading && !result && (
            <EmptyState
              icon="spark"
              title="Ready when you are"
              description="Choose products and a channel on the left, then click Generate copy."
            />
          )}

          {!loading && result && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-h2 font-semibold text-ink">Generated drafts</h2>
                  <AIBadge source={result.source} />
                </div>
                <Button type="button" variant="secondary" size="sm" onClick={generate}>
                  <RefreshCw size={14} /> Regenerate
                </Button>
              </div>

              {result.posts.map((post, index) => (
                <Card key={index} className="p-0">
                  <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-surface-2 text-ink-2">
                        <PlatformIcon size={14} />
                      </span>
                      <span className="text-small font-semibold capitalize text-ink">{platform}</span>
                      <span className="text-ink-3">·</span>
                      <span className="font-mono text-micro text-ink-3">VARIANT 0{index + 1}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <CopyButton
                        text={`${post.caption}\n\n${(post.hashtags || []).join(' ')}\n\n${post.cta}`}
                        label="Copy"
                      />
                      <Button variant="ghost" size="sm" onClick={() => saveToCampaign(post)}>
                        Use in campaign <ArrowRight size={14} />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-3 p-4 sm:p-5">
                    <p className="whitespace-pre-wrap text-body leading-relaxed text-ink">{post.caption}</p>
                    {post.hashtags?.length > 0 && (
                      <p className="font-mono text-micro text-ink-3">{post.hashtags.join(' ')}</p>
                    )}
                    <div className="grid gap-2 border-t border-line pt-3 sm:grid-cols-2">
                      <div className="rounded-sm bg-surface-2/70 px-3 py-2 text-small text-ink-2">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-ink-3">CTA</span>
                        <p className="mt-0.5 font-medium text-ink">{post.cta}</p>
                      </div>
                      {post.postIdea && (
                        <div className="rounded-sm bg-surface-2/70 px-3 py-2 text-small text-ink-2">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-ink-3">
                            Visual direction
                          </span>
                          <p className="mt-0.5">{post.postIdea}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

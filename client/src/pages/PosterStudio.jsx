import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Download, ArrowRight } from 'lucide-react';
import { toPng } from 'html-to-image';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card, { CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { CardSkeleton } from '../components/ui/Skeleton.jsx';
import { Field, Input, Select } from '../components/ui/Fields.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import * as productApi from '../api/business.js';
import {
  PosterPortrait,
  PosterSignal,
  PosterStatus,
  PosterStory,
  posterInk,
} from '../components/poster/PosterTemplates.jsx';
import { inr } from '../utils/format.js';

const TEMPLATES = [
  {
    id: 'signal',
    label: 'Signal',
    note: '1:1 post',
    ratio: 'aspect-square w-5',
    width: 320,
    height: 320,
    Component: PosterSignal,
  },
  {
    id: 'story',
    label: 'Story',
    note: '9:16 story',
    ratio: 'h-6 w-3.5',
    width: 280,
    height: 498,
    Component: PosterStory,
  },
  {
    id: 'portrait',
    label: 'Portrait',
    note: '4:5 feed',
    ratio: 'h-5 w-4',
    width: 320,
    height: 400,
    Component: PosterPortrait,
  },
  {
    id: 'status',
    label: 'Status',
    note: 'WhatsApp status',
    ratio: 'h-6 w-3.5',
    width: 280,
    height: 498,
    Component: PosterStatus,
  },
];

const LOCALIZED = {
  en: { offer: '10% off this week', cta: 'Order on WhatsApp', scan: 'Scan to order' },
  hi: { offer: 'इस हफ्ते 10% छूट', cta: 'WhatsApp पर ऑर्डर करें', scan: 'ऑर्डर के लिए स्कैन करें' },
  kn: { offer: 'ಈ ವಾರ 10% ರಿಯಾಯಿತಿ', cta: 'WhatsApp ನಲ್ಲಿ ಆರ್ಡರ್ ಮಾಡಿ', scan: 'ಆರ್ಡರ್‌ಗಾಗಿ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ' },
  ur: { offer: 'اس ہفتے 10% رعایت', cta: 'WhatsApp پر آرڈر کریں', scan: 'آرڈر کے لیے اسکین کریں' },
  hinglish: { offer: 'Is hafte 10% off', cta: 'WhatsApp par order karo', scan: 'Order ke liye scan karo' },
};

const PRESETS = [
  {
    label: 'Cold Coffee · 10% off',
    productName: 'Cold Coffee',
    templateId: 'signal',
    offer: '10% off this week',
    cta: 'Order on WhatsApp',
  },
  {
    label: 'Brownie Sundae · Weekend treat',
    productName: 'Brownie Sundae',
    templateId: 'story',
    offer: 'Free extra scoop this weekend',
    cta: 'DM us to reserve',
  },
];

export default function PosterStudio() {
  const { business } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const prefill = location.state?.prefill || {};
  const posterRef = useRef(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [productId, setProductId] = useState(prefill.productId || prefill.productIds?.[0] || '');
  const [templateId, setTemplateId] = useState('signal');
  const [language, setLanguage] = useState(business?.language || 'en');
  const [offer, setOffer] = useState(
    prefill.discountPercent ? `${prefill.discountPercent}% off this week` : LOCALIZED[business?.language || 'en'].offer
  );
  const [cta, setCta] = useState(LOCALIZED[business?.language || 'en'].cta);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    productApi
      .listProducts()
      .then((rows) => {
        setProducts(rows);
        setProductId((current) =>
          current && rows.some((product) => product.id === current)
            ? current
            : rows.find((product) => product.isFeatured)?.id || rows[0]?.id || ''
        );
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  const product = products.find((item) => item.id === productId) || null;
  const template = TEMPLATES.find((item) => item.id === templateId) || TEMPLATES[0];
  const ink = useMemo(() => posterInk(business?.brandColor || '#FF5A1F'), [business?.brandColor]);

  const qrValue = business?.whatsappNumber
    ? `https://wa.me/${business.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(`${cta} — ${product?.name || business.name}`)}`
    : `https://wa.me/?text=${encodeURIComponent(`${cta} — ${product?.name || business.name}`)}`;

  const changeLanguage = (value) => {
    setLanguage(value);
    setOffer(LOCALIZED[value].offer);
    setCta(LOCALIZED[value].cta);
  };

  const applyPreset = (preset) => {
    const match = products.find((item) => item.name === preset.productName);
    if (match) setProductId(match.id);
    setTemplateId(preset.templateId);
    setOffer(preset.offer);
    setCta(preset.cta);
  };

  const exportPng = async () => {
    if (!posterRef.current || !product) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(posterRef.current, { pixelRatio: 2, cacheBust: true, backgroundColor: '#ffffff' });
      const link = document.createElement('a');
      link.download = `marketmate-${product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${template.id}.png`;
      link.href = dataUrl;
      link.click();
      toast.success('Poster downloaded at 2x resolution.');
    } catch {
      toast.error('Could not export the poster. Try again in a moment.');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
        <CardSkeleton />
        <CardSkeleton lines={6} />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon="chart"
        title="Could not load products"
        description={error}
        action={<Button onClick={() => window.location.reload()}>Try again</Button>}
      />
    );
  }

  if (!products.length) {
    return (
      <EmptyState
        icon="chart"
        title="Add a product first"
        description="Posters are built from a real product, price and offer. Add one and come back."
        action={
          <Button as={Link} to="/products">
            Add a product
          </Button>
        }
      />
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Poster Studio"
        title="A ready-to-share poster in one minute"
        description="Pick a product, set the offer, choose a format. Export a crisp PNG for Instagram or WhatsApp."
        actions={
          <Button onClick={exportPng} loading={exporting}>
            <Download size={17} /> Export PNG
          </Button>
        }
      />

      <div className="grid items-start gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Card className="lg:sticky lg:top-20">
          <CardHeader eyebrow="Content" title="What goes on it" />
          <div className="space-y-4">
            <Field label="Product">
              {(id) => (
                <Select id={id} value={productId} onChange={(event) => setProductId(event.target.value)}>
                  {products.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} · {inr(item.price)}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Language">
              {(id) => (
                <Select id={id} value={language} onChange={(event) => changeLanguage(event.target.value)}>
                  <option value="en">English</option>
                  <option value="hi">हिन्दी</option>
                  <option value="kn">ಕನ್ನಡ</option>
                  <option value="ur">اردو</option>
                  <option value="hinglish">Hinglish</option>
                </Select>
              )}
            </Field>
            <Field label="Offer line" helper="Keep it short so it fits on the poster.">
              {(id) => (
                <Input id={id} value={offer} onChange={(event) => setOffer(event.target.value)} maxLength={70} />
              )}
            </Field>
            <Field label="Call to action">
              {(id) => <Input id={id} value={cta} onChange={(event) => setCta(event.target.value)} maxLength={60} />}
            </Field>

            <div>
              <p className="mb-2 text-small font-medium text-ink-2">Template</p>
              <div className="grid grid-cols-2 gap-2">
                {TEMPLATES.map((item) => {
                  const active = item.id === templateId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTemplateId(item.id)}
                      className={`flex min-h-[68px] items-center gap-3 rounded-md border p-2.5 text-left transition-all ${
                        active
                          ? 'border-accent bg-accent-soft/75 shadow-s1'
                          : 'border-line bg-surface hover:border-ink-3/40 hover:bg-surface-2'
                      }`}
                      aria-pressed={active}
                    >
                      <span
                        className={`shrink-0 rounded-[4px] border-2 ${item.ratio} ${
                          active ? 'border-accent bg-accent/20' : 'border-ink-3/50 bg-surface-2'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="block text-small font-semibold text-ink">{item.label}</span>
                        <span className="mt-0.5 block text-micro uppercase tracking-wide text-ink-3">{item.note}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2 text-small font-medium text-ink-2">Ready examples</p>
              <div className="space-y-2">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="flex w-full items-center justify-between gap-2 rounded-md border border-line bg-surface px-3 py-2 text-left text-small text-ink-2 transition hover:border-accent hover:text-ink"
                  >
                    {preset.label}
                    <ArrowRight size={14} className="shrink-0 text-accent" />
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-md bg-surface-2 p-3 text-small text-ink-3">
              {business?.whatsappNumber
                ? 'The QR code opens a WhatsApp chat with your business.'
                : 'Add your WhatsApp number in the profile so the QR code opens your chat directly.'}
            </div>
          </div>
        </Card>

        <Card className="poster-canvas-bg flex min-h-[420px] flex-col items-center justify-center p-4 sm:p-6">
          <div className="mb-3 flex items-center gap-2">
            <Badge tone="accent">{template.note}</Badge>
            <span className="text-small text-ink-3">
              {template.width} × {template.height} · exports at 2x
            </span>
          </div>
          <div
            ref={posterRef}
            className="overflow-hidden rounded-md shadow-s2"
            style={{ width: template.width, height: template.height }}
          >
            <template.Component
              business={business || { name: 'Your business', brandColor: '#FF5A1F' }}
              product={product || { name: 'Your product', price: 0, description: '' }}
              offer={offer}
              cta={cta}
              qrValue={qrValue}
              ink={ink}
            />
          </div>
          <p className="mt-4 max-w-sm text-center text-small text-ink-3">
            Preview uses your brand colour and real product price. The downloaded PNG has no browser chrome.
          </p>
        </Card>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, ExternalLink, MessageCircle, RefreshCw, Sparkles, Users } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card, { CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge, { AIBadge } from '../components/ui/Badge.jsx';
import CopyButton from '../components/ui/CopyButton.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { CardSkeleton } from '../components/ui/Skeleton.jsx';
import { Field, Select, Textarea } from '../components/ui/Fields.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import * as customerApi from '../api/customers.js';
import * as productApi from '../api/business.js';
import * as aiApi from '../api/ai.js';

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी' },
  { value: 'kn', label: 'ಕನ್ನಡ' },
  { value: 'ur', label: 'اردو' },
  { value: 'hinglish', label: 'Hinglish' },
];

export default function WhatsAppKit() {
  const { business } = useAuth();
  const toast = useToast();
  const qrRef = useRef(null);
  const [customers, setCustomers] = useState([]);
  const [segments, setSegments] = useState([]);
  const [products, setProducts] = useState([]);
  const [segmentName, setSegmentName] = useState('High-value');
  const [productId, setProductId] = useState('');
  const [language, setLanguage] = useState(business?.language || 'en');
  const [message, setMessage] = useState('');
  const [source, setSource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([customerApi.list(), customerApi.segments(), productApi.listProducts()])
      .then(([customerRows, segmentData, productRows]) => {
        setCustomers(customerRows);
        setSegments(segmentData.segments);
        setProducts(productRows);
        setProductId(productRows.find((product) => product.isFeatured)?.id || productRows[0]?.id || '');
        const firstPresent = segmentData.segments.find((segment) => segment.count > 0);
        if (firstPresent) setSegmentName(firstPresent.name);
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  const segment = segments.find((item) => item.name === segmentName);
  const recipients = useMemo(
    () => customers.filter((customer) => customer.segmentTag === segmentName && customer.phone),
    [customers, segmentName]
  );
  const numbers = recipients.map((customer) => customer.phone).join('\n');

  const waLink = business?.whatsappNumber
    ? `https://wa.me/${business.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
    : '';

  const generate = async (event) => {
    event?.preventDefault();
    if (!productId) {
      toast.error('Add a product first so the message has something to say.');
      return;
    }
    setGenerating(true);
    setError('');
    try {
      const data = await aiApi.content({
        productIds: [productId],
        platform: 'whatsapp',
        goal: 'sales',
        variants: 1,
        language,
      });
      const post = data.posts[0];
      const tags = post.hashtags?.length ? `\n\n${post.hashtags.join(' ')}` : '';
      setMessage(`${post.caption}\n\n${post.cta}${tags}`.trim());
      setSource(data.source);
      toast.success('Broadcast message ready to review.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setGenerating(false);
    }
  };

  const downloadQr = () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (!canvas) {
      toast.error('The QR code is still drawing. Try again in a second.');
      return;
    }
    const link = document.createElement('a');
    link.download = 'marketmate-whatsapp-qr.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    toast.success('QR code downloaded.');
  };

  if (loading) {
    return (
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <CardSkeleton lines={6} />
        <CardSkeleton lines={4} />
      </div>
    );
  }

  if (error && !products.length) {
    return (
      <EmptyState
        icon="chart"
        title="Could not load your WhatsApp kit"
        description={error}
        action={<Button onClick={() => window.location.reload()}>Try again</Button>}
      />
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="WhatsApp kit"
        title="One message, ready for your customers"
        description="Write a short broadcast, copy the number list, and send from your phone. No automated spam."
        actions={
          <Button onClick={generate} loading={generating} disabled={!products.length}>
            <Sparkles size={17} /> Generate broadcast
          </Button>
        }
      />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader eyebrow="Broadcast" title="Write the message" subtitle="Friendly, short, one clear next step." />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Product">
              {(id) => (
                <Select id={id} value={productId} onChange={(event) => setProductId(event.target.value)}>
                  {products.length ? (
                    products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))
                  ) : (
                    <option value="">No products yet</option>
                  )}
                </Select>
              )}
            </Field>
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
          </div>

          <form onSubmit={generate} className="mt-3">
            <Field label="Message" helper="Edit anything that does not sound like you.">
              {(id) => (
                <Textarea
                  id={id}
                  rows={9}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Tap Generate broadcast to write a message from your product and offer…"
                />
              )}
            </Field>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button type="submit" variant="secondary" size="sm" loading={generating} disabled={!products.length}>
                <RefreshCw size={15} /> {message ? 'Regenerate' : 'Generate'}
              </Button>
              {source && <AIBadge source={source} />}
              {message && <CopyButton text={message} label="Copy message" />}
            </div>
          </form>

          {!products.length && (
            <p className="mt-3 rounded-md bg-warn-soft px-3 py-2 text-small text-warn">
              Add a product before generating a broadcast.{' '}
              <Link to="/products" className="font-medium underline">
                Add one now
              </Link>
              .
            </p>
          )}
          {error && <p className="mt-3 text-small text-bad">{error}</p>}
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader
              eyebrow="Audience"
              title="Send to a segment"
              subtitle="Numbers come from the customers you already have."
            />
            <Field label="Segment">
              {(id) => (
                <Select id={id} value={segmentName} onChange={(event) => setSegmentName(event.target.value)}>
                  {segments.map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name} · {item.count} customers
                    </option>
                  ))}
                </Select>
              )}
            </Field>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge tone="accent">
                <Users size={12} /> {recipients.length} numbers
              </Badge>
              {segment && <span className="text-small text-ink-3">{segment.percentRevenue}% of your revenue</span>}
              {numbers && <CopyButton text={numbers} label="Copy number list" />}
            </div>

            <div className="mt-3 max-h-40 overflow-y-auto rounded-md border border-line">
              {recipients.length ? (
                <ul className="divide-y divide-line text-small">
                  {recipients.slice(0, 40).map((customer) => (
                    <li key={customer.id} className="flex items-center justify-between gap-2 px-3 py-2">
                      <span className="truncate text-ink-2">{customer.name}</span>
                      <span className="tabular text-ink-3">{customer.phone}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-3 py-4 text-small text-ink-3">No phone numbers in this segment yet.</p>
              )}
            </div>
            {recipients.length > 40 && (
              <p className="mt-1 text-small text-ink-3">Showing the first 40. Copying includes all numbers.</p>
            )}
          </Card>

          <Card>
            <CardHeader
              eyebrow="Share"
              title="Click-to-chat and QR"
              subtitle={
                business?.whatsappNumber
                  ? 'Customers open a chat with you, message already written.'
                  : 'Add your WhatsApp number in the business profile to unlock the link.'
              }
            />
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
              <div ref={qrRef} className="rounded-md bg-white p-2 shadow-s1">
                <QRCodeCanvas
                  value={waLink || `https://wa.me/?text=${encodeURIComponent(message || 'Hello!')}`}
                  size={132}
                  bgColor="#FFFFFF"
                  fgColor="#14130F"
                  level="M"
                />
              </div>
              <div className="w-full min-w-0 flex-1 space-y-2">
                <Button onClick={downloadQr} variant="secondary" size="sm" className="w-full">
                  <Download size={15} /> Download QR
                </Button>
                {waLink ? (
                  <Button
                    as="a"
                    href={waLink}
                    target="_blank"
                    rel="noreferrer"
                    variant="ghost"
                    size="sm"
                    className="w-full"
                  >
                    <ExternalLink size={15} /> Open in WhatsApp
                  </Button>
                ) : (
                  <Button as={Link} to="/profile" variant="ghost" size="sm" className="w-full">
                    <MessageCircle size={15} /> Add your number
                  </Button>
                )}
                <p className="text-small text-ink-3">
                  The QR opens your chat so a customer can ask about the offer without saving your number.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

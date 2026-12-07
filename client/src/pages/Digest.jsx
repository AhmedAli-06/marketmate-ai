import { useRef, useState } from 'react';
import { Download, Lightbulb, RefreshCw, Sparkles, TrendingDown, TrendingUp } from 'lucide-react';
import { toPng } from 'html-to-image';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import { AIBadge } from '../components/ui/Badge.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { CardSkeleton } from '../components/ui/Skeleton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import * as aiApi from '../api/ai.js';

export default function Digest() {
  const { business, user } = useAuth();
  const toast = useToast();
  const cardRef = useRef(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  const generate = async () => {
    setLoading(true);
    setError('');
    try {
      setResult(await aiApi.digest());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const download = async () => {
    if (!cardRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(cardRef.current, { pixelRatio: 2, cacheBust: true, backgroundColor: '#FAF8F4' });
      const link = document.createElement('a');
      link.download = 'marketmate-weekly-digest.png';
      link.href = dataUrl;
      link.click();
      toast.success('Digest card downloaded.');
    } catch {
      toast.error('Could not export the card. Try again in a moment.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Weekly digest"
        title="What worked this week"
        description="A plain-language summary of your numbers. Share it with a partner or keep it for yourself."
        actions={
          result && (
            <Button onClick={download} loading={exporting}>
              <Download size={17} /> Download card
            </Button>
          )
        }
      />

      {loading && (
        <div className="mx-auto max-w-2xl">
          <CardSkeleton lines={7} />
        </div>
      )}

      {!loading && error && (
        <EmptyState
          icon="chart"
          title="Could not build the digest"
          description={error}
          action={<Button onClick={generate}>Try again</Button>}
        />
      )}

      {!loading && !error && !result && (
        <EmptyState
          icon="spark"
          title="Your week, in one card"
          description="MarketMate looks at the last seven days of campaigns and picks the best result, the weakest result, and one thing to try next."
          action={
            <Button onClick={generate}>
              <Sparkles size={17} /> Generate this week&rsquo;s digest
            </Button>
          }
        />
      )}

      {!loading && result && (
        <div className="mx-auto max-w-2xl">
          <div className="mb-3 flex items-center justify-between gap-2">
            <AIBadge source={result.source} />
            <Button variant="ghost" size="sm" onClick={generate}>
              <RefreshCw size={15} /> Regenerate
            </Button>
          </div>

          <div
            ref={cardRef}
            className="overflow-hidden rounded-lg border border-line border-t-2 border-t-accent bg-surface shadow-s1"
          >
            <div className="flex items-center justify-between gap-3 border-b border-line bg-surface-2/60 px-5 py-4">
              <div>
                <p className="font-mono text-micro font-medium uppercase tracking-wider text-accent-text">
                  Weekly digest
                </p>
                <p className="mt-0.5 font-display text-h3 font-semibold text-ink">
                  {business?.name || 'Your business'}
                </p>
              </div>
              <p className="font-mono text-micro text-ink-3">
                {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>

            <div className="p-5 sm:p-7">
              <h2 className="font-display text-h1 text-ink">{result.headline}</h2>

              <div className="mt-5 space-y-4">
                <div className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-good-soft text-good">
                    <TrendingUp size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-micro font-semibold uppercase tracking-wide text-good">What worked</p>
                    <p className="mt-1 text-body text-ink-2">{result.worked}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-warn-soft text-warn">
                    <TrendingDown size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-micro font-semibold uppercase tracking-wide text-warn">What did not</p>
                    <p className="mt-1 text-body text-ink-2">{result.flopped}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-text">
                    <Lightbulb size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-micro font-semibold uppercase tracking-wide text-accent-text">Try next week</p>
                    <p className="mt-1 text-body text-ink-2">{result.tryNext}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
                <p className="text-small text-ink-3">Your marketing, one move a day.</p>
                <p className="font-display text-small font-semibold text-ink">MarketMate AI</p>
              </div>
            </div>
          </div>

          <p className="mt-3 text-center text-small text-ink-3">
            {user?.name ? `${user.name.split(' ')[0]}, this card` : 'This card'} is generated from your last seven days
            of metrics.
          </p>
        </div>
      )}
    </div>
  );
}

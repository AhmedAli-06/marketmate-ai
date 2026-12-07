import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Check, MapPin, Rocket, Wallet } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card, { CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { PageSkeleton } from '../components/ui/Skeleton.jsx';
import * as growthApi from '../api/growth.js';

const COMPETITOR_COLUMNS = [
  ['marketmate', 'MarketMate AI'],
  ['canva', 'Canva'],
  ['buffer', 'Buffer / Hootsuite'],
  ['agency', 'Marketing agency'],
];

export default function BusinessCase() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    growthApi
      .businessCase()
      .then(setData)
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <EmptyState
        icon="chart"
        title="Could not load the business case"
        description={error}
        action={
          <Button as={Link} to="/dashboard">
            Back to dashboard
          </Button>
        }
      />
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Business case"
        title="Why MarketMate exists"
        description="A marketing desk for the businesses that keep a neighbourhood running — without an agency budget."
        actions={
          <Button as={Link} to="/dashboard">
            Back to the demo <ArrowRight size={17} />
          </Button>
        }
      />

      <div className="space-y-4">
        <Card variant="hero">
          <p className="font-mono text-micro font-semibold uppercase tracking-wider text-accent-text">{data.tagline}</p>
          <h2 className="mt-1.5 font-display text-h1 font-semibold text-ink">
            The problem is not effort. It is the next decision.
          </h2>
          <p className="mt-2 max-w-3xl text-body text-ink-2">
            A café owner can take a photo. What they cannot always do is choose which offer protects the margin, which
            customer group is worth talking to, and what to fix after a quiet week. MarketMate turns those decisions
            into one clear move a day.
          </p>
        </Card>

        <Card>
          <CardHeader
            eyebrow="Who it is for"
            title="Small businesses with real constraints"
            subtitle="One to ten staff, a local customer base, and no marketing department."
          />
          <div className="grid gap-2 sm:grid-cols-2">
            {data.targetCustomers.map((item) => (
              <div
                key={item}
                className="flex items-start gap-2 rounded-md bg-surface-2 px-3 py-2.5 text-small text-ink-2"
              >
                <MapPin size={16} className="mt-0.5 shrink-0 text-accent" />
                {item}
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader
            eyebrow="Revenue model"
            title="Priced below one agency retainer"
            subtitle="Start free, pay when the tool saves real hours."
            action={<Wallet size={20} className="text-accent" />}
          />
          <div className="min-w-0 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-small">
              <thead>
                <tr className="border-b border-line text-micro uppercase text-ink-3">
                  <th className="pb-2 pr-3 font-medium">Plan</th>
                  <th className="pb-2 pr-3 font-medium">Price</th>
                  <th className="pb-2 font-medium">Includes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.revenueModel.map((row) => (
                  <tr key={row.plan}>
                    <td className="py-3 pr-3 font-medium text-ink">{row.plan}</td>
                    <td className="tabular py-3 pr-3 text-ink-2">{row.price}</td>
                    <td className="py-3 text-ink-2">{row.includes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-small text-ink-3">{data.revenueNote}</p>
        </Card>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Card>
            <CardHeader
              eyebrow="Benefits"
              title="What changes for the owner"
              action={<Briefcase size={20} className="text-accent" />}
            />
            <ul className="space-y-2">
              {data.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2 text-small text-ink-2">
                  <Check size={16} className="mt-0.5 shrink-0 text-good" />
                  {benefit}
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader
              eyebrow="Comparison"
              title="Where it fits in the market"
              subtitle="Not a design tool. Not an agency. A decision desk."
            />
            <div className="min-w-0 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-small">
                <thead>
                  <tr className="border-b border-line text-micro uppercase text-ink-3">
                    <th className="pb-2 pr-2 font-medium">Feature</th>
                    {COMPETITOR_COLUMNS.map(([key, label]) => (
                      <th key={key} className="pb-2 pl-2 font-medium">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.competitors.map((row) => (
                    <tr key={row.feature}>
                      <td className="py-2.5 pr-2 text-ink-2">{row.feature}</td>
                      {COMPETITOR_COLUMNS.map(([key]) => (
                        <td
                          key={key}
                          className={`py-2.5 pl-2 ${key === 'marketmate' ? 'font-medium text-ink' : 'text-ink-3'}`}
                        >
                          {row[key]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <Card>
          <CardHeader
            eyebrow="Expansion roadmap"
            title="From one café to a local network"
            action={<Rocket size={20} className="text-accent" />}
          />
          <ol className="grid gap-3 sm:grid-cols-2">
            {data.expansion.map((step, index) => (
              <li key={step} className="flex gap-3 rounded-md border border-line p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-small font-bold text-accent-text">
                  {index + 1}
                </span>
                <span className="text-small text-ink-2">{step}</span>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}

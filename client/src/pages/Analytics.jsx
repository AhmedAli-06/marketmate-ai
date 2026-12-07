import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, TrendingUp } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card, { CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import { Segmented } from '../components/ui/Fields.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { PageSkeleton } from '../components/ui/Skeleton.jsx';
import * as analyticsApi from '../api/analytics.js';
import { compactNumber, inr, percent, statusTone } from '../utils/format.js';

const RANGES = [
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
  { value: 'all', label: 'All time' },
];

const TOOLTIP_STYLE = {
  background: 'var(--surface)',
  border: '1px solid var(--line)',
  borderRadius: 12,
  boxShadow: 'var(--shadow-2)',
  fontSize: 13,
};

const iso = (date) => date.toISOString().slice(0, 10);

function rangeParams(range) {
  if (range === 'all') return {};
  const from = new Date();
  from.setDate(from.getDate() - (Number(range) - 1));
  return { from: iso(from) };
}

function Kpi({ label, value, hint }) {
  return (
    <Card className="p-4">
      <p className="font-mono text-micro uppercase tracking-[0.06em] text-ink-3">{label}</p>
      <p className="tabular mt-1.5 font-display text-display-sm font-semibold text-ink">{value}</p>
      {hint && <p className="mt-1 text-small text-ink-3">{hint}</p>}
    </Card>
  );
}

export default function Analytics() {
  const [range, setRange] = useState('30');
  const [overview, setOverview] = useState(null);
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    const params = rangeParams(range);
    Promise.all([analyticsApi.overview(params), analyticsApi.timeseries(params)])
      .then(([overviewData, seriesData]) => {
        if (cancelled) return;
        setOverview(overviewData);
        setSeries(seriesData.series);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [range, attempt]);

  const best = useMemo(() => {
    if (!series.length) return null;
    return [...series].sort((a, b) => b.revenue - a.revenue)[0];
  }, [series]);

  const bestCtr = useMemo(() => {
    if (!series.length) return null;
    return [...series].sort((a, b) => b.ctr - a.ctr)[0];
  }, [series]);

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <EmptyState
        icon="chart"
        title="Could not load analytics"
        description={error}
        action={<Button onClick={() => setAttempt((current) => current + 1)}>Try again</Button>}
      />
    );
  }

  const totals = overview.totals;
  const hasMetrics = totals.metricDays > 0;
  const chartData = series.map((day) => ({
    ...day,
    label: new Date(`${day.date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
  }));
  const comparison = overview.perCampaign.filter((campaign) => campaign.metricDays > 0);

  return (
    <div>
      <PageHeader
        eyebrow="Analytics"
        title="What the numbers say"
        description="Reach, clicks and revenue from every campaign, in one honest view."
        actions={<Segmented options={RANGES} value={range} onChange={setRange} ariaLabel="Date range" />}
      />

      {!hasMetrics ? (
        <EmptyState
          icon="chart"
          title="No metrics in this window"
          description="Add daily metrics to a campaign and this page fills in. Start with the completed campaign."
          action={
            <Button as={Link} to="/campaigns">
              <BarChart3 size={17} /> Open campaigns
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <Kpi
              label="Impressions"
              value={compactNumber(totals.impressions)}
              hint={`${totals.metricDays} days recorded`}
            />
            <Kpi label="Reach" value={compactNumber(totals.reach)} hint="unique people" />
            <Kpi label="CTR" value={percent(totals.ctr, 2)} hint="benchmark 1–3%" />
            <Kpi label="Conversion" value={percent(totals.conversionRate, 1)} hint={`${totals.conversions} orders`} />
            <Kpi label="Revenue" value={inr(totals.revenue)} hint={`${inr(totals.spend)} spend`} />
            <Kpi label="ROI" value={`${totals.roi.toFixed(2)}x`} hint={`CAC ${inr(totals.cac)}`} />
          </div>

          <Card>
            <CardHeader
              eyebrow="Trend"
              title="Revenue over time"
              subtitle={
                best && bestCtr
                  ? `Best revenue day was ${new Date(`${best.date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} at ${inr(best.revenue)}. CTR peaked at ${percent(bestCtr.ctr, 2)}.`
                  : 'No daily data in this window.'
              }
            />
            {/* Recharts sizes from its parent; a min-w-0 parent stops the SVG widening the page on phones. */}
            <div
              className="h-[280px] w-full min-w-0 overflow-hidden"
              role="img"
              aria-label="Area chart of daily revenue and spend for the selected window"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 6" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: 'var(--ink-3)' }}
                    minTickGap={24}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: 'var(--ink-3)' }}
                    tickFormatter={(value) => compactNumber(value)}
                    width={48}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    formatter={(value, name) => (name === 'revenue' ? inr(value) : inr(value))}
                    labelStyle={{ color: 'var(--ink-2)' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="var(--accent)"
                    strokeWidth={2.5}
                    fill="url(#revenueFill)"
                    activeDot={{ r: 4 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="spend"
                    name="Spend"
                    stroke="var(--ink-3)"
                    strokeWidth={1.5}
                    fill="transparent"
                    strokeDasharray="4 4"
                    activeDot={{ r: 3 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
            <Card>
              <CardHeader
                eyebrow="Campaign comparison"
                title="Revenue against spend"
                subtitle="Lifetime totals for campaigns with recorded metrics."
              />
              {comparison.length ? (
                <div
                  className="h-[230px] w-full min-w-0 overflow-hidden"
                  role="img"
                  aria-label="Bar chart comparing lifetime revenue against spend for each campaign"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={comparison}
                      layout="vertical"
                      margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
                      barGap={4}
                    >
                      <CartesianGrid horizontal={false} stroke="var(--line)" strokeDasharray="3 6" />
                      <XAxis type="number" hide />
                      <YAxis
                        type="category"
                        dataKey="title"
                        width={124}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11, fill: 'var(--ink-3)' }}
                        tickFormatter={(value) => (value.length > 17 ? `${value.slice(0, 16)}…` : value)}
                      />
                      <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(value) => inr(value)} />
                      <Bar dataKey="revenue" name="Revenue" fill="var(--accent)" radius={[0, 6, 6, 0]} barSize={14} />
                      <Bar dataKey="spend" name="Spend" fill="var(--ink-3)" radius={[0, 6, 6, 0]} barSize={8} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-small text-ink-3">No campaign has metrics yet.</p>
              )}
            </Card>

            <Card>
              <CardHeader
                eyebrow="All campaigns"
                title="The league table"
                subtitle="Sorted by revenue. Open a campaign to see the full story."
                action={
                  <Link
                    to="/campaigns"
                    className="-my-1.5 inline-flex min-h-[32px] items-center px-1 text-small font-medium text-accent-text hover:underline"
                  >
                    View all
                  </Link>
                }
              />
              <div className="min-w-0 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-small">
                  <thead>
                    <tr className="border-b border-line text-micro uppercase text-ink-3">
                      <th className="pb-2 pr-3 font-medium">Campaign</th>
                      <th className="pb-2 pr-3 text-right font-medium">Spend</th>
                      <th className="pb-2 pr-3 text-right font-medium">Revenue</th>
                      <th className="pb-2 pr-3 text-right font-medium">CTR</th>
                      <th className="pb-2 pr-3 text-right font-medium">Conv.</th>
                      <th className="pb-2 text-right font-medium">ROI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {overview.perCampaign.map((campaign) => (
                      <tr key={campaign.id} className="transition-colors hover:bg-surface-2/60">
                        <td className="py-3 pr-3">
                          <Link
                            to={`/campaigns/${campaign.id}`}
                            className="block font-medium text-ink hover:text-accent-text"
                          >
                            {campaign.title}
                          </Link>
                          <Badge dot tone={statusTone(campaign.status)} className="mt-1">
                            {campaign.status}
                          </Badge>
                        </td>
                        <td className="tabular py-3 pr-3 text-right text-ink-2">{inr(campaign.spend)}</td>
                        <td className="tabular py-3 pr-3 text-right text-ink">{inr(campaign.revenue)}</td>
                        <td className="tabular py-3 pr-3 text-right text-ink-2">{percent(campaign.ctr, 2)}</td>
                        <td className="tabular py-3 pr-3 text-right text-ink-2">
                          {percent(campaign.conversionRate, 1)}
                        </td>
                        <td className="tabular py-3 text-right font-medium text-ink">
                          {campaign.spend ? `${campaign.roi.toFixed(2)}x` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          {overview.perCampaign.length > 0 && (
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-micro font-semibold uppercase tracking-wide text-ink-3">Next step</p>
                  <p className="mt-0.5 text-h3 font-medium text-ink">
                    Pick the weakest campaign and ask for improvement ideas.
                  </p>
                </div>
                <Button
                  as={Link}
                  to={`/campaigns/${(overview.perCampaign.find((campaign) => campaign.metricDays > 0) || overview.perCampaign[0]).id}`}
                >
                  <TrendingUp size={17} /> Analyze a campaign
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  FileText,
  Flame,
  Image as ImageIcon,
  RefreshCw,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card, { CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge, { AIBadge } from '../components/ui/Badge.jsx';
import ScoreRing from '../components/ui/ScoreRing.jsx';
import Timeline from '../components/ui/Timeline.jsx';
import Stat from '../components/ui/Stat.jsx';
import { PageSkeleton } from '../components/ui/Skeleton.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import * as growthApi from '../api/growth.js';
import * as analyticsApi from '../api/analytics.js';
import * as customersApi from '../api/customers.js';
import * as campaignApi from '../api/campaigns.js';
import * as productApi from '../api/business.js';
import { compactNumber, dateLabel, inr, percent, statusTone } from '../utils/format.js';

const SEGMENT_COLORS = ['var(--accent)', 'var(--ink)', 'var(--info)', 'var(--good)', 'var(--ink-3)'];
const ACTION_PATHS = {
  content: '/content',
  campaign: '/planner',
  offer: '/simulator',
  poster: '/poster',
  metrics: '/analytics',
};

function campaignProgress(startDate, endDate) {
  if (!startDate || !endDate) return null;
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  const now = Date.now();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return null;
  return Math.min(100, Math.max(0, Math.round(((now - start) / (end - start)) * 100)));
}

const fadeUp = (index) => ({
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.22, delay: Math.min(index, 6) * 0.03, ease: [0.2, 0.7, 0.2, 1] },
});

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [growth, pulseResult, overview, seriesResult, segmentsResult, campaigns, products] = await Promise.all([
        growthApi.score(),
        growthApi.pulse(45),
        analyticsApi.overview(),
        analyticsApi.timeseries(),
        customersApi.segments(),
        campaignApi.list(),
        productApi.listProducts(),
      ]);

      let move = growth.todayMove;
      if (!move) {
        try {
          const generated = await growthApi.oneMove(false);
          move = generated.move;
        } catch {
          // The dashboard still works without a generated move.
        }
      }

      setData({
        growth: { ...growth, todayMove: move },
        events: pulseResult.events,
        overview,
        series: seriesResult.series,
        segments: segmentsResult.segments,
        totalCustomers: segmentsResult.total,
        campaigns,
        products,
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const refreshScore = async () => {
    const growth = await growthApi.score();
    setData((current) => ({ ...current, growth }));
  };

  const complete = async () => {
    if (!data?.growth?.todayMove) return;
    setBusy(true);
    try {
      await growthApi.completeMove(data.growth.todayMove.id);
      await refreshScore();
      toast.success('Move marked done. Come back tomorrow for the next one.');
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const swap = async () => {
    setBusy(true);
    try {
      await growthApi.oneMove(true);
      await refreshScore();
      toast.info('Swapped for a different move.');
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <EmptyState
        icon="chart"
        title="Could not load your dashboard"
        description={error}
        action={
          <Button onClick={load}>
            <RefreshCw size={15} /> Try again
          </Button>
        }
      />
    );
  }

  const { growth, events, overview, series, segments, totalCustomers, campaigns, products } = data;
  const move = growth.todayMove?.move;
  const done = growth.todayMove?.status === 'done';
  const activeCampaign = campaigns.find((campaign) => campaign.status === 'active') || campaigns[0];
  const progressPct = activeCampaign ? campaignProgress(activeCampaign.startDate, activeCampaign.endDate) : null;
  const topProduct = products.find((product) => product.isFeatured) || products[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = (user?.name || 'there').split(' ')[0];
  const recentCampaigns = campaigns.slice(0, 3);
  const reachSpark = series.map((day) => day.reach);
  const ctrSpark = series.map((day) => day.ctr);
  const revenueSpark = series.map((day) => day.revenue);

  const startMove = () => {
    if (!move) return;
    navigate(ACTION_PATHS[move.action.type] || '/content', { state: { prefill: move.action.prefill } });
  };

  return (
    <div>
      <PageHeader
        eyebrow={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        title={`${greeting}, ${firstName}`}
        description="Your daily marketing priority, calibrated against live product margins and campaign metrics."
        actions={
          <Button as={Link} to="/analytics" variant="secondary" size="sm">
            <TrendingUp size={15} /> Full analytics
          </Button>
        }
      />

      {(!products.length || !campaigns.length) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line border-l-2 border-l-accent bg-surface px-4 py-3 shadow-s1">
          <p className="text-body text-ink">
            {!products.length
              ? 'Add your first product so MarketMate can tailor copy and offers.'
              : 'Products added — plan your first campaign to track results.'}
          </p>
          <Button as={Link} to={!products.length ? '/products' : '/planner'} size="sm">
            {!products.length ? 'Add product' : 'Plan campaign'} <ArrowRight size={15} />
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        <motion.div {...fadeUp(0)} className="md:col-span-5">
          <Card className="flex h-full flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-micro font-medium uppercase tracking-[0.06em] text-ink-3">
                    Performance index
                  </p>
                  <h2 className="mt-0.5 text-h2 font-semibold text-ink">Growth Score</h2>
                </div>
                <Badge dot tone={growth.total >= 70 ? 'good' : growth.total >= 45 ? 'warn' : 'bad'}>
                  {growth.total >= 70 ? 'Healthy' : growth.total >= 45 ? 'Developing' : 'Needs focus'}
                </Badge>
              </div>
              <div className="mt-5">
                <ScoreRing total={growth.total} subs={growth.subs} size={148} />
              </div>
            </div>
            <p className="mt-4 rounded-sm border border-line bg-surface-2/60 px-3 py-2 text-small text-ink-2">
              <span className="font-medium text-ink">Bottleneck:</span> {growth.weakest.label} — {growth.weakest.hint}
            </p>
          </Card>
        </motion.div>

        <motion.div {...fadeUp(1)} className="md:col-span-7">
          <Card variant="hero" className="flex h-full flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
                <p className="font-mono text-micro font-semibold uppercase tracking-[0.08em] text-accent-text">
                  Today’s priority move
                </p>
                <div className="flex items-center gap-2">
                  {move && <AIBadge source={data.growth.todayMove.source} />}
                  <span className="inline-flex h-6 items-center gap-1 rounded-sm border border-line bg-surface-2 px-2 font-mono text-micro font-medium text-ink-2">
                    <Flame size={12} className="text-accent" /> {growth.streak}d streak
                  </span>
                </div>
              </div>

              {move ? (
                <>
                  <h2 className="mt-4 font-display text-[22px] font-semibold leading-snug tracking-tight text-ink sm:text-[24px]">
                    {move.title}
                  </h2>
                  <p className="mt-2 max-w-2xl text-body text-ink-2">{move.why}</p>

                  <div className="mt-5 grid grid-cols-3 gap-2 rounded-md border border-line bg-surface-2/50 p-3">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-ink-3">Effort</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-small font-semibold text-ink">
                        <Clock size={13} className="text-ink-3" /> {move.minutes} min
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-ink-3">Impact</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-small font-semibold capitalize text-ink">
                        <Zap size={13} className="text-accent" /> {move.impact}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-ink-3">Status</p>
                      <p className={`mt-0.5 text-small font-semibold ${done ? 'text-good' : 'text-ink'}`}>
                        {done ? 'Completed' : 'Pending'}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="mt-4">
                  <h2 className="text-h2 font-semibold text-ink">Preparing your next move</h2>
                  <p className="mt-1 text-body text-ink-2">
                    Add a product or campaign so MarketMate can recommend today’s priority.
                  </p>
                  <Button as={Link} to="/products" className="mt-4" size="md">
                    Add product
                  </Button>
                </div>
              )}
            </div>

            {move && (
              <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                {!done && (
                  <Button onClick={startMove}>
                    Start action <ArrowRight size={15} />
                  </Button>
                )}
                <Button variant="secondary" onClick={swap} loading={busy} disabled={done}>
                  <RefreshCw size={14} /> Swap
                </Button>
                {!done && (
                  <Button variant="ghost" onClick={complete} loading={busy}>
                    <Check size={15} /> Mark done
                  </Button>
                )}
              </div>
            )}
          </Card>
        </motion.div>

        <motion.div {...fadeUp(2)} className="md:col-span-4">
          <Card interactive className="h-full">
            <Stat
              label="Total reach"
              value={overview.totals.reach}
              format={compactNumber}
              spark={reachSpark}
              hint="all recorded days"
            />
          </Card>
        </motion.div>
        <motion.div {...fadeUp(3)} className="md:col-span-4">
          <Card interactive className="h-full">
            <Stat
              label="Click-through rate"
              value={overview.totals.ctr * 100}
              format={(value) => percent(value / 100, 2)}
              spark={ctrSpark}
              hint="benchmark 1–3%"
            />
          </Card>
        </motion.div>
        <motion.div {...fadeUp(4)} className="md:col-span-4">
          <Card interactive className="h-full">
            <Stat
              label="Tracked revenue"
              value={overview.totals.revenue}
              format={inr}
              spark={revenueSpark}
              hint="across campaigns"
            />
          </Card>
        </motion.div>

        <motion.div {...fadeUp(5)} className="md:col-span-12">
          <Card>
            <CardHeader
              eyebrow="Next 45 days"
              title="Local Pulse"
              subtitle="Upcoming seasonal and regional occasions matched to your business category."
              action={
                <Button as={Link} to="/planner" variant="ghost" size="sm">
                  Open planner <ArrowRight size={15} />
                </Button>
              }
            />
            <Timeline
              events={events.slice(0, 8)}
              onPlan={(event) => navigate('/planner', { state: { prefill: { occasion: event.name, goal: 'sales' } } })}
            />
          </Card>
        </motion.div>

        <motion.div {...fadeUp(6)} className="md:col-span-7">
          <Card className="flex h-full flex-col justify-between">
            <div>
              <CardHeader
                eyebrow="Live campaign"
                title="Current execution"
                action={
                  activeCampaign && (
                    <Button as={Link} to={`/campaigns/${activeCampaign.id}`} variant="secondary" size="sm">
                      View details <ArrowUpRight size={14} />
                    </Button>
                  )
                }
              />
              {activeCampaign ? (
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-h3 font-semibold text-ink">{activeCampaign.title}</h3>
                    <Badge dot tone={statusTone(activeCampaign.status)}>
                      {activeCampaign.status}
                    </Badge>
                  </div>
                  <p className="mt-1.5 flex items-center gap-1.5 text-small text-ink-2">
                    <Calendar size={14} className="text-ink-3" />
                    {dateLabel(activeCampaign.startDate)} → {dateLabel(activeCampaign.endDate)} · Budget{' '}
                    <span className="tabular font-mono font-medium text-ink">{inr(activeCampaign.budget)}</span>
                  </p>
                  {activeCampaign.offer?.description && (
                    <p className="mt-3 rounded-sm border border-line bg-surface-2/60 px-3 py-2 text-small text-ink-2">
                      {activeCampaign.offer.description}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(activeCampaign.channels || []).map((channel) => (
                      <Badge key={channel} tone="neutral" className="capitalize">
                        {channel}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-body text-ink-2">No active campaign yet. Start one in five guided steps.</p>
              )}
            </div>

            {progressPct != null && (
              <div className="mt-5 border-t border-line pt-4">
                <div className="mb-1.5 flex items-center justify-between font-mono text-micro uppercase text-ink-3">
                  <span>Timeline elapsed</span>
                  <span className="tabular text-ink">{progressPct}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full bg-ink transition-[width] duration-500"
                    style={{ width: `${Math.max(4, progressPct)}%` }}
                  />
                </div>
              </div>
            )}
          </Card>
        </motion.div>

        <motion.div {...fadeUp(7)} className="md:col-span-5">
          <Card className="h-full">
            <CardHeader
              eyebrow="Segments"
              title="Revenue distribution"
              action={
                <Link
                  to="/customers"
                  className="-my-1.5 inline-flex min-h-[32px] items-center px-1 text-small font-medium text-ink-2 hover:text-ink hover:underline"
                >
                  Manage
                </Link>
              }
            />
            <div
              className="relative h-[160px] w-full min-w-0"
              role="img"
              aria-label="Donut chart of revenue share by customer segment"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={segments}
                    dataKey="revenue"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={70}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {segments.map((segment, index) => (
                      <Cell key={segment.name} fill={SEGMENT_COLORS[index % SEGMENT_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => inr(value)}
                    contentStyle={{
                      background: 'var(--surface)',
                      border: '1px solid var(--line)',
                      borderRadius: 8,
                      boxShadow: 'var(--shadow-2)',
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="tabular font-display text-h2 font-semibold text-ink">{totalCustomers}</span>
                <span className="font-mono text-[10px] uppercase text-ink-3">customers</span>
              </div>
            </div>
            <div className="mt-3 space-y-1.5 border-t border-line pt-3">
              {segments.map((segment, index) => (
                <div key={segment.name} className="flex items-center justify-between gap-3 text-small">
                  <span className="flex items-center gap-2 text-ink-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: SEGMENT_COLORS[index % SEGMENT_COLORS.length] }}
                    />
                    {segment.name}
                  </span>
                  <span className="tabular font-mono text-micro text-ink-3">
                    {segment.count} ({segment.percentRevenue}%)
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        <motion.div {...fadeUp(8)} className="md:col-span-12">
          <Card>
            <div className="grid gap-6 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <div>
                <CardHeader eyebrow="History" title="Recent campaigns" className="mb-2" />
                {recentCampaigns.length ? (
                  <ul className="divide-y divide-line">
                    {recentCampaigns.map((campaign) => (
                      <li key={campaign.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                        <div className="min-w-0">
                          <Link
                            to={`/campaigns/${campaign.id}`}
                            className="text-body font-medium text-ink transition hover:text-accent-text"
                          >
                            {campaign.title}
                          </Link>
                          <p className="font-mono text-micro capitalize text-ink-3">
                            {campaign.goal} · {dateLabel(campaign.startDate, { day: 'numeric', month: 'short' })}
                          </p>
                        </div>
                        <Badge dot tone={statusTone(campaign.status)}>
                          {campaign.status}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-small text-ink-3">No campaigns yet.</p>
                )}
              </div>
              <div className="rounded-md border border-line bg-surface-2/50 p-4">
                <p className="font-mono text-micro font-medium uppercase tracking-[0.06em] text-ink-3">Quick actions</p>
                <div className="mt-2.5 space-y-1">
                  <Link
                    to="/customers"
                    className="group flex min-h-[38px] items-center justify-between gap-2 rounded-sm px-2.5 text-small font-medium text-ink transition hover:bg-surface"
                  >
                    <span className="flex items-center gap-2">
                      <Users size={14} className="text-ink-3" /> Review customer segments
                    </span>
                    <ArrowRight
                      size={14}
                      className="text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
                    />
                  </Link>
                  {topProduct && (
                    <Link
                      to="/poster"
                      state={{ prefill: { productId: topProduct.id } }}
                      className="group flex min-h-[38px] items-center justify-between gap-2 rounded-sm px-2.5 text-small font-medium text-ink transition hover:bg-surface"
                    >
                      <span className="flex items-center gap-2">
                        <ImageIcon size={14} className="text-ink-3" /> Design poster for {topProduct.name}
                      </span>
                      <ArrowRight
                        size={14}
                        className="text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
                      />
                    </Link>
                  )}
                  <Link
                    to="/digest"
                    className="group flex min-h-[38px] items-center justify-between gap-2 rounded-sm px-2.5 text-small font-medium text-ink transition hover:bg-surface"
                  >
                    <span className="flex items-center gap-2">
                      <FileText size={14} className="text-ink-3" /> Read weekly digest
                    </span>
                    <ArrowRight
                      size={14}
                      className="text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
                    />
                  </Link>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

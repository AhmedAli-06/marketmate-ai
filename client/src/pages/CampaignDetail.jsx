import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Calculator,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card, { CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge, { AIBadge } from '../components/ui/Badge.jsx';
import Modal from '../components/ui/Modal.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { PageSkeleton } from '../components/ui/Skeleton.jsx';
import { Field, Input, Select } from '../components/ui/Fields.jsx';
import { useToast } from '../context/ToastContext.jsx';
import * as campaignApi from '../api/campaigns.js';
import * as analyticsApi from '../api/analytics.js';
import * as aiApi from '../api/ai.js';
import * as productApi from '../api/business.js';
import { dateLabel, inr, percent, statusTone, todayInput } from '../utils/format.js';

const EMPTY_METRIC = {
  date: todayInput(),
  impressions: '',
  reach: '',
  clicks: '',
  conversions: '',
  revenue: '',
  spend: '',
};

const IMPACT_TONE = { high: 'bad', med: 'warn', low: 'neutral' };

function totalsFor(rows) {
  const totals = rows.reduce(
    (acc, row) => {
      for (const key of ['impressions', 'reach', 'clicks', 'conversions', 'revenue', 'spend'])
        acc[key] += Number(row[key]) || 0;
      return acc;
    },
    { impressions: 0, reach: 0, clicks: 0, conversions: 0, revenue: 0, spend: 0 }
  );
  return {
    ...totals,
    ctr: totals.impressions ? totals.clicks / totals.impressions : 0,
    conversionRate: totals.clicks ? totals.conversions / totals.clicks : 0,
    roi: totals.spend ? (totals.revenue - totals.spend) / totals.spend : 0,
  };
}

export default function CampaignDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [metricOpen, setMetricOpen] = useState(false);
  const [metricForm, setMetricForm] = useState(EMPTY_METRIC);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [detail, productRows] = await Promise.all([campaignApi.get(id), productApi.listProducts()]);
      setData(detail);
      setProducts(productRows);
      setEditForm({
        title: detail.campaign.title,
        goal: detail.campaign.goal,
        segment: detail.campaign.segment || '',
        startDate: detail.campaign.startDate || '',
        endDate: detail.campaign.endDate || '',
        budget: detail.campaign.budget || 0,
        status: detail.campaign.status,
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const updateCampaign = async (patch, message) => {
    setBusy(true);
    try {
      const updated = await campaignApi.update(id, patch);
      setData((current) => ({ ...current, campaign: updated }));
      setEditForm((current) => ({ ...current, ...patch }));
      toast.success(message);
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const saveEdit = async (event) => {
    event.preventDefault();
    await updateCampaign(
      {
        title: editForm.title,
        goal: editForm.goal,
        segment: editForm.segment,
        startDate: editForm.startDate,
        endDate: editForm.endDate,
        budget: Number(editForm.budget) || 0,
        status: editForm.status,
      },
      'Campaign updated.'
    );
    setEditOpen(false);
  };

  const addMetric = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await analyticsApi.addMetric({
        campaignId: id,
        date: metricForm.date,
        impressions: Number(metricForm.impressions) || 0,
        reach: Number(metricForm.reach) || 0,
        clicks: Number(metricForm.clicks) || 0,
        conversions: Number(metricForm.conversions) || 0,
        revenue: Number(metricForm.revenue) || 0,
        spend: Number(metricForm.spend) || 0,
      });
      setMetricOpen(false);
      setMetricForm(EMPTY_METRIC);
      await load();
      toast.success('Metrics added. Growth Score updated.');
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const analyze = async () => {
    setAnalyzing(true);
    try {
      const report = await aiApi.improvements(id);
      setData((current) => ({ ...current, reports: [report, ...(current.reports || [])] }));
      toast.success('Improvement report ready.');
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await campaignApi.remove(id);
      toast.success('Campaign deleted.');
      navigate('/campaigns');
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <EmptyState
        icon="chart"
        title="Could not load this campaign"
        description={error}
        action={<Button onClick={load}>Try again</Button>}
      />
    );
  }

  const { campaign, metrics, reports } = data;
  const totals = totalsFor(metrics);
  const productNames = products
    .filter((product) => campaign.productIds?.includes(product.id))
    .map((product) => product.name);
  const simulatorLink = `/simulator?productId=${campaign.productIds?.[0] || ''}&discount=${campaign.offer?.value || 0}`;

  return (
    <div>
      <Link
        to="/campaigns"
        className="mb-4 inline-flex items-center gap-1.5 text-small font-medium text-ink-2 transition hover:text-ink"
      >
        <ArrowLeft size={16} /> All campaigns
      </Link>

      <PageHeader
        eyebrow={`${campaign.goal} campaign`}
        title={campaign.title}
        description={campaign.segment || 'No audience set yet.'}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
              Edit
            </Button>
            <Button onClick={analyze} loading={analyzing}>
              <Sparkles size={17} /> Analyze & improve
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge tone={statusTone(campaign.status)}>{campaign.status}</Badge>
        <Badge tone="info">{campaign.goal}</Badge>
        {campaign.channels?.map((channel) => (
          <Badge key={channel}>{channel}</Badge>
        ))}
        <span className="text-small text-ink-3">
          {dateLabel(campaign.startDate)} → {dateLabel(campaign.endDate)} · Budget {inr(campaign.budget)}
        </span>
        <div className="ml-auto flex items-center gap-1">
          {campaign.status !== 'active' && (
            <Button
              variant="ghost"
              size="sm"
              loading={busy}
              onClick={() => updateCampaign({ status: 'active' }, 'Campaign is live.')}
            >
              <RotateCcw size={15} /> Set active
            </Button>
          )}
          {campaign.status !== 'completed' && (
            <Button
              variant="ghost"
              size="sm"
              loading={busy}
              onClick={() => updateCampaign({ status: 'completed' }, 'Campaign marked completed.')}
            >
              <CheckCircle2 size={15} /> Mark completed
            </Button>
          )}
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            aria-label="Delete campaign"
            className="flex h-9 w-9 items-center justify-center rounded-md text-ink-3 transition hover:bg-bad-soft hover:text-bad"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <p className="text-micro font-medium uppercase text-ink-3">Reach</p>
          <p className="tabular mt-1 font-display text-display-sm font-semibold text-ink">
            {totals.reach.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-small text-ink-3">{totals.impressions.toLocaleString('en-IN')} impressions</p>
        </Card>
        <Card>
          <p className="text-micro font-medium uppercase text-ink-3">Click-through rate</p>
          <p className="tabular mt-1 font-display text-display-sm font-semibold text-ink">{percent(totals.ctr, 2)}</p>
          <p className="mt-1 text-small text-ink-3">benchmark 1–3%</p>
        </Card>
        <Card>
          <p className="text-micro font-medium uppercase text-ink-3">Conversions</p>
          <p className="tabular mt-1 font-display text-display-sm font-semibold text-ink">{totals.conversions}</p>
          <p className="mt-1 text-small text-ink-3">{percent(totals.conversionRate, 1)} of clicks</p>
        </Card>
        <Card>
          <p className="text-micro font-medium uppercase text-ink-3">Revenue</p>
          <p className="tabular mt-1 font-display text-display-sm font-semibold text-ink">{inr(totals.revenue)}</p>
          <p className="mt-1 text-small text-ink-3">
            {totals.spend ? `${totals.roi.toFixed(2)}x ROI on ${inr(totals.spend)}` : 'No spend recorded'}
          </p>
        </Card>
      </div>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-4">
          <Card>
            <CardHeader
              eyebrow="Performance"
              title="Daily metrics"
              subtitle={
                metrics.length
                  ? `${metrics.length} days recorded. Add days as the campaign runs.`
                  : 'No numbers yet. Add the first day below.'
              }
              action={
                <Button variant="secondary" size="sm" onClick={() => setMetricOpen(true)}>
                  <Plus size={15} /> Add metrics
                </Button>
              }
            />
            {metrics.length ? (
              <div className="min-w-0 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-small">
                  <thead>
                    <tr className="border-b border-line text-micro uppercase text-ink-3">
                      <th className="pb-2 pr-3 font-medium">Date</th>
                      <th className="pb-2 pr-3 text-right font-medium">Impressions</th>
                      <th className="pb-2 pr-3 text-right font-medium">Clicks</th>
                      <th className="pb-2 pr-3 text-right font-medium">Conversions</th>
                      <th className="pb-2 pr-3 text-right font-medium">Revenue</th>
                      <th className="pb-2 text-right font-medium">Spend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {[...metrics].reverse().map((row) => (
                      <tr key={row.id}>
                        <td className="py-2 pr-3 text-ink-2">
                          {dateLabel(row.date, { day: 'numeric', month: 'short' })}
                        </td>
                        <td className="tabular py-2 pr-3 text-right text-ink">
                          {row.impressions.toLocaleString('en-IN')}
                        </td>
                        <td className="tabular py-2 pr-3 text-right text-ink">{row.clicks.toLocaleString('en-IN')}</td>
                        <td className="tabular py-2 pr-3 text-right text-ink">{row.conversions}</td>
                        <td className="tabular py-2 pr-3 text-right text-ink">{inr(row.revenue)}</td>
                        <td className="tabular py-2 text-right text-ink-2">{inr(row.spend)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                className="border-0 bg-transparent py-6"
                title="No metrics yet"
                description="Add impressions, clicks and revenue from your ads or posts so MarketMate can analyze what worked."
                action={
                  <Button size="sm" onClick={() => setMetricOpen(true)}>
                    <Plus size={15} /> Add first day
                  </Button>
                }
              />
            )}
          </Card>

          <Card>
            <CardHeader eyebrow="The plan" title="Offer and reasoning" />
            {campaign.offer ? (
              <div className="rounded-md border border-line bg-surface-2 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="accent">{campaign.offer.type}</Badge>
                  {campaign.offer.value != null && <Badge tone="info">{campaign.offer.value}%</Badge>}
                  <span className="text-small font-medium text-ink">
                    {campaign.offer.description || 'Offer attached'}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button as={Link} to={simulatorLink} variant="ghost" size="sm">
                    <Calculator size={15} /> Test this offer in the simulator <ArrowRight size={14} />
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-small text-ink-3">No offer attached. You can still analyze performance.</p>
            )}
            {productNames.length > 0 && (
              <p className="mt-3 text-small text-ink-2">
                <span className="font-medium text-ink">Products:</span> {productNames.join(', ')}
              </p>
            )}
            {campaign.aiRationale && <p className="mt-2 text-small text-ink-2">{campaign.aiRationale}</p>}
          </Card>

          <Card>
            <CardHeader eyebrow="Ready to use" title="Campaign content" />
            {campaign.content?.length ? (
              <div className="space-y-3">
                {campaign.content.map((post, index) => (
                  <div key={index} className="rounded-md border border-line p-3">
                    <Badge tone="info" className="capitalize">
                      {post.platform}
                    </Badge>
                    <p className="mt-2 whitespace-pre-wrap text-body text-ink">{post.caption}</p>
                    {post.hashtags?.length > 0 && (
                      <p className="mt-1 text-small text-info">{post.hashtags.join(' ')}</p>
                    )}
                    {post.cta && <p className="mt-1 text-small text-ink-3">CTA: {post.cta}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-small text-ink-3">
                No content attached. Generate content from the planner and save it here.
              </p>
            )}
          </Card>
        </div>

        <Card>
          <CardHeader
            eyebrow="AI recommendations"
            title="What to change next"
            action={<AIBadge source={reports[0]?.source || 'ai'} className={!reports.length ? 'opacity-50' : ''} />}
          />
          {reports.length ? (
            <div className="space-y-4">
              {reports.map((report, reportIndex) => (
                <div key={report.id || reportIndex} className={reportIndex > 0 ? 'border-t border-line pt-4' : ''}>
                  {reportIndex === 0 && <p className="text-body text-ink">{report.summary}</p>}
                  <ul className="mt-3 space-y-1.5 text-small text-ink-2">
                    {(report.insights || []).map((insight) => (
                      <li key={insight} className="flex gap-2">
                        <span className="text-accent">•</span> {insight}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 space-y-2">
                    {(report.actions || []).map((action) => (
                      <div key={action.title} className="rounded-md bg-surface-2 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-small font-medium text-ink">{action.title}</p>
                          <Badge tone={IMPACT_TONE[action.impact] || 'neutral'}>{action.impact}</Badge>
                        </div>
                        <p className="mt-1 text-small text-ink-2">{action.why}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-micro uppercase text-ink-3">
                    {reportIndex === 0 ? 'Latest report' : 'Earlier report'} · {dateLabel(report.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div>
              <p className="text-small text-ink-2">
                MarketMate compares this campaign with local benchmarks. It points at the lowest click-through and
                conversion numbers, then suggests fixes you can do this week.
              </p>
              <Button className="mt-4 w-full" onClick={analyze} loading={analyzing}>
                <Sparkles size={17} /> Analyze this campaign
              </Button>
            </div>
          )}
        </Card>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit campaign"
        subtitle="Keep the dates and budget honest. You can change them any time."
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="campaign-edit-form" loading={busy}>
              Save changes
            </Button>
          </>
        }
      >
        {editForm && (
          <form id="campaign-edit-form" onSubmit={saveEdit} className="space-y-4">
            <Field label="Campaign title">
              {(fieldId) => (
                <Input
                  id={fieldId}
                  required
                  value={editForm.title}
                  onChange={(event) => setEditForm({ ...editForm, title: event.target.value })}
                />
              )}
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Goal">
                {(fieldId) => (
                  <Select
                    id={fieldId}
                    value={editForm.goal}
                    onChange={(event) => setEditForm({ ...editForm, goal: event.target.value })}
                  >
                    {['awareness', 'sales', 'footfall', 'retention'].map((goal) => (
                      <option key={goal} value={goal}>
                        {goal}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Budget (₹)">
                {(fieldId) => (
                  <Input
                    id={fieldId}
                    type="number"
                    min="0"
                    value={editForm.budget}
                    onChange={(event) => setEditForm({ ...editForm, budget: event.target.value })}
                  />
                )}
              </Field>
            </div>
            <Field label="Audience">
              {(fieldId) => (
                <Input
                  id={fieldId}
                  value={editForm.segment}
                  onChange={(event) => setEditForm({ ...editForm, segment: event.target.value })}
                />
              )}
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Start date">
                {(fieldId) => (
                  <Input
                    id={fieldId}
                    type="date"
                    value={editForm.startDate}
                    onChange={(event) => setEditForm({ ...editForm, startDate: event.target.value })}
                  />
                )}
              </Field>
              <Field label="End date">
                {(fieldId) => (
                  <Input
                    id={fieldId}
                    type="date"
                    value={editForm.endDate}
                    onChange={(event) => setEditForm({ ...editForm, endDate: event.target.value })}
                  />
                )}
              </Field>
            </div>
            <Field label="Status">
              {(fieldId) => (
                <Select
                  id={fieldId}
                  value={editForm.status}
                  onChange={(event) => setEditForm({ ...editForm, status: event.target.value })}
                >
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                </Select>
              )}
            </Field>
          </form>
        )}
      </Modal>

      <Modal
        open={metricOpen}
        onClose={() => setMetricOpen(false)}
        title="Add daily metrics"
        subtitle="Pull these numbers from Instagram, WhatsApp or your ad account."
        footer={
          <>
            <Button variant="ghost" onClick={() => setMetricOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="metric-form" loading={busy}>
              <Plus size={16} /> Add day
            </Button>
          </>
        }
      >
        <form id="metric-form" onSubmit={addMetric} className="space-y-4">
          <Field label="Date">
            {(fieldId) => (
              <Input
                id={fieldId}
                type="date"
                required
                value={metricForm.date}
                onChange={(event) => setMetricForm({ ...metricForm, date: event.target.value })}
              />
            )}
          </Field>
          <div className="grid grid-cols-2 gap-3">
            {[
              ['impressions', 'Impressions'],
              ['reach', 'Reach'],
              ['clicks', 'Clicks'],
              ['conversions', 'Conversions'],
              ['revenue', 'Revenue (₹)'],
              ['spend', 'Spend (₹)'],
            ].map(([key, label]) => (
              <Field key={key} label={label}>
                {(fieldId) => (
                  <Input
                    id={fieldId}
                    type="number"
                    min="0"
                    step={key === 'revenue' || key === 'spend' ? '0.01' : '1'}
                    value={metricForm[key]}
                    onChange={(event) => setMetricForm({ ...metricForm, [key]: event.target.value })}
                  />
                )}
              </Field>
            ))}
          </div>
          <p className="rounded-md bg-surface-2 px-3 py-2 text-small text-ink-3">
            <BarChart3 size={14} className="mr-1 inline" /> CTR, conversion rate and ROI are calculated automatically.
          </p>
        </form>
      </Modal>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete campaign?"
        subtitle={`${campaign.title} and its metrics will be removed.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>
              Keep it
            </Button>
            <Button variant="danger" onClick={remove} loading={deleting}>
              <Trash2 size={16} /> Delete
            </Button>
          </>
        }
      >
        <p className="text-body text-ink-2">This cannot be undone.</p>
      </Modal>
    </div>
  );
}

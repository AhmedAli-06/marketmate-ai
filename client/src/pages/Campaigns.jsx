import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Megaphone, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Tabs from '../components/ui/Tabs.jsx';
import Modal from '../components/ui/Modal.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { Input } from '../components/ui/Fields.jsx';
import { CardSkeleton } from '../components/ui/Skeleton.jsx';
import { useToast } from '../context/ToastContext.jsx';
import * as campaignApi from '../api/campaigns.js';
import { dateLabel, inr, statusTone } from '../utils/format.js';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'draft', label: 'Drafts' },
  { value: 'completed', label: 'Completed' },
];

const nextStatus = {
  draft: { label: 'Launch', value: 'active', icon: Megaphone },
  active: { label: 'Complete', value: 'completed', icon: CheckCircle2 },
  completed: { label: 'Reopen', value: 'active', icon: RotateCcw },
};

export default function Campaigns() {
  const toast = useToast();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setCampaigns(await campaignApi.list());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const setStatus = async (campaign, status) => {
    setBusyId(campaign.id);
    try {
      const updated = await campaignApi.update(campaign.id, { status });
      setCampaigns((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      toast.success(
        status === 'completed'
          ? 'Campaign marked completed.'
          : status === 'active'
            ? 'Campaign is live.'
            : 'Campaign saved as draft.'
      );
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await campaignApi.remove(deleteTarget.id);
      setCampaigns((current) => current.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
      toast.success('Campaign deleted.');
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setDeleting(false);
    }
  };

  const counts = FILTERS.reduce((acc, item) => {
    acc[item.value] =
      item.value === 'all' ? campaigns.length : campaigns.filter((campaign) => campaign.status === item.value).length;
    return acc;
  }, {});

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return campaigns.filter((campaign) => {
      if (filter !== 'all' && campaign.status !== filter) return false;
      if (!q) return true;
      return campaign.title.toLowerCase().includes(q) || (campaign.segment || '').toLowerCase().includes(q);
    });
  }, [campaigns, filter, search]);

  const totalBudget = useMemo(() => campaigns.reduce((sum, c) => sum + Number(c.budget || 0), 0), [campaigns]);

  return (
    <div>
      <PageHeader
        eyebrow="Campaigns"
        title="Campaign ledger"
        description="Plan, launch, and audit marketing campaigns against target segments and budgets."
        actions={
          <Button as={Link} to="/planner">
            <Plus size={16} /> New campaign
          </Button>
        }
      />

      {!loading && !error && campaigns.length > 0 && (
        <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Card className="p-4">
            <p className="font-mono text-micro uppercase tracking-[0.06em] text-ink-3">Total</p>
            <p className="tabular mt-1.5 font-display text-display-sm font-semibold text-ink">{counts.all}</p>
          </Card>
          <Card className="p-4">
            <p className="font-mono text-micro uppercase tracking-[0.06em] text-ink-3">Active</p>
            <p className="tabular mt-1.5 font-display text-display-sm font-semibold text-good">{counts.active}</p>
          </Card>
          <Card className="p-4">
            <p className="font-mono text-micro uppercase tracking-[0.06em] text-ink-3">Drafts</p>
            <p className="tabular mt-1.5 font-display text-display-sm font-semibold text-ink">{counts.draft}</p>
          </Card>
          <Card className="p-4">
            <p className="font-mono text-micro uppercase tracking-[0.06em] text-ink-3">Planned budget</p>
            <p className="tabular mt-1.5 font-display text-display-sm font-semibold text-ink">{inr(totalBudget)}</p>
          </Card>
        </div>
      )}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          tabs={FILTERS.map((item) => ({ ...item, count: counts[item.value] }))}
          value={filter}
          onChange={setFilter}
          className="flex-1"
        />
        <div className="relative sm:w-60">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search campaigns…"
            aria-label="Search campaigns"
            className="h-9 pl-8 text-small"
          />
        </div>
      </div>

      {loading && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      )}

      {!loading && error && (
        <EmptyState
          icon="chart"
          title="Could not load campaigns"
          description={error}
          action={<Button onClick={load}>Try again</Button>}
        />
      )}

      {!loading && !error && !visible.length && (
        <EmptyState
          title={filter === 'all' && !search ? 'No campaigns yet' : 'No matching campaigns'}
          description={
            filter === 'all' && !search
              ? 'Plan a campaign around a product and an occasion. MarketMate handles the brief, the offer and the posts.'
              : 'Clear your search or switch status tabs.'
          }
          action={
            <Button as={Link} to="/planner">
              <Plus size={16} /> Plan a campaign
            </Button>
          }
        />
      )}

      {!loading && !error && visible.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((campaign) => {
            const action = nextStatus[campaign.status];
            const ActionIcon = action?.icon;
            const productCount = campaign.productIds?.length || 0;
            return (
              <Card key={campaign.id} interactive className="flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <Badge dot tone={statusTone(campaign.status)}>
                    {campaign.status}
                  </Badge>
                  <Badge className="capitalize">{campaign.goal}</Badge>
                </div>
                <Link to={`/campaigns/${campaign.id}`} className="mt-3 block">
                  <h2 className="text-h2 font-semibold text-ink transition hover:text-accent-text">{campaign.title}</h2>
                </Link>
                <p className="mt-1 font-mono text-micro text-ink-3">
                  {dateLabel(campaign.startDate, { day: 'numeric', month: 'short' })} →{' '}
                  {dateLabel(campaign.endDate, { day: 'numeric', month: 'short' })} · {inr(campaign.budget)}
                </p>
                <p className="mt-2.5 line-clamp-2 flex-1 text-small text-ink-2">
                  {campaign.segment || 'General audience'} · {productCount} product{productCount === 1 ? '' : 's'}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(campaign.channels || []).map((channel) => (
                    <Badge key={channel} tone="neutral" className="capitalize">
                      {channel}
                    </Badge>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                  <Button as={Link} to={`/campaigns/${campaign.id}`} variant="ghost" size="sm">
                    Inspect <ArrowRight size={14} />
                  </Button>
                  <div className="flex items-center gap-1">
                    {action && (
                      <Button
                        variant="secondary"
                        size="sm"
                        loading={busyId === campaign.id}
                        onClick={() => setStatus(campaign, action.value)}
                      >
                        <ActionIcon size={14} /> {action.label}
                      </Button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(campaign)}
                      aria-label={`Delete ${campaign.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-sm text-ink-3 transition hover:bg-bad-soft hover:text-bad"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete campaign?"
        subtitle={deleteTarget ? `${deleteTarget.title} and its metrics will be removed.` : ''}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Keep it
            </Button>
            <Button variant="danger" onClick={confirmDelete} loading={deleting}>
              <Trash2 size={15} /> Delete
            </Button>
          </>
        }
      >
        <p className="text-body text-ink-2">
          This cannot be undone. Improvement reports for this campaign will go too.
        </p>
      </Modal>
    </div>
  );
}

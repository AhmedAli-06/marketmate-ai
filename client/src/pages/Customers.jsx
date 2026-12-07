import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Download,
  Instagram,
  MessageCircle,
  RefreshCw,
  Search,
  Sparkles,
  Upload,
  Users,
} from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card, { CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge, { AIBadge } from '../components/ui/Badge.jsx';
import Tabs from '../components/ui/Tabs.jsx';
import Modal from '../components/ui/Modal.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { CardSkeleton } from '../components/ui/Skeleton.jsx';
import { Field, Input, Select, Textarea } from '../components/ui/Fields.jsx';
import { useToast } from '../context/ToastContext.jsx';
import * as customerApi from '../api/customers.js';
import * as aiApi from '../api/ai.js';
import { dateLabel, inr } from '../utils/format.js';

const SEGMENT_COLORS = ['var(--accent)', 'var(--ink)', 'var(--info)', 'var(--good)', 'var(--ink-3)'];
const CHANNEL_ICON = { instagram: Instagram, whatsapp: MessageCircle };
const SAMPLE_CSV =
  'name,phone,email,totalSpent,orderCount,lastOrderAt,source\nAsha Rao,919876543210,asha@example.com,1450,4,2026-11-28,walk-in';

export default function Customers() {
  const toast = useToast();
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [tab, setTab] = useState('segments');
  const [customers, setCustomers] = useState([]);
  const [segments, setSegments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [segmentFilter, setSegmentFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [importOpen, setImportOpen] = useState(false);
  const [csv, setCsv] = useState('');
  const [importing, setImporting] = useState(false);
  const [personas, setPersonas] = useState(null);
  const [personaLoading, setPersonaLoading] = useState(false);
  const [personaError, setPersonaError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [customerRows, segmentData] = await Promise.all([customerApi.list(), customerApi.segments()]);
      setCustomers(customerRows);
      setSegments(segmentData.segments);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const fetchPersonas = async () => {
    setPersonaLoading(true);
    setPersonaError('');
    try {
      setPersonas(await aiApi.segments({}));
    } catch (requestError) {
      setPersonaError(requestError.message);
    } finally {
      setPersonaLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 'personas' && !personas && !personaLoading) fetchPersonas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return customers.filter((customer) => {
      const matchesSegment = segmentFilter === 'all' || customer.segmentTag === segmentFilter;
      const matchesSearch =
        !term ||
        customer.name.toLowerCase().includes(term) ||
        customer.phone?.toLowerCase().includes(term) ||
        customer.email?.toLowerCase().includes(term);
      return matchesSegment && matchesSearch;
    });
  }, [customers, segmentFilter, search]);

  const importCustomers = async (event) => {
    event.preventDefault();
    if (!csv.trim()) {
      toast.error('Paste a CSV or choose a file first.');
      return;
    }
    setImporting(true);
    try {
      const result = await customerApi.importCustomers({ csv });
      toast.success(`Imported ${result.imported} customer${result.imported === 1 ? '' : 's'}.`);
      setImportOpen(false);
      setCsv('');
      await load();
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setImporting(false);
    }
  };

  const onFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCsv(String(reader.result || ''));
    reader.readAsText(file);
  };

  const totalCustomers = customers.length;
  const totalRevenue = segments.reduce((sum, segment) => sum + segment.revenue, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Customers"
        title="Know who keeps coming back"
        description="Segments update from orders and spend. AI personas suggest who to talk to next."
        actions={
          <Button onClick={() => setImportOpen(true)}>
            <Upload size={17} /> Import customers
          </Button>
        }
      />

      <Tabs
        tabs={[
          { value: 'segments', label: 'Segments', count: totalCustomers },
          { value: 'personas', label: 'AI customer groups' },
        ]}
        value={tab}
        onChange={setTab}
        className="mb-4"
      />

      {loading && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <CardSkeleton key={index} lines={2} />
            ))}
          </div>
          <CardSkeleton lines={6} />
        </div>
      )}

      {!loading && error && (
        <EmptyState
          icon="users"
          title="Could not load customers"
          description={error}
          action={<Button onClick={load}>Try again</Button>}
        />
      )}

      {!loading && !error && tab === 'segments' && (
        <div className="space-y-4">
          {!totalCustomers && (
            <EmptyState
              icon="users"
              title="No customers yet"
              description="Paste your customer list as CSV, or import from the file your POS or delivery app exports."
              action={
                <Button onClick={() => setImportOpen(true)}>
                  <Upload size={17} /> Import your customer list
                </Button>
              }
            />
          )}

          {totalCustomers > 0 && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {segments.map((segment) => (
                  <Card key={segment.name} className="p-4">
                    <p className="text-micro font-medium uppercase text-ink-3">{segment.name}</p>
                    <p className="tabular mt-1 font-display text-h1 font-semibold text-ink">{segment.count}</p>
                    <p className="mt-1 text-small text-ink-3">{segment.percentCustomers}% of customers</p>
                    <div className="mt-3 border-t border-line pt-2 text-small text-ink-2">
                      <p>{segment.percentRevenue}% of revenue</p>
                      <p className="text-ink-3">Avg. spend {inr(segment.avgSpend)}</p>
                    </div>
                  </Card>
                ))}
              </div>

              <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
                <Card>
                  <CardHeader
                    eyebrow="Revenue mix"
                    title="Where the money comes from"
                    subtitle={`${inr(totalRevenue)} lifetime customer value across ${totalCustomers} people.`}
                  />
                  <div className="grid items-center gap-4 sm:grid-cols-[220px_minmax(0,1fr)]">
                    <div
                      className="relative mx-auto h-[210px] w-full min-w-0 max-w-[220px]"
                      role="img"
                      aria-label="Donut chart of customers grouped by segment"
                    >
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={segments}
                            dataKey="revenue"
                            nameKey="name"
                            innerRadius={62}
                            outerRadius={92}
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
                              borderRadius: 12,
                              boxShadow: 'var(--shadow-2)',
                              fontSize: 13,
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="tabular font-display text-h1 font-bold text-ink">{totalCustomers}</span>
                        <span className="text-micro uppercase text-ink-3">customers</span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {segments.map((segment, index) => (
                        <div key={segment.name}>
                          <div className="mb-1 flex items-center justify-between gap-2 text-small">
                            <span className="flex items-center gap-2 text-ink-2">
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ background: SEGMENT_COLORS[index % SEGMENT_COLORS.length] }}
                              />
                              {segment.name}
                            </span>
                            <span className="tabular text-ink-3">{segment.percentRevenue}%</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.max(segment.percentRevenue, 2)}%`,
                                background: SEGMENT_COLORS[index % SEGMENT_COLORS.length],
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>

                <Card>
                  <CardHeader eyebrow="Next step" title="Turn a segment into a campaign" />
                  <div className="space-y-2">
                    {segments
                      .filter((segment) => segment.count > 0)
                      .map((segment) => (
                        <div
                          key={segment.name}
                          className="flex items-center justify-between gap-3 rounded-md border border-line p-3"
                        >
                          <div className="min-w-0">
                            <p className="text-small font-medium text-ink">{segment.name}</p>
                            <p className="text-small text-ink-3">
                              {segment.count} customers · {inr(segment.avgSpend)} avg. spend
                            </p>
                          </div>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() =>
                              navigate('/planner', {
                                state: {
                                  prefill: {
                                    segment: segment.name,
                                    goal: segment.name === 'At-risk' ? 'retention' : 'sales',
                                  },
                                },
                              })
                            }
                          >
                            Plan <ArrowRight size={14} />
                          </Button>
                        </div>
                      ))}
                  </div>
                </Card>
              </div>

              <Card>
                <CardHeader
                  eyebrow="Customer list"
                  title="Everyone in one place"
                  subtitle={`${filtered.length} of ${totalCustomers} shown`}
                  action={
                    <Button variant="ghost" size="sm" onClick={() => setImportOpen(true)}>
                      <Download size={15} /> Import more
                    </Button>
                  }
                />
                <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_220px]">
                  <Field label="Search">
                    {(id) => (
                      <div className="relative">
                        <Search
                          size={16}
                          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3"
                        />
                        <Input
                          id={id}
                          value={search}
                          onChange={(event) => setSearch(event.target.value)}
                          placeholder="Name, phone or email"
                          className="pl-9"
                        />
                      </div>
                    )}
                  </Field>
                  <Field label="Segment">
                    {(id) => (
                      <Select id={id} value={segmentFilter} onChange={(event) => setSegmentFilter(event.target.value)}>
                        <option value="all">All segments</option>
                        {segments.map((segment) => (
                          <option key={segment.name} value={segment.name}>
                            {segment.name}
                          </option>
                        ))}
                      </Select>
                    )}
                  </Field>
                </div>
                <div className="min-w-0 overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left text-small">
                    <thead>
                      <tr className="border-b border-line text-micro uppercase text-ink-3">
                        <th className="pb-2 pr-3 font-medium">Name</th>
                        <th className="pb-2 pr-3 font-medium">Segment</th>
                        <th className="pb-2 pr-3 text-right font-medium">Orders</th>
                        <th className="pb-2 pr-3 text-right font-medium">Spent</th>
                        <th className="pb-2 pr-3 font-medium">Last order</th>
                        <th className="pb-2 font-medium">Source</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {filtered.map((customer) => (
                        <tr key={customer.id} className="transition-colors hover:bg-surface-2/60">
                          <td className="py-2.5 pr-3">
                            <p className="font-medium text-ink">{customer.name}</p>
                            <p className="text-ink-3">{customer.phone || customer.email || 'No contact'}</p>
                          </td>
                          <td className="py-2.5 pr-3">
                            <Badge
                              tone={
                                customer.segmentTag === 'High-value'
                                  ? 'accent'
                                  : customer.segmentTag === 'At-risk'
                                    ? 'warn'
                                    : 'neutral'
                              }
                            >
                              {customer.segmentTag}
                            </Badge>
                          </td>
                          <td className="tabular py-2.5 pr-3 text-right text-ink">{customer.orderCount}</td>
                          <td className="tabular py-2.5 pr-3 text-right text-ink">{inr(customer.totalSpent)}</td>
                          <td className="py-2.5 pr-3 text-ink-2">
                            {dateLabel(customer.lastOrderAt, { day: 'numeric', month: 'short' })}
                          </td>
                          <td className="py-2.5 capitalize text-ink-3">{customer.source}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!filtered.length && (
                    <p className="py-6 text-center text-small text-ink-3">No customers match this filter.</p>
                  )}
                </div>
              </Card>
            </>
          )}
        </div>
      )}

      {!loading && !error && tab === 'personas' && (
        <div>
          <CardHeader
            eyebrow="AI customer groups"
            title="Who you could be talking to"
            subtitle="Built from your business profile and products, not a generic template."
            action={
              <Button variant="ghost" size="sm" onClick={fetchPersonas} loading={personaLoading}>
                <RefreshCw size={15} /> Regenerate
              </Button>
            }
          />
          {personaError && (
            <div className="mb-3 flex items-center justify-between gap-3 rounded-md border border-bad/30 bg-bad-soft px-4 py-3 text-small text-bad">
              {personaError}
              <Button variant="ghost" size="sm" onClick={fetchPersonas}>
                Retry
              </Button>
            </div>
          )}
          {personaLoading && (
            <div className="grid gap-4 md:grid-cols-2">
              <CardSkeleton lines={5} />
              <CardSkeleton lines={5} />
            </div>
          )}
          {!personaLoading && personas && (
            <>
              <div className="mb-3 flex items-center gap-2">
                <AIBadge source={personas.source} />
                <span className="text-small text-ink-3">{personas.segments.length} groups worth a campaign</span>
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {personas.segments.map((persona) => {
                  const ChannelIcon = CHANNEL_ICON[persona.bestChannel] || Users;
                  return (
                    <Card key={persona.name} interactive className="flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-micro font-medium uppercase text-ink-3">{persona.ageRange}</p>
                          <h3 className="mt-0.5 text-h3 font-semibold text-ink">{persona.name}</h3>
                        </div>
                        <Badge tone="accent">
                          <ChannelIcon size={12} /> {persona.bestChannel}
                        </Badge>
                      </div>
                      <p className="mt-2 text-small text-ink-2">{persona.description}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(persona.interests || []).map((interest) => (
                          <Badge key={interest}>{interest}</Badge>
                        ))}
                        <Badge tone="info">{persona.sizeEstimate} group</Badge>
                      </div>
                      <div className="mt-3 flex-1 space-y-2 text-small">
                        <p className="rounded-md bg-surface-2 p-2.5 text-ink-2">
                          <span className="font-medium text-ink">Angle:</span> {persona.messageAngle}
                        </p>
                        <p className="text-ink-3">
                          <span className="font-medium text-ink-2">Trigger:</span> {persona.buyingTrigger}
                        </p>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="mt-3 w-full"
                        onClick={() =>
                          navigate('/planner', {
                            state: { prefill: { segment: persona.name, goal: 'sales', occasion: '' } },
                          })
                        }
                      >
                        <Sparkles size={15} /> Create campaign for this group
                      </Button>
                    </Card>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import customers"
        subtitle="CSV with name, phone, email, totalSpent, orderCount, lastOrderAt, source. Only name is required."
        footer={
          <>
            <Button variant="ghost" onClick={() => setImportOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="import-form" loading={importing}>
              <Upload size={16} /> Import
            </Button>
          </>
        }
      >
        <form id="import-form" onSubmit={importCustomers} className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
              <Upload size={15} /> Choose CSV file
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setCsv(SAMPLE_CSV)}>
              Use sample row
            </Button>
            <input ref={fileRef} type="file" accept=".csv,text/csv,text/plain" className="sr-only" onChange={onFile} />
          </div>
          <Field label="CSV text" helper="Paste from Excel or Google Sheets. The header row is required.">
            {(id) => (
              <Textarea
                id={id}
                rows={8}
                value={csv}
                onChange={(event) => setCsv(event.target.value)}
                placeholder={SAMPLE_CSV}
                className="font-mono text-small"
              />
            )}
          </Field>
        </form>
      </Modal>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Calculator, TrendingDown, TrendingUp } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card, { CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { CardSkeleton } from '../components/ui/Skeleton.jsx';
import { Field, Select, Slider } from '../components/ui/Fields.jsx';
import * as productApi from '../api/business.js';
import { inr } from '../utils/format.js';
import { simulateOffer } from '../utils/simulator.js';

const TOOLTIP_STYLE = {
  background: 'var(--surface)',
  border: '1px solid var(--line)',
  borderRadius: 12,
  boxShadow: 'var(--shadow-2)',
  fontSize: 13,
};

export default function Simulator() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const prefill = location.state?.prefill || {};
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [productId, setProductId] = useState(
    searchParams.get('productId') || prefill.productId || prefill.productIds?.[0] || ''
  );
  const [discount, setDiscount] = useState(
    Math.min(60, Math.max(0, Number(searchParams.get('discount') ?? prefill.discountPercent) || 10))
  );
  const [baseUnits, setBaseUnits] = useState(100);
  const [extraCustomers, setExtraCustomers] = useState(40);
  const [adSpend, setAdSpend] = useState(1500);

  useEffect(() => {
    productApi
      .listProducts()
      .then((rows) => {
        setProducts(rows);
        setProductId((current) => {
          if (current && rows.some((product) => product.id === current)) return current;
          return rows.find((product) => product.isFeatured)?.id || rows[0]?.id || '';
        });
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  const product = products.find((item) => item.id === productId) || null;
  const price = Number(product?.price) || 0;
  const cost = product?.cost != null ? Number(product.cost) : null;

  const math = useMemo(
    () => simulateOffer({ price, cost, discountPercent: discount, baseUnits, extraCustomers, adSpend }),
    [price, cost, discount, baseUnits, extraCustomers, adSpend]
  );
  const costEstimated = math.costEstimated;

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
        action={
          <Button as={Link} to="/products">
            Open products
          </Button>
        }
      />
    );
  }

  if (!products.length) {
    return (
      <EmptyState
        icon="chart"
        title="Add a product first"
        description="The simulator needs a price and a cost before it can show honest profit numbers."
        action={
          <Button as={Link} to="/products">
            Add a product
          </Button>
        }
      />
    );
  }

  const losing = math.profit < math.baselineProfit;
  const negative = math.profit < 0;
  const lowMargin = math.marginPercent < 10;

  return (
    <div>
      <PageHeader
        eyebrow="Offer simulator"
        title="Check the offer before you print it"
        description="Change the discount and expected lift. See the profit, not just the revenue."
        actions={
          <Button as={Link} to="/planner" state={{ prefill: { productIds: productId ? [productId] : [] } }}>
            <Calculator size={17} /> Plan a campaign
          </Button>
        }
      />

      <div className="grid items-start gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Card className="lg:sticky lg:top-20">
          <CardHeader eyebrow="Inputs" title="Build the offer" />
          <div className="space-y-5">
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

            <Slider
              label="Discount"
              value={discount}
              min={0}
              max={60}
              step={1}
              onChange={setDiscount}
              format={(value) => `${value}%`}
            />
            <Slider
              label="Normal monthly units"
              value={baseUnits}
              min={10}
              max={300}
              step={10}
              onChange={setBaseUnits}
              format={(value) => `${value} orders`}
            />
            <Slider
              label="Extra customers"
              value={extraCustomers}
              min={0}
              max={300}
              step={1}
              onChange={setExtraCustomers}
              format={(value) => `+${value}`}
            />
            <Slider label="Ad spend" value={adSpend} min={0} max={5000} step={100} onChange={setAdSpend} format={inr} />

            <div className="rounded-md bg-surface-2 p-3 text-small text-ink-2">
              <div className="flex items-center justify-between gap-2">
                <span>Price after discount</span>
                <span className="tabular font-medium text-ink">{inr(math.offerPrice)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span>Profit per order</span>
                <span className={`tabular font-medium ${math.offerMargin < 0 ? 'text-bad' : 'text-ink'}`}>
                  {inr(math.offerMargin)}
                </span>
              </div>
              {costEstimated && (
                <p className="mt-2 text-warn">
                  Cost is not set for this product, so 40% of price is used as an estimate.
                </p>
              )}
            </div>

            <Button
              as={Link}
              to="/planner"
              state={{ prefill: { productIds: [productId] } }}
              variant="secondary"
              className="w-full"
            >
              Use this product in a campaign <ArrowRight size={16} />
            </Button>
          </div>
        </Card>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <Card variant="hero" className="p-4">
              <p className="font-mono text-micro uppercase tracking-[0.06em] text-ink-3">Profit this month</p>
              <p
                className={`tabular mt-1.5 font-display text-display-sm font-semibold ${negative ? 'text-bad' : 'text-ink'}`}
              >
                {inr(math.profit)}
              </p>
              <p className="mt-1 text-small text-ink-3">with offer &amp; spend</p>
            </Card>
            <Card className="p-4">
              <p className="font-mono text-micro uppercase tracking-[0.06em] text-ink-3">Vs. today</p>
              <p
                className={`tabular mt-1.5 flex items-center gap-1 font-display text-display-sm font-semibold ${losing ? 'text-bad' : 'text-good'}`}
              >
                {losing ? <TrendingDown size={18} /> : <TrendingUp size={18} />}
                {math.profit - math.baselineProfit >= 0 ? '+' : '−'}
                {inr(Math.abs(math.profit - math.baselineProfit))}
              </p>
              <p className="mt-1 text-small text-ink-3">baseline {inr(math.baselineProfit)}</p>
            </Card>
            <Card className="p-4">
              <p className="font-mono text-micro uppercase tracking-[0.06em] text-ink-3">Margin after offer</p>
              <p className="tabular mt-1.5 font-display text-display-sm font-semibold text-ink">
                {math.marginPercent.toFixed(1)}%
              </p>
              <Badge dot tone={lowMargin ? 'bad' : 'good'} className="mt-1.5">
                {lowMargin ? 'Below 10% floor' : 'Safe margin'}
              </Badge>
            </Card>
            <Card className="p-4">
              <p className="font-mono text-micro uppercase tracking-[0.06em] text-ink-3">Break-even lift</p>
              <p className="tabular mt-1.5 font-display text-display-sm font-semibold text-ink">
                {math.breakEvenExtra == null ? '—' : `+${math.breakEvenExtra}`}
              </p>
              <p className="mt-1 text-small text-ink-3">extra orders needed</p>
            </Card>
          </div>

          {(negative || losing || lowMargin) && (
            <div
              className="flex items-start gap-2 rounded-md border border-warn/30 bg-warn-soft px-4 py-3 text-small text-warn"
              role="alert"
            >
              <AlertTriangle size={17} className="mt-0.5 shrink-0" />
              <span>
                {negative
                  ? 'This offer loses money. Raise the price, cut the discount, or lower the ad spend.'
                  : lowMargin
                    ? 'Margin drops below the 10% floor. Try a smaller discount or a bundle instead.'
                    : 'This makes less profit than a normal month. The extra orders do not cover the discount and spend yet.'}
              </span>
            </div>
          )}

          <Card>
            <CardHeader
              eyebrow="Projection"
              title="Profit as extra customers arrive"
              subtitle={`Each additional order adds ${inr(math.offerMargin)} of margin. The dashed line is today's profit.`}
            />
            <div
              className="h-[320px] w-full min-w-0 overflow-hidden"
              role="img"
              aria-label="Area chart of projected profit as extra orders increase, with the break-even line marked"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={math.chart} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="profitFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 6" />
                  <XAxis
                    dataKey="extra"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: 'var(--ink-3)' }}
                    tickFormatter={(value) => `+${value}`}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: 'var(--ink-3)' }}
                    tickFormatter={(value) => inr(value)}
                    width={70}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelFormatter={(value) => `+${value} extra customers`}
                    formatter={(value) => [inr(value), 'Profit']}
                  />
                  <ReferenceLine
                    y={math.baselineProfit}
                    stroke="var(--ink-3)"
                    strokeDasharray="5 5"
                    label={{ value: 'Today', fill: 'var(--ink-3)', fontSize: 11 }}
                  />
                  {math.breakEvenExtra != null && math.breakEvenExtra <= math.maxX && (
                    <ReferenceLine
                      x={
                        math.chart.reduce(
                          (closest, point) =>
                            Math.abs(point.extra - math.breakEvenExtra) < Math.abs(closest.extra - math.breakEvenExtra)
                              ? point
                              : closest,
                          math.chart[0]
                        ).extra
                      }
                      stroke="var(--info)"
                      strokeDasharray="4 4"
                      label={{ value: 'Break-even', fill: 'var(--info)', fontSize: 11 }}
                    />
                  )}
                  <Area
                    type="monotone"
                    dataKey="profit"
                    stroke="var(--accent)"
                    strokeWidth={2.5}
                    fill="url(#profitFill)"
                    activeDot={{ r: 4 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-small text-ink-3">
              Projected revenue {inr(math.revenue)} from {math.units} orders · offer price {inr(math.offerPrice)} ·
              discount {discount}%.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

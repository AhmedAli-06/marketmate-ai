/**
 * Pure profit model behind the Offer Simulator.
 *
 * profit = (price * (1 - discount) - cost) * (baseUnits + extraUnits) - spend
 *
 * Kept free of React so the numbers can be unit tested and reused
 * (for example in the campaign planner preview).
 */
export function simulateOffer({
  price = 0,
  cost = null,
  discountPercent = 0,
  baseUnits = 0,
  extraCustomers = 0,
  adSpend = 0,
  points = 31,
} = {}) {
  const unitPrice = Math.max(0, Number(price) || 0);
  const costEstimated = cost == null;
  const unitCost = costEstimated ? unitPrice * 0.4 : Math.max(0, Number(cost) || 0);
  const discount = Math.min(100, Math.max(0, Number(discountPercent) || 0));
  const base = Math.max(0, Number(baseUnits) || 0);
  const extra = Math.max(0, Number(extraCustomers) || 0);
  const spend = Math.max(0, Number(adSpend) || 0);

  const fullMargin = unitPrice - unitCost;
  const offerPrice = unitPrice * (1 - discount / 100);
  const offerMargin = offerPrice - unitCost;
  const baselineProfit = fullMargin * base;
  const units = base + extra;
  const revenue = offerPrice * units;
  const profit = offerMargin * units - spend;
  const breakEvenExtra = offerMargin > 0 ? Math.max(0, Math.ceil((baselineProfit + spend) / offerMargin - base)) : null;
  const marginPercent = unitPrice ? (offerMargin / unitPrice) * 100 : 0;
  const delta = profit - baselineProfit;
  const maxX = Math.max(200, extra * 2, breakEvenExtra ? Math.min(600, breakEvenExtra * 1.4) : 0);

  const steps = Math.max(2, points);
  const chart = Array.from({ length: steps }, (_, index) => {
    const x = Math.round((maxX / (steps - 1)) * index);
    return { extra: x, profit: Math.round((offerMargin * (base + x) - spend) * 100) / 100 };
  });

  return {
    unitCost,
    costEstimated,
    discount,
    fullMargin,
    offerPrice,
    offerMargin,
    baselineProfit,
    units,
    revenue,
    profit,
    breakEvenExtra,
    marginPercent,
    maxX,
    chart,
    delta,
    // A healthy offer keeps a real margin and does not lose money overall.
    healthy: profit >= 0 && marginPercent >= 10,
  };
}

/** Extra orders required before the offer beats a normal month. */
export function breakEvenUnits(input) {
  const result = simulateOffer(input);
  return result.breakEvenExtra;
}

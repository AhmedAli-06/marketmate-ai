const MAX_LIMIT = 500;
const DEFAULT_LIMIT = 200;

/**
 * Reads ?limit and ?offset and clamps them into a safe window.
 * Keeps list endpoints bounded so one request cannot scan an entire table.
 */
export function pagination(query = {}, { defaultLimit = DEFAULT_LIMIT, maxLimit = MAX_LIMIT } = {}) {
  const requestedLimit = Number(query.limit);
  const requestedOffset = Number(query.offset);
  const limit =
    Number.isFinite(requestedLimit) && requestedLimit > 0
      ? Math.min(maxLimit, Math.floor(requestedLimit))
      : defaultLimit;
  const offset = Number.isFinite(requestedOffset) && requestedOffset > 0 ? Math.floor(requestedOffset) : 0;
  return { limit, offset };
}

/** Adds X-Total-Count style headers so clients can render pager controls. */
export function setPaginationHeaders(res, { total, limit, offset }) {
  res.setHeader('X-Total-Count', String(total));
  res.setHeader('X-Page-Limit', String(limit));
  res.setHeader('X-Page-Offset', String(offset));
  res.setHeader('Access-Control-Expose-Headers', 'X-Total-Count, X-Page-Limit, X-Page-Offset');
}

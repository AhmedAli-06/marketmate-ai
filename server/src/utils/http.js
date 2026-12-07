export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const ok = (res, data, status = 200) => res.status(status).json({ ok: true, data });
export const created = (res, data) => ok(res, data, 201);

import bcrypt from 'bcryptjs';
import { users, businesses } from '../models/index.js';
import { signToken } from '../middleware/auth.js';
import { HttpError } from '../utils/http.js';
import { config } from '../config/env.js';

/** A valid hash used to equalise timing when an email is unknown. */
const DUMMY_HASH = '$2a$10$CwTycUXWue0Thq9StjUM0uJ8U8ZzS7r0d6Qm9i8J0wS1xk2p5gF5e';

const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email });
const publicBusiness = (b) => (b ? { ...b } : null);

export async function register({ name, email, password }) {
  const normalized = email.trim().toLowerCase();
  if (users.findOne({ email: normalized })) {
    throw new HttpError(409, 'An account with this email already exists. Try signing in.');
  }
  const passwordHash = await bcrypt.hash(password, config.bcryptRounds);
  const user = users.insert({ name: name.trim(), email: normalized, passwordHash });
  return { token: signToken(user), user: publicUser(user), business: null };
}

export async function login({ email, password }) {
  const user = users.findOne({ email: email.trim().toLowerCase() });
  // Always run a bcrypt comparison so response timing does not reveal account existence.
  const valid = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !valid) throw new HttpError(401, 'Email or password is incorrect.');
  const business = businesses.findOne({ userId: user.id });
  return { token: signToken(user), user: publicUser(user), business: publicBusiness(business) };
}

export function me(userId) {
  const user = users.findById(userId);
  if (!user) throw new HttpError(404, 'User not found.');
  return {
    user: publicUser(user),
    business: publicBusiness(businesses.findOne({ userId })),
  };
}

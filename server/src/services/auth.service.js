import bcrypt from 'bcryptjs';
import { users, businesses } from '../models/index.js';
import { signToken } from '../middleware/auth.js';
import { HttpError } from '../utils/http.js';

const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email });
const publicBusiness = (b) => (b ? { ...b } : null);

export async function register({ name, email, password }) {
  const normalized = email.trim().toLowerCase();
  if (users.findOne({ email: normalized })) {
    throw new HttpError(409, 'An account with this email already exists. Try signing in.');
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = users.insert({ name: name.trim(), email: normalized, passwordHash });
  return { token: signToken(user), user: publicUser(user), business: null };
}

export async function login({ email, password }) {
  const user = users.findOne({ email: email.trim().toLowerCase() });
  if (!user) throw new HttpError(401, 'Email or password is incorrect.');
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new HttpError(401, 'Email or password is incorrect.');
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

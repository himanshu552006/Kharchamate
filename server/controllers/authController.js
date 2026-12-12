import User from '../models/User.js';
import { clearToken, issueToken } from '../middleware/auth.js';
import { HttpError } from '../middleware/errors.js';
import { loginSchema, profileSchema, registerSchema } from '../validators/schemas.js';

export async function register(req, res) {
  const { password, ...data } = registerSchema.parse(req.body);
  if (await User.exists({ email: data.email })) throw new HttpError(409, 'An account with this email already exists');
  const user = new User(data);
  await user.setPassword(password);
  await user.save();
  issueToken(res, user.id);
  res.status(201).json({ user: user.toPublic() });
}

export async function login(req, res) {
  const { email, password } = loginSchema.parse(req.body);
  const user = await User.findOne({ email }).select('+passwordHash');
  // Same message for both cases so the API does not reveal which emails are registered.
  if (!user || !(await user.checkPassword(password))) throw new HttpError(401, 'Wrong email or password');
  issueToken(res, user.id);
  res.json({ user: user.toPublic() });
}

export function logout(_req, res) {
  clearToken(res);
  res.status(204).end();
}

export async function me(req, res) {
  const user = await User.findById(req.userId);
  if (!user) throw new HttpError(401, 'Please log in');
  res.json({ user: user.toPublic() });
}

export async function updateProfile(req, res) {
  const updates = profileSchema.parse(req.body);
  const user = await User.findByIdAndUpdate(req.userId, updates, { new: true, runValidators: true });
  if (!user) throw new HttpError(404, 'User not found');
  res.json({ user: user.toPublic() });
}

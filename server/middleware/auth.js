import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { HttpError } from './errors.js';

export const COOKIE = 'km_token';
const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: env.isProd, path: '/' };

export function issueToken(res, userId) {
  const token = jwt.sign({ sub: String(userId) }, env.jwtSecret, { expiresIn: env.jwtExpiresIn, algorithm: 'HS256' });
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
}
export const clearToken = (res) => res.clearCookie(COOKIE, cookieOptions);

export function requireAuth(req, _res, next) {
  try {
    const { sub } = jwt.verify(req.cookies?.[COOKIE] || '', env.jwtSecret, { algorithms: ['HS256'] });
    req.userId = sub;
    next();
  } catch {
    next(new HttpError(401, 'Please log in'));
  }
}

// Every request body and query is validated here. Because values must be strings or
// numbers of a known shape, MongoDB operator injection ({"$ne": null}) is rejected.
import { z } from 'zod';
import { CATEGORIES } from '../utils/categories.js';
import { isValidDate } from '../utils/dates.js';

const date = z.string().refine(isValidDate, 'Use a real date in YYYY-MM-DD format');
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM');
const money = z.number().finite().max(10_000_000).multipleOf(0.01, 'At most 2 decimal places');
const email = z.string().trim().toLowerCase().email().max(200);

export const registerSchema = z.object({
  name: z.string().trim().min(1).max(60),
  email,
  // bcrypt only reads the first 72 bytes of a password
  password: z.string().min(8, 'Password needs at least 8 characters').max(72),
  monthlyAllowance: money.min(0).default(0),
});
export const loginSchema = z.object({ email, password: z.string().min(1).max(72) });
export const profileSchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  monthlyAllowance: money.min(0).optional(),
});

export const expenseSchema = z.object({
  amount: money.positive('Amount must be greater than 0'),
  title: z.string().trim().min(1, 'Title is required').max(100),
  category: z.enum(CATEGORIES),
  date,
  notes: z.string().trim().max(500).default(''),
});
export const expenseQuerySchema = z.object({
  month: month.optional(),
  category: z.enum(CATEGORIES).optional(),
  q: z.string().max(100).optional(),
});
export const summaryQuerySchema = z.object({ period: z.enum(['week', 'month']).default('month'), today: date.optional() });

export const budgetQuerySchema = z.object({ month: month.optional() });
export const budgetSchema = z.object({
  month,
  overall: money.min(0),
  categories: z.object(Object.fromEntries(CATEGORIES.map((c) => [c, money.min(0).default(0)]))),
});

export const goalSchema = z.object({ name: z.string().trim().min(1).max(60), target: money.min(1) });
export const contributionSchema = z.object({
  amount: money.refine((n) => n !== 0, 'Amount cannot be 0'),
  date,
});

export const insightsSchema = z.object({ today: date.optional() });
export const receiptSchema = z.object({ text: z.string().trim().min(5).max(5000) });

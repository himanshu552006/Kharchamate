import assert from 'node:assert/strict';
import { test } from 'node:test';
import { budgetSchema, expenseSchema, loginSchema } from '../validators/schemas.js';

const good = { amount: 19.99, title: 'Tea', category: 'Food', date: '2026-12-01' };

test('accepts a normal expense', () => {
  assert.equal(expenseSchema.parse(good).notes, '');
});

test('rejects bad amounts, categories, dates and query injection', () => {
  for (const bad of [{ amount: -5 }, { amount: '5' }, { amount: 1.999 }, { category: 'Fun' }, { date: '2026-02-30' }]) {
    assert.equal(expenseSchema.safeParse({ ...good, ...bad }).success, false, JSON.stringify(bad));
  }
  assert.equal(loginSchema.safeParse({ email: { $ne: null }, password: 'x' }).success, false);
  assert.equal(budgetSchema.safeParse({ month: '2026-13', overall: 1, categories: {} }).success, false);
});

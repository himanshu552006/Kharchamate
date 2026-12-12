import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findDate, parseReceipt } from '../src/utils/receiptParser.js';
import { groupByWeek } from '../src/utils/trend.js';

test('reads a restaurant bill and ignores subtotal and tax lines', () => {
  const r = parseReceipt(`
    SAGAR RESTAURANT
    GSTIN 29ABCDE1234F1Z5
    Date: 05/12/2026  Bill No 4411
    Masala Dosa   2  180.00
    Sub Total        1,180.00
    Total Tax           59.00
    GRAND TOTAL      1,239.00
    Thank you`);
  assert.deepEqual(r, { merchant: 'SAGAR RESTAURANT', amount: 1239, date: '2026-12-05', category: 'Food' });
});

test('handles a total on the next line, no total, and other date formats', () => {
  assert.equal(parseReceipt('City Book House\nTotal\nRs. 450').amount, 450);
  assert.equal(parseReceipt('City Book House\nTotal\nRs. 450').category, 'Education');
  assert.equal(parseReceipt('Metro Card\nRecharge ₹200\nRef 99887766').amount, 200);
  assert.equal(findDate('12 Dec 2026'), '2026-12-12');
  assert.equal(findDate('31/02/2026'), '');
});

test('unreadable text gives empty fields rather than guesses', () => {
  assert.deepEqual(parseReceipt('~~ .. |'), { merchant: '', amount: 0, date: '', category: 'Others' });
});

test('daily totals group into Monday-based weeks', () => {
  const days = ['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08'].map((date) => ({ date, total: 10 }));
  assert.deepEqual(groupByWeek(days), [{ date: '2026-12-05', total: 20 }, { date: '2026-12-07', total: 20 }]);
});

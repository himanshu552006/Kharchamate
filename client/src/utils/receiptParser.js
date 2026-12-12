// Turns noisy OCR text into { merchant, amount, date, category }. Works without any AI.
const KEYWORDS = {
  Food: /restaurant|cafe|café|coffee|pizza|burger|biryani|dhaba|bakery|sweets|canteen|\bmess\b|swiggy|zomato|domino|kfc|mcdonald|chai|juice|\bfoods?\b|kitchen/i,
  Travel: /uber|\bola\b|rapido|metro|irctc|railway|\bbus\b|petrol|diesel|fuel|\bcab\b|\bauto\b|airlines|indigo|parking|\btoll\b/i,
  Education: /book|stationer|tuition|course|college|university|school|library|xerox|photocopy|udemy|coursera|\bexam\b/i,
  Shopping: /mart\b|store|mall|fashion|apparel|clothing|footwear|electronics|amazon|flipkart|myntra|retail|bazaar|supermarket/i,
};
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const AMOUNT = /\d{1,3}(?:,\d{2,3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?/g;

const amountsIn = (line) =>
  (line.match(AMOUNT) || []).map((s) => Number(s.replace(/,/g, ''))).filter((n) => n > 0 && n <= 10_000_000);

function findAmount(lines) {
  // Strongest label first. Within a label the LAST match wins (totals come after items).
  const labels = [
    /grand\s*total|net\s*(amount|payable|total)|amount\s*(payable|paid|due)|total\s*(payable|amount|due|paid)|bill\s*amount/i,
    /\btotal\b/i,
  ];
  for (const label of labels) {
    for (let i = lines.length - 1; i >= 0; i--) {
      const line = lines[i];
      if (!label.test(line) || /sub\s*-?\s*total|total\s*(qty|items?|quantity|tax|gst|savings?|discount)/i.test(line)) continue;
      const found = amountsIn(line).length ? amountsIn(line) : amountsIn(lines[i + 1] || '');
      if (found.length) return found[found.length - 1];
    }
  }
  // No "total" line: take the largest number that looks like money.
  const moneyLike = lines.flatMap((l) =>
    [...l.matchAll(/(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d{1,2})?)|\b(\d[\d,]*\.\d{2})\b/gi)].map((m) =>
      Number((m[1] || m[2]).replace(/,/g, '')),
    ),
  );
  return moneyLike.length ? Math.max(...moneyLike) : 0;
}

function toDate(y, m, d) {
  const year = y < 100 ? 2000 + y : y;
  const date = new Date(Date.UTC(year, m - 1, d));
  const real = date.getUTCFullYear() === year && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
  return real && year >= 2000 && year <= 2100 ? date.toISOString().slice(0, 10) : '';
}

export function findDate(text) {
  let m = text.match(/\b(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})\b/);
  if (m) return toDate(+m[1], +m[2], +m[3]);
  m = text.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})\b/); // Indian order: DD/MM/YYYY
  if (m) return toDate(+m[3], +m[2], +m[1]);
  m = text.match(/\b(\d{1,2})[\s-]*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,'-]*(\d{4}|\d{2})\b/i);
  if (m) return toDate(+m[3], MONTHS.indexOf(m[2].toLowerCase()) + 1, +m[1]);
  return '';
}

export const guessCategory = (text) => Object.keys(KEYWORDS).find((c) => KEYWORDS[c].test(text)) || 'Others';

export function parseReceipt(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const merchant =
    lines.find((l) => (l.match(/[a-z]/gi) || []).length >= 3 && !/invoice|receipt|^bill\b|welcome|gstin|^date|^tel|^ph/i.test(l)) || '';
  const clean = merchant.replace(/^[^a-z0-9]+|[^a-z0-9.)]+$/gi, '').slice(0, 100);
  // The shop name is a better clue than item lines, so check it first.
  const category = guessCategory(clean) !== 'Others' ? guessCategory(clean) : guessCategory(text);
  return { merchant: clean, amount: findAmount(lines), date: findDate(text), category };
}

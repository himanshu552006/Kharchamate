// Sum in integer paise so that 0.1 + 0.2 never becomes 0.30000000000000004.
export const toPaise = (rupees) => Math.round((Number(rupees) || 0) * 100);
export const sumMoney = (values) => values.reduce((acc, v) => acc + toPaise(v), 0) / 100;
export const round2 = (n) => Math.round(n * 100) / 100;
export const formatINR = (n) => {
  const value = round2(n);
  const digits = Number.isInteger(value) ? 0 : 2;
  return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
};

function parsePriceToNumber(priceStr) {
  if (typeof priceStr === 'number') return priceStr;
  if (!priceStr) return 0;

  const cleanStr = String(priceStr).replace(/,/g, '').trim();
  const val = parseFloat(cleanStr.replace(/[^0-9.]/g, ''));

  const lower = cleanStr.toLowerCase();
  if (/\b(crore|cr)\b/.test(lower)) return val * 10000000;
  if (/\b(lakh|lac)\b/.test(lower)) return val * 100000;
  return val;
}

module.exports = { parsePriceToNumber };

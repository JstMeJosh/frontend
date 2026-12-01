const currency = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 2,
});

export function formatMoney(kobo = 0) {
  return currency.format(kobo / 100);
}

export function parseNaira(value) {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) return null;
  const amountKobo = Math.round(Number(value) * 100);
  return Number.isSafeInteger(amountKobo) && amountKobo > 0
    ? amountKobo
    : null;
}

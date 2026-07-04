const currencyFormatter = new Intl.NumberFormat('es-DO', {
  style: 'currency',
  currency: 'DOP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const currencyFormatterDecimals = new Intl.NumberFormat('es-DO', {
  style: 'currency',
  currency: 'DOP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat('es-DO');

const compactNumberFormatter = new Intl.NumberFormat('es-DO', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

export function formatCurrency(value: number, withDecimals = false): string {
  if (!Number.isFinite(value)) return 'RD$0';
  return withDecimals ? currencyFormatterDecimals.format(value) : currencyFormatter.format(value);
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return numberFormatter.format(value);
}

export function formatCompactNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return compactNumberFormatter.format(value);
}
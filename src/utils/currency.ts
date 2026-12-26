export type AppCurrency = 'gbp' | 'eur' | 'usd';

export const CURRENCY_RATES: Record<AppCurrency, number> = {
  gbp: 1,
  eur: 1.17,
  usd: 1.28,
};

export const CURRENCY_SYMBOLS: Record<AppCurrency, string> = {
  gbp: '£',
  eur: '€',
  usd: '$',
};

export function roundMoney(amount: number): number {
  return Math.round(Number(amount || 0) * 100) / 100;
}

export function gbpToCurrency(amountGbp: number, currency: AppCurrency): number {
  return roundMoney(Number(amountGbp || 0) * CURRENCY_RATES[currency]);
}

export function currencyToGbp(amount: number, currency: AppCurrency): number {
  return roundMoney(Number(amount || 0) / CURRENCY_RATES[currency]);
}

export function gbpToEur(amountGbp: number): number {
  return gbpToCurrency(amountGbp, 'eur');
}

export function eurToGbp(amountEur: number): number {
  return currencyToGbp(amountEur, 'eur');
}

export function formatCurrency(amountGbp: number, currency: AppCurrency, decimals = 2): string {
  return new Intl.NumberFormat("es-ES",{style:"currency",currency:currency.toUpperCase(),minimumFractionDigits:decimals,maximumFractionDigits:decimals}).format(gbpToCurrency(amountGbp,currency));
}

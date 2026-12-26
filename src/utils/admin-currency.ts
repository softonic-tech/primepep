import { eurToGbp, gbpToEur } from './currency';

export { eurToGbp, gbpToEur };

/** Convert an order amount from canonical GBP storage to admin-default EUR display. */
export function orderAmountToEur(
  amount: number,
  currency: string = 'gbp',
  currencyRate = 1,
): number {
  void currency;
  void currencyRate;
  return gbpToEur(amount);
}

/** Format a GBP-base catalog/admin amount as EUR. */
export function formatAdminEur(amountGbp: number, decimals = 2): string {
  return `€${gbpToEur(amountGbp).toFixed(decimals)}`;
}

/** Format an order monetary field as EUR from canonical GBP storage. */
export function formatOrderEur(
  amount: number,
  currency?: string,
  currencyRate?: number,
  decimals = 2,
): string {
  return `€${orderAmountToEur(amount, currency, currencyRate).toFixed(decimals)}`;
}

/** Format a GBP aggregate as admin-default EUR. */
export function formatAdminEurRaw(amount: number, decimals = 2): string {
  return formatAdminEur(amount, decimals);
}

/** GBP (storage) → EUR string for admin edit inputs. */
export function adminGbpToInputEur(amountGbp: number): string {
  return gbpToEur(amountGbp).toFixed(2);
}

/** EUR admin input → GBP for API / database. */
export function adminInputEurToGbp(amountEur: number): number {
  return eurToGbp(amountEur);
}

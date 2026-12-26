import { useEffect, useState } from 'react';
import type { CartItem } from '@/context/CartContext';
import {
  BLACK_MONTH_SETTING_KEY,
  DEFAULT_BLACK_MONTH_SETTINGS,
  getSiteSetting,
  type BlackMonthSettings,
} from '@/lib/settings';

export function isBacWaterItem(item: Pick<CartItem, 'productId' | 'name'>): boolean {
  const id = item.productId.toLowerCase();
  if (id.includes('bac-water') || id.includes('bacteriostatic')) return true;
  const name = (item.name ?? '').toLowerCase();
  return name.includes('bacteriostatic') || /\bbac\s*water\b/.test(name);
}

export function isBlackMonthEligible(item: CartItem): boolean {
  return !item.isFree && !isBacWaterItem(item);
}

/** Places a free line of the same product (matching quantity) right after each eligible paid line. */
export function withBlackMonthFreeItems(items: CartItem[], enabled: boolean): CartItem[] {
  if (!enabled) return items;
  const result: CartItem[] = [];
  for (const item of items) {
    result.push(item);
    if (!isBlackMonthEligible(item)) continue;
    result.push({
      ...item,
      price: 0,
      basePrice: undefined,
      isFree: true,
      isPromoFree: true,
    });
  }
  return result;
}

export function useBlackMonthSettings(): BlackMonthSettings {
  const [settings, setSettings] = useState<BlackMonthSettings>(DEFAULT_BLACK_MONTH_SETTINGS);

  useEffect(() => {
    let cancelled = false;
    getSiteSetting(BLACK_MONTH_SETTING_KEY, DEFAULT_BLACK_MONTH_SETTINGS).then((s) => {
      if (!cancelled) setSettings(s);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return settings;
}

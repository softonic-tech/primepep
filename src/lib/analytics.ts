/**
 * GA4 ecommerce events via GTM dataLayer.
 * Push shape matches GA4 recommended events so GTM Preview shows them under Data Layer.
 */

import type { CartItem } from '@/context/CartContext';
import type { AppCurrency } from '@/utils/currency';
import { gbpToCurrency, roundMoney } from '@/utils/currency';

export type Ga4Item = {
  item_id: string;
  item_name: string;
  item_variant?: string;
  price: number;
  quantity: number;
};

export type EcommercePayload = {
  currency: string;
  value: number;
  items: Ga4Item[];
  transaction_id?: string;
  shipping?: number;
  payment_type?: string;
};

const PURCHASE_STASH_KEY = 'primepep_ga4_purchase_pending';
const PURCHASE_FIRED_PREFIX = 'primepep_ga4_purchase_fired:';

declare global {
  interface Window {
    dataLayer: any[];
  }
}

export function ensureDataLayer(): Record<string, unknown>[] {
  if (typeof window === 'undefined') return [];
  window.dataLayer = window.dataLayer || [];
  return window.dataLayer;
}

/** Custom (non-ecommerce) events such as contact form submit. */
export function pushDataLayerEvent(
  event: string,
  params: Record<string, unknown> = {},
  onDone?: () => void,
): void {
  const dataLayer = ensureDataLayer();
  const payload: Record<string, unknown> = { event, ...params };
  if (!onDone) {
    dataLayer.push(payload);
    return;
  }
  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    onDone();
  };
  payload.eventCallback = finish;
  payload.eventTimeout = 800;
  dataLayer.push(payload);
  setTimeout(finish, 800);
}

/** Fired when the contact form is submitted, before the mail app opens. */
export function trackContactFormSubmit(params: { subject?: string }, onDone?: () => void): void {
  pushDataLayerEvent(
    'contact_form_submit',
    {
      form_id: 'contact-form',
      form_name: 'contact',
      form_subject: params.subject || '',
    },
    onDone,
  );
}

/** Clear previous ecommerce object then push event (GA4 via GTM best practice). */
export function pushEcommerceEvent(event: string, ecommerce: EcommercePayload): void {
  const dataLayer = ensureDataLayer();
  dataLayer.push({ ecommerce: null });
  dataLayer.push({
    event,
    ecommerce: {
      ...ecommerce,
      currency: ecommerce.currency,
      value: roundMoney(ecommerce.value),
      items: ecommerce.items.map((item) => ({
        ...item,
        price: roundMoney(item.price),
      })),
    },
  });
}

export function toGa4Currency(currency: AppCurrency | string): string {
  return String(currency || 'eur').toUpperCase();
}

export function convertGbp(amountGbp: number, currency: AppCurrency): number {
  return gbpToCurrency(amountGbp, currency);
}

export function cartItemsToGa4(
  items: Array<Pick<CartItem, 'productId' | 'name' | 'dosage' | 'price' | 'quantity' | 'isFree'>>,
  currency: AppCurrency,
): Ga4Item[] {
  return items
    .filter((item) => !item.isFree)
    .map((item) => ({
      item_id: item.productId,
      item_name: item.name,
      item_variant: String(item.dosage),
      price: convertGbp(item.price, currency),
      quantity: item.quantity,
    }));
}

export function sumGa4ItemsValue(items: Ga4Item[]): number {
  return roundMoney(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
}

export function trackViewItem(params: {
  currency: AppCurrency;
  itemId: string;
  itemName: string;
  priceGbp: number;
  itemVariant?: string;
  quantity?: number;
}): void {
  const price = convertGbp(params.priceGbp, params.currency);
  const quantity = params.quantity ?? 1;
  const items: Ga4Item[] = [
    {
      item_id: params.itemId,
      item_name: params.itemName,
      item_variant: params.itemVariant,
      price,
      quantity,
    },
  ];
  pushEcommerceEvent('view_item', {
    currency: toGa4Currency(params.currency),
    value: roundMoney(price * quantity),
    items,
  });
}

export function trackAddToCart(params: {
  currency: AppCurrency;
  itemId: string;
  itemName: string;
  priceGbp: number;
  quantity: number;
  itemVariant?: string;
}): void {
  const price = convertGbp(params.priceGbp, params.currency);
  const items: Ga4Item[] = [
    {
      item_id: params.itemId,
      item_name: params.itemName,
      item_variant: params.itemVariant,
      price,
      quantity: params.quantity,
    },
  ];
  pushEcommerceEvent('add_to_cart', {
    currency: toGa4Currency(params.currency),
    value: roundMoney(price * params.quantity),
    items,
  });
}

export function trackBeginCheckout(params: {
  currency: AppCurrency;
  items: CartItem[];
  valueGbp?: number;
}): void {
  const items = cartItemsToGa4(params.items, params.currency);
  if (!items.length) return;
  const value =
    params.valueGbp != null
      ? convertGbp(params.valueGbp, params.currency)
      : sumGa4ItemsValue(items);
  pushEcommerceEvent('begin_checkout', {
    currency: toGa4Currency(params.currency),
    value,
    items,
  });
}

export function trackAddPaymentInfo(params: {
  currency: AppCurrency;
  items: CartItem[];
  valueGbp: number;
  paymentType: string;
}): void {
  const items = cartItemsToGa4(params.items, params.currency);
  if (!items.length) return;
  pushEcommerceEvent('add_payment_info', {
    currency: toGa4Currency(params.currency),
    value: convertGbp(params.valueGbp, params.currency),
    payment_type: params.paymentType,
    items,
  });
}

export type PurchaseTrackParams = {
  transactionId: string;
  currency: AppCurrency;
  items: CartItem[];
  valueGbp: number;
  shippingGbp?: number;
};

function purchasePayload(params: PurchaseTrackParams): EcommercePayload {
  const items = cartItemsToGa4(params.items, params.currency);
  return {
    transaction_id: params.transactionId,
    currency: toGa4Currency(params.currency),
    value: convertGbp(params.valueGbp, params.currency),
    shipping:
      params.shippingGbp != null ? convertGbp(params.shippingGbp, params.currency) : undefined,
    items,
  };
}

function hasPurchaseFired(transactionId: string): boolean {
  if (typeof window === 'undefined' || !transactionId) return false;
  try {
    return sessionStorage.getItem(PURCHASE_FIRED_PREFIX + transactionId) === '1';
  } catch {
    return false;
  }
}

function markPurchaseFired(transactionId: string): void {
  if (typeof window === 'undefined' || !transactionId) return;
  try {
    sessionStorage.setItem(PURCHASE_FIRED_PREFIX + transactionId, '1');
  } catch {
    // ignore
  }
}

/** Persist purchase for redirect success pages; also used for dedupe. */
export function stashPurchaseEvent(params: PurchaseTrackParams): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(PURCHASE_STASH_KEY, JSON.stringify(purchasePayload(params)));
  } catch {
    // ignore
  }
}

/** Fire purchase once per transaction_id after successful order confirmation. */
export function trackPurchase(params: PurchaseTrackParams): void {
  const id = String(params.transactionId || '').trim();
  if (!id || hasPurchaseFired(id)) return;
  const ecommerce = purchasePayload(params);
  if (!ecommerce.items.length) return;
  pushEcommerceEvent('purchase', ecommerce);
  markPurchaseFired(id);
  try {
    sessionStorage.removeItem(PURCHASE_STASH_KEY);
  } catch {
    // ignore
  }
}

/** Flush a previously stashed purchase (e.g. /checkout/success). */
export function flushStashedPurchase(transactionIdFallback?: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = sessionStorage.getItem(PURCHASE_STASH_KEY);
    if (!raw) return;
    const ecommerce = JSON.parse(raw) as EcommercePayload;
    const id = String(ecommerce.transaction_id || transactionIdFallback || '').trim();
    if (!id || hasPurchaseFired(id)) {
      sessionStorage.removeItem(PURCHASE_STASH_KEY);
      return;
    }
    if (!ecommerce.items?.length) {
      sessionStorage.removeItem(PURCHASE_STASH_KEY);
      return;
    }
    pushEcommerceEvent('purchase', { ...ecommerce, transaction_id: id });
    markPurchaseFired(id);
    sessionStorage.removeItem(PURCHASE_STASH_KEY);
  } catch (err) {
    console.error('flushStashedPurchase failed:', err);
  }
}

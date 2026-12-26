import { supabase } from '@/lib/supabase';
import type { TranslationKey } from '@/context/LanguageContext';

export type TranslateFn = (key: TranslationKey, vars?: Record<string, string | number>) => string;

/**
 * Canonical order statuses used across checkout + admin.
 * Any status the DB returns that isn't in this list falls back to
 * `OrderStage.Placed` in the timeline.
 */
export type OrderStatus =
  | 'pending_payment'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | (string & {});

export interface TrackOrderItem {
  name: string;
  dosage: string;
  quantity: number;
  is_free: boolean;
}

export interface TrackOrderResult {
  order_number: string;
  status: OrderStatus;
  payment_status: string | null;
  created_at: string;
  paid_at: string | null;
  tracking_number: string | null;
  shipping_method: string | null;
  shipping_state: string | null;
  shipping_postcode: string | null;
  subtotal: number;
  shipping_cost: number;
  discount_amount: number;
  total: number;
  items: TrackOrderItem[];
}

export const TRACKING_STAGE_KEYS = ['placed', 'paid', 'processing', 'shipped', 'delivered'] as const;

export type TrackingStageKey = (typeof TRACKING_STAGE_KEYS)[number];

export interface TrackingStage {
  key: TrackingStageKey;
  label: string;
  description: string;
}

export function getTrackingStages(t: TranslateFn): TrackingStage[] {
  return [
    {
      key: 'placed',
      label: t('trackOrder.stage.placed.label'),
      description: t('trackOrder.stage.placed.description'),
    },
    {
      key: 'paid',
      label: t('trackOrder.stage.paid.label'),
      description: t('trackOrder.stage.paid.description'),
    },
    {
      key: 'processing',
      label: t('trackOrder.stage.processing.label'),
      description: t('trackOrder.stage.processing.description'),
    },
    {
      key: 'shipped',
      label: t('trackOrder.stage.shipped.label'),
      description: t('trackOrder.stage.shipped.description'),
    },
    {
      key: 'delivered',
      label: t('trackOrder.stage.delivered.label'),
      description: t('trackOrder.stage.delivered.description'),
    },
  ];
}

export function getStatusLabel(status: string, cancelled: boolean, t: TranslateFn): string {
  if (cancelled) return t('trackOrder.status.cancelled');

  const s = (status || '').toLowerCase();
  if (s === 'delivered') return t('trackOrder.status.delivered');
  if (s === 'shipped') return t('trackOrder.status.shipped');
  if (s === 'processing') return t('trackOrder.status.processing');
  if (s === 'pending_payment') return t('trackOrder.status.pendingPayment');

  return status || t('trackOrder.status.unknown');
}

/**
 * Normalises the user-entered order reference:
 *   * upper-cases
 *   * strips surrounding whitespace
 *   * strips a leading "PEP-" or "PEP" prefix
 *   * strips a leading "#" if the user pasted the full display (e.g. "#ABCD1234")
 * The RPC on the server accepts either raw or PEP-prefixed form so this is
 * purely a tidy-up for the client-side validator.
 */
export function normalizeOrderNumberInput(raw: string): string {
  const trimmed = (raw || '').trim().toUpperCase();
  return trimmed.replace(/^#/, '').replace(/^PEP-?/, '');
}

/**
 * Look up a single order by (order_number, email).
 *
 * Uses the `track_order` SECURITY DEFINER RPC (see
 * `supabase/sql/rpc_track_order.sql`). Returns `null` when the pair doesn't
 * match any order — the RPC deliberately collapses "not found" and "wrong
 * email" into the same NULL response to avoid enabling enumeration.
 */
export async function lookupOrderTracking(
  orderNumber: string,
  email: string,
  t: TranslateFn,
): Promise<{ data: TrackOrderResult | null; error: string | null }> {
  const normalized = normalizeOrderNumberInput(orderNumber);
  const cleanEmail = (email || '').trim().toLowerCase();

  if (!normalized) return { data: null, error: t('trackOrder.error.enterOrderNumber') };
  if (!cleanEmail) return { data: null, error: t('trackOrder.error.enterEmail') };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) {
    return { data: null, error: t('trackOrder.error.invalidEmail') };
  }

  try {
    const { data, error } = await supabase.rpc('track_order', {
      p_order_number: normalized,
      p_email: cleanEmail,
    });

    if (error) {
      console.error('[trackOrder] RPC error:', error);
      return { data: null, error: t('trackOrder.error.serverUnreachable') };
    }

    if (!data) {
      return {
        data: null,
        error: t('trackOrder.error.notFound'),
      };
    }

    return { data: data as TrackOrderResult, error: null };
  } catch (err) {
    console.error('[trackOrder] unexpected error:', err);
    return { data: null, error: t('trackOrder.error.generic') };
  }
}

/**
 * Map the raw DB status + payment_status onto the timeline — the index of the
 * furthest reached stage. Anything we don't recognise is conservatively
 * treated as just-placed.
 */
export function resolveCurrentStageIndex(order: TrackOrderResult): number {
  const status = (order.status || '').toLowerCase();
  const payment = (order.payment_status || '').toLowerCase();

  if (status === 'delivered') return 4;
  if (status === 'shipped') return 3;
  if (status === 'processing') return 2;

  // Pending payment but payment has been confirmed → show "Payment Received".
  if (payment === 'confirmed' || payment === 'paid' || order.paid_at) return 1;

  return 0;
}

export function isCancelled(order: TrackOrderResult): boolean {
  return (order.status || '').toLowerCase() === 'cancelled';
}

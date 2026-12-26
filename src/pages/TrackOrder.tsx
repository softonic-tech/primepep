import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {

  Package,
  Search,
  Check,
  Truck,
  CreditCard,
  Box,
  Home,
  AlertCircle,
  XCircle,
  Copy,
  Loader2,
  ShieldCheck,
  Mail,
} from 'lucide-react';

import {
  lookupOrderTracking,
  resolveCurrentStageIndex,
  isCancelled,
  getTrackingStages,
  getStatusLabel,
  type TrackOrderResult,
  type TrackingStage,
  type TranslateFn,
} from '@/lib/trackOrder';
import { sendOrderTrackingUpdate } from '@/lib/email';
import { formatOrderNumberDisplay } from '@/utils/order-number';
import { useCurrency } from '@/context/CurrencyContext';
import { useLanguage } from '@/context/LanguageContext';
import type { AppLanguage } from '@/context/LanguageContext';

// Throttle duplicate status emails so re-submits don't spam the customer.
// Keyed by (order_number, email) and stored in sessionStorage — resets every tab.
const TRACK_EMAIL_COOLDOWN_MS = 2 * 60 * 1000; // 2 minutes

function trackEmailCooldownKey(orderNumber: string, email: string): string {
  return `primepep_track_email_sent:${orderNumber.toLowerCase()}:${email.toLowerCase()}`;
}

function shouldSendTrackEmail(orderNumber: string, email: string): boolean {
  try {
    const raw = sessionStorage.getItem(trackEmailCooldownKey(orderNumber, email));
    if (!raw) return true;
    const ts = Number(raw);
    if (!Number.isFinite(ts)) return true;
    return Date.now() - ts > TRACK_EMAIL_COOLDOWN_MS;
  } catch {
    return true;
  }
}

function markTrackEmailSent(orderNumber: string, email: string) {
  try {
    sessionStorage.setItem(trackEmailCooldownKey(orderNumber, email), String(Date.now()));
  } catch {
    // sessionStorage can fail in private mode — we just skip the cooldown.
  }
}

const STAGE_ICONS = [Package, CreditCard, Box, Truck, Home] as const;

function localeForLanguage(language: AppLanguage): string {
  return language === 'es' ? 'es-ES' : 'en-GB';
}

function formatDate(iso: string | null | undefined, language: AppLanguage): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString(localeForLanguage(language), {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function formatShippingMethod(m: string | null): string {
  if (!m) return '';
  return m
    .split(/[_\s-]+/)
    .map((p) => (p ? p.charAt(0).toUpperCase() + p.slice(1).toLowerCase() : ''))
    .join(' ');
}

export default function TrackOrder() {
  const location = useLocation();
  const { t, language } = useLanguage();

  const [orderInput, setOrderInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<TrackOrderResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [emailState, setEmailState] = useState<'idle' | 'sending' | 'sent' | 'cooldown' | 'failed'>('idle');
  const [emailSentTo, setEmailSentTo] = useState<string>('');

  const trackingStages = useMemo(() => getTrackingStages(t), [t]);

  // Prefill from ?order=XXXX&email=foo@bar.com for deep-linking from email/receipts.
  useEffect(() => {
    const params = new URLSearchParams(location.search || '');
    const o = params.get('order');
    const e = params.get('email');
    if (o) setOrderInput(o);
    if (e) setEmailInput(e);
  }, [location.search]);

  const currentStage = useMemo(() => (result ? resolveCurrentStageIndex(result) : -1), [result]);
  const cancelled = useMemo(() => (result ? isCancelled(result) : false), [result]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setEmailState('idle');
    setEmailSentTo('');
    setSubmitting(true);
    try {
      const { data, error: err } = await lookupOrderTracking(orderInput, emailInput, t);
      if (err) {
        setError(err);
        return;
      }
      setResult(data);

      if (data) {
        const cleanEmail = emailInput.trim().toLowerCase();
        if (!shouldSendTrackEmail(data.order_number, cleanEmail)) {
          setEmailState('cooldown');
          setEmailSentTo(cleanEmail);
        } else {
          setEmailState('sending');
          setEmailSentTo(cleanEmail);
          void sendOrderTrackingUpdate(cleanEmail, {
            order_number: data.order_number,
            status: data.status,
            payment_status: data.payment_status,
            tracking_number: data.tracking_number,
            shipping_method: data.shipping_method,
            total: data.total,
          })
            .then((res) => {
              if (res.ok) {
                markTrackEmailSent(data.order_number, cleanEmail);
                setEmailState('sent');
              } else {
                console.warn('[trackOrder] status email failed:', res.error);
                setEmailState('failed');
              }
            })
            .catch((sendErr) => {
              console.warn('[trackOrder] status email threw:', sendErr);
              setEmailState('failed');
            });
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const copyOrderNumber = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(formatOrderNumberDisplay(result.order_number));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // noop — clipboard may be blocked
    }
  };

  return (
    <div className="min-h-screen" >
      

      {/* Top nav */}
      

      <main className="relative z-10 px-6 lg:px-12 py-12 lg:py-20">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="w-16 h-16 mx-auto rounded-2xl seda flex items-center justify-center mb-6">
              <Package className="w-8 h-8 acento" />
            </div>
            <span className="eyebrow mb-4 block">{t('trackOrder.eyebrow')}</span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tinta mb-4">
              {t('trackOrder.titleBefore')}
              <span className="gradient-text">{t('trackOrder.titleHighlight')}</span>
            </h1>
            <p className="text-base sm:text-lg suave">{t('trackOrder.subtitle')}</p>
          </div>

          {/* Lookup form */}
          <form
            onSubmit={onSubmit}
            className="p-5 sm:p-6 rounded-2xl papel border borde mb-8"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="trk-order"
                  className="block text-xs font-semibold suave uppercase tracking-wider mb-2"
                >
                  {t('trackOrder.orderNumberLabel')}
                </label>
                <input
                  id="trk-order"
                  name="order"
                  type="text"
                  autoComplete="off"
                  inputMode="text"
                  spellCheck={false}
                  value={orderInput}
                  onChange={(e) => setOrderInput(e.target.value)}
                  placeholder={t('trackOrder.orderNumberPlaceholder')}
                  className="w-full px-4 py-3 rounded-xl papel border borde tinta placeholder-[#5A667E] font-mono tracking-wider focus:outline-none focus:border-[#FF72A7] transition-colors"
                  disabled={submitting}
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="trk-email"
                  className="block text-xs font-semibold suave uppercase tracking-wider mb-2"
                >
                  {t('trackOrder.emailLabel')}
                </label>
                <input
                  id="trk-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder={t('trackOrder.emailPlaceholder')}
                  className="w-full px-4 py-3 rounded-xl papel border borde tinta placeholder-[#5A667E] focus:outline-none focus:border-[#FF72A7] transition-colors"
                  disabled={submitting}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary mt-5 w-full flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t('trackOrder.submitting')}
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  {t('trackOrder.submit')}
                </>
              )}
            </button>

            {error && (
              <div className="mt-4 flex items-start gap-2 p-3 rounded-xl seda border borde">
                <AlertCircle className="w-4 h-4 acento flex-shrink-0 mt-0.5" />
                <p className="text-sm tinta">{error}</p>
              </div>
            )}

            <p className="mt-4 flex items-center gap-2 text-xs acento">
              <ShieldCheck className="w-3.5 h-3.5" />
              {t('trackOrder.privacyNote')}
            </p>
          </form>

          {/* Result */}
          {result && (
            <div className="p-5 sm:p-7 rounded-2xl papel border borde">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 mb-6 border-b borde">
                <div>
                  <p className="text-xs font-semibold suave uppercase tracking-wider mb-1">
                    {t('trackOrder.resultOrderNumber')}
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-xl sm:text-2xl font-bold tinta font-mono tracking-wider">
                      {formatOrderNumberDisplay(result.order_number)}
                    </span>
                    <button
                      type="button"
                      onClick={copyOrderNumber}
                      title={t('trackOrder.copyOrderNumber')}
                      className="p-1.5 rounded-lg suave  hover:bg-[rgba(255,114,167,0.08)] transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <p className="text-xs acento mt-1">
                    {t('trackOrder.placedAt', { date: formatDate(result.created_at, language) })}
                  </p>
                </div>

                <StatusBadge status={result.status} cancelled={cancelled} t={t} />
              </div>

              {/* Email confirmation strip */}
              {emailState !== 'idle' && emailSentTo && (
                <EmailStatusStrip state={emailState} email={emailSentTo} t={t} />
              )}

              {/* Timeline or cancelled banner */}
              {cancelled ? (
                <div className="p-5 rounded-xl seda border borde flex items-start gap-3">
                  <XCircle className="w-5 h-5 acento flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold tinta mb-1">
                      {t('trackOrder.cancelledHeading')}
                    </p>
                    <p className="text-sm suave">{t('trackOrder.cancelledDescription')}</p>
                  </div>
                </div>
              ) : (
                <Timeline
                  currentStage={currentStage}
                  order={result}
                  stages={trackingStages}
                  language={language}
                  t={t}
                />
              )}

              {/* Tracking number */}
              {result.tracking_number && !cancelled && (
                <div className="mt-6 p-4 rounded-xl seda border borde">
                  <div className="flex items-start gap-3">
                    <Truck className="w-5 h-5 acento flex-shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold acento uppercase tracking-wider mb-1">
                        {t('trackOrder.trackingNumberLabel')}
                      </p>
                      <p className="text-sm font-mono tinta break-all">{result.tracking_number}</p>
                      {result.shipping_method && (
                        <p className="text-xs suave mt-1">
                          {t('trackOrder.shippingVia', {
                            method: formatShippingMethod(result.shipping_method),
                          })}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Items */}
              {result.items.length > 0 && (
                <div className="mt-6">
                  <p className="text-xs font-semibold suave uppercase tracking-wider mb-3">
                    {t('trackOrder.itemsCount', { count: result.items.length })}
                  </p>
                  <div className="rounded-xl papel border borde divide-y divide-[rgba(244,246,250,0.04)]">
                    {result.items.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-3 px-4 py-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium tinta truncate">
                            {item.name}
                            {item.is_free && (
                              <span className="ml-2 inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold acento seda uppercase tracking-wider">
                                {t('trackOrder.itemFree')}
                              </span>
                            )}
                          </p>
                          <p className="text-xs suave">{item.dosage}</p>
                        </div>
                        <span className="text-sm font-mono suave flex-shrink-0">
                          {t('trackOrder.itemQuantity', { quantity: item.quantity })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Totals */}
              <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                <Totals label={t('trackOrder.subtotal')} value={result.subtotal} />
                <Totals label={t('trackOrder.shipping')} value={result.shipping_cost} />
                <Totals label={t('trackOrder.total')} value={result.total} emphasize />
              </div>
            </div>
          )}

          {/* Helpful info when no result yet */}
          {!result && !error && !submitting && (
            <div className="text-center text-sm acento leading-relaxed">{t('trackOrder.helpHint')}</div>
          )}
        </div>
      </main>
    </div>
  );
}

function StatusBadge({
  status,
  cancelled,
  t,
}: {
  status: string;
  cancelled: boolean;
  t: TranslateFn;
}) {
  const s = (status || '').toLowerCase();
  let color = '#A9B3C7';
  let bg = 'rgba(169,179,199,0.12)';
  const label = getStatusLabel(status, cancelled, t);

  if (cancelled) {
    color = '#EF4444';
    bg = 'rgba(239,68,68,0.12)';
  } else if (s === 'delivered') {
    color = '#22C55E';
    bg = 'rgba(34,197,94,0.12)';
  } else if (s === 'shipped') {
    color = '#FF72A7';
    bg = 'rgba(255,114,167,0.12)';
  } else if (s === 'processing') {
    color = '#8B5CF6';
    bg = 'rgba(139,92,246,0.12)';
  } else if (s === 'pending_payment') {
    color = '#F59E0B';
    bg = 'rgba(245,158,11,0.12)';
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider self-start"
      style={{ color, background: bg, border: `1px solid ${color}33` }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ background: color, boxShadow: `0 0 6px ${color}` }}
      />
      {label}
    </span>
  );
}

function Timeline({
  currentStage,
  order,
  stages,
  language,
  t,
}: {
  currentStage: number;
  order: TrackOrderResult;
  stages: TrackingStage[];
  language: AppLanguage;
  t: TranslateFn;
}) {
  return (
    <ol className="relative">
      {stages.map((stage, idx) => {
        const Icon = STAGE_ICONS[idx] ?? Package;
        const isDone = idx < currentStage;
        const isActive = idx === currentStage;
        const isUpcoming = idx > currentStage;
        const isLast = idx === stages.length - 1;

        let ts = '';
        if (idx === 0) ts = formatDate(order.created_at, language);
        else if (idx === 1) ts = formatDate(order.paid_at, language);

        const dotColor = isDone ? '#22C55E' : isActive ? '#FF72A7' : 'rgba(169,179,199,0.25)';
        const labelColor = isUpcoming ? '#5A667E' : '#F4F6FA';

        return (
          <li key={stage.key} className="relative flex gap-4 pb-6 last:pb-0">
            {!isLast && (
              <span
                aria-hidden
                className="absolute left-[15px] top-8 bottom-0 w-[2px]"
                style={{
                  background: isDone
                    ? '#22C55E'
                    : 'linear-gradient(to bottom, rgba(255,114,167,0.25), rgba(169,179,199,0.1))',
                }}
              />
            )}

            <span
              className="relative z-10 flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full border-2"
              style={{
                borderColor: dotColor,
                background: isActive
                  ? 'rgba(255,114,167,0.12)'
                  : isDone
                    ? 'rgba(34,197,94,0.12)'
                    : 'rgba(7,10,18,0.6)',
                boxShadow: isActive ? `0 0 0 4px rgba(255,114,167,0.15)` : 'none',
              }}
            >
              {isDone ? (
                <Check className="w-4 h-4 acento" strokeWidth={3} />
              ) : (
                <Icon className="w-3.5 h-3.5" style={{ color: isActive ? '#FF72A7' : '#5A667E' }} />
              )}
            </span>

            <div className="flex-1 pt-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-semibold" style={{ color: labelColor }}>
                  {stage.label}
                </p>
                {isActive && (
                  <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold acento seda uppercase tracking-wider">
                    {t('trackOrder.timelineCurrent')}
                  </span>
                )}
              </div>
              <p className="text-xs suave mt-0.5">{stage.description}</p>
              {ts && <p className="text-[11px] acento mt-1 font-mono">{ts}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function EmailStatusStrip({
  state,
  email,
  t,
}: {
  state: 'sending' | 'sent' | 'cooldown' | 'failed';
  email: string;
  t: TranslateFn;
}) {
  let tone: { color: string; bg: string; border: string };
  let icon: React.ReactNode;
  let message: string;

  switch (state) {
    case 'sending':
      tone = {
        color: '#A9B3C7',
        bg: 'rgba(169,179,199,0.08)',
        border: 'rgba(169,179,199,0.2)',
      };
      icon = <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" style={{ color: '#A9B3C7' }} />;
      message = t('trackOrder.email.sending', { email });
      break;
    case 'sent':
      tone = {
        color: '#FF72A7',
        bg: 'rgba(255,114,167,0.08)',
        border: 'rgba(255,114,167,0.24)',
      };
      icon = <Mail className="w-4 h-4 flex-shrink-0" style={{ color: '#FF72A7' }} />;
      message = t('trackOrder.email.sent', { email });
      break;
    case 'cooldown':
      tone = {
        color: '#A9B3C7',
        bg: 'rgba(169,179,199,0.06)',
        border: 'rgba(244,246,250,0.08)',
      };
      icon = <Mail className="w-4 h-4 flex-shrink-0" style={{ color: '#A9B3C7' }} />;
      message = t('trackOrder.email.cooldown', { email });
      break;
    case 'failed':
    default:
      tone = {
        color: '#F59E0B',
        bg: 'rgba(245,158,11,0.08)',
        border: 'rgba(245,158,11,0.24)',
      };
      icon = <AlertCircle className="w-4 h-4 flex-shrink-0" style={{ color: '#F59E0B' }} />;
      message = t('trackOrder.email.failed', { email });
      break;
  }

  return (
    <div
      className="mb-6 flex items-start gap-2.5 px-4 py-3 rounded-xl"
      style={{ background: tone.bg, border: `1px solid ${tone.border}`, color: tone.color }}
    >
      {icon}
      <p className="text-sm leading-relaxed">{message}</p>
    </div>
  );
}

function Totals({ label, value, emphasize }: { label: string; value: number; emphasize?: boolean }) {
  const { format: formatSelectedCurrency } = useCurrency();

  return (
    <div className="p-3 rounded-xl papel border borde">
      <p className="text-[10px] font-semibold acento uppercase tracking-wider">{label}</p>
      <p
        className={`mt-1 font-mono ${emphasize ? 'text-base font-bold acento' : 'text-sm tinta'}`}
      >
        {formatSelectedCurrency(value ?? 0)}
      </p>
    </div>
  );
}

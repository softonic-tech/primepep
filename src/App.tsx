import Tienda from "./Tienda";
import { lazy, useEffect, useLayoutEffect, useState } from "react";
import {
  BrowserRouter,
  Outlet,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { CartProvider } from "@/context/CartContext";
import { RewardsProvider } from "@/context/RewardsContext";
import { AffiliateProvider } from "@/context/AffiliateContext";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { LanguageProvider, useLanguage } from "@/context/LanguageContext";
import { getLandingPageEnabled } from "@/lib/settings";
import { CONFIG } from "@/lib/config";
import ScrollToTop from "@/components/ScrollToTop";
import RouteSeo from "@/components/RouteSeo";
const Contact = lazy(() => import("@/pages/Contact"));
const Checkout = lazy(() => import("@/pages/Checkout"));
const CheckoutSuccess = lazy(() => import("@/pages/CheckoutSuccess"));
const CheckoutCancel = lazy(() => import("@/pages/CheckoutCancel"));
const Privacy = lazy(() => import("@/pages/Privacy"));
const Terms = lazy(() => import("@/pages/Terms"));
const Refund = lazy(() => import("@/pages/Refund"));
const Legal = lazy(() => import("@/pages/Legal"));
const Shipping = lazy(() => import("@/pages/Shipping"));
const ContactInfo = lazy(() => import("@/pages/ContactInfo"));
const Standards = lazy(() => import("@/pages/Standards"));
const Login = lazy(() => import("@/pages/Login"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const ForgotPassword = lazy(() => import("@/pages/ForgotPassword"));
const ResetPassword = lazy(() => import("@/pages/ResetPassword"));
const RewardsTerms = lazy(() => import("@/pages/RewardsTerms"));
const Settings = lazy(() => import("@/pages/Settings"));
const AdminLogin = lazy(() => import("@/pages/AdminLogin"));
const AdminDashboard = lazy(() => import("@/pages/AdminDashboard"));
const FAQ = lazy(() => import("@/pages/FAQ"));
const NotFound = lazy(() => import("@/pages/NotFound"));

const PromoterDashboard = lazy(() => import("@/pages/PromoterDashboard"));
const TrackOrder = lazy(() => import("@/pages/TrackOrder"));

function CargandoPagina() {
  return (
    <div
      aria-label="Cargando página"
      role="status"
      className="min-h-screen"
      style={{ background: "var(--pp-fondo)" }}
    />
  );
}
function LandingPageUnavailable() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-[#0C090E] flex items-center justify-center px-4">
      <div className="w-full max-w-xl rounded-2xl border border-[rgba(255,114,167,0.2)] bg-[rgba(17,24,39,0.72)] p-7 text-center">
        <p className="text-[11px] tracking-[0.2em] uppercase text-[#8B5CF6] mb-2">
          PRIMEPEP
        </p>
        <h1 className="text-3xl font-bold text-[#F4F6FA] mb-3">
          {t("landing.comingSoon")}
        </h1>
        <p className="text-sm text-[#A9B3C7] leading-relaxed">
          {t("landing.message")}
        </p>
      </div>
    </div>
  );
}

function HomeRoute() {
  const [isEnabled, setIsEnabled] = useState(true);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const loadLandingState = async () => {
      try {
        const enabled = CONFIG.API_URL ? await getLandingPageEnabled() : true;
        if (!cancelled) setIsEnabled(enabled);
      } catch (error) {
        console.error("Failed to load landing page setting:", error);
        if (!cancelled) setIsEnabled(true);
      } finally {
        if (!cancelled) setIsChecking(false);
      }
    };
    loadLandingState();
    return () => {
      cancelled = true;
    };
  }, []);

  if (isChecking)
    return (
      <Tienda gestion>
        <CargandoPagina />
      </Tienda>
    );
  return isEnabled ? (
    <Tienda />
  ) : (
    <Tienda gestion>
      <LandingPageUnavailable />
    </Tienda>
  );
}

/**
 * Old links and bookmarks used HashRouter (`/#/path`). One-shot migrate to
 * path URLs (`/path`) so BrowserRouter matches.
 */
function LegacyHashRedirect() {
  const navigate = useNavigate();
  useLayoutEffect(() => {
    const h = window.location.hash;
    if (!h.startsWith("#/")) return;
    const pathAndQuery = h.slice(1);
    navigate(pathAndQuery, { replace: true });
  }, [navigate]);
  return null;
}

/** Consolidate trailing-slash URLs onto the non-slash canonical form. */
function TrailingSlashRedirect() {
  const location = useLocation();
  const navigate = useNavigate();
  useLayoutEffect(() => {
    if (location.pathname.length > 1 && location.pathname.endsWith("/")) {
      navigate(
        `${location.pathname.replace(/\/+$/, "")}${location.search}${location.hash}`,
        { replace: true },
      );
    }
  }, [location.pathname, location.search, location.hash, navigate]);
  return null;
}

/** Persist referral ref and affiliate code from URL to sessionStorage. */
function PersistReferralRef() {
  const location = useLocation();
  useEffect(() => {
    const params = new URLSearchParams(location.search || "");
    const ref = params.get("ref");
    if (ref && /^[0-9a-f-]{36}$/i.test(ref)) {
      try {
        sessionStorage.setItem("primepep_ref", ref);
      } catch (_) {}
    }
    // Affiliate code auto-apply: ?aff=MIKE10 or ?code=MIKE10
    const affCode = params.get("aff") || params.get("code");
    if (affCode && /^[A-Za-z0-9_-]{2,30}$/.test(affCode)) {
      try {
        sessionStorage.setItem(
          "primepep_affiliate_code",
          JSON.stringify({
            code: affCode.toUpperCase(),
            promotion: null,
            autoApply: true,
          }),
        );
      } catch (_) {}
    }
  }, [location.search]);
  return null;
}

/**
 * After a long backgrounded period (e.g. user spent the day on Facebook), the browser's
 * HTTP connections, the Supabase auth client's internal lock queue, and the cached access
 * token can all end up in a degraded state where every Supabase call hangs forever.
 * Symptoms: app stays on a loading skeleton until a manual hard-refresh.
 *
 * The persisted Supabase session in localStorage survives a reload, so the user stays
 * logged in. We use *three* independent detectors because no single one is reliable
 * across all browsers, OSes and window-management setups:
 *
 *   1. visibilitychange — fires on tab switches inside the same window.
 *   2. window focus/blur — fires when switching between OS windows.
 *   3. setInterval heartbeat — browsers throttle or pause timers in background tabs;
 *      a "missed heartbeat" gap is a reliable signal that the tab was sleeping, even
 *      when 1 and 2 don't fire.
 *
 * We deliberately skip the reload on /checkout to avoid wiping a half-filled order form,
 * and skip if a form input is focused so we never destroy data the user is typing.
 */
function StaleTabReloader() {
  useEffect(() => {
    const STALE_RELOAD_MS = 90 * 1000;
    const HEARTBEAT_MS = 15 * 1000;
    let lastSeenAt = Date.now();
    let reloading = false;

    const isUserActivelyEditing = () => {
      const el = document.activeElement as HTMLElement | null;
      if (!el) return false;
      const tag = el.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT")
        return true;
      if (el.isContentEditable) return true;
      return false;
    };

    const isOnSensitiveRoute = () => {
      const path = window.location.pathname || "";
      return path.startsWith("/checkout");
    };

    const maybeReload = (gap: number) => {
      if (reloading) return;
      if (gap < STALE_RELOAD_MS) return;
      if (isOnSensitiveRoute() || isUserActivelyEditing()) return;
      reloading = true;
      window.location.reload();
    };

    const checkGap = () => {
      const now = Date.now();
      const gap = now - lastSeenAt;
      lastSeenAt = now;
      maybeReload(gap);
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") checkGap();
      else lastSeenAt = Date.now();
    };

    const onFocus = () => checkGap();
    const onPageShow = (e: PageTransitionEvent) => {
      // bfcache restore — also a strong signal the tab was paused
      if (e.persisted) checkGap();
    };

    const interval = window.setInterval(() => {
      const now = Date.now();
      const gap = now - lastSeenAt;
      lastSeenAt = now;
      // Heartbeat catches throttled/paused timers when no visibility/focus event fires.
      if (gap > HEARTBEAT_MS * 2) maybeReload(gap);
    }, HEARTBEAT_MS);

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("focus", onFocus);
    window.addEventListener("pageshow", onPageShow);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);
  return null;
}

function App() {
  return (
    <LanguageProvider>
      <CurrencyProvider>
        <CartProvider>
          <RewardsProvider>
            <AffiliateProvider>
              <BrowserRouter>
                <LegacyHashRedirect />
                <TrailingSlashRedirect />
                <RouteSeo />
                <ScrollToTop />
                <PersistReferralRef />
                <StaleTabReloader />
                <Routes>
                  <Route path="/" element={<HomeRoute />} />
                  <Route path="/shop" element={<Tienda />} />
                  <Route path="/product/:slug" element={<Tienda />} />
                  {!CONFIG.API_URL && (
                    <Route path="/checkout" element={<Tienda />} />
                  )}
                  <Route
                    element={
                      <Tienda gestion>
                        <Outlet />
                      </Tienda>
                    }
                  >
                    {CONFIG.API_URL && (
                      <Route path="/checkout" element={<Checkout />} />
                    )}
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route
                      path="/admin/dashboard"
                      element={<AdminDashboard />}
                    />
                    <Route path="/promoter" element={<PromoterDashboard />} />
                  </Route>
                  <Route
                    element={
                      <Tienda>
                        <Outlet />
                      </Tienda>
                    }
                  >
                    <Route path="/contact" element={<Contact />} />
                    <Route
                      path="/checkout/success"
                      element={<CheckoutSuccess />}
                    />
                    <Route
                      path="/checkout/cancel"
                      element={<CheckoutCancel />}
                    />
                    <Route path="/privacy" element={<Privacy />} />
                    <Route path="/terms" element={<Terms />} />
                    <Route path="/refund" element={<Refund />} />
                    <Route path="/legal" element={<Legal />} />
                    <Route path="/shipping" element={<Shipping />} />
                    <Route path="/contact-info" element={<ContactInfo />} />
                    <Route path="/standards" element={<Standards />} />
                    <Route path="/login" element={<Login />} />
                    <Route
                      path="/forgot-password"
                      element={<ForgotPassword />}
                    />
                    <Route path="/reset-password" element={<ResetPassword />} />
                    <Route path="/rewards-terms" element={<RewardsTerms />} />
                    <Route path="/admin/login" element={<AdminLogin />} />
                    <Route path="/faq" element={<FAQ />} />
                    <Route path="/track-order" element={<TrackOrder />} />
                    <Route path="*" element={<NotFound />} />
                  </Route>
                </Routes>
              </BrowserRouter>
            </AffiliateProvider>
          </RewardsProvider>
        </CartProvider>
      </CurrencyProvider>
    </LanguageProvider>
  );
}

export default App;

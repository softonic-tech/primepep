import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { supabase, getCurrentUser } from '@/lib/supabase';
import { getUserPointsBalance, getUserTransactions, addUserPoints, getReferrals } from '@/lib/supabase-db';
import type { PointsEvent } from '@/lib/supabase-db';
import { SIGNUP_BONUS, FIRST_ORDER_BONUS, calculatePurchasePoints } from '@/utils/points';
import type { PointType } from '@/utils/points';

// Re-export constants so existing consumers (Dashboard, AdminDashboard) don't break
export { SIGNUP_BONUS, FIRST_ORDER_BONUS, calculatePurchasePoints };

// Redemption tiers — used in Checkout and Dashboard
export const REDEMPTION_TIERS = [
  { points: 100,  value: 5,  label: '5 Off' },
  { points: 200,  value: 10, label: '10 Off' },
  { points: 500,  value: 30, label: '30 Off' },
  { points: 1000, value: 70, label: '70 Off' },
];

// Legacy alias so existing imports of BONUS_POINTS still compile
export const BONUS_POINTS = {
  ACCOUNT_CREATION: SIGNUP_BONUS,
  FIRST_PURCHASE: FIRST_ORDER_BONUS,
  REFERRAL: 100,
};

export const POINTS_EXPIRY_MONTHS = 12;

export const REDEMPTION_REQUIREMENTS = {
  MIN_LIFETIME_SPEND: 150,
  MIN_ORDER_SUBTOTAL: 150,
};

// PointsTransaction shape exposed to UI components
export interface PointsTransaction {
  id: string;
  type: PointType;
  points: number;
  description: string;
  date: string;
  orderId?: string | null;
}

export interface Referral {
  id: string;
  email: string;
  status: 'pending' | 'completed';
  date: string;
  pointsEarned: number;
}

interface RewardsContextType {
  balance: number;
  /** Lifetime points earned (positive events only). */
  lifetimePoints: number;
  /** Lifetime spend in dollars, derived from 'purchase' type rows. */
  lifetimeSpend: number;
  transactions: PointsTransaction[];
  referrals: Referral[];
  earnPoints: (amount: number, description: string, orderId?: string) => Promise<void>;
  redeemPoints: (points: number, description: string, orderSubtotal: number) => Promise<{ success: boolean; error?: string }>;
  addBonusPoints: (type: 'account_creation' | 'first_purchase', description: string) => Promise<void>;
  createReferral: (email: string, referrerEmail?: string) => { success: boolean; error?: string };
  completeReferral: (referralId: string) => Promise<void>;
  getAvailableRedemptions: (orderSubtotal: number) => typeof REDEMPTION_TIERS;
  canRedeemPoints: (orderSubtotal: number) => { canRedeem: boolean; reason?: string };
  getPointsValue: (points: number) => number;
  isLoading: boolean;
  refreshPoints: (overrideUserId?: string) => Promise<void>;
}

const RewardsContext = createContext<RewardsContextType | undefined>(undefined);

const generateId = () => Math.random().toString(36).substring(2, 15);

export function RewardsProvider({ children }: { children: React.ReactNode }) {
  const [balance, setBalance]           = useState(0);
  const [lifetimePoints, setLifetimePoints] = useState(0);
  const [lifetimeSpend, setLifetimeSpend]   = useState(0);
  const [transactions, setTransactions] = useState<PointsTransaction[]>([]);
  const [referrals, setReferrals]       = useState<Referral[]>([]);
  const [isLoading, setIsLoading]       = useState(true);
  const [userId, setUserId]             = useState<string | null>(null);

  // Clear referral metadata stored during signup flow
  const processReferralFromMetadata = async (user: { id: string; user_metadata?: Record<string, unknown> }) => {
    const hasRef = user.user_metadata?.referrer_id != null ||
      (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('primepep_ref'));
    if (!hasRef) return;
    try { sessionStorage.removeItem('primepep_ref'); } catch (_) {}
    await supabase.auth.updateUser({ data: { referrer_id: null } }).catch(() => {});
  };

  useEffect(() => {
    const loadUserData = async () => {
      setIsLoading(true);
      try {
        const user = await getCurrentUser();
        if (user) {
          setUserId(user.id);
          await processReferralFromMetadata(user);
          await refreshPoints(user.id);
        } else {
          loadFromLocalStorage();
        }
      } catch (error) {
        console.error('Error loading user data:', error);
        loadFromLocalStorage();
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setUserId(session.user.id);
        await processReferralFromMetadata(session.user);
        await refreshPoints(session.user.id);
      } else {
        setUserId(null);
        loadFromLocalStorage();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  /**
   * Refresh points and referrals from Supabase.
   * Balance is derived dynamically from SUM(points) — never stored as a column.
   */
  const refreshPoints = useCallback(async (overrideUserId?: string) => {
    const uid = overrideUserId ?? userId;
    if (!uid) return;

    try {
      const [events, bal, dbReferrals] = await Promise.all([
        getUserTransactions(uid),
        getUserPointsBalance(uid),
        getReferrals(uid),
      ]);

      setBalance(bal);

      // Derive lifetime figures from event rows
      const earned = (events || []).reduce((s, e) => s + (e.points > 0 ? e.points : 0), 0);
      const spent  = (events || [])
        .filter(e => e.type === 'purchase')
        .reduce((s, e) => s + e.points, 0);
      setLifetimePoints(earned);
      setLifetimeSpend(spent);

      setTransactions((events || []).map((e: PointsEvent) => ({
        id:          e.id,
        type:        e.type,
        points:      e.points,
        description: e.description,
        date:        e.created_at,
        orderId:     e.order_id,
      })));

      const mappedDb = (dbReferrals || []).map(r => ({
        id:           r.id,
        email:        r.referred_email,
        status:       (r.status === 'completed' ? 'completed' : 'pending') as 'pending' | 'completed',
        date:         r.created_at,
        pointsEarned: r.status === 'completed' ? BONUS_POINTS.REFERRAL : 0,
      }));
      let localPending: Referral[] = [];
      try {
        const saved = localStorage.getItem('primepep_rewards');
        if (saved) {
          const parsed = JSON.parse(saved);
          const pending = (parsed.referrals || []).filter((r: Referral) => r.status === 'pending');
          const dbEmails = new Set(mappedDb.map(r => r.email.toLowerCase()));
          localPending = pending.filter((r: Referral) => !dbEmails.has((r.email || '').toLowerCase()));
        }
      } catch (_) {}
      setReferrals([...mappedDb, ...localPending]);
    } catch (error) {
      console.error('Error refreshing points:', error);
    }
  }, [userId]);

  const loadFromLocalStorage = () => {
    const savedData = localStorage.getItem('primepep_rewards');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setBalance(parsed.balance || 0);
        setLifetimePoints(parsed.lifetimePoints || 0);
        setLifetimeSpend(parsed.lifetimeSpend || 0);
        setTransactions(parsed.transactions || []);
        setReferrals(parsed.referrals || []);
      } catch (e) {
        console.error('Failed to load rewards data:', e);
      }
    }
  };

  const saveToLocalStorage = () => {
    localStorage.setItem('primepep_rewards', JSON.stringify({
      balance,
      lifetimePoints,
      lifetimeSpend,
      transactions,
      referrals,
    }));
  };

  /** Award purchase points (1pt per £1 spent). Called by admin when marking order paid. */
  const earnPoints = useCallback(async (amount: number, description: string, orderId?: string) => {
    const points = calculatePurchasePoints(amount);

    if (userId) {
      await addUserPoints(userId, points, 'purchase', description, orderId);
      await refreshPoints();
    } else {
      const transaction: PointsTransaction = {
        id: generateId(),
        type: 'purchase',
        points,
        description,
        date: new Date().toISOString(),
      };
      setTransactions(prev => [transaction, ...prev]);
      setBalance(prev => prev + points);
      setLifetimePoints(prev => prev + points);
      setLifetimeSpend(prev => prev + amount);
      saveToLocalStorage();
    }
  }, [userId, refreshPoints]);

  const canRedeemPoints = useCallback((orderSubtotal: number): { canRedeem: boolean; reason?: string } => {
    if (lifetimeSpend < REDEMPTION_REQUIREMENTS.MIN_LIFETIME_SPEND) {
      return {
        canRedeem: false,
        reason: `Minimum lifetime spend requirement not met yet.`
      };
    }
    if (orderSubtotal < REDEMPTION_REQUIREMENTS.MIN_ORDER_SUBTOTAL) {
      return {
        canRedeem: false,
        reason: `Minimum order subtotal requirement not met yet.`
      };
    }
    return { canRedeem: true };
  }, [lifetimeSpend]);

  const redeemPoints = useCallback(async (
    points: number,
    description: string,
    orderSubtotal: number
  ): Promise<{ success: boolean; error?: string }> => {
    if (balance < points) {
      return { success: false, error: 'Insufficient points balance' };
    }

    const redemptionCheck = canRedeemPoints(orderSubtotal);
    if (!redemptionCheck.canRedeem) {
      return { success: false, error: redemptionCheck.reason };
    }

    if (userId) {
      await addUserPoints(userId, -points, 'redeemed', description);
      await refreshPoints();
    } else {
      const transaction: PointsTransaction = {
        id: generateId(),
        type: 'redeemed',
        points: -points,
        description,
        date: new Date().toISOString(),
      };
      setTransactions(prev => [transaction, ...prev]);
      setBalance(prev => prev - points);
      saveToLocalStorage();
    }

    return { success: true };
  }, [balance, canRedeemPoints, userId, refreshPoints]);

  /**
   * Add a bonus event (first_purchase or account_creation).
   * Note: signup bonus is now awarded automatically by a DB trigger.
   * This is retained for first_purchase and manual admin use.
   */
  const addBonusPoints = useCallback(async (
    type: 'account_creation' | 'first_purchase',
    description: string
  ) => {
    const points = type === 'account_creation' ? BONUS_POINTS.ACCOUNT_CREATION : BONUS_POINTS.FIRST_PURCHASE;
    const pointType: PointType = type === 'first_purchase' ? 'first_order' : 'signup';

    if (userId) {
      await addUserPoints(userId, points, pointType, description);
      await refreshPoints();
    } else {
      const transaction: PointsTransaction = {
        id: generateId(),
        type: pointType,
        points,
        description,
        date: new Date().toISOString(),
      };
      setTransactions(prev => [transaction, ...prev]);
      setBalance(prev => prev + points);
      setLifetimePoints(prev => prev + points);
      saveToLocalStorage();
    }
  }, [userId, refreshPoints]);

  const createReferral = useCallback((
    email: string,
    referrerEmail?: string
  ): { success: boolean; error?: string } => {
    if (referrerEmail && email.toLowerCase() === referrerEmail.toLowerCase()) {
      return { success: false, error: 'Self-referrals are not allowed' };
    }

    const existingReferral = referrals.find(r => r.email.toLowerCase() === email.toLowerCase());
    if (existingReferral) {
      return { success: false, error: 'This email has already been referred' };
    }

    const referral: Referral = {
      id: generateId(),
      email,
      status: 'pending',
      date: new Date().toISOString(),
      pointsEarned: 0,
    };
    setReferrals(prev => [referral, ...prev]);
    saveToLocalStorage();
    return { success: true };
  }, [referrals]);

  const completeReferral = useCallback(async (referralId: string) => {
    setReferrals(prev => prev.map(ref => {
      if (ref.id === referralId && ref.status === 'pending') {
        if (userId) {
          addUserPoints(userId, BONUS_POINTS.REFERRAL, 'admin_adjustment', `Referral bonus - ${ref.email}`);
          refreshPoints();
        }
        return { ...ref, status: 'completed', pointsEarned: BONUS_POINTS.REFERRAL };
      }
      return ref;
    }));
  }, [userId, refreshPoints]);

  const getAvailableRedemptions = useCallback((orderSubtotal: number) => {
    const canRedeem = canRedeemPoints(orderSubtotal).canRedeem;
    if (!canRedeem) return [];
    return REDEMPTION_TIERS.filter(tier => balance >= tier.points);
  }, [balance, canRedeemPoints]);

  const getPointsValue = useCallback((points: number) => {
    const sortedTiers = [...REDEMPTION_TIERS].sort((a, b) => b.points - a.points);
    for (const tier of sortedTiers) {
      if (points >= tier.points) {
        const multiplier = Math.floor(points / tier.points);
        return tier.value * multiplier;
      }
    }
    return 0;
  }, []);

  return (
    <RewardsContext.Provider
      value={{
        balance,
        lifetimePoints,
        lifetimeSpend,
        transactions,
        referrals,
        earnPoints,
        redeemPoints,
        addBonusPoints,
        createReferral,
        completeReferral,
        getAvailableRedemptions,
        canRedeemPoints,
        getPointsValue,
        isLoading,
        refreshPoints,
      }}
    >
      {children}
    </RewardsContext.Provider>
  );
}

export function useRewards() {
  const context = useContext(RewardsContext);
  if (context === undefined) {
    throw new Error('useRewards must be used within a RewardsProvider');
  }
  return context;
}

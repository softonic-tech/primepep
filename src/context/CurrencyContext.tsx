import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CURRENCY_RATES,
  CURRENCY_SYMBOLS,
  formatCurrency,
  gbpToCurrency,
  type AppCurrency,
} from '@/utils/currency';

export type { AppCurrency };

interface CurrencyContextType {
  currency: AppCurrency;
  setCurrency: (currency: AppCurrency) => void;
  rate: number;
  symbol: string;
  format: (amountGbp: number) => string;
  convert: (amountGbp: number) => number;
}

const STORAGE_KEY = 'primepep_currency';

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<AppCurrency>('eur');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'gbp' || saved === 'eur' || saved === 'usd') setCurrencyState(saved);
    } catch {
      // noop
    }
  }, []);

  const setCurrency = (next: AppCurrency) => {
    setCurrencyState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // noop
    }
  };

  const value = useMemo<CurrencyContextType>(() => {
    const rate = CURRENCY_RATES[currency];
    const symbol = CURRENCY_SYMBOLS[currency];
    const convert = (amountGbp: number) => gbpToCurrency(amountGbp, currency);
    const format = (amountGbp: number) => formatCurrency(amountGbp, currency);
    return { currency, setCurrency, rate, symbol, convert, format };
  }, [currency]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used within CurrencyProvider');
  return ctx;
}

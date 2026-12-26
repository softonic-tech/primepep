import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useCurrency, type AppCurrency } from '@/context/CurrencyContext';

const CURRENCY_OPTIONS: Array<{ value: AppCurrency; label: string }> = [
  { value: 'gbp', label: 'GBP £' },
  { value: 'eur', label: 'EUR €' },
  { value: 'usd', label: 'USD $' },
];

type CurrencyDropdownProps = {
  variant?: 'desktop' | 'mobile' | 'inline';
  className?: string;
};

export default function CurrencyDropdown({
  variant = 'desktop',
  className = '',
}: CurrencyDropdownProps) {
  const { currency, setCurrency } = useCurrency();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const selectedOption = CURRENCY_OPTIONS.find((option) => option.value === currency) ?? CURRENCY_OPTIONS[1];
  const isMobile = variant === 'mobile';
  const isDesktop = variant === 'desktop';

  return (
    <div
      ref={dropdownRef}
      className={`${isMobile ? 'relative w-full' : `relative w-[108px] ${isDesktop ? 'hidden md:block' : ''}`} ${className}`}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={
          isMobile
            ? 'flex h-10 w-full items-center justify-between rounded-lg border border-[rgba(244,246,250,0.15)] bg-[rgba(7,10,18,0.5)] px-3 text-sm text-[#F4F6FA] transition-colors duration-300 hover:bg-[rgba(14,18,30,0.85)] focus:outline-none focus:border-[#FF72A7] focus:ring-2 focus:ring-[#FF72A7]/25'
            : 'flex h-10 w-full items-center justify-between rounded-full border border-[rgba(255,114,167,0.28)] bg-[rgba(255,114,167,0.08)] px-3 text-sm font-medium text-[#5EEAD4] transition-colors duration-300 hover:bg-[rgba(255,114,167,0.16)] hover:text-[#F4F7FB] focus:outline-none focus:border-[#FF72A7] focus:ring-2 focus:ring-[#FF72A7]/25'
        }
        aria-label="Currency selector"
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span>{selectedOption.label}</span>
        <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? 'rotate-180' : ''} ${isMobile ? 'text-[#A9B3C7]' : 'text-[#5EEAD4]/80'}`} />
      </button>

      {open && (
        <div
          className={
            isMobile
              ? 'absolute z-50 mt-2 w-full overflow-hidden rounded-lg border border-[rgba(244,246,250,0.14)] bg-[rgba(7,10,18,0.96)] backdrop-blur-xl'
              : 'absolute right-0 z-50 mt-2 w-[108px] overflow-hidden rounded-2xl border border-[rgba(244,246,250,0.14)] bg-[rgba(7,10,18,0.96)] backdrop-blur-xl'
          }
          role="listbox"
          aria-label="Select currency"
        >
          {CURRENCY_OPTIONS.map((option) => {
            const isActive = currency === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setCurrency(option.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors ${
                  isActive
                    ? 'bg-[rgba(255,114,167,0.18)] text-[#5EEAD4]'
                    : 'text-[#F4F6FA] hover:bg-[rgba(244,246,250,0.08)]'
                }`}
                role="option"
                aria-selected={isActive}
              >
                <span>{option.label}</span>
                {isActive && <Check className="h-3.5 w-3.5" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

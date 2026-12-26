/**
 * Country picker for checkout. Restricted to supported shipping destinations.
 */

export type CountryOption = {
  code: string;
  name: string;
};

export const GB_NATIONS = ['England', 'Scotland', 'Wales', 'Northern Ireland'] as const;

/** ISO 3166-1 alpha-2 codes allowed at checkout. */
export const CHECKOUT_ALLOWED_COUNTRY_CODES = [
  'DE',
  'ES',
  'FR',
  'GB',
  'IE',
  'IT',
  'NL',
] as const;

const ALLOWED_CHECKOUT_COUNTRIES: CountryOption[] = [
  { code: 'FR', name: 'France' },
  { code: 'DE', name: 'Germany' },
  { code: 'IE', name: 'Ireland' },
  { code: 'IT', name: 'Italy' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'ES', name: 'Spain' },
  { code: 'GB', name: 'United Kingdom' },
];

const allowedCountryCodes = new Set<string>(CHECKOUT_ALLOWED_COUNTRY_CODES);

/**
 * Persisted shipping_state: "Country — Region" when region exists, otherwise country alone.
 */
export function composePersistedShippingState(countryName: string, region: string): string {
  const country = countryName.trim();
  const r = region.trim();
  if (!country) return r;
  if (!r) return country;
  return `${country} — ${r}`;
}

/** Selectable countries at checkout (sorted by display name). */
export function getCheckoutCountryOptions(): CountryOption[] {
  try {
    const supportedValuesOf = (
      Intl as unknown as {
        supportedValuesOf?: (key: 'region') => string[];
      }
    ).supportedValuesOf;

    if (typeof supportedValuesOf !== 'function') {
      return ALLOWED_CHECKOUT_COUNTRIES;
    }

    const regions = supportedValuesOf('region');
    const dn = new Intl.DisplayNames(['en'], { type: 'region' });
    const seen = new Set<string>();
    const out: CountryOption[] = [];

    for (const code of regions) {
      if (!allowedCountryCodes.has(code)) continue;
      if (!/^[A-Z]{2}$/.test(code)) continue;
      const name = dn.of(code);
      if (!name || name === code) continue;
      const entry: CountryOption = { code, name };
      const key = entry.code + '\0' + entry.name;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(entry);
    }

    out.sort((a, b) => a.name.localeCompare(b.name));
    return out.length ? out : ALLOWED_CHECKOUT_COUNTRIES;
  } catch {
    return ALLOWED_CHECKOUT_COUNTRIES;
  }
}

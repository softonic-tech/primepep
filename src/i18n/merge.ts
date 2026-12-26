import type { AppLanguage } from './translate';

export type TranslationBundle = Record<AppLanguage, Record<string, string>>;

export function mergeTranslations(...bundles: TranslationBundle[]): TranslationBundle {
  const en: Record<string, string> = {};
  const es: Record<string, string> = {};
  for (const bundle of bundles) {
    Object.assign(en, bundle.en);
    Object.assign(es, bundle.es);
  }
  return { en, es };
}

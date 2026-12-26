export type AppLanguage = 'en' | 'es';

export function translate<T extends string>(
  translations: Record<AppLanguage, Record<string, string>>,
  language: AppLanguage,
  key: T,
  vars?: Record<string, string | number>
): string {
  let text: string = translations[language][key] ?? translations.en[key] ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}

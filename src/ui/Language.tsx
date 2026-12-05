import { createContext, useContext, useEffect, useId, useState, type ReactNode } from 'react';
import entries from '../content/translations.json';
import { desktop } from '../core/platform';

const localeNames = [
  ['en', 'English'], ['fr', 'Français'], ['zh-CN', '简体中文'], ['es', 'Español'],
  ['it', 'Italiano'], ['ja', '日本語'], ['ru', 'Русский'], ['pt-PT', 'Português'],
] as const;
type Locale = typeof localeNames[number][0];
const preferenceKey = 'packet-patrol-language';
const catalog: Record<string, string[]> = entries;
const LanguageContext = createContext({ language: 'en' as Locale, setLanguage: (_: Locale) => {}, t: (text: string) => text });
export const useLanguage = () => useContext(LanguageContext);

function initialLanguage(): Locale {
  const fromLink = new URLSearchParams(window.location.search).get('lang');
  let saved: string | null = null;
  try { saved = localStorage.getItem(preferenceKey); } catch { /* file or private browser */ }
  for (const candidate of [fromLink, saved, desktop?.setupLanguage, navigator.language]) {
    const locale = localeNames.find(([id]) => id.toLowerCase() === candidate?.toLowerCase() || id.split('-')[0] === candidate?.split('-')[0].toLowerCase());
    if (locale) return locale[0];
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(initialLanguage);
  const index = localeNames.findIndex(([id]) => id === language) - 1;
  useEffect(() => {
    document.documentElement.lang = language;
    try { localStorage.setItem(preferenceKey, language); } catch { /* preference stays in memory */ }
    const url = new URL(window.location.href);
    if (url.searchParams.has('lang') && !desktop) {
      url.searchParams.set('lang', language);
      try { history.replaceState(null, '', url); } catch { /* standalone file */ }
    }
  }, [language]);
  return <LanguageContext.Provider value={{ language, setLanguage, t: (text) => catalog[text]?.[index] ?? text }}>
    {children}
  </LanguageContext.Provider>;
}

export function LanguagePicker() {
  const { language, setLanguage, t } = useLanguage();
  const id = useId();
  return <div>
    <div className="field">
      <label htmlFor={id}>{t('Language')}</label>
      <select id={id} value={language} onChange={(event) => setLanguage(event.target.value as Locale)}>
        {localeNames.map(([id, name]) => <option key={id} value={id} lang={id}>{name}</option>)}
      </select>
    </div>
    {language !== 'en' && <p className="muted">{t('Some incident text, the manual, and terminal output are in English.')}</p>}
  </div>;
}

import { createContext, useContext } from 'react';
import mr from '../i18n/mr.json';
import en from '../i18n/en.json';
import hi from '../i18n/hi.json';

export const STRINGS = { mr, hi, en };
export const LANGUAGES = [
  { code: 'mr', label: 'मराठी' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'en', label: 'English' },
];
export const LANG_CODES = LANGUAGES.map((l) => l.code);
export const LANG_KEY = 'jf-lang';
export const LangContext = createContext({ lang: 'mr', setLang: () => {} });

export function translate(lang, key, vars) {
  const text = STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}

export function useLang() {
  const { lang, setLang } = useContext(LangContext);
  return {
    lang,
    setLang,
    t: (key, vars) => translate(lang, key, vars),
    pick: (value) => (value && typeof value === 'object' ? (value[lang] ?? value.en) : value),
  };
}

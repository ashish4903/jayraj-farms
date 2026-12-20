import { createContext, useContext } from 'react';
import mr from '../i18n/mr.json';
import en from '../i18n/en.json';

export const STRINGS = { mr, en };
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

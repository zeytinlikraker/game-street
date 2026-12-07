import en from './en.js';
import tr from './tr.js';

export const LANGS = ['en', 'tr'];
const DICTS = { en, tr };
const listeners = new Set();
let current = 'en';

export function detectLang(language) {
  return String(language || 'en').toLowerCase().startsWith('tr') ? 'tr' : 'en';
}

export function getLang() {
  return current;
}

export function setLang(lang) {
  if (!DICTS[lang] || lang === current) return;
  current = lang;
  listeners.forEach((fn) => fn(lang));
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function t(key, params = {}) {
  const text = DICTS[current][key] ?? en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => params[name] ?? `{${name}}`);
}

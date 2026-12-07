import en from './en.js';
import tr from './tr.js';

export const LANGUAGES = ['tr', 'en'];

const dictionaries = { en, tr };
let current = 'en';

export function detectLanguage(search = globalThis.location?.search ?? '', browser = globalThis.navigator?.language ?? '') {
  const requested = new URLSearchParams(search).get('lang');
  if (LANGUAGES.includes(requested)) return requested;
  return browser.toLowerCase().startsWith('tr') ? 'tr' : 'en';
}

export function setLanguage(code) {
  if (dictionaries[code]) current = code;
}

export function getLanguage() {
  return current;
}

export function t(key, params = {}) {
  const text = dictionaries[current][key] ?? en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (match, name) => params[name] ?? match);
}

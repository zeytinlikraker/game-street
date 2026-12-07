import en from './en.js';

const dictionaries = { en };
let current = 'en';

export function setLanguage(code) {
  if (dictionaries[code]) current = code;
}

export function t(key, params = {}) {
  const text = dictionaries[current][key] ?? en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (match, name) => params[name] ?? match);
}

// src/engines/templates/index.js
export { JAVASCRIPT_TEMPLATES } from './javascript.js';
export { PYTHON_TEMPLATES } from './python.js';
export { JAVA_TEMPLATES } from './java.js';

import { JAVASCRIPT_TEMPLATES } from './javascript.js';
import { PYTHON_TEMPLATES } from './python.js';
import { JAVA_TEMPLATES } from './java.js';

/** Flat array of all poem templates */
export const POEM_TEMPLATES = [
  ...JAVASCRIPT_TEMPLATES,
  ...PYTHON_TEMPLATES,
  ...JAVA_TEMPLATES,
];

const LANGUAGE_MAP = {
  javascript: JAVASCRIPT_TEMPLATES,
  python: PYTHON_TEMPLATES,
  java: JAVA_TEMPLATES,
};

const LANGUAGE_NAMES = {
  javascript: 'JavaScript',
  python: 'Python',
  java: 'Java',
};

/**
 * Get templates filtered by language.
 * @param {string} lang - 'javascript' | 'python' | 'java'
 * @returns {Array} Matching templates
 */
export function getTemplatesByLanguage(lang) {
  return LANGUAGE_MAP[lang] || [];
}

/**
 * Get available poetry styles for a given language.
 * @param {string} lang - 'javascript' | 'python' | 'java'
 * @returns {Array<{ value: string, label: string }>}
 */
export function getStyleOptions(lang) {
  const templates = getTemplatesByLanguage(lang);
  const seen = new Set();
  const options = [];
  for (const t of templates) {
    if (!seen.has(t.style)) {
      seen.add(t.style);
      options.push({ value: t.style, label: t.style });
    }
  }
  return options;
}

/**
 * Get display name for a language key.
 * @param {string} lang
 * @returns {string}
 */
export function getLanguageName(lang) {
  return LANGUAGE_NAMES[lang] || lang;
}

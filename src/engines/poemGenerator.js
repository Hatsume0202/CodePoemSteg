// src/engines/poemGenerator.js
import { encodeToZeroWidth } from './zeroWidth.js';
import { POEM_TEMPLATES, getTemplatesByLanguage } from './templates/index.js';

/**
 * Pick a random element from an array.
 */
function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Generate a poem object with the secret message embedded as zero-width chars.
 * @param {string} secret - The secret message to hide
 * @param {string} language - 'javascript' | 'python' | 'java'
 * @param {string} [style] - Optional style filter
 * @returns {{ title: string, lines: string[], executableCode: string, commentStyle: string, zwspPosition: { afterLine: number }, templateId: string, language: string, style: string }}
 */
export function generatePoem(secret, language, style) {
  // Filter templates by language
  let candidates = getTemplatesByLanguage(language);

  // Further filter by style if specified
  if (style && candidates.some(t => t.style === style)) {
    candidates = candidates.filter(t => t.style === style);
  }

  // If no templates match, fall back to all templates for that language
  if (candidates.length === 0) {
    candidates = getTemplatesByLanguage(language);
  }

  // If still nothing, use all templates
  if (candidates.length === 0) {
    candidates = POEM_TEMPLATES;
  }

  // Pick a random template
  const template = pickRandom(candidates);

  // Encode the secret as zero-width characters
  const zwspString = encodeToZeroWidth(secret);

  // Insert zero-width characters into the poem at the specified position
  const lines = [...template.lines];
  const insertAfter = template.zwspPosition.afterLine;
  if (insertAfter < lines.length) {
    lines[insertAfter] = lines[insertAfter] + zwspString;
  } else {
    // Fallback: append to last line
    lines[lines.length - 1] = lines[lines.length - 1] + zwspString;
  }

  return {
    title: template.title,
    lines,
    executableCode: template.executableCode,
    commentStyle: template.commentStyle,
    zwspPosition: { ...template.zwspPosition },
    templateId: template.id,
    language,
    style: template.style,
  };
}

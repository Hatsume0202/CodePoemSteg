// src/engines/zeroWidth.js

// Zero-width character mapping: 2-bit values -> zero-width chars
const ZW_MAP = ['​', '‌', '‍', '﻿'];
// ​ (ZERO WIDTH SPACE) = 00
// ‌ (ZERO WIDTH NON-JOINER) = 01
// ‍ (ZERO WIDTH JOINER) = 10
// ﻿ (ZERO WIDTH NO-BREAK SPACE) = 11

// Magic number prefix for validation: 0xDEADBEEF
const MAGIC = [0xDE, 0xAD, 0xBE, 0xEF];

// Reverse mapping: zero-width char -> 2-bit value
const ZW_REVERSE = Object.fromEntries(
  ZW_MAP.map((ch, i) => [ch, i])
);

/**
 * Encode a string into a zero-width character sequence.
 * @param {string} text - The secret text to encode
 * @returns {string} - Zero-width character sequence (with magic prefix)
 */
export function encodeToZeroWidth(text) {
  if (!text) return '';

  // Convert string to UTF-8 bytes
  const encoder = new TextEncoder();
  const bytes = encoder.encode(text);

  // Build byte sequence: magic prefix + data
  const allBytes = [...MAGIC, ...bytes];

  // Encode each byte as 4 zero-width characters (2 bits each)
  let result = '';
  for (const byte of allBytes) {
    result += ZW_MAP[(byte >> 6) & 0x03];  // bits 7-6
    result += ZW_MAP[(byte >> 4) & 0x03];  // bits 5-4
    result += ZW_MAP[(byte >> 2) & 0x03];  // bits 3-2
    result += ZW_MAP[byte & 0x03];          // bits 1-0
  }

  return result;
}

/**
 * Decode a zero-width character sequence back into the original string.
 * @param {string} zwStr - Zero-width character sequence
 * @returns {string} - Decoded text, or empty string on failure
 */
export function decodeFromZeroWidth(zwStr) {
  if (!zwStr) return '';

  const zwChars = [...zwStr].filter(ch => ch in ZW_REVERSE);

  if (zwChars.length === 0) return '';
  if (zwChars.length % 4 !== 0) return '';

  // Decode 4 zero-width chars -> 1 byte
  const bytes = [];
  let currentByte = 0;
  for (let i = 0; i < zwChars.length; i++) {
    const shift = 6 - (2 * (i % 4));
    currentByte |= (ZW_REVERSE[zwChars[i]] << shift);
    if (i % 4 === 3) {
      bytes.push(currentByte);
      currentByte = 0;
    }
  }

  // Verify magic prefix
  for (let i = 0; i < MAGIC.length; i++) {
    if (bytes[i] !== MAGIC[i]) {
      return ''; // Magic mismatch
    }
  }

  // Decode remaining bytes as UTF-8
  const decoder = new TextDecoder();
  const dataBytes = new Uint8Array(bytes.slice(MAGIC.length));
  return decoder.decode(dataBytes);
}

/**
 * Extract all zero-width characters from an arbitrary string.
 * Preserves order, strips all visible characters.
 * @param {string} str - Any string potentially containing zero-width chars
 * @returns {string} - Only the zero-width characters in order
 */
export function extractZeroWidth(str) {
  if (!str) return '';
  return [...str].filter(ch => ch in ZW_REVERSE).join('');
}

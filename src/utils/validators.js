// src/utils/validators.js

const MAX_SECRET_LENGTH = 500;

/**
 * Validate secret message input.
 * @param {string} text - The secret message to validate
 * @returns {{ valid: boolean, message: string, length: number }}
 */
export function validateSecret(text) {
  if (!text || typeof text !== 'string') {
    return { valid: false, message: '请输入秘密信息', length: 0 };
  }

  const trimmed = text.trim();

  if (trimmed.length === 0) {
    return { valid: false, message: '秘密信息不能为空', length: 0 };
  }

  if (trimmed.length > MAX_SECRET_LENGTH) {
    return {
      valid: false,
      message: `秘密信息过长（${trimmed.length}/${MAX_SECRET_LENGTH}），请精简内容`,
      length: trimmed.length
    };
  }

  // Check for control characters that might cause issues
  // eslint-disable-next-line no-control-regex
  const hasControlChars = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(trimmed);
  if (hasControlChars) {
    return {
      valid: false,
      message: '秘密信息包含不可见的控制字符，请使用普通文本',
      length: trimmed.length
    };
  }

  return { valid: true, message: '✓ 信息有效', length: trimmed.length };
}

// src/engines/extractor.js
import { extractZeroWidth, decodeFromZeroWidth } from './zeroWidth.js';

/**
 * Extract hidden secret message from code string.
 * @param {string} codeString - Complete source code (potentially with ZW chars)
 * @returns {{ success: boolean, message: string, error?: string }}
 */
export function extractSecret(codeString) {
  if (!codeString || typeof codeString !== 'string') {
    return { success: false, message: '', error: '请输入代码文本' };
  }

  // Step 1: Extract all zero-width characters
  const zwStr = extractZeroWidth(codeString);

  if (!zwStr || zwStr.length === 0) {
    return {
      success: false,
      message: '',
      error: '未检测到零宽字符。这段代码可能不包含隐藏信息。'
    };
  }

  // Step 2: Decode the zero-width sequence
  const decoded = decodeFromZeroWidth(zwStr);

  if (!decoded) {
    return {
      success: false,
      message: '',
      error: '解码失败。魔数验证未通过，可能不是CodePoemSteg生成的有效代码。'
    };
  }

  return {
    success: true,
    message: decoded
  };
}

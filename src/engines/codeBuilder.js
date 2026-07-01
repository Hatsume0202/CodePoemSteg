// src/engines/codeBuilder.js
import { encodeToZeroWidth } from './zeroWidth.js';

/**
 * Build complete executable source code from poem data.
 * The comment lines contain the poem text and the embedded zero-width characters.
 * @param {object} poemData - Result from generatePoem()
 * @param {string} language - 'javascript' | 'python' | 'java'
 * @returns {string} Complete source code string
 */
export function buildCode(poemData, language) {
  const { title, lines, executableCode, commentStyle } = poemData;

  // Build the poem comment block
  let commentPrefix;

  if (commentStyle === '#') {
    commentPrefix = '# ';
  } else if (commentStyle === '//') {
    commentPrefix = '// ';
  } else if (commentStyle === '/* */') {
    commentPrefix = ' * ';
  } else {
    commentPrefix = '// ';
  }

  // Build commented poem lines
  let blockStart = '';
  let blockEnd = '';
  if (commentStyle === '/* */') {
    blockStart = '/*\n';
    blockEnd = ' */\n';
  }

  let poemBlock = blockStart;
  if (blockStart) {
    poemBlock += ` * ${title}\n`;
  } else {
    poemBlock += `${commentPrefix}${title}\n`;
  }

  for (const line of lines) {
    if (line.trim() === '') {
      poemBlock += `${commentPrefix.trimEnd()}\n`;
    } else {
      poemBlock += `${commentPrefix}${line}\n`;
    }
  }
  poemBlock += blockEnd;

  // Combine poem comment + executable code
  const fullCode = poemBlock + '\n' + executableCode;

  return fullCode.trim() + '\n';
}

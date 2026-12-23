import { KANJI_START, KANJI_END } from '../constants.ts';

import isCharInRange from './isCharInRange';
import isCharIterationMark from './isCharIterationMark';
/**
 * Tests a character. Returns true if the character is a CJK ideograph (kanji).
 * @param  {String} char character string to test
 * @return {Boolean}
 */
function isCharKanji(char = '') {
  if (char.length === 2 && char.codePointAt(0) > 0xffff) return /^\p{Unified_Ideograph}$/u.test(char);
  return isCharInRange(char, KANJI_START, KANJI_END) || isCharIterationMark(char);
}

export default isCharKanji;

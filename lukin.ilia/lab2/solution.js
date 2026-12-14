const FIRST_LETTER_CODE = 'a'.codePointAt(0);
const ALPHABET_SIZE = 26;

/**
 * Проверяет, является ли строка панграммой английского алфавита,
 * то есть содержит ли она все буквы от «a» до «z».
 *
 * @param {string} value Проверяемая строка.
 * @returns {boolean} `true`, если строка содержит все буквы алфавита.
 */
export function isPangram(value) {
  if (typeof value !== 'string') {
    return false;
  }

  const seenLetters = new Set();

  for (const character of value.toLowerCase()) {
    const offset = character.codePointAt(0) - FIRST_LETTER_CODE;
    if (offset >= 0 && offset < ALPHABET_SIZE) {
      seenLetters.add(character);
      if (seenLetters.size === ALPHABET_SIZE) {
        return true;
      }
    }
  }

  return false;
}

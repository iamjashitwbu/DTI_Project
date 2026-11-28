/* ==========================================================================
   Unit Tests for PayFlow amount-words.js (English & Hindi Indian Numbering)
   Run with: node amount-words.test.js
   ========================================================================== */

'use strict';

const assert = require('node:assert/strict');
const {
  HI_0_TO_99,
  amountToWords,
  amountToSpokenCurrency,
  digitsToWords
} = require('./amount-words.js');

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`PASS  ${name}`);
  } catch (err) {
    console.error(`FAIL  ${name}`);
    console.error(err.message);
    process.exitCode = 1;
  }
}

test('Hindi lookup table covers 0 through 99 cleanly', () => {
  assert.equal(HI_0_TO_99.length, 100);
  assert.equal(HI_0_TO_99[0], 'शून्य');
  assert.equal(HI_0_TO_99[21], 'इक्कीस');
  assert.equal(HI_0_TO_99[45], 'पैंतालीस');
  assert.equal(HI_0_TO_99[50], 'पचास');
  assert.equal(HI_0_TO_99[99], 'निन्यानवे');
});

const EN_CASES = [
  [1, 'one', 'one rupee'],
  [10, 'ten', 'ten rupees'],
  [21, 'twenty one', 'twenty one rupees'],
  [99.50, 'ninety nine rupees and fifty paise', 'ninety nine rupees and fifty paise'],
  [100, 'one hundred', 'one hundred rupees'],
  [500, 'five hundred', 'five hundred rupees'],
  [1000, 'one thousand', 'one thousand rupees'],
  [1250.50, 'one thousand two hundred fifty rupees and fifty paise', 'one thousand two hundred fifty rupees and fifty paise'],
  [12345, 'twelve thousand three hundred forty five', 'twelve thousand three hundred forty five rupees'],
  [100000, 'one lakh', 'one lakh rupees'],
  [1000000, 'ten lakh', 'ten lakh rupees'],
  [10000000, 'one crore', 'one crore rupees']
];

const HI_CASES = [
  [1, 'एक', 'एक रुपये'],
  [10, 'दस', 'दस रुपये'],
  [21, 'इक्कीस', 'इक्कीस रुपये'],
  [99.50, 'निन्यानवे रुपये पचास पैसे', 'निन्यानवे रुपये पचास पैसे'],
  [100, 'एक सौ', 'एक सौ रुपये'],
  [500, 'पाँच सौ', 'पाँच सौ रुपये'],
  [1000, 'एक हज़ार', 'एक हज़ार रुपये'],
  [1250.50, 'एक हज़ार दो सौ पचास रुपये पचास पैसे', 'एक हज़ार दो सौ पचास रुपये पचास पैसे'],
  [12345, 'बारह हज़ार तीन सौ पैंतालीस', 'बारह हज़ार तीन सौ पैंतालीस रुपये'],
  [100000, 'एक लाख', 'एक लाख रुपये'],
  [1000000, 'दस लाख', 'दस लाख रुपये'],
  [10000000, 'एक करोड़', 'एक करोड़ रुपये']
];

for (const [value, expectedWords, expectedCurrency] of EN_CASES) {
  test(`EN amount ${value}`, () => {
    assert.equal(amountToWords(value, 'en'), expectedWords);
    assert.equal(amountToSpokenCurrency(value, 'en'), expectedCurrency);
  });
}

for (const [value, expectedWords, expectedCurrency] of HI_CASES) {
  test(`HI amount ${value}`, () => {
    assert.equal(amountToWords(value, 'hi'), expectedWords);
    assert.equal(amountToSpokenCurrency(value, 'hi'), expectedCurrency);
  });
}

test('last4 digit-by-digit pronunciation (EN & HI)', () => {
  assert.equal(digitsToWords('4821', 'en'), 'four eight two one');
  assert.equal(digitsToWords('4821', 'hi'), 'चार आठ दो एक');
  assert.equal(digitsToWords('•• 4821', 'en'), 'four eight two one');
  assert.equal(digitsToWords('0905', 'hi'), 'शून्य नौ शून्य पाँच');
});

if (!process.exitCode) {
  console.log(`\nAll ${passed} amount-to-words unit tests passed.`);
}

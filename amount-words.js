/* ==========================================================================
   PayFlow — Indian Numbering Amount-to-Words Helper (English & Hindi)
   Supports Indian place values: thousand (हज़ार), lakh (लाख), crore (करोड़).
   Works in both browser (<script>) and Node.js (require) with zero build step.
   ========================================================================== */

(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.PayFlowAmountWords = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* -------------------- English Word Tables -------------------- */
  const EN_ONES = [
    'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
    'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
    'seventeen', 'eighteen', 'nineteen'
  ];

  const EN_TENS = [
    '', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'
  ];

  const EN_DIGITS = [
    'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'
  ];

  /* -------------------- Hindi Lookup Table (0 to 99) -------------------- */
  const HI_0_TO_99 = [
    'शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ',
    'दस', 'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस',
    'बीस', 'इक्कीस', 'बाईस', 'तेईस', 'चौबीस', 'पच्चीस', 'छब्बीस', 'सत्ताईस', 'अट्ठाईस', 'उनतीस',
    'तीस', 'इकतीस', 'बत्तीस', 'तैंतीस', 'चौंतीस', 'पैंतीस', 'छत्तीस', 'सैंतीस', 'अड़तीस', 'उनतालीस',
    'चालीस', 'इकतालीस', 'बयालीस', 'तैंतालीस', 'चौवालीस', 'पैंतालीस', 'छियालीस', 'सैंतालीस', 'अड़तालीस', 'उनचास',
    'पचास', 'इक्यावन', 'बावन', 'तिरपन', 'चौवन', 'पचपन', 'छप्पन', 'सत्तावन', 'अट्ठावन', 'उनसठ',
    'साठ', 'इकसठ', 'बासठ', 'तिरसठ', 'चौंसठ', 'पैंसठ', 'छियासठ', 'सड़सठ', 'अड़सठ', 'उनहत्तर',
    'सत्तर', 'इकहत्तर', 'बहत्तर', 'तिहत्तर', 'चौहत्तर', 'पचहत्तर', 'छिहत्तर', 'सतहत्तर', 'अठहत्तर', 'उनासी',
    'अस्सी', 'इक्यासी', 'बयासी', 'तिरासी', 'चौरासी', 'पचासी', 'छियासी', 'सत्तासी', 'अठासी', 'नवासी',
    'नब्बे', 'इक्यानवे', 'बानवे', 'तिरानवे', 'चौरानवे', 'पचानवे', 'छियानवे', 'सत्तानवे', 'अट्ठानवे', 'निन्यानवे'
  ];

  const HI_DIGITS = HI_0_TO_99.slice(0, 10);

  /* -------------------- Integer Conversion (Indian System) -------------------- */
  function twoDigitEn(n) {
    if (n < 20) return EN_ONES[n];
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    return ones === 0 ? EN_TENS[tens] : `${EN_TENS[tens]} ${EN_ONES[ones]}`;
  }

  function belowThousandEn(n) {
    const parts = [];
    const hundreds = Math.floor(n / 100);
    const rem = n % 100;
    if (hundreds > 0) parts.push(`${EN_ONES[hundreds]} hundred`);
    if (rem > 0) parts.push(twoDigitEn(rem));
    return parts.join(' ');
  }

  function integerToWordsEn(num) {
    const n = Math.floor(Math.abs(Number(num) || 0));
    if (n === 0) return 'zero';

    const parts = [];
    const crores = Math.floor(n / 10000000);
    let rem = n % 10000000;
    const lakhs = Math.floor(rem / 100000);
    rem %= 100000;
    const thousands = Math.floor(rem / 1000);
    rem %= 1000;

    if (crores > 0) {
      parts.push(`${crores >= 100 ? integerToWordsEn(crores) : twoDigitEn(crores)} crore`);
    }
    if (lakhs > 0) {
      parts.push(`${twoDigitEn(lakhs)} lakh`);
    }
    if (thousands > 0) {
      parts.push(`${twoDigitEn(thousands)} thousand`);
    }
    if (rem > 0) {
      parts.push(belowThousandEn(rem));
    }

    return parts.join(' ');
  }

  function belowThousandHi(n) {
    const parts = [];
    const hundreds = Math.floor(n / 100);
    const rem = n % 100;
    if (hundreds > 0) parts.push(`${HI_0_TO_99[hundreds]} सौ`);
    if (rem > 0) parts.push(HI_0_TO_99[rem]);
    return parts.join(' ');
  }

  function integerToWordsHi(num) {
    const n = Math.floor(Math.abs(Number(num) || 0));
    if (n === 0) return HI_0_TO_99[0];

    const parts = [];
    const crores = Math.floor(n / 10000000);
    let rem = n % 10000000;
    const lakhs = Math.floor(rem / 100000);
    rem %= 100000;
    const thousands = Math.floor(rem / 1000);
    rem %= 1000;

    if (crores > 0) {
      parts.push(`${crores >= 100 ? integerToWordsHi(crores) : HI_0_TO_99[crores]} करोड़`);
    }
    if (lakhs > 0) {
      parts.push(`${HI_0_TO_99[lakhs]} लाख`);
    }
    if (thousands > 0) {
      parts.push(`${HI_0_TO_99[thousands]} हज़ार`);
    }
    if (rem > 0) {
      parts.push(belowThousandHi(rem));
    }

    return parts.join(' ');
  }

  function splitAmount(amount) {
    const totalPaise = Math.round(Math.abs(Number(amount) || 0) * 100);
    const rupees = Math.floor(totalPaise / 100);
    const paise = totalPaise % 100;
    return { rupees, paise };
  }

  /**
   * Returns amount in words:
   * - Whole rupees: bare words (e.g. 500 -> "five hundred" / "पाँच सौ", 100000 -> "one lakh" / "एक लाख")
   * - Fractional rupees: full rupee + paise clause (e.g. 99.50 -> "ninety nine rupees and fifty paise" / "निन्यानवे रुपये पचास पैसे")
   */
  function amountToWords(amount, lang = 'en') {
    const { rupees, paise } = splitAmount(amount);
    const isHi = lang === 'hi';

    if (paise === 0) {
      return isHi ? integerToWordsHi(rupees) : integerToWordsEn(rupees);
    }

    if (isHi) {
      const paiseWords = `${HI_0_TO_99[paise]} ${paise === 1 ? 'पैसा' : 'पैसे'}`;
      if (rupees === 0) return paiseWords;
      const rupeeLabel = rupees === 1 ? 'रुपया' : 'रुपये';
      return `${integerToWordsHi(rupees)} ${rupeeLabel} ${paiseWords}`;
    }

    const paiseWords = `${twoDigitEn(paise)} ${paise === 1 ? 'paisa' : 'paise'}`;
    if (rupees === 0) return paiseWords;
    const rupeeLabel = rupees === 1 ? 'rupee' : 'rupees';
    return `${integerToWordsEn(rupees)} ${rupeeLabel} and ${paiseWords}`;
  }

  /**
   * Returns the complete spoken currency phrase ready for sentence templates,
   * guaranteeing "rupees" / "रुपये" is never duplicated when paise are present.
   * Examples:
   *   500 (en)     -> "five hundred rupees"
   *   1 (en)       -> "one rupee"
   *   99.50 (en)   -> "ninety nine rupees and fifty paise"
   *   500 (hi)     -> "पाँच सौ रुपये"
   *   99.50 (hi)   -> "निन्यानवे रुपये पचास पैसे"
   */
  function amountToSpokenCurrency(amount, lang = 'en') {
    const { rupees, paise } = splitAmount(amount);
    const isHi = lang === 'hi';

    if (paise > 0) {
      return amountToWords(amount, lang);
    }

    if (isHi) {
      return `${integerToWordsHi(rupees)} रुपये`;
    }

    return `${integerToWordsEn(rupees)} ${rupees === 1 ? 'rupee' : 'rupees'}`;
  }

  /**
   * Speaks a string of digits (such as account last 4 digits) one by one.
   * Example: "4821" -> "four eight two one" (en) | "चार आठ दो एक" (hi)
   */
  function digitsToWords(digitsStr, lang = 'en') {
    const table = lang === 'hi' ? HI_DIGITS : EN_DIGITS;
    return String(digitsStr || '')
      .replace(/\D/g, '')
      .split('')
      .map((d) => table[Number(d)])
      .join(' ');
  }

  return {
    HI_0_TO_99,
    integerToWordsEn,
    integerToWordsHi,
    amountToWords,
    amountToSpokenCurrency,
    digitsToWords
  };
});

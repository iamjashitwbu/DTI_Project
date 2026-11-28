/* ==========================================================================
   PayFlow — Complete i18n Dictionary (English & Hindi) + Bilingual Contacts
   All UI labels, placeholders, aria-labels, toasts, and spoken soundbox
   templates live here. Zero hardcoded strings in screen renderers.
   ========================================================================== */

(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.PayFlowI18n = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* -------------------- 8 Fake Contacts (EN & Devanagari HI) -------------------- */
  const CONTACTS = [
    { id: 'c1', name_en: 'Priya Sharma', name_hi: 'प्रिया शर्मा', upiId: 'priya.sharma@okpayflow', initials: 'PS', color: '#1E40AF' },
    { id: 'c2', name_en: 'Rohan Deshmukh', name_hi: 'रोहन देशमुख', upiId: 'rohan.d@pfaxis', initials: 'RD', color: '#0F766E' },
    { id: 'c3', name_en: 'Ananya Iyer', name_hi: 'अनन्या अय्यर', upiId: 'ananya.iyer@pfhdfc', initials: 'AI', color: '#7C2D12' },
    { id: 'c4', name_en: 'Vikram Malhotra', name_hi: 'विक्रम मल्होत्रा', upiId: 'vikram.m@pficici', initials: 'VM', color: '#3730A3' },
    { id: 'c5', name_en: 'Meera Nair', name_hi: 'मीरा नायर', upiId: 'meera.nair@pfsbi', initials: 'MN', color: '#6D28D9' },
    { id: 'c6', name_en: 'Kabir Verma', name_hi: 'कबीर वर्मा', upiId: 'kabir.verma@okpayflow', initials: 'KV', color: '#0369A1' },
    { id: 'c7', name_en: 'Sneha Kulkarni', name_hi: 'स्नेहा कुलकर्णी', upiId: 'sneha.k@pfkotak', initials: 'SK', color: '#9D174D' },
    { id: 'c8', name_en: 'Dev Patel', name_hi: 'देव पटेल', upiId: 'dev.patel@pfyes', initials: 'DP', color: '#1D4ED8' }
  ];

  /* -------------------- Dictionary (EN & HI) -------------------- */
  const DICTIONARY = {
    en: {
      /* Meta & Shell */
      pageTitle: 'PayFlow — UPI Payment Prototype',
      skipToMain: 'Skip to main content',
      prototypeBanner: 'Prototype. No real money is moved.',
      brandName: 'PayFlow',
      brandTag: 'UPI',
      brandHomeAria: 'PayFlow Home',
      navOverviewAria: 'Account overview and transaction history',
      navFlowAria: 'Active payment flow',
      navPrimaryAria: 'Primary navigation',
      navHome: 'Home',
      navHistory: 'History',
      navSettingsAria: 'Settings and demo controls',
      navSettingsTitle: 'Settings',

      /* Header Controls & Pills */
      langSwitchShort: 'हिन्दी',
      langSwitchAria: 'Switch language to Hindi',
      langSwitchTitle: 'Switch between English and Hindi',
      seniorShort: 'Senior',
      seniorEnableAria: 'Enable Senior Mode: larger text and high contrast',
      seniorDisableAria: 'Disable Senior Mode',
      seniorTitle: 'Toggle Senior Mode (large text & high contrast)',
      themeToDarkAria: 'Switch to dark mode',
      themeToLightAria: 'Switch to light mode',
      themeToggleTitle: 'Toggle light and dark mode',
      pillIncomingWarning: 'Warning · You Are Paying Money',
      pillDebitFlow: 'Debit Flow · Money Going Out',
      pillCreditFlow: 'Credit Flow · Money Coming In',

      /* Soundbox Global Banner */
      soundboxLabel: 'Soundbox',
      soundboxDismissAria: 'Dismiss announcement',
      soundboxCreditBannerTitle: 'Money Received',
      soundboxRequestBannerTitle: 'Incoming Request · You Pay',
      soundboxViewBtn: 'View',

      /* Overview / Balance / Actions */
      accountUserName: 'Arjun Mehta',
      accountFirstName: 'Arjun',
      accountBankName: 'PayFlow Savings',
      balanceAria: 'Account balance',
      welcomeBack: 'Welcome back, {name}',
      availableBalance: 'Available Balance',
      hide: 'Hide',
      show: 'Show',
      hideBalanceAria: 'Hide balance',
      showBalanceAria: 'Show balance',
      balanceShownSr: 'Balance shown: {amount}',
      balanceHiddenSr: 'Balance hidden',

      quickActionsAria: 'Quick payment actions',
      actionPay: 'Pay',
      actionRequest: 'Request',
      actionScanQr: 'Scan QR',

      /* Incoming Request Cards (Home & History) */
      incomingRequestsHeading: 'Incoming Payment Requests',
      incomingRequestsAria: 'Pending incoming payment requests',
      incomingCardEyebrow: 'Pay Request · You Are Paying',
      incomingCardSubtitle: '{name} requests {amount} — money leaves your account',
      incomingCardPayBtn: 'Pay',
      incomingCardDeclineBtn: 'Decline',
      incomingCardAria: 'Incoming payment request from {name} for {amount}. Warning: approving pays money out.',

      /* Recent Contacts & History */
      recentContactsAria: 'Recent contacts',
      recentContactsTitle: 'Recent Contacts',
      allBtn: 'All',
      payContactAria: 'Pay {name}',

      txHistoryAria: 'Transaction history',
      txHistoryTitle: 'Transaction History',
      recentTxTitle: 'Recent Transactions',
      viewAll: 'View all',
      itemCountSingular: '{count} item',
      itemCountPlural: '{count} items',
      filterGroupAria: 'Filter transactions by type',
      filterAll: 'All',
      filterPaid: 'Paid',
      filterReceived: 'Received',
      filterSrAll: 'Showing all transactions',
      filterSrDebit: 'Showing paid transactions',
      filterSrCredit: 'Showing received transactions',
      emptyFilteredTx: 'No transactions match this filter yet.',
      badgePaid: 'Paid',
      badgeReceived: 'Received',
      todayLabel: 'Today',
      justNow: 'Just now',
      txRowAriaPaid: 'Paid {amount} to {name}, {time}',
      txRowAriaReceived: 'Received {amount} from {name}, {time}',

      /* Seeded Notes */
      noteSeed1: 'Filter coffee & snacks',
      noteSeed2: 'Weekend movie tickets split',
      noteSeed3: 'Book club order',
      noteSeed4: 'Design sprint review',
      noteSeed5: 'Groceries share',
      noteSeed6: 'Airport cab split',
      noteIncoming1: 'Collect request — Refund verification',
      noteIncoming2: 'Collect request — Order delivery fee',
      noteIncoming3: 'Collect request — Utility bill collect',
      noteRandomCredit: 'Instant UPI transfer',
      noteRandomRequest: 'Collect request — Verify before paying',

      /* Desktop Launchpad Hub */
      hubTitle: 'PayFlow Actions',
      hubDesc: 'Red warns when money leaves. Green confirms when money arrives.',
      hubLegendDebitTitle: 'Debit (Red)',
      hubLegendDebitSub: 'Pay, PIN & Incoming Collect',
      hubLegendCreditTitle: 'Credit (Green)',
      hubLegendCreditSub: 'Request Accepted & Received',
      hubPayContact: 'Pay a Contact',
      hubRequestMoney: 'Request Money',
      hubReviewIncoming: 'Review Incoming Request ({amount})',
      hubSimulateIncoming: 'Simulate Incoming Payment Request',
      hubScanQr: 'Scan QR (Placeholder)',
      hubTip: 'Demo UPI PIN: {pin} · Use EN/हिन्दी or Aa Senior in the header.',

      /* Incoming Payment Request Screen */
      backHomeAria: 'Back to Home',
      incomingTitle: 'Incoming Payment Request',
      incomingSubtitle: 'Money will leave your account if approved',
      incomingHeroBadge: 'Paid · You Are Sending Money',
      incomingHeroCaption: '{name} is requesting payment from you',
      incomingWarningTitle: 'WARNING: You are PAYING, not receiving money!',
      incomingWarningBody: 'Approving this request will deduct {amount} from your bank account. You never need to approve a request or enter your UPI PIN to receive money.',
      labelRequestedBy: 'Requested By',
      labelRequesterUpi: 'Requester UPI ID',
      labelDirection: 'Direction',
      badgePaidDebit: 'Paid (Debit)',
      labelMessage: 'Message',
      labelRequestId: 'Request ID',
      labelFromAccount: 'From Account',
      labelBalanceIfPay: 'Balance If You Pay',
      btnDeclineIncoming: 'Decline Request (Do Not Pay)',
      btnApproveIncoming: 'I Understand — Pay {amount}',

      /* Select Contact */
      selectContactPayTitle: 'Select Contact',
      selectContactPaySub: 'Choose a recipient to pay via UPI',
      selectContactReqTitle: 'Request Money',
      selectContactReqSub: 'Choose who should pay you',
      searchContactsLabel: 'Search contacts by name or UPI ID',
      searchContactsPlaceholder: 'Search name or UPI ID...',
      noContactsFound: 'No contacts found for "{query}".',

      /* Enter Amount */
      backToContactAria: 'Back to contact selection',
      enterAmountPayTitle: 'Enter Amount',
      enterAmountReqTitle: 'Request Amount',
      enterAmountPaySub: 'Available: {balance}',
      enterAmountReqSub: 'Money coming in to your account',
      quickPresetsAria: 'Quick amount presets',
      noteLabelSr: 'Optional payment note',
      notePlaceholder: 'Add an optional note (e.g. Dinner split)',
      keypadAria: 'Numeric keypad',
      backspaceAria: 'Backspace',
      btnContinueConfirm: 'Continue to Confirm',
      btnSendRequest: 'Send Request',
      errAmountZero: 'Enter an amount greater than ₹0.',
      errInsufficientBalance: 'Insufficient balance. Available balance is {balance}.',
      errRequestLimit: 'Single UPI request limit is {limit}.',

      /* Confirm Payment */
      backToAmountAria: 'Back to enter amount',
      confirmTitle: 'Confirm Payment',
      confirmSubtitle: 'Review outgoing debit details',
      confirmHeroCaption: 'Money going out to {name}',
      labelPayingTo: 'Paying To',
      labelUpiId: 'UPI ID',
      labelNote: 'Note',
      labelSourceAccount: 'Source Account',
      labelCurrentBalance: 'Current Balance',
      labelBalanceAfter: 'Balance After Payment',
      btnProceedPin: 'Enter UPI PIN · {amount}',
      btnSimulateBankFail: 'Simulate Bank Failure',
      btnEditAmount: 'Edit Amount',

      /* PIN Entry */
      backToConfirmAria: 'Back to confirm payment',
      backToIncomingAria: 'Back to incoming request',
      pinTitle: 'Enter UPI PIN',
      pinSubtitle: 'Authorize outgoing debit',
      pinPayingLabel: 'Paying {name}',
      pinLeavingLabel: 'Money leaving {account}',
      pinGroupAria: '4-digit UPI PIN input',
      pinDemoHint: 'Mock UPI PIN: {pin}',
      pinAttemptsLeftOne: '1 attempt left',
      pinAttemptsLeftMany: '{count} attempts left',
      pinKeypadAria: 'UPI PIN keypad',
      pinDeleteDigitAria: 'Delete digit',
      pinSubmitAria: 'Submit UPI PIN',
      btnVerifyPay: 'Verify & Pay {amount}',
      errPinIncomplete: 'Please enter all 4 digits of your UPI PIN.',
      errPinWrongOne: 'Incorrect UPI PIN. 1 attempt remaining.',
      errPinWrongMany: 'Incorrect UPI PIN. {count} attempts remaining.',

      /* Processing */
      processingTitle: 'Processing Payment',
      processingSubtitle: 'Please wait — do not close this screen',
      processingSending: 'Sending to {name} ({upi})',

      /* Debit Result */
      debitSuccessTitle: 'Payment Successful',
      debitFailedTitle: 'Payment Failed',
      debitSuccessCaption: 'Debited for {name}',
      debitFailedLockoutReason: 'Incorrect UPI PIN entered 3 times. Payment declined for security.',
      debitFailedBankReason: 'Bank server declined the transfer (simulated bank failure).',
      debitFailedNoMoneyNotice: 'No money was deducted from your account. You can retry payment anytime.',
      labelStatus: 'Status',
      statusPaidCompleted: 'Paid (Completed)',
      statusDeclined: 'Declined',
      statusFailed: 'Failed',
      labelPayee: 'Payee',
      labelTxnId: 'Transaction ID',
      labelRefId: 'Reference ID',
      labelTimestamp: 'Timestamp',
      labelAccount: 'Account',
      labelUpdatedBalance: 'Updated Balance',
      btnViewHistory: 'View History',
      btnDone: 'Done',
      btnRetryPayment: 'Retry Payment',
      btnBackHome: 'Back to Home',
      btnReplayAnnouncement: 'Replay last announcement',
      speakerOnAria: 'Sound on. Click to mute announcements.',
      speakerMutedAria: 'Sound muted. Click to unmute announcements.',
      speakerOnLabel: 'Sound on',
      speakerMutedLabel: 'Muted',

      /* Request Pending */
      requestSentTitle: 'Request Sent',
      requestSentSub: 'Waiting for {name} to approve',
      pendingPillLabel: 'Pending Payment Request',
      requestedFromLabel: 'Requested from {name}',
      labelFrom: 'From',
      labelSentAt: 'Sent At',
      btnSimulatePaid: 'Simulate they paid',
      btnSimulateDeclined: 'Simulate they declined',
      btnCancelRequest: 'Cancel Request',

      /* Received (Credit Success) */
      receivedTitle: 'Money Received!',
      receivedCaption: 'Request accepted by {name}',
      receivedInstantCaption: 'Instant credit from {name}',
      labelSender: 'Sender',
      labelCreditedTo: 'Credited To',

      /* Transaction Detail */
      txEmptyTitle: 'Transaction Receipt',
      txEmptyDesc: 'Select any transaction from your history list to inspect its full receipt details.',
      txBackActions: 'Back to Actions',
      backHistoryAria: 'Back to history',
      txDetailTitle: 'Transaction Details',
      txDetailCreditSub: 'Incoming credit receipt',
      txDetailDebitSub: 'Outgoing debit receipt',
      txDetailFrom: 'From {name}',
      txDetailTo: 'To {name}',
      labelType: 'Type',
      labelRecipient: 'Recipient',
      labelBalanceAfterRow: 'Balance After',
      btnClose: 'Close',
      btnPayAgain: 'Pay Again',

      /* Scan QR Placeholder */
      scanTitle: 'Scan & Pay QR',
      scanSub: 'Camera scanner placeholder',
      scanViewportAria: 'Simulated QR code scanner frame',
      scanPlaceholderNote: 'No camera used · Prototype placeholder',
      scanDemoHeading: 'Try a simulated QR scan',
      scanPriyaBtn: "Scan Priya Sharma's UPI QR",
      scanDevBtn: "Scan Dev Patel's UPI QR",
      scanChooseContacts: 'Choose from Contacts Instead',

      /* Settings */
      settingsTitle: 'Settings',
      settingsSubtitle: 'Language, soundbox, accessibility & demo controls',
      settingsLanguageTitle: 'Language / भाषा',
      settingsLanguageGroupAria: 'App language',
      langOptionEn: 'English',
      langOptionHi: 'हिन्दी',

      settingsSoundboxHeading: 'Soundbox Announcements',
      settingsSoundTitle: 'Sound Announcements',
      settingsSoundDesc: 'Speak chimes and transaction alerts in the selected language.',
      toggleOn: 'ON',
      toggleOff: 'OFF',
      settingsVolumeLabel: 'Announcement Volume',
      btnTestSound: 'Test sound',

      settingsSimHeading: 'Simulate incoming payments',
      settingsSimDesc: 'Periodically generates mock incoming credits or collect requests while outside PIN/Confirm.',
      simOff: 'Off',
      simOccasional: 'Occasional (30–60s)',
      simFrequent: 'Frequent (15–30s)',

      settingsSeniorTitle: 'Senior Mode',
      settingsSeniorDesc: 'Enlarges every text label, strengthens contrast, and expands buttons for easier reading.',
      settingsAppearanceTitle: 'Appearance',
      settingsAppearanceAria: 'Color mode',
      modeLight: 'Light Mode',
      modeDark: 'Dark Mode',
      labelAccountHolder: 'Account Holder',
      labelMockUpiId: 'Mock UPI ID',
      labelLinkedAccount: 'Linked Account',
      labelMockPin: 'Mock UPI PIN',
      settingsDemoHeading: 'Demo Controls',
      btnResetDemo: 'Reset demo data',

      /* Toasts */
      toastDemoReset: 'Demo data reset to initial state.',
      toastSeniorOn: 'Senior Mode ON: Larger text and high contrast enabled.',
      toastSeniorOff: 'Senior Mode OFF: Standard text size restored.',
      toastLangSwitched: 'Language switched to English.',
      toastHindiVoiceMissing: 'Hindi voice not installed on this device.',
      toastRequestCancelled: 'Payment request cancelled.',
      toastIncomingSim: 'Incoming payment request received. Review carefully before paying.',
      toastSoundMuted: 'Sound announcements muted.',
      toastSoundUnmuted: 'Sound announcements unmuted.',
      toastNoReplay: 'No announcement to replay yet.',
      toastModeLight: 'Switched to light mode.',
      toastModeDark: 'Switched to dark mode.',

      /* Spoken Announcement Templates */
      announce: {
        debit_success: 'Paid {amountText} to {name} from account ending {last4}.',
        debit_failed: 'Payment of {amountText} to {name} failed.',
        insufficient_balance: 'Insufficient balance. Payment of {amountText} was not made.',
        pin_lockout: 'Payment cancelled. Too many wrong PIN attempts.',
        credit_success: 'Received {amountText} from {name} in account ending {last4}.',
        request_sent: 'Request of {amountText} sent to {name}.',
        request_declined_by_them: '{name} declined your request of {amountText}.',
        incoming_request: '{name} has requested {amountText} from you.',
        incoming_declined_by_you: "You declined {name}'s request of {amountText}.",
        test_sound: 'PayFlow soundbox ready. Received {amountText} from {name} in account ending {last4}.'
      }
    },

    hi: {
      /* Meta & Shell */
      pageTitle: 'पेफ्लो — यूपीआई भुगतान प्रोटोटाइप',
      skipToMain: 'मुख्य सामग्री पर जाएं',
      prototypeBanner: 'प्रोटोटाइप। कोई वास्तविक पैसा नहीं भेजा जाता।',
      brandName: 'PayFlow',
      brandTag: 'यूपीआई',
      brandHomeAria: 'पेफ्लो होम',
      navOverviewAria: 'खाता विवरण और लेन-देन इतिहास',
      navFlowAria: 'सक्रिय भुगतान प्रक्रिया',
      navPrimaryAria: 'मुख्य नेविगेशन',
      navHome: 'होम',
      navHistory: 'इतिहास',
      navSettingsAria: 'सेटिंग्स और डेमो नियंत्रण',
      navSettingsTitle: 'सेटिंग्स',

      /* Header Controls & Pills */
      langSwitchShort: 'EN',
      langSwitchAria: 'भाषा अंग्रेज़ी में बदलें',
      langSwitchTitle: 'अंग्रेज़ी और हिन्दी के बीच बदलें',
      seniorShort: 'वरिष्ठ',
      seniorEnableAria: 'वरिष्ठ मोड चालू करें: बड़े अक्षर और उच्च कंट्रास्ट',
      seniorDisableAria: 'वरिष्ठ मोड बंद करें',
      seniorTitle: 'वरिष्ठ मोड बदलें (बड़े अक्षर और उच्च कंट्रास्ट)',
      themeToDarkAria: 'डार्क मोड पर स्विच करें',
      themeToLightAria: 'लाइट मोड पर स्विच करें',
      themeToggleTitle: 'लाइट और डार्क मोड बदलें',
      pillIncomingWarning: 'चेतावनी · आप पैसे भेज रहे हैं',
      pillDebitFlow: 'डेबिट · पैसे खाते से जा रहे हैं',
      pillCreditFlow: 'क्रेडिट · पैसे खाते में आ रहे हैं',

      /* Soundbox Global Banner */
      soundboxLabel: 'साउंडबॉक्स',
      soundboxDismissAria: 'घोषणा बंद करें',
      soundboxCreditBannerTitle: 'पैसे प्राप्त हुए',
      soundboxRequestBannerTitle: 'आया हुआ अनुरोध · आप भुगतान करेंगे',
      soundboxViewBtn: 'देखें',

      /* Overview / Balance / Actions */
      accountUserName: 'अर्जुन मेहता',
      accountFirstName: 'अर्जुन',
      accountBankName: 'पेफ्लो बचत खाता',
      balanceAria: 'खाता शेष राशि',
      welcomeBack: 'स्वागत है, {name}',
      availableBalance: 'उपलब्ध शेष राशि',
      hide: 'छिपाएं',
      show: 'दिखाएं',
      hideBalanceAria: 'शेष राशि छिपाएं',
      showBalanceAria: 'शेष राशि दिखाएं',
      balanceShownSr: 'शेष राशि दिखाई गई: {amount}',
      balanceHiddenSr: 'शेष राशि छिपाई गई',

      quickActionsAria: 'त्वरित भुगतान विकल्प',
      actionPay: 'भुगतान करें',
      actionRequest: 'अनुरोध करें',
      actionScanQr: 'क्यूआर स्कैन',

      /* Incoming Request Cards (Home & History) */
      incomingRequestsHeading: 'आए हुए भुगतान अनुरोध',
      incomingRequestsAria: 'लंबित भुगतान अनुरोध',
      incomingCardEyebrow: 'भुगतान अनुरोध · आप पैसे भेजेंगे',
      incomingCardSubtitle: '{name} ने {amount} मांगे हैं — आपके खाते से पैसे कटेंगे',
      incomingCardPayBtn: 'भुगतान करें',
      incomingCardDeclineBtn: 'अस्वीकार करें',
      incomingCardAria: '{name} की ओर से {amount} का भुगतान अनुरोध। चेतावनी: स्वीकार करने पर आपके खाते से पैसे कटेंगे।',

      /* Recent Contacts & History */
      recentContactsAria: 'हाल के संपर्क',
      recentContactsTitle: 'हाल के संपर्क',
      allBtn: 'सभी',
      payContactAria: '{name} को भुगतान करें',

      txHistoryAria: 'लेन-देन इतिहास',
      txHistoryTitle: 'लेन-देन इतिहास',
      recentTxTitle: 'हाल के लेन-देन',
      viewAll: 'सभी देखें',
      itemCountSingular: '{count} लेन-देन',
      itemCountPlural: '{count} लेन-देन',
      filterGroupAria: 'लेन-देन प्रकार के अनुसार फ़िल्टर करें',
      filterAll: 'सभी',
      filterPaid: 'भुगतान',
      filterReceived: 'प्राप्त',
      filterSrAll: 'सभी लेन-देन दिखाए जा रहे हैं',
      filterSrDebit: 'भुगतान किए गए लेन-देन दिखाए जा रहे हैं',
      filterSrCredit: 'प्राप्त हुए लेन-देन दिखाए जा रहे हैं',
      emptyFilteredTx: 'इस फ़िल्टर के लिए कोई लेन-देन नहीं है।',
      badgePaid: 'भुगतान',
      badgeReceived: 'प्राप्त',
      todayLabel: 'आज',
      justNow: 'अभी',
      txRowAriaPaid: '{name} को {amount} का भुगतान किया, {time}',
      txRowAriaReceived: '{name} से {amount} प्राप्त हुए, {time}',

      /* Seeded Notes */
      noteSeed1: 'फ़िल्टर कॉफ़ी और नाश्ता',
      noteSeed2: 'मूवी टिकट का हिस्सा',
      noteSeed3: 'किताबों का ऑर्डर',
      noteSeed4: 'डिज़ाइन समीक्षा भुगतान',
      noteSeed5: 'किराने का साझा खर्च',
      noteSeed6: 'एयरपोर्ट कैब का हिस्सा',
      noteIncoming1: 'कलेक्ट अनुरोध — रिफंड सत्यापन',
      noteIncoming2: 'कलेक्ट अनुरोध — ऑर्डर डिलीवरी शुल्क',
      noteIncoming3: 'कलेक्ट अनुरोध — बिल संग्रहण',
      noteRandomCredit: 'तुरंत यूपीआई प्राप्ति',
      noteRandomRequest: 'कलेक्ट अनुरोध — भुगतान से पहले जांचें',

      /* Desktop Launchpad Hub */
      hubTitle: 'पेफ्लो विकल्प',
      hubDesc: 'लाल रंग पैसे जाने की चेतावनी देता है। हरा रंग पैसे आने की पुष्टि करता है।',
      hubLegendDebitTitle: 'डेबिट (लाल)',
      hubLegendDebitSub: 'भुगतान, पिन और कलेक्ट अनुरोध',
      hubLegendCreditTitle: 'क्रेडिट (हरा)',
      hubLegendCreditSub: 'अनुरोध स्वीकृत और पैसे प्राप्त',
      hubPayContact: 'संपर्क को भुगतान करें',
      hubRequestMoney: 'पैसे का अनुरोध करें',
      hubReviewIncoming: 'आए अनुरोध की समीक्षा करें ({amount})',
      hubSimulateIncoming: 'नया भुगतान अनुरोध सिमुलेट करें',
      hubScanQr: 'क्यूआर स्कैन (प्रोटोटाइप)',
      hubTip: 'डेमो यूपीआई पिन: {pin} · ऊपर से भाषा या वरिष्ठ मोड बदलें।',

      /* Incoming Payment Request Screen */
      backHomeAria: 'होम पर वापस जाएं',
      incomingTitle: 'आया हुआ भुगतान अनुरोध',
      incomingSubtitle: 'स्वीकार करने पर आपके खाते से पैसे कटेंगे',
      incomingHeroBadge: 'भुगतान · आप पैसे भेज रहे हैं',
      incomingHeroCaption: '{name} आपसे भुगतान मांग रहे हैं',
      incomingWarningTitle: 'चेतावनी: आप पैसे भेज रहे हैं, प्राप्त नहीं कर रहे!',
      incomingWarningBody: 'इस अनुरोध को स्वीकार करने पर आपके बैंक खाते से {amount} कट जाएंगे। पैसे प्राप्त करने के लिए कभी भी अनुरोध स्वीकार करने या यूपीआई पिन डालने की ज़रूरत नहीं होती।',
      labelRequestedBy: 'अनुरोधकर्ता',
      labelRequesterUpi: 'अनुरोधकर्ता यूपीआई आईडी',
      labelDirection: 'दिशा',
      badgePaidDebit: 'भुगतान (डेबिट)',
      labelMessage: 'संदेश',
      labelRequestId: 'अनुरोध आईडी',
      labelFromAccount: 'खाते से',
      labelBalanceIfPay: 'भुगतान के बाद शेष राशि',
      btnDeclineIncoming: 'अनुरोध अस्वीकार करें (भुगतान न करें)',
      btnApproveIncoming: 'मैं समझ गया — {amount} भुगतान करें',

      /* Select Contact */
      selectContactPayTitle: 'संपर्क चुनें',
      selectContactPaySub: 'यूपीआई से भुगतान के लिए व्यक्ति चुनें',
      selectContactReqTitle: 'पैसे का अनुरोध करें',
      selectContactReqSub: 'चुनें कि कौन आपको पैसे भेजेगा',
      searchContactsLabel: 'नाम या यूपीआई आईडी से संपर्क खोजें',
      searchContactsPlaceholder: 'नाम या यूपीआई आईडी खोजें...',
      noContactsFound: '"{query}" के लिए कोई संपर्क नहीं मिला।',

      /* Enter Amount */
      backToContactAria: 'संपर्क चयन पर वापस जाएं',
      enterAmountPayTitle: 'राशि दर्ज करें',
      enterAmountReqTitle: 'अनुरोध राशि',
      enterAmountPaySub: 'उपलब्ध राशि: {balance}',
      enterAmountReqSub: 'यह राशि आपके खाते में आएगी',
      quickPresetsAria: 'त्वरित राशि विकल्प',
      noteLabelSr: 'वैकल्पिक भुगतान नोट',
      notePlaceholder: 'वैकल्पिक नोट जोड़ें (जैसे खाने का बिल)',
      keypadAria: 'अंक कीपैड',
      backspaceAria: 'मिटाएं',
      btnContinueConfirm: 'पुष्टि के लिए आगे बढ़ें',
      btnSendRequest: 'अनुरोध भेजें',
      errAmountZero: '₹0 से अधिक राशि दर्ज करें।',
      errInsufficientBalance: 'अपर्याप्त शेष राशि। उपलब्ध राशि {balance} है।',
      errRequestLimit: 'एक यूपीआई अनुरोध की सीमा {limit} है।',

      /* Confirm Payment */
      backToAmountAria: 'राशि दर्ज करने पर वापस जाएं',
      confirmTitle: 'भुगतान की पुष्टि करें',
      confirmSubtitle: 'खाते से जाने वाली राशि की जांच करें',
      confirmHeroCaption: '{name} को पैसे भेजे जा रहे हैं',
      labelPayingTo: 'प्राप्तकर्ता',
      labelUpiId: 'यूपीआई आईडी',
      labelNote: 'नोट',
      labelSourceAccount: 'स्रोत खाता',
      labelCurrentBalance: 'वर्तमान शेष राशि',
      labelBalanceAfter: 'भुगतान के बाद शेष राशि',
      btnProceedPin: 'यूपीआई पिन दर्ज करें · {amount}',
      btnSimulateBankFail: 'बैंक विफलता सिमुलेट करें',
      btnEditAmount: 'राशि बदलें',

      /* PIN Entry */
      backToConfirmAria: 'पुष्टि स्क्रीन पर वापस जाएं',
      backToIncomingAria: 'भुगतान अनुरोध पर वापस जाएं',
      pinTitle: 'यूपीआई पिन दर्ज करें',
      pinSubtitle: 'भुगतान की अनुमति दें',
      pinPayingLabel: '{name} को भुगतान',
      pinLeavingLabel: '{account} से पैसे कटेंगे',
      pinGroupAria: '4-अंकों का यूपीआई पिन',
      pinDemoHint: 'डेमो यूपीआई पिन: {pin}',
      pinAttemptsLeftOne: '1 प्रयास शेष',
      pinAttemptsLeftMany: '{count} प्रयास शेष',
      pinKeypadAria: 'यूपीआई पिन कीपैड',
      pinDeleteDigitAria: 'अंक मिटाएं',
      pinSubmitAria: 'यूपीआई पिन जमा करें',
      btnVerifyPay: 'सत्यापित करें और {amount} भेजें',
      errPinIncomplete: 'कृपया सभी 4 अंकों का यूपीआई पिन दर्ज करें।',
      errPinWrongOne: 'गलत यूपीआई पिन। 1 प्रयास शेष है।',
      errPinWrongMany: 'गलत यूपीआई पिन। {count} प्रयास शेष हैं।',

      /* Processing */
      processingTitle: 'भुगतान प्रक्रिया जारी है',
      processingSubtitle: 'कृपया प्रतीक्षा करें — स्क्रीन बंद न करें',
      processingSending: '{name} ({upi}) को भेजा जा रहा है',

      /* Debit Result */
      debitSuccessTitle: 'भुगतान सफल रहा',
      debitFailedTitle: 'भुगतान विफल रहा',
      debitSuccessCaption: '{name} के लिए खाते से कटा',
      debitFailedLockoutReason: '3 बार गलत यूपीआई पिन डाला गया। सुरक्षा के लिए भुगतान रद्द किया गया।',
      debitFailedBankReason: 'बैंक सर्वर ने लेन-देन अस्वीकार कर दिया (सिमुलेटेड विफलता)।',
      debitFailedNoMoneyNotice: 'आपके खाते से कोई पैसा नहीं कटा है। आप पुनः प्रयास कर सकते हैं।',
      labelStatus: 'स्थिति',
      statusPaidCompleted: 'भुगतान पूर्ण',
      statusDeclined: 'रद्द',
      statusFailed: 'विफल',
      labelPayee: 'प्राप्तकर्ता',
      labelTxnId: 'लेन-देन आईडी',
      labelRefId: 'संदर्भ आईडी',
      labelTimestamp: 'समय',
      labelAccount: 'खाता',
      labelUpdatedBalance: 'नई शेष राशि',
      btnViewHistory: 'इतिहास देखें',
      btnDone: 'पूर्ण',
      btnRetryPayment: 'पुनः प्रयास करें',
      btnBackHome: 'होम पर लौटें',
      btnReplayAnnouncement: 'पिछली घोषणा दोबारा सुनें',
      speakerOnAria: 'आवाज़ चालू है। म्यूट करने के लिए दबाएं।',
      speakerMutedAria: 'आवाज़ म्यूट है। चालू करने के लिए दबाएं।',
      speakerOnLabel: 'आवाज़ चालू',
      speakerMutedLabel: 'म्यूट',

      /* Request Pending */
      requestSentTitle: 'अनुरोध भेजा गया',
      requestSentSub: '{name} की स्वीकृति की प्रतीक्षा है',
      pendingPillLabel: 'लंबित भुगतान अनुरोध',
      requestedFromLabel: '{name} से अनुरोध किया गया',
      labelFrom: 'इनसे',
      labelSentAt: 'भेजने का समय',
      btnSimulatePaid: 'भुगतान प्राप्त सिमुलेट करें',
      btnSimulateDeclined: 'अस्वीकार सिमुलेट करें',
      btnCancelRequest: 'अनुरोध रद्द करें',

      /* Received (Credit Success) */
      receivedTitle: 'पैसे प्राप्त हुए!',
      receivedCaption: '{name} ने आपका अनुरोध स्वीकार किया',
      receivedInstantCaption: '{name} से तुरंत प्राप्ति',
      labelSender: 'भेजने वाला',
      labelCreditedTo: 'जमा खाता',

      /* Transaction Detail */
      txEmptyTitle: 'लेन-देन रसीद',
      txEmptyDesc: 'पूरी रसीद देखने के लिए इतिहास सूची में किसी भी लेन-देन पर टैप करें।',
      txBackActions: 'विकल्पों पर वापस जाएं',
      backHistoryAria: 'इतिहास पर वापस जाएं',
      txDetailTitle: 'लेन-देन विवरण',
      txDetailCreditSub: 'प्राप्त राशि की रसीद',
      txDetailDebitSub: 'भुगतान राशि की रसीद',
      txDetailFrom: '{name} से',
      txDetailTo: '{name} को',
      labelType: 'प्रकार',
      labelRecipient: 'प्राप्तकर्ता',
      labelBalanceAfterRow: 'बाद की शेष राशि',
      btnClose: 'बंद करें',
      btnPayAgain: 'फिर से भुगतान करें',

      /* Scan QR Placeholder */
      scanTitle: 'क्यूआर स्कैन और भुगतान',
      scanSub: 'कैमरा स्कैनर प्रोटोटाइप',
      scanViewportAria: 'सिमुलेटेड क्यूआर स्कैनर फ़्रेम',
      scanPlaceholderNote: 'कैमरा उपयोग नहीं होता · प्रोटोटाइप प्लेसहोल्डर',
      scanDemoHeading: 'सिमुलेटेड क्यूआर स्कैन आज़माएं',
      scanPriyaBtn: 'प्रिया शर्मा का यूपीआई क्यूआर स्कैन करें',
      scanDevBtn: 'देव पटेल का यूपीआई क्यूआर स्कैन करें',
      scanChooseContacts: 'संपर्क सूची से चुनें',

      /* Settings */
      settingsTitle: 'सेटिंग्स',
      settingsSubtitle: 'भाषा, साउंडबॉक्स, सुगम्यता और डेमो नियंत्रण',
      settingsLanguageTitle: 'भाषा / Language',
      settingsLanguageGroupAria: 'ऐप की भाषा',
      langOptionEn: 'English',
      langOptionHi: 'हिन्दी',

      settingsSoundboxHeading: 'साउंडबॉक्स घोषणाएँ',
      settingsSoundTitle: 'वॉइस घोषणाएँ',
      settingsSoundDesc: 'चुनी हुई भाषा में चाइम और लेन-देन की आवाज़ सुनाएं।',
      toggleOn: 'चालू',
      toggleOff: 'बंद',
      settingsVolumeLabel: 'घोषणा वॉल्यूम',
      btnTestSound: 'आवाज़ जांचें',

      settingsSimHeading: 'आने वाले भुगतान सिमुलेट करें',
      settingsSimDesc: 'पिन या पुष्टि स्क्रीन से बाहर होने पर समय-समय पर डेमो प्राप्ति या अनुरोध भेजता है।',
      simOff: 'बंद',
      simOccasional: 'कभी-कभी (30–60 से.)',
      simFrequent: 'बार-बार (15–30 से.)',

      settingsSeniorTitle: 'वरिष्ठ मोड',
      settingsSeniorDesc: 'हर शब्द को बड़ा, उच्च कंट्रास्ट और बटनों को आसानी से टैप करने योग्य बनाता है।',
      settingsAppearanceTitle: 'थीम',
      settingsAppearanceAria: 'रंग मोड',
      modeLight: 'लाइट मोड',
      modeDark: 'डार्क मोड',
      labelAccountHolder: 'खाताधारक',
      labelMockUpiId: 'डेमो यूपीआई आईडी',
      labelLinkedAccount: 'लिंक्ड खाता',
      labelMockPin: 'डेमो यूपीआई पिन',
      settingsDemoHeading: 'डेमो नियंत्रण',
      btnResetDemo: 'डेमो डेटा रीसेट करें',

      /* Toasts */
      toastDemoReset: 'डेमो डेटा प्रारंभिक स्थिति में रीसेट हो गया।',
      toastSeniorOn: 'वरिष्ठ मोड चालू: बड़े अक्षर और उच्च कंट्रास्ट सक्रिय।',
      toastSeniorOff: 'वरिष्ठ मोड बंद: सामान्य आकार बहाल।',
      toastLangSwitched: 'भाषा हिन्दी में बदल दी गई है।',
      toastHindiVoiceMissing: 'Hindi voice not installed on this device.',
      toastRequestCancelled: 'भुगतान अनुरोध रद्द किया गया।',
      toastIncomingSim: 'नया भुगतान अनुरोध आया है। भुगतान से पहले ध्यान से जांचें।',
      toastSoundMuted: 'वॉइस घोषणाएँ म्यूट कर दी गई हैं।',
      toastSoundUnmuted: 'वॉइस घोषणाएँ चालू कर दी गई हैं।',
      toastNoReplay: 'दोबारा चलाने के लिए अभी कोई घोषणा नहीं है।',
      toastModeLight: 'लाइट मोड सक्रिय।',
      toastModeDark: 'डार्क मोड सक्रिय।',

      /* Spoken Announcement Templates (Natural Indian Banking Hindi, approved) */
      announce: {
        debit_success: 'आपने {name} को {amountText} का भुगतान किया। खाता संख्या के अंतिम अंक {last4}।',
        debit_failed: '{name} को {amountText} का भुगतान विफल रहा।',
        insufficient_balance: 'अपर्याप्त शेष राशि। {amountText} का भुगतान नहीं हुआ।',
        pin_lockout: 'भुगतान रद्द किया गया। कई बार गलत पिन डाला गया।',
        credit_success: '{name} से {amountText} प्राप्त हुए। खाता संख्या के अंतिम अंक {last4}।',
        request_sent: '{name} को {amountText} का अनुरोध भेजा गया।',
        request_declined_by_them: '{name} ने {amountText} का अनुरोध अस्वीकार किया।',
        incoming_request: '{name} ने आपसे {amountText} मांगे हैं।',
        incoming_declined_by_you: 'आपने {name} का {amountText} का अनुरोध अस्वीकार किया।',
        test_sound: 'पेफ्लो साउंडबॉक्स तैयार है। {name} से {amountText} प्राप्त हुए। खाता संख्या के अंतिम अंक {last4}।'
      }
    }
  };

  function getValue(obj, path) {
    return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
  }

  function formatTemplate(template, params = {}) {
    return String(template).replace(/\{(\w+)\}/g, (_, key) =>
      params[key] !== undefined && params[key] !== null ? String(params[key]) : ''
    );
  }

  function t(lang, key, params = {}) {
    const safeLang = lang === 'hi' ? 'hi' : 'en';
    const raw = getValue(DICTIONARY[safeLang], key) ?? getValue(DICTIONARY.en, key) ?? key;
    return formatTemplate(raw, params);
  }

  function getSpeechLang(lang) {
    return lang === 'hi' ? 'hi-IN' : 'en-IN';
  }

  function getContactById(id) {
    return CONTACTS.find((c) => c.id === id) || null;
  }

  function getContactName(contactOrId, lang = 'en', fallbackName = '') {
    const contact = typeof contactOrId === 'string' ? getContactById(contactOrId) : contactOrId;
    if (contact) {
      return lang === 'hi' ? contact.name_hi : contact.name_en;
    }
    return fallbackName || '';
  }

  function getContactFirstName(contactOrId, lang = 'en') {
    const full = getContactName(contactOrId, lang);
    return full.split(/\s+/)[0] || full;
  }

  return {
    CONTACTS,
    DICTIONARY,
    t,
    formatTemplate,
    getSpeechLang,
    getContactById,
    getContactName,
    getContactFirstName
  };
});

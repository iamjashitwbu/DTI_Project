/* ==========================================================================
   PayFlow — Static UPI Payment UI Prototype (Vanilla JS)
   Single state object persisted in localStorage + Hash-based routing.
   Integrates:
     - Bilingual English / Hindi i18n (window.PayFlowI18n)
     - Indian-numbering amount-to-words (window.PayFlowAmountWords)
     - Global Soundbox Announcer (window.PayFlowAnnouncer)
     - Random Incoming Payments demo mode (Off / Occasional / Frequent)
     - Red Debit & Incoming Collect Warning, Green Credit, Dark & Senior Mode
   ========================================================================== */

(() => {
  'use strict';

  const I18N = window.PayFlowI18n;
  const WORDS = window.PayFlowAmountWords;
  const ANNOUNCER_MOD = window.PayFlowAnnouncer;

  const STORAGE_KEY = 'payflow_state_v1';
  const MOCK_PIN = '1234';
  const MAX_PIN_ATTEMPTS = 3;
  const PROCESSING_DURATION_MS = 1500;
  const MAX_REQUEST_LIMIT = 100000;
  const MAX_INCOMING_STACK = 5;
  const RANDOM_AMOUNTS = [50, 120, 500, 1250.50, 3000, 12345];

  const CONTACTS = I18N.CONTACTS;

  const SAMPLE_INCOMING_REQUESTS = [
    { contactId: 'c4', amount: 1850, noteKey: 'noteIncoming1' },
    { contactId: 'c8', amount: 2400, noteKey: 'noteIncoming2' },
    { contactId: 'c7', amount: 950, noteKey: 'noteIncoming3' }
  ];

  /* -------------------- SVG Icon Helpers -------------------- */
  const ICONS = {
    arrowDebit: (size = 14) => `
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M7 17L17 7"/>
        <path d="M8 7h9v9"/>
      </svg>`,
    arrowCredit: (size = 14) => `
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M17 7L7 17"/>
        <path d="M16 17H7V8"/>
      </svg>`,
    warningTriangle: (size = 24) => `
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
        <line x1="12" y1="9" x2="12" y2="13"/>
        <line x1="12" y1="17" x2="12.01" y2="17"/>
      </svg>`,
    speakerOn: (size = 18) => `
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
      </svg>`,
    speakerMuted: (size = 18) => `
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
        <line x1="23" y1="9" x2="17" y2="15"/>
        <line x1="17" y1="9" x2="23" y2="15"/>
      </svg>`,
    replay: (size = 18) => `
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="1 4 1 10 7 10"/>
        <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
      </svg>`,
    back: () => `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M15 18l-6-6 6-6"/>
      </svg>`,
    search: () => `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7"/>
        <path d="M21 21l-4.35-4.35"/>
      </svg>`,
    eyeOpen: () => `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>`,
    eyeOff: () => `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a18.8 18.8 0 0 1 5.06-5.94"/>
        <path d="M9.9 4.24A10.94 10.94 0 0 1 12 5c6.5 0 10 7 10 7a18.86 18.86 0 0 1-2.16 3.19"/>
        <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/>
        <path d="M1 1l22 22"/>
      </svg>`,
    qr: () => `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/>
        <path d="M14 14h3v3h-3zM20 14v3h-3M14 20h6"/>
      </svg>`,
    sun: () => `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4"/>
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
      </svg>`,
    moon: () => `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
      </svg>`,
    backspace: () => `
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"/>
        <path d="M18 9l-6 6M12 9l6 6"/>
      </svg>`,
    checkAnimated: () => `
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path class="check-path" d="M9.5 18.5L15.5 24.5L27 12.5" stroke="white" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
    failCross: () => `
      <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M12 12L24 24M24 12L12 24" stroke="white" stroke-width="3.6" stroke-linecap="round"/>
      </svg>`,
    alert: () => `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 8v4M12 16h.01"/>
      </svg>`,
    chevronRight: () => `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M9 18l6-6-6-6"/>
      </svg>`,
    reset: () => `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/>
        <path d="M3 3v5h5"/>
      </svg>`,
    checkSmall: () => `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5 13l4 4L19 7"/>
      </svg>`,
    closeSmall: () => `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M18 6L6 18M6 6l12 12"/>
      </svg>`
  };

  /* -------------------- Translation Helpers -------------------- */
  function t(key, params = {}) {
    return I18N.t(state.lang, key, params);
  }

  function contactName(contactOrId, fallback = '') {
    return I18N.getContactName(contactOrId, state.lang, fallback);
  }

  function contactFirstName(contactOrId) {
    return I18N.getContactFirstName(contactOrId, state.lang);
  }

  function resolveNote(record) {
    if (!record) return '';
    if (record.noteKey) return t(record.noteKey);
    return record.note || '';
  }

  function getAccountLabel() {
    return `${t('accountBankName')} ${state.account.accountMask}`;
  }

  function getLast4Digits() {
    return String(state.account.accountMask || '4821').replace(/\D/g, '').slice(-4) || '4821';
  }

  /* -------------------- Initial Seed & Single Persisted State -------------------- */
  function createIncomingRequestRecord(contact, amount, noteKey, noteText = '') {
    return {
      requestId: generateTxnId('request'),
      contactId: contact.id,
      contactUpi: contact.upiId,
      amount: roundMoney(amount),
      noteKey: noteKey || null,
      note: noteText,
      timestamp: new Date().toISOString()
    };
  }

  function createDefaultState() {
    const now = Date.now();
    const hours = (h) => new Date(now - h * 3600 * 1000).toISOString();
    const prefersDark = typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;

    return {
      lang: 'en', // 'en' | 'hi'
      soundEnabled: true,
      soundVolume: 0.9,
      incomingSimLevel: 'off', // 'off' | 'occasional' | 'frequent'
      balance: 24850,
      balanceVisible: true,
      account: {
        upiId: 'arjun.mehta@payflow',
        accountMask: '•• 4821'
      },
      themeMode: prefersDark ? 'dark' : 'light',
      seniorMode: false,
      historyFilter: 'all', // 'all' | 'debit' | 'credit'
      selectedTxId: null,
      activeIncomingRequestId: 'PF261128R904112',
      incomingRequestCounter: 0,
      incomingRequests: [
        {
          requestId: 'PF261128R904112',
          contactId: 'c4',
          contactUpi: 'vikram.m@pficici',
          amount: 1850,
          noteKey: 'noteIncoming1',
          note: '',
          timestamp: hours(0.25)
        }
      ],
      transactions: [
        {
          id: 'tx_seed_1',
          txnId: 'PF261128D841920',
          type: 'debit',
          amount: 450,
          contactId: 'c1',
          contactUpi: 'priya.sharma@okpayflow',
          noteKey: 'noteSeed1',
          note: '',
          timestamp: hours(2),
          balanceAfter: 24850
        },
        {
          id: 'tx_seed_2',
          txnId: 'PF261128C290415',
          type: 'credit',
          amount: 1500,
          contactId: 'c2',
          contactUpi: 'rohan.d@pfaxis',
          noteKey: 'noteSeed2',
          note: '',
          timestamp: hours(6),
          balanceAfter: 25300
        },
        {
          id: 'tx_seed_3',
          txnId: 'PF261127D551208',
          type: 'debit',
          amount: 1250,
          contactId: 'c3',
          contactUpi: 'ananya.iyer@pfhdfc',
          noteKey: 'noteSeed3',
          note: '',
          timestamp: hours(26),
          balanceAfter: 23800
        },
        {
          id: 'tx_seed_4',
          txnId: 'PF261126C773194',
          type: 'credit',
          amount: 3200,
          contactId: 'c4',
          contactUpi: 'vikram.m@pficici',
          noteKey: 'noteSeed4',
          note: '',
          timestamp: hours(51),
          balanceAfter: 25050
        },
        {
          id: 'tx_seed_5',
          txnId: 'PF261125D194063',
          type: 'debit',
          amount: 680,
          contactId: 'c5',
          contactUpi: 'meera.nair@pfsbi',
          noteKey: 'noteSeed5',
          note: '',
          timestamp: hours(76),
          balanceAfter: 21850
        },
        {
          id: 'tx_seed_6',
          txnId: 'PF261123C408211',
          type: 'credit',
          amount: 850,
          contactId: 'c6',
          contactUpi: 'kabir.verma@okpayflow',
          noteKey: 'noteSeed6',
          note: '',
          timestamp: hours(122),
          balanceAfter: 22530
        }
      ],
      flow: {
        mode: null, // 'debit' | 'credit'
        contactId: null,
        amountStr: '',
        note: '',
        pinAttempts: 0,
        fromIncomingRequestId: null,
        simulateBankFailure: false,
        lastResult: null,
        pendingRequest: null
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const fallback = createDefaultState();

      // Migrate legacy single incomingRequest -> incomingRequests array cleanly
      let incomingRequests = fallback.incomingRequests;
      if (Array.isArray(parsed.incomingRequests)) {
        incomingRequests = parsed.incomingRequests;
      } else if ('incomingRequest' in parsed) {
        incomingRequests = parsed.incomingRequest ? [parsed.incomingRequest] : [];
      }

      const simLevel = ['off', 'occasional', 'frequent'].includes(parsed.incomingSimLevel)
        ? parsed.incomingSimLevel
        : 'off';

      return {
        ...fallback,
        ...parsed,
        lang: parsed.lang === 'hi' ? 'hi' : 'en',
        soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
        soundVolume: typeof parsed.soundVolume === 'number'
          ? Math.max(0, Math.min(1, parsed.soundVolume))
          : 0.9,
        incomingSimLevel: simLevel,
        seniorMode: Boolean(parsed.seniorMode),
        incomingRequests,
        account: { ...fallback.account, ...(parsed.account || {}) },
        flow: { ...fallback.flow, ...(parsed.flow || {}) },
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : fallback.transactions
      };
    } catch {
      return createDefaultState();
    }
  }

  // Single state object persisted in localStorage
  let state = loadState();
  let currentPinInput = '';
  let currentPinError = '';
  let currentSearchQuery = '';
  let processingTimerId = null;
  let toastTimerId = null;
  let soundboxBannerTimerId = null;
  let randomIncomingTimerId = null;
  let deferredRandomTick = false;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  /* -------------------- Formatting & Utilities -------------------- */
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function roundMoney(num) {
    return Math.round(num * 100) / 100;
  }

  function formatRupees(amount) {
    const val = roundMoney(Math.abs(Number(amount) || 0));
    const hasDecimals = Math.abs(val - Math.round(val)) > 0.001;
    const formatted = val.toLocaleString('en-IN', {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: 2
    });
    return `₹${formatted}`;
  }

  function formatSignedRupees(amount, type) {
    const sign = type === 'credit' ? '+' : '-';
    return `${sign}${formatRupees(amount)}`;
  }

  function formatFullTimestamp(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return t('justNow');
    const locale = state.lang === 'hi' ? 'hi-IN' : 'en-IN';
    return d.toLocaleString(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  }

  function formatShortTimestamp(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const now = new Date();
    const locale = state.lang === 'hi' ? 'hi-IN' : 'en-IN';
    const isToday = d.toDateString() === now.toDateString();
    const timePart = d.toLocaleTimeString(locale, {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
    if (isToday) return `${t('todayLabel')}, ${timePart}`;
    const datePart = d.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
    return `${datePart}, ${timePart}`;
  }

  function generateTxnId(type = 'debit') {
    const now = new Date();
    const y = String(now.getFullYear()).slice(-2);
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const tag = type === 'credit' ? 'C' : type === 'request' ? 'R' : 'D';
    const rand = String(Math.floor(100000 + Math.random() * 900000));
    return `PF${y}${m}${d}${tag}${rand}`;
  }

  function getContactById(id) {
    return I18N.getContactById(id);
  }

  function getTxById(id) {
    return state.transactions.find((tx) => tx.id === id) || null;
  }

  function getIncomingRequestById(requestId) {
    if (requestId) {
      const exact = state.incomingRequests.find((r) => r.requestId === requestId);
      if (exact) return exact;
    }
    return state.incomingRequests[0] || null;
  }

  function getContactColor(contactId, fallbackName) {
    const found = getContactById(contactId);
    if (found) return found.color;
    let hash = 0;
    for (let i = 0; i < (fallbackName || '').length; i += 1) {
      hash = fallbackName.charCodeAt(i) + ((hash << 5) - hash);
    }
    return CONTACTS[Math.abs(hash) % CONTACTS.length].color;
  }

  function getContactInitials(contactId, fallbackName) {
    const found = getContactById(contactId);
    if (found) return found.initials;
    const parts = String(fallbackName || 'PF').trim().split(/\s+/);
    return parts.slice(0, 2).map((p) => p[0] || '').join('').toUpperCase() || 'PF';
  }

  function updateSrLiveRegion(message, options = {}) {
    const el = document.getElementById('sr-announcer');
    if (!el) return;
    if (options.suppressPoliteInterrupt) {
      // Keep text synced while avoiding screen-reader double-speak over active speechSynthesis
      el.setAttribute('aria-live', 'off');
      el.textContent = message;
      return;
    }
    el.setAttribute('aria-live', 'polite');
    el.textContent = '';
    requestAnimationFrame(() => {
      el.textContent = message;
    });
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    clearTimeout(toastTimerId);
    toast.textContent = message;
    toast.hidden = false;
    updateSrLiveRegion(message);
    toastTimerId = setTimeout(() => {
      toast.hidden = true;
    }, 3400);
  }

  /* -------------------- Global Visible Soundbox Banner -------------------- */
  function hideSoundboxBanner() {
    clearTimeout(soundboxBannerTimerId);
    const wrap = document.getElementById('soundbox-banner-wrap');
    if (wrap) wrap.hidden = true;
  }

  function showSoundboxBanner({ eventType, chimeType, text, params = {} }) {
    const wrap = document.getElementById('soundbox-banner-wrap');
    const banner = document.getElementById('soundbox-banner');
    if (!wrap || !banner) return;

    clearTimeout(soundboxBannerTimerId);

    const toneClass = chimeType === 'credit'
      ? 'is-credit'
      : chimeType === 'request'
        ? 'is-request'
        : 'is-debit';

    const iconHtml = state.soundEnabled ? ICONS.speakerOn(18) : ICONS.speakerMuted(18);
    let viewActionHtml = '';
    if (params.txId) {
      viewActionHtml = `
        <button type="button" class="soundbox-view-btn" data-action="open-tx" data-tx-id="${escapeHtml(params.txId)}">
          ${escapeHtml(t('soundboxViewBtn'))}
        </button>`;
    } else if (params.requestId && eventType === 'incoming_request') {
      viewActionHtml = `
        <button type="button" class="soundbox-view-btn" data-action="open-incoming-request" data-request-id="${escapeHtml(params.requestId)}">
          ${escapeHtml(t('soundboxViewBtn'))}
        </button>`;
    }

    banner.className = `soundbox-banner ${toneClass}`;
    banner.setAttribute('aria-label', t('soundboxLabel'));
    banner.innerHTML = `
      <div class="soundbox-banner-main">
        <span class="soundbox-banner-icon" aria-hidden="true">${iconHtml}</span>
        <span class="soundbox-banner-text" id="soundbox-banner-text">${escapeHtml(text)}</span>
      </div>
      <div class="soundbox-banner-actions">
        ${viewActionHtml}
        <button type="button" class="soundbox-dismiss-btn" data-action="dismiss-soundbox-banner" aria-label="${escapeHtml(t('soundboxDismissAria'))}">
          ${ICONS.closeSmall()}
        </button>
      </div>`;

    wrap.hidden = false;
    soundboxBannerTimerId = setTimeout(() => {
      wrap.hidden = true;
    }, 8500);
  }

  /* -------------------- Global Announcer Setup -------------------- */
  function isPinOrProcessingRoute() {
    const name = parseHash().name;
    return name === 'pay-pin' || name === 'pay-processing';
  }

  function isSensitiveFlowRoute() {
    const name = parseHash().name;
    return name === 'pay-confirm' || name === 'pay-pin' || name === 'pay-processing';
  }

  function formatAnnouncementText(eventType, params = {}, lang = state.lang) {
    const safeLang = lang === 'hi' ? 'hi' : 'en';
    const name = params.contactId
      ? I18N.getContactName(params.contactId, safeLang, params.fallbackName || '')
      : (params.fallbackName || '');
    const amountText = params.amount !== undefined
      ? WORDS.amountToSpokenCurrency(params.amount, safeLang)
      : '';
    const last4 = WORDS.digitsToWords(params.last4 || getLast4Digits(), safeLang);

    return I18N.t(safeLang, `announce.${eventType}`, {
      name,
      amountText,
      last4
    });
  }

  const announcer = ANNOUNCER_MOD.createAnnouncer({
    getLang: () => state.lang,
    getSoundEnabled: () => state.soundEnabled,
    getVolume: () => state.soundVolume,
    isDeferred: isPinOrProcessingRoute,
    formatEventText: formatAnnouncementText,
    onDisplay: (item) => showSoundboxBanner(item),
    onToast: (msg) => showToast(msg),
    onLiveRegion: (text, opts) => updateSrLiveRegion(text, opts),
    getMissingHindiToast: () => t('toastHindiVoiceMissing')
  });

  // Prime Web Audio + speechSynthesis on the very first user gesture anywhere (iOS Safari safe)
  ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((evt) => {
    document.addEventListener(evt, () => announcer.primeFromGesture(), { capture: true, passive: true });
  });

  /* -------------------- Random Incoming Payments Demo Simulator -------------------- */
  function clearRandomIncomingTimer() {
    if (randomIncomingTimerId !== null) {
      clearTimeout(randomIncomingTimerId);
      randomIncomingTimerId = null;
    }
  }

  function getNextSimDelayMs() {
    if (state.incomingSimLevel === 'frequent') {
      return 15000 + Math.floor(Math.random() * 15000); // 15s to 30s
    }
    if (state.incomingSimLevel === 'occasional') {
      return 30000 + Math.floor(Math.random() * 30000); // 30s to 60s
    }
    return null;
  }

  function scheduleRandomIncoming() {
    clearRandomIncomingTimer();
    if (state.incomingSimLevel === 'off') return;
    if (typeof document !== 'undefined' && document.hidden) return;

    const delay = getNextSimDelayMs();
    if (!delay) return;

    randomIncomingTimerId = setTimeout(() => {
      randomIncomingTimerId = null;
      if (state.incomingSimLevel === 'off' || document.hidden) return;

      if (isSensitiveFlowRoute()) {
        // Spec: Do not fire while in Confirm, PIN, or Processing. Defer & reschedule instead.
        deferredRandomTick = true;
        scheduleRandomIncoming();
        return;
      }

      executeRandomIncomingEvent();
      scheduleRandomIncoming();
    }, delay);
  }

  function executeRandomIncomingEvent(forcedKind = null, forcedAmount = null, forcedContactId = null) {
    if (isSensitiveFlowRoute()) {
      deferredRandomTick = true;
      return { deferred: true };
    }

    const contact = forcedContactId
      ? (getContactById(forcedContactId) || CONTACTS[0])
      : CONTACTS[Math.floor(Math.random() * CONTACTS.length)];
    const amount = forcedAmount !== null
      ? roundMoney(forcedAmount)
      : RANDOM_AMOUNTS[Math.floor(Math.random() * RANDOM_AMOUNTS.length)];
    const kind = forcedKind || (Math.random() < 0.5 ? 'credit' : 'request');

    if (kind === 'credit') {
      const txRecord = applyCreditTransaction({
        contactId: contact.id,
        contactUpi: contact.upiId,
        amount,
        noteKey: 'noteRandomCredit',
        note: '',
        navigateToReceived: false
      });
      return { deferred: false, kind: 'credit', txRecord };
    }

    const req = addIncomingRequest({
      contact,
      amount,
      noteKey: 'noteRandomRequest',
      navigateToScreen: false
    });
    return { deferred: false, kind: 'request', request: req };
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearRandomIncomingTimer();
    } else if (state.incomingSimLevel !== 'off') {
      scheduleRandomIncoming();
    }
  });

  window.addEventListener('pagehide', () => {
    clearRandomIncomingTimer();
    clearProcessingTimer();
  });

  /* -------------------- State / Transaction Layer Actions -------------------- */
  function applyCreditTransaction({ contactId, contactUpi, amount, noteKey = null, note = '', navigateToReceived = false }) {
    const newBalance = roundMoney(state.balance + amount);
    const txnId = generateTxnId('credit');
    const timestamp = new Date().toISOString();

    const txRecord = {
      id: `tx_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      txnId,
      type: 'credit',
      amount,
      contactId,
      contactUpi,
      noteKey,
      note,
      timestamp,
      balanceAfter: newBalance
    };

    state.balance = newBalance;
    state.transactions.unshift(txRecord);
    state.selectedTxId = txRecord.id;
    state.flow.lastResult = {
      status: 'success',
      type: 'credit',
      amount,
      contactId,
      contactUpi,
      noteKey,
      note,
      txnId,
      timestamp,
      balanceAfter: newBalance,
      instantCredit: !navigateToReceived
    };
    saveState();

    if (navigateToReceived) {
      navigate('#/received');
    } else {
      renderOverviewPane(parseHash());
    }

    announcer.dispatch('credit_success', {
      contactId,
      amount,
      last4: getLast4Digits(),
      txId: txRecord.id
    });

    return txRecord;
  }

  function addIncomingRequest({ contact, amount, noteKey = 'noteRandomRequest', navigateToScreen = false }) {
    const req = createIncomingRequestRecord(contact, amount, noteKey, '');
    state.incomingRequests.unshift(req);
    if (state.incomingRequests.length > MAX_INCOMING_STACK) {
      state.incomingRequests = state.incomingRequests.slice(0, MAX_INCOMING_STACK);
    }
    state.activeIncomingRequestId = req.requestId;
    saveState();

    if (navigateToScreen) {
      navigate('#/incoming-request');
    } else {
      renderOverviewPane(parseHash());
      if (parseHash().name === 'home') {
        renderApp();
      }
    }

    announcer.dispatch('incoming_request', {
      contactId: contact.id,
      amount: req.amount,
      requestId: req.requestId
    });

    return req;
  }

  function declineIncomingRequest(requestId) {
    const req = getIncomingRequestById(requestId);
    if (!req) {
      navigate('#/home');
      return;
    }

    state.incomingRequests = state.incomingRequests.filter((r) => r.requestId !== req.requestId);
    if (state.activeIncomingRequestId === req.requestId) {
      state.activeIncomingRequestId = state.incomingRequests[0]?.requestId || null;
    }
    if (state.flow.fromIncomingRequestId === req.requestId) {
      state.flow.fromIncomingRequestId = null;
    }
    saveState();

    if (parseHash().name === 'incoming-request') {
      navigate('#/home');
    } else {
      renderApp();
    }

    announcer.dispatch('incoming_declined_by_you', {
      contactId: req.contactId,
      amount: req.amount
    });
  }

  /* -------------------- Root Preferences & Chrome Localization -------------------- */
  function applyRootPreferences() {
    const root = document.documentElement;
    const isDark = state.themeMode === 'dark';
    const isSenior = Boolean(state.seniorMode);
    const isHi = state.lang === 'hi';

    root.lang = isHi ? 'hi' : 'en';
    root.classList.toggle('dark-mode', isDark);
    root.classList.toggle('senior-mode', isSenior);

    document.title = t('pageTitle');

    const setText = (id, key) => {
      const el = document.getElementById(id);
      if (el) el.textContent = t(key);
    };
    setText('skip-link', 'skipToMain');
    setText('prototype-banner-text', 'prototypeBanner');
    setText('brand-name', 'brandName');
    setText('brand-tag', 'brandTag');
    setText('lang-toggle-text', 'langSwitchShort');
    setText('senior-toggle-label', 'seniorShort');
    setText('bottom-nav-home-label', 'navHome');
    setText('bottom-nav-history-label', 'navHistory');

    const brandLink = document.getElementById('brand-link');
    if (brandLink) brandLink.setAttribute('aria-label', t('brandHomeAria'));

    const overviewPane = document.getElementById('overview-pane');
    if (overviewPane) overviewPane.setAttribute('aria-label', t('navOverviewAria'));

    const flowPane = document.getElementById('flow-pane');
    if (flowPane) flowPane.setAttribute('aria-label', t('navFlowAria'));

    const bottomNav = document.getElementById('bottom-nav');
    if (bottomNav) bottomNav.setAttribute('aria-label', t('navPrimaryAria'));

    const langBtn = document.getElementById('btn-lang-toggle');
    if (langBtn) {
      langBtn.setAttribute('aria-label', t('langSwitchAria'));
      langBtn.setAttribute('title', t('langSwitchTitle'));
    }

    const seniorBtn = document.getElementById('btn-senior-toggle');
    if (seniorBtn) {
      seniorBtn.setAttribute('aria-pressed', String(isSenior));
      seniorBtn.setAttribute('aria-label', isSenior ? t('seniorDisableAria') : t('seniorEnableAria'));
      seniorBtn.setAttribute('title', t('seniorTitle'));
    }

    const toggleBtn = document.getElementById('btn-theme-toggle');
    const toggleIcon = document.getElementById('theme-toggle-icon');
    if (toggleBtn && toggleIcon) {
      toggleIcon.innerHTML = isDark ? ICONS.sun() : ICONS.moon();
      toggleBtn.setAttribute('aria-label', isDark ? t('themeToLightAria') : t('themeToDarkAria'));
      toggleBtn.setAttribute('title', t('themeToggleTitle'));
    }

    const settingsBtn = document.getElementById('nav-settings-btn');
    if (settingsBtn) {
      settingsBtn.setAttribute('aria-label', t('navSettingsAria'));
      settingsBtn.setAttribute('title', t('navSettingsTitle'));
    }
  }

  function applyFlowTheme(themeName, routeName) {
    const root = document.documentElement;
    root.classList.remove('theme-neutral', 'theme-debit', 'theme-credit');
    root.classList.add(themeName);

    const pillEl = document.getElementById('header-flow-pill');
    if (!pillEl) return;

    if (routeName === 'incoming-request') {
      pillEl.innerHTML = `
        <span class="dir-badge is-debit">
          ${ICONS.arrowDebit(13)}
          <span>${escapeHtml(t('pillIncomingWarning'))}</span>
        </span>`;
    } else if (themeName === 'theme-debit') {
      pillEl.innerHTML = `
        <span class="dir-badge is-debit">
          ${ICONS.arrowDebit(13)}
          <span>${escapeHtml(t('pillDebitFlow'))}</span>
        </span>`;
    } else if (themeName === 'theme-credit') {
      pillEl.innerHTML = `
        <span class="dir-badge is-credit">
          ${ICONS.arrowCredit(13)}
          <span>${escapeHtml(t('pillCreditFlow'))}</span>
        </span>`;
    } else {
      pillEl.innerHTML = '';
    }
  }

  /* -------------------- Hash Routing -------------------- */
  function parseHash() {
    const raw = (window.location.hash || '#/home').replace(/^#\/?/, '');
    const segments = raw.split('/').filter(Boolean);
    if (segments.length === 0) return { name: 'home', param: null };

    const path = segments.join('/');
    if (path === 'home') return { name: 'home', param: null };
    if (path === 'history') return { name: 'history', param: null };
    if (path === 'pay/contact') return { name: 'pay-contact', param: null };
    if (path === 'pay/amount') return { name: 'pay-amount', param: null };
    if (path === 'pay/confirm') return { name: 'pay-confirm', param: null };
    if (path === 'pay/pin') return { name: 'pay-pin', param: null };
    if (path === 'pay/processing') return { name: 'pay-processing', param: null };
    if (path === 'pay/result') return { name: 'pay-result', param: null };
    if (path === 'request/contact') return { name: 'request-contact', param: null };
    if (path === 'request/amount') return { name: 'request-amount', param: null };
    if (path === 'request/pending') return { name: 'request-pending', param: null };
    if (path === 'incoming-request') return { name: 'incoming-request', param: null };
    if (path === 'received') return { name: 'received', param: null };
    if (path === 'scan') return { name: 'scan', param: null };
    if (path === 'settings') return { name: 'settings', param: null };
    if (segments[0] === 'tx' && segments[1]) return { name: 'tx-detail', param: decodeURIComponent(segments[1]) };

    return { name: 'home', param: null };
  }

  function navigate(hashPath) {
    const normalized = hashPath.startsWith('#') ? hashPath : `#${hashPath}`;
    if (window.location.hash === normalized) {
      renderApp();
    } else {
      window.location.hash = normalized;
    }
  }

  function clearProcessingTimer() {
    if (processingTimerId !== null) {
      clearTimeout(processingTimerId);
      processingTimerId = null;
    }
  }

  /* -------------------- Shared Component Templates -------------------- */
  function renderDirectionBadge(type, onHero = false, customLabel = null) {
    const isCredit = type === 'credit';
    const label = customLabel || (isCredit ? t('badgeReceived') : t('badgePaid'));
    const arrow = isCredit ? ICONS.arrowCredit(13) : ICONS.arrowDebit(13);
    if (onHero) {
      return `<span class="dir-badge-on-hero">${arrow}<span>${escapeHtml(label)}</span></span>`;
    }
    return `<span class="dir-badge ${isCredit ? 'is-credit' : 'is-debit'}">${arrow}<span>${escapeHtml(label)}</span></span>`;
  }

  function renderResultAudioBar() {
    const isMuted = !state.soundEnabled;
    return `
      <div class="result-audio-bar">
        <button type="button" class="btn btn-secondary" data-action="replay-announcement" id="btn-replay-announcement">
          ${ICONS.replay(17)}
          <span>${escapeHtml(t('btnReplayAnnouncement'))}</span>
        </button>
        <button
          type="button"
          class="speaker-mute-btn"
          data-action="toggle-sound"
          aria-pressed="${isMuted}"
          aria-label="${escapeHtml(isMuted ? t('speakerMutedAria') : t('speakerOnAria'))}"
          title="${escapeHtml(isMuted ? t('speakerMutedLabel') : t('speakerOnLabel'))}"
        >
          ${isMuted ? ICONS.speakerMuted(18) : ICONS.speakerOn(18)}
          <span>${escapeHtml(isMuted ? t('speakerMutedLabel') : t('speakerOnLabel'))}</span>
        </button>
      </div>`;
  }

  function renderIncomingRequestsStack() {
    if (!state.incomingRequests || state.incomingRequests.length === 0) return '';

    return `
      <section class="incoming-requests-stack" aria-label="${escapeHtml(t('incomingRequestsAria'))}">
        ${state.incomingRequests.map((req) => {
          const name = contactName(req.contactId);
          const signedAmt = formatSignedRupees(req.amount, 'debit');
          return `
            <article class="incoming-alert-card" aria-label="${escapeHtml(t('incomingCardAria', { name, amount: signedAmt }))}">
              <div class="incoming-alert-top">
                <div class="incoming-alert-left">
                  <span class="incoming-alert-icon" aria-hidden="true">${ICONS.warningTriangle(20)}</span>
                  <div class="incoming-alert-copy">
                    <span class="incoming-alert-eyebrow">${ICONS.arrowDebit(13)} <span>${escapeHtml(t('incomingCardEyebrow'))}</span></span>
                    <span class="incoming-alert-title">
                      ${escapeHtml(t('incomingCardSubtitle', { name, amount: signedAmt }))}
                    </span>
                  </div>
                </div>
              </div>
              <div class="incoming-alert-actions">
                <button
                  type="button"
                  class="incoming-action-btn incoming-action-pay"
                  data-action="open-incoming-request"
                  data-request-id="${escapeHtml(req.requestId)}"
                >
                  ${ICONS.arrowDebit(14)}
                  <span>${escapeHtml(t('incomingCardPayBtn'))} <span class="tabular" style="white-space:nowrap;">${signedAmt}</span></span>
                </button>
                <button
                  type="button"
                  class="incoming-action-btn incoming-action-decline"
                  data-action="decline-incoming-request"
                  data-request-id="${escapeHtml(req.requestId)}"
                >
                  ${ICONS.closeSmall()}
                  <span>${escapeHtml(t('incomingCardDeclineBtn'))}</span>
                </button>
              </div>
            </article>`;
        }).join('')}
      </section>`;
  }

  function renderTransactionRow(tx, isSelected) {
    const isCredit = tx.type === 'credit';
    const name = contactName(tx.contactId, tx.contactName || '');
    const color = getContactColor(tx.contactId, name);
    const initials = getContactInitials(tx.contactId, name);
    const signedAmount = formatSignedRupees(tx.amount, tx.type);
    const noteText = resolveNote(tx);
    const shortTime = formatShortTimestamp(tx.timestamp);
    const subText = noteText ? `${escapeHtml(noteText)} · ${escapeHtml(shortTime)}` : escapeHtml(shortTime);
    const ariaLabel = t(isCredit ? 'txRowAriaReceived' : 'txRowAriaPaid', {
      amount: formatRupees(tx.amount),
      name,
      time: shortTime
    });

    return `
      <li>
        <button
          type="button"
          class="tx-row-btn ${isSelected ? 'is-selected' : ''}"
          data-action="open-tx"
          data-tx-id="${escapeHtml(tx.id)}"
          aria-label="${escapeHtml(ariaLabel)}"
        >
          <span class="tx-left">
            <span class="avatar avatar-sm" style="background-color: ${color}" aria-hidden="true">
              ${escapeHtml(initials)}
              <span class="avatar-dir-badge ${isCredit ? 'is-credit' : 'is-debit'}">
                ${isCredit ? ICONS.arrowCredit(11) : ICONS.arrowDebit(11)}
              </span>
            </span>
            <span class="tx-meta">
              <span class="tx-name-line">
                <span class="tx-name">${escapeHtml(name)}</span>
                ${renderDirectionBadge(tx.type)}
              </span>
              <span class="tx-sub">${subText}</span>
            </span>
          </span>
          <span class="tx-right">
            <span class="tx-amount tabular ${isCredit ? 'is-credit' : 'is-debit'}">${signedAmount}</span>
          </span>
        </button>
      </li>`;
  }

  /* -------------------- Left Pane / Overview Renderer -------------------- */
  function renderOverviewPane(route) {
    const container = document.getElementById('overview-pane');
    if (!container) return;

    const isMobileHistory = route.name === 'history';
    const balanceDisplay = state.balanceVisible ? formatRupees(state.balance) : '₹ ••••••';

    const filteredTx = state.transactions.filter((tx) => {
      if (state.historyFilter === 'debit') return tx.type === 'debit';
      if (state.historyFilter === 'credit') return tx.type === 'credit';
      return true;
    });

    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    const showFilters = isDesktop || isMobileHistory;
    const displayedTx = showFilters ? filteredTx : state.transactions.slice(0, 5);
    const activeTxId = route.name === 'tx-detail' ? route.param : state.selectedTxId;

    const counts = {
      all: state.transactions.length,
      debit: state.transactions.filter((tx) => tx.type === 'debit').length,
      credit: state.transactions.filter((tx) => tx.type === 'credit').length
    };

    const countText = filteredTx.length === 1
      ? t('itemCountSingular', { count: 1 })
      : t('itemCountPlural', { count: filteredTx.length });

    container.innerHTML = `
      <!-- Balance Card -->
      <section class="balance-card home-only-mobile" aria-label="${escapeHtml(t('balanceAria'))}">
        <div class="balance-top">
          <div class="balance-label-wrap">
            <span class="balance-greeting">${escapeHtml(t('welcomeBack', { name: t('accountFirstName') }))}</span>
            <span class="balance-label">${escapeHtml(t('availableBalance'))}</span>
          </div>
          <button
            type="button"
            class="balance-toggle-btn"
            data-action="toggle-balance"
            aria-pressed="${!state.balanceVisible}"
            aria-label="${escapeHtml(state.balanceVisible ? t('hideBalanceAria') : t('showBalanceAria'))}"
          >
            ${state.balanceVisible ? ICONS.eyeOff() : ICONS.eyeOpen()}
            <span>${escapeHtml(state.balanceVisible ? t('hide') : t('show'))}</span>
          </button>
        </div>

        <div class="balance-amount tabular" id="balance-display" aria-live="polite">
          ${balanceDisplay}
        </div>

        <div class="balance-footer">
          <span>${escapeHtml(getAccountLabel())}</span>
          <span class="balance-upi-pill">${escapeHtml(state.account.upiId)}</span>
        </div>
      </section>

      <!-- Quick Actions -->
      <section class="quick-actions home-only-mobile" aria-label="${escapeHtml(t('quickActionsAria'))}">
        <button type="button" class="quick-action-btn" data-action="start-pay">
          <span class="qa-icon qa-icon-debit" aria-hidden="true">${ICONS.arrowDebit(20)}</span>
          <span>${escapeHtml(t('actionPay'))}</span>
        </button>
        <button type="button" class="quick-action-btn" data-action="start-request">
          <span class="qa-icon qa-icon-credit" aria-hidden="true">${ICONS.arrowCredit(20)}</span>
          <span>${escapeHtml(t('actionRequest'))}</span>
        </button>
        <button type="button" class="quick-action-btn" data-action="open-scan">
          <span class="qa-icon qa-icon-scan" aria-hidden="true">${ICONS.qr()}</span>
          <span>${escapeHtml(t('actionScanQr'))}</span>
        </button>
      </section>

      <!-- Incoming Request Cards (Visible on BOTH Home and History) -->
      ${renderIncomingRequestsStack()}

      <!-- Recent Contacts -->
      <section class="panel-card home-only-mobile" aria-label="${escapeHtml(t('recentContactsAria'))}">
        <div class="section-header">
          <h2 class="section-title">${escapeHtml(t('recentContactsTitle'))}</h2>
          <button type="button" class="text-link-btn" data-action="start-pay">
            <span>${escapeHtml(t('allBtn'))}</span>
            ${ICONS.chevronRight()}
          </button>
        </div>
        <div class="contacts-strip" role="list">
          ${CONTACTS.slice(0, 6).map((c) => `
            <button
              type="button"
              role="listitem"
              class="contact-pill-btn"
              data-action="quick-pay-contact"
              data-contact-id="${c.id}"
              aria-label="${escapeHtml(t('payContactAria', { name: contactName(c) }))}"
            >
              <span class="avatar" style="background-color: ${c.color}" aria-hidden="true">${c.initials}</span>
              <span class="contact-pill-name">${escapeHtml(contactFirstName(c))}</span>
            </button>
          `).join('')}
        </div>
      </section>

      <!-- Transactions / History -->
      <section class="panel-card" aria-label="${escapeHtml(t('txHistoryAria'))}">
        <div class="section-header">
          <h2 class="section-title">${escapeHtml(showFilters ? t('txHistoryTitle') : t('recentTxTitle'))}</h2>
          ${!showFilters ? `
            <a href="#/history" class="text-link-btn">
              <span>${escapeHtml(t('viewAll'))}</span>
              ${ICONS.chevronRight()}
            </a>
          ` : `
            <span class="flow-subtitle tabular">${escapeHtml(countText)}</span>
          `}
        </div>

        ${showFilters ? `
          <div class="filter-chips" role="group" aria-label="${escapeHtml(t('filterGroupAria'))}">
            <button type="button" class="chip-btn" data-action="filter-history" data-filter="all" aria-pressed="${state.historyFilter === 'all'}">
              <span>${escapeHtml(t('filterAll'))}</span>
              <span class="tabular">(${counts.all})</span>
            </button>
            <button type="button" class="chip-btn" data-action="filter-history" data-filter="debit" aria-pressed="${state.historyFilter === 'debit'}">
              ${ICONS.arrowDebit(13)}
              <span>${escapeHtml(t('filterPaid'))}</span>
              <span class="tabular">(${counts.debit})</span>
            </button>
            <button type="button" class="chip-btn" data-action="filter-history" data-filter="credit" aria-pressed="${state.historyFilter === 'credit'}">
              ${ICONS.arrowCredit(13)}
              <span>${escapeHtml(t('filterReceived'))}</span>
              <span class="tabular">(${counts.credit})</span>
            </button>
          </div>
        ` : ''}

        ${displayedTx.length === 0 ? `
          <div class="empty-state">${escapeHtml(t('emptyFilteredTx'))}</div>
        ` : `
          <ul class="tx-list">
            ${displayedTx.map((tx) => renderTransactionRow(tx, tx.id === activeTxId)).join('')}
          </ul>
        `}
      </section>
    `;
  }

  /* -------------------- Right Pane / Flow Screens -------------------- */
  function renderHubScreen() {
    const incoming = state.incomingRequests[0] || null;
    return `
      <div class="screen">
        <div class="hub-hero">
          <h1 class="hub-title">${escapeHtml(t('hubTitle'))}</h1>
          <p class="hub-desc">${escapeHtml(t('hubDesc'))}</p>
        </div>
        <div class="flow-body">
          <div class="hub-legend">
            <div class="legend-card is-debit">
              <span style="display:inline-flex;align-items:center;gap:4px;">${ICONS.arrowDebit(14)} <strong>${escapeHtml(t('hubLegendDebitTitle'))}</strong></span>
              <span>${escapeHtml(t('hubLegendDebitSub'))}</span>
            </div>
            <div class="legend-card is-credit">
              <span style="display:inline-flex;align-items:center;gap:4px;">${ICONS.arrowCredit(14)} <strong>${escapeHtml(t('hubLegendCreditTitle'))}</strong></span>
              <span>${escapeHtml(t('hubLegendCreditSub'))}</span>
            </div>
          </div>

          <button type="button" class="btn btn-debit btn-full" data-action="start-pay">
            ${ICONS.arrowDebit(18)}
            <span>${escapeHtml(t('hubPayContact'))}</span>
          </button>

          <button type="button" class="btn btn-credit btn-full" data-action="start-request">
            ${ICONS.arrowCredit(18)}
            <span>${escapeHtml(t('hubRequestMoney'))}</span>
          </button>

          <button
            type="button"
            class="btn btn-outline-debit btn-full"
            data-action="${incoming ? 'open-incoming-request' : 'simulate-incoming-request'}"
            ${incoming ? `data-request-id="${escapeHtml(incoming.requestId)}"` : ''}
          >
            ${ICONS.warningTriangle(18)}
            <span>${escapeHtml(incoming ? t('hubReviewIncoming', { amount: formatSignedRupees(incoming.amount, 'debit') }) : t('hubSimulateIncoming'))}</span>
          </button>

          <button type="button" class="btn btn-secondary btn-full" data-action="open-scan">
            ${ICONS.qr()}
            <span>${escapeHtml(t('hubScanQr'))}</span>
          </button>

          <p class="pin-hint">${escapeHtml(t('hubTip', { pin: MOCK_PIN }))}</p>
        </div>
      </div>`;
  }

  function renderIncomingRequestScreen() {
    const req = getIncomingRequestById(state.activeIncomingRequestId);
    if (!req) return '';

    const name = contactName(req.contactId);
    const overBalance = req.amount > state.balance;
    const balanceAfter = roundMoney(state.balance - req.amount);
    const noteText = resolveNote(req);

    return `
      <div class="screen">
        <div class="flow-topbar is-themed">
          <button type="button" class="back-btn" data-action="go-home" aria-label="${escapeHtml(t('backHomeAria'))}">
            ${ICONS.back()}
          </button>
          <div class="flow-title-group">
            <h1 class="flow-title">${escapeHtml(t('incomingTitle'))}</h1>
            <p class="flow-subtitle">${escapeHtml(t('incomingSubtitle'))}</p>
          </div>
        </div>

        <div class="flow-hero-band">
          <div class="result-badge-circle" aria-hidden="true">
            ${ICONS.warningTriangle(34)}
          </div>
          ${renderDirectionBadge('debit', true, t('incomingHeroBadge'))}
          <div class="flow-hero-amount tabular">${formatSignedRupees(req.amount, 'debit')}</div>
          <p class="flow-hero-caption">${escapeHtml(t('incomingHeroCaption', { name }))}</p>
        </div>

        <div class="flow-body">
          <div class="scam-warning-box" role="alert">
            <div class="scam-warning-header">
              ${ICONS.warningTriangle(22)}
              <span>${escapeHtml(t('incomingWarningTitle'))}</span>
            </div>
            <p class="scam-warning-body">
              ${escapeHtml(t('incomingWarningBody', { amount: formatRupees(req.amount) }))}
            </p>
          </div>

          ${overBalance ? `
            <div class="alert-box is-error" role="alert">
              ${ICONS.alert()}
              <span>${escapeHtml(t('errInsufficientBalance', { balance: formatRupees(state.balance) }))}</span>
            </div>
          ` : ''}

          <div class="detail-card">
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelRequestedBy'))}</span>
              <span class="detail-value">${escapeHtml(name)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelRequesterUpi'))}</span>
              <span class="detail-value">${escapeHtml(req.contactUpi)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelDirection'))}</span>
              <span class="detail-value">${renderDirectionBadge('debit', false, t('badgePaidDebit'))}</span>
            </div>
            ${noteText ? `
              <div class="detail-row">
                <span class="detail-label">${escapeHtml(t('labelMessage'))}</span>
                <span class="detail-value">${escapeHtml(noteText)}</span>
              </div>
            ` : ''}
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelRequestId'))}</span>
              <span class="detail-value tabular">${escapeHtml(req.requestId)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelFromAccount'))}</span>
              <span class="detail-value">${escapeHtml(getAccountLabel())}</span>
            </div>
          </div>

          ${!overBalance ? `
            <div class="detail-highlight">
              <span>${escapeHtml(t('labelBalanceIfPay'))}</span>
              <span class="tabular">${formatRupees(balanceAfter)}</span>
            </div>
          ` : ''}

          <button type="button" class="btn btn-secondary btn-full" data-action="decline-incoming-request" data-request-id="${escapeHtml(req.requestId)}">
            ${ICONS.closeSmall()}
            <span>${escapeHtml(t('btnDeclineIncoming'))}</span>
          </button>

          <button type="button" class="btn btn-primary btn-full" data-action="approve-incoming-request" data-request-id="${escapeHtml(req.requestId)}">
            ${ICONS.arrowDebit(18)}
            <span>${escapeHtml(t('btnApproveIncoming', { amount: formatSignedRupees(req.amount, 'debit') }))}</span>
          </button>
        </div>
      </div>`;
  }

  function renderContactListItems(query, mode) {
    const q = query.trim().toLowerCase();
    const matches = CONTACTS.filter((c) =>
      c.name_en.toLowerCase().includes(q) ||
      c.name_hi.toLowerCase().includes(q) ||
      c.upiId.toLowerCase().includes(q)
    );

    if (matches.length === 0) {
      return `<li class="empty-state">${escapeHtml(t('noContactsFound', { query }))}</li>`;
    }

    return matches.map((c) => `
      <li>
        <button
          type="button"
          class="contact-row-btn"
          data-action="select-contact"
          data-mode="${mode}"
          data-contact-id="${c.id}"
        >
          <span class="contact-row-main">
            <span class="avatar avatar-sm" style="background-color: ${c.color}" aria-hidden="true">${c.initials}</span>
            <span>
              <div class="contact-row-name">${escapeHtml(contactName(c))}</div>
              <div class="contact-row-upi">${escapeHtml(c.upiId)}</div>
            </span>
          </span>
          <span style="color: var(--text-muted);" aria-hidden="true">${ICONS.chevronRight()}</span>
        </button>
      </li>
    `).join('');
  }

  function renderSelectContactScreen(mode) {
    const isRequest = mode === 'credit';
    return `
      <div class="screen">
        <div class="flow-topbar">
          <button type="button" class="back-btn" data-action="go-home" aria-label="${escapeHtml(t('backHomeAria'))}">
            ${ICONS.back()}
          </button>
          <div class="flow-title-group">
            <h1 class="flow-title">${escapeHtml(isRequest ? t('selectContactReqTitle') : t('selectContactPayTitle'))}</h1>
            <p class="flow-subtitle">${escapeHtml(isRequest ? t('selectContactReqSub') : t('selectContactPaySub'))}</p>
          </div>
        </div>
        <div class="flow-body">
          <div class="search-wrap">
            <span class="search-icon" aria-hidden="true">${ICONS.search()}</span>
            <label for="contact-search" class="sr-only">${escapeHtml(t('searchContactsLabel'))}</label>
            <input
              id="contact-search"
              type="search"
              class="text-input has-icon"
              placeholder="${escapeHtml(t('searchContactsPlaceholder'))}"
              value="${escapeHtml(currentSearchQuery)}"
              autocomplete="off"
              data-mode="${mode}"
            >
          </div>
          <ul class="contact-list" id="contact-list-items">
            ${renderContactListItems(currentSearchQuery, mode)}
          </ul>
        </div>
      </div>`;
  }

  function getAmountValidation(amountStr, mode) {
    const numeric = Number(amountStr);
    if (!amountStr || Number.isNaN(numeric) || numeric <= 0) {
      return { valid: false, reason: 'zero', numeric: 0, message: t('errAmountZero') };
    }
    if (mode === 'debit' && numeric > state.balance) {
      return {
        valid: false,
        reason: 'insufficient',
        numeric: roundMoney(numeric),
        message: t('errInsufficientBalance', { balance: formatRupees(state.balance) })
      };
    }
    if (mode === 'credit' && numeric > MAX_REQUEST_LIMIT) {
      return {
        valid: false,
        reason: 'limit',
        numeric: roundMoney(numeric),
        message: t('errRequestLimit', { limit: formatRupees(MAX_REQUEST_LIMIT) })
      };
    }
    return { valid: true, reason: null, numeric: roundMoney(numeric), message: '' };
  }

  function renderEnterAmountScreen(mode) {
    const contact = getContactById(state.flow.contactId);
    if (!contact) return '';

    const isRequest = mode === 'credit';
    const rawStr = state.flow.amountStr || '';
    const displayStr = rawStr === '' ? '0' : rawStr;
    const numeric = Number(rawStr) || 0;
    const liveOverBalance = !isRequest && numeric > state.balance;
    const liveOverRequestLimit = isRequest && numeric > MAX_REQUEST_LIMIT;

    const initialError = liveOverBalance
      ? t('errInsufficientBalance', { balance: formatRupees(state.balance) })
      : liveOverRequestLimit
        ? t('errRequestLimit', { limit: formatRupees(MAX_REQUEST_LIMIT) })
        : '';

    return `
      <div class="screen">
        <div class="flow-topbar">
          <button type="button" class="back-btn" data-action="back-to-contact" data-mode="${mode}" aria-label="${escapeHtml(t('backToContactAria'))}">
            ${ICONS.back()}
          </button>
          <div class="flow-title-group">
            <h1 class="flow-title">${escapeHtml(isRequest ? t('enterAmountReqTitle') : t('enterAmountPayTitle'))}</h1>
            <p class="flow-subtitle">${escapeHtml(isRequest ? t('enterAmountReqSub') : t('enterAmountPaySub', { balance: formatRupees(state.balance) }))}</p>
          </div>
        </div>

        <div class="flow-body">
          <div class="payee-chip">
            <span class="avatar avatar-sm" style="background-color: ${contact.color}" aria-hidden="true">${contact.initials}</span>
            <div style="min-width:0;flex:1;">
              <div class="contact-row-name">${escapeHtml(contactName(contact))}</div>
              <div class="contact-row-upi">${escapeHtml(contact.upiId)}</div>
            </div>
            ${renderDirectionBadge(isRequest ? 'credit' : 'debit')}
          </div>

          <div class="amount-stage">
            <div class="amount-display tabular ${rawStr === '' ? 'is-empty' : ''}" id="amount-display" aria-live="polite">
              <span class="amount-currency">₹</span>
              <span id="amount-value">${escapeHtml(displayStr)}</span>
            </div>
            <div class="preset-chips" aria-label="${escapeHtml(t('quickPresetsAria'))}">
              ${[100, 500, 1000, 2500].map((preset) => `
                <button type="button" class="preset-btn tabular" data-action="set-preset-amount" data-amount="${preset}">
                  ₹${preset.toLocaleString('en-IN')}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="alert-box is-error" id="amount-error" role="alert" ${initialError ? '' : 'hidden'}>
            ${ICONS.alert()}
            <span id="amount-error-text">${escapeHtml(initialError)}</span>
          </div>

          <div>
            <label for="payment-note" class="sr-only">${escapeHtml(t('noteLabelSr'))}</label>
            <input
              id="payment-note"
              type="text"
              maxlength="48"
              class="text-input"
              placeholder="${escapeHtml(t('notePlaceholder'))}"
              value="${escapeHtml(state.flow.note || '')}"
            >
          </div>

          <div class="keypad" role="group" aria-label="${escapeHtml(t('keypadAria'))}">
            ${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0'].map((key) => `
              <button type="button" class="key-btn tabular" data-action="amount-key" data-key="${key}">
                ${key}
              </button>
            `).join('')}
            <button type="button" class="key-btn" data-action="amount-key" data-key="backspace" aria-label="${escapeHtml(t('backspaceAria'))}">
              ${ICONS.backspace()}
            </button>
          </div>

          <button
            type="button"
            class="btn ${isRequest ? 'btn-credit' : 'btn-primary'} btn-full"
            data-action="submit-amount"
            data-mode="${mode}"
          >
            ${isRequest ? ICONS.arrowCredit(18) : ICONS.arrowDebit(18)}
            <span>${escapeHtml(isRequest ? t('btnSendRequest') : t('btnContinueConfirm'))}</span>
          </button>
        </div>
      </div>`;
  }

  function renderConfirmDebitScreen() {
    const contact = getContactById(state.flow.contactId);
    const amount = roundMoney(Number(state.flow.amountStr));
    if (!contact || !amount) return '';

    const name = contactName(contact);
    const balanceAfter = roundMoney(state.balance - amount);

    return `
      <div class="screen">
        <div class="flow-topbar is-themed">
          <button type="button" class="back-btn" data-action="back-to-amount" aria-label="${escapeHtml(t('backToAmountAria'))}">
            ${ICONS.back()}
          </button>
          <div class="flow-title-group">
            <h1 class="flow-title">${escapeHtml(t('confirmTitle'))}</h1>
            <p class="flow-subtitle">${escapeHtml(t('confirmSubtitle'))}</p>
          </div>
        </div>

        <div class="flow-hero-band">
          ${renderDirectionBadge('debit', true)}
          <div class="flow-hero-amount tabular">${formatSignedRupees(amount, 'debit')}</div>
          <p class="flow-hero-caption">${escapeHtml(t('confirmHeroCaption', { name }))}</p>
        </div>

        <div class="flow-body">
          <div class="detail-card">
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelPayingTo'))}</span>
              <span class="detail-value">${escapeHtml(name)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelUpiId'))}</span>
              <span class="detail-value">${escapeHtml(contact.upiId)}</span>
            </div>
            ${state.flow.note ? `
              <div class="detail-row">
                <span class="detail-label">${escapeHtml(t('labelNote'))}</span>
                <span class="detail-value">${escapeHtml(state.flow.note)}</span>
              </div>
            ` : ''}
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelSourceAccount'))}</span>
              <span class="detail-value">${escapeHtml(getAccountLabel())}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelCurrentBalance'))}</span>
              <span class="detail-value tabular">${formatRupees(state.balance)}</span>
            </div>
          </div>

          <div class="detail-highlight">
            <span>${escapeHtml(t('labelBalanceAfter'))}</span>
            <span class="tabular">${formatRupees(balanceAfter)}</span>
          </div>

          <button type="button" class="btn btn-primary btn-full" data-action="proceed-to-pin">
            ${ICONS.arrowDebit(18)}
            <span>${escapeHtml(t('btnProceedPin', { amount: formatSignedRupees(amount, 'debit') }))}</span>
          </button>

          <div class="btn-row">
            <button type="button" class="btn btn-secondary" data-action="back-to-amount">
              ${escapeHtml(t('btnEditAmount'))}
            </button>
            <button type="button" class="btn btn-outline-debit" data-action="simulate-bank-failure" id="btn-sim-bank-fail">
              ${escapeHtml(t('btnSimulateBankFail'))}
            </button>
          </div>
        </div>
      </div>`;
  }

  function renderPinScreen() {
    const contact = getContactById(state.flow.contactId);
    const amount = roundMoney(Number(state.flow.amountStr));
    if (!contact || !amount) return '';

    const name = contactName(contact);
    const attemptsLeft = MAX_PIN_ATTEMPTS - state.flow.pinAttempts;
    const attemptsLabel = attemptsLeft === 1
      ? t('pinAttemptsLeftOne')
      : t('pinAttemptsLeftMany', { count: attemptsLeft });
    const isFromIncoming = Boolean(state.flow.fromIncomingRequestId);

    return `
      <div class="screen">
        <div class="flow-topbar is-themed">
          <button
            type="button"
            class="back-btn"
            data-action="${isFromIncoming ? 'open-incoming-request' : 'back-to-confirm'}"
            ${isFromIncoming ? `data-request-id="${escapeHtml(state.flow.fromIncomingRequestId)}"` : ''}
            aria-label="${escapeHtml(isFromIncoming ? t('backToIncomingAria') : t('backToConfirmAria'))}"
          >
            ${ICONS.back()}
          </button>
          <div class="flow-title-group">
            <h1 class="flow-title">${escapeHtml(t('pinTitle'))}</h1>
            <p class="flow-subtitle">${escapeHtml(t('pinSubtitle'))}</p>
          </div>
        </div>

        <div class="flow-body">
          <div class="pin-summary-strip">
            <div class="pin-summary-left">
              <span class="pin-summary-payee">${escapeHtml(t('pinPayingLabel', { name }))}</span>
              <span class="pin-summary-sub">${escapeHtml(t('pinLeavingLabel', { account: getAccountLabel() }))}</span>
            </div>
            <span class="pin-summary-amount tabular">${formatSignedRupees(amount, 'debit')}</span>
          </div>

          <div>
            <div class="pin-dots-wrap" id="pin-dots-wrap" role="group" aria-label="${escapeHtml(t('pinGroupAria'))}">
              ${[0, 1, 2, 3].map((idx) => {
                const isFilled = idx < currentPinInput.length;
                const isActive = idx === currentPinInput.length;
                return `
                  <div class="pin-box ${isFilled ? 'is-filled' : ''} ${isActive ? 'is-active' : ''}" data-pin-idx="${idx}">
                    <span class="pin-dot" aria-hidden="true"></span>
                  </div>`;
              }).join('')}
            </div>
            <p class="pin-hint">
              ${escapeHtml(t('pinDemoHint', { pin: MOCK_PIN }))} · <span class="tabular" id="pin-attempts-text">${escapeHtml(attemptsLabel)}</span>
            </p>
          </div>

          <div class="alert-box is-error" id="pin-error-box" role="alert" ${currentPinError ? '' : 'hidden'}>
            ${ICONS.alert()}
            <span id="pin-error-text">${escapeHtml(currentPinError)}</span>
          </div>

          <div class="keypad" role="group" aria-label="${escapeHtml(t('pinKeypadAria'))}">
            ${['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => `
              <button type="button" class="key-btn tabular" data-action="pin-key" data-key="${digit}">
                ${digit}
              </button>
            `).join('')}
            <button type="button" class="key-btn" data-action="pin-key" data-key="backspace" aria-label="${escapeHtml(t('pinDeleteDigitAria'))}">
              ${ICONS.backspace()}
            </button>
            <button type="button" class="key-btn tabular" data-action="pin-key" data-key="0">0</button>
            <button type="button" class="key-btn is-action" data-action="submit-pin" aria-label="${escapeHtml(t('pinSubmitAria'))}">
              ${ICONS.checkSmall()}
            </button>
          </div>

          <button type="button" class="btn btn-primary btn-full" data-action="submit-pin">
            ${ICONS.arrowDebit(18)}
            <span>${escapeHtml(t('btnVerifyPay', { amount: formatSignedRupees(amount, 'debit') }))}</span>
          </button>
        </div>
      </div>`;
  }

  function renderProcessingScreen() {
    const contact = getContactById(state.flow.contactId);
    const amount = roundMoney(Number(state.flow.amountStr));
    if (!contact || !amount) return '';

    return `
      <div class="screen">
        <div class="flow-topbar is-themed">
          <div class="flow-title-group">
            <h1 class="flow-title">${escapeHtml(t('processingTitle'))}</h1>
            <p class="flow-subtitle">${escapeHtml(t('processingSubtitle'))}</p>
          </div>
        </div>
        <div class="processing-stage" role="status" aria-live="polite">
          <div class="loader-ring" aria-hidden="true"></div>
          <div>
            ${renderDirectionBadge('debit')}
            <h2 class="flow-title tabular" style="margin-top:10px;">${formatSignedRupees(amount, 'debit')}</h2>
            <p class="hub-desc">${escapeHtml(t('processingSending', { name: contactName(contact), upi: contact.upiId }))}</p>
          </div>
          <div class="progress-track" aria-hidden="true">
            <div class="progress-fill"></div>
          </div>
        </div>
      </div>`;
  }

  function renderDebitResultScreen() {
    const res = state.flow.lastResult;
    if (!res || res.type !== 'debit') return '';

    const isSuccess = res.status === 'success';
    const name = contactName(res.contactId);
    const failureReason = res.failureType === 'bank'
      ? t('debitFailedBankReason')
      : t('debitFailedLockoutReason');
    const noteText = resolveNote(res);

    return `
      <div class="screen">
        <div class="flow-hero-band">
          <div class="result-badge-circle" aria-hidden="true">
            ${isSuccess ? ICONS.checkAnimated() : ICONS.failCross()}
          </div>
          ${renderDirectionBadge('debit', true)}
          <h1 class="flow-title" style="font-size: var(--text-xl);">${escapeHtml(isSuccess ? t('debitSuccessTitle') : t('debitFailedTitle'))}</h1>
          <div class="flow-hero-amount tabular">${formatSignedRupees(res.amount, 'debit')}</div>
          <p class="flow-hero-caption">
            ${escapeHtml(isSuccess ? t('debitSuccessCaption', { name }) : failureReason)}
          </p>
        </div>

        <div class="flow-body">
          ${renderResultAudioBar()}

          ${!isSuccess ? `
            <div class="alert-box is-error" role="alert">
              ${ICONS.alert()}
              <span>${escapeHtml(t('debitFailedNoMoneyNotice'))}</span>
            </div>
          ` : ''}

          <div class="detail-card">
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelStatus'))}</span>
              <span class="detail-value">${escapeHtml(isSuccess ? t('statusPaidCompleted') : (res.failureType === 'bank' ? t('statusFailed') : t('statusDeclined')))}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelPayee'))}</span>
              <span class="detail-value">${escapeHtml(name)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelUpiId'))}</span>
              <span class="detail-value">${escapeHtml(res.contactUpi)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(isSuccess ? t('labelTxnId') : t('labelRefId'))}</span>
              <span class="detail-value tabular">${escapeHtml(res.txnId)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelTimestamp'))}</span>
              <span class="detail-value tabular">${escapeHtml(formatFullTimestamp(res.timestamp))}</span>
            </div>
            ${noteText ? `
              <div class="detail-row">
                <span class="detail-label">${escapeHtml(t('labelNote'))}</span>
                <span class="detail-value">${escapeHtml(noteText)}</span>
              </div>
            ` : ''}
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelAccount'))}</span>
              <span class="detail-value">${escapeHtml(getAccountLabel())}</span>
            </div>
          </div>

          ${isSuccess ? `
            <div class="detail-highlight">
              <span>${escapeHtml(t('labelUpdatedBalance'))}</span>
              <span class="tabular">${formatRupees(res.balanceAfter)}</span>
            </div>
            <div class="btn-row">
              <button type="button" class="btn btn-secondary" data-action="go-history">${escapeHtml(t('btnViewHistory'))}</button>
              <button type="button" class="btn btn-primary" data-action="go-home">${escapeHtml(t('btnDone'))}</button>
            </div>
          ` : `
            <button type="button" class="btn btn-primary btn-full" data-action="retry-debit">
              ${escapeHtml(t('btnRetryPayment'))}
            </button>
            <button type="button" class="btn btn-secondary btn-full" data-action="go-home">
              ${escapeHtml(t('btnBackHome'))}
            </button>
          `}
        </div>
      </div>`;
  }

  function renderRequestPendingScreen() {
    const req = state.flow.pendingRequest;
    if (!req) return '';

    const name = contactName(req.contactId);
    const noteText = resolveNote(req);

    return `
      <div class="screen">
        <div class="flow-topbar">
          <button type="button" class="back-btn" data-action="go-home" aria-label="${escapeHtml(t('backHomeAria'))}">
            ${ICONS.back()}
          </button>
          <div class="flow-title-group">
            <h1 class="flow-title">${escapeHtml(t('requestSentTitle'))}</h1>
            <p class="flow-subtitle">${escapeHtml(t('requestSentSub', { name }))}</p>
          </div>
        </div>

        <div class="flow-body">
          <div style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px;padding:8px 0;">
            <span class="pending-pill">
              <span class="pending-dot" aria-hidden="true"></span>
              <span>${escapeHtml(t('pendingPillLabel'))}</span>
            </span>
            <div class="flow-hero-amount tabular" style="color:var(--credit-text);">${formatSignedRupees(req.amount, 'credit')}</div>
            <p class="hub-desc" style="margin:0;">${escapeHtml(t('requestedFromLabel', { name }))}</p>
          </div>

          <div class="detail-card">
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelFrom'))}</span>
              <span class="detail-value">${escapeHtml(name)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelUpiId'))}</span>
              <span class="detail-value">${escapeHtml(req.contactUpi)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelRequestId'))}</span>
              <span class="detail-value tabular">${escapeHtml(req.requestId)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelSentAt'))}</span>
              <span class="detail-value tabular">${escapeHtml(formatFullTimestamp(req.timestamp))}</span>
            </div>
            ${noteText ? `
              <div class="detail-row">
                <span class="detail-label">${escapeHtml(t('labelNote'))}</span>
                <span class="detail-value">${escapeHtml(noteText)}</span>
              </div>
            ` : ''}
          </div>

          <button type="button" class="btn btn-credit btn-full" data-action="simulate-paid">
            ${ICONS.arrowCredit(18)}
            <span>${escapeHtml(t('btnSimulatePaid'))}</span>
          </button>

          <button type="button" class="btn btn-outline-debit btn-full" data-action="simulate-declined">
            ${ICONS.closeSmall()}
            <span>${escapeHtml(t('btnSimulateDeclined'))}</span>
          </button>

          <button type="button" class="btn btn-secondary btn-full" data-action="cancel-request">
            ${escapeHtml(t('btnCancelRequest'))}
          </button>
        </div>
      </div>`;
  }

  function renderReceivedScreen() {
    const res = state.flow.lastResult;
    if (!res || res.type !== 'credit') return '';

    const name = contactName(res.contactId);
    const noteText = resolveNote(res);

    return `
      <div class="screen">
        <div class="flow-hero-band">
          <div class="result-badge-circle" aria-hidden="true">
            ${ICONS.checkAnimated()}
          </div>
          ${renderDirectionBadge('credit', true)}
          <h1 class="flow-title" style="font-size: var(--text-xl);">${escapeHtml(t('receivedTitle'))}</h1>
          <div class="flow-hero-amount tabular">${formatSignedRupees(res.amount, 'credit')}</div>
          <p class="flow-hero-caption">${escapeHtml(res.instantCredit ? t('receivedInstantCaption', { name }) : t('receivedCaption', { name }))}</p>
        </div>

        <div class="flow-body">
          ${renderResultAudioBar()}

          <div class="detail-card">
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelDirection'))}</span>
              <span class="detail-value">${renderDirectionBadge('credit')}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelSender'))}</span>
              <span class="detail-value">${escapeHtml(name)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelUpiId'))}</span>
              <span class="detail-value">${escapeHtml(res.contactUpi)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelTxnId'))}</span>
              <span class="detail-value tabular">${escapeHtml(res.txnId)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelTimestamp'))}</span>
              <span class="detail-value tabular">${escapeHtml(formatFullTimestamp(res.timestamp))}</span>
            </div>
            ${noteText ? `
              <div class="detail-row">
                <span class="detail-label">${escapeHtml(t('labelNote'))}</span>
                <span class="detail-value">${escapeHtml(noteText)}</span>
              </div>
            ` : ''}
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelCreditedTo'))}</span>
              <span class="detail-value">${escapeHtml(getAccountLabel())}</span>
            </div>
          </div>

          <div class="detail-highlight">
            <span>${escapeHtml(t('labelUpdatedBalance'))}</span>
            <span class="tabular">${formatRupees(res.balanceAfter)}</span>
          </div>

          <div class="btn-row">
            <button type="button" class="btn btn-secondary" data-action="go-history">${escapeHtml(t('btnViewHistory'))}</button>
            <button type="button" class="btn btn-primary" data-action="go-home">${escapeHtml(t('btnDone'))}</button>
          </div>
        </div>
      </div>`;
  }

  function renderTxDetailScreen(tx) {
    if (!tx) {
      return `
        <div class="screen">
          <div class="hub-hero">
            <h1 class="hub-title">${escapeHtml(t('txEmptyTitle'))}</h1>
            <p class="hub-desc">${escapeHtml(t('txEmptyDesc'))}</p>
          </div>
          <div class="flow-body">
            <button type="button" class="btn btn-secondary btn-full" data-action="go-home">${escapeHtml(t('txBackActions'))}</button>
          </div>
        </div>`;
    }

    const isCredit = tx.type === 'credit';
    const name = contactName(tx.contactId, tx.contactName || '');
    const noteText = resolveNote(tx);

    return `
      <div class="screen">
        <div class="flow-topbar is-themed">
          <button type="button" class="back-btn" data-action="go-history" aria-label="${escapeHtml(t('backHistoryAria'))}">
            ${ICONS.back()}
          </button>
          <div class="flow-title-group">
            <h1 class="flow-title">${escapeHtml(t('txDetailTitle'))}</h1>
            <p class="flow-subtitle">${escapeHtml(isCredit ? t('txDetailCreditSub') : t('txDetailDebitSub'))}</p>
          </div>
        </div>

        <div class="flow-hero-band">
          ${renderDirectionBadge(tx.type, true)}
          <div class="flow-hero-amount tabular">${formatSignedRupees(tx.amount, tx.type)}</div>
          <p class="flow-hero-caption">${escapeHtml(isCredit ? t('txDetailFrom', { name }) : t('txDetailTo', { name }))}</p>
        </div>

        <div class="flow-body">
          <div class="detail-card">
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelType'))}</span>
              <span class="detail-value">${renderDirectionBadge(tx.type)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(isCredit ? t('labelSender') : t('labelRecipient'))}</span>
              <span class="detail-value">${escapeHtml(name)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelUpiId'))}</span>
              <span class="detail-value">${escapeHtml(tx.contactUpi)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelTxnId'))}</span>
              <span class="detail-value tabular">${escapeHtml(tx.txnId)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelTimestamp'))}</span>
              <span class="detail-value tabular">${escapeHtml(formatFullTimestamp(tx.timestamp))}</span>
            </div>
            ${noteText ? `
              <div class="detail-row">
                <span class="detail-label">${escapeHtml(t('labelNote'))}</span>
                <span class="detail-value">${escapeHtml(noteText)}</span>
              </div>
            ` : ''}
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelAccount'))}</span>
              <span class="detail-value">${escapeHtml(getAccountLabel())}</span>
            </div>
            ${typeof tx.balanceAfter === 'number' ? `
              <div class="detail-row">
                <span class="detail-label">${escapeHtml(t('labelBalanceAfterRow'))}</span>
                <span class="detail-value tabular">${formatRupees(tx.balanceAfter)}</span>
              </div>
            ` : ''}
          </div>

          <div class="btn-row">
            <button type="button" class="btn btn-secondary" data-action="go-history">${escapeHtml(t('btnClose'))}</button>
            <button
              type="button"
              class="btn btn-primary"
              data-action="quick-pay-contact"
              data-contact-id="${escapeHtml(tx.contactId)}"
            >
              ${escapeHtml(t('btnPayAgain'))}
            </button>
          </div>
        </div>
      </div>`;
  }

  function renderScanQrScreen() {
    return `
      <div class="screen">
        <div class="flow-topbar">
          <button type="button" class="back-btn" data-action="go-home" aria-label="${escapeHtml(t('backHomeAria'))}">
            ${ICONS.back()}
          </button>
          <div class="flow-title-group">
            <h1 class="flow-title">${escapeHtml(t('scanTitle'))}</h1>
            <p class="flow-subtitle">${escapeHtml(t('scanSub'))}</p>
          </div>
        </div>
        <div class="flow-body">
          <div class="qr-viewport" aria-label="${escapeHtml(t('scanViewportAria'))}">
            <div class="qr-frame">
              <span class="qr-corner tl"></span>
              <span class="qr-corner tr"></span>
              <span class="qr-corner bl"></span>
              <span class="qr-corner br"></span>
              <span class="qr-laser" aria-hidden="true"></span>
              <span style="opacity:0.55;">${ICONS.qr()}</span>
            </div>
            <span style="font-size: var(--text-xs); color: #CBD5E1;">${escapeHtml(t('scanPlaceholderNote'))}</span>
          </div>

          <div class="detail-card">
            <div style="font-size: var(--text-sm); font-weight: 700;">${escapeHtml(t('scanDemoHeading'))}</div>
            <button type="button" class="btn btn-secondary btn-full" data-action="quick-pay-contact" data-contact-id="c1">
              ${escapeHtml(t('scanPriyaBtn'))}
            </button>
            <button type="button" class="btn btn-secondary btn-full" data-action="quick-pay-contact" data-contact-id="c8">
              ${escapeHtml(t('scanDevBtn'))}
            </button>
          </div>

          <button type="button" class="btn btn-primary btn-full" data-action="start-pay">
            ${escapeHtml(t('scanChooseContacts'))}
          </button>
        </div>
      </div>`;
  }

  function renderSettingsScreen() {
    const isDark = state.themeMode === 'dark';
    const isSenior = Boolean(state.seniorMode);
    const isHi = state.lang === 'hi';
    const soundOn = Boolean(state.soundEnabled);
    const volPercent = Math.round((state.soundVolume || 0) * 100);
    const simLevel = state.incomingSimLevel || 'off';

    return `
      <div class="screen">
        <div class="flow-topbar">
          <button type="button" class="back-btn" data-action="go-home" aria-label="${escapeHtml(t('backHomeAria'))}">
            ${ICONS.back()}
          </button>
          <div class="flow-title-group">
            <h1 class="flow-title">${escapeHtml(t('settingsTitle'))}</h1>
            <p class="flow-subtitle">${escapeHtml(t('settingsSubtitle'))}</p>
          </div>
        </div>

        <div class="flow-body">
          <!-- Language Toggle -->
          <div>
            <div class="section-title" style="margin-bottom: 10px;">${escapeHtml(t('settingsLanguageTitle'))}</div>
            <div class="segmented" role="group" aria-label="${escapeHtml(t('settingsLanguageGroupAria'))}">
              <button type="button" class="segmented-btn" data-action="set-lang" data-lang="en" aria-pressed="${!isHi}">
                ${escapeHtml(t('langOptionEn'))}
              </button>
              <button type="button" class="segmented-btn" data-action="set-lang" data-lang="hi" aria-pressed="${isHi}">
                ${escapeHtml(t('langOptionHi'))}
              </button>
            </div>
          </div>

          <!-- Soundbox Controls -->
          <div class="detail-card">
            <div class="setting-row-card" style="padding: 0; border: none; background: transparent;">
              <div class="setting-copy">
                <span class="setting-title">${escapeHtml(t('settingsSoundTitle'))}</span>
                <span class="setting-desc">${escapeHtml(t('settingsSoundDesc'))}</span>
              </div>
              <button
                type="button"
                class="switch-btn"
                id="settings-sound-switch"
                data-action="toggle-sound"
                aria-pressed="${soundOn}"
              >
                ${escapeHtml(soundOn ? t('toggleOn') : t('toggleOff'))}
              </button>
            </div>

            <div class="volume-control">
              <div class="volume-header">
                <label for="volume-slider">${escapeHtml(t('settingsVolumeLabel'))}</label>
                <span class="tabular" id="volume-percent-label">${volPercent}%</span>
              </div>
              <input
                id="volume-slider"
                type="range"
                min="0"
                max="100"
                step="5"
                value="${volPercent}"
                class="volume-slider"
              >
            </div>

            <button type="button" class="btn btn-secondary btn-full" data-action="test-sound" id="btn-test-sound">
              ${ICONS.speakerOn(18)}
              <span>${escapeHtml(t('btnTestSound'))}</span>
            </button>
          </div>

          <!-- Simulate Incoming Payments Mode -->
          <div>
            <div class="section-title" style="margin-bottom: 4px;">${escapeHtml(t('settingsSimHeading'))}</div>
            <p class="setting-desc" style="margin: 0 0 10px;">${escapeHtml(t('settingsSimDesc'))}</p>
            <div class="segmented-3" role="group" aria-label="${escapeHtml(t('settingsSimHeading'))}">
              <button type="button" class="segmented-btn" data-action="set-sim-level" data-level="off" aria-pressed="${simLevel === 'off'}">
                ${escapeHtml(t('simOff'))}
              </button>
              <button type="button" class="segmented-btn" data-action="set-sim-level" data-level="occasional" aria-pressed="${simLevel === 'occasional'}">
                ${escapeHtml(t('simOccasional'))}
              </button>
              <button type="button" class="segmented-btn" data-action="set-sim-level" data-level="frequent" aria-pressed="${simLevel === 'frequent'}">
                ${escapeHtml(t('simFrequent'))}
              </button>
            </div>
          </div>

          <!-- Senior Mode Control -->
          <div class="setting-row-card">
            <div class="setting-copy">
              <span class="setting-title">${escapeHtml(t('settingsSeniorTitle'))}</span>
              <span class="setting-desc">${escapeHtml(t('settingsSeniorDesc'))}</span>
            </div>
            <button
              type="button"
              class="switch-btn"
              data-action="toggle-senior-mode"
              aria-pressed="${isSenior}"
            >
              ${escapeHtml(isSenior ? t('toggleOn') : t('toggleOff'))}
            </button>
          </div>

          <!-- Appearance Mode -->
          <div>
            <div class="section-title" style="margin-bottom: 10px;">${escapeHtml(t('settingsAppearanceTitle'))}</div>
            <div class="segmented" role="group" aria-label="${escapeHtml(t('settingsAppearanceAria'))}">
              <button type="button" class="segmented-btn" data-action="set-mode" data-mode="light" aria-pressed="${!isDark}">
                ${escapeHtml(t('modeLight'))}
              </button>
              <button type="button" class="segmented-btn" data-action="set-mode" data-mode="dark" aria-pressed="${isDark}">
                ${escapeHtml(t('modeDark'))}
              </button>
            </div>
          </div>

          <!-- Account Info -->
          <div class="detail-card">
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelAccountHolder'))}</span>
              <span class="detail-value">${escapeHtml(t('accountUserName'))}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelMockUpiId'))}</span>
              <span class="detail-value">${escapeHtml(state.account.upiId)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelLinkedAccount'))}</span>
              <span class="detail-value">${escapeHtml(getAccountLabel())}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(t('labelMockPin'))}</span>
              <span class="detail-value tabular">${MOCK_PIN}</span>
            </div>
          </div>

          <!-- Showcase Controls -->
          <div class="detail-card">
            <div style="font-size: var(--text-sm); font-weight: 800;">${escapeHtml(t('settingsDemoHeading'))}</div>
            <button type="button" class="btn btn-outline-debit btn-full" data-action="simulate-incoming-request">
              ${ICONS.warningTriangle(18)}
              <span>${escapeHtml(t('hubSimulateIncoming'))}</span>
            </button>
            <button type="button" class="btn btn-debit btn-full" data-action="reset-demo-data" id="btn-reset-demo">
              ${ICONS.reset()}
              <span>${escapeHtml(t('btnResetDemo'))}</span>
            </button>
          </div>
        </div>
      </div>`;
  }

  /* -------------------- Master Route Render -------------------- */
  function resolveRouteWithGuards(route) {
    if (route.name === 'pay-amount') {
      if (!getContactById(state.flow.contactId)) return { redirect: '#/pay/contact' };
    }
    if (route.name === 'pay-confirm' || route.name === 'pay-pin') {
      const check = getAmountValidation(state.flow.amountStr, 'debit');
      if (!getContactById(state.flow.contactId) || !check.valid) {
        return { redirect: '#/pay/contact' };
      }
    }
    if (route.name === 'pay-processing') {
      const check = getAmountValidation(state.flow.amountStr, 'debit');
      if (!getContactById(state.flow.contactId) || !check.valid || processingTimerId === null) {
        return { redirect: '#/home' };
      }
    }
    if (route.name === 'pay-result') {
      if (!state.flow.lastResult || state.flow.lastResult.type !== 'debit') {
        return { redirect: '#/home' };
      }
    }
    if (route.name === 'request-amount') {
      if (!getContactById(state.flow.contactId)) return { redirect: '#/request/contact' };
    }
    if (route.name === 'request-pending') {
      if (!state.flow.pendingRequest) return { redirect: '#/request/contact' };
    }
    if (route.name === 'incoming-request') {
      if (!getIncomingRequestById(state.activeIncomingRequestId)) return { redirect: '#/home' };
    }
    if (route.name === 'received') {
      if (!state.flow.lastResult || state.flow.lastResult.type !== 'credit') {
        return { redirect: '#/home' };
      }
    }
    return { route };
  }

  function determineFlowTheme(route) {
    if (['pay-confirm', 'pay-pin', 'pay-processing', 'pay-result', 'incoming-request'].includes(route.name)) {
      return 'theme-debit';
    }
    if (route.name === 'received') {
      return 'theme-credit';
    }
    if (route.name === 'tx-detail') {
      const tx = getTxById(route.param);
      if (tx) return tx.type === 'credit' ? 'theme-credit' : 'theme-debit';
    }
    return 'theme-neutral';
  }

  function updateNavStates(route) {
    const shell = document.getElementById('main-content');
    const mobileShowsOverview = route.name === 'home' || route.name === 'history';
    if (shell) {
      shell.dataset.route = route.name;
      shell.dataset.mobileView = mobileShowsOverview ? 'overview' : 'flow';
    }

    document.querySelectorAll('.bottom-nav-item').forEach((link) => {
      const nav = link.dataset.nav;
      const active = (nav === 'home' && route.name !== 'history' && route.name !== 'tx-detail') ||
        (nav === 'history' && (route.name === 'history' || route.name === 'tx-detail'));
      if (active) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    const settingsBtn = document.getElementById('nav-settings-btn');
    if (settingsBtn) {
      if (route.name === 'settings') {
        settingsBtn.setAttribute('aria-current', 'page');
      } else {
        settingsBtn.removeAttribute('aria-current');
      }
    }
  }

  function renderApp() {
    const parsed = parseHash();
    const guarded = resolveRouteWithGuards(parsed);
    if (guarded.redirect) {
      navigate(guarded.redirect);
      return;
    }

    const route = guarded.route;
    if (route.name !== 'pay-processing') {
      clearProcessingTimer();
    }

    applyRootPreferences();
    applyFlowTheme(determineFlowTheme(route), route.name);
    updateNavStates(route);
    renderOverviewPane(route);

    const flowCard = document.getElementById('flow-card');
    if (!flowCard) return;

    let html = '';
    switch (route.name) {
      case 'home':
        html = renderHubScreen();
        break;
      case 'history':
        html = renderTxDetailScreen(null);
        break;
      case 'incoming-request':
        html = renderIncomingRequestScreen();
        break;
      case 'pay-contact':
        html = renderSelectContactScreen('debit');
        break;
      case 'pay-amount':
        html = renderEnterAmountScreen('debit');
        break;
      case 'pay-confirm':
        html = renderConfirmDebitScreen();
        break;
      case 'pay-pin':
        html = renderPinScreen();
        break;
      case 'pay-processing':
        html = renderProcessingScreen();
        break;
      case 'pay-result':
        html = renderDebitResultScreen();
        break;
      case 'request-contact':
        html = renderSelectContactScreen('credit');
        break;
      case 'request-amount':
        html = renderEnterAmountScreen('credit');
        break;
      case 'request-pending':
        html = renderRequestPendingScreen();
        break;
      case 'received':
        html = renderReceivedScreen();
        break;
      case 'tx-detail':
        html = renderTxDetailScreen(getTxById(route.param));
        break;
      case 'scan':
        html = renderScanQrScreen();
        break;
      case 'settings':
        html = renderSettingsScreen();
        break;
      default:
        html = renderHubScreen();
    }

    flowCard.innerHTML = html;

    if (!window.matchMedia('(min-width: 768px)').matches) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    // Flush any announcements deferred during PIN or Processing once we leave those screens
    if (!isPinOrProcessingRoute()) {
      announcer.flushIfReady();
    }

    // Flush a deferred random incoming payment once leaving Confirm/PIN/Processing
    if (deferredRandomTick && !isSensitiveFlowRoute()) {
      deferredRandomTick = false;
      setTimeout(() => {
        if (!isSensitiveFlowRoute()) {
          executeRandomIncomingEvent();
        }
      }, 650);
    }
  }

  /* -------------------- Interactive Controls & Flow Mutations -------------------- */
  function setLanguage(newLang) {
    const targetLang = newLang === 'hi' ? 'hi' : 'en';
    if (state.lang === targetLang) return;
    state.lang = targetLang;
    saveState();
    announcer.handleLanguageChanged();
    hideSoundboxBanner();
    renderApp();
    showToast(t('toastLangSwitched'));
  }

  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    saveState();
    announcer.handleMuteChanged(!state.soundEnabled);
    const route = parseHash();
    if (route.name === 'settings' || route.name === 'pay-result' || route.name === 'received') {
      renderApp();
    }
    showToast(state.soundEnabled ? t('toastSoundUnmuted') : t('toastSoundMuted'));
  }

  function toggleSeniorMode() {
    state.seniorMode = !state.seniorMode;
    saveState();
    applyRootPreferences();
    if (parseHash().name === 'settings') {
      renderApp();
    }
    showToast(state.seniorMode ? t('toastSeniorOn') : t('toastSeniorOff'));
  }

  function updateAmountDom(mode) {
    const valEl = document.getElementById('amount-value');
    const dispEl = document.getElementById('amount-display');
    const errBox = document.getElementById('amount-error');
    const errText = document.getElementById('amount-error-text');

    const rawStr = state.flow.amountStr || '';
    if (valEl && dispEl) {
      valEl.textContent = rawStr === '' ? '0' : rawStr;
      dispEl.classList.toggle('is-empty', rawStr === '');
    }

    if (errBox && errText) {
      const numeric = Number(rawStr) || 0;
      if (mode === 'debit' && numeric > state.balance) {
        errText.textContent = t('errInsufficientBalance', { balance: formatRupees(state.balance) });
        errBox.hidden = false;
      } else if (mode === 'credit' && numeric > MAX_REQUEST_LIMIT) {
        errText.textContent = t('errRequestLimit', { limit: formatRupees(MAX_REQUEST_LIMIT) });
        errBox.hidden = false;
      } else {
        errBox.hidden = true;
      }
    }
  }

  function handleAmountKey(key, mode) {
    let str = state.flow.amountStr || '';

    if (key === 'backspace') {
      str = str.slice(0, -1);
    } else if (key === '.') {
      if (str.includes('.')) return;
      str = str === '' ? '0.' : `${str}.`;
    } else if (/^[0-9]$/.test(key)) {
      if (str === '0' && key === '0') return;
      if (str === '0' && key !== '0') {
        str = key;
      } else {
        const parts = str.split('.');
        if (parts.length === 2 && parts[1].length >= 2) return;
        if (parts.length === 1 && parts[0].length >= 7) return;
        str += key;
      }
    }

    state.flow.amountStr = str;
    saveState();
    updateAmountDom(mode);
  }

  function handleSubmitAmount(mode) {
    const check = getAmountValidation(state.flow.amountStr, mode);
    if (!check.valid) {
      const errBox = document.getElementById('amount-error');
      const errText = document.getElementById('amount-error-text');
      if (errBox && errText) {
        errText.textContent = check.message;
        errBox.hidden = false;
        errBox.scrollIntoView({ block: 'nearest' });
      }
      if (check.reason === 'insufficient') {
        announcer.dispatch('insufficient_balance', { amount: check.numeric });
      } else {
        updateSrLiveRegion(check.message);
      }
      return;
    }

    state.flow.amountStr = String(check.numeric);
    state.flow.pinAttempts = 0;
    state.flow.fromIncomingRequestId = null;
    state.flow.simulateBankFailure = false;

    if (mode === 'debit') {
      saveState();
      navigate('#/pay/confirm');
    } else {
      const contact = getContactById(state.flow.contactId);
      if (!contact) return;
      state.flow.pendingRequest = {
        requestId: generateTxnId('request'),
        contactId: contact.id,
        contactUpi: contact.upiId,
        amount: check.numeric,
        noteKey: null,
        note: (state.flow.note || '').trim(),
        timestamp: new Date().toISOString()
      };
      saveState();
      navigate('#/request/pending');
      announcer.dispatch('request_sent', {
        contactId: contact.id,
        amount: check.numeric
      });
    }
  }

  function updatePinDotsDom(triggerShake = false) {
    const wrap = document.getElementById('pin-dots-wrap');
    if (wrap) {
      wrap.querySelectorAll('.pin-box').forEach((box, idx) => {
        const filled = idx < currentPinInput.length;
        const active = idx === currentPinInput.length;
        box.classList.toggle('is-filled', filled);
        box.classList.toggle('is-active', active);
        box.classList.toggle('is-error', triggerShake);
      });

      if (triggerShake) {
        wrap.classList.remove('shake');
        void wrap.offsetWidth;
        wrap.classList.add('shake');
      }
    }

    const errBox = document.getElementById('pin-error-box');
    const errText = document.getElementById('pin-error-text');
    if (errBox && errText) {
      errText.textContent = currentPinError;
      errBox.hidden = !currentPinError;
    }

    const attemptsLeft = MAX_PIN_ATTEMPTS - state.flow.pinAttempts;
    const hint = document.getElementById('pin-attempts-text');
    if (hint) {
      hint.textContent = attemptsLeft === 1
        ? t('pinAttemptsLeftOne')
        : t('pinAttemptsLeftMany', { count: attemptsLeft });
    }
  }

  function handlePinKey(key) {
    if (key === 'backspace') {
      currentPinInput = currentPinInput.slice(0, -1);
      currentPinError = '';
      updatePinDotsDom(false);
      return;
    }

    if (/^[0-9]$/.test(key) && currentPinInput.length < 4) {
      currentPinInput += key;
      currentPinError = '';
      updatePinDotsDom(false);
    }
  }

  function handleSubmitPin() {
    // Spec: Never speak while PIN screen is active. Single wrong attempts are silent (visual shake only).
    if (currentPinInput.length < 4) {
      currentPinError = t('errPinIncomplete');
      updatePinDotsDom(true);
      return;
    }

    const contact = getContactById(state.flow.contactId);
    const amount = roundMoney(Number(state.flow.amountStr));
    if (!contact || !amount) {
      navigate('#/home');
      return;
    }

    if (currentPinInput === MOCK_PIN) {
      currentPinInput = '';
      currentPinError = '';
      startDebitProcessing(contact, amount, false);
      return;
    }

    state.flow.pinAttempts += 1;
    currentPinInput = '';
    saveState();

    if (state.flow.pinAttempts >= MAX_PIN_ATTEMPTS) {
      state.flow.lastResult = {
        status: 'failure',
        failureType: 'lockout',
        type: 'debit',
        amount,
        contactId: contact.id,
        contactUpi: contact.upiId,
        note: (state.flow.note || '').trim(),
        txnId: generateTxnId('debit'),
        timestamp: new Date().toISOString()
      };
      currentPinError = '';
      saveState();
      // Navigate to Result screen FIRST, then announce PIN lockout
      navigate('#/pay/result');
      announcer.dispatch('pin_lockout', { contactId: contact.id, amount });
    } else {
      const remaining = MAX_PIN_ATTEMPTS - state.flow.pinAttempts;
      currentPinError = remaining === 1
        ? t('errPinWrongOne')
        : t('errPinWrongMany', { count: remaining });
      updatePinDotsDom(true);
    }
  }

  function startDebitProcessing(contact, amount, simulateBankFailure = false) {
    clearProcessingTimer();

    processingTimerId = setTimeout(() => {
      processingTimerId = null;
      const txnId = generateTxnId('debit');
      const timestamp = new Date().toISOString();
      const note = (state.flow.note || '').trim();

      if (simulateBankFailure) {
        state.flow.lastResult = {
          status: 'failure',
          failureType: 'bank',
          type: 'debit',
          amount,
          contactId: contact.id,
          contactUpi: contact.upiId,
          note,
          txnId,
          timestamp
        };
        state.flow.simulateBankFailure = false;
        saveState();
        // Announce Debit Failed ONLY AFTER Result screen is displayed
        navigate('#/pay/result');
        announcer.dispatch('debit_failed', {
          contactId: contact.id,
          amount
        });
        return;
      }

      const newBalance = roundMoney(state.balance - amount);
      const txRecord = {
        id: `tx_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        txnId,
        type: 'debit',
        amount,
        contactId: contact.id,
        contactUpi: contact.upiId,
        noteKey: null,
        note,
        timestamp,
        balanceAfter: newBalance
      };

      state.balance = newBalance;
      state.transactions.unshift(txRecord);
      state.selectedTxId = txRecord.id;
      if (state.flow.fromIncomingRequestId) {
        state.incomingRequests = state.incomingRequests.filter(
          (r) => r.requestId !== state.flow.fromIncomingRequestId
        );
        state.activeIncomingRequestId = state.incomingRequests[0]?.requestId || null;
      }
      state.flow.fromIncomingRequestId = null;
      state.flow.lastResult = {
        status: 'success',
        type: 'debit',
        amount,
        contactId: contact.id,
        contactUpi: contact.upiId,
        note,
        txnId,
        timestamp,
        balanceAfter: newBalance
      };
      state.flow.pinAttempts = 0;
      saveState();

      // Announce Debit Success ONLY AFTER Result screen is displayed
      navigate('#/pay/result');
      announcer.dispatch('debit_success', {
        contactId: contact.id,
        amount,
        last4: getLast4Digits(),
        txId: txRecord.id
      });
    }, PROCESSING_DURATION_MS);

    navigate('#/pay/processing');
  }

  function handleSimulatePaid() {
    const req = state.flow.pendingRequest;
    if (!req) return;

    state.flow.pendingRequest = null;
    applyCreditTransaction({
      contactId: req.contactId,
      contactUpi: req.contactUpi,
      amount: req.amount,
      noteKey: req.noteKey || null,
      note: req.note || '',
      navigateToReceived: true
    });
  }

  function handleSimulateDeclined() {
    const req = state.flow.pendingRequest;
    if (!req) return;

    const contactId = req.contactId;
    const amount = req.amount;
    state.flow.pendingRequest = null;
    saveState();
    navigate('#/home');

    announcer.dispatch('request_declined_by_them', {
      contactId,
      amount
    });
  }

  function handleResetDemoData() {
    clearProcessingTimer();
    clearRandomIncomingTimer();
    deferredRandomTick = false;
    announcer.resetSessionFlags();
    hideSoundboxBanner();

    const preservedMode = state.themeMode;
    const preservedSenior = Boolean(state.seniorMode);
    const preservedLang = state.lang;
    const preservedSound = state.soundEnabled;
    const preservedVol = state.soundVolume;

    state = createDefaultState();
    state.themeMode = preservedMode;
    state.seniorMode = preservedSenior;
    state.lang = preservedLang;
    state.soundEnabled = preservedSound;
    state.soundVolume = preservedVol;
    state.incomingSimLevel = 'off';

    currentPinInput = '';
    currentPinError = '';
    currentSearchQuery = '';
    saveState();
    showToast(t('toastDemoReset'));
    navigate('#/home');
  }

  /* -------------------- Event Delegation -------------------- */
  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;

    const action = target.dataset.action;

    switch (action) {
      case 'toggle-balance': {
        state.balanceVisible = !state.balanceVisible;
        saveState();
        renderOverviewPane(parseHash());
        updateSrLiveRegion(
          state.balanceVisible
            ? t('balanceShownSr', { amount: formatRupees(state.balance) })
            : t('balanceHiddenSr')
        );
        break;
      }

      case 'toggle-senior-mode': {
        toggleSeniorMode();
        break;
      }

      case 'toggle-sound': {
        toggleSound();
        break;
      }

      case 'set-lang': {
        setLanguage(target.dataset.lang);
        break;
      }

      case 'test-sound': {
        announcer.primeFromGesture();
        announcer.dispatch('test_sound', {
          contactId: 'c1',
          amount: 500,
          last4: getLast4Digits()
        });
        break;
      }

      case 'replay-announcement': {
        const ok = announcer.replayLast();
        if (!ok) showToast(t('toastNoReplay'));
        break;
      }

      case 'dismiss-soundbox-banner': {
        hideSoundboxBanner();
        break;
      }

      case 'set-sim-level': {
        const lvl = target.dataset.level;
        if (['off', 'occasional', 'frequent'].includes(lvl)) {
          state.incomingSimLevel = lvl;
          saveState();
          if (lvl === 'off') {
            clearRandomIncomingTimer();
            deferredRandomTick = false;
          } else {
            scheduleRandomIncoming();
          }
          renderApp();
        }
        break;
      }

      case 'start-pay': {
        currentSearchQuery = '';
        state.flow.mode = 'debit';
        state.flow.contactId = null;
        state.flow.amountStr = '';
        state.flow.note = '';
        state.flow.pinAttempts = 0;
        state.flow.fromIncomingRequestId = null;
        state.flow.simulateBankFailure = false;
        saveState();
        navigate('#/pay/contact');
        break;
      }

      case 'start-request': {
        currentSearchQuery = '';
        state.flow.mode = 'credit';
        state.flow.contactId = null;
        state.flow.amountStr = '';
        state.flow.note = '';
        state.flow.fromIncomingRequestId = null;
        saveState();
        navigate('#/request/contact');
        break;
      }

      case 'open-incoming-request': {
        const reqId = target.dataset.requestId;
        const found = getIncomingRequestById(reqId);
        if (found) {
          state.activeIncomingRequestId = found.requestId;
          saveState();
          navigate('#/incoming-request');
        } else {
          const sample = SAMPLE_INCOMING_REQUESTS[(state.incomingRequestCounter || 0) % SAMPLE_INCOMING_REQUESTS.length];
          state.incomingRequestCounter = (state.incomingRequestCounter || 0) + 1;
          addIncomingRequest({
            contact: getContactById(sample.contactId) || CONTACTS[3],
            amount: sample.amount,
            noteKey: sample.noteKey,
            navigateToScreen: true
          });
        }
        break;
      }

      case 'simulate-incoming-request': {
        state.incomingRequestCounter = (state.incomingRequestCounter || 0) + 1;
        const sample = SAMPLE_INCOMING_REQUESTS[state.incomingRequestCounter % SAMPLE_INCOMING_REQUESTS.length];
        addIncomingRequest({
          contact: getContactById(sample.contactId) || CONTACTS[3],
          amount: sample.amount,
          noteKey: sample.noteKey,
          navigateToScreen: true
        });
        break;
      }

      case 'decline-incoming-request': {
        declineIncomingRequest(target.dataset.requestId);
        break;
      }

      case 'approve-incoming-request': {
        const req = getIncomingRequestById(target.dataset.requestId || state.activeIncomingRequestId);
        if (!req) {
          navigate('#/home');
          return;
        }
        if (req.amount > state.balance) {
          announcer.dispatch('insufficient_balance', { amount: req.amount });
          return;
        }
        state.flow.mode = 'debit';
        state.flow.contactId = req.contactId;
        state.flow.amountStr = String(req.amount);
        state.flow.note = resolveNote(req);
        state.flow.pinAttempts = 0;
        state.flow.fromIncomingRequestId = req.requestId;
        state.flow.simulateBankFailure = false;
        currentPinInput = '';
        currentPinError = '';
        saveState();
        navigate('#/pay/pin');
        break;
      }

      case 'open-scan': {
        navigate('#/scan');
        break;
      }

      case 'quick-pay-contact': {
        const contactId = target.dataset.contactId;
        if (!getContactById(contactId)) return;
        state.flow.mode = 'debit';
        state.flow.contactId = contactId;
        state.flow.amountStr = '';
        state.flow.note = '';
        state.flow.pinAttempts = 0;
        state.flow.fromIncomingRequestId = null;
        state.flow.simulateBankFailure = false;
        saveState();
        navigate('#/pay/amount');
        break;
      }

      case 'select-contact': {
        const contactId = target.dataset.contactId;
        const mode = target.dataset.mode === 'credit' ? 'credit' : 'debit';
        state.flow.mode = mode;
        state.flow.contactId = contactId;
        state.flow.amountStr = '';
        state.flow.note = '';
        state.flow.pinAttempts = 0;
        state.flow.fromIncomingRequestId = null;
        state.flow.simulateBankFailure = false;
        saveState();
        navigate(mode === 'credit' ? '#/request/amount' : '#/pay/amount');
        break;
      }

      case 'amount-key': {
        const route = parseHash();
        const mode = route.name === 'request-amount' ? 'credit' : 'debit';
        handleAmountKey(target.dataset.key, mode);
        break;
      }

      case 'set-preset-amount': {
        const route = parseHash();
        const mode = route.name === 'request-amount' ? 'credit' : 'debit';
        state.flow.amountStr = String(target.dataset.amount || '');
        saveState();
        updateAmountDom(mode);
        break;
      }

      case 'submit-amount': {
        const mode = target.dataset.mode === 'credit' ? 'credit' : 'debit';
        handleSubmitAmount(mode);
        break;
      }

      case 'proceed-to-pin': {
        currentPinInput = '';
        currentPinError = '';
        state.flow.pinAttempts = 0;
        state.flow.simulateBankFailure = false;
        saveState();
        navigate('#/pay/pin');
        break;
      }

      case 'simulate-bank-failure': {
        const contact = getContactById(state.flow.contactId);
        const amount = roundMoney(Number(state.flow.amountStr));
        if (!contact || !amount) return;
        startDebitProcessing(contact, amount, true);
        break;
      }

      case 'pin-key': {
        handlePinKey(target.dataset.key);
        break;
      }

      case 'submit-pin': {
        handleSubmitPin();
        break;
      }

      case 'retry-debit': {
        const wasBankFailure = state.flow.lastResult?.failureType === 'bank';
        currentPinInput = '';
        currentPinError = '';
        state.flow.pinAttempts = 0;
        state.flow.simulateBankFailure = false;
        saveState();
        navigate(wasBankFailure ? '#/pay/confirm' : '#/pay/pin');
        break;
      }

      case 'simulate-paid': {
        handleSimulatePaid();
        break;
      }

      case 'simulate-declined': {
        handleSimulateDeclined();
        break;
      }

      case 'cancel-request': {
        state.flow.pendingRequest = null;
        saveState();
        showToast(t('toastRequestCancelled'));
        navigate('#/home');
        break;
      }

      case 'filter-history': {
        const filter = target.dataset.filter;
        if (['all', 'debit', 'credit'].includes(filter)) {
          state.historyFilter = filter;
          saveState();
          renderOverviewPane(parseHash());
          const srKey = filter === 'all' ? 'filterSrAll' : filter === 'debit' ? 'filterSrDebit' : 'filterSrCredit';
          updateSrLiveRegion(t(srKey));
        }
        break;
      }

      case 'open-tx': {
        const txId = target.dataset.txId;
        if (!txId) return;
        state.selectedTxId = txId;
        saveState();
        navigate(`#/tx/${encodeURIComponent(txId)}`);
        break;
      }

      case 'back-to-contact': {
        const mode = target.dataset.mode === 'credit' ? 'credit' : 'debit';
        navigate(mode === 'credit' ? '#/request/contact' : '#/pay/contact');
        break;
      }

      case 'back-to-amount': {
        navigate('#/pay/amount');
        break;
      }

      case 'back-to-confirm': {
        currentPinInput = '';
        currentPinError = '';
        navigate('#/pay/confirm');
        break;
      }

      case 'go-home': {
        navigate('#/home');
        break;
      }

      case 'go-history': {
        navigate('#/history');
        break;
      }

      case 'set-mode': {
        state.themeMode = target.dataset.mode === 'dark' ? 'dark' : 'light';
        saveState();
        applyRootPreferences();
        renderApp();
        updateSrLiveRegion(state.themeMode === 'dark' ? t('toastModeDark') : t('toastModeLight'));
        break;
      }

      case 'reset-demo-data': {
        handleResetDemoData();
        break;
      }

      default:
        break;
    }
  });

  // Live Input Handlers
  document.addEventListener('input', (event) => {
    const target = event.target;
    if (!target) return;

    if (target.id === 'contact-search') {
      currentSearchQuery = target.value;
      const listEl = document.getElementById('contact-list-items');
      const mode = target.dataset.mode === 'credit' ? 'credit' : 'debit';
      if (listEl) {
        listEl.innerHTML = renderContactListItems(currentSearchQuery, mode);
      }
      return;
    }

    if (target.id === 'payment-note') {
      state.flow.note = target.value;
      saveState();
      return;
    }

    if (target.id === 'volume-slider') {
      const pct = Math.max(0, Math.min(100, Number(target.value) || 0));
      state.soundVolume = pct / 100;
      saveState();
      const label = document.getElementById('volume-percent-label');
      if (label) label.textContent = `${pct}%`;
    }
  });

  // Physical Keyboard Support for Amount & PIN Keypads
  document.addEventListener('keydown', (event) => {
    const activeTag = document.activeElement ? document.activeElement.tagName : '';
    const isTypingInput = activeTag === 'INPUT' || activeTag === 'TEXTAREA';
    const isInteractiveFocus = activeTag === 'BUTTON' || activeTag === 'A';

    const route = parseHash();

    if (route.name === 'pay-amount' || route.name === 'request-amount') {
      const mode = route.name === 'request-amount' ? 'credit' : 'debit';
      if (isTypingInput) {
        if (event.key === 'Enter') {
          event.preventDefault();
          handleSubmitAmount(mode);
        }
        return;
      }
      if (/^[0-9.]$/.test(event.key)) {
        event.preventDefault();
        handleAmountKey(event.key, mode);
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        handleAmountKey('backspace', mode);
      } else if (event.key === 'Enter' && !isInteractiveFocus) {
        event.preventDefault();
        handleSubmitAmount(mode);
      }
      return;
    }

    if (route.name === 'pay-pin' && !isTypingInput) {
      if (/^[0-9]$/.test(event.key)) {
        event.preventDefault();
        handlePinKey(event.key);
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        handlePinKey('backspace');
      } else if (event.key === 'Enter' && !isInteractiveFocus) {
        event.preventDefault();
        handleSubmitPin();
      }
    }
  });

  // Header Controls
  const langToggleBtn = document.getElementById('btn-lang-toggle');
  if (langToggleBtn) {
    langToggleBtn.addEventListener('click', () => {
      setLanguage(state.lang === 'hi' ? 'en' : 'hi');
    });
  }

  const seniorToggleBtn = document.getElementById('btn-senior-toggle');
  if (seniorToggleBtn) {
    seniorToggleBtn.addEventListener('click', toggleSeniorMode);
  }

  const themeToggleBtn = document.getElementById('btn-theme-toggle');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      state.themeMode = state.themeMode === 'dark' ? 'light' : 'dark';
      saveState();
      applyRootPreferences();
      if (parseHash().name === 'settings') {
        renderApp();
      }
      updateSrLiveRegion(state.themeMode === 'dark' ? t('toastModeDark') : t('toastModeLight'));
    });
  }

  const desktopMq = window.matchMedia('(min-width: 768px)');
  if (desktopMq.addEventListener) {
    desktopMq.addEventListener('change', () => renderOverviewPane(parseHash()));
  }

  window.addEventListener('hashchange', renderApp);

  // Clean debug/test hook for deterministic verification of random incoming mode & announcer state
  window.PayFlowDemo = {
    triggerRandomIncoming: (kind = null, amount = null, contactId = null) =>
      executeRandomIncomingEvent(kind, amount, contactId),
    getAnnouncerStatus: () => announcer.getStatus(),
    getState: () => state,
    isDeferredRandomPending: () => deferredRandomTick
  };

  if (!window.location.hash) {
    window.location.replace('#/home');
  }
  renderApp();
  if (state.incomingSimLevel !== 'off') {
    scheduleRandomIncoming();
  }
})();

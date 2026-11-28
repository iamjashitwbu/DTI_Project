/* ==========================================================================
   PayFlow — Global Soundbox Announcer Module
   - Browser Web Audio API chimes (no audio files) + built-in speechSynthesis
   - FIFO Queue (cap 5), never cancels active item for new incoming events
   - Cancels ONLY on mute, language switch, or explicit replay
   - Defers playback during PIN entry & Processing screens, flushes after
   - Graceful fallback when Hindi voice or speechSynthesis is unavailable
   - First-tap gesture priming for Web Audio & iOS Safari speechSynthesis
   ========================================================================== */

(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.PayFlowAnnouncer = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const MAX_QUEUE_SIZE = 5;

  const EVENT_CHIME_MAP = {
    credit_success: 'credit',
    test_sound: 'credit',
    debit_success: 'debit',
    debit_failed: 'failure',
    insufficient_balance: 'failure',
    pin_lockout: 'failure',
    request_declined_by_them: 'failure',
    incoming_declined_by_you: 'failure',
    request_sent: 'request',
    incoming_request: 'request'
  };

  function createAnnouncer(config = {}) {
    const getLang = config.getLang || (() => 'en');
    const getSoundEnabled = config.getSoundEnabled || (() => true);
    const getVolume = config.getVolume || (() => 0.9);
    const isDeferred = config.isDeferred || (() => false);
    const formatEventText = config.formatEventText || (() => '');
    const onDisplay = config.onDisplay || (() => {});
    const onToast = config.onToast || (() => {});
    const onLiveRegion = config.onLiveRegion || (() => {});
    const getMissingHindiToast = config.getMissingHindiToast || (() => 'Hindi voice not installed on this device.');

    let audioCtx = null;
    let voices = [];
    let primed = false;
    let queue = [];
    let isPlaying = false;
    let activeTimers = [];
    let lastAnnouncement = null;
    let hindiMissingToastShown = false;

    function getSynth() {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
        return window.speechSynthesis;
      }
      return null;
    }

    function hasSpeechApi() {
      return Boolean(getSynth() && typeof window !== 'undefined' && typeof window.SpeechSynthesisUtterance === 'function');
    }

    function loadVoices() {
      const synth = getSynth();
      if (!synth || typeof synth.getVoices !== 'function') {
        voices = [];
        return voices;
      }
      try {
        const list = synth.getVoices();
        if (Array.isArray(list)) {
          voices = list;
        }
      } catch {
        voices = [];
      }
      return voices;
    }

    // Bind voiceschanged (voices load asynchronously across browsers)
    (function initVoicesListener() {
      const synth = getSynth();
      if (!synth) return;
      loadVoices();
      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', loadVoices);
      } else {
        synth.onvoiceschanged = loadVoices;
      }
    })();

    /**
     * Voice selection rules:
     * - English: en-IN -> any en voice -> browser default
     * - Hindi:   hi-IN -> any hi voice -> null (never fall back to English)
     */
    function selectVoice(lang) {
      const list = loadVoices();
      if (!list || list.length === 0) return null;

      if (lang === 'hi') {
        return (
          list.find((v) => /^hi[-_]IN$/i.test(v.lang || '')) ||
          list.find((v) => /^hi\b/i.test(v.lang || '')) ||
          null
        );
      }

      return (
        list.find((v) => /^en[-_]IN$/i.test(v.lang || '')) ||
        list.find((v) => /^en\b/i.test(v.lang || '')) ||
        list.find((v) => v.default) ||
        list[0] ||
        null
      );
    }

    function ensureAudioContext() {
      if (typeof window === 'undefined') return null;
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return null;
      try {
        if (!audioCtx) {
          audioCtx = new AudioContextCtor();
        }
        if (audioCtx.state === 'suspended') {
          const p = audioCtx.resume();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
      } catch {
        return null;
      }
      return audioCtx;
    }

    /**
     * Must run on first user gesture anywhere to unlock Web Audio & iOS Safari TTS.
     */
    function primeFromGesture() {
      ensureAudioContext();
      if (primed) return;
      primed = true;

      const synth = getSynth();
      if (synth) {
        loadVoices();
        // iOS Safari requires first utterance inside a user gesture handler
        try {
          if (typeof window.SpeechSynthesisUtterance === 'function' && !synth.speaking) {
            const silent = new window.SpeechSynthesisUtterance('');
            silent.volume = 0;
            silent.rate = 10;
            synth.speak(silent);
          }
        } catch {
          // Ignore priming errors on restricted platforms
        }
      }
    }

    function scheduleTimer(fn, delayMs) {
      const id = setTimeout(() => {
        activeTimers = activeTimers.filter((t) => t !== id);
        fn();
      }, delayMs);
      activeTimers.push(id);
      return id;
    }

    function clearAllTimers() {
      for (const id of activeTimers) {
        clearTimeout(id);
      }
      activeTimers = [];
    }

    /**
     * Synthesizes crisp soundbox chimes using Web Audio API (zero external files).
     * - credit  : ascending two-tone chime (C5 -> E5)
     * - debit   : descending two-tone chime (E5 -> C5)
     * - failure : descending alert chime (D5 -> G#4)
     * - request : neutral single tone (A4)
     */
    function playChime(chimeType) {
      if (!getSoundEnabled()) return 0;
      const volume = Math.max(0, Math.min(1, Number(getVolume()) || 0));
      if (volume <= 0.001) return 0;

      const ctx = ensureAudioContext();
      if (!ctx) return 0;

      try {
        const now = ctx.currentTime;
        const peakGain = Math.min(0.28, 0.24 * volume);

        const playTone = (freq, startOffset, duration, type = 'sine') => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, now + startOffset);

          gain.gain.setValueAtTime(0.0001, now + startOffset);
          gain.gain.linearRampToValueAtTime(peakGain, now + startOffset + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + startOffset);
          osc.stop(now + startOffset + duration + 0.02);
        };

        if (chimeType === 'credit') {
          playTone(523.25, 0, 0.16, 'sine');       // C5
          playTone(659.25, 0.12, 0.24, 'sine');    // E5 (ascending)
          return 320;
        }
        if (chimeType === 'debit') {
          playTone(659.25, 0, 0.15, 'sine');       // E5
          playTone(523.25, 0.12, 0.24, 'sine');    // C5 (descending)
          return 320;
        }
        if (chimeType === 'failure') {
          playTone(587.33, 0, 0.15, 'triangle');   // D5
          playTone(415.30, 0.13, 0.26, 'triangle');// G#4 (descending alert)
          return 340;
        }
        // Neutral single tone for requests
        playTone(493.88, 0, 0.22, 'sine');         // B4
        return 230;
      } catch {
        return 0;
      }
    }

    function cancelActiveAndClearQueue() {
      clearAllTimers();
      queue = [];
      isPlaying = false;
      const synth = getSynth();
      if (synth) {
        try {
          synth.cancel();
        } catch {
          // Ignore
        }
      }
    }

    function finishCurrentItem() {
      isPlaying = false;
      drainQueue();
    }

    function playItem(item) {
      isPlaying = true;
      const lang = item.lang || getLang();
      const text = item.text || formatEventText(item.eventType, item.params, lang);
      const chimeType = EVENT_CHIME_MAP[item.eventType] || 'request';
      const soundOn = Boolean(getSoundEnabled());
      const volume = Math.max(0, Math.min(1, Number(getVolume()) || 0));

      lastAnnouncement = {
        eventType: item.eventType,
        params: item.params,
        text,
        chimeType,
        lang
      };

      // Always display visible text so sound is never the only signal
      onDisplay({
        eventType: item.eventType,
        chimeType,
        text,
        lang,
        params: item.params
      });

      const speechSupported = hasSpeechApi();
      const selectedVoice = speechSupported ? selectVoice(lang) : null;
      const isHindiWithoutVoice = lang === 'hi' && speechSupported && !selectedVoice;
      const isZeroVoiceEnv = speechSupported && loadVoices().length === 0;

      // Determine whether actual TTS speech will occur
      const canSpeak = soundOn && volume > 0.001 && speechSupported && !isHindiWithoutVoice && !isZeroVoiceEnv;

      // Screen-reader double-speak protection:
      // Populate aria-live="polite" cleanly; mute live-region interruption while TTS speaks aloud
      onLiveRegion(text, { suppressPoliteInterrupt: canSpeak });

      // Play chime whenever sound is enabled (including no-Hindi-voice and unsupported speech fallbacks)
      const chimeDelay = soundOn ? playChime(chimeType) : 0;

      if (!soundOn || volume <= 0.001) {
        scheduleTimer(finishCurrentItem, 120);
        return;
      }

      if (!speechSupported) {
        onToast(text);
        scheduleTimer(finishCurrentItem, Math.max(250, chimeDelay));
        return;
      }

      if (isHindiWithoutVoice) {
        // Spec: Do not speak when no Hindi voice is installed; chime + visible text + ONE toast
        if (!hindiMissingToastShown) {
          hindiMissingToastShown = true;
          onToast(getMissingHindiToast());
        }
        scheduleTimer(finishCurrentItem, Math.max(260, chimeDelay));
        return;
      }

      if (isZeroVoiceEnv) {
        // Browser has 0 voices installed: chime + visible text, never hang queue or error
        if (lang === 'hi' && !hindiMissingToastShown) {
          hindiMissingToastShown = true;
          onToast(getMissingHindiToast());
        }
        scheduleTimer(finishCurrentItem, Math.max(260, chimeDelay));
        return;
      }

      // Speak after chime finishes
      scheduleTimer(() => {
        const synth = getSynth();
        if (!synth || !getSoundEnabled() || isDeferred()) {
          finishCurrentItem();
          return;
        }

        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          clearAllTimers();
          finishCurrentItem();
        };

        try {
          const utterance = new window.SpeechSynthesisUtterance(text);
          utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
          utterance.volume = volume;
          utterance.rate = 0.98;
          if (selectedVoice) {
            utterance.voice = selectedVoice;
          }
          utterance.onend = done;
          utterance.onerror = done;

          // Watchdog prevents queue stalls if a browser never emits onend
          const maxWait = Math.min(14000, Math.max(3500, text.length * 115));
          scheduleTimer(done, maxWait);

          synth.speak(utterance);
        } catch {
          done();
        }
      }, chimeDelay);
    }

    function drainQueue() {
      if (isPlaying || queue.length === 0) return;
      if (isDeferred()) return;
      const next = queue.shift();
      playItem(next);
    }

    /**
     * Enqueues a transaction event announcement from the state/transaction layer.
     */
    function dispatch(eventType, params = {}) {
      const lang = getLang();
      const text = formatEventText(eventType, params, lang);
      if (!text) return null;

      const entry = { eventType, params, text, lang };

      // Record immediately as latest even if deferred during PIN/Processing
      lastAnnouncement = {
        eventType,
        params,
        text,
        chimeType: EVENT_CHIME_MAP[eventType] || 'request',
        lang
      };

      if (queue.length >= MAX_QUEUE_SIZE) {
        queue.shift(); // Cap pending queue at 5 without cancelling active item
      }
      queue.push(entry);
      drainQueue();
      return text;
    }

    /**
     * Called when leaving PIN or Processing screens so deferred events play immediately.
     */
    function flushIfReady() {
      drainQueue();
    }

    /**
     * Explicit replay: cancels current queue & replays last announcement in active language.
     */
    function replayLast() {
      if (!lastAnnouncement) return false;
      primeFromGesture();
      const snapshot = { ...lastAnnouncement };
      cancelActiveAndClearQueue();
      const lang = getLang();
      const text = formatEventText(snapshot.eventType, snapshot.params, lang);
      playItem({
        eventType: snapshot.eventType,
        params: snapshot.params,
        text,
        lang
      });
      return true;
    }

    function handleLanguageChanged() {
      hindiMissingToastShown = false;
      cancelActiveAndClearQueue();
    }

    function handleMuteChanged(isMuted) {
      if (isMuted) {
        cancelActiveAndClearQueue();
      }
    }

    function resetSessionFlags() {
      hindiMissingToastShown = false;
      cancelActiveAndClearQueue();
      lastAnnouncement = null;
    }

    function getStatus() {
      return {
        isPlaying,
        queueLength: queue.length,
        hasLastAnnouncement: Boolean(lastAnnouncement),
        lastAnnouncement,
        voicesLoaded: loadVoices().length,
        hasHindiVoice: Boolean(selectVoice('hi')),
        speechSupported: hasSpeechApi()
      };
    }

    return {
      MAX_QUEUE_SIZE,
      primeFromGesture,
      dispatch,
      flushIfReady,
      replayLast,
      cancelActiveAndClearQueue,
      handleLanguageChanged,
      handleMuteChanged,
      resetSessionFlags,
      selectVoice,
      getStatus
    };
  }

  return {
    MAX_QUEUE_SIZE,
    EVENT_CHIME_MAP,
    createAnnouncer
  };
});

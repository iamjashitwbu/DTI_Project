# PayFlow — Interactive Bilingual UPI Payment UI Prototype

**PayFlow** is a responsive, minimal, static UPI payment UI prototype built with vanilla HTML, CSS, and JavaScript (no framework, no build step, no backend, no external audio files). All accounts, contacts, balances, and transactions are mocked locally and persisted in `localStorage`.

> **Prototype. No real money is moved.**

---

## Core Design Highlights

- **Debit flow (Red — `.theme-debit`):** Confirm Payment, UPI PIN entry, Processing, Debit Result, and **Incoming Payment Request** screens use a crimson red theme.
- **Incoming Collect Request scam protection:** Incoming payment request cards appear on **Home** and **History** with **Pay** and **Decline** buttons. Tapping **Pay** opens a red warning screen clearly stating **you are PAYING, not receiving money**, before entering the normal debit PIN flow.
- **Credit flow (Green — `.theme-credit`):** Request Accepted / Money Received screens use an emerald green theme.
- **Never color alone:** Every transaction row, banner, and receipt combines color with a direction arrow icon (`↗` / `↙`), an explicit **Paid** / **Received** (or **भुगतान** / **प्राप्त**) label, and a signed rupee amount (`-₹500` or `+₹500`).
- **Senior Mode (`Aa Senior` — `.senior-mode`):** One-tap toggle in the header and Settings that enlarges every text label across the app, upgrades surfaces and borders to WCAG AAA high contrast (light and dark), and expands buttons and keypads.

---

## Language System (English & Hindi)

- Toggle anytime from the **top header** (`हिन्दी` / `EN`) or **Settings → Language**, persisted in `localStorage` (defaults to English).
- All UI strings, ARIA labels, validation errors, seeded transaction notes, and spoken announcement templates live in a single dictionary inside `i18n.js` (`en`, `hi`) — zero hardcoded screen strings.
- Every mock contact carries both `name_en` and Devanagari `name_hi` (e.g., `Priya Sharma` / `प्रिया शर्मा`), used consistently across the UI and speech output.
- Indian numbering amount-to-words (`amount-words.js`) supports thousand (`हज़ार`), lakh (`लाख`), and crore (`करोड़`), with a complete 0–99 Hindi lookup table and digit-by-digit account `last4` pronunciation. Run the unit tests locally with:
  ```bash
  node amount-words.test.js
  ```

---

## Global Soundbox Announcer & Queue Rules

The global announcer (`announcer.js`) dispatches announcements from the **state/transaction layer** (never individual screen renderers), so transaction events announce reliably regardless of which screen is open.

- **Web Audio chimes + `speechSynthesis`:** Every announcement plays a synthesized chime first (ascending two-tone for credits, descending two-tone for debits/failures, neutral single tone for requests), followed by speech with `utterance.lang` set to `en-IN` or `hi-IN`.
- **FIFO Queue (max 5):** Active announcements are never interrupted by newly arriving events; up to 5 pending items queue in order (dropping the oldest queued entry if full).
- **Cancellation rules:** Active speech and queued items are cancelled **only** on mute, language switch, or an explicit **Replay last announcement**.
- **PIN & Processing safety:** Nothing is ever spoken while the PIN screen is active, and single wrong-PIN attempts are silent (visual shake only). Debit success, bank failure, and PIN lockout announcements play only after the Result screen is rendered; any event that arrives during PIN entry or Processing is queued and plays after that flow completes.
- **Privacy:** Never speaks the PIN, full UPI ID, or full account number (mock account last 4 digits only).
- **Accessible & visual-first:** Every announcement is displayed visibly (global soundbox banner, result screen, or toast). The `aria-live="polite"` region carries the same text when muted or unavailable and avoids double-speaking over active `speechSynthesis`.

---

## Random Incoming Payments (Demo Mode)

Configure **Settings → Simulate incoming payments**:
- **Off** (default)
- **Occasional:** fires every 30–60 seconds
- **Frequent:** fires every 15–30 seconds

Each tick randomly picks one of the 8 mock contacts and a fixed sample amount (`₹50`, `₹120`, `₹500`, `₹1,250.50`, `₹3,000`, `₹12,345`) to generate either:
- An **incoming credit** (raises balance, adds a History entry, displays a visible green banner on whatever screen is open, and speaks the credit announcement), or
- An **incoming payment request** (stacks up to 5 pending cards with **Pay** / **Decline** on Home and History and speaks the request announcement).

**Deferral & lifecycle:** Timers pause automatically when the browser tab is hidden (`visibilitychange`), never fire while the user is in **Confirm**, **PIN**, or **Processing** (deferring until exit), and are cleared on unload or **Reset demo data**.

---

## Known Browser & Voice Limits

- **Hindi voice availability varies by OS and browser:** Windows, macOS, Android, and iOS ship different default TTS packs, and many headless/Linux or minimal installs do not include a `hi-IN` voice. Voices also load asynchronously via the `voiceschanged` event.
- **No Hindi voice fallback:** If no `hi-IN` or `hi` voice is installed, PayFlow does **not** fall back to an English voice for Devanagari text—it plays the chime, displays the Hindi announcement visibly, and shows a single toast: `"Hindi voice not installed on this device."`
- **No `speechSynthesis` support / zero voices:** Falls back cleanly to Web Audio chimes + visible announcement banner/toast with zero console errors.
- **Autoplay & iOS Safari gesture requirement:** Browsers block Web Audio and TTS until a user gesture. PayFlow creates/resumes the `AudioContext` and primes `speechSynthesis` on the first tap or keypress anywhere.

---

## Project Files

- `index.html` — Semantic shell, persistent prototype banner, header (`EN/हिन्दी`, `Aa Senior`, theme, Settings), global soundbox banner, two-pane/single-column workspace, and mobile bottom nav
- `style.css` — CSS variable themes (`.theme-neutral`, `.theme-debit`, `.theme-credit`, `.dark-mode`, `.senior-mode`), soundbox banner, incoming request cards, volume/sim controls
- `amount-words.js` — Indian-numbering English & Hindi amount-to-words and digit-by-digit `last4` helper
- `amount-words.test.js` — Node unit test suite covering 1, 10, 21, 99.50, 100, 500, 1000, 1250.50, 12345, 100000, 1000000, 10000000, and `last4`
- `i18n.js` — Complete `en` / `hi` dictionary and bilingual contacts (`name_en`, `name_hi`)
- `announcer.js` — Global Web Audio chime + `speechSynthesis` queue manager
- `app.js` — Hash router, single persisted `localStorage` state, all UPI flows, and random incoming simulator

---

## Deploy to Vercel in 3 Steps

No build step or `vercel.json` is needed — deploy the folder as-is.

### Option A: Vercel Dashboard
1. Push this folder to GitHub, GitLab, or Bitbucket (or drag the folder into [vercel.com/new](https://vercel.com/new)).
2. Choose **Framework Preset: Other**, leave **Build Command** empty, and keep **Output Directory** as `.`.
3. Click **Deploy** — Vercel serves `index.html` immediately with working hash-based routing.

### Option B: Vercel CLI
1. Install the CLI if needed: `npm i -g vercel`
2. Run `vercel` inside this folder and accept the static defaults.
3. Run `vercel --prod` to publish to production.

---

## Run Locally

```bash
npx serve .
```

Then open the displayed `http://localhost:...` URL (mock UPI PIN: `1234`).
